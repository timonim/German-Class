/* Wortbahn — one robust text-to-speech helper for the whole site (window.TTS).
   Works around the Web Speech quirks that break audio on iPhone and iPad:
   - iOS drops an utterance spoken right after cancel(): we only cancel when something is playing,
     and then start the new speech a moment later.
   - iOS needs the first speech to start inside a tap: we unlock speech on the first touch or click.
   - Utterances can be garbage-collected before "end" fires, leaving buttons stuck: we keep references
     and run a watchdog that moves on if "end" never arrives.
   - iPadOS lists novelty voices (Eddy, Grandma, Rocko …): we rank voices and prefer natural German ones.
   - Speech on iOS can be quiet or follow the ringer: we ask for a "playback" audio session where supported
     (Safari 17+), use full volume and a neutral pitch.
   - Chrome and Android can’t be trusted to resume after pause(): there we cancel, remember the last word
     that was spoken, and start again from it. */
window.TTS = (() => {
  const hasSynth = "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
  const synth = hasSynth ? window.speechSynthesis : null;
  const player = typeof Audio !== "undefined" ? new Audio() : null;
  if (player) { player.preload = "auto"; player.playsInline = true; }
  const normText = text => String(text || "").replace(/\s+/g, " ").trim();
  function audioKey(who, text) {
    const s = `${who}\n${normText(text)}`;
    let h1 = 0x811c9dc5, h2 = 0x9e3779b9;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
    }
    return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0").slice(0, 4);
  }
  function clipUrl(who, text) {
    const set = window.TTS_AUDIO;
    if (!player || !set || !set.size) return null;
    const clean = normText(text);
    if (!clean) return null;
    const w = who === "F" || who === "M" ? who : "D";
    const order = w === "D" ? ["D", "F", "M"] : [w, "D", w === "F" ? "M" : "F"];
    for (const k of order) {
      const id = audioKey(k, clean);
      if (set.has(id)) return `assets/audio/${id}.mp4`;
    }
    return null;
  }
  const supported = Boolean(hasSynth || (player && window.TTS_AUDIO?.size));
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

  const cutToPause = "userAgentData" in navigator || /Chrome|Android/.test(navigator.userAgent);

  /* Every listen button is also its own pause button. While its audio runs, a tap pauses and the next tap goes on.
     The button is the one that was tapped, the one named in speak()’s `control`, or the one that says the same text.
     Views redraw themselves, so the button is looked up again whenever the page changes. */
  const SAYS = ["data-say", "data-speak", "data-td-say", "data-lp-say", "data-x-say"];
  const KEYS = [...SAYS, "data-sp-hear", "data-st-line"];
  const FLAGS = ["data-qk-hear", "data-qk-model", "data-hear", "data-x-num-play", "data-sp-hold", "data-sp-model"];
  const BUTTONS = [...KEYS, ...FLAGS].map(a => `[${a}]`).join() + ",#listenPhrases,#listenDialogue,#listenRevision,#listenSentence,.turn [lang=de]";
  const PLAIN = ".reading-line, .turn [lang=de], .ex-abc, .bank-word, .tile"; // these keep their text and get a small badge
  const keyOf = el => {
    if (el.id) return `#${el.id}`;
    const a = KEYS.find(k => el.hasAttribute(k));
    if (a) return `[${a}="${CSS.escape(el.getAttribute(a))}"]`;
    const f = FLAGS.find(k => el.hasAttribute(k));
    return f ? `[${f}]` : null;
  };
  const usable = el => el.getClientRects().length && !el.closest("[inert]");
  let tapped = null, control = null;
  const glyph = name => `<svg class="ic" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  function restore(c) {
    const o = c?.was; if (!o) return;
    c.was = null;
    o.el.classList.remove("tts-playing", "tts-paused");
    if (o.html === null) return;
    o.el.innerHTML = o.html; o.el.style.width = o.width;
    if (o.label === null) o.el.removeAttribute("aria-label"); else o.el.setAttribute("aria-label", o.label);
  }
  function paint() {
    const c = control; if (!c) return;
    if (!c.el?.isConnected) {
      c.was = null;
      c.el = c.key ? [...document.querySelectorAll(c.key)].find(usable) : null;
    }
    const el = c.el; if (!el) return;
    const paused = Boolean(current?.isPaused()), plain = el.matches(PLAIN);
    if (!c.was) c.was = { el, html: plain ? null : el.innerHTML, label: el.getAttribute("aria-label"), width: el.style.width, text: el.textContent.replace("▶", "").trim() };
    el.classList.toggle("tts-playing", !paused);
    el.classList.toggle("tts-paused", paused);
    if (plain) return;
    const { text, label } = c.was;
    if (text) {
      el.style.width = `${el.getBoundingClientRect().width}px`; // the shorter label must not move its neighbours
      el.innerHTML = `${glyph(paused ? "play" : "pause")} ${paused ? (/hören/i.test(text) ? text : "Play") : "Pause"}`;
    } else el.innerHTML = glyph(paused ? "play" : "pause");
    if (label !== null) el.setAttribute("aria-label", paused ? "Continue the audio" : "Pause the audio");
  }
  const watcher = new MutationObserver(() => { if (control && !control.el?.isConnected) paint(); });
  function take(c) { control = c; watcher.observe(document.body, { childList: true, subtree: true }); paint(); }
  function release(c) { if (control === c) { control = null; watcher.disconnect(); } restore(c); }
  if (supported) document.addEventListener("click", event => {
    const el = event.target.closest?.(BUTTONS);
    if (el && current && control?.el === el) {
      event.preventDefault(); event.stopImmediatePropagation();
      if (current.isPaused()) resume(); else pause();
      return;
    }
    tapped = el || null;
    setTimeout(() => { tapped = null; }, 0);
  }, true);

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
     options: times (play the whole thing n times), gap (ms between rounds), lineGap(text) in ms, rate,
              control (selector of the button that pauses it, when no listen button was tapped),
              onRound(n), onDone(), onStop() when stopped early, onFail() if speech never started.
     Exactly one of onDone, onStop and onFail is called. */
  const active = new Set();
  let current = null;
  function clearPlayer() {
    if (!player) return;
    player.onended = player.onerror = player.onplaying = null;
    try { player.pause(); } catch { /* ignore */ }
  }
  function speak(lines, { times = 1, gap = 3000, lineGap, rate = 0.9, control: selector, onRound, onDone, onStop, onFail } = {}) {
    if (!supported) { onFail?.(); return; }
    const list = typeof lines === "string" ? [["D", lines]] : lines;
    const wasBusy = Boolean(synth && (synth.speaking || synth.pending || synth.paused));
    stop();
    const my = ++token;
    let started = false, ended = false, paused = false, round = 0, curIndex = 0;
    let gapTimer = null, pendingStep = null, activeWatchdog = null, activePoll = null, resumeCheck = null;
    let curAdvance = null, curTextLen = 0, curRate = rate, spokenTo = 0, runs = 0, usingClip = false;
    const alive = () => my === token && !ended;
    const clearTimers = () => {
      clearTimeout(gapTimer); gapTimer = null;
      clearTimeout(activeWatchdog); activeWatchdog = null;
      clearInterval(activePoll); activePoll = null;
      clearTimeout(resumeCheck); resumeCheck = null;
    };
    const finish = cb => { if (ended) return; ended = true; clearTimers(); clearPlayer(); active.delete(entry); if (current === entry) current = null; release(button); cb?.(); };
    const armMonitors = () => {
      clearTimeout(activeWatchdog);
      clearInterval(activePoll);
      if (usingClip) return;
      let quietSince = 0;
      activeWatchdog = setTimeout(() => {
        if (!alive() || paused) return;
        if (!started && (!synth || !synth.speaking)) { clearInterval(activePoll); if (alive()) { token += 1; finish(onFail); } return; }
        curAdvance?.();
      }, 2500 + curTextLen * 90 / curRate);
      activePoll = setInterval(() => {
        if (!alive() || paused || !started || !synth || synth.speaking || synth.pending) { quietSince = 0; return; }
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
      if (usingClip && player) { try { player.pause(); } catch { /* ignore */ } return true; }
      if (!synth) return true;
      if (cutToPause) { runs += 1; synth.cancel(); return true; }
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
      if (usingClip && player) {
        player.play?.().catch(() => { if (alive() && !paused) run(curIndex, 0); });
        return true;
      }
      if (!synth) return false;
      if (cutToPause) { scheduleStep(() => run(curIndex, spokenTo), 120); return true; }
      try { synth.resume?.(); } catch { /* ignore */ }
      // Some mobile browsers (especially iOS Safari) drop the utterance on pause/resume.
      // If speech is not active shortly after resume(), replay from the current line cleanly.
      resumeCheck = setTimeout(() => {
        resumeCheck = null;
        if (!alive() || paused) return;
        if (!synth.speaking && !synth.pending) {
          run(curIndex, spokenTo);
        } else {
          armMonitors();
        }
      }, 350);
      return true;
    };
    const entry = { stop: () => finish(onStop), pause, resume, isPaused: () => paused };
    active.add(entry);
    current = entry;
    const same = SAYS.map(a => `[${a}="${CSS.escape(list[0]?.[1] || "")}"]`).join();
    const button = tapped ? { el: tapped, key: keyOf(tapped) } : { el: null, key: selector || (list.length === 1 ? same : null) };
    take(button);
    const speakSynth = (i, from, id, who, text) => {
      usingClip = false;
      if (!synth) { finish(onFail); return; }
      const u = new SpeechSynthesisUtterance(text);
      const v = voiceFor(who);
      if (v) u.voice = v;
      u.lang = v?.lang || window.LANG?.locale || "de-DE";
      // Pick up speed changes between lines without interrupting the current one.
      curRate = Math.max(.55, Math.min(1.1, rate * (window.UI?.settings.speed === "slow" ? .78 : 1)));
      u.rate = curRate;
      u.pitch = PITCH[who] || 1;
      u.volume = 1;
      keep.add(u);
      curTextLen = text.length;
      let next = false;
      const advance = () => {
        if (next || paused || id !== runs) return;
        next = true;
        clearTimeout(activeWatchdog); activeWatchdog = null;
        clearInterval(activePoll); activePoll = null;
        keep.delete(u);
        if (alive()) scheduleStep(() => run(i + 1), lineGap?.(text) ?? 350);
      };
      curAdvance = advance;
      armMonitors();
      u.onstart = () => { started = true; };
      u.onboundary = event => { if (id === runs && event.name !== "sentence") spokenTo = from + event.charIndex; };
      u.onend = advance;
      u.onerror = event => {
        if (id !== runs) { keep.delete(u); return; }
        if (event.error === "interrupted" || event.error === "canceled") {
          next = true; clearTimeout(activeWatchdog); clearInterval(activePoll); keep.delete(u); return;
        }
        keep.delete(u);
        if (alive() && !paused) finish(onFail);
      };
      synth.resume?.();
      synth.speak(u);
    };
    const run = (i, from = 0) => {
      if (!alive() || paused) return;
      const id = ++runs;
      curIndex = i; spokenTo = from;
      if (i >= list.length) {
        round += 1;
        if (round < times) { onRound?.(round); scheduleStep(() => run(0), gap); }
        else finish(onDone);
        return;
      }
      const who = list[i][0], fullText = list[i][1], text = fullText.slice(from);
      const url = from === 0 ? clipUrl(who, fullText) : null;
      if (url && player) {
        usingClip = true;
        clearPlayer();
        playbackSession();
        let next = false;
        const advance = () => {
          if (next || paused || id !== runs) return;
          next = true;
          clearPlayer();
          if (alive()) scheduleStep(() => run(i + 1), lineGap?.(fullText) ?? 350);
        };
        const fallback = () => {
          if (next || paused || id !== runs) return;
          clearPlayer();
          if (synth) speakSynth(i, 0, id, who, fullText);
          else if (alive() && !paused) finish(onFail);
        };
        player.onplaying = () => { if (id === runs) started = true; };
        player.onended = advance;
        player.onerror = fallback;
        player.src = url;
        const slow = window.UI?.settings.speed === "slow";
        const speed = Math.max(.65, Math.min(1.15, (rate / .9) * (slow ? .78 : 1)));
        player.playbackRate = speed;
        if ("preservesPitch" in player) player.preservesPitch = true;
        if ("webkitPreservesPitch" in player) player.webkitPreservesPitch = true;
        const p = player.play?.();
        if (p && typeof p.catch === "function") p.catch(fallback);
        return;
      }
      speakSynth(i, from, id, who, text);
    };
    // iOS drops speech started right after cancel(), so wait a moment when something was playing.
    if (wasBusy) scheduleStep(() => run(0), 150); else run(0);
  }
  function pause() { const ok = current ? current.pause() : false; paint(); return ok; }
  function resume() { const ok = current ? current.resume() : false; paint(); return ok; }
  function isPaused() { return Boolean(current?.isPaused()); }
  function isPlaying() { return Boolean(current && !current.isPaused()); }
  function stop() {
    token += 1;
    current = null;
    clearPlayer();
    [...active].forEach(entry => entry.stop());
    if (synth && (synth.speaking || synth.pending || synth.paused)) {
      try { if (synth.paused) synth.resume?.(); } catch { /* ignore */ }
      synth.cancel();
    }
  }

  return { supported, speak, pause, resume, isPaused, isPlaying, stop, recordSession, playbackSession, voices: () => voices, audioKey, clipUrl };
})();
