/* Wortbahn — speaking studio (#/sprechen): role-plays, echo practice and quick answers.
   Uses the browser’s speech recognition where it exists; everywhere else the learner checks themselves.
   Exposes window.Speech (recognition and comparison) and registers the view with Practice. */
window.Speech = (() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const ONES = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
  const TENS = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];
  const number = n => n < 20 ? ONES[n] : `${n % 10 ? (n % 10 === 1 ? "ein" : ONES[n % 10]) + "und" : ""}${TENS[Math.floor(n / 10)]}`;
  // Recognisers write digits and symbols; the lessons spell numbers out.
  const spell = text => text.normalize("NFC")
    .replace(/(\d+)[,.](\d\d)\s*(?:€|Euro\b)/gi, "$1 Euro $2")
    .replace(/€/g, " Euro ").replace(/%/g, " Prozent ")
    .replace(/\b(\d{1,2})[:.]([0-5]\d)\b(?:\s*Uhr\b)?/gi, (_, h, m) => `${+h === 1 ? "ein" : number(+h)} Uhr ${+m ? number(+m) : ""}`)
    .replace(/\b1(?=\s*(?:Euro|Uhr)\b)/gi, "ein")
    .replace(/\b\d{1,2}\b/g, d => number(+d))
    .replace(/\b(geht|gibt|ist|war|hat|wird|kann|macht|sieht|finde)['’]?s\b/gi, "$1 es");

  const key = w => w.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]/g, "");
  const tokens = text => spell(text).split(/[\s–—-]+/).filter(w => key(w));
  // A narrow list avoids scoring unrelated words like "nicht" and "Licht" as matches.
  const aliases = new Map([["noah", "noa"], ["lewy", "levi"], ["levy", "levi"]]);
  const normalized = w => aliases.get(key(w)) || key(w);
  /* Which words of `target` were heard, in order (longest common subsequence). */
  function compare(target, heard) {
    const t = tokens(target), h = tokens(heard).map(normalized), k = t.map(normalized);
    const L = Array.from({ length: k.length + 1 }, () => new Uint16Array(h.length + 1));
    for (let i = k.length - 1; i >= 0; i--) for (let j = h.length - 1; j >= 0; j--) L[i][j] = k[i] === h[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const ok = []; let i = 0, j = 0;
    while (i < k.length) {
      if (j < h.length && k[i] === h[j] && L[i][j] === L[i + 1][j + 1] + 1) { ok.push(true); i++; j++; }
      else if (j < h.length && L[i][j + 1] > L[i + 1][j]) j++;
      else { ok.push(false); i++; }
    }
    const words = t.map((w, n) => ({ w, ok: ok[n] }));
    return { words, score: words.length ? Math.round(ok.filter(Boolean).length / words.length * 100) : 0 };
  }
  const best = (target, alternatives) => alternatives.map(a => ({ ...compare(target, a), heard: a })).sort((a, b) => b.score - a.score)[0];
  const localAsr = () => window.LocalASR?.supported ? window.LocalASR : null;
  let active = null;
  function listen({ onResult, onPartial, onStatus, onError, onEnd }) {
    stop(); window.TTS?.stop();
    const asr = localAsr();
    if (asr) {
      const end = active = cancel => { active = null; if (cancel) asr.stop(); else asr.submit(); };
      asr.listen({
        lang: window.LANG?.code || "de",
        onResult: a => { if (active === end) active = null; onResult(a); },
        onPartial,
        onStatus,
        onError: (m, code) => { if (active === end) active = null; onError(m, code); },
        onEnd
      });
      return;
    }
    let r, quiet, limit, alternatives = [];
    try { r = new SR(); } catch { onError("Use the self-check in this browser.", "service-not-allowed"); return; }
    window.TTS?.recordSession();
    r.lang = window.LANG?.locale || "de-DE"; r.maxAlternatives = 5;
    r.interimResults = true; r.continuous = true;
    // Keep the best alternatives for each phrase. A short pause needn't end a long turn.
    function finish(error, cancel = false) {
      if (active !== end) return;
      active = null;
      clearTimeout(quiet); clearTimeout(limit);
      try { r.abort(); } catch { /* already ended */ }
      window.TTS?.playbackSession();
      if (cancel) return;
      if (alternatives.length) onResult(alternatives);
      else onError({
        "not-allowed": "Microphone blocked. You can still check your own answer.",
        "service-not-allowed": "Speech recognition is off in this browser.",
        "audio-capture": "No microphone found.",
        network: "Speech recognition needs a connection.",
        busy: "The microphone is busy. Try again."
      }[error] || "No clear words came through. Try again or use the self-check.", error);
      onEnd?.();
    }
    const end = active = cancel => finish("no-speech", cancel);
    r.onresult = e => {
      if (active !== end) return;
      const parts = Array.from(e.results);
      alternatives = Array.from({ length: Math.min(5, Math.max(0, ...parts.map(p => p.length))) }, (_, i) =>
        parts.map(p => (p[i] || p[0]).transcript.trim()).join(" ").trim()).filter(Boolean);
      clearTimeout(quiet);
      quiet = setTimeout(() => end(), 1900);
    };
    r.onerror = e => finish(e.error);
    r.onend = () => end();
    limit = setTimeout(() => end(), 20000);
    try { r.start(); } catch { finish("busy"); }
  }
  function stop() { active?.(true); }
  function submit() { active?.(); }
  return { available: Boolean(localAsr() || SR), local: Boolean(localAsr()), listen, stop, submit, compare, best };
})();

