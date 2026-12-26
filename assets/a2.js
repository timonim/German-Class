/* Wortbahn — A2 practice (#/test/a2). Content: a2-data.js. One Teil at a time, scored like the exam:
   20 raw points in Lesen and in Hören, each × 1.25. */
window.A2Exam = (() => {
  const { esc, icon, read, write, hit } = window.UI, X = window.A2_EXAM, STORE = "sprechen-a2-v1";
  const saved = read(STORE, { score: {}, text: {}, checks: {} });
  const view = () => document.getElementById("view-quiz"), br = t => esc(t).replace(/\n/g, "<br>");
  const total = mod => X[mod].reduce((a, t) => a + (saved.score[`${mod}${t.n}`] || 0), 0), taken = mod => X[mod].filter(t => saved.score[`${mod}${t.n}`] !== undefined).length;
  const NAMES = { lesen: "Lesen", hoeren: "Hören" };
  let p = null;
  function home() {
    p = null;
    const parts = mod => X[mod].map(t => { const v = saved.score[`${mod}${t.n}`]; return `<a class="feature-card" href="#/test/a2/${mod}-${t.n}"><b>Teil ${t.n}: <span lang="de">${esc(t.title)}</span></b><span>${esc(t.en)}</span><span class="feature-score">${v === undefined ? "Not done yet" : `${v} of 5`}</span></a>`; }).join("");
    const sum = mod => taken(mod) === 4 ? `${(total(mod) * 1.25).toLocaleString("de")} of 25 points` : taken(mod) ? `${taken(mod)} of 4 parts done` : "";
    view().innerHTML = `
      <header class="view-head"><a class="back-link" href="#/test">Exam</a><h1>A2 practice</h1><p class="lead">One complete practice set in the format of the Goethe-Zertifikat A2. Do it part by part, in any order.</p></header>
      <section class="ex-facts"><div><b>30 min</b><span>Lesen: four parts, 20 questions.</span></div><div><b>30 min</b><span>Hören: four parts. Teil 2 and 3 play only once.</span></div><div><b>30 min</b><span>Schreiben: a text message and an e-mail.</span></div><div><b>15 min</b><span>Sprechen: usually with a partner, three parts.</span></div></section>
      <p>You pass with 60 of 100 points. You also need at least 45 of the 75 written points and 15 of 25 in speaking.</p>
      <h2 class="section-title">Lesen <small>${sum("lesen")}</small></h2><div class="feature-grid">${parts("lesen")}</div>
      <h2 class="section-title">Hören <small>${sum("hoeren")}</small></h2><div class="feature-grid">${parts("hoeren")}</div>
      <h2 class="section-title">Schreiben and Sprechen</h2><div class="feature-grid"><a class="feature-card" href="#/test/a2/schreiben"><b>Schreiben</b><span>Write an SMS and an e-mail, then check them point by point.</span></a><a class="feature-card" href="#/test/a2/sprechen"><b>Sprechen</b><span>Word cards, talking about yourself, planning together.</span></a></div>
      <p class="subtle">Written for this site from the official format. For real sample papers, see the <a href="https://www.goethe.de/pro/relaunch/prf/materialien/A2/A2_Uebungssatz_Erwachsene.pdf" target="_blank" rel="noopener">Goethe A2 Übungssatz (PDF)</a>.</p>`;
  }
  function part(mod, n) {
    const t = X[mod].find(x => x.n === n); if (!t) return home();
    p = { mod, t, answers: {}, plays: {}, playing: null, checked: false }; draw();
  }
  function player(id, lines) {
    if (!TTS.supported) return `<details class="transcript" open><summary>Text (no audio in this browser)</summary>${script(lines)}</details>`;
    const left = p.checked ? 1 : p.t.plays - (p.plays[id] || 0), on = p.playing === String(id);
    return `<div class="a2-play"><button class="button ${on ? "" : "primary"}" type="button" data-a2-play="${id}" ${!on && (left < 1 || p.playing !== null) ? "disabled" : ""}>${icon(!on ? "sound" : p.paused ? "play" : "pause")} ${on ? (p.paused ? "Play" : "Pause") : p.checked ? "Listen again" : left < 1 ? "Played" : "Play"}</button>${p.checked || left < 1 ? "" : `<span class="subtle">${left === 1 ? "Plays once more" : `Plays ${left} times`}</span>`}</div>`.replace("Plays once more", p.plays[id] ? "One play left" : "Plays once");
  }
  const script = lines => `<div class="reading-text" lang="de">${lines.map(([, x]) => `<p>${esc(x)}</p>`).join("")}</div>`;
  function draw() {
    const { mod, t, answers, checked } = p, right = t.items.filter((x, i) => answers[i] === x.a).length;
    const short = t.items[0].o.length > 3 || t.items[0].o.length === 2;
    view().innerHTML = `<section class="ex-shell"><header class="view-head"><a class="back-link" href="#/test/a2">A2 practice</a><h1>${NAMES[mod]} Teil ${t.n}: <span lang="de">${esc(t.title)}</span></h1><p class="lead">${esc(t.en)}</p></header>
      ${checked ? `<div class="feedback ${right >= 3 ? "ok" : "bad"}" role="status"><b>${right} of 5 right</b></div>` : ""}
      ${t.text ? `<div class="ex-letter-text a2-text" lang="de"><h2>${esc(t.text[0])}</h2><p>${br(t.text[1])}</p></div>` : ""}
      ${t.lines ? player("all", t.lines) + (checked ? script(t.lines) : "") : ""}
      <ol class="a2-items">${t.items.map((x, i) => `<li><p class="ex-q" lang="de">${esc(x.q)}</p>${x.lines ? player(i, x.lines) : ""}<div class="${short ? "a2-short" : "options"}" role="group" aria-label="Answer for question ${i + 1}">${x.o.map((o, k) => `<button class="option ${checked ? (k === x.a ? "correct" : k === answers[i] ? "wrong" : "") : answers[i] === k ? "chosen" : ""}" type="button" lang="de" data-a2-q="${i}" data-a2-a="${k}" aria-pressed="${answers[i] === k}" ${checked ? "disabled" : ""}><span>${esc(o)}</span></button>`).join("")}</div>${checked ? `<p class="why">${esc(x.why)}</p>${x.lines ? script(x.lines) : ""}` : ""}</li>`).join("")}</ol>
      <div class="ex-nav"><a class="button" href="#/test/a2">All parts</a><span class="subtle">${checked ? "" : `${Object.keys(answers).length} of 5 answered`}</span>${checked ? (X[mod].find(x => x.n === t.n + 1) ? `<a class="button primary" href="#/test/a2/${mod}-${t.n + 1}">Teil ${t.n + 1}</a>` : `<a class="button primary" href="#/test/a2">See your points</a>`) : `<button class="button primary" type="button" data-a2-check>Check answers</button>`}</div></section>`;
  }
  const count = t => t.trim() ? t.trim().split(/\s+/).length : 0;
  const wordNote = (n, [a, b]) => `${n} ${n === 1 ? "word" : "words"}. ${n < a ? `Aim for ${a}–${b}.` : n > b + 15 ? "That’s long. Extra words don’t earn points." : "Good length."}`;
  function writing() {
    view().innerHTML = `<section class="ex-shell"><header class="view-head"><a class="back-link" href="#/test/a2">A2 practice</a><h1>Schreiben</h1><p class="lead">30 minutes for both texts. Write something about each of the three points.</p></header>
      ${X.schreiben.map(w => `<section class="exercise a2-write"><h2 lang="de">${esc(w.title)}</h2><p lang="de">${esc(w.task)}</p><ul lang="de">${w.points.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        <textarea class="writing-area" rows="6" lang="de" spellcheck="false" aria-label="${esc(w.title)}" data-a2-text="${w.id}">${esc(saved.text[w.id] || "")}</textarea><p class="subtle" data-a2-count="${w.id}">${wordNote(count(saved.text[w.id] || ""), w.range)}</p>
        <div class="umlaut-bar">${["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"].map(c => `<button type="button" data-insert="${c}">${c}</button>`).join("")}</div>
        <details class="help-box"><summary>Compare with a model answer</summary><p lang="de">${br(w.model)}</p><ul class="ex-checklist">${[...w.points.map((_, i) => `I wrote at least one clear sentence about point ${i + 1}.`), "Greeting and ending fit the person.", w.id === "mail" ? "I used Sie, Ihnen and Ihr all the way through." : "I used du all the way through."].map((c, i) => `<li><label><input type="checkbox" data-a2-tick="${w.id}${i}" ${saved.checks[w.id + i] ? "checked" : ""}> ${c}</label></li>`).join("")}</ul></details></section>`).join("")}</section>`;
  }
  function speaking() {
    view().innerHTML = `<section class="ex-shell"><header class="view-head"><a class="back-link" href="#/test/a2">A2 practice</a><h1>Sprechen</h1><p class="lead">About 15 minutes, usually with a partner. In class, Tim plays the other candidate. Alone, say both parts out loud.</p></header>
      ${X.sprechen.map(t => `<section class="exercise"><h2 lang="de">${esc(t.title)}</h2><p>${esc(t.en)}</p>${t.topic ? `<p class="big-de" lang="de">${esc(t.topic)}</p>` : ""}<div class="a2-cards" lang="de">${t.cards.map(c => `<span>${esc(c)}</span>`).join("")}</div><details class="help-box"><summary>Model answer</summary><p lang="de">${esc(t.model)} ${TTS.supported ? `<button class="icon-btn" type="button" data-say="${esc(t.model.replace(/ [·–] /g, " "))}" aria-label="Listen to the model answer">${icon("sound")}</button>` : ""}</p></details></section>`).join("")}</section>`;
  }
  const here = () => location.hash.startsWith("#/test/a2");
  document.addEventListener("click", event => {
    const b = event.target.closest?.("[data-a2-q], [data-a2-play], [data-a2-check]"); if (!b || !p || !here()) return;
    if (b.dataset.a2Q) { p.answers[b.dataset.a2Q] = Number(b.dataset.a2A); const at = `[data-a2-q="${b.dataset.a2Q}"][data-a2-a="${b.dataset.a2A}"]`; draw(); view().querySelector(at).focus({ preventScroll: true }); }
    else if (b.dataset.a2Play) {
      const id = b.dataset.a2Play, run = p, lines = id === "all" ? p.t.lines : p.t.items[id].lines, back = () => { if (p === run) { p.playing = null; draw(); } };
      const focus = () => view().querySelector(`[data-a2-play="${id}"]`)?.focus({ preventScroll: true });
      if (p.playing === id) { p.paused = !p.paused; if (p.paused) TTS.pause(); else TTS.resume(); draw(); focus(); return; }
      if (!p.checked) p.plays[id] = (p.plays[id] || 0) + 1;
      TTS.stop(); p.playing = id; p.paused = false; draw(); focus();
      TTS.speak(lines, { rate: .92, onDone: back, onStop: back, onFail: () => { if (!run.checked) run.plays[id] -= 1; back(); } });
    } else {
      p.checked = true; p.playing = null; TTS.stop();
      const right = p.t.items.filter((x, i) => p.answers[i] === x.a).length, key = `${p.mod}${p.t.n}`;
      saved.score[key] = Math.max(saved.score[key] || 0, right); write(STORE, saved); hit(5); draw(); scrollTo({ top: 0 });
    }
  });
  document.addEventListener("input", event => {
    const id = event.target.dataset?.a2Text;
    if (id) { saved.text[id] = event.target.value; write(STORE, saved); view().querySelector(`[data-a2-count="${id}"]`).textContent = wordNote(count(event.target.value), X.schreiben.find(w => w.id === id).range); }
    if (event.target.dataset?.a2Tick) { saved.checks[event.target.dataset.a2Tick] = event.target.checked; write(STORE, saved); }
  });
  // Only reading and listening are automatically scored. Each part has five questions.
  function score() {
    const parts = taken("lesen") + taken("hoeren");
    return parts ? { points: total("lesen") + total("hoeren"), max: 5 * (X.lesen.length + X.hoeren.length) } : null;
  }
  return { score, render(sub) {
    const m = /^(lesen|hoeren)-(\d)$/.exec(sub || "");
    if (m) part(m[1], Number(m[2])); else if (sub === "schreiben") writing(); else if (sub === "sprechen") speaking(); else home();
  } };
})();
