/* Sprechen! — one robust text-to-speech helper for the whole site (window.TTS).
   Works around the Web Speech quirks that break audio on iPhone and iPad:
   - iOS drops an utterance spoken right after cancel(): we only cancel when something is playing,
     and then start the new speech a moment later.
   - iOS needs the first speech to start inside a tap: we unlock speech on the first touch or click.
   - Utterances can be garbage-collected before "end" fires, leaving buttons stuck: we keep references
     and run a watchdog that moves on if "end" never arrives.
   - iPadOS lists novelty voices (Eddy, Grandma, Rocko …): we rank voices and prefer natural German ones.
   - Speech on iOS can be quiet or follow the ringer: we ask for a "playback" audio session where supported
     (Safari 17+), use full volume and a neutral pitch. */
window.TTS = (() => {
  const supported = "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
  const synth = supported ? window.speechSynthesis : null;
  const NOVELTY = /\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|bad news|bells|bubbles|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|bahh|boing|cellos|good news|junior|ralph|fred|kathy|hysterical)\b/i;
  const FEMALE = /anna|petra|helena|katja|hedda|amala|marlene|vicki|sabine|female|frau|seraphina|katharina/i;
  const MALE = /markus|yannick|viktor|martin|conrad|stefan|hans|male|mann|florian|killian|jonas/i;
  let voices = [];
  const rank = v => (/^de[-_]DE/i.test(v.lang) ? 4 : 2) + (/premium|enhanced|natural|neural|online/i.test(v.name) ? 5 : 0) + (/google|microsoft|siri/i.test(v.name) ? 2 : 0) + (FEMALE.test(v.name) || MALE.test(v.name) ? 1 : 0) - (NOVELTY.test(v.name) ? 20 : 0);
  function loadVoices() {
    if (!synth) return;
    voices = synth.getVoices().filter(v => /^de/i.test(v.lang)).sort((a, b) => rank(b) - rank(a));
  }
  function voiceFor(who) {
    const good = voices.filter(v => !NOVELTY.test(v.name));
    const list = good.length ? good : voices;
    if (!list.length) return null;
    if (who === "F") return list.find(v => FEMALE.test(v.name)) || list[0];
    if (who === "M") return list.find(v => MALE.test(v.name)) || list[1] || list[0];
    return list[0];
  }
  const PITCH = { F: 1.08, M: 0.92, D: 1 };

  /* Audio session: "playback" plays through the speaker at media volume (iOS 17+). */
  function playbackSession() { try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* unsupported */ } }
  function recordSession() { try { if (navigator.audioSession) navigator.audioSession.type = "play-and-record"; } catch { /* unsupported */ } }

  const keep = new Set();
  let token = 0;
  let unlocked = false;
  function unlock() {
    if (!synth || unlocked) return;
    unlocked = true;
    playbackSession();
    try { synth.resume?.(); const u = new SpeechSynthesisUtterance(" "); u.volume = 0; keep.add(u); u.onend = u.onerror = () => keep.delete(u); synth.speak(u); } catch { /* ignore */ }
  }
  if (supported) {
    loadVoices();
    synth.addEventListener?.("voiceschanged", loadVoices);
    ["touchend", "click", "keydown"].forEach(type => document.addEventListener(type, unlock, { capture: true, passive: true }));
  }

  /* speak(lines, options)
     lines: a string, or [[who, text], …] with who = "F" (woman), "M" (man) or "D" (announcer).
     options: times (play the whole thing n times), gap (ms between rounds), rate,
              onRound(n), onDone(), onStop() when stopped early, onFail() if speech never started.
     Exactly one of onDone, onStop and onFail is called. */
  const active = new Set();
  let current = null;
  function speak(lines, { times = 1, gap = 3000, rate = 0.9, onRound, onDone, onStop, onFail } = {}) {
    if (!synth) { onFail?.(); return; }
    const list = typeof lines === "string" ? [["D", lines]] : lines;
    const wasBusy = synth.speaking || synth.pending || synth.paused;
    stop();
    const my = ++token;
    let started = false, ended = false, paused = false, round = 0, curIndex = 0;
    let gapTimer = null, pendingStep = null, activeWatchdog = null, activePoll = null, resumeCheck = null;
    let curAdvance = null, curTextLen = 0;
    const alive = () => my === token && !ended;
    const clearTimers = () => {
      clearTimeout(gapTimer); gapTimer = null;
      clearTimeout(activeWatchdog); activeWatchdog = null;
      clearInterval(activePoll); activePoll = null;
      clearTimeout(resumeCheck); resumeCheck = null;
    };
    const finish = cb => { if (ended) return; ended = true; clearTimers(); active.delete(entry); if (current === entry) current = null; cb?.(); };
    const armMonitors = () => {
      clearTimeout(activeWatchdog);
      clearInterval(activePoll);
      let quietSince = 0;
      activeWatchdog = setTimeout(() => {
        if (!alive() || paused) return;
        if (!started && !synth.speaking) { clearInterval(activePoll); if (alive()) { token += 1; finish(onFail); } return; }
        curAdvance?.();
      }, 2500 + curTextLen * 90 / rate);
      activePoll = setInterval(() => {
        if (!alive() || paused || !started || synth.speaking || synth.pending) { quietSince = 0; return; }
        if (!quietSince) quietSince = Date.now();
        else if (Date.now() - quietSince > 500) curAdvance?.();
      }, 200);
    };
    const scheduleStep = (fn, delay) => {
      pendingStep = fn;
      gapTimer = setTimeout(() => {
        gapTimer = null;
        if (!alive() || paused) return;
        const nextFn = pendingStep;
        pendingStep = null;
        nextFn?.();
      }, delay);
    };
    const pause = () => {
      if (!alive() || paused) return false;
      paused = true;
      clearTimeout(activeWatchdog); activeWatchdog = null;
      clearInterval(activePoll); activePoll = null;
      clearTimeout(resumeCheck); resumeCheck = null;
      if (gapTimer) { clearTimeout(gapTimer); gapTimer = null; return true; }
      try { synth.pause?.(); } catch { /* ignore */ }
      return true;
    };
    const resume = () => {
      if (!alive() || !paused) return false;
      paused = false;
      if (pendingStep) {
        const nextFn = pendingStep;
        pendingStep = null;
        nextFn();
        return true;
      }
      try { synth.resume?.(); } catch { /* ignore */ }
      // Some mobile browsers (especially iOS Safari) drop the utterance on pause/resume.
      // If speech is not active shortly after resume(), replay from the current line cleanly.
      resumeCheck = setTimeout(() => {
        resumeCheck = null;
        if (!alive() || paused) return;
        if (!synth.speaking && !synth.pending) {
          run(curIndex);
        } else {
          armMonitors();
        }
      }, 350);
      return true;
    };
    const entry = { stop: () => finish(onStop), pause, resume, isPaused: () => paused };
    active.add(entry);
    current = entry;
    const run = i => {
      if (!alive() || paused) return;
      curIndex = i;
      if (i >= list.length) {
        round += 1;
        if (round < times) { onRound?.(round); scheduleStep(() => run(0), gap); }
        else finish(onDone);
        return;
      }
      const [who, text] = list[i];
      const u = new SpeechSynthesisUtterance(text);
      const v = voiceFor(who);
      if (v) u.voice = v;
      u.lang = v?.lang || "de-DE";
      u.rate = rate;
      u.pitch = PITCH[who] || 1;
      u.volume = 1;
      keep.add(u);
      curTextLen = text.length;
      let next = false;
      const advance = () => {
        if (next || paused) return;
        next = true;
        clearTimeout(activeWatchdog); activeWatchdog = null;
        clearInterval(activePoll); activePoll = null;
        keep.delete(u);
        if (alive()) scheduleStep(() => run(i + 1), 350);
      };
      curAdvance = advance;
      armMonitors();
      u.onstart = () => { started = true; };
      u.onend = advance;
      u.onerror = event => {
        if (event.error === "interrupted" || event.error === "canceled") {
          next = true; clearTimeout(activeWatchdog); clearInterval(activePoll); keep.delete(u); return;
        }
        advance();
      };
      synth.resume?.();
      synth.speak(u);
    };
    // iOS drops speech started right after cancel(), so wait a moment when something was playing.
    if (wasBusy) scheduleStep(() => run(0), 150); else run(0);
  }
  function pause() { return current ? current.pause() : false; }
  function resume() { return current ? current.resume() : false; }
  function isPaused() { return Boolean(current?.isPaused()); }
  function isPlaying() { return Boolean(current && !current.isPaused()); }
  function stop() {
    token += 1;
    current = null;
    [...active].forEach(entry => entry.stop());
    if (synth && (synth.speaking || synth.pending || synth.paused)) {
      try { if (synth.paused) synth.resume?.(); } catch { /* ignore */ }
      synth.cancel();
    }
  }

  return { supported, speak, pause, resume, isPaused, isPlaying, stop, recordSession, playbackSession, voices: () => voices };
})();