(() => {
  const { esc, icon, read, write, shuffle, hit, skin, unitOf } = window.UI;
  const P = window.Practice, STORE = "sprechen-speak-v1";
  const progress = read(STORE, {});
  const scores = values => Object.fromEntries(Object.entries(values || {}).filter(([, n]) => Number.isFinite(n) && n >= 0 && n <= 100));
  const saved = { roles: scores(progress?.roles), echo: scores(progress?.echo), quick: Number.isSafeInteger(progress?.quick) ? progress.quick : 0 };
  const root = () => document.getElementById("view-speak");
  const say = (text, who = "F", done, control) => TTS.supported ? TTS.speak([[who, text]], { rate: .88, control, onDone: done, onFail: done }) : done?.();
  let s = null; // the running exercise

  const spoken = r => `<p class="heard" lang="de">${r.words.map(x => `<span class="${x.ok ? "hit" : "miss"}">${esc(x.w)}</span>`).join(" ")}</p>`;
  const micButton = (label = "Speak") => `<button class="mic" type="button" data-sp-mic>${icon("mic")}<span>${label}</span></button>`;
  const privacy = () => Speech.local
    ? `<p class="subtle">Speech recognition runs on this device (33 MB download the first time). Your voice never leaves your browser.</p>`
    : Speech.available
      ? `<p class="subtle">When you tap Speak or Answer, your browser turns your speech into text. In Chrome and Safari this can run on Google’s or Apple’s servers. This site stores only your score.</p>`
      : `<p class="subtle">This browser can’t recognise speech, so say each line and compare it yourself.</p>`;

  /* One take per learner turn. Only playback needs a URL, and each play releases its own. */
  const canRecord = Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  let capture = null, clip = null, player = null, memoError = "";
  const memoControls = () => `
    <div class="voice-memo" role="group" aria-label="Record and compare">
      <button class="button small" type="button" data-sp-record></button>
      <div class="hold">
        <span class="memo-note"></span>
        <div class="turn-actions">
          <button type="button" class="button small" data-sp-voice></button>
          ${TTS.supported ? `<button type="button" class="button small" data-sp-model>${icon("sound")} Model</button>` : ""}
        </div>
      </div>
    </div>`;

  function paintMemo() {
    const box = root().querySelector(".voice-memo");
    if (!box || !s) return;
    const button = box.querySelector("[data-sp-record]"), note = box.querySelector(".memo-note");
    const recording = capture?.recorder?.state === "recording";
    const finishing = capture?.recorder && !recording;
    button.disabled = s.busy || finishing;
    button.classList.toggle("recording", recording);
    button.innerHTML = capture ? `${icon("stop")} ${capture.recorder ? "Stop" : "Cancel"}` : `${icon("mic")} ${clip ? "Record again" : "Record yourself"}`;
    note.className = "memo-note" + (memoError ? " feedback bad" : recording ? " recording" : "");
    note.textContent = memoError || (finishing ? "Finishing…" : recording ? "Recording…" : capture ? "Waiting for microphone…" : "Only on this device · 15 seconds");
    note.classList.toggle("ghost", Boolean(clip));
    box.querySelector(".turn-actions").classList.toggle("ghost", !clip);
    const voice = box.querySelector("[data-sp-voice]");
    voice.innerHTML = `${icon(player ? "stop" : "play")} Your voice`;
    voice.setAttribute("aria-pressed", Boolean(player));
    box.querySelectorAll("[data-sp-voice], [data-sp-model]").forEach(b => b.disabled = s.busy || !clip);
    root().querySelectorAll("[data-sp-mic], [data-sp-self], [data-sp-hear]").forEach(b => b.disabled = Boolean(capture));
  }

  function stopVoice() {
    if (!player) return;
    player.onended = player.onerror = null;
    player.pause();
    URL.revokeObjectURL(player.src);
    player = null;
    paintMemo();
  }
  async function playVoice() {
    if (player) { stopVoice(); return; }
    if (!clip) return;
    TTS.stop();
    const audio = player = new Audio();
    const failed = () => {
      if (player !== audio) return;
      clip = null; memoError = "Can’t play this take. Try again."; stopVoice();
    };
    try {
      audio.onended = () => { if (player === audio) stopVoice(); };
      audio.onerror = failed;
      audio.src = URL.createObjectURL(clip);
      paintMemo();
      await audio.play();
    } catch { failed(); }
  }

  const stopTracks = stream => stream?.getTracks().forEach(t => t.stop());
  function releaseMic(take) {
    if (take.stream === null) return;
    clearTimeout(take.timer);
    stopTracks(take.stream);
    take.stream = null;
    TTS.playbackSession();
  }
  function stopMemo(discard = false) {
    const take = capture;
    if (!take && !clip && !memoError) return;
    if (discard) {
      clip = null; memoError = ""; stopVoice();
    }
    if (!take) { paintMemo(); return; }
    // Invalidate pending permission requests and late data from a previous turn.
    if (discard || !take.recorder) capture = null;
    try {
      if (take.recorder?.state === "recording") take.recorder.stop();
    } catch { capture = null; if (!discard) memoError = "Couldn’t finish. Try again."; }
    releaseMic(take);
    paintMemo();
  }
  async function startMemo() {
    TTS.stop(); Speech.stop(); stopMemo(true);
    const take = capture = {};
    const fail = error => {
      if (capture !== take) return;
      stopMemo(true);
      memoError = ({
        NotAllowedError: "Allow microphone access to record.",
        NotFoundError: "No microphone found.",
        NotReadableError: "Microphone busy. Try again.",
        NotSupportedError: "Audio format unavailable."
      })[error?.name] || "Couldn’t record. Try again.";
      paintMemo();
    };
    TTS.recordSession(); paintMemo();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (capture !== take) { stopTracks(stream); return; }
      take.stream = stream;
      const recorder = take.recorder = new MediaRecorder(stream), chunks = [];
      recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      recorder.onerror = e => fail(e.error);
      recorder.onstop = () => {
        if (capture !== take) return;
        releaseMic(take);
        capture = null;
        if (chunks.length) clip = new Blob(chunks, { type: recorder.mimeType || chunks[0].type });
        else memoError = "No audio captured. Try again.";
        paintMemo();
      };
      recorder.start();
      take.timer = setTimeout(() => { if (capture === take) stopMemo(); }, 15000);
      paintMemo();
    } catch (error) { fail(error); }
  }

  /* ---------------------------------------------------------------- Studio home */
  function home() {
    const next = P.nextLesson(), l = course[next];
    const row = i => { const l = course[i], r = saved.roles[i], e = saved.echo[i]; return `<li class="scene" style="${skin(unitOf(i))}"><span class="stop-no">${i + 1}</span><div><b lang="de">${esc(l.title)}</b><small>${esc(l.dialogueTitle)}</small></div>
        <a class="button small" href="#/sprechen/rolle/${i + 1}">Role-play${r ? ` <span class="pc">${r}%</span>` : ""}</a><a class="button small ghost" href="#/sprechen/echo/${i + 1}">Echo${e ? ` <span class="pc">${e}%</span>` : ""}</a></li>`; };
    const from = Math.max(0, next - 3);
    root().innerHTML = `
      <header class="view-head"><h1>Speak</h1><p class="lead">Speak aloud. Compare with the model or try the microphone.</p></header>
      <section class="start scene-start"><img src="assets/scenes/mosaic/${next + 1}.webp" alt="" width="920" height="673"><div><p>Your next scene</p><h2>${esc(l.dialogueTitle)}</h2><p>${name("A")} talks to you, and you answer. Read along first, then try it from memory.</p>
        <div class="action-row"><a class="button primary big" href="#/sprechen/rolle/${next + 1}">${icon("mic")} Start the scene</a></div></div></section>
      <ul class="rows speak-ways">
        <li><a href="#/sprechen/echo/${next + 1}"><span><b>Echo</b><small>Hear a sentence and say it back. Good for shy starts.</small></span>${icon("next", "go-ic")}</a></li>
        <li><a href="#/sprechen/antworte"><span><b lang="de">Antworte!</b><small>Six everyday questions, no script.</small></span>${saved.quick ? `<span class="row-end">${saved.quick} answered</span>` : ""}${icon("next", "go-ic")}</a></li>
        <li><a href="#/alltag"><span><b>By situation</b><small>At the café, at the doctor’s, on the phone</small></span>${icon("next", "go-ic")}</a></li>
        <li><a href="#/test/sprechen"><span><b>Oral exam</b><small>Introduction, word cards and picture cards, with the official scoring</small></span>${icon("next", "go-ic")}</a></li></ul>
      <h2 class="rows-title">Scenes from your lessons</h2>
      <ol class="scenes" start="${from + 1}">${course.slice(from, next + 1).map((_, k) => row(from + k)).reverse().join("")}</ol>
      <details class="options-box all-scenes"><summary>All ${course.length} scenes</summary><div><ol class="scenes">${course.map((_, i) => row(i)).join("")}</ol></div></details>${privacy()}`;
  }

  /* ---------------------------------------------------------------- Role-play and echo share one stage */
  const HELP = { read: "Read", hint: "First letters", none: "From memory" };
  const veil = (text, help) => help === "read" ? esc(text) : help === "hint" ? esc(text.replace(/([\p{L}])([\p{L}]*)/gu, (_, a, b) => a + "·".repeat(b.length))) : "";
  function start(mode, i) {
    leaveStage();
    const l = course[i];
    s = { mode, i, help: "read", role: "B", at: 0, results: [], busy: false, note: "" };
    s.lines = mode === "rolle" ? l.dialogue.map(([who, de, en]) => ({ who, de, en })) : l.phrases.map(([de, en]) => ({ who: "B", de: de.split(" / ")[0], en }));
    s.started = false;
    draw();
  }
  const mine = line => s.mode === "echo" || line.who === s.role;
  const name = who => window.LANG?.speakers?.[who] ?? (who === "A" ? "Tim" : "Noa");
  function draw() {
    const l = course[s.i], over = s.at >= s.lines.length;
    const bubble = (line, n) => {
      const me = mine(line), r = s.results[n];
      if (n > s.at || !s.started) return "";
      const current = n === s.at && me;
      return `<li class="bubble ${me ? "me" : ""} ${current ? "now" : ""}"><small>${me ? "You" : name(line.who)}</small>
        ${current && !r ? `<p class="cue" lang="en">${esc(line.en)}</p>${s.help !== "none" ? `<p lang="de">${veil(line.de, s.help)}</p>` : ""}` : r?.words ? spoken(r) : `<p lang="de">${esc(line.de)}</p>`}
        ${!TTS.supported || current && !r && s.mode !== "echo" ? "" : `<button class="icon-btn" type="button" data-sp-hear="${n}" aria-label="Listen: ${esc(line.de)}">${icon("sound")}</button>`}</li>`;
    };
    const line = s.lines[s.at], r = s.results[s.at];
    const controls = !s.started ? `<button class="button primary big" type="button" data-sp-begin>${s.mode === "rolle" ? "Start the scene" : "Start"}</button>`
      : over ? "" : !mine(line) ? `<p class="subtle" role="status">${name(line.who)} is speaking …</p><div class="turn-actions">${TTS.supported ? `<button class="button" type="button" data-sp-hold>${icon("sound")} Listen</button>` : ""}<button class="button" type="button" data-sp-skip>Continue</button></div>`
      : r ? `<div class="turn-actions"><button class="button" type="button" data-sp-again>Say it again</button><button class="button primary" type="button" data-sp-next>${s.at === s.lines.length - 1 ? "Finish" : "Next"}</button></div>`
      : Speech.available && !s.noMic ? `${micButton(s.busy ? "Listening · Finish" : "Speak")}<button class="button small" type="button" data-sp-self>Check without microphone</button>`
      : `<button class="button primary big" type="button" data-sp-self>I said it. Show the line</button>`;
    const checked = s.results.filter(x => x?.words);
    root().innerHTML = `
      <section class="stage" style="${skin(unitOf(s.i))}">
        <header class="stage-head"><a class="back-link" href="#/sprechen">All scenes</a><h1 lang="de">${esc(s.mode === "rolle" ? l.title : l.title)}</h1><p class="lead">${s.mode === "rolle" ? esc(l.dialogueTitle) : "Listen to each sentence, then say it back."}</p></header>
        <div class="stage-set">
          ${s.mode === "rolle" ? `<div class="seg" role="group" aria-label="Your role">${["B", "A"].map(w => `<button type="button" data-sp-role="${w}" class="${s.role === w ? "active" : ""}" aria-pressed="${s.role === w}">${w === "B" ? "Play yourself" : "Play Tim"}</button>`).join("")}</div>` : ""}
          <div class="seg" role="group" aria-label="Help">${Object.entries(HELP).map(([k, v]) => `<button type="button" data-sp-help="${k}" class="${s.help === k ? "active" : ""}" aria-pressed="${s.help === k}">${v}</button>`).join("")}</div>
          ${UI.speedButton()}</div>
        <ol class="talk">${s.lines.map(bubble).join("")}</ol>
        ${over ? finish(checked) : `<div class="stage-controls" aria-live="polite">${s.note ? `<p class="feedback bad">${esc(s.note)}</p>` : ""}${r?.self ? '<p class="turn-score">Compare your words with the line above.</p>' : r?.words ? `<p class="turn-score">${r.score === 100 ? "All the model words matched." : "The underlined words didn’t match the transcript."}</p>` : ""}${controls}${canRecord && s.started && mine(line) ? memoControls() : ""}</div>`}
        ${s.started ? "" : privacy()}
      </section>`;
    paintMemo();
    const controlsBox = root().querySelector(".stage-controls, .stage-end");
    if (s.started) controlsBox?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }
  const average = checked => checked.length ? Math.round(checked.reduce((a, x) => a + x.score, 0) / checked.length) : 0;
  function finish(checked) {
    const avg = average(checked);
    const next = s.help === "read" ? "hint" : s.help === "hint" ? "none" : null;
    return `<div class="stage-end"><h2>${s.mode === "echo" ? "Echo complete." : "Scene complete."}</h2><p>${checked.length ? `Average word match on ${checked.length} microphone ${checked.length === 1 ? "turn" : "turns"}: ${avg}%. This checks the transcript, not pronunciation.` : "You checked your own lines. Try the same words with less help."}</p><div class="action-row">${next ? `<button class="button primary" type="button" data-sp-level="${next}">Again: ${HELP[next].toLowerCase()}</button>` : ""}<button class="button" type="button" data-sp-level="${s.help}">Repeat</button><a class="button" href="#/stunden/${s.i + 1}">Open lesson ${s.i + 1}</a></div></div>`;
  }
  function advance() {
    if (!s) return;
    stopMemo(true);
    s.note = "";
    if (s.at >= s.lines.length) {
      const avg = average(s.results.filter(x => x?.words));
      const bucket = s.mode === "rolle" ? saved.roles : saved.echo;
      bucket[s.i] = Math.max(bucket[s.i] || 0, avg); write(STORE, saved);
      draw(); return;
    }
    draw();
    if (!mine(s.lines[s.at])) partner();
    else if (s.mode === "echo") say(s.lines[s.at].de, "F", null, `[data-sp-hear="${s.at}"]`);
  }
  function partner() {
    const run = s, at = s.at, line = s.lines[at];
    say(line.de, line.who === "A" ? "M" : "F", () => { if (s === run && s.at === at) { s.at += 1; advance(); } }, "[data-sp-hold]");
  }
  function record(alternatives) {
    const line = s.lines[s.at];
    // Self-checks count as practice. Only microphone turns enter the average.
    s.results[s.at] = alternatives ? Speech.best(line.de, alternatives) : { self: true };
    hit(1); s.note = ""; draw();
    if (!alternatives) say(line.de, line.who === "A" ? "M" : "F", null, `[data-sp-hear="${s.at}"]`);
  }

  /* ---------------------------------------------------------------- Antworte! */
  let q = null;
  function quick() {
    const reach = P.nextLesson() + 1, pool = QUICK_QUESTIONS.filter(x => x[3] <= Math.max(6, reach));
    q = { items: shuffle(pool).slice(0, 6), i: 0, shown: false, heard: "", busy: false, note: "", text: false };
    drawQuick(); ask();
  }
  function ask() {
    if (!q || q.i >= q.items.length || !TTS.supported) return;
    const run = q, i = q.i;
    TTS.speak([["M", q.items[i][0]]], { control: "[data-qk-hear]", onFail: () => {
      if (q === run && q.i === i && !q.text) { q.text = true; drawQuick(); }
    } });
  }
  function drawQuick() {
    if (q.i >= q.items.length) { root().innerHTML = `<section class="stage"><div class="stage-end"><h1>Six questions answered.</h1><p>Each one could come up in Sprechen Teil 1 or 2.</p><div class="action-row"><button class="button primary" type="button" data-qk-restart>Six more</button><a class="button" href="#/sprechen">Back to Speak</a></div></div></section>`; return; }
    const [de, en, model] = q.items[q.i];
    root().innerHTML = `
      <section class="stage"><header class="stage-head"><a class="back-link" href="#/sprechen">Speak</a><h1 lang="de">Antworte!</h1><p class="lead">Question ${q.i + 1} of ${q.items.length}. Answer in a full sentence, about yourself.</p></header>
        <div class="ask">${TTS.supported ? `<div class="action-row"><button class="button" type="button" data-qk-hear>${icon("sound")} Hear the question</button>${UI.speedButton()}</div>` : ""}${q.text || !TTS.supported ? `<p class="ask-text" lang="de">${esc(de)}</p><p class="subtle">${esc(en)}</p>` : `<button class="button ghost" type="button" data-qk-text>Show it in writing</button>`}</div>
        <div class="stage-controls" aria-live="polite">${q.note ? `<p class="feedback bad">${esc(q.note)}</p>` : ""}${q.heard ? `<div class="said"><small>The browser heard</small><p lang="de">${esc(q.heard)}</p></div>` : ""}
          ${q.shown ? `<div class="said model"><small>One possible answer</small><p lang="de">${esc(model)} ${TTS.supported ? `<button class="icon-btn" type="button" data-qk-model aria-label="Listen to the answer">${icon("sound")}</button>` : ""}</p></div><button class="button primary big" type="button" data-qk-next>${q.i === q.items.length - 1 ? "Finish" : "Next question"}</button>`
          : `${Speech.available && !q.noMic ? micButton(q.busy ? "Listening · Finish" : q.heard ? "Say it again" : "Answer") : ""}<button class="button" type="button" data-qk-show>Compare with an answer</button>`}</div>${privacy()}</section>`;
  }

  document.addEventListener("click", event => {
    const t = event.target.closest?.("#view-speak button"); if (!t) return;
    const d = t.dataset;
    if (s) {
      if ("spBegin" in d) { s.started = true; s.at = 0; advance(); }
      if (d.spRole) { TTS.stop(); const keep = s.help; start(s.mode, s.i); s.role = d.spRole; s.help = keep; draw(); }
      if (d.spHelp) { s.help = d.spHelp; draw(); }
      if (d.spLevel) { const { mode, i, role } = s; start(mode, i); s.role = role; s.help = d.spLevel; s.started = true; advance(); }
      if ("spRecord" in d) { if (capture) stopMemo(); else startMemo(); }
      if ("spVoice" in d) playVoice();
      if ("spModel" in d || d.spHear || "spMic" in d || "spSelf" in d) stopVoice();
      if ("spModel" in d || d.spHear) {
        const line = s.lines[d.spHear ?? s.at];
        say(line.de, line.who === "A" ? "M" : "F");
      }
      if ("spHold" in d) partner();
      if ("spSkip" in d) { const at = s.at; TTS.stop(); if (s.at === at) { s.at += 1; advance(); } }
      if ("spSelf" in d) { Speech.stop(); s.busy = false; record(null); }
      if ("spAgain" in d) { TTS.stop(); stopMemo(true); s.results[s.at] = null; draw(); }
      if ("spNext" in d) { TTS.stop(); s.at += 1; advance(); }
      if ("spMic" in d) {
        if (s.busy) { Speech.submit(); return; }
        const run = s; s.busy = true; s.note = ""; draw();
        Speech.listen({
          onStatus: msg => { if (s !== run || !s.busy) return; s.note = msg; draw(); },
          onResult: a => { if (s !== run) return; s.busy = false; s.note = ""; record(a); },
          onError: (m, code) => { if (s !== run) return; s.busy = false; s.note = m; if (/allowed|capture/.test(code)) s.noMic = true; draw(); }
        });
      }
    }
    if (q) {
      if ("qkHear" in d) ask();
      if ("qkText" in d) { q.text = true; drawQuick(); }
      if ("qkShow" in d) { Speech.stop(); q.busy = false; q.shown = true; q.text = true; saved.quick += 1; write(STORE, saved); hit(1); drawQuick(); }
      if ("qkModel" in d) say(q.items[q.i][2]);
      if ("qkNext" in d) { q.i += 1; Object.assign(q, { shown: false, heard: "", note: "", text: false }); drawQuick(); ask(); }
      if ("qkRestart" in d) quick();
      if ("qkMic" in d || "spMic" in d) {
        if (q.busy) { Speech.submit(); return; }
        const run = q; q.busy = true; q.note = ""; drawQuick();
        Speech.listen({
          onStatus: msg => { if (q !== run || !q.busy) return; q.note = msg; drawQuick(); },
          onResult: a => { if (q !== run) return; q.busy = false; q.note = ""; q.heard = a[0]; drawQuick(); },
          onError: (m, code) => { if (q !== run) return; if (/allowed|capture/.test(code)) q.noMic = true; q.busy = false; q.note = m; drawQuick(); }
        });
      }
    }
  });
  function leaveStage() { stopMemo(true); Speech.stop(); }
  window.addEventListener("hashchange", leaveStage, true);
  window.addEventListener("pagehide", leaveStage);
  // Background tabs can suspend the safety timer.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    if (capture) stopMemo();
    Speech.stop();
    if (s?.busy) { s.busy = false; draw(); }
    if (q?.busy) { q.busy = false; drawQuick(); }
  });

  P.register("sprechen", { title: "Speak", el: "view-speak", render(sub, id) {
    const i = Math.min(course.length, Math.max(1, Math.trunc(Number(id)) || 1)) - 1;
    s = null; q = null;
    if (sub === "rolle" || sub === "echo") start(sub, i);
    else if (sub === "antworte") quick();
    else home();
  } });
})();
