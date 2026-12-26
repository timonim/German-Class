/* Wortbahn — Goethe-Zertifikat A1 (Start Deutsch 1) preparation:
   full mock exams, part-by-part training, spelling and number listening, speaking and writing trainers,
   and an exam guide. Uses window.A1_EXAM (exam-data.js) and window.PRACTICE_DATA (practice-data.js).
   practice.js hands sub-routes of #/test to A1Exam.render(sub). */
window.A1Exam = (() => {
  const X = window.A1_EXAM;
  const P = window.PRACTICE_DATA || {};
  const view = () => document.getElementById("view-quiz");
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  const br = text => esc(text).replace(/\n/g, "<br>");
  const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const store = {
    get(key, fallback) { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } },
    drop(key) { try { localStorage.removeItem(key); } catch { /* storage unavailable */ } }
  };
  const fmt = n => (Math.round(n * 10) / 10).toLocaleString("de-DE");
  const LETTERS = ["a", "b", "c"];
  const umlautBar = () => `<div class="umlaut-bar" aria-label="Special characters">${["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"].map(ch => `<button type="button" data-insert="${ch}">${ch}</button>`).join("")}</div>`;
  const sayBtn = text => canTTS ? `<button class="icon-btn" type="button" data-say="${esc(text)}" aria-label="Listen: ${esc(text)}">${UI.icon("sound")}</button>` : "";
  function copyText(text, btn) {
    const done = () => {
      if (!btn) return;
      const orig = btn.textContent;
      btn.textContent = "✓ Copied!";
      setTimeout(() => { if (document.body.contains(btn)) btn.textContent = orig; }, 2000);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch { /* ignore */ }
    ta.remove();
  }

  /* ================================================================ Audio */
  const canTTS = Boolean(window.TTS?.supported);
  /* Plays dialogue lines (two voices where the browser has them) `times` times, with a pause in between.
     All speech goes through TTS (tts.js), which handles the iPhone and iPad quirks. */
  const playLines = (lines, times, opts = {}) => window.TTS ? TTS.speak(lines, { times, ...opts }) : opts.onFail?.();
  const say = (text, opts) => playLines([["D", text]], 1, opts);
  function stopAudio() { window.TTS?.stop(); }

  /* ================================================================ Recorder (speak, then listen back) */
  const canRecord = Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  const clips = {};
  let recorder = null, recordingKey = null;
  const recorderHTML = key => !canRecord ? "" : `<div class="ex-rec" data-rec="${esc(key)}">${recorderInner(key)}</div>`;
  function recorderInner(key) {
    const active = recordingKey === key;
    return `<button class="button small ${active ? "ex-rec-on" : ""}" type="button" data-x-rec="${esc(key)}">${active ? "⏹ Stop recording" : clips[key] ? "Record again" : "Record yourself"}</button>${clips[key] && !active ? `<audio controls src="${clips[key]}" aria-label="Your recording"></audio>` : ""}${active ? `<span class="ex-rec-dot" role="status">Recording…</span>` : ""}`;
  }
  function paintRecorders() { document.querySelectorAll("[data-rec]").forEach(el => { el.innerHTML = recorderInner(el.dataset.rec); }); }
  async function toggleRecord(key) {
    if (recorder) { recorder.stop(); return; }
    let stream;
    window.TTS?.recordSession();
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { window.TTS?.playbackSession(); document.querySelectorAll(`[data-rec="${CSS.escape(key)}"]`).forEach(el => { el.insertAdjacentHTML("beforeend", `<span class="subtle">Microphone not available. Speak out loud anyway.</span>`); }); return; }
    stopAudio();
    const chunks = [];
    recorder = new MediaRecorder(stream);
    recordingKey = key;
    recorder.ondataavailable = event => chunks.push(event.data);
    recorder.onstop = () => {
      stream.getTracks().forEach(track => track.stop());
      window.TTS?.playbackSession();
      if (clips[key]) URL.revokeObjectURL(clips[key]);
      clips[key] = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }));
      recorder = null; recordingKey = null;
      paintRecorders();
    };
    recorder.start();
    paintRecorders();
  }
  function stopRecording() { if (recorder) recorder.stop(); }

  /* ================================================================ Countdown timers */
  let tick = null;
  function startTicker() {
    clearInterval(tick);
    tick = setInterval(() => {
      document.querySelectorAll("[data-deadline]").forEach(el => {
        const left = Math.round((Number(el.dataset.deadline) - Date.now()) / 1000);
        el.textContent = left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "Zeit ist um";
        el.classList.toggle("over", left <= 0);
        el.classList.toggle("low", left > 0 && left <= 120);
      });
      document.querySelectorAll("[data-countup]").forEach(el => {
        const s = Math.round((Date.now() - Number(el.dataset.countup)) / 1000);
        const limit = Number(el.dataset.limit || 0);
        el.textContent = `${s} s${limit ? ` / ca. ${limit} s` : ""}`;
        el.classList.toggle("over", limit > 0 && s > limit);
      });
    }, 500);
  }

  /* ================================================================ Exam items */
  const setById = id => X.sets.find(s => s.id === id) || X.sets[0];
  const TEILE = {
    h1: { module: "Hören", n: 1, de: "Was ist richtig? Kreuzen Sie an: a, b oder c. Sie hören jeden Text zweimal.", en: "Read the question first, then play the text. Each text plays twice.", start: 1 },
    h2: { module: "Hören", n: 2, de: "Kreuzen Sie an: Richtig oder Falsch. Sie hören jeden Text einmal.", en: "Each announcement plays only once. Read the statement before you press play.", start: 7 },
    h3: { module: "Hören", n: 3, de: "Was ist richtig? Kreuzen Sie an: a, b oder c. Sie hören jeden Text zweimal.", en: "Phone messages. Each one plays twice.", start: 11 },
    l1: { module: "Lesen", n: 1, de: "Lesen Sie die beiden Texte und die Aufgaben 1 bis 5. Kreuzen Sie an: Richtig oder Falsch.", en: "Two short texts. Decide whether each statement is true or false.", start: 1 },
    l2: { module: "Lesen", n: 2, de: "Lesen Sie die Texte und die Aufgaben 6 bis 10. Wo finden Sie Informationen? Kreuzen Sie an: a oder b.", en: "Which website or ad fits the situation? Tap a or b.", start: 6 },
    l3: { module: "Lesen", n: 3, de: "Lesen Sie die Texte und die Aufgaben 11 bis 15. Kreuzen Sie an: Richtig oder Falsch.", en: "Signs and notices. True or false?", start: 11 },
    s1: { module: "Schreiben", n: 1, de: "", en: "Read the text and fill in the five missing details. Copy names, numbers and dates exactly.", start: 1 },
    s2: { module: "Schreiben", n: 2, de: "Schreiben Sie zu jedem Punkt ein bis zwei Sätze (circa 30 Wörter). Schreiben Sie auch eine Anrede und einen Gruß.", en: "Write one or two sentences for each point, plus a greeting and a sign-off.", start: 0 }
  };
  const teilName = key => `${TEILE[key].module} Teil ${TEILE[key].n}`;

  /* Collect the items of one Teil from one set (exam) or from all sets (training). */
  function itemsFor(teil, sets) {
    const group = { h: "hoeren", l: "lesen" }[teil[0]];
    const part = `teil${teil[1]}`;
    if (teil === "l1") return sets.flatMap(s => s.lesen.teil1.map((text, t) => ({ ...text, items: text.items.map(([q, a], i) => ({ key: `${s.id}-l1-${t}-${i}`, q, a })) })));
    if (teil === "s1") return sets.map(s => ({ key: `${s.id}-s1`, ...s.schreiben.teil1 }));
    return sets.flatMap(s => s[group][part].map((item, i) => ({ key: `${s.id}-${teil}-${i}`, ...item })));
  }
  const flatItems = (teil, items) => teil === "l1" ? items.flatMap(text => text.items) : items;

  function isRight(teil, item, value) {
    if (value === undefined || value === null) return false;
    return value === item.a;
  }

  /* Form answers: ignore case, spaces and leading zeros in dates and numbers. */
  const canon = s => String(s).toLowerCase().replace(/ß/g, "ss").replace(/str\./g, "strasse").replace(/\s+/g, "").replace(/(^|\.)0(\d)/g, "$1$2");
  function formFieldRight(field, value) {
    if (!value) return false;
    if (field.choice) return value === field.a[0];
    if (field.digits) return value.replace(/\D/g, "") === field.a[0].replace(/\D/g, "");
    if (field.a.some(ans => canon(ans) === canon(value))) return true;
    return Boolean(field.loose && field.loose.every(part => canon(value).includes(canon(part))));
  }
  const blankFields = form => form.fields.filter(f => !f.given);

  /* ================================================================ Rendering one Teil */
  const TRAP_RE = /\b(leider|nicht|sondern|lieber|aber|doch|nur|erst|kein|keine|keinen|keiner|keinem|verspätung|geschlossen|kaputt|außer betrieb|statt|normalerweise|eigentlich|ausverkauft)\b/gi;
  function highlightTraps(text) {
    return esc(text).replace(TRAP_RE, match => `<mark class="ex-trap">${match}</mark>`);
  }

  /* The label of a listening button. Icon and words change; the button keeps its size (.ex-play). */
  const playLabel = (status, times, train) => {
    const [name, text] = status === "playing" ? ["pause", "Pause"] : status === "paused" ? ["play", "Weiter"]
      : status === "done" ? (train ? ["play", "Noch einmal"] : ["check", "Gehört"]) : ["play", `Abspielen (${times === 2 ? 2 : 1}×)`];
    return `${UI.icon(name)}<span>${text}</span>`;
  };

  function playButton(key, item, times, state) {
    const status = state.plays[key];
    if (!canTTS) return `<details class="transcript" open><summary>Audio unavailable in this browser. Read the transcript.</summary><div class="reading-text" lang="de">${item.lines.map(([, t]) => esc(t)).join("<br>")}</div></details>`;
    const active = status === "playing" || status === "paused";
    const disabled = status === "done" && !state.train;
    const slowBtn = state.train ? `<button class="button small ghost ex-slow" type="button" data-x-play="${esc(key)}" data-times="1" data-rate="0.72">0.75×</button>` : "";
    return `<button class="button small ex-play ${status === "done" ? "done" : active ? "playing" : ""}" type="button" data-x-play="${esc(key)}" data-times="${times}" ${disabled ? "disabled" : ""}>${playLabel(status, times, state.train)}</button>${slowBtn}`;
  }

  function choiceRow(key, options, value, state, item) {
    const checked = state.checked;
    return `<div class="ex-choices ${options.length === 2 ? "two" : ""}" role="radiogroup">${options.map(([label, val], i) => {
      const chosen = value === val;
      const cls = checked ? (val === item.a ? "right" : chosen ? "wrong" : "") : "";
      return `<button class="ex-choice ${chosen ? "chosen" : ""} ${cls}" type="button" role="radio" aria-checked="${chosen}" data-x-answer="${esc(key)}" data-val="${esc(JSON.stringify(val))}" ${checked ? "disabled" : ""}><span class="ex-letter">${esc(i < 3 && options.length === 3 ? LETTERS[i] : options.length === 2 && typeof val === "number" ? LETTERS[i] : label[0])}</span><span>${esc(label)}</span></button>`;
    }).join("")}</div>`;
  }
  const rfOptions = [["Richtig", true], ["Falsch", false]];

  function explain(teil, item) {
    if (teil[0] === "h") return `<details class="transcript"><summary>Transkript</summary><div class="reading-text" lang="de">${item.lines.map(([who, t]) => `${who === "D" ? "" : `<b>${who === "F" ? "Frau" : "Mann"}:</b> `}${highlightTraps(t)}`).join("<br>")}</div><p class="ex-trap-note">Highlighted words often signal a correction or trap.</p></details>`;
    if (item.why) return `<p class="ex-why" lang="de">${esc(item.why)}</p>`;
    return "";
  }

  function teilBody(teil, items, state) {
    const meta = TEILE[teil];
    let n = meta.start;
    const mark = item => state.checked ? `<span class="ex-mark ${isRight(teil, item, state.answers[item.key]) ? "ok" : "bad"}">${isRight(teil, item, state.answers[item.key]) ? "✓" : "✗"}</span>` : "";
    if (teil[0] === "h") {
      const times = teil === "h2" ? 1 : 2;
      return items.map(item => `
        <article class="ex-item" id="item-${esc(item.key)}">
          <div class="ex-item-head"><span class="ex-num">${n++}</span><p class="ex-q" lang="de">${esc(item.q)}</p>${mark(item)}</div>
          <div class="ex-item-audio">${playButton(item.key, item, times, state)}<span class="subtle" data-play-note="${esc(item.key)}"></span></div>
          ${choiceRow(item.key, teil === "h2" ? rfOptions : item.o.map((o, i) => [o, i]), state.answers[item.key], state, item)}
          ${state.checked ? explain(teil, item) : ""}
        </article>`).join("");
    }
    if (teil === "l1") {
      return items.map(text => `
        <div class="ex-reading">
          <div class="ex-letter-text" lang="de"><p class="reading-title">${esc(text.title)}</p>${br(text.text)}</div>
          <div class="ex-statements">${text.items.map(item => `
            <article class="ex-item compact"><div class="ex-item-head"><span class="ex-num">${n++}</span><p class="ex-q" lang="de">${esc(item.q)}</p>${mark(item)}</div>
            ${choiceRow(item.key, rfOptions, state.answers[item.key], state, item)}</article>`).join("")}</div>
        </div>`).join("");
    }
    if (teil === "l2") {
      return items.map(item => `
        <article class="ex-item">
          <div class="ex-item-head"><span class="ex-num">${n++}</span><p class="ex-q" lang="de">${esc(item.q)}</p>${mark(item)}</div>
          <div class="ex-ads" role="radiogroup">${item.ads.map(([name, text], i) => {
            const chosen = state.answers[item.key] === i;
            const cls = state.checked ? (i === item.a ? "right" : chosen ? "wrong" : "") : "";
            return `<button class="ex-ad ${chosen ? "chosen" : ""} ${cls}" type="button" role="radio" aria-checked="${chosen}" data-x-answer="${esc(item.key)}" data-val="${i}" ${state.checked ? "disabled" : ""} lang="de"><span class="ex-letter">${LETTERS[i]}</span><b>${esc(name)}</b><span>${br(text)}</span></button>`;
          }).join("")}</div>
          ${state.checked ? explain(teil, item) : ""}
        </article>`).join("");
    }
    if (teil === "l3") {
      return items.map(item => `
        <article class="ex-item">
          <div class="ex-item-head"><span class="ex-num">${n++}</span><p class="ex-place" lang="de">${esc(item.place)}</p>${mark(item)}</div>
          <div class="ex-sign" lang="de">${br(item.sign)}</div>
          <p class="ex-q" lang="de">${esc(item.q)}</p>
          ${choiceRow(item.key, rfOptions, state.answers[item.key], state, item)}
          ${state.checked ? explain(teil, item) : ""}
        </article>`).join("");
    }
    if (teil === "s1") return items.map(form => formHTML(form, state)).join("");
    return "";
  }

  function formHTML(form, state) {
    let n = 1;
    return `
      <div class="ex-reading single"><div class="ex-letter-text" lang="de">${esc(form.text)}</div></div>
      <p class="ex-instruction" lang="de">${esc(form.task)}</p>
      <div class="ex-form" lang="de">
        <p class="ex-form-title">${esc(form.form)}</p>
        ${form.fields.map(field => {
          if (field.given) return `<div class="ex-form-row given"><span>${esc(field.label)}</span><b>${esc(field.given)}</b></div>`;
          const key = `${form.key}-${form.fields.indexOf(field)}`;
          const value = state.answers[key] || "";
          const ok = state.checked ? formFieldRight(field, value) : null;
          const num = n++;
          const fix = state.checked && !ok ? `<small class="ex-fix">✔ ${esc(field.a[0])}</small>` : "";
          if (field.choice) return `<div class="ex-form-row"><span><i class="ex-num small">${num}</i>${esc(field.label)}</span><div class="ex-boxes" role="radiogroup" aria-label="${esc(field.label)}">${field.choice.map(c => `<button type="button" class="ex-box ${value === c ? "chosen" : ""}" role="radio" aria-checked="${value === c}" data-x-form="${esc(key)}" data-val="${esc(c)}" ${state.checked ? "disabled" : ""}><span class="ex-tick">${value === c ? "✕" : ""}</span>${esc(c)}</button>`).join("")}</div>${fix}</div>`;
          return `<label class="ex-form-row"><span><i class="ex-num small">${num}</i>${esc(field.label)}</span><input type="text" data-x-input="${esc(key)}" value="${esc(value)}" autocomplete="off" autocorrect="off" spellcheck="false" class="${ok === null ? "" : ok ? "is-ok" : "is-wrong"}" ${state.checked ? "disabled" : ""}>${fix}</label>`;
        }).join("")}
      </div>
      ${state.checked ? "" : umlautBar()}`;
  }

  /* ================================================================ Mock exam run */
  const RUN_KEY = "sprechen-a1-run-v1";
  const HISTORY_KEY = "sprechen-a1-history-v1";
  const MISTAKES_KEY = "sprechen-a1-mistakes-v1";
  const loadMistakes = () => store.get(MISTAKES_KEY, []);
  function updateMistakes(updates) {
    const map = new Map(loadMistakes().map(m => [m.key, m]));
    updates.forEach(({ teil, key, ok }) => {
      if (ok) map.delete(key);
      else map.set(key, { teil, key });
    });
    store.set(MISTAKES_KEY, [...map.values()]);
  }
  function findItemByKey(teil, key) {
    const all = itemsFor(teil, X.sets);
    if (teil === "l1") {
      for (const text of all) {
        const hit = text.items.find(i => i.key === key);
        if (hit) return { ...hit, text };
      }
      return null;
    }
    return all.find(i => i.key === key) || null;
  }
  const STEPS = ["h1", "h2", "h3", "l1", "l2", "l3", "s1", "s2", "p1", "p2", "p3", "bew", "result"];
  const STEP_LABEL = { h1: "Hören 1", h2: "Hören 2", h3: "Hören 3", l1: "Lesen 1", l2: "Lesen 2", l3: "Lesen 3", s1: "Schreiben 1", s2: "Schreiben 2", p1: "Sprechen 1", p2: "Sprechen 2", p3: "Sprechen 3", bew: "Bewertung", result: "Ergebnis" };
  let run = store.get(RUN_KEY, null);
  const saveRun = () => run ? store.set(RUN_KEY, run) : store.drop(RUN_KEY);
  const examHistory = () => store.get(HISTORY_KEY, []);

  function newRun(setId, withSpeaking) {
    const set = setById(setId);
    const drawPair = n => { const [a, b] = shuffle([...Array(n).keys()]); return [a, b]; };
    const t3 = shuffle([...Array(set.sprechen.teil3.length).keys()]);
    run = {
      set: set.id, step: 0, answers: {}, plays: {}, writing: "", deadlines: {}, started: Date.now(), withSpeaking,
      draw: {
        spell: pick(X.teil1.spell), number: pick(X.teil1.number),
        t2: set.sprechen.teil2.map(topic => drawPair(topic.cards.length)),
        t3: [[t3[0], t3[1]], [t3[2], t3[3]]]
      },
      speak: { t1: [null, null, null], t2: [null, null, null, null], t3: [null, null, null, null] },
      letter: { p: [null, null, null], form: null }
    };
    saveRun();
  }

  function moduleScores(r) {
    const set = setById(r.set);
    const count = teil => flatItems(teil, itemsFor(teil, [set])).filter(item => isRight(teil, item, r.answers[item.key])).length;
    const teil = { h1: count("h1"), h2: count("h2"), h3: count("h3"), l1: count("l1"), l2: count("l2"), l3: count("l3") };
    const form = itemsFor("s1", [set])[0];
    teil.s1 = blankFields(form).filter(field => formFieldRight(field, r.answers[`${form.key}-${form.fields.indexOf(field)}`])).length;
    const sum = list => list.reduce((s, v) => s + (v || 0), 0);
    teil.s2 = sum(r.letter.p) + (r.letter.form || 0);
    const speakDone = r.withSpeaking && [...r.speak.t1, ...r.speak.t2, ...r.speak.t3].every(v => v !== null);
    teil.p1 = sum(r.speak.t1); teil.p2 = sum(r.speak.t2); teil.p3 = sum(r.speak.t3);
    const raw = { hoeren: teil.h1 + teil.h2 + teil.h3, lesen: teil.l1 + teil.l2 + teil.l3, schreiben: teil.s1 + teil.s2, sprechen: speakDone ? teil.p1 + teil.p2 + teil.p3 : null };
    const scaled = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, v === null ? null : v * 25 / 15]));
    const written = scaled.hoeren + scaled.lesen + scaled.schreiben;
    const total = speakDone ? Math.round(written + scaled.sprechen) : null;
    return { teil, raw, scaled, written, total };
  }
  const grade = total => total >= 90 ? "sehr gut" : total >= 80 ? "gut" : total >= 70 ? "befriedigend" : total >= 60 ? "ausreichend" : "nicht bestanden";

  function examBar(step) {
    const set = setById(run.set);
    const key = STEPS[step];
    const module = key[0] === "l" ? "lesen" : key[0] === "s" ? "schreiben" : null;
    const deadline = module && run.deadlines[module];
    return `
      <div class="ex-bar">
        <button class="button small" type="button" data-x-pause>${UI.icon("pause")}<span>Pause<span class="ex-pause-what"> exam</span></span></button>
        <span class="ex-bar-title">${esc(set.title)} · <b>${esc(STEP_LABEL[key])}</b></span>
        ${deadline ? `<span class="ex-timer" data-deadline="${deadline}" role="timer" aria-label="Time left"></span>` : key[0] === "h" ? `<span class="ex-timer muted">ca. 20 Min.</span>` : ""}
      </div>
      <ol class="ex-steps" aria-label="Exam progress">${STEPS.slice(0, -1).map((s, i) => `<li class="${i < step ? "done" : i === step ? "now" : ""} ${s[0] === "p" && !run.withSpeaking ? "skip" : ""}" title="${STEP_LABEL[s]}"${i === step ? ' aria-current="step"' : ""}><span class="sr-only">${STEP_LABEL[s]}</span></li>`).join("")}</ol>`;
  }

  function renderRun() {
    if (!run) return renderExamHome();
    Object.keys(run.plays).forEach(k => { if (run.plays[k] === "playing" || run.plays[k] === "paused") delete run.plays[k]; });
    const key = STEPS[run.step];
    if (key === "l1" && !run.deadlines.lesen) { run.deadlines.lesen = Date.now() + 25 * 60e3; saveRun(); }
    if (key === "s1" && !run.deadlines.schreiben) { run.deadlines.schreiben = Date.now() + 20 * 60e3; saveRun(); }
    if (key === "result") return renderResult();
    if (key === "bew") return renderAssessment();
    if (key[0] === "p") return renderSpeakingStep(key);
    const set = setById(run.set);
    const meta = TEILE[key];
    const items = key === "s2" ? [] : itemsFor(key, [set]);
    const state = { answers: run.answers, plays: run.plays, checked: false, train: false };
    let body;
    if (key === "s2") {
      const letter = X.letters[set.schreiben.teil2];
      body = `${letterTask(letter)}
        <textarea id="exLetter" class="writing-area" rows="9" lang="de" aria-label="Your message in German" placeholder="Schreiben Sie hier Ihren Text …" spellcheck="false" data-x-letter>${esc(run.writing)}</textarea>
        <p class="subtle" id="exWords">${wordCountText(run.writing)}</p>${umlautBar()}`;
    } else body = teilBody(key, items, state);
    const open = key[0] === "s" ? 0 : flatItems(key, items).filter(item => run.answers[item.key] === undefined).length;
    const isLastOfModule = ["h3", "l3", "s2"].includes(key);
    view().innerHTML = `
      <section class="ex-shell">
        ${examBar(run.step)}
        <header class="ex-teil-head">
          <h1>${esc(teilName(key))}</h1>
          ${meta.de ? `<p class="ex-instruction" lang="de">${esc(meta.de)}</p>` : ""}
          <p class="subtle">${esc(meta.en)}</p>
          ${key === "h1" ? `<p class="ex-tip">Turn the sound on. In the real exam the recording runs by itself, with time to read each question first. Here you start each text yourself.</p>` : ""}
          ${key === "l1" ? `<p class="ex-tip">Lesen: 25 minutes for all three parts. No dictionary.</p>` : ""}
          ${key === "s1" ? `<p class="ex-tip">Schreiben: 20 minutes for both parts.</p>` : ""}
        </header>
        <div class="ex-body">${body}</div>
        <div class="ex-nav">
          ${run.step > 0 && key[0] !== "h" && STEPS[run.step - 1][0] === key[0] ? `<button class="button" type="button" data-x-step="-1">Zurück</button>` : "<span></span>"}
          <span class="subtle" data-open-count>${open ? `${open} unanswered` : ""}</span>
          <button class="button primary" type="button" data-x-step="1">${isLastOfModule ? `${meta.module} beenden` : "Weiter"}</button>
        </div>
      </section>`;
    startTicker();
  }

  function letterTask(letter) {
    return `<div class="ex-task" lang="de"><p>${esc(letter.task)}</p><ul>${letter.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>
      <details class="help-box"><summary>Read the task in English</summary><p>${esc(letter.translation)}</p></details>`;
  }
  const countWords = text => text.trim() ? text.trim().split(/\s+/).length : 0;
  const wordCountText = text => { const n = countWords(text); return `${n} ${n === 1 ? "word" : "words"} · ${n >= 25 && n <= 50 ? "✓ about right" : n > 50 ? "longer texts don’t earn extra points" : "aim for about 30"}`; };

  /* ---- Sprechen in the mock exam: guided, self-assessed with the official scheme. */
  function scorePick(path, max, value, labels) {
    const opts = [[max, labels[0]], [max / 2, labels[1]], [0, labels[2]]];
    return `<div class="ex-score" role="radiogroup" aria-label="Your score">${opts.map(([v, label]) => `<button type="button" class="ex-score-btn ${value === v ? "chosen" : ""}" role="radio" aria-checked="${value === v}" data-x-score="${path}" data-val="${v}"><b>${fmt(v)}</b><span>${esc(label)}</span></button>`).join("")}</div>`;
  }
  const SCORE_Q = ["Clear and understandable", "Understood with effort / incomplete", "Not done / not understandable"];

  function renderSpeakingStep(key) {
    const set = setById(run.set);
    const T1 = X.teil1;
    let title, intro, body;
    if (key === "p1") {
      title = "Sprechen Teil 1 · Sich vorstellen";
      intro = "Introduce yourself using the keywords, then spell and say a number. 1 point each.";
      body = `
        <div class="ex-speak">
          <div class="ex-examiner"><span class="ex-avatar">${UI.icon("person")}</span><p lang="de">„${esc(T1.intro)}“</p>${canTTS ? `<button class="button small" type="button" data-x-say="${esc(T1.intro)}">▶ Hören</button>` : ""}</div>
          <div class="word-bank">${T1.keywords.map(k => `<span class="bank-word static" lang="de">${esc(k)}</span>`).join("")}</div>
          <div class="ex-speak-tools"><span class="ex-timer" data-countup="${Date.now()}" data-limit="80"></span>${recorderHTML("p1-intro")}</div>
          <details class="help-box"><summary>Model answer</summary><p lang="de">${esc(T1.model)} ${sayBtn(T1.model)}</p></details>
          <h3>1 · Vorstellung</h3>${scorePick("t1.0", 1, run.speak.t1[0], ["I used most keywords in sentences", "Only a few keywords / hard to follow", "Not done"])}
          <div class="ex-examiner"><span class="ex-avatar">${UI.icon("person")}</span><p lang="de">„${esc(run.draw.spell)}“</p>${canTTS ? `<button class="button small" type="button" data-x-say="${esc(run.draw.spell)}">▶ Hören</button>` : ""}</div>
          <h3>2 · Buchstabieren</h3>${scorePick("t1.1", 1, run.speak.t1[1], ["Spelled with German letter names", "Some letters in English / unclear", "Not done"])}
          <div class="ex-examiner"><span class="ex-avatar">${UI.icon("person")}</span><p lang="de">„${esc(run.draw.number)}“</p>${canTTS ? `<button class="button small" type="button" data-x-say="${esc(run.draw.number)}">▶ Hören</button>` : ""}</div>
          <h3>3 · Nummer</h3>${scorePick("t1.2", 1, run.speak.t1[2], ["Said the number in German", "Hesitant / some digits wrong", "Not done"])}
        </div>`;
    } else if (key === "p2") {
      title = "Sprechen Teil 2 · Um Informationen bitten und Informationen geben";
      intro = "Two topics. For each: ask a question with the word on your card (2 points), then answer your partner’s question (1 point).";
      body = set.sprechen.teil2.map((topic, t) => {
        const [mine, theirs] = run.draw.t2[t];
        const [word, q] = topic.cards[mine];
        const [pWord, pq, pa] = topic.cards[theirs];
        return `
          <div class="ex-speak">
            <h2 class="ex-topic">Thema ${t + 1}: <span lang="de">${esc(topic.thema)}</span></h2>
            <div class="ex-card-row"><div class="ex-card" lang="de"><small>Start Deutsch 1 · Sprechen Teil 2</small><span class="ex-card-topic">Thema: ${esc(topic.thema)}</span><b>${esc(word)}</b></div>
              <div><p><b>Your turn:</b> ask your partner a question with <i lang="de">${esc(word)}</i>.</p>${recorderHTML(`p2-q${t}`)}<details class="help-box"><summary>Model question</summary><p lang="de">${esc(q)} ${sayBtn(q)}</p></details></div></div>
            ${scorePick(`t2.${t * 2}`, 2, run.speak.t2[t * 2], SCORE_Q)}
            <div class="ex-examiner"><span class="ex-avatar">${UI.icon("person")}</span><p><b>Your partner asks</b> (card: <i lang="de">${esc(pWord)}</i>)</p>${canTTS ? `<button class="button small" type="button" data-x-say="${esc(pq)}">▶ Frage hören</button>` : `<p lang="de">„${esc(pq)}“</p>`}</div>
            <details class="help-box"><summary>Show the question and a model answer</summary><p lang="de"><b>${esc(pq)}</b><br>${esc(pa)} ${sayBtn(pa)}</p></details>
            ${recorderHTML(`p2-a${t}`)}
            ${scorePick(`t2.${t * 2 + 1}`, 1, run.speak.t2[t * 2 + 1], ["Answered in a sentence", "Short or partly wrong", "No answer"])}
          </div>`;
      }).join("");
    } else {
      title = "Sprechen Teil 3 · Bitten formulieren und darauf reagieren";
      intro = "Two picture cards. Make a request (2 points), then react to your partner’s request (1 point). A request, not a question!";
      body = run.draw.t3.map(([mine, theirs], r) => {
        const [emoji, word, request] = set.sprechen.teil3[mine];
        const [pEmoji, , pRequest, pReaction] = set.sprechen.teil3[theirs];
        return `
          <div class="ex-speak">
            <h2 class="ex-topic">Runde ${r + 1}</h2>
            <div class="ex-card-row"><div class="ex-card picture"><small>Start Deutsch 1 · Sprechen Teil 3</small><span class="ex-emoji" role="img" aria-label="Picture card">${emoji}</span></div>
              <div><p><b>Your turn:</b> ask your partner for something, using the picture.</p>${recorderHTML(`p3-r${r}`)}<details class="help-box"><summary>Word and model request</summary><p lang="de"><b>${esc(word)}</b> — ${esc(request)} ${sayBtn(request)}</p></details></div></div>
            ${scorePick(`t3.${r * 2}`, 2, run.speak.t3[r * 2], ["Clear polite request", "Understandable, but a question or unclear", "Not done"])}
            <div class="ex-examiner"><span class="ex-avatar">${UI.icon("person")}</span><p><b>Your partner asks you</b> <span class="ex-emoji small" aria-hidden="true">${pEmoji}</span></p>${canTTS ? `<button class="button small" type="button" data-x-say="${esc(pRequest)}">▶ Bitte hören</button>` : `<p lang="de">„${esc(pRequest)}“</p>`}</div>
            <details class="help-box"><summary>Show the request and a model reaction</summary><p lang="de"><b>${esc(pRequest)}</b><br>${esc(pReaction)} ${sayBtn(pReaction)}</p></details>
            ${scorePick(`t3.${r * 2 + 1}`, 1, run.speak.t3[r * 2 + 1], ["Reacted in words or with a gesture", "Partly fitting", "No reaction"])}
          </div>`;
      }).join("");
    }
    const all = { p1: run.speak.t1, p2: run.speak.t2, p3: run.speak.t3 }[key];
    const missing = all.filter(v => v === null).length;
    view().innerHTML = `
      <section class="ex-shell">
        ${examBar(run.step)}
        <header class="ex-teil-head"><h1>${esc(title)}</h1><p class="subtle">${esc(intro)}</p>
          ${key === "p1" ? `<p class="ex-tip">The real exam is a group of up to four candidates with two examiners and no preparation time. Speak out loud here, record yourself if you can, and score yourself honestly. Examiners score whether they understand you, not every mistake.</p>` : ""}
        </header>
        <div class="ex-body">${body}</div>
        <div class="ex-nav">
          ${key === "p1" ? `<button class="button" type="button" data-x-skip-speaking>Skip speaking</button>` : `<button class="button" type="button" data-x-step="-1">Zurück</button>`}
          <span class="subtle">${missing ? `${missing} still to score` : ""}</span>
          <button class="button primary" type="button" data-x-step="1">${key === "p3" ? "Sprechen beenden" : "Weiter"}</button>
        </div>
      </section>`;
    startTicker();
  }

  /* ---- Letter analysis and self-assessment (official rubric for Schreiben Teil 2) */
  function analyseLetter(text, letter) {
    const notes = [];
    const t = text.trim();
    if (!t) return [{ bad: true, text: "No text written." }];
    const greet = /^\s*(liebe[rs]?|hallo|hi|sehr geehrte[rs]?|guten tag)\b/im.test(t);
    const close = /(grüße|gruß|tschüss|bis bald|bis dann|bis morgen|alles liebe|herzlich)/i.test(t);
    notes.push(greet ? { ok: true, text: "Greeting found." } : { bad: true, text: "No greeting found. Start with “Liebe …,” / “Lieber …,” or “Sehr geehrte …,”." });
    notes.push(close ? { ok: true, text: "Sign-off found." } : { bad: true, text: "No sign-off found. End with “Viele Grüße” or “Mit freundlichen Grüßen” and your name." });
    const du = (t.match(/\b(du|dich|dir|dein|deine|deinen|deinem|deiner|kannst|hast|bist|kommst|willst|möchtest)\b/gi) || []).length;
    const sie = (t.match(/\b(Ihnen|Ihr|Ihre|Ihren|Ihrem|Ihrer)\b/g) || []).length + (t.match(/[^.!?\s]\s+Sie\b/g) || []).length;
    if (letter.du && sie) notes.push({ bad: true, text: "You are writing to a friend, but used Sie / Ihnen / Ihr. Use du / dir / dein." });
    if (!letter.du && du) notes.push({ bad: true, text: "This message is formal. Use Sie / Ihnen / Ihr, not du." });
    if (!letter.du && /^\s*(hallo|hi)\b/im.test(t)) notes.push({ bad: true, text: "“Hallo” is too casual here. Use “Sehr geehrte …” or “Liebe Frau …”." });
    if (letter.du && /sehr geehrte/i.test(t)) notes.push({ bad: true, text: "“Sehr geehrte …” is too formal for a friend. Use “Liebe …” / “Lieber …”." });
    const n = countWords(t);
    notes.push(n < 20 ? { bad: true, text: `Only ${n} words. Each of the three points needs at least one full sentence.` } : { ok: true, text: `${n} words.` });
    return notes;
  }
  const notesHTML = notes => `<ul class="ex-notes">${notes.map(note => `<li class="${note.bad ? "bad" : "ok"}">${note.bad ? "" : "✓"} ${esc(note.text)}</li>`).join("")}</ul>`;

  function rubricHTML(letter, scores, prefix) {
    return `
      <div class="ex-rubric">
        ${letter.points.map((point, i) => `<div class="ex-rubric-row"><p><b>Point ${i + 1}:</b> <span lang="de">${esc(point)}</span></p>${scorePick(`${prefix}.p.${i}`, 3, scores.p[i], ["Done and understandable", "Partly done or hard to understand", "Missing or not understandable"])}</div>`).join("")}
        <div class="ex-rubric-row"><p><b>Form:</b> greeting, sign-off and du/Sie fit the reader</p>${scorePick(`${prefix}.form`, 1, scores.form, ["Both fit", "One missing or wrong (e.g. no greeting)", "None"])}</div>
      </div>`;
  }

  function renderAssessment() {
    const set = setById(run.set);
    const letter = X.letters[set.schreiben.teil2];
    const missing = [...run.letter.p, run.letter.form].filter(v => v === null).length;
    view().innerHTML = `
      <section class="ex-shell">
        ${examBar(run.step)}
        <header class="ex-teil-head"><h1>Score your message</h1><p class="subtle">Examiners score Schreiben Teil 2 like this: 3 points for each content point and 1 point for the form. Compare your text with the model, then be honest.</p></header>
        ${letterTask(letter)}
        <div class="ex-compare">
          <div><h3>Your text</h3><div class="ex-letter-text mine" lang="de">${run.writing.trim() ? br(run.writing) : "<i>(empty)</i>"}</div>${notesHTML(analyseLetter(run.writing, letter))}</div>
          <div><h3>Model answer</h3><div class="ex-letter-text" lang="de">${br(letter.model)}</div></div>
        </div>
        ${rubricHTML(letter, run.letter, "letter")}
        <div class="ex-nav"><button class="button" type="button" data-x-step="-1">Zurück</button><span class="subtle">${missing ? `${missing} still to score` : ""}</span><button class="button primary" type="button" data-x-step="1">Show my result</button></div>
      </section>`;
  }

  function renderResult() {
    const set = setById(run.set);
    const s = moduleScores(run);
    if (!run.saved) {
      const entry = { set: run.set, date: new Date().toISOString().slice(0, 10), h: s.scaled.hoeren, l: s.scaled.lesen, w: s.scaled.schreiben, p: s.scaled.sprechen, total: s.total, written: Math.round(s.written) };
      store.set(HISTORY_KEY, [...examHistory(), entry].slice(-20));
      run.saved = true; UI.hit(30);
      saveRun();
    }
    const pass = s.total !== null && s.total >= 60;
    const modules = [
      ["", "Hören", "hoeren", [["Teil 1", s.teil.h1, 6], ["Teil 2", s.teil.h2, 4], ["Teil 3", s.teil.h3, 5]]],
      ["", "Lesen", "lesen", [["Teil 1", s.teil.l1, 5], ["Teil 2", s.teil.l2, 5], ["Teil 3", s.teil.l3, 5]]],
      ["", "Schreiben", "schreiben", [["Formular", s.teil.s1, 5], ["Text", s.teil.s2, 10]]],
      ["", "Sprechen", "sprechen", [["Teil 1", s.teil.p1, 3], ["Teil 2", s.teil.p2, 6], ["Teil 3", s.teil.p3, 6]]]
    ];
    const weakest = modules.filter(m => s.scaled[m[2]] !== null).sort((a, b) => s.scaled[a[2]] - s.scaled[b[2]])[0];
    const review = [];
    const mistakeUpdates = [];
    ["h1", "h2", "h3", "l1", "l2", "l3"].forEach(teil => {
      const items = itemsFor(teil, [set]);
      let n = TEILE[teil].start;
      const lookup = teil === "l1" ? items.flatMap(text => text.items.map(item => ({ ...item, text }))) : items;
      lookup.forEach(item => {
        const value = run.answers[item.key];
        const num = n++;
        const ok = isRight(teil, item, value);
        mistakeUpdates.push({ teil, key: item.key, ok });
        if (ok) return;
        const label = v => v === undefined ? "–" : typeof v === "boolean" ? (v ? "Richtig" : "Falsch") : teil === "l2" ? `${LETTERS[v]}: ${item.ads[v][0]}` : `${LETTERS[v]}) ${item.o[v]}`;
        review.push(`<li><p class="ex-review-head"><span class="ex-tag">${esc(teilName(teil))} · ${num}</span> <span lang="de">${esc(item.q)}</span></p>
          ${item.text ? `<details class="transcript"><summary>Text</summary><div class="reading-text" lang="de">${br(item.text.text)}</div></details>` : ""}
          ${item.sign ? `<div class="ex-sign small" lang="de">${br(item.sign)}</div>` : ""}
          <div class="review-a"><span class="bad">✗ ${esc(label(value))}</span><span class="good">✔ ${esc(label(item.a))}</span></div>${explain(teil, item)}</li>`);
      });
    });
    if (!run.mistakesSynced) {
      updateMistakes(mistakeUpdates);
      run.mistakesSynced = true;
      saveRun();
    }
    const form = itemsFor("s1", [set])[0];
    blankFields(form).forEach(field => {
      const value = run.answers[`${form.key}-${form.fields.indexOf(field)}`] || "";
      if (!formFieldRight(field, value)) review.push(`<li><p class="ex-review-head"><span class="ex-tag">Schreiben Teil 1</span> <span lang="de">${esc(field.label)}</span></p><div class="review-a"><span class="bad">✗ ${esc(value || "–")}</span><span class="good">✔ ${esc(field.a[0])}</span></div></li>`);
    });
    const tips = X.pitfalls.filter(p => weakest && p.part === weakest[1]);
    view().innerHTML = `
      <section class="ex-shell">
        <div class="result-hero ${s.total === null ? "pass" : pass ? "pass" : "fail"}">
          <div class="ring" style="--p:${s.total ?? Math.round(s.written / 75 * 100)}"><span>${s.total ?? Math.round(s.written)}</span></div>
          <div><p class="eyebrow">${esc(set.title)} · Ergebnis</p>
            <h2>${s.total === null ? `Written part: ${Math.round(s.written)} / 75` : pass ? `Bestanden – ${grade(s.total)}` : "Noch nicht bestanden"}</h2>
            <p>${s.total === null ? (s.written >= 35 ? `You need ${Math.max(0, 60 - Math.round(s.written))} of 25 points in speaking to pass.` : "Below 35 points in the written part, you can’t reach 60 even with full marks in speaking.") : `${s.total} of 100 points. You need 60 to pass.`}</p></div>
        </div>
        <div class="ex-modules">${modules.map(([icon, name, k, parts]) => `
          <article class="ex-module ${s.scaled[k] === null ? "empty" : ""}">
            <header><b>${name}</b><span class="ex-module-score">${s.scaled[k] === null ? "not taken" : `${fmt(s.scaled[k])} / 25`}</span></header>
            <div class="meter"><span style="width:${s.scaled[k] === null ? 0 : s.scaled[k] / 25 * 100}%"></span></div>
            <ul>${parts.map(([label, v, max]) => `<li><span>${label}</span><span>${s.scaled[k] === null ? "–" : `${fmt(v)} / ${max}`}</span></li>`).join("")}</ul>
          </article>`).join("")}</div>
        <p class="subtle">Each module has 15 raw points, converted to 25. Schreiben Teil 2 and Sprechen are your own estimates. In the real exam, trained examiners score them.</p>
        ${tips.length ? `<h3 class="section-title">Focus next: ${esc(weakest[1])}</h3><div class="ex-pitfalls">${tips.map(pitfallCard).join("")}</div>` : ""}
        ${review.length ? `<h3 class="section-title">Review your mistakes (${review.length})</h3><ul class="review-list">${review.join("")}</ul>` : `<p class="feedback ok">No mistakes in Hören, Lesen or the form. </p>`}
        <div class="action-row"><a class="button primary" href="#/test/pruefung" data-x-finish>Done</a><button class="button" type="button" data-x-copy="exam">Copy class summary</button>${loadMistakes().length ? `<a class="button" href="#/test/fehler">Practice my mistakes (${loadMistakes().length})</a>` : ""}<a class="button" href="#/test/training">Train single parts</a><a class="button" href="#/test/a1">Exam guide</a></div>
      </section>`;
  }

  /* ---- Exam home */
  function renderExamHome() {
    const hist = examHistory();
    const best = id => { const list = hist.filter(h => h.set === id); return list.length ? Math.max(...list.map(h => h.total ?? h.written)) : null; };
    view().innerHTML = `
      <header class="view-head"><a class="back-link" href="#/test">Exam</a><h1>A1 mock exam</h1>
        <p class="lead">A complete practice exam built like the Goethe A1, Start Deutsch 1: Hören (15 items), Lesen (15), Schreiben (form + short message) and Sprechen (3 parts). It takes about 90 minutes. You can pause and come back. Your answers are saved on this device.</p></header>
      ${run ? `<div class="ex-resume"><div><b>Unfinished: ${esc(setById(run.set).title)}</b><span class="subtle">${STEPS[run.step] === "result" ? "Finished. Your result is ready." : `Stopped at ${esc(STEP_LABEL[STEPS[run.step]])}`}</span></div><button class="button primary" type="button" data-x-resume>Continue</button><button class="button ghost" type="button" data-x-discard>Discard</button></div>` : ""}
      <div class="ex-mini-banner"><div><b>15-Minute Mini-Prüfung</b><span class="subtle">Short on time in class? Do a fresh 4-skill rehearsal (3 Hören, 3 Lesen, 1 Form, 2 Speaking cards) with a projected /100 score.</span></div><a class="button primary" href="#/test/mini">Start Mini-Prüfung</a></div>
      <div class="ex-set-grid">${X.sets.map(set => `
        <article class="ex-set">
          <h2>${esc(set.title)}</h2>
          <p class="subtle">${best(set.id) === null ? "Not taken yet" : `Best: ${best(set.id)} points`}</p>
          <div class="action-row"><button class="button primary" type="button" data-x-start="${set.id}" data-speaking="1">Start full exam</button><button class="button" type="button" data-x-start="${set.id}" data-speaking="0">Written part only</button></div>
        </article>`).join("")}</div>
      <section class="ex-flow">
        <h2 class="section-title">How it works</h2>
        <ol>
          <li><b>Hören, about 20 min.</b> Each text has a play button. Teil 1 and 3 play twice and Teil 2 plays once, as in the exam. Once a text has played, it can’t be replayed.</li>
          <li><b>Lesen, 25 min</b>, with a countdown. You can go back and forth between the three Lesen parts.</li>
          <li><b>Schreiben, 20 min.</b> Fill in the form, then write your message.</li>
          <li><b>Sprechen, about 15 min.</b> The examiner and your partner are simulated. Speak out loud, record yourself if you like, and score yourself using the official scheme.</li>
          <li><b>Result.</b> You score your message, then see your points out of 100, a grade and every mistake with its transcript.</li>
        </ol>
      </section>
      ${hist.length ? `<h2 class="section-title">Your results</h2><div class="ex-history"><table><thead><tr><th>Date</th><th>Test</th><th>Hören</th><th>Lesen</th><th>Schreiben</th><th>Sprechen</th><th>Total</th></tr></thead><tbody>${hist.slice().reverse().map(h => `<tr><td>${esc(h.date)}</td><td>${esc(setById(h.set).title)}</td><td>${fmt(h.h)}</td><td>${fmt(h.l)}</td><td>${fmt(h.w)}</td><td>${h.p === null ? "–" : fmt(h.p)}</td><td><b>${h.total ?? `${h.written}/75`}</b>${h.total !== null ? ` <span class="score-badge ${h.total >= 60 ? "good" : "low"}">${h.total >= 60 ? "pass" : "fail"}</span>` : ""}</td></tr>`).join("")}</tbody></table></div>` : ""}`;
  }

  /* ================================================================ Training: one Teil at a time, instant feedback */
  let train = null;
  const TRAIN_TEILE = ["h1", "h2", "h3", "l1", "l2", "l3", "s1"];
  const TRAIN_COUNT = { h1: 6, h2: 4, h3: 5, l2: 5, l3: 5 };
  const extraForms = () => P.schreiben ? [{ key: "px-s1", text: P.schreiben.intro.replace(/^Read the text and fill in the form\. — /, ""), task: "Füllen Sie das Formular für Maria aus.", form: "Sprachschule – Anmeldung", fields: P.schreiben.fields.map(f => ({ label: f.label, a: f.a, loose: f.contains })) }] : [];
  function startTraining(teil) {
    let items = itemsFor(teil, X.sets);
    if (teil === "l1") items = shuffle(items).slice(0, 2);
    else if (teil === "s1") items = [pick([...items, ...extraForms()])];
    else items = shuffle(items).slice(0, TRAIN_COUNT[teil]);
    train = { teil, items, answers: {}, plays: {}, checked: false, train: true };
    renderTraining();
  }
  function renderTraining() {
    if (!train) return renderTrainingHome();
    Object.keys(train.plays).forEach(k => { if (train.plays[k] === "playing" || train.plays[k] === "paused") delete train.plays[k]; });
    const { teil } = train;
    const meta = TEILE[teil];
    const flat = teil === "s1" ? blankFields(train.items[0]) : flatItems(teil, train.items);
    const right = train.checked ? (teil === "s1" ? flat.filter(f => formFieldRight(f, train.answers[`${train.items[0].key}-${train.items[0].fields.indexOf(f)}`])).length : flat.filter(item => isRight(teil, item, train.answers[item.key])).length) : 0;
    view().innerHTML = `
      <section class="ex-shell">
        <header class="ex-teil-head"><a class="back-link" href="#/test/training">Single parts</a><h1>${esc(teilName(teil))}</h1>
          ${meta.de ? `<p class="ex-instruction" lang="de">${esc(meta.de)}</p>` : ""}<p class="subtle">${esc(meta.en)} Check your answers whenever you’re ready${teil[0] === "h" ? ". After checking, you can replay the texts and read the transcripts" : ""}.</p></header>
        ${train.checked ? `<div class="feedback ${right === flat.length ? "ok" : right >= flat.length * 0.6 ? "ok" : "bad"}"><b>${right} of ${flat.length} correct</b></div>` : ""}
        <div class="ex-body">${teilBody(teil, train.items, train)}</div>
        <div class="ex-nav"><a class="button" href="#/test/training">All parts</a><span></span>${train.checked ? `<button class="button primary" type="button" data-x-train="${teil}">New set</button>` : `<button class="button primary" type="button" data-x-check>Check answers</button>`}</div>
      </section>`;
  }
  function renderTrainingHome() {
    const card = (teil, icon, what) => `<button class="feature-card" type="button" data-x-train="${teil}"><b>${esc(teilName(teil))}</b><span>${what}</span></button>`;
    const mCount = loadMistakes().length;
    view().innerHTML = `
      <header class="view-head"><a class="back-link" href="#/test">Exam</a><h1>Train single parts</h1><p class="lead">Practise one exam part at a time with instant feedback, transcripts, slow replay and explanations. Items are mixed from all ${X.sets.length} mock exams.</p></header>
      ${mCount ? `<div class="ex-mistakes-banner"><div><b>Practice your mistakes (${mCount})</b><span class="subtle">Missed Hören and Lesen items are saved here until you answer them right.</span></div><a class="button primary" href="#/test/fehler">Retry mistakes</a></div>` : ""}
      <h2 class="section-title">Hören</h2>
      <div class="feature-grid three">${card("h1", "", "6 short dialogues, a/b/c, heard twice. Watch for options that are mentioned but wrong.")}${card("h2", "", "4 announcements, true/false, heard <b>once</b>.")}${card("h3", "", "5 phone messages, a/b/c, heard twice. Times, numbers and places.")}</div>
      <h2 class="section-title">Lesen</h2>
      <div class="feature-grid three">${card("l1", "", "2 short emails or letters, 5 true/false statements.")}${card("l2", "", "5 situations: choose the website or ad that fits, a or b.")}${card("l3", "", "5 signs and notices, true/false.")}</div>
      <h2 class="section-title">Schreiben and Sprechen</h2>
      <div class="feature-grid three">${card("s1", "", "Fill in a form with five details from a short text.")}<a class="feature-card" href="#/test/schreiben"><b>Schreiben Teil 2</b><span>Write a short message and score it with the official rubric.</span></a><a class="feature-card" href="#/test/sprechen"><b>Sprechen Teil 1–3</b><span>Introduce yourself, topic cards, picture cards, plus Live Examiner Mode.</span></a></div>
      <div class="action-row"><a class="button" href="#/test/zahlen">Numbers &amp; spelling trainer</a><a class="button" href="#/test/a1">Exam guide</a></div>`;
  }

  /* ================================================================ Mistakes bank (#/test/fehler) */
  let mistakeRun = null;
  function startMistakes() {
    const saved = loadMistakes();
    const items = saved.map(({ teil, key }) => {
      const item = findItemByKey(teil, key);
      return item ? { ...item, teil } : null;
    }).filter(Boolean);
    mistakeRun = { items, answers: {}, plays: {}, checked: false, train: true, mistakes: true };
  }
  function renderMistakes() {
    if (!mistakeRun) startMistakes();
    Object.keys(mistakeRun.plays).forEach(k => { if (mistakeRun.plays[k] === "playing" || mistakeRun.plays[k] === "paused") delete mistakeRun.plays[k]; });
    if (!mistakeRun.items.length) {
      view().innerHTML = `
        <section class="ex-shell">
          <header class="ex-teil-head"><a class="back-link" href="#/test/training">Single parts</a><h1>Practice your mistakes</h1></header>
          <div class="empty-state"><div class="empty-icon"></div><h2>No saved mistakes!</h2><p class="subtle">When you miss a Hören or Lesen item in a mock exam or single-part training, it shows up here so you can retry it.</p><div class="action-row"><a class="button primary" href="#/test/training">Train single parts</a><a class="button" href="#/test/pruefung">Take a mock exam</a></div></div>
        </section>`;
      return;
    }
    const right = mistakeRun.checked ? mistakeRun.items.filter(item => isRight(item.teil, item, mistakeRun.answers[item.key])).length : 0;
    const body = mistakeRun.items.map((item, idx) => {
      const teil = item.teil;
      const mark = mistakeRun.checked ? `<span class="ex-mark ${isRight(teil, item, mistakeRun.answers[item.key]) ? "ok" : "bad"}">${isRight(teil, item, mistakeRun.answers[item.key]) ? "✓" : "✗"}</span>` : "";
      const tag = `<span class="ex-tag">${esc(teilName(teil))}</span>`;
      if (teil[0] === "h") {
        const times = teil === "h2" ? 1 : 2;
        return `<article class="ex-item" id="item-${esc(item.key)}">
          <div class="ex-item-head"><span class="ex-num">${idx + 1}</span><div>${tag}<p class="ex-q" lang="de">${esc(item.q)}</p></div>${mark}</div>
          <div class="ex-item-audio">${playButton(item.key, item, times, mistakeRun)}<span class="subtle" data-play-note="${esc(item.key)}"></span></div>
          ${choiceRow(item.key, teil === "h2" ? rfOptions : item.o.map((o, i) => [o, i]), mistakeRun.answers[item.key], mistakeRun, item)}
          ${mistakeRun.checked ? explain(teil, item) : ""}
        </article>`;
      }
      if (teil === "l1") {
        return `<article class="ex-item">
          <div class="ex-item-head"><span class="ex-num">${idx + 1}</span><div>${tag}<p class="ex-q" lang="de">${esc(item.q)}</p></div>${mark}</div>
          <div class="ex-letter-text" lang="de" style="margin-bottom:12px"><p class="reading-title">${esc(item.text.title)}</p>${br(item.text.text)}</div>
          ${choiceRow(item.key, rfOptions, mistakeRun.answers[item.key], mistakeRun, item)}
        </article>`;
      }
      if (teil === "l2") {
        return `<article class="ex-item">
          <div class="ex-item-head"><span class="ex-num">${idx + 1}</span><div>${tag}<p class="ex-q" lang="de">${esc(item.q)}</p></div>${mark}</div>
          <div class="ex-ads" role="radiogroup">${item.ads.map(([name, text], i) => {
            const chosen = mistakeRun.answers[item.key] === i;
            const cls = mistakeRun.checked ? (i === item.a ? "right" : chosen ? "wrong" : "") : "";
            return `<button class="ex-ad ${chosen ? "chosen" : ""} ${cls}" type="button" role="radio" aria-checked="${chosen}" data-x-answer="${esc(item.key)}" data-val="${i}" ${mistakeRun.checked ? "disabled" : ""} lang="de"><span class="ex-letter">${LETTERS[i]}</span><b>${esc(name)}</b><span>${br(text)}</span></button>`;
          }).join("")}</div>
          ${mistakeRun.checked ? explain(teil, item) : ""}
        </article>`;
      }
      return `<article class="ex-item">
        <div class="ex-item-head"><span class="ex-num">${idx + 1}</span><div>${tag}<p class="ex-place" lang="de">${esc(item.place)}</p></div>${mark}</div>
        <div class="ex-sign" lang="de">${br(item.sign)}</div>
        <p class="ex-q" lang="de">${esc(item.q)}</p>
        ${choiceRow(item.key, rfOptions, mistakeRun.answers[item.key], mistakeRun, item)}
        ${mistakeRun.checked ? explain(teil, item) : ""}
      </article>`;
    }).join("");
    const leftCount = loadMistakes().length;
    view().innerHTML = `
      <section class="ex-shell">
        <header class="ex-teil-head"><a class="back-link" href="#/test/training">Single parts</a><h1>Practice your mistakes (${mistakeRun.items.length})</h1>
          <p class="subtle">Every item you answer correctly is automatically removed from your mistakes list.</p></header>
        ${mistakeRun.checked ? `<div class="feedback ${right === mistakeRun.items.length ? "ok" : "bad"}"><b>${right} of ${mistakeRun.items.length} fixed</b>${leftCount ? ` — ${leftCount} still to practise.` : " — your mistakes list is clear! "}</div>` : ""}
        <div class="ex-body">${body}</div>
        <div class="ex-nav"><a class="button" href="#/test/training">All parts</a><span></span>${mistakeRun.checked ? (leftCount ? `<button class="button primary" type="button" data-x-mistakes-reload>Retry remaining (${leftCount})</button>` : `<a class="button primary" href="#/test/training">Done</a>`) : `<button class="button primary" type="button" data-x-mistakes-check>Check answers</button>`}</div>
      </section>`;
  }

  /* ================================================================ 15-minute Mini-Prüfung (#/test/mini) */
  let mini = null;
  function startMini() {
    const h = ["h1", "h2", "h3"].map(teil => ({ ...pick(itemsFor(teil, X.sets)), teil }));
    const l1Text = pick(itemsFor("l1", X.sets));
    const l1Item = { ...pick(l1Text.items), text: l1Text, teil: "l1" };
    const l2Item = { ...pick(itemsFor("l2", X.sets)), teil: "l2" };
    const l3Item = { ...pick(itemsFor("l3", X.sets)), teil: "l3" };
    const form = pick([...itemsFor("s1", X.sets), ...extraForms()]);
    mini = {
      h, l: [l1Item, l2Item, l3Item], form,
      sp2: pick(topicDeck()), sp2Open: false,
      sp3: pick(pictureDeck()), sp3Open: false,
      speak: { t2: null, t3: null },
      answers: {}, plays: {}, checked: false, train: true,
      deadline: Date.now() + 15 * 60e3
    };
  }
  function miniScores(m) {
    const hRight = m.h.filter(i => isRight(i.teil, i, m.answers[i.key])).length;
    const lRight = m.l.filter(i => isRight(i.teil, i, m.answers[i.key])).length;
    const fBlanks = blankFields(m.form);
    const fRight = fBlanks.filter(f => formFieldRight(f, m.answers[`${m.form.key}-${m.form.fields.indexOf(f)}`])).length;
    const spDone = m.speak.t2 !== null && m.speak.t3 !== null;
    const spRaw = spDone ? m.speak.t2 + m.speak.t3 : null;
    const hPts = hRight / 3 * 25;
    const lPts = lRight / 3 * 25;
    const sPts = fRight / fBlanks.length * 25;
    const pPts = spDone ? spRaw / 6 * 25 : null;
    const written = Math.round(hPts + lPts + sPts);
    const total = spDone ? Math.round(hPts + lPts + sPts + pPts) : null;
    return { hRight, lRight, fRight, fTotal: fBlanks.length, spDone, spRaw, hPts, lPts, sPts, pPts, written, total };
  }
  function renderMini() {
    if (!mini) startMini();
    Object.keys(mini.plays).forEach(k => { if (mini.plays[k] === "playing" || mini.plays[k] === "paused") delete mini.plays[k]; });
    const sc = miniScores(mini);
    const markFor = (teil, item) => mini.checked ? `<span class="ex-mark ${isRight(teil, item, mini.answers[item.key]) ? "ok" : "bad"}">${isRight(teil, item, mini.answers[item.key]) ? "✓" : "✗"}</span>` : "";
    const hHTML = mini.h.map((item, idx) => `
      <article class="ex-item" id="item-${esc(item.key)}">
        <div class="ex-item-head"><span class="ex-num">${idx + 1}</span><div><span class="ex-tag">${esc(teilName(item.teil))}</span><p class="ex-q" lang="de">${esc(item.q)}</p></div>${markFor(item.teil, item)}</div>
        <div class="ex-item-audio">${playButton(item.key, item, item.teil === "h2" ? 1 : 2, mini)}<span class="subtle" data-play-note="${esc(item.key)}"></span></div>
        ${choiceRow(item.key, item.teil === "h2" ? rfOptions : item.o.map((o, i) => [o, i]), mini.answers[item.key], mini, item)}
        ${mini.checked ? explain(item.teil, item) : ""}
      </article>`).join("");
    const lHTML = mini.l.map((item, idx) => {
      const m = markFor(item.teil, item);
      const tag = `<span class="ex-tag">${esc(teilName(item.teil))}</span>`;
      if (item.teil === "l1") return `<article class="ex-item">
        <div class="ex-item-head"><span class="ex-num">${idx + 1}</span><div>${tag}<p class="ex-q" lang="de">${esc(item.q)}</p></div>${m}</div>
        <div class="ex-letter-text" lang="de" style="margin-bottom:12px"><p class="reading-title">${esc(item.text.title)}</p>${br(item.text.text)}</div>
        ${choiceRow(item.key, rfOptions, mini.answers[item.key], mini, item)}</article>`;
      if (item.teil === "l2") return `<article class="ex-item">
        <div class="ex-item-head"><span class="ex-num">${idx + 1}</span><div>${tag}<p class="ex-q" lang="de">${esc(item.q)}</p></div>${m}</div>
        <div class="ex-ads" role="radiogroup">${item.ads.map(([name, text], i) => {
          const chosen = mini.answers[item.key] === i;
          const cls = mini.checked ? (i === item.a ? "right" : chosen ? "wrong" : "") : "";
          return `<button class="ex-ad ${chosen ? "chosen" : ""} ${cls}" type="button" role="radio" aria-checked="${chosen}" data-x-answer="${esc(item.key)}" data-val="${i}" ${mini.checked ? "disabled" : ""} lang="de"><span class="ex-letter">${LETTERS[i]}</span><b>${esc(name)}</b><span>${br(text)}</span></button>`;
        }).join("")}</div>${mini.checked ? explain(item.teil, item) : ""}</article>`;
      return `<article class="ex-item">
        <div class="ex-item-head"><span class="ex-num">${idx + 1}</span><div>${tag}<p class="ex-place" lang="de">${esc(item.place)}</p></div>${m}</div>
        <div class="ex-sign" lang="de">${br(item.sign)}</div>
        <p class="ex-q" lang="de">${esc(item.q)}</p>
        ${choiceRow(item.key, rfOptions, mini.answers[item.key], mini, item)}
        ${mini.checked ? explain(item.teil, item) : ""}</article>`;
    }).join("");
    const resultBanner = mini.checked ? `
      <div class="result-hero ${(sc.total ?? sc.written) >= (sc.total !== null ? 60 : 45) ? "pass" : "fail"}">
        <div class="ring" style="--p:${sc.total ?? Math.round(sc.written / 75 * 100)}"><span>${sc.total ?? sc.written}</span></div>
        <div>
          <p class="eyebrow">15-Minute Mini-Prüfung · Projected score</p>
          <h2>${sc.total !== null ? `${sc.total} / 100 (${grade(sc.total)})` : `Written: ${sc.written} / 75`}</h2>
          <p>Hören ${sc.hRight}/3 (${fmt(sc.hPts)}/25) · Lesen ${sc.lRight}/3 (${fmt(sc.lPts)}/25) · Form ${sc.fRight}/${sc.fTotal} (${fmt(sc.sPts)}/25)${sc.spDone ? ` · Sprechen ${fmt(sc.spRaw)}/6 (${fmt(sc.pPts)}/25)` : ""}</p>
        </div>
      </div>
      <div class="action-row" style="margin:14px 0 22px">
        <button class="button primary" type="button" data-x-mini-new>New Mini-Prüfung</button>
        <button class="button" type="button" data-x-copy="mini">Copy class summary</button>
        ${loadMistakes().length ? `<a class="button" href="#/test/fehler">Practice my mistakes (${loadMistakes().length})</a>` : ""}
      </div>` : "";
    view().innerHTML = `
      <section class="ex-shell">
        <div class="ex-bar">
          <a class="button small ghost" href="#/test/pruefung">Mock exams</a>
          <span class="ex-bar-title"><b>15-Minute Mini-Prüfung</b></span>
          ${mini.checked ? `<span class="ex-timer muted">Finished</span>` : `<span class="ex-timer" data-deadline="${mini.deadline}" role="timer"></span>`}
        </div>
        <header class="ex-teil-head"><h1>Mini-Prüfung</h1>
          <p class="subtle">A compact slice of all four modules for class: 3 Hören, 3 Lesen, 1 Form, and 2 live Speaking cards.</p></header>
        ${resultBanner}
        <h2 class="section-title">1 · Hören (3 items)</h2>
        <div class="ex-body">${hHTML}</div>
        <h2 class="section-title">2 · Lesen (3 items)</h2>
        <div class="ex-body">${lHTML}</div>
        <h2 class="section-title">3 · Schreiben · Formular</h2>
        <div class="ex-body">${formHTML(mini.form, mini)}</div>
        <h2 class="section-title">4 · Sprechen (live in class)</h2>
        <div class="ex-speak">
          <div class="ex-card-row">
            <div class="ex-card" lang="de"><small>Sprechen Teil 2</small><span class="ex-card-topic">${esc(mini.sp2.thema)}</span><b>${esc(mini.sp2.word)}</b></div>
            <div>
              <p><b>Ask a question &amp; answer a follow-up</b> (3 pts).</p>
              <button class="button small" type="button" data-x-mini-reveal="sp2">${mini.sp2Open ? "Hide model" : "Show model"}</button>
              ${mini.sp2Open ? `<div class="model-answer"><p lang="de"><b>${esc(mini.sp2.q)}</b> ${sayBtn(mini.sp2.q)}</p><p lang="de">↳ ${esc(mini.sp2.a)}</p></div>` : ""}
            </div>
          </div>
          ${scorePick("mini.t2", 3, mini.speak.t2, ["Clear Q & A", "Partly clear", "Not done"])}
          <div class="ex-live-card-block">
            <div class="ex-card-row">
              <div class="ex-card picture"><small>Sprechen Teil 3</small><span class="ex-emoji" role="img" aria-label="Picture card">${mini.sp3.emoji}</span>${mini.sp3Open ? `<b lang="de">${esc(mini.sp3.word)}</b>` : ""}</div>
              <div>
                <p><b>Make a polite request &amp; react</b> (3 pts).</p>
                <button class="button small" type="button" data-x-mini-reveal="sp3">${mini.sp3Open ? "Hide word & model" : "Reveal word & model"}</button>
                ${mini.sp3Open ? `<div class="model-answer"><p lang="de"><b>${esc(mini.sp3.request)}</b> ${sayBtn(mini.sp3.request)}</p><p lang="de">↳ ${esc(mini.sp3.reaction)}</p></div>` : ""}
              </div>
            </div>
            ${scorePick("mini.t3", 3, mini.speak.t3, ["Clear request & reaction", "Partly clear", "Not done"])}
          </div>
        </div>
        <div class="ex-nav"><a class="button" href="#/test">Back to Exam</a><span></span>${mini.checked ? `<button class="button primary" type="button" data-x-mini-new>New Mini-Prüfung</button>` : `<button class="button primary" type="button" data-x-mini-check>Finish &amp; score</button>`}</div>
      </section>`;
    if (!mini.checked) startTicker();
  }

  /* ================================================================ Numbers & spelling trainer */
  const ONES = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
  const TENS = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];
  function nw(n) {
    if (n < 20) return ONES[n];
    if (n < 100) { const o = n % 10, t = TENS[Math.floor(n / 10)]; return o ? `${o === 1 ? "ein" : ONES[o]}und${t}` : t; }
    if (n < 1000) { const h = Math.floor(n / 100), r = n % 100; return `${h === 1 ? "ein" : ONES[h]}hundert${r ? nw(r) : ""}`; }
    const th = Math.floor(n / 1000), r = n % 1000; return `${th === 1 ? "ein" : nw(th)}tausend${r ? nw(r) : ""}`;
  }
  const ORD = { 1: "ersten", 3: "dritten", 7: "siebten", 8: "achten" };
  const ord = n => ORD[n] || (n < 20 ? `${nw(n)}ten` : `${nw(n)}sten`);
  const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pad = n => String(n).padStart(2, "0");

  const NUMBER_KINDS = {
    zahl: () => { const n = pick([rnd(13, 19), rnd(21, 99), rnd(21, 99), rnd(101, 999)]); return { say: nw(n), answer: String(n), accept: [String(n)], hint: "Type the number in digits." }; },
    telefon: () => {
      const prefix = pick(["0176", "0151", "0157", "0170", "030", "089", "040"]);
      const pairs = [rnd(10, 99), rnd(10, 99), rnd(10, 99)];
      const shown = `${prefix} ${pairs.join(" ")}`;
      return { say: `${[...prefix].map(d => ONES[d]).join(" ")}, ${pairs.map(nw).join(", ")}`, answer: shown, digits: shown.replace(/\D/g, ""), hint: "Phone number: the prefix digit by digit, then pairs." };
    },
    preis: () => { const e = rnd(1, 49), c = pick([10, 20, 49, 50, 79, 90, 95, 99]); return { say: `${e === 1 ? "ein" : nw(e)} Euro ${nw(c)}`, answer: `${e},${c} €`, digits: `${e}${c}`, hint: "Price: type euros and cents, e.g. 3,20." }; },
    datum: () => { const d = rnd(1, 31), m = rnd(0, 11); return { say: `am ${ord(d)} ${MONTHS[m]}`, answer: `${d}.${m + 1}.`, dateParts: [d, m + 1], hint: "Date: type day.month, e.g. 13.5." }; },
    plz: () => { const z = String(rnd(10000, 99999)); return { say: [...z].map(d => ONES[d]).join(" "), answer: z, digits: z, hint: "Postcode: five digits." }; }
  };
  const hour12 = x => (((x % 12) + 12) % 12) || 12;
  const formalTime = (h, m) => `${h === 1 ? "ein" : nw(h)} Uhr${m ? ` ${nw(m)}` : ""}`;
  const informalTime = (h, m) => {
    const hour = x => { const v = hour12(x); return v === 1 ? "eins" : nw(v); };
    if (m === 0) return `${hour12(h) === 1 ? "ein" : nw(hour12(h))} Uhr`;
    if (m === 15) return `Viertel nach ${hour(h)}`;
    if (m === 30) return `halb ${hour(h + 1)}`;
    if (m === 45) return `Viertel vor ${hour(h + 1)}`;
    if (m < 30) return `${nw(m)} nach ${hour(h)}`;
    return `${nw(60 - m)} vor ${hour(h + 1)}`;
  };
  function timeBreakdown(h, m) {
    const cur = hour12(h), nxt = hour12(h + 1);
    if (m === 0) return cur === 1 ? "Full hour: say “ein Uhr” (not “eins Uhr”)." : `Full hour: ${cur} → ${nw(cur)} Uhr.`;
    if (m === 15) return `Quarter past ${cur} → Viertel nach ${cur === 1 ? "eins" : nw(cur)}.`;
    if (m === 30) return `Halfway TO the next hour (${cur} + 1 = ${nxt}) → halb ${nxt === 1 ? "eins" : nw(nxt)}.`;
    if (m === 45) return `Quarter to the next hour (${cur} + 1 = ${nxt}) → Viertel vor ${nxt === 1 ? "eins" : nw(nxt)}.`;
    if (m === 25) return `25 past ${cur} (also commonly: „fünf vor halb ${nxt === 1 ? "eins" : nw(nxt)}“).`;
    if (m === 35) return `25 to ${nxt} (also commonly: „fünf nach halb ${nxt === 1 ? "eins" : nw(nxt)}“).`;
    if (m < 30) return `${m} minutes past ${cur} → ${nw(m)} nach ${cur === 1 ? "eins" : nw(cur)}.`;
    return `${60 - m} minutes before ${nxt} → ${nw(60 - m)} vor ${nxt === 1 ? "eins" : nw(nxt)}.`;
  }
  function clockSVG(h, m, size = 148) {
    const mAng = m * 6;
    const hAng = ((h % 12) + m / 60) * 30;
    const ticks = Array.from({ length: 12 }, (_, i) => {
      const a = i * 30 * Math.PI / 180;
      const major = i % 3 === 0;
      const r1 = major ? 43 : 46, r2 = 52;
      return `<line x1="${(60 + r1 * Math.sin(a)).toFixed(1)}" y1="${(60 - r1 * Math.cos(a)).toFixed(1)}" x2="${(60 + r2 * Math.sin(a)).toFixed(1)}" y2="${(60 - r2 * Math.cos(a)).toFixed(1)}" stroke="${major ? "#1b1c1e" : "#9aa7a1"}" stroke-width="${major ? 2.4 : 1.4}" stroke-linecap="round"/>`;
    }).join("");
    return `<svg class="ex-clock-svg" viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="Clock showing ${h}:${pad(m)}">
      <circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#1b1c1e" stroke-width="3.5"/>
      ${ticks}
      <text x="60" y="29" text-anchor="middle" font-size="11" font-weight="800" fill="#1b1c1e">12</text>
      <text x="94" y="64" text-anchor="middle" font-size="11" font-weight="800" fill="#1b1c1e">3</text>
      <text x="60" y="99" text-anchor="middle" font-size="11" font-weight="800" fill="#1b1c1e">6</text>
      <text x="26" y="64" text-anchor="middle" font-size="11" font-weight="800" fill="#1b1c1e">9</text>
      <line x1="60" y1="60" x2="60" y2="30" stroke="#1b1c1e" stroke-width="4.2" stroke-linecap="round" transform="rotate(${hAng} 60 60)"/>
      <line x1="60" y1="60" x2="60" y2="18" stroke="#2456a6" stroke-width="2.8" stroke-linecap="round" transform="rotate(${mAng} 60 60)"/>
      <circle cx="60" cy="60" r="4.2" fill="#ffc800" stroke="#1b1c1e" stroke-width="2"/>
    </svg>`;
  }
  function timeTask() {
    const formal = Math.random() < 0.4;
    const h = formal ? rnd(6, 23) : rnd(1, 12);
    const m = pick(formal ? [0, 5, 10, 15, 20, 30, 40, 45, 50, 55] : [0, 5, 10, 15, 20, 30, 30, 40, 45, 45, 50, 55]);
    const say = formal ? formalTime(h, m) : informalTime(h, m);
    const answers = formal ? [`${h}:${pad(m)}`] : [`${h}:${pad(m)}`, `${h + 12 === 24 ? 0 : h + 12}:${pad(m)}`];
    return { say, answer: answers[0], times: answers, hint: formal ? "Official time (24-hour clock). Type it like 14:10." : "Everyday time. Type it like 7:30. Morning or evening are both accepted." };
  }
  let clockDrill = { mode: "say", level: "all", h: 7, m: 30, revealed: false, hideDigital: false, streak: 0 };
  function drawClock(level = clockDrill.level) {
    const mins = level === "easy" ? [0, 15, 30, 45] : level === "tricky" ? [15, 20, 25, 30, 30, 35, 40, 45, 50, 55] : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    const h = level === "official" ? rnd(0, 23) : rnd(6, 22);
    const m = pick(mins);
    clockDrill = { ...clockDrill, level, h, m, revealed: false };
  }
  function renderTimeGuide() {
    const rows = [
      [7, 0, "Es ist sieben Uhr.", "Es ist sieben Uhr."],
      [7, 15, "Es ist Viertel nach sieben.", "Es ist sieben Uhr fünfzehn."],
      [7, 30, "Es ist halb acht.", "Es ist sieben Uhr dreißig."],
      [7, 45, "Es ist Viertel vor acht.", "Es ist sieben Uhr fünfundvierzig."],
      [14, 10, "Es ist zehn nach zwei.", "Es ist vierzehn Uhr zehn."],
      [19, 50, "Es ist zehn vor acht.", "Es ist neunzehn Uhr fünfzig."]
    ];
    return `
      <div class="ex-time-guide">
        <div class="ex-time-hero">
          <div class="ex-zone-diagram">
            <svg viewBox="0 0 260 220" width="260" height="220" role="img" aria-label="Clock zones: nach on the right, vor on the left, halb at the bottom">
              <path d="M130,22 A88,88 0 0,1 130,198 Z" fill="#dfe7fb"/>
              <path d="M130,198 A88,88 0 0,1 130,22 Z" fill="#fff0bd"/>
              <circle cx="130" cy="110" r="88" fill="none" stroke="#1b1c1e" stroke-width="3"/>
              <line x1="130" y1="22" x2="130" y2="198" stroke="#1b1c1e" stroke-width="1.5" stroke-dasharray="4 4"/>
              <line x1="42" y1="110" x2="218" y2="110" stroke="#1b1c1e" stroke-width="1.5" stroke-dasharray="4 4"/>
              <text x="172" y="96" text-anchor="middle" font-size="14" font-weight="900" fill="#1b1c1e">nach</text>
              <text x="172" y="112" text-anchor="middle" font-size="11" fill="#3d4568">(past)</text>
              <text x="88" y="96" text-anchor="middle" font-size="14" font-weight="900" fill="#8a5a10">vor</text>
              <text x="88" y="112" text-anchor="middle" font-size="11" fill="#6b5122">(to next hr)</text>
              <rect x="92" y="4" width="76" height="22" rx="11" fill="#1b1c1e"/>
              <text x="130" y="19" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">… Uhr (:00)</text>
              <rect x="178" y="99" width="80" height="22" rx="11" fill="#2456a6"/>
              <text x="218" y="114" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">Viertel nach</text>
              <rect x="2" y="99" width="78" height="22" rx="11" fill="#d47a27"/>
              <text x="41" y="114" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">Viertel vor</text>
              <rect x="74" y="194" width="112" height="22" rx="11" fill="#ffc800" stroke="#1b1c1e" stroke-width="1.5"/>
              <text x="130" y="209" text-anchor="middle" font-size="11" font-weight="900" fill="#1b1c1e">halb + next hour</text>
            </svg>
          </div>
          <div class="ex-time-rules">
            <h3>The 3 rules that cover 95% of German times</h3>
            <ol>
              <li><b>Ask the time:</b> <span lang="de">„Wie spät ist es?“</span> ${sayBtn("Wie spät ist es?")} or <span lang="de">„Wie viel Uhr ist es?“</span> ${sayBtn("Wie viel Uhr ist es?")}</li>
              <li><b>Right half (:01–:29) = <span lang="de">nach</span></b> (past the <em>current</em> hour).<br><small lang="de">8:10 → zehn nach acht · 8:15 → Viertel nach acht</small></li>
              <li><b>Left half (:31–:59) = <span lang="de">vor</span></b> (before the <em>next</em> hour).<br><small lang="de">8:45 → Viertel vor neun · 8:50 → zehn vor neun</small></li>
            </ol>
          </div>
        </div>
        <div class="ex-halb-box">
          <h4>The Golden Rule of „halb“</h4>
          <p>In German, <b>halb</b> looks <em>forward</em> to the next hour — never back! Think “halfway <b>to</b> eight”.</p>
          <div class="ex-halb-grid">
            ${[[7, 30, "halb acht"], [8, 30, "halb neun"], [12, 30, "halb eins"]].map(([hh, mm, phrase]) => `
              <div class="ex-halb-card">${clockSVG(hh, mm, 82)}<div><b>${hh}:${pad(mm)}</b><span lang="de">${phrase} ${sayBtn("Es ist " + phrase)}</span></div></div>`).join("")}
          </div>
        </div>
        <h3>Everyday (12h) vs. Official (24h)</h3>
        <p class="subtle">Friends and daily speech use the everyday form. Train stations, doctors, and Hören Teil 2 announcements use the official 24-hour form.</p>
        <div class="ex-guide-table"><table>
          <thead><tr><th>Clock</th><th>Everyday (informal)</th><th>Official (24h · exam announcements)</th></tr></thead>
          <tbody>${rows.map(([hh, mm, inf, off]) => `<tr><td><b>${pad(hh)}:${pad(mm)}</b></td><td lang="de">${inf} ${sayBtn(inf)}</td><td lang="de">${off} ${sayBtn(off)}</td></tr>`).join("")}</tbody>
        </table></div>
        <div class="ex-time-tips">
          <div><b>1:00 = „ein Uhr“</b><span>Drop the <em>-s</em> before „Uhr“ (<i lang="de">Es ist ein Uhr</i>), but keep it without „Uhr“ (<i lang="de">Viertel nach eins, halb eins</i>).</span></div>
          <div><b>Saying “at …” → „um“</b><span><i lang="de">Der Kurs beginnt <b>um</b> halb neun.</i> ${sayBtn("Der Kurs beginnt um halb neun.")}</span></div>
          <div><b>:25 and :35 (bonus!)</b><span>Germans often say <i lang="de">fünf vor halb acht</i> (7:25) and <i lang="de">fünf nach halb acht</i> (7:35) — both <i lang="de">fünfundzwanzig nach sieben</i> and <i lang="de">fünf vor halb acht</i> are right.</span></div>
        </div>
        <div class="action-row" style="margin-top:16px"><button class="button primary" type="button" data-x-clock-mode="say">Practise saying the time</button></div>
      </div>`;
  }

  let numState = { tab: "zahlen", task: null, result: null, value: "", streak: 0, word: "" };
  function newNumberTask() {
    const tab = numState.tab;
    if (tab === "zahlen") numState.task = NUMBER_KINDS[pick(Object.keys(NUMBER_KINDS))]();
    else if (tab === "uhrzeit") numState.task = timeTask();
    else if (tab === "buchstabieren") {
      const word = pick(X.spellWords);
      numState.task = { word, say: spellOut(word), answer: word, hint: "Type the word you hear spelled." };
    } else if (tab === "schilder") {
      const [de, en, example] = pick(X.signVocab);
      const distractors = shuffle(X.signVocab.filter(v => v[1] !== en)).slice(0, 2).map(v => v[1]);
      numState.task = { de, en, example, say: de, options: shuffle([en, ...distractors]), chosen: null };
    }
    numState.result = null; numState.value = "";
  }
  const spellOut = word => [...word.toLowerCase()].map(ch => X.letterNames[ch] || ch).join(", ");

  function checkNumber(value) {
    const t = numState.task;
    const v = value.trim();
    if (!v) return;
    let ok;
    if (numState.tab === "buchstabieren") ok = v.toLowerCase() === t.answer.toLowerCase();
    else if (t.times) ok = t.times.includes(v.replace(/[.h]/g, ":").replace(/^0(\d):/, "$1:").replace(/:(\d)$/, ":0$1").replace(/\s*uhr$/i, ""));
    else if (t.dateParts) { const m = v.match(/(\d{1,2})\D+(\d{1,2})/); ok = Boolean(m) && Number(m[1]) === t.dateParts[0] && Number(m[2]) === t.dateParts[1]; }
    else if (t.digits) ok = v.replace(/\D/g, "") === t.digits;
    else ok = t.accept.includes(v.replace(/\D/g, ""));
    numState.value = v;
    numState.result = ok;
    numState.streak = ok ? numState.streak + 1 : 0;
    renderNumbers();
  }

  function renderNumbers() {
    const tab = numState.tab;
    if (tab !== "alphabet" && !numState.task) newNumberTask();
    const t = numState.task;
    const tabs = [["zahlen", "Numbers"], ["uhrzeit", "Times"], ["buchstabieren", "Spelling"], ["alphabet", "Alphabet"], ["schilder", "Signs & notices"]];
    let body;
    if (tab === "alphabet") {
      body = `<p class="subtle">Tap a letter to hear its German name. The tricky ones are highlighted. In Sprechen Teil 1 the examiner asks you to spell your name or your town, so learn these.</p>
        <div class="ex-alphabet">${Object.entries(X.letterNames).map(([ch, name]) => `<button type="button" class="ex-abc ${"eijvwyzqäöüß".includes(ch) ? "tricky" : ""}" data-say="${esc(name)}"><b>${ch.toUpperCase()}</b><span lang="de">${esc(name)}</span></button>`).join("")}</div>
        <div class="ex-speak"><h3>Spell it yourself</h3><p>Spell these out loud, then tap to hear the model.</p><div class="word-bank">${shuffle(X.spellWords).slice(0, 6).map(w => `<button type="button" class="bank-word" data-say="${esc(spellOut(w))}" lang="de">${esc(w)} </button>`).join("")}</div>
        <p class="subtle">Useful: <i lang="de">„Müller mit ü“, „Weiß mit Eszett“, „Doppel-L“</i>. Spell your own name and street until it’s automatic.</p></div>`;
    } else if (tab === "schilder") {
      body = `
        <div class="ex-sign-drill">
          <div class="ex-sign small" lang="de" style="margin:0 0 12px;font-size:var(--text-large);padding:18px">${esc(t.de)} ${sayBtn(t.de)}</div>
          <p class="subtle">What does this exam sign or announcement word mean?</p>
          <div class="ex-choices">${t.options.map((opt, i) => {
            const picked = t.chosen === opt;
            const cls = numState.result !== null ? (opt === t.en ? "right" : picked ? "wrong" : "") : "";
            return `<button class="ex-choice ${cls}" type="button" data-x-sign-pick="${esc(opt)}" ${numState.result !== null ? "disabled" : ""}><span class="ex-letter">${LETTERS[i]}</span><span>${esc(opt)}</span></button>`;
          }).join("")}</div>
          ${numState.result !== null ? `<div class="feedback ${numState.result ? "ok" : "bad"}" style="margin-top:12px"><b>${numState.result ? "✓ Richtig!" : `✗ ${esc(t.en)}`}</b><p lang="de">${esc(t.example)} ${sayBtn(t.example)}</p></div><div class="action-row"><button class="button primary" type="button" data-x-num-next>Next</button></div>` : ""}
          ${numState.streak > 1 ? `<p class="ex-streak">${numState.streak} in a row</p>` : ""}
        </div>
        <details class="help-box" style="margin-top:16px"><summary>All ${X.signVocab.length} exam sign &amp; announcement words</summary>
          <div class="ex-sign-ref">${X.signVocab.map(([de, en, ex]) => `<div><b lang="de">${esc(de)}</b> ${sayBtn(de)} <span>${esc(en)}</span><small lang="de">${esc(ex)}</small></div>`).join("")}</div>
        </details>`;
    } else if (tab === "uhrzeit") {
      const subTabs = `<div class="tabs small" style="margin-bottom:16px">${[["say", "Say the time"], ["listen", "Listen & type"], ["guide", "How to say the time"]].map(([k, label]) => `<button class="tab ${clockDrill.mode === k ? "active" : ""}" type="button" data-x-clock-mode="${k}">${label}</button>`).join("")}</div>`;
      if (clockDrill.mode === "guide") {
        body = subTabs + renderTimeGuide();
      } else if (clockDrill.mode === "say") {
        const { h, m, revealed, hideDigital, level, streak } = clockDrill;
        const inf = `Es ist ${informalTime(h, m)}.`;
        const off = `Es ist ${formalTime(h, m)}.`;
        const presets = [[7, 0], [7, 15], [7, 30], [7, 45], [8, 25], [8, 35], [14, 10], [19, 50]];
        body = subTabs + `
          <div class="ex-clock-controls">
            <div class="ex-level-pills" role="group" aria-label="Difficulty">${[["all", "All times"], ["easy", "Easy (:00/:15/:30/:45)"], ["tricky", "Tricky (halb/vor/nach)"], ["official", "24h Official"]].map(([k, l]) => `<button type="button" class="button small ${level === k ? "primary" : "ghost"}" data-x-clock-level="${k}">${l}</button>`).join("")}</div>
            <label class="ex-toggle"><input type="checkbox" data-x-clock-digital ${hideDigital ? "checked" : ""}> Analog only (hide digital)</label>
          </div>
          <div class="ex-clock-stage">
            <div class="ex-clock-visual">
              ${clockSVG(h, m, 170)}
              ${hideDigital ? "" : `<div class="ex-digital" aria-label="Digital time">${pad(h)}:${pad(m)}</div>`}
            </div>
            <div class="ex-clock-prompt">
              <p class="eyebrow">Wie spät ist es?</p>
              <h3>Say this time out loud in German</h3>
              <p class="subtle">Try both the everyday way and the official 24-hour way, then check.</p>
              ${revealed ? `
                <div class="ex-clock-answers">
                  <div class="ex-clock-ans"><span>Everyday (informal)</span><b lang="de">${esc(inf)}</b> ${sayBtn(inf)}</div>
                  <div class="ex-clock-ans"><span>Official (24h)</span><b lang="de">${esc(off)}</b> ${sayBtn(off)}</div>
                  <p class="ex-why">${esc(timeBreakdown(h, m))}</p>
                </div>
                <div class="action-row">
                  <button class="button primary" type="button" data-x-clock-rate="ok">Got it</button>
                  <button class="button" type="button" data-x-clock-rate="miss">Tricky</button>
                </div>` : `
                <div class="action-row">
                  <button class="button primary" type="button" data-x-clock-reveal>Show answer</button>
                  <button class="button" type="button" data-x-clock-next>Skip / Random clock</button>
                </div>`}
              ${streak > 1 ? `<p class="ex-streak">${streak} in a row</p>` : ""}
            </div>
          </div>
          <div class="ex-clock-presets">
            <span class="subtle">Quick test times:</span>
            ${presets.map(([ph, pm]) => `<button type="button" class="bank-word" data-x-clock-set="${ph}:${pm}">${pad(ph)}:${pad(pm)}</button>`).join("")}
          </div>`;
      } else {
        body = subTabs + `
          <div class="ex-drill">
            <button class="listen-btn" type="button" data-x-num-play aria-label="Play">▶</button>
            <div><b>${numState.result === null ? "Listen and type what you hear" : numState.result ? "✓ Richtig!" : "✗ Not quite"}</b><p class="subtle">${esc(t.hint)}</p></div>
          </div>
          <form class="ex-drill-form" data-x-num-form><input type="text" id="exNumInput" autocomplete="off" autocorrect="off" spellcheck="false" inputmode="text" value="${esc(numState.value)}" aria-label="Your answer" ${numState.result !== null ? "disabled" : ""} class="${numState.result === null ? "" : numState.result ? "is-ok" : "is-wrong"}">
            ${numState.result === null ? `<button class="button primary" type="submit">Check</button>` : `<button class="button primary" type="button" data-x-num-next>Next</button>`}</form>
          ${numState.result !== null ? `<div class="feedback ${numState.result ? "ok" : "bad"}"><b>${esc(t.answer)}</b><p lang="de">Heard: „${esc(t.say)}“</p></div>` : ""}
          ${numState.streak > 1 ? `<p class="ex-streak">${numState.streak} in a row</p>` : ""}
          <p class="subtle" style="margin-top:12px">Need a refresher? <button type="button" class="button small ghost" data-x-clock-mode="guide">Open the time guide</button></p>`;
      }
    } else {
      body = `
        <div class="ex-drill">
          <button class="listen-btn" type="button" data-x-num-play aria-label="Play">▶</button>
          <div><b>${numState.result === null ? "Listen and type what you hear" : numState.result ? "✓ Richtig!" : "✗ Not quite"}</b><p class="subtle">${esc(t.hint)}</p></div>
        </div>
        <form class="ex-drill-form" data-x-num-form><input type="text" id="exNumInput" autocomplete="off" autocorrect="off" spellcheck="false" ${tab === "buchstabieren" ? 'lang="de"' : 'inputmode="text"'} value="${esc(numState.value)}" aria-label="Your answer" ${numState.result !== null ? "disabled" : ""} class="${numState.result === null ? "" : numState.result ? "is-ok" : "is-wrong"}">
          ${numState.result === null ? `<button class="button primary" type="submit">Check</button>` : `<button class="button primary" type="button" data-x-num-next>Next</button>`}</form>
        ${tab === "buchstabieren" && numState.result === null ? umlautBar() : ""}
        ${numState.result !== null ? `<div class="feedback ${numState.result ? "ok" : "bad"}"><b>${esc(t.answer)}</b><p lang="de">Heard: „${esc(t.say)}“</p></div>` : ""}
        ${numState.streak > 1 ? `<p class="ex-streak">${numState.streak} in a row</p>` : ""}
        ${tab === "uhrzeit" ? `<details class="help-box"><summary>How German times work</summary><ul><li lang="de"><b>Viertel nach drei</b> = 3:15 · <b>Viertel vor vier</b> = 3:45</li><li lang="de"><b>halb vier</b> = 3:30 (half an hour <i>before</i> four!)</li><li lang="de"><b>zehn nach acht</b> = 8:10 · <b>fünf vor zwölf</b> = 11:55</li><li lang="de">Official: <b>vierzehn Uhr zehn</b> = 14:10, used in announcements</li></ul></details>` : ""}
        ${tab === "zahlen" ? `<details class="help-box"><summary>How German numbers work</summary><ul><li lang="de"><b>einundzwanzig</b> = 21: one-and-twenty. The ones come first.</li><li lang="de"><b>fünfundvierzig</b> (45) vs. <b>vierundfünfzig</b> (54): write the second number first.</li><li lang="de"><b>dreißig</b> (30) has ß, <b>sechzig</b> (60) and <b>siebzig</b> (70) are shortened.</li><li lang="de">Dates: <b>am dritten Mai</b> = 3.5. · Prices: <b>drei Euro zwanzig</b> = 3,20 €</li></ul></details>` : ""}`;
    }
    view().innerHTML = `
      <header class="view-head"><a class="back-link" href="#/test">Exam</a><h1>Numbers &amp; spelling</h1><p class="lead">Numbers, times and spelled names come up in every part of the A1 exam, and they’re easy to mix up: <i lang="de">vierundfünfzig</i> is 54 and <i lang="de">halb acht</i> is 7:30. A few minutes a day helps.</p></header>
      <div class="tabs">${tabs.map(([k, label]) => `<button class="tab ${k === tab ? "active" : ""}" type="button" data-x-num-tab="${k}">${label}</button>`).join("")}</div>
      <section class="exercise">${canTTS || tab === "schilder" || (tab === "uhrzeit" && clockDrill.mode !== "listen") ? body : `<p class="feedback bad">This browser can’t play German speech, so the listening drills don’t work here. Try Chrome, Edge or Safari.</p>`}</section>`;
    if (tab !== "alphabet" && tab !== "schilder" && !(tab === "uhrzeit" && clockDrill.mode !== "listen") && numState.result === null) byId("exNumInput")?.focus({ preventScroll: true });
    if (tab !== "alphabet" && !(tab === "uhrzeit" && clockDrill.mode !== "listen") && numState.result !== null) view().querySelector("[data-x-num-next]")?.focus({ preventScroll: true });
  }
  const byId = id => document.getElementById(id);

  /* ================================================================ Speaking trainer (all parts + Live Examiner Mode) */
  let sp = { teil: 1, mode: "ask", i: 0, shown: false, hint: false, order: [], q: 0 };
  let live = null;
  const allTopics = () => {
    const byName = new Map();
    X.sets.forEach(set => set.sprechen.teil2.forEach(t => {
      if (!byName.has(t.thema)) byName.set(t.thema, []);
      t.cards.forEach(([word, q, a]) => byName.get(t.thema).push({ thema: t.thema, word, q, a }));
    }));
    (P.sprechen?.teil2.cards || []).forEach(([thema, word, q, a]) => {
      if (!byName.has(thema)) byName.set(thema, []);
      byName.get(thema).push({ thema, word, q, a });
    });
    return [...byName.entries()].map(([thema, cards]) => ({ thema, cards }));
  };
  function drawLiveExam() {
    const topics = shuffle(allTopics()).slice(0, 2);
    const pics = shuffle(pictureDeck()).slice(0, 2);
    live = {
      spell: pick(X.teil1.spell),
      number: pick(X.teil1.number),
      t2: topics.map(t => ({ thema: t.thema, card: pick(t.cards), open: false })),
      t3: pics.map(card => ({ card, open: false })),
      scores: { t1: [null, null, null], t2: [null, null, null, null], t3: [null, null, null, null] }
    };
  }
  function liveTotals() {
    const all = [...live.scores.t1, ...live.scores.t2, ...live.scores.t3];
    const scored = all.filter(v => v !== null).length;
    const raw = all.reduce((s, v) => s + (v || 0), 0);
    const scaled = raw * 25 / 15;
    return { scored, totalTasks: all.length, raw, scaled };
  }
  const topicDeck = () => {
    const fromSets = X.sets.flatMap(set => set.sprechen.teil2.flatMap(topic => topic.cards.map(([word, q, a]) => ({ thema: topic.thema, word, q, a }))));
    const fromPractice = (P.sprechen?.teil2.cards || []).map(([thema, word, q, a]) => ({ thema, word, q, a }));
    return [...fromSets, ...fromPractice];
  };
  const pictureDeck = () => {
    const fromSets = X.sets.flatMap(set => set.sprechen.teil3.map(([emoji, word, request, reaction]) => ({ emoji, word, request, reaction })));
    const fromPractice = (P.sprechen?.teil3.cards || []).filter(([, , request]) => !/^(Entschuldigung, wie|Wie)/.test(request)).map(([emoji, word, request, reaction]) => ({ emoji, word, request, reaction }));
    return [...fromSets, ...fromPractice];
  };
  function renderSpeakingTrainer() {
    const T1 = X.teil1;
    let body = "";
    if (sp.teil === 1) {
      const q = sp.q % 2 === 0 ? X.teil1.spell[(sp.q / 2) % X.teil1.spell.length] : X.teil1.number[((sp.q - 1) / 2) % X.teil1.number.length];
      body = `
        <div class="ex-speak">
          <div class="ex-examiner"><span class="ex-avatar">${UI.icon("person")}</span><p lang="de">„${esc(T1.intro)}“</p>${canTTS ? `<button class="button small" type="button" data-x-say="${esc(T1.intro)}">▶ Hören</button>` : ""}</div>
          <p>Introduce yourself in 5–7 sentences, using the keywords. About 60–80 seconds.</p>
          <div class="word-bank">${T1.keywords.map(k => `<span class="bank-word static" lang="de">${esc(k)}</span>`).join("")}</div>
          <div class="ex-speak-tools"><button class="button small" type="button" data-x-timer>Start timer</button><span class="ex-timer" data-x-timer-out></span>${recorderHTML("tr-p1")}</div>
          <details class="help-box"><summary>Model answer</summary><p lang="de">${esc(T1.model)} ${sayBtn(T1.model)}</p><p class="subtle">Sentence patterns: <i lang="de">Ich heiße … · Ich bin … Jahre alt. · Ich komme aus … · Ich wohne in … · Ich spreche … · Ich bin … von Beruf. / Ich arbeite als … · Mein Hobby ist … / Ich … gern.</i></p></details>
        </div>
        <div class="ex-speak">
          <h3>Then the examiner asks</h3>
          <div class="ex-examiner"><span class="ex-avatar">${UI.icon("person")}</span><p lang="de">„${esc(q)}“</p>${canTTS ? `<button class="button small" type="button" data-x-say="${esc(q)}">▶ Hören</button>` : ""}</div>
          ${recorderHTML("tr-p1-q")}
          <div class="action-row"><button class="button" type="button" data-x-sp-nextq>Next question</button><a class="button" href="#/test/zahlen">Alphabet &amp; numbers trainer</a></div>
          <p class="subtle">If you don’t understand: <i lang="de">„Wie bitte? Können Sie das bitte wiederholen?“</i></p>
        </div>`;
    } else {
      const deck = sp.teil === 2 ? topicDeck() : pictureDeck();
      if (sp.order.length !== deck.length) sp.order = shuffle([...deck.keys()]);
      const card = deck[sp.order[sp.i % deck.length]];
      const modes = sp.teil === 2 ? [["ask", "You ask"], ["answer", "Partner asks you"]] : [["ask", "You make a request"], ["answer", "Partner asks you"]];
      const modeTabs = `<div class="tabs small">${modes.map(([k, label]) => `<button class="tab ${k === sp.mode ? "active" : ""}" type="button" data-x-sp-mode="${k}">${label}</button>`).join("")}</div>`;
      if (sp.teil === 2) {
        body = modeTabs + (sp.mode === "ask"
          ? `<div class="ex-card-row"><div class="ex-card" lang="de"><small>Sprechen Teil 2</small><span class="ex-card-topic">Thema: ${esc(card.thema)}</span><b>${esc(card.word)}</b></div>
              <div><p><b>Ask your partner a question</b> about the topic, using the word on the card.</p>${recorderHTML("tr-p2")}${sp.shown ? `<div class="model-answer"><p lang="de"><b>${esc(card.q)}</b> ${sayBtn(card.q)}</p><p lang="de">↳ ${esc(card.a)} ${sayBtn(card.a)}</p></div>` : ""}</div></div>`
          : `<div class="ex-examiner"><span class="ex-avatar">${UI.icon("person")}</span><p><b>Your partner asks you</b> (Thema: <span lang="de">${esc(card.thema)}</span>)</p>${canTTS ? `<button class="button small" type="button" data-x-say="${esc(card.q)}">▶ Frage hören</button>` : `<p lang="de">„${esc(card.q)}“</p>`}</div>
             ${recorderHTML("tr-p2a")}${sp.shown ? `<div class="model-answer"><p lang="de"><b>${esc(card.q)}</b></p><p lang="de">↳ ${esc(card.a)} ${sayBtn(card.a)}</p></div>` : ""}`)
          + `<details class="help-box"><summary>Question words</summary><p lang="de"><b>Was? Wo? Wohin? Woher? Wann? Wie? Wie viel? Wie oft? Welche…? Wer?</b> — or a yes/no question with the verb first: <i>Hast du …? Gehst du gern …?</i></p></details>`;
      } else {
        body = modeTabs + (sp.mode === "ask"
          ? `<div class="ex-card-row"><div class="ex-card picture"><small>Sprechen Teil 3</small><span class="ex-emoji" role="img" aria-label="Picture card">${card.emoji}</span>${sp.hint || sp.shown ? `<b lang="de">${esc(card.word)}</b>` : ""}</div>
              <div><p><b>Make a request</b> to your partner about this thing.</p>${recorderHTML("tr-p3")}${sp.shown ? `<div class="model-answer"><p lang="de"><b>${esc(card.request)}</b> ${sayBtn(card.request)}</p><p lang="de">↳ ${esc(card.reaction)}</p></div>` : sp.hint ? "" : `<button class="button small ghost" type="button" data-x-sp-hint>Show the word</button>`}</div></div>`
          : `<div class="ex-examiner"><span class="ex-avatar">${UI.icon("person")}</span><p><b>Your partner asks you</b> <span class="ex-emoji small" aria-hidden="true">${card.emoji}</span></p>${canTTS ? `<button class="button small" type="button" data-x-say="${esc(card.request)}">▶ Bitte hören</button>` : `<p lang="de">„${esc(card.request)}“</p>`}</div>
             ${recorderHTML("tr-p3a")}${sp.shown ? `<div class="model-answer"><p lang="de"><b>${esc(card.request)}</b></p><p lang="de">↳ ${esc(card.reaction)} ${sayBtn(card.reaction)}</p></div>` : ""}`)
          + `<details class="help-box" open><summary>Request patterns</summary><ul lang="de"><li><b>Gib mir bitte</b> den Schlüssel. / <b>Geben Sie mir bitte</b> …</li><li><b>Kannst du mir bitte</b> … geben? / <b>Können Sie mir bitte</b> … leihen?</li><li><b>Ich hätte gern</b> … / <b>Ein …, bitte!</b></li><li>Reactions: <b>Ja, gern. · Hier, bitte. · Natürlich. · Tut mir leid, ich habe kein…</b></li></ul><p class="subtle"><i lang="de">„Hast du einen Stift?“</i> only hints at a request. Ask clearly: <i lang="de">„Kannst du mir bitte deinen Stift geben?“</i></p></details>`;
      }
      body += `<div class="action-row"><button class="button primary" type="button" data-x-sp-show>${sp.shown ? "Hide model" : "Show model"}</button><button class="button" type="button" data-x-sp-next>Next card</button></div>`;
    }
    if (sp.teil === 4) {
      if (!live) drawLiveExam();
      const tot = liveTotals();
      const pctBar = Math.min(100, Math.round(tot.raw / 15 * 100));
      body = `
        <div class="ex-live-bar">
          <div class="ex-live-score">
            <span class="eyebrow">Live Examiner Score</span>
            <b>${fmt(tot.raw)} / 15 <small>→ ${fmt(tot.scaled)} / 25 pts</small></b>
            <div class="meter"><span style="width:${pctBar}%"></span></div>
            <span class="subtle">${tot.scored} of ${tot.totalTasks} parts scored</span>
          </div>
          <div class="action-row">
            <button class="button primary" type="button" data-x-live-new>New draw</button>
            <button class="button" type="button" data-x-copy="live">Copy summary</button>
            <button class="button ghost" type="button" data-x-live-reset>Reset scores</button>
          </div>
        </div>
        <div class="ex-speak">
          <h3 style="margin-top:0">Teil 1 · Sich vorstellen (3 pts)</h3>
          <div class="word-bank">${T1.keywords.map(k => `<span class="bank-word static" lang="de">${esc(k)}</span>`).join("")}</div>
          <div class="ex-speak-tools"><button class="button small" type="button" data-x-timer>Start timer</button><span class="ex-timer" data-x-timer-out></span></div>
          <p class="subtle">1. Vorstellung</p>
          ${scorePick("live.t1.0", 1, live.scores.t1[0], ["Clear sentences", "Incomplete / hesitant", "Not done"])}
          <div class="ex-examiner"><span class="ex-avatar">${UI.icon("person")}</span><p lang="de">„${esc(live.spell)}“</p></div>
          ${scorePick("live.t1.1", 1, live.scores.t1[1], ["Spelled in German", "Some English letters", "Not done"])}
          <div class="ex-examiner"><span class="ex-avatar">${UI.icon("person")}</span><p lang="de">„${esc(live.number)}“</p></div>
          ${scorePick("live.t1.2", 1, live.scores.t1[2], ["Clear number", "Hesitant / digits wrong", "Not done"])}
        </div>
        <div class="ex-speak">
          <h3 style="margin-top:0">Teil 2 · Wortkarten (6 pts)</h3>
          ${live.t2.map((slot, idx) => `
            <div class="ex-live-card-block">
              <div class="ex-card-row">
                <div class="ex-card" lang="de"><small>Teil 2 · Thema ${idx + 1}</small><span class="ex-card-topic">${esc(slot.thema)}</span><b>${esc(slot.card.word)}</b></div>
                <div>
                  <p><b>Student asks a question (2 pts)</b>, then <b>answers your follow-up (1 pt)</b>.</p>
                  <div class="action-row">
                    <button class="button small" type="button" data-x-live-reveal="t2.${idx}">${slot.open ? "Hide model" : "Show model"}</button>
                    <button class="button small ghost" type="button" data-x-live-swap="t2.${idx}">↻ Swap card</button>
                  </div>
                  ${slot.open ? `<div class="model-answer"><p lang="de"><b>${esc(slot.card.q)}</b> ${sayBtn(slot.card.q)}</p><p lang="de">↳ ${esc(slot.card.a)}</p></div>` : ""}
                </div>
              </div>
              <p class="subtle">Question (2 pts)</p>
              ${scorePick(`live.t2.${idx * 2}`, 2, live.scores.t2[idx * 2], SCORE_Q)}
              <p class="subtle">Answer (1 pt)</p>
              ${scorePick(`live.t2.${idx * 2 + 1}`, 1, live.scores.t2[idx * 2 + 1], ["Full sentence", "Short / partly wrong", "No answer"])}
            </div>`).join("")}
        </div>
        <div class="ex-speak">
          <h3 style="margin-top:0">Teil 3 · Bildkarten (6 pts)</h3>
          <p class="subtle">Picture only — just like the real Goethe exam table. Tap “Reveal word &amp; model” only if needed.</p>
          ${live.t3.map((slot, idx) => `
            <div class="ex-live-card-block">
              <div class="ex-card-row">
                <div class="ex-card picture"><small>Teil 3 · Karte ${idx + 1}</small><span class="ex-emoji" role="img" aria-label="Picture card">${slot.card.emoji}</span>${slot.open ? `<b lang="de">${esc(slot.card.word)}</b>` : ""}</div>
                <div>
                  <p><b>Student makes a polite request (2 pts)</b>, then <b>reacts to your request (1 pt)</b>.</p>
                  <div class="action-row">
                    <button class="button small" type="button" data-x-live-reveal="t3.${idx}">${slot.open ? "Hide word & model" : "Reveal word & model"}</button>
                    <button class="button small ghost" type="button" data-x-live-swap="t3.${idx}">↻ Swap card</button>
                  </div>
                  ${slot.open ? `<div class="model-answer"><p lang="de"><b>${esc(slot.card.request)}</b> ${sayBtn(slot.card.request)}</p><p lang="de">↳ ${esc(slot.card.reaction)}</p></div>` : ""}
                </div>
              </div>
              <p class="subtle">Request (2 pts)</p>
              ${scorePick(`live.t3.${idx * 2}`, 2, live.scores.t3[idx * 2], ["Clear polite request", "Question only / unclear", "Not done"])}
              <p class="subtle">Reaction (1 pt)</p>
              ${scorePick(`live.t3.${idx * 2 + 1}`, 1, live.scores.t3[idx * 2 + 1], ["Fitting reaction", "Partly fitting", "No reaction"])}
            </div>`).join("")}
        </div>`;
    }
    const titles = ["Teil 1 · Sich vorstellen", "Teil 2 · Fragen stellen und antworten", "Teil 3 · Bitten formulieren und reagieren", "Prüfer-Modus · Live Speaking Exam"];
    const scoring = ["1 point each for introducing yourself, spelling and the number. 3 in total.", "2 topics. Per topic: 2 points for your question and 1 point for your answer. 6 in total.", "2 rounds. Per round: 2 points for your request and 1 point for your reaction. 6 in total.", "Run a full live speaking exam together in class: draw random cards and tap points to see the scaled score out of 25."];
    view().innerHTML = `
      <header class="view-head"><a class="back-link" href="#/test">Exam</a><h1>Speaking practice</h1><p class="lead">Practise out loud, ideally with a partner. Record yourself if you can${canRecord ? "" : " (not available in this browser)"}: hearing yourself is the fastest way to notice mistakes. Examiners score whether they understand you, not grammar perfection.</p></header>
      <div class="tabs">${[[1, "Teil 1"], [2, "Teil 2"], [3, "Teil 3"], [4, "Live exam"]].map(([n, label]) => `<button class="tab ${n === sp.teil ? "active" : ""}" type="button" data-x-sp-teil="${n}">${label}</button>`).join("")}</div>
      <h2 class="section-title" lang="de">${titles[sp.teil - 1]}</h2>
      <p class="subtle">${scoring[sp.teil - 1]}</p>
      ${body}`;
  }
  function startTrainerTimer() {
    const out = view().querySelector("[data-x-timer-out]");
    if (!out) return;
    out.dataset.countup = Date.now();
    out.dataset.limit = 80;
    startTicker();
  }

  /* ================================================================ Writing trainer */
  const DRAFTS_KEY = "sprechen-letter-drafts-v1";
  let wr = { id: Object.keys(X.letters)[0], scores: { p: [null, null, null], form: null }, model: false };
  function renderWritingTrainer() {
    const drafts = store.get(DRAFTS_KEY, {});
    const letter = X.letters[wr.id];
    const text = drafts[wr.id] || "";
    const total = [...wr.scores.p, wr.scores.form].every(v => v !== null) ? wr.scores.p.reduce((a, b) => a + b, 0) + wr.scores.form : null;
    view().innerHTML = `
      <header class="view-head"><a class="back-link" href="#/test">Exam</a><h1>Writing practice</h1><p class="lead">Write about 30 words that cover all three points. A greeting and sign-off that fit the reader earn the last point. Your drafts are saved automatically.</p></header>
      <div class="ex-chips" role="tablist">${Object.entries(X.letters).map(([id, l]) => `<button class="chip-card ${id === wr.id ? "active" : ""}" type="button" role="tab" aria-selected="${id === wr.id}" data-x-letter-pick="${id}"><b lang="de">${esc(l.title)}</b><span>${l.du ? "du · informal" : "Sie · formal"}${drafts[id] ? " · draft" : ""}</span></button>`).join("")}</div>
      <section class="exercise">
        ${letterTask(letter)}
        <textarea id="exLetter" class="writing-area" rows="9" lang="de" aria-label="Your message in German" placeholder="${letter.du ? "Liebe … / Lieber …," : "Sehr geehrte Damen und Herren,"}" spellcheck="false" data-x-draft>${esc(text)}</textarea>
        <p class="subtle" id="exWords">${wordCountText(text)}</p>
        ${umlautBar()}
        <div id="exLetterNotes">${text.trim() ? notesHTML(analyseLetter(text, letter)) : ""}</div>
        <details class="help-box"><summary>Phrase bank (tap a phrase to insert)</summary>
          <div class="ex-phrases" lang="de">
            <div><b>Informal (du)</b><div class="ex-phrase-chips">${["Liebe …, ", "Lieber …, ", "Kannst du bitte …?", "Hast du am … Zeit?", `Viele Grüße\n${UI.settings.name || ""}`, `Liebe Grüße\n${UI.settings.name || ""}`].map(p => `<button type="button" class="bank-word" data-x-insert-phrase="${esc(p)}">${esc(p.replace(/\n/g, " "))}</button>`).join("")}</div></div>
            <div><b>Formal (Sie)</b><div class="ex-phrase-chips">${["Sehr geehrte Damen und Herren,\n", "Sehr geehrte Frau …,\n", "Sehr geehrter Herr …,\n", "Können Sie mir bitte …?", "Ich möchte gern …", `Mit freundlichen Grüßen\n${UI.settings.name || ""}`].map(p => `<button type="button" class="bank-word" data-x-insert-phrase="${esc(p)}">${esc(p.replace(/\n/g, " "))}</button>`).join("")}</div></div>
            <div><b>Useful sentences</b><div class="ex-phrase-chips">${["Leider kann ich am … nicht kommen.", "Es tut mir leid, aber …", "Ich habe eine Frage: ", "Was kostet …?", "Ich freue mich!", "Vielen Dank!"].map(p => `<button type="button" class="bank-word" data-x-insert-phrase="${esc(p)}">${esc(p)}</button>`).join("")}</div></div>
          </div></details>
        <h3>Score your text with the official rubric</h3>
        ${rubricHTML(letter, wr.scores, "wr")}
        ${total !== null ? `<div class="feedback ${total >= 7 ? "ok" : "bad"}"><b>${fmt(total)} / 10 points</b><p>${total >= 9 ? "Excellent. This would score well in the exam." : total >= 7 ? "Good. Check which point lost marks." : "Make sure every point gets its own sentence and add a fitting greeting and sign-off."}</p></div>` : ""}
        <div class="action-row"><button class="button" type="button" data-x-model>${wr.model ? "Hide" : "Show"} model answer</button><button class="button ghost" type="button" data-x-clear-draft>Clear text</button></div>
        ${wr.model ? `<div class="ex-letter-text" lang="de">${br(letter.model)} ${sayBtn(letter.model)}</div>` : ""}
      </section>`;
  }

  /* ================================================================ Exam guide */
  const pitfallCard = p => `<article class="ex-pitfall"><div><b>${esc(p.title)}</b><p>${p.text}</p></div></article>`;
  function renderGuide() {
    const rows = [
      ["Hören", "ca. 20 Min.", [["Teil 1", "6 short dialogues", "a / b / c", "2×"], ["Teil 2", "4 announcements", "richtig / falsch", "1×"], ["Teil 3", "5 phone messages", "a / b / c", "2×"]], "15 → 25"],
      ["Lesen", "25 Min.", [["Teil 1", "2 short letters/emails", "5 × richtig / falsch", ""], ["Teil 2", "5 situations, 2 ads or websites each", "a / b", ""], ["Teil 3", "5 signs and notices", "richtig / falsch", ""]], "15 → 25"],
      ["Schreiben", "20 Min.", [["Teil 1", "Form with 5 gaps", "1 point each", ""], ["Teil 2", "Short message, ~30 words, 3 points", "3 × 3 + 1 for form", ""]], "15 → 25"],
      ["Sprechen", "ca. 15 Min.", [["Teil 1", "Introduce yourself, spell, say a number", "3 points", ""], ["Teil 2", "2 topics: ask and answer with word cards", "6 points", ""], ["Teil 3", "2 picture cards: make a request and react", "6 points", ""]], "15 → 25"]
    ];
    const parts = ["Hören", "Lesen", "Schreiben", "Sprechen"];
    view().innerHTML = `
      <header class="view-head"><a class="back-link" href="#/test">Exam</a><h1>A1 exam guide</h1><p class="lead">What happens in each part of the exam, how it’s scored, and where candidates usually lose points. Based on the official Goethe test description and model exam.</p>
        <div class="action-row"><a class="button primary" href="#/test/pruefung">Take a mock exam</a><a class="button" href="#/test/training">Train single parts</a></div></header>
      <section class="ex-facts">
        <div><b>~80 min</b><span>Written part (about 65 min) plus speaking (about 15 min). Lesen and Schreiben are usually one 45-minute block.</span></div>
        <div><b>60 / 100</b><span>Pass mark. Each module counts 25 points. There is no minimum per module, only the total.</span></div>
        <div><b>35 / 75</b><span>Below 35 in the written part, you can’t pass even with full marks in speaking.</span></div>
        <div><b>No dictionary</b><span>On paper, you copy your answers onto an answer sheet (Antwortbogen) at the end. Leave time for it.</span></div>
      </section>
      <h2 class="section-title">The four modules</h2>
      <div class="ex-guide-table"><table>
        <thead><tr><th>Module</th><th>Teil</th><th>What you do</th><th>Answer</th><th>Audio</th></tr></thead>
        <tbody>${rows.map(([module, time, teile, points]) => teile.map(([teil, what, answer, audio], i) => `<tr>${i === 0 ? `<th rowspan="${teile.length}" scope="rowgroup">${module}<small>${time} · ${points} points</small></th>` : ""}<td>${teil}</td><td>${what}</td><td>${answer}</td><td>${audio}</td></tr>`).join("")).join("")}</tbody>
      </table></div>
      <h2 class="section-title">Grades</h2>
      <div class="ex-grades"><span><b>90–100</b> sehr gut</span><span><b>80–89</b> gut</span><span><b>70–79</b> befriedigend</span><span><b>60–69</b> ausreichend</span><span class="fail"><b>0–59</b> nicht bestanden</span></div>
      <p class="subtle">You can only retake the exam as a whole. The speaking test is in a group of up to four candidates with two examiners and no preparation time.</p>
      <h2 class="section-title">Paper or laptop?</h2>
      <p>Selected centres run Hören, Lesen and Schreiben on the Goethe-Institut’s own laptops, with headphones and a German keyboard. Sprechen stays in person. You always go to an exam centre, because the Goethe-Institut currently offers no remote exams from home. The tasks and points are the same, but typing on a German keyboard takes practice. Ask your centre which version you’ll get.</p>
      <div class="action-row"><a class="button" href="#/test/tastatur">Practise the German keyboard</a></div>
      <h2 class="section-title">If you need it for a visa</h2>
      <p>An A1 certificate from Goethe, telc or ÖSD is the usual proof for joining a spouse in Germany. Some German missions only accept certificates issued in the last few months, so ask yours about its limit before you book.</p>
      <h2 class="section-title">Where candidates lose points</h2>
      ${parts.map(part => `<h3 class="ex-guide-part">${esc(part)}</h3><div class="ex-pitfalls">${X.pitfalls.filter(p => p.part === part).map(pitfallCard).join("")}</div>`).join("")}
      <h2 class="section-title">Last week before the exam</h2>
      <ul class="ex-checklist">
        <li>Take all ${X.sets.length} mock exams with the timer, then check the parts where you lost the most points.</li>
        <li>Do the numbers and times drill every day. Most Hören mistakes are numbers and times.</li>
        <li>Learn a 6-sentence self-introduction by heart, and spell your name, street and city in German.</li>
        <li>Write 3–4 short messages, two formal and two informal, and score each with the rubric.</li>
        <li>Try the official Goethe model exams once: Übungssatz 01 and 02 below.</li>
      </ul>
      <h2 class="section-title">Official material</h2>
      <div class="ex-links">
        <a href="https://www.goethe.de/pro/relaunch/prf/materialien/A1_sd1/sd_1_uebungssatz01.pdf" target="_blank" rel="noopener">Goethe Übungssatz 01 (PDF) ↗</a>
        <a href="https://www.goethe.de/pro/relaunch/prf/materialien/A1_sd1/sd_1_uebungssatz02.pdf" target="_blank" rel="noopener">Goethe Übungssatz 02 (PDF) ↗</a>
        <a href="https://www.goethe.de/ins/us/en/spr/prf/ueb/pa1.html" target="_blank" rel="noopener">Goethe A1 practice materials with audio ↗</a>
        <a href="https://goethe.de/pro/relaunch/prf/et/Pruefungsziele_Testbeschreibung_A1_SD1.pdf" target="_blank" rel="noopener">Official test description and A1 word list (PDF) ↗</a>
        <a href="https://learngerman.dw.com/en/nicos-weg/c-36519789" target="_blank" rel="noopener">DW “Nicos Weg” A1: free video course ↗</a>
      </div>`;
  }

  /* ================================================================ Routing & events */
  function render(sub) {
    stopAudio();
    stopRecording();
    if (sub === "pruefung") { renderExamHome(); return true; }
    if (sub === "laeuft") { if (run) renderRun(); else renderExamHome(); return true; }
    if (sub === "training") { train = null; renderTrainingHome(); return true; }
    if (sub === "uebung") { renderTraining(); return true; }
    if (sub === "fehler") { mistakeRun = null; renderMistakes(); return true; }
    if (sub === "mini") { if (!mini || mini.checked) startMini(); renderMini(); return true; }
    if (sub === "uhrzeit") { numState = { ...numState, tab: "uhrzeit", task: null, result: null, value: "" }; clockDrill.mode = "say"; renderNumbers(); return true; }
    if (sub === "zahlen") { renderNumbers(); return true; }
    if (sub === "sprechen") { renderSpeakingTrainer(); return true; }
    if (sub === "schreiben") { renderWritingTrainer(); return true; }
    if (sub === "a1") { renderGuide(); return true; }
    return false;
  }
  const goSub = sub => { const hash = `#/test/${sub}`; if (location.hash === hash) render(sub); else location.hash = hash; };
  const scrollTop = () => window.scrollTo({ top: 0, behavior: "instant" });
  const inExam = () => location.hash === "#/test/laeuft";

  function setPath(target, path, value) {
    const parts = path.split(".");
    let obj = target;
    while (parts.length > 1) obj = obj[parts.shift()];
    obj[parts[0]] = value;
  }

  function updateOpenCount() {
    const el = view().querySelector("[data-open-count]");
    if (!el || !run) return;
    const key = STEPS[run.step];
    if (!["h1", "h2", "h3", "l1", "l2", "l3"].includes(key)) return;
    const open = flatItems(key, itemsFor(key, [setById(run.set)])).filter(item => run.answers[item.key] === undefined).length;
    el.textContent = open ? `${open} unanswered` : "";
  }

  document.addEventListener("click", event => {
    const t = event.target;
    if (!t.closest?.("#view-quiz")) return;
    const el = sel => t.closest(sel);
    let hit;

    if ((hit = el("[data-x-say]"))) { playLines([["D", hit.dataset.xSay]], 1); return; }
    if ((hit = el("[data-x-rec]"))) { toggleRecord(hit.dataset.xRec); return; }

    // answering (exam, training, mistakes bank, and Mini-Prüfung)
    const inMistakes = location.hash === "#/test/fehler";
    const inMini = location.hash === "#/test/mini";
    const state = inExam() ? run : inMistakes ? mistakeRun : inMini ? mini : train;
    if ((hit = el("[data-x-answer]")) && state && !state.checked) {
      state.answers[hit.dataset.xAnswer] = JSON.parse(hit.dataset.val);
      const group = hit.parentElement;
      group.querySelectorAll("[data-x-answer]").forEach(b => { const on = b === hit; b.classList.toggle("chosen", on); b.setAttribute("aria-checked", on); });
      if (inExam()) { saveRun(); updateOpenCount(); }
      return;
    }
    if ((hit = el("[data-x-form]")) && state && !state.checked) {
      state.answers[hit.dataset.xForm] = hit.dataset.val;
      hit.parentElement.querySelectorAll("[data-x-form]").forEach(b => { const on = b === hit; b.classList.toggle("chosen", on); b.setAttribute("aria-checked", on); b.querySelector(".ex-tick").textContent = on ? "✕" : ""; });
      if (inExam()) saveRun();
      return;
    }
    if ((hit = el("[data-x-play]")) && state) {
      const key = hit.dataset.xPlay;
      const teil = key.split("-")[1];
      const items = inExam() ? itemsFor(teil, [setById(run.set)]) : inMistakes ? mistakeRun.items : inMini ? mini.h : train.items;
      const item = items.find(i => i.key === key);
      if (!item) return;
      const note = view().querySelector(`[data-play-note="${CSS.escape(key)}"]`);
      const isSlow = Boolean(hit.dataset.rate);
      const refresh = activeBtn => view().querySelectorAll("[data-x-play]").forEach(btn => {
        const s = state.plays[btn.dataset.xPlay];
        const isCurrent = (s === "playing" || s === "paused") && (!activeBtn || btn === activeBtn);
        if (btn.dataset.rate) {
          btn.disabled = false;
          btn.innerHTML = isCurrent ? playLabel(s) : "0.75×";
          btn.classList.toggle("playing", isCurrent);
          return;
        }
        btn.disabled = s === "done" && !state.train;
        btn.innerHTML = playLabel(isCurrent || s === "done" ? s : "", Number(btn.dataset.times), state.train);
        btn.classList.toggle("done", s === "done");
        btn.classList.toggle("playing", isCurrent);
      });
      if (state.plays[key] === "playing" && hit.classList.contains("playing")) {
        window.TTS?.pause();
        state.plays[key] = "paused";
        if (note) note.textContent = "Pausiert";
        refresh(hit);
        return;
      }
      if (state.plays[key] === "paused" && hit.classList.contains("playing")) {
        window.TTS?.resume();
        state.plays[key] = "playing";
        if (note) note.textContent = isSlow ? "Langsam (0.75×) …" : "";
        refresh(hit);
        return;
      }
      if (state.plays[key] === "done" && !state.train) return;
      // Moving to a different recording (or switching speed): stop & clear any previously playing/paused item first.
      stopAudio();
      Object.keys(state.plays).forEach(k => {
        if (state.plays[k] === "playing" || state.plays[k] === "paused") {
          delete state.plays[k];
          const prevNote = view().querySelector(`[data-play-note="${CSS.escape(k)}"]`);
          if (prevNote) prevNote.textContent = "";
        }
      });
      const rate = Number(hit.dataset.rate || 0.9);
      state.plays[key] = "playing";
      refresh(hit);
      if (inExam()) saveRun();
      if (note) note.textContent = isSlow ? "Langsam (0.75×) …" : "";
      const notHeard = message => {
        if (state.plays[key] === "playing" || state.plays[key] === "paused") delete state.plays[key];
        if (note) note.textContent = message;
        if (inExam()) saveRun();
        refresh(null);
      };
      playLines(item.lines, Number(hit.dataset.times), {
        rate,
        onRound: () => { if (note) note.textContent = "Noch einmal …"; },
        onDone: () => { state.plays[key] = "done"; if (note) note.textContent = ""; if (inExam()) saveRun(); refresh(null); },
        onStop: () => notHeard(""),
        onFail: () => notHeard("The audio didn’t start. Check that the sound is on, then tap again.")
      });
      return;
    }

    // exam flow
    if ((hit = el("[data-x-start]"))) { newRun(hit.dataset.xStart, hit.dataset.speaking === "1"); goSub("laeuft"); scrollTop(); return; }
    if (el("[data-x-resume]")) { goSub("laeuft"); scrollTop(); return; }
    if (el("[data-x-discard]")) { if (confirm("Discard this unfinished exam?")) { run = null; saveRun(); renderExamHome(); } return; }
    if (el("[data-x-pause]")) { stopAudio(); stopRecording(); goSub("pruefung"); return; }
    if (el("[data-x-finish]")) { run = null; saveRun(); return; }
    if (el("[data-x-skip-speaking]")) { run.withSpeaking = false; run.step = STEPS.indexOf("bew"); saveRun(); renderRun(); scrollTop(); return; }
    if ((hit = el("[data-x-step]"))) {
      const dir = Number(hit.dataset.xStep);
      const key = STEPS[run.step];
      if (dir > 0) {
        if (["h1", "h2", "h3", "l1", "l2", "l3"].includes(key)) {
          const open = flatItems(key, itemsFor(key, [setById(run.set)])).filter(item => run.answers[item.key] === undefined).length;
          if (open && !confirm(`${open} ${open === 1 ? "question is" : "questions are"} still unanswered. Go on anyway? (In the exam, guessing costs nothing.)`)) return;
        }
        if (key === "h3" || key === "l3" || key === "s2") {
          const label = { h3: "Hören", l3: "Lesen", s2: "Schreiben" }[key];
          if (!confirm(`Finish ${label}? You can’t come back to it.`)) return;
        }
        if (key === "s2" && !run.withSpeaking) { run.step = STEPS.indexOf("bew"); }
        else if (key[0] === "p" || key === "bew") {
          const list = key === "bew" ? [...run.letter.p, run.letter.form] : run.speak[`t${key[1]}`];
          if (list.some(v => v === null)) { alert("Please score every task first. Choose the option that fits best."); return; }
          run.step += 1;
        } else run.step += 1;
      } else {
        run.step = Math.max(0, run.step - 1);
        if (STEPS[run.step][0] === "p" && !run.withSpeaking) run.step = STEPS.indexOf("s2");
      }
      stopAudio(); stopRecording();
      saveRun(); renderRun(); scrollTop();
      return;
    }
    if ((hit = el("[data-x-score]"))) {
      const [scope, ...rest] = hit.dataset.xScore.split(".");
      const target = scope === "wr" ? wr.scores : scope === "letter" ? run.letter : scope === "live" ? live.scores : scope === "mini" ? mini.speak : run.speak;
      setPath(target, scope === "t1" || scope === "t2" || scope === "t3" ? hit.dataset.xScore : rest.join("."), Number(hit.dataset.val));
      hit.parentElement.querySelectorAll("[data-x-score]").forEach(b => { const on = b === hit; b.classList.toggle("chosen", on); b.setAttribute("aria-checked", on); });
      if (scope === "wr") renderWritingTrainer();
      else if (scope === "live") renderSpeakingTrainer();
      else if (scope === "mini") { if (mini.checked) renderMini(); }
      else saveRun();
      return;
    }

    // copy class summary
    if ((hit = el("[data-x-copy]"))) {
      const today = new Date().toISOString().slice(0, 10);
      const kind = hit.dataset.xCopy;
      let lines = [];
      if (kind === "exam" && run) {
        const s = moduleScores(run);
        const title = setById(run.set).title;
        lines = [
          `Deutsch A1 — ${title} (${today})`,
          s.total !== null ? `Total: ${s.total}/100 (${grade(s.total)})` : `Written: ${Math.round(s.written)}/75`,
          `• Hören: ${fmt(s.scaled.hoeren)}/25 (${s.raw.hoeren}/15)`,
          `• Lesen: ${fmt(s.scaled.lesen)}/25 (${s.raw.lesen}/15)`,
          `• Schreiben: ${fmt(s.scaled.schreiben)}/25 (${fmt(s.raw.schreiben)}/15)`,
          s.scaled.sprechen !== null ? `• Sprechen: ${fmt(s.scaled.sprechen)}/25 (${fmt(s.raw.sprechen)}/15)` : null,
          loadMistakes().length ? `Saved mistakes to review: ${loadMistakes().length}` : "No missed Hören/Lesen items!"
        ].filter(Boolean);
      } else if (kind === "live" && live) {
        const tot = liveTotals();
        const sum = a => a.reduce((s, v) => s + (v || 0), 0);
        lines = [
          `Deutsch A1 — Live Speaking Exam (${today})`,
          `Score: ${fmt(tot.raw)}/15 → ${fmt(tot.scaled)}/25`,
          `• Teil 1 (Vorstellung/Buchstabieren/Nummer): ${fmt(sum(live.scores.t1))}/3`,
          `• Teil 2 (${live.t2.map(x => `${x.thema}: ${x.card.word}`).join(" · ")}): ${fmt(sum(live.scores.t2))}/6`,
          `• Teil 3 (${live.t3.map(x => x.card.word).join(" · ")}): ${fmt(sum(live.scores.t3))}/6`
        ];
      } else if (kind === "mini" && mini) {
        const sc = miniScores(mini);
        lines = [
          `Deutsch A1 — 15-Min Mini-Prüfung (${today})`,
          sc.total !== null ? `Projected: ${sc.total}/100 (${grade(sc.total)})` : `Written: ${sc.written}/75`,
          `• Hören: ${sc.hRight}/3 (${fmt(sc.hPts)}/25)`,
          `• Lesen: ${sc.lRight}/3 (${fmt(sc.lPts)}/25)`,
          `• Schreiben (Formular): ${sc.fRight}/${sc.fTotal} (${fmt(sc.sPts)}/25)`,
          sc.spDone ? `• Sprechen (${mini.sp2.word} + ${mini.sp3.word}): ${fmt(sc.spRaw)}/6 (${fmt(sc.pPts)}/25)` : null
        ].filter(Boolean);
      }
      if (lines.length) copyText(lines.join("\n"), hit);
      return;
    }

    // Mini-Prüfung controls
    if (el("[data-x-mini-check]") && mini) {
      stopAudio();
      mini.checked = true; UI.hit(8);
      Object.keys(mini.plays).forEach(k => { mini.plays[k] = "done"; });
      updateMistakes([...mini.h, ...mini.l].map(item => ({ teil: item.teil, key: item.key, ok: isRight(item.teil, item, mini.answers[item.key]) })));
      renderMini(); scrollTop(); return;
    }
    if (el("[data-x-mini-new]")) { stopAudio(); startMini(); renderMini(); scrollTop(); return; }
    if ((hit = el("[data-x-mini-reveal]")) && mini) {
      const k = hit.dataset.xMiniReveal === "sp2" ? "sp2Open" : "sp3Open";
      mini[k] = !mini[k];
      renderMini(); return;
    }

    // training & mistakes bank
    if ((hit = el("[data-x-train]"))) { startTraining(hit.dataset.xTrain); if (location.hash !== "#/test/uebung") { window.history.pushState(null, "", "#/test/uebung"); } scrollTop(); return; }
    if (el("[data-x-check]") && train) {
      stopAudio();
      train.checked = true; UI.hit(5);
      Object.keys(train.plays).forEach(k => { train.plays[k] = "done"; });
      if (train.teil !== "s1") {
        const flat = flatItems(train.teil, train.items);
        updateMistakes(flat.map(item => ({ teil: train.teil, key: item.key, ok: isRight(train.teil, item, train.answers[item.key]) })));
      }
      renderTraining(); scrollTop(); return;
    }
    if (el("[data-x-mistakes-check]") && mistakeRun) {
      stopAudio();
      mistakeRun.checked = true;
      Object.keys(mistakeRun.plays).forEach(k => { mistakeRun.plays[k] = "done"; });
      updateMistakes(mistakeRun.items.map(item => ({ teil: item.teil, key: item.key, ok: isRight(item.teil, item, mistakeRun.answers[item.key]) })));
      renderMistakes(); scrollTop(); return;
    }
    if (el("[data-x-mistakes-reload]")) { startMistakes(); renderMistakes(); scrollTop(); return; }

    // numbers, spelling & signs
    if ((hit = el("[data-x-num-tab]"))) { numState = { ...numState, tab: hit.dataset.xNumTab, task: null, result: null, value: "", streak: 0 }; renderNumbers(); return; }
    if (el("[data-x-num-play]")) { if (numState.task) say(numState.task.say); byId("exNumInput")?.focus({ preventScroll: true }); return; }
    if (el("[data-x-num-next]")) { newNumberTask(); renderNumbers(); if (numState.task && numState.tab !== "schilder") say(numState.task.say, { control: "[data-x-num-play]" }); return; }
    if ((hit = el("[data-x-sign-pick]")) && numState.tab === "schilder" && numState.result === null) {
      const pickVal = hit.dataset.xSignPick;
      numState.task.chosen = pickVal;
      numState.result = pickVal === numState.task.en;
      numState.streak = numState.result ? numState.streak + 1 : 0;
      renderNumbers(); return;
    }
    if ((hit = el("[data-x-clock-mode]"))) { clockDrill.mode = hit.dataset.xClockMode; renderNumbers(); return; }
    if ((hit = el("[data-x-clock-level]"))) { drawClock(hit.dataset.xClockLevel); renderNumbers(); return; }
    if (el("[data-x-clock-reveal]")) { clockDrill.revealed = true; renderNumbers(); return; }
    if (el("[data-x-clock-next]")) { drawClock(); renderNumbers(); return; }
    if ((hit = el("[data-x-clock-rate]"))) {
      clockDrill.streak = hit.dataset.xClockRate === "ok" ? clockDrill.streak + 1 : 0;
      drawClock(); renderNumbers(); return;
    }
    if ((hit = el("[data-x-clock-set]"))) {
      const [hh, mm] = hit.dataset.xClockSet.split(":").map(Number);
      clockDrill = { ...clockDrill, h: hh, m: mm, revealed: false };
      renderNumbers(); return;
    }

    // speaking trainer & live examiner mode
    if ((hit = el("[data-x-sp-teil]"))) { sp = { ...sp, teil: Number(hit.dataset.xSpTeil), mode: "ask", i: 0, shown: false, hint: false, order: [] }; stopAudio(); renderSpeakingTrainer(); return; }
    if ((hit = el("[data-x-sp-mode]"))) { sp.mode = hit.dataset.xSpMode; sp.shown = false; sp.hint = false; renderSpeakingTrainer(); return; }
    if (el("[data-x-sp-show]")) { sp.shown = !sp.shown; renderSpeakingTrainer(); return; }
    if (el("[data-x-sp-hint]")) { sp.hint = true; renderSpeakingTrainer(); return; }
    if (el("[data-x-sp-next]")) { sp.i += 1; sp.shown = false; sp.hint = false; stopAudio(); renderSpeakingTrainer(); return; }
    if (el("[data-x-sp-nextq]")) { sp.q += 1; stopAudio(); renderSpeakingTrainer(); return; }
    if (el("[data-x-timer]")) { startTrainerTimer(); return; }
    if (el("[data-x-live-new]")) { drawLiveExam(); stopAudio(); renderSpeakingTrainer(); return; }
    if (el("[data-x-live-reset]") && live) { live.scores = { t1: [null, null, null], t2: [null, null, null, null], t3: [null, null, null, null] }; renderSpeakingTrainer(); return; }
    if ((hit = el("[data-x-live-reveal]")) && live) {
      const [part, idx] = hit.dataset.xLiveReveal.split(".");
      live[part][Number(idx)].open = !live[part][Number(idx)].open;
      renderSpeakingTrainer(); return;
    }
    if ((hit = el("[data-x-live-swap]")) && live) {
      const [part, idx] = hit.dataset.xLiveSwap.split(".");
      const i = Number(idx);
      if (part === "t2") {
        const cur = live.t2[i];
        const topic = allTopics().find(t => t.thema === cur.thema);
        const others = topic ? topic.cards.filter(c => c.word !== cur.card.word) : [];
        if (others.length) live.t2[i] = { thema: cur.thema, card: pick(others), open: false };
      } else {
        const used = new Set(live.t3.map(s => s.card.word));
        const others = pictureDeck().filter(c => !used.has(c.word));
        if (others.length) live.t3[i] = { card: pick(others), open: false };
      }
      renderSpeakingTrainer(); return;
    }

    // writing trainer
    if ((hit = el("[data-x-insert-phrase]"))) {
      const area = byId("exLetter");
      if (area) {
        const phrase = hit.dataset.xInsertPhrase;
        const s = area.selectionStart ?? area.value.length;
        const e = area.selectionEnd ?? area.value.length;
        const sep = s > 0 && !/\s$/.test(area.value.slice(0, s)) ? " " : "";
        area.value = area.value.slice(0, s) + sep + phrase + area.value.slice(e);
        const pos = s + sep.length + phrase.length;
        area.focus();
        area.setSelectionRange(pos, pos);
        area.dispatchEvent(new Event("input", { bubbles: true }));
      }
      return;
    }
    if ((hit = el("[data-x-letter-pick]"))) { wr = { id: hit.dataset.xLetterPick, scores: { p: [null, null, null], form: null }, model: false }; renderWritingTrainer(); return; }
    if (el("[data-x-model]")) { wr.model = !wr.model; renderWritingTrainer(); return; }
    if (el("[data-x-clear-draft]")) { if (confirm("Clear your text?")) { const d = store.get(DRAFTS_KEY, {}); delete d[wr.id]; store.set(DRAFTS_KEY, d); wr.scores = { p: [null, null, null], form: null }; renderWritingTrainer(); } return; }
  });

  let notesTimer = null;
  document.addEventListener("input", event => {
    const t = event.target;
    if (t.matches?.("[data-x-input]")) {
      const state = inExam() ? run : location.hash === "#/test/mini" ? mini : train;
      if (state) { state.answers[t.dataset.xInput] = t.value; if (inExam()) saveRun(); }
    }
    if (t.matches?.("[data-x-letter]") && run) { run.writing = t.value; saveRun(); byId("exWords").textContent = wordCountText(t.value); }
    if (t.matches?.("[data-x-draft]")) {
      const d = store.get(DRAFTS_KEY, {});
      d[wr.id] = t.value;
      store.set(DRAFTS_KEY, d);
      byId("exWords").textContent = wordCountText(t.value);
      clearTimeout(notesTimer);
      notesTimer = setTimeout(() => { const box = byId("exLetterNotes"); if (box) box.innerHTML = t.value.trim() ? notesHTML(analyseLetter(t.value, X.letters[wr.id])) : ""; }, 400);
    }
  });
  document.addEventListener("change", event => {
    if (event.target.matches?.("[data-x-clock-digital]")) {
      clockDrill.hideDigital = event.target.checked;
      renderNumbers();
    }
  });
  document.addEventListener("submit", event => {
    if (!event.target.matches?.("[data-x-num-form]")) return;
    event.preventDefault();
    checkNumber(byId("exNumInput").value);
  });
  window.addEventListener("hashchange", () => { stopAudio(); stopRecording(); });

  /* Best total for the dashboard: full exams count their total, written-only runs are scaled to 100. */
  function best() {
    const list = examHistory();
    if (!list.length) return 0;
    return Math.max(...list.map(h => h.total ?? Math.round(h.written / 75 * 100)));
  }

  return { render, best, nw, spellOut, informalTime, analyseLetter, formFieldRight, moduleScores };
})();
