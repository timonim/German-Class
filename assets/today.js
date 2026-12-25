/* Wortbahn — start page (#/start), route map (#/stunden) and the daily session (#/heute). */
(() => {
  const { esc, icon, shuffle, hit, skin, unitOf, wall, sign, train, week, today, studyDays, daysToExam } = window.UI;
  const P = window.Practice, D = window.PRACTICE_DATA;
  const byId = id => document.getElementById(id);
  const A1 = course.filter(l => l.level.startsWith("A1")).length;
  const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  /* ================================================================ Start page */
  function readiness() {
    const words = P.wordCards(), learned = words.filter(c => { const s = P.srs.cards[c.id]; return s && !s.learning; }).length;
    const avg = (list, scores) => list.reduce((a, x) => a + (scores[x.id] || 0), 0) / list.length;
    const lessons = state.complete.filter(i => i < A1).length;
    const mock = Math.max(window.A1Exam?.best() || 0, ...P.progress.mock.filter(m => m.format === "skills").map(m => m.pct), 0);
    const rows = [
      { label: "Lessons", value: `${lessons} of ${A1}`, p: lessons / A1 * 100, href: "#/stunden" },
      { label: "Words", value: `${learned} of ${words.length}`, p: learned / words.length * 100, href: "#/karten" },
      { label: "Grammar", value: `${Math.round((avg(D.gaps, P.progress.gaps) + avg(D.tables, P.progress.tables)) / 2)}%`, p: (avg(D.gaps, P.progress.gaps) + avg(D.tables, P.progress.tables)) / 2, href: "#/ueben" },
      { label: "Mock exam", value: mock ? `${mock} of 100` : "Not taken", p: mock, href: "#/test/pruefung", pass: 60 }
    ];
    return { rows, total: Math.round(rows.reduce((a, r) => a + r.p, 0) / 4), lessonsLeft: A1 - lessons };
  }
  function examLine(left) {
    const days = daysToExam();
    if (days === null) return `<button class="link" type="button" data-open-settings>Set your exam date</button> to get a weekly target.`;
    if (days < 0) return `Your exam date has passed. <button class="link" type="button" data-open-settings>Set a new one</button>`;
    if (days === 0) return `<b>Your exam is today. Viel Erfolg!</b>`;
    const weeks = Math.max(1, days / 7), rate = Math.ceil(left / weeks);
    return `<b class="days">${count(days, "day", "days")}</b> until your exam. ${left ? `${count(rate, "lesson", "lessons")} a week gets you through all A1 lessons in time.` : "All A1 lessons are done. Take one mock exam a week."}`;
  }
  let laid = false;
  function start() {
    const next = P.nextLesson(), lesson = course[next], unit = unitOf(next), due = P.dueCards().length, t = today(), r = readiness();
    const story = [...STORIES].reverse().find(s => s.after <= next + 1 && !window.Stories.done(s.id)) || STORIES.find(s => !window.Stories.done(s.id)) || STORIES[0];
    const allDone = state.complete.length >= course.length;
    byId("view-start").innerHTML = `
      <section class="station home-station ${laid ? "" : "arriving"}" style="${skin(unit)}">
        <canvas class="wall" aria-hidden="true"></canvas>
        <div class="station-in">${sign({ unit, to: allDone ? "Endstation" : `<span lang="de">${esc(course[unit * 4 + 3].title)}</span>`, title: UI.settings.name ? `Hallo, ${esc(UI.settings.name)}!` : "Hallo!", sub: allDone ? "You’ve reached the end of the line. Pick any lesson to review." : `Next stop: <span lang="de">${esc(lesson.title)}</span>` })}
          <a class="exit" href="#/stunden/${next + 1}">${allDone ? "Review" : "Open"} lesson ${next + 1}${icon("exit")}</a></div>
        <div class="train-run">${train({ unit, dest: lesson.title })}</div>
      </section>
      <div class="home">
        ${UI.settings.name === null ? `<form class="hello" id="nameForm"><label for="yourName"><b>What’s your first name?</b><small>For the greeting on this page. It stays in this browser.</small></label><div><input type="text" id="yourName" maxlength="24" autocomplete="given-name" autocapitalize="words" spellcheck="false" required><button class="button primary" type="submit">Save</button><button class="button" type="button" data-no-name>Skip</button></div></form>` : ""}
        <section class="board" aria-labelledby="boardTitle">
          <header><h2 id="boardTitle">Today</h2><span>${t.n ? `${count(t.n, "answer", "answers")}, ${Math.max(1, Math.round(t.s / 60))} min` : "Nothing yet"}</span></header>
          <a class="board-main" href="#/heute"><span class="to"><b>${t.session ? "Another daily session" : "Daily session"}</b><small>Words, grammar, listening and speaking, mixed from your lessons</small></span><span class="gate">${t.session ? "Done" : "Start"}</span><span class="min">10 min</span></a>
          <a href="#/karten"><span class="to"><b>Flashcards</b><small>${due ? `${count(due, "card is", "cards are")} due` : "Learn new words"}</small></span><span class="gate">${due || icon("cards")}</span><span class="min">5 min</span></a>
          <a href="#/sprechen/rolle/${next + 1}"><span class="to"><b>Role-play</b><small>${esc(lesson.dialogueTitle)}</small></span><span class="gate">${icon("mic")}</span><span class="min">5 min</span></a>
          <a href="#/geschichten/${story.id}"><span class="to"><b>Story: <span lang="de">${esc(story.title)}</span></b><small>${esc(story.teaser)}</small></span><span class="gate">${icon("book")}</span><span class="min">4 min</span></a>
        </section>
        <div class="home-side">
          <section aria-labelledby="weekTitle"><h2 id="weekTitle">This week</h2>
            <ol class="week">${week().map(d => `<li class="${d.done ? "done" : ""} ${d.today ? "today" : ""} ${d.future ? "future" : ""}"><span aria-hidden="true">${d.label}</span><span class="sr-only">${d.name}: ${d.done ? "studied" : d.future ? "still to come" : "no study"}</span></li>`).join("")}</ol>
            <p class="subtle">${studyDays() ? `${count(studyDays(), "study day", "study days")} in total. Short and often beats long and rare.` : "Your first study day appears here once you’ve answered something."}</p></section>
          <section aria-labelledby="readyTitle"><h2 id="readyTitle">Ready for A1: ${r.total}%</h2>
            <ul class="ready">${r.rows.map(x => `<li><a href="${x.href}"><span>${x.label}</span><b>${x.value}</b><span class="meter ${x.pass ? "has-pass" : ""}"><span style="width:${x.p}%"></span></span></a></li>`).join("")}</ul>
            <p class="subtle">${examLine(r.lessonsLeft)}</p></section>
        </div>
      </div>
      <section class="line-strip" aria-labelledby="lineTitle"><div class="strip-head"><h2 id="lineTitle">Your route from A1 to A2</h2><a href="#/stunden">See all stops</a></div>
        <ol>${P.UNITS.map(({ u, from, to, level }) => { const n = state.complete.filter(i => i >= from && i <= to).length; return `<li style="${skin(u)}" class="${u === unit ? "here" : ""}"><a href="#/stunden/${(state.complete.includes(from) ? [from, from + 1, from + 2, from + 3].find(i => !state.complete.includes(i)) ?? from : from) + 1}"><span class="dots" aria-hidden="true">${[0, 1, 2, 3].map(k => `<i class="${state.complete.includes(from + k) ? "on" : ""}"></i>`).join("")}</span><b>${UI.lineName(u)}</b><small>${level.replace(" · Prüfung", " exam")}</small><span class="sr-only">${n} of 4 lessons done</span></a></li>`; }).join("")}</ol></section>`;
    wall(byId("view-start").querySelector(".wall"), { unit, stop: next, mosaic: next + 1 });
    laid = true;
    const home = byId("view-start").querySelector(".home-station");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !home.classList.contains("arriving")) home.classList.add("doors-open");
    else home.querySelector(".train").addEventListener("animationend", () => home.classList.add("doors-open"));
    const form = byId("nameForm");
    if (!form) return;
    const answer = name => { UI.setSetting("name", name); start(); const h = byId("view-start").querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); };
    form.addEventListener("submit", event => { event.preventDefault(); answer(byId("yourName").value.trim()); });
    form.querySelector("[data-no-name]").addEventListener("click", () => answer(""));
  }

  /* ================================================================ Route map: 48 lessons, nine U-Bahn and three S-Bahn lines */
  const UNIT_NAMES = ["First words", "Daily life", "Home and errands", "Dates and catching up", "Making plans", "A1 exam bridge", "Getting around", "Work, travel, phone", "Opinions and plans", "Feelings and memories", "Offices and mishaps", "A2 exam bridge"];
  function map() {
    const next = P.nextLesson(), done = state.complete.length;
    byId("view-map").innerHTML = `
      <header class="view-head"><h1>Lessons</h1><p class="lead">Twelve lines, four stops each. After the U9 you change to the S-Bahn, which takes you through the rest of A2. Every lesson has its own words, a scene to listen to, one piece of grammar, a game, and something to say and write. ${done ? `You’ve finished ${done} of ${course.length}.` : ""}</p></header>
      <div class="routes">${P.UNITS.map(({ u, from, level }) => `
        <section class="route" style="${skin(u)}"><header><span class="line-no">${UI.lineName(u)}</span><div><h2>${UNIT_NAMES[u]}</h2><small>${level.replace(" · Prüfung", ", exam prep")}</small></div></header>
          <ol>${[0, 1, 2, 3].map(k => { const i = from + k, l = course[i], ok = state.complete.includes(i); return `<li class="${ok ? "done" : ""} ${i === next ? "next" : ""}"><a href="#/stunden/${i + 1}"><span class="stop" aria-hidden="true">${ok ? icon("check") : ""}</span><span><b lang="de">${esc(l.title)}</b><small>${i + 1}. ${esc(l.topic)}${ok ? '<span class="sr-only">, finished</span>' : ""}</small></span>${i === next ? `<span class="you">You’re here</span>` : ""}</a></li>`; }).join("")}</ol>
          <a class="unit-end" href="#/test" data-unit-quiz="${u}">Unit quiz${P.unitScore(u) ? `: ${P.unitScore(u)}%` : ""}</a></section>`).join("")}</div>`;
  }
  document.addEventListener("click", event => {
    const link = event.target.closest?.("[data-unit-quiz]");
    if (!link) return;
    event.preventDefault(); location.hash = "#/test";
    setTimeout(() => document.querySelector(`[data-start-unit="${link.dataset.unitQuiz}"]`)?.click(), 60);
  });

  /* ================================================================ Daily session
     Twelve mixed tasks. Mixing topics and recalling before seeing the answer is harder than rereading,
     and it is what makes things stick. Missed tasks come back once at the end. */
  let s = null;
  const words = t => t.replace(/[„“"]/g, "").split(/\s+/).filter(Boolean);
  function build() {
    const reach = P.nextLesson(), from = Math.max(0, reach - 7), near = course.slice(from, reach + 1);
    const phrases = P.uniqBy(near.flatMap(l => l.phrases), x => x[0]), take = (list, n) => shuffle(list).slice(0, n);
    const due = P.dueCards().filter(c => /^[wp]:/.test(c.id)).slice(0, 4);
    const fresh = [...take(P.phraseCards([course[reach]]), 5), ...take(P.lessonWords(reach), 4), ...take(P.wordCards(), 8)].filter(c => !P.srs.cards[c.id]);
    const recall = P.uniqBy([...due, ...fresh], c => c.id).slice(0, 4).map(card => ({ type: "recall", card }));
    const topics = [...D.gaps].sort((a, b) => (P.progress.gaps[a.id] || 0) - (P.progress.gaps[b.id] || 0));
    const lessonGap = take(lessonGaps.slice(from, reach + 1).flat(), 2), grammar = reach >= 5 ? take(topics[0].items, 1) : [];
    const gap = [...grammar, ...lessonGap].slice(0, 2).map(([text, hint]) => ({ type: "gap", text, hint, grammar: grammar.some(g => g[0] === text) }));
    const listen = take(phrases, 2).map(([de, en]) => ({ type: "listen", de, en, options: shuffle([en, ...take(phrases.filter(p => p[1] !== en), 2).map(p => p[1])]) }));
    const tiles = take(near.flatMap(l => l.dialogue).filter(([, de]) => { const n = words(de).length; return n >= 4 && n <= 8 && !/[.!?…] ./.test(de); }), 2)
      .map(([, de, en]) => { const w = words(de).map(x => x.replace(/[.,!?;:]/g, "")); return { type: "tiles", de, en, first: w[0], rest: w.slice(1), bank: shuffle(w.slice(1).map((x, i) => ({ x, i }))), picked: [] }; });
    const nouns = take(P.nounPool(), 1).map(([art, noun, en]) => ({ type: "article", art, noun, en }));
    const speak = take(phrases.filter(p => words(p[0]).length >= 3 && words(p[0]).length <= 9), 1).map(([de, en]) => ({ type: "speak", de: de.split(" / ")[0], en }));
    return [...shuffle([...recall, ...gap, ...listen, ...tiles, ...nouns]), ...speak];
  }
  function session() { s = { items: build(), at: 0, right: 0, missed: [], total: 0 }; s.total = s.items.length; show(); }
  const cur = () => s.items[s.at];
  const say = text => TTS.supported && TTS.speak([["F", text]], { rate: .85 });
  function show() {
    const el = byId("view-session"), t = cur();
    if (!t) return end();
    const a = t.done, sound = text => TTS.supported ? `<button class="icon-btn" type="button" data-td-say="${esc(text)}" aria-label="Listen: ${esc(text)}">${icon("sound")}</button>` : "";
    const head = { recall: "Say it in German", gap: "Fill the gap", listen: "What do you hear?", tiles: "Build the sentence", article: "Der, die or das?", speak: "Say it out loud" }[t.type];
    let body = "";
    if (t.type === "recall") body = `<p class="big-cue">${esc(t.card.en)}</p>${t.shown ? `<p class="big-de" lang="de">${esc(t.card.de)} ${sound(t.card.de)}</p>${a ? "" : `<div class="pair"><button class="button" type="button" data-td-self="0">I didn’t know</button><button class="button primary" type="button" data-td-self="1">I knew it</button></div>`}` : `<button class="button primary big" type="button" data-td-show>Show the answer</button>`}`;
    if (t.type === "gap") {
      const [before, answer, after] = P.gapParts(t.text);
      body = `<form data-td-form><p class="big-de gapline" lang="de">${esc(before)}<input type="text" id="tdInput" aria-label="Missing word" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="width:${Math.max(4, answer.split("|")[0].length + 2)}ch" value="${esc(t.value || "")}" ${a ? "disabled" : ""} class="${a ? (a.ok ? "is-ok" : "is-wrong") : ""}">${esc(after || "")}</p><p class="subtle">${esc(t.hint)}</p>
        ${a ? "" : `<div class="umlaut-bar">${["ä", "ö", "ü", "ß"].map(c => `<button type="button" data-insert="${c}">${c}</button>`).join("")}</div><button class="button primary big" type="submit">Check</button>`}</form>`;
    }
    if (t.type === "listen") body = `${TTS.supported ? `<button class="play" type="button" data-td-say="${esc(t.de)}" aria-label="Play the sentence">${icon("sound")}</button>` : `<p class="big-de" lang="de">${esc(t.de)}</p>`}<div class="options">${t.options.map((o, i) => `<button class="option ${a ? (o === t.en ? "correct" : a.pick === i ? "wrong" : "") : ""}" type="button" data-td-pick="${i}" ${a ? "disabled" : ""}><span>${esc(o)}</span></button>`).join("")}</div>`;
    if (t.type === "tiles") body = `<p class="big-cue small">${esc(t.en)}</p><div class="tile-row tile-answer" lang="de" style="min-height:${t.hold || 0}px"><span class="word-tile fixed">${esc(t.first)}</span>${t.picked.map((k, n) => `<button class="word-tile" type="button" data-td-back="${n}" ${a ? "disabled" : ""}>${esc(t.bank[k].x)}</button>`).join("")}</div>
      ${a ? "" : `<div class="tile-row" lang="de">${t.bank.map((b, k) => t.picked.includes(k) ? `<span class="word-tile gone" aria-hidden="true">${esc(b.x)}</span>` : `<button class="word-tile" type="button" data-td-tile="${k}">${esc(b.x)}</button>`).join("")}</div><button class="button primary big" type="button" data-td-tiles ${t.picked.length < t.bank.length ? "disabled" : ""}>Check</button>`}`;
    if (t.type === "article") body = `<p class="big-de" lang="de">${a ? `<span class="art-${t.art}">${t.art}</span> ` : ""}${esc(t.noun)}</p><p class="subtle">${esc(t.en)}</p><div class="artikel-buttons">${["der", "die", "das"].map(x => `<button type="button" class="art-btn art-${x} ${a ? (x === t.art ? "correct" : x === a.pick ? "wrong" : "dim") : ""}" data-td-art="${x}" ${a ? "disabled" : ""}>${x}</button>`).join("")}</div>`;
    if (t.type === "speak") body = `<p class="big-cue">${esc(t.en)}</p>${a ? "" : `${t.note ? `<p class="feedback bad" role="status">${esc(t.note)}</p>` : ""}${Speech.available ? `<button class="mic" type="button" data-td-mic>${icon("mic")}<span>${t.busy ? "Listening …" : "Speak"}</span></button>` : ""}<button class="button" type="button" data-td-said>I said it. Show the sentence</button>`}`;
    const model = { gap: () => P.gapParts(t.text).map((p, i) => i % 2 ? p.split("|")[0] : p).join(""), listen: () => t.de, tiles: () => t.de, speak: () => t.de }[t.type]?.();
    const verdict = a && !(t.type === "recall") ? `<div class="feedback ${a.ok ? "ok" : "bad"}" role="status"><b>${a.ok ? (a.note ? esc(a.note) : "Right.") : t.type === "speak" ? "Not everything came through." : "Not quite."}</b>${a.words ? `<p class="heard" lang="de">${a.words.map(w => `<span class="${w.ok ? "hit" : "miss"}">${esc(w.w)}</span>`).join(" ")}</p>` : model ? `<p lang="de">${esc(model)} ${sound(model)}</p>` : ""}${!a.ok && !t.repeat ? `<p>You’ll see this one again at the end.</p>` : ""}</div>` : "";
    el.innerHTML = `
      <section class="session"><div class="session-top"><a class="icon-btn" href="#/start" aria-label="Leave the session">${icon("close")}</a>
        <ol class="track" aria-label="Task ${s.at + 1} of ${s.items.length}">${s.items.map((x, i) => `<li class="${x.done ? (x.done.ok ? "ok" : "miss") : i === s.at ? "now" : ""}"></li>`).join("")}</ol></div>
        <div class="task"><h1>${head}</h1>${body}${verdict}${a ? `<button class="button primary big" type="button" data-td-next>${s.at === s.items.length - 1 ? "Finish" : "Next"}</button>` : ""}</div></section>`;
    if (t.type === "tiles" && !t.hold) t.hold = UI.reserve(el.querySelector(".tile-answer"), el.querySelector(".tile-row:not(.tile-answer)"));
    if (a) el.querySelector("[data-td-next]").focus({ preventScroll: true }); else el.querySelector("#tdInput")?.focus({ preventScroll: true });
  }
  function settle(ok, extra = {}) {
    const t = cur(); if (t.done) return;
    t.done = { ok, ...extra };
    hit(1);
    if (ok && !t.repeat) s.right += 1;
    if (!ok && !t.repeat) { const again = { ...t, done: null, repeat: true, shown: false, value: "", picked: [], note: "" }; if (t.bank) again.bank = shuffle(t.bank); s.items.push(again); s.missed.push(t); }
    show();
  }
  function end() {
    hit(0, { session: true });
    const next = P.nextLesson(), label = t => t.type === "recall" ? [t.card.de, t.card.en] : t.type === "article" ? [`${t.art} ${t.noun}`, t.en] : t.type === "gap" ? [P.gapParts(t.text).map((p, i) => i % 2 ? p.split("|")[0] : p).join(""), t.hint] : [t.de, t.en];
    byId("view-session").innerHTML = `<section class="session"><div class="task end"><h1>Done for today.</h1><p>${s.right} of ${s.total} right the first time.${s.missed.length ? "" : " Nothing missed."}</p>${s.missed.length ? "<h2>Worth another look</h2>" : ""}
      ${s.missed.length ? `<ul class="look">${s.missed.map(label).map(([de, en]) => `<li><b lang="de">${esc(de)}</b><span>${esc(en)}</span></li>`).join("")}</ul>` : ""}
      <div class="action-row"><a class="button primary" href="#/stunden/${next + 1}">Go to lesson ${next + 1}</a><button class="button" type="button" data-td-more>Another session</button><a class="button" href="#/start">Back to start</a></div></div></section>`;
    s = null;
  }
  document.addEventListener("click", event => {
    const b = event.target.closest?.("#view-session button"); if (!b) return;
    const d = b.dataset;
    if ("tdMore" in d) { session(); return; }
    if (d.tdSay) { say(d.tdSay); return; }
    if (!s) return;
    const t = cur();
    if ("tdNext" in d) { TTS.stop(); s.at += 1; show(); if (s && cur()?.type === "listen") say(cur().de); return; }
    if (!t || t.done) return;
    if ("tdShow" in d) { t.shown = true; show(); say(t.card.de); }
    if (d.tdSelf) { P.rate(t.card.id, d.tdSelf === "1" ? 3 : 1); settle(d.tdSelf === "1"); }
    if (d.tdPick) settle(t.options[d.tdPick] === t.en, { pick: Number(d.tdPick) });
    if (d.tdTile) { t.picked.push(Number(d.tdTile)); show(); }
    if (d.tdBack) { t.picked.splice(Number(d.tdBack), 1); show(); }
    if ("tdTiles" in d) settle(t.picked.map(k => t.bank[k].x).join(" ") === t.rest.join(" "));
    if (d.tdArt) { say(`${t.art} ${t.noun}`); settle(d.tdArt === t.art, { pick: d.tdArt }); }
    if ("tdSaid" in d) { Speech.stop(); say(t.de); settle(true, { note: "Compare it with yours." }); }
    if ("tdMic" in d) {
      if (t.busy) { Speech.stop(); t.busy = false; show(); return; }
      t.busy = true; t.note = ""; show();
      Speech.listen({ onResult: alts => { if (!s || cur() !== t) return; t.busy = false; const r = Speech.best(t.de, alts); settle(r.score >= 70, { words: r.words, note: "Understood." }); }, onError: m => { if (!s || cur() !== t) return; t.busy = false; t.note = m; show(); } });
    }
  });
  document.addEventListener("submit", event => {
    if (!event.target.matches?.("[data-td-form]")) return;
    event.preventDefault();
    const t = cur(), input = byId("tdInput"), verdict = P.judge(input.value, P.gapParts(t.text)[1].split("|"));
    if (verdict === "empty") { input.focus(); return; }
    t.value = input.value;
    settle(verdict !== "wrong", { note: P.judgeNote[verdict] });
  });

  P.register("start", { title: "Start", el: "view-start", render: start });
  P.register("stunden", { title: "Lessons", el: "view-map", render: map });
  P.register("heute", { title: "Daily session", el: "view-session", render: session });
})();
