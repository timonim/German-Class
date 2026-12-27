/* Wortbahn — graded reader (#/geschichten). Content: stories-data.js. */
(() => {
  const { esc, icon, read, write, wall, skin, unitOf, hit } = window.UI;
  const P = window.Practice, STORE = "sprechen-stories-v1", saved = read(STORE, { done: {} });
  const root = () => document.getElementById("view-stories");
  const unit = s => unitOf(s.after - 1);
  let st = null;
  window.Stories = { done: id => saved.done[id] !== undefined };

  function home() {
    const reach = P.nextLesson() + 1, next = STORIES.find(s => saved.done[s.id] === undefined) || STORIES[0], order = [next, ...STORIES.filter(s => s !== next)];
    root().innerHTML = `
      <header class="view-head"><h1 lang="de">Nächster Halt</h1><p class="lead">Lina moves to Leipzig with two suitcases and very little German. Twelve short episodes.</p></header>
      <ol class="episodes">${order.map((s, k, all, i = STORIES.indexOf(s)) => `<li ${k ? "" : 'class="next"'} style="${skin(unit(s))}"><a href="#/geschichten/${s.id}"><canvas class="wall" data-ep="${i}" aria-hidden="true"></canvas><span class="ep"><b lang="de">${esc(s.title)}</b><small>${esc(s.teaser)}</small><span class="ep-meta">${k ? "" : saved.done[s.id] === undefined ? "Read next: " : ""}Episode ${i + 1}, ${s.level}${saved.done[s.id] !== undefined ? `, read (${saved.done[s.id]} of 3)` : s.after > reach ? `, best after lesson ${s.after}` : ""}</span></span></a></li>`).join("")}</ol>`;
    root().querySelectorAll("canvas").forEach(c => { const s = STORIES[c.dataset.ep]; wall(c, { unit: unit(s), stop: +c.dataset.ep + 3, mosaic: s.id }); });
  }
  function glossed(s, text) {
    let html = esc(text);
    Object.keys(s.gloss).filter(k => new RegExp(`(^|[^\\p{L}])${k}(?![\\p{L}])`, "u").test(text) && !st.used.has(k)).sort((a, b) => b.length - a.length).forEach(k => {
      st.used.add(k); html = html.replace(k, `<button class="gloss" type="button" data-st-gloss="${esc(k)}">${esc(k)}</button>`);
    });
    return html;
  }
  function open(s) {
    st = { s, answers: {}, used: new Set(), en: false };
    const i = STORIES.indexOf(s);
    root().innerHTML = `
      <article class="story" style="${skin(unit(s))}">
        <header class="station low"><canvas class="wall" aria-hidden="true"></canvas><div class="station-in">${window.UI.sign({ unit: unit(s), to: `Episode ${i + 1} of ${STORIES.length}, ${s.level}`, title: esc(s.title), lang: "de" })}</div></header>
        <div class="story-in"><div class="story-tools">${TTS.supported ? `<button class="button primary" type="button" data-st-play>${icon("sound")} Read it to me</button>` : ""}${UI.speedButton()}<button class="button" type="button" data-st-en aria-pressed="false">Show English</button><a class="button ghost" href="#/geschichten">All episodes</a></div>
          <p class="subtle">Tap an underlined word for its meaning. Tap the speaker to hear one sentence.</p>
          <ol class="lines">${s.lines.map(([de, en], n) => `<li data-line="${n}"><button class="icon-btn" type="button" data-st-line="${n}" aria-label="Listen to sentence ${n + 1}">${icon("sound")}</button><div><p lang="de">${glossed(s, de)}</p><p class="en" lang="en">${esc(en)}</p></div></li>`).join("")}</ol>
          <section class="story-quiz"><h2>Did you get it?</h2><div data-st-quiz></div></section></div></article>`;
    wall(root().querySelector(".wall"), { unit: unit(s), stop: i + 3, mosaic: s.id });
    quiz();
  }
  function quiz() {
    const { s, answers } = st, all = Object.keys(answers).length === s.questions.length, right = s.questions.filter((q, i) => answers[i] === q[2]).length, next = STORIES[STORIES.indexOf(s) + 1];
    root().querySelector("[data-st-quiz]").innerHTML = s.questions.map(([q, options, a, why], i) => `<fieldset><legend lang="de">${esc(q)}</legend><div class="options">${options.map((o, k) => `<button class="option ${answers[i] === undefined ? "" : k === a ? "correct" : k === answers[i] ? "wrong" : ""}" type="button" lang="de" data-st-q="${i}" data-st-a="${k}" ${answers[i] === undefined ? "" : "disabled"}><span>${esc(o)}</span></button>`).join("")}</div><p class="why ${answers[i] === undefined ? "ghost" : ""}" ${answers[i] === undefined ? 'aria-hidden="true"' : ""}>${esc(why)}</p></fieldset>`).join("")
      + (all ? `<div class="stage-end"><h2>${right} of ${s.questions.length} right.</h2><p>Now close the text and retell the episode aloud in three sentences.</p><div class="action-row">${next ? `<a class="button primary" href="#/geschichten/${next.id}">Next episode: <span lang="de">${esc(next.title)}</span></a>` : ""}<a class="button" href="#/geschichten">All episodes</a></div></div>` : "");
  }
  const clean = t => t.replace(/[„“]/g, "");
  function mark(n) { root().querySelectorAll("[data-line]").forEach(li => li.classList.toggle("on", Number(li.dataset.line) === n)); }
  let reading = false;
  function readFrom(n) {
    const run = st;
    if (!run || n >= run.s.lines.length) { stopReading(); return; }
    reading = true; mark(n);
    root().querySelector(`[data-line="${n}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    TTS.speak([["F", clean(run.s.lines[n][0])]], { rate: .85, onDone: () => { if (reading && st === run) readFrom(n + 1); }, onFail: stopReading });
  }
  function stopReading() { reading = false; mark(-1); const b = root().querySelector("[data-st-play]"); if (b) { b.innerHTML = `${icon("sound")} Read it to me`; b.style.width = ""; } }
  document.addEventListener("click", event => {
    const b = event.target.closest?.("#view-stories button"); if (!b || !st) return;
    const d = b.dataset;
    if ("stPlay" in d) { const held = reading && TTS.isPaused(), playing = !reading || held;
      if (!reading) { b.style.width = `${b.getBoundingClientRect().width}px`; TTS.stop(); readFrom(0); } else if (held) TTS.resume(); else TTS.pause();
      b.innerHTML = playing ? `${icon("pause")} Pause` : `${icon("play")} Play`;  }
    if (d.stLine) { TTS.stop(); stopReading(); mark(Number(d.stLine)); TTS.speak([["F", clean(st.s.lines[d.stLine][0])]], { rate: .8, onDone: () => mark(-1) }); }
    if ("stEn" in d) { st.en = !st.en; root().querySelector(".story").classList.toggle("show-en", st.en); b.setAttribute("aria-pressed", st.en); b.textContent = st.en ? "Hide English" : "Show English"; }
    if (d.stGloss) { const open = b.nextElementSibling?.classList.contains("gloss-note"); root().querySelectorAll(".gloss-note").forEach(x => x.remove()); if (!open) b.insertAdjacentHTML("afterend", `<span class="gloss-note" role="status" lang="en">${esc(st.s.gloss[d.stGloss])}</span>`); if (!open) { const n = b.nextElementSibling; n.style.top = `${b.offsetTop + b.offsetHeight + 3}px`; n.style.left = `${Math.max(0, Math.min(b.offsetLeft, b.parentElement.clientWidth - n.offsetWidth))}px`; } }
    if (d.stQ) {
      st.answers[d.stQ] = Number(d.stA); hit(1); quiz();
      const { s, answers } = st;
      if (Object.keys(answers).length === s.questions.length) { saved.done[s.id] = Math.max(saved.done[s.id] || 0, s.questions.filter((q, i) => answers[i] === q[2]).length); write(STORE, saved); }
    }
  });
  P.register("geschichten", { title: "Stories", el: "view-stories", render(id) { TTS.stop(); reading = false; st = null; const s = STORIES.find(x => x.id === id); if (s) open(s); else home(); } });
})();
