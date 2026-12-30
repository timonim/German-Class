/* Wortbahn — start page (#/start), route map (#/stunden) and the daily session (#/heute). */
(() => {
  const { esc, icon, shuffle, hit, skin, unitOf, wall, sign, train, week, today, studyDays, daysToExam } = window.UI;
  const P = window.Practice, D = window.PRACTICE_DATA;
  const byId = id => document.getElementById(id);
  const articles = window.LANG?.articles ?? ["der", "die", "das"];
  const A1 = course.filter(l => l.level.startsWith("A1")).length;
  const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  /* ================================================================ Start page */
  const placement = prompt => `<p class="subtle placement-link">${prompt} <button type="button" class="link" data-placement>Find your stop</button></p>`;
  const complete = n => state.complete.includes(n);
  const completed = a2 => course.filter((_, i) => (i >= A1) === a2 && complete(i)).length;
  function readiness(a2) {
    const words = P.wordCards(), learned = words.filter(c => { const s = P.srs.cards[c.id]; return s && !s.learning; }).length;
    const avg = (list, scores) => list.reduce((a, x) => a + (scores[x.id] || 0), 0) / list.length;
    const grammar = (avg(D.gaps, P.progress.gaps) + avg(D.tables, P.progress.tables)) / 2;
    const length = a2 ? course.length - A1 : A1;
    const lessons = completed(a2);
    const mock = Math.max(window.A1Exam?.best() || 0, ...P.progress.mock.filter(m => m.format === "skills").map(m => m.pct), 0);
    const practice = window.A2Exam?.score?.();
    const rows = [
      { label: "Lessons", value: `${lessons} of ${length}`, p: lessons / length * 100, href: "#/stunden" },
      { label: "Words", value: `${learned} of ${words.length}`, p: learned / words.length * 100, href: "#/karten" },
      { label: "Grammar", value: `${Math.round(grammar)}%`, p: grammar, href: "#/ueben" },
      a2 ? { label: "A2 practice", value: practice ? `${practice.points} of ${practice.max}` : "Not taken", p: practice ? practice.points / practice.max * 100 : 0, href: "#/test/a2" }
         : { label: "Mock exam", value: mock ? `${mock} of 100` : "Not taken", p: mock, href: "#/test/pruefung", pass: 60 }
    ];
    const total = Math.round(rows.reduce((a, r) => a + r.p, 0) / rows.length);
    const other = a2 ? "A1" : "A2";
    return `<div class="ready-head"><h2 id="readyTitle" aria-live="polite">Ready for ${a2 ? "A2" : "A1"}: ${total}%</h2>
        <button class="button small" type="button" data-ready="${other}" aria-label="Show ${other} readiness">Show ${other}</button></div>
      <ul class="ready">${rows.map(x => `<li><a href="${x.href}"><span>${x.label}</span><b>${x.value}</b><span class="meter ${x.pass ? "has-pass" : ""}"><span style="width:${x.p}%"></span></span></a></li>`).join("")}</ul>
      <div class="hold">${[false, true].map(level => `<p class="subtle${level === a2 ? "" : " ghost"}" ${level === a2 ? "" : 'aria-hidden="true" inert'}>${examLine((level ? course.length - A1 : A1) - completed(level), level ? "A2" : "A1")}</p>`).join("")}</div>`;
  }
  function examLine(left, level) {
    const days = daysToExam();
    if (days === null) return `<button class="link" type="button" data-open-settings>Set your exam date</button> to get a weekly target.`;
    if (days < 0) return `Your exam date has passed. <button class="link" type="button" data-open-settings>Set a new one</button>`;
    if (days === 0) return `<b>Your exam is today. <span lang="de">Viel Erfolg!</span></b>`;
    const weeks = Math.max(1, days / 7), rate = Math.ceil(left / weeks);
    return `<b class="days">${count(days, "day", "days")}</b> until your exam. ${left ? `${count(rate, "lesson", "lessons")} a week gets you through all ${level} lessons in time.` : `All ${level} lessons are done. ${level === "A2" ? "Try the A2 practice set." : "Take one mock exam a week."}`}`;
  }
  let laid = false;
  /* The stop before lesson 1. Today offers it until the first lesson is finished. */
  const readFirst = () => !state.complete.length && !window.Reading.finished();
  const readRow = () => { const n = window.Reading.count(), all = window.Reading.finished(); return `<li><a href="#/lesen"><span class="line-no letters-no" lang="de" aria-hidden="true">ß</span><span><b>${all || n ? "Learn to read German" : "New to German? Learn to read it first"}</b><small>What the letters sound like, in seven short parts</small></span>${all ? `<span class="row-end good">${icon("check")}<span class="sr-only">finished</span></span>` : n ? `<span class="row-end">${n} of ${window.Reading.total}</span>` : ""}${icon("next", "go-ic")}</a></li>`; };
  function backupReminder() {
    if (window.Account?.signedIn) return "";
    const days = studyDays(), { lastBackup = 0, backupSnoozed = 0 } = UI.settings;
    if (days < 7 || Date.now() - Math.max(lastBackup, backupSnoozed) < 14 * 864e5) return "";
    return `<aside class="backup-reminder">${days} study days saved only in this browser.
      <span>${window.Account ? '<a class="link" href="#/konto">Create a free account</a> · ' : ""}<button class="link" type="button" data-export>Download a backup</button> · <button class="link" type="button" data-later>Later</button></span></aside>`;
  }
  function start() {
    const next = P.nextLesson(), lesson = course[next], unit = unitOf(next), due = P.dueCards().length, t = today();
    const story = [...STORIES].reverse().find(s => s.after <= next + 1 && !window.Stories.done(s.id)) || STORIES.find(s => !window.Stories.done(s.id)) || STORIES[0];
    const allDone = state.complete.length >= course.length;
    const first = next === 1 && state.complete.length === 1;
    const reading = readFirst();
    const nextTitle = first ? "Lesson 2 · Ask someone to repeat a sentence" : reading ? "Learn the sounds before your first lesson" : `Next stop: <span lang="de">${esc(lesson.title)}</span>`;
    byId("view-start").innerHTML = `
      <section class="station home-station ${laid ? "" : "arriving"}" style="${skin(unit)}">
        <canvas class="wall" aria-hidden="true"></canvas>
        <div class="station-in">${sign({ unit, to: allDone ? "End of the line" : `<span lang="de">${esc(course[unit * 4 + 3].title)}</span>`, lang: "de", title: UI.settings.name ? `Hallo, ${esc(UI.settings.name)}!` : "Hallo!", sub: allDone ? "You’ve reached the end of the line. Pick any lesson to review." : nextTitle })}
          <a class="exit" href="${reading ? "#/lesen" : `#/stunden/${next + 1}`}">${reading ? "Read German aloud" : `${allDone ? "Review" : "Open"} lesson ${next + 1}`}${icon("exit")}</a></div>
        <div class="train-run">${train({ unit, dest: lesson.title })}</div>
      </section>
      <div class="home">
        ${backupReminder()}
        ${first ? `<section class="first-recall"><h2>${t.n ? "For tomorrow" : "From memory"}</h2>
          <p>Say hello, give your name and ask for theirs. Can you do it without looking?</p>
          <details><summary>Check your greeting</summary><p><b class="de" lang="de">Hallo, ich heiße … Wie heißt du?</b> ${P.speakBtn("Hallo, ich heiße Noa. Wie heißt du?")}</p></details></section>` : ""}
        ${UI.settings.name === null ? `<form class="hello" id="nameForm"><label for="yourName"><b>What’s your first name?</b><small>For the greeting on this page.${window.Account?.signedIn ? "" : " It stays in this browser."}</small></label><div><input type="text" id="yourName" maxlength="24" autocomplete="given-name" autocapitalize="words" spellcheck="false" required><button class="button" type="submit">Save</button><button class="button" type="button" data-no-name>Skip</button></div></form>` : ""}
        <div>
        <section class="board" aria-labelledby="boardTitle">
          <header><h2 id="boardTitle">Today</h2><span>${t.n ? `${count(t.n, "answer", "answers")}, ${Math.max(1, Math.round(t.s / 60))} min` : "Ready when you are"}</span></header>
          <a class="board-main" href="#/heute"><span class="to"><b>${t.session ? "Another daily session" : "Daily session"}</b><small>A mix from your lessons</small></span><span class="gate">${t.session ? "Done" : "Start"}</span><span class="min">10 min</span></a>
          <a href="#/karten"><span class="to"><b>Flashcards</b><small>${due ? `${count(due, "card is", "cards are")} due` : "Learn new words"}</small></span><span class="gate">${due || icon("cards")}</span><span class="min">5 min</span></a>
          <a href="#/sprechen/rolle/${next + 1}"><span class="to"><b>Role-play</b><small>${esc(lesson.dialogueTitle)}</small></span><span class="gate">${icon("mic")}</span><span class="min">5 min</span></a>
          <a href="#/alltag"><span class="to"><b>Everyday German</b><small>The clock, signs, the café, the doctor</small></span><span class="gate">${icon("clock")}</span><span class="min">3 min</span></a>
          <a href="#/geschichten/${story.id}"><span class="to"><b>Story: <span lang="de">${esc(story.title)}</span></b><small>${esc(story.teaser)}</small></span><span class="gate">${icon("book")}</span><span class="min">4 min</span></a>
        </section>
        ${state.complete.length < 6 ? placement("Already know some German?") : ""}
        </div>
        <div class="home-side">
          <section aria-labelledby="weekTitle"><h2 id="weekTitle">This week</h2>
            <ol class="week">${week().map(d => `<li class="${d.done ? "done" : ""} ${d.today ? "today" : ""} ${d.future ? "future" : ""}"><span aria-hidden="true">${d.label}</span><span class="sr-only">${d.name}: ${d.done ? "studied" : d.future ? "still to come" : "no study"}</span></li>`).join("")}</ol>
            <p class="subtle">${studyDays() ? `${count(studyDays(), "study day", "study days")} in total. Short and often beats long and rare.` : "Your first study day appears here once you’ve answered something."}</p></section>
          <section aria-labelledby="readyTitle" id="readiness">${readiness(completed(false) === A1)}</section>
        </div>
      </div>
      <section class="line-strip" aria-labelledby="lineTitle"><div class="strip-head"><h2 id="lineTitle">Your route from A1 to A2</h2><a href="#/stunden">See all stops</a></div>
        <ol>${P.UNITS.map(({ u, from, to, level }) => { const n = state.complete.filter(i => i >= from && i <= to).length; return `<li style="${skin(u)}" class="${u === unit ? "here" : ""}"><a href="#/stunden/${(state.complete.includes(from) ? [from, from + 1, from + 2, from + 3].find(i => !state.complete.includes(i)) ?? from : from) + 1}"><span class="dots" aria-hidden="true">${[0, 1, 2, 3].map(k => `<i class="${state.complete.includes(from + k) ? "on" : ""}"></i>`).join("")}</span><b>${UI.lineName(u)}</b><small>${level.replace(" · Prüfung", " exam")}</small><span class="sr-only">${n} of 4 lessons done</span></a></li>`; }).join("")}</ol></section>`;
    wall(byId("view-start").querySelector(".wall"), { unit, stop: next, mosaic: next + 1 });
    byId("view-start").querySelector("[data-later]")?.addEventListener("click", event => {
      UI.setSetting("backupSnoozed", Date.now());
      event.currentTarget.closest(".backup-reminder").remove();
    });
    laid = true;
    const home = byId("view-start").querySelector(".home-station");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !home.classList.contains("arriving")) home.classList.add("doors-open");
    else home.querySelector(".train").addEventListener("animationend", () => home.classList.add("doors-open"));
    const card = byId("readiness");
    card.addEventListener("click", event => {
      const toggle = event.target.closest("[data-ready]");
      if (!toggle) return;
      card.innerHTML = readiness(toggle.dataset.ready === "A2");
      card.querySelector("[data-ready]").focus({ preventScroll: true });
    });
    const form = byId("nameForm");
    if (!form) return;
    const answer = name => { UI.setSetting("name", name); start(); const h = byId("view-start").querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); };
    form.addEventListener("submit", event => { event.preventDefault(); answer(byId("yourName").value.trim()); });
    form.querySelector("[data-no-name]").addEventListener("click", () => answer(""));
  }

  /* ================================================================ Route map: 48 lessons, nine U-Bahn and three S-Bahn lines */
  function map() {
    const next = P.nextLesson(), done = state.complete.length;
    const at = unitOf(next);
    const first = !done && !Reading.count() && !Object.keys(UI.read("sprechen-lesson-steps-v1", {})).length;
    const all = done === course.length;
    byId("view-map").innerHTML = `
      <header class="view-head"><h1>Lessons</h1><p class="lead">${done ? `${done} of ${course.length} lessons finished` : "Twelve lines from A1 to A2. Four stops on each line."}</p></header>
      <section class="feature-stop" style="${skin(at)}">
        <img src="assets/scenes/mosaic/${first ? 25 : next + 1}.webp" width="920" height="673" alt="">
        <div>${first ? `<h2>Where should I start?</h2><p>Try eight questions to find a lesson that fits. You decide whether to mark earlier lessons complete.</p>
          <button class="button primary big" type="button" data-placement>Find your stop ${icon("exit")}</button>`
          : `<p class="stop-label"><span class="line-no">${UI.lineName(at)}</span> Lesson ${next + 1}</p><h2>${esc(course[next].topic)}</h2>
          <p lang="de">${esc(course[next].title)}</p><a class="button primary big" href="#/stunden/${next + 1}">${all ? "Review" : "Open"} lesson ${next + 1} ${icon("exit")}</a>`}
        </div>
      </section>
      ${!first && done < 6 ? placement("Already know some German?") : ""}
      ${readFirst() ? `<ul class="rows read-first-row">${readRow()}</ul>` : ""}
      <h2 class="rows-title">All 48 lessons</h2>
      <div class="routes">${P.UNITS.map(({ u, from, level }) => { const n = [0, 1, 2, 3].filter(k => state.complete.includes(from + k)).length, score = P.unitScore(u); return `
        <details class="route" style="${skin(u)}" ${u === at ? "open" : ""}><summary><span class="line-no">${UI.lineName(u)}</span><span class="route-name"><b>${esc(window.LANG?.unitNames?.[u] ?? `Lessons ${from + 1}–${from + 4}`)}</b><small>${level.replace(" · Prüfung", ", exam prep")}, lessons ${from + 1}–${from + 4}</small></span>${n === 4 ? `<span class="row-end good">${icon("check")}<span class="sr-only">finished</span></span>` : n ? `<span class="row-end">${n} of 4</span>` : ""}</summary>
          <ol>${[0, 1, 2, 3].map(k => { const i = from + k, l = course[i], ok = state.complete.includes(i); return `<li class="${ok ? "done" : ""} ${i === next ? "next" : ""}"><a href="#/stunden/${i + 1}"${i === next ? ' aria-current="step"' : ""}><span class="stop" aria-hidden="true">${ok ? icon("check") : ""}</span><span><b lang="de">${esc(l.title)}</b><small>${i + 1}. ${esc(l.topic)}${ok ? '<span class="sr-only">, finished</span>' : ""}</small></span>${i === next ? `<span class="you">${all ? "Finished" : "Next"}</span>` : ""}</a></li>`; }).join("")}</ol>
          <a class="unit-end" href="#/test" data-unit-quiz="${u}">Quiz for these four lessons${score ? `: ${score}%` : ""}</a></details>`; }).join("")}</div>`;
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
  // Store only course identifiers and weights. Never save the learner's typed answers.
  const MISTAKES = "sprechen-mistakes-v1";
  function taskId(t) {
    if (t.type === "recall") return t.card.id;
    if (t.type === "gap") return "gap:" + t.text;
    if (t.type === "article") return "article:" + t.art + " " + t.noun;
    if (t.type === "trap") return t.id;
  }
  const ranked = scores => Object.entries(scores).filter(([, n]) => Number.isInteger(n) && n > 0).sort((a, b) => b[1] - a[1]);
  function record(id, change) {
    if (!id) return;
    const scores = UI.read(MISTAKES, {});
    if (change < 0 && !scores[id]) return;
    const weight = (scores[id] || 0) + change;
    delete scores[id];
    UI.write(MISTAKES, Object.fromEntries(ranked({ [id]: weight, ...scores }).slice(0, 30)));
  }
  window.Mistakes = { missTrap: (lesson, k) => record(`trap:${lesson}:${k}`, 1) };
  function reviews() {
    const ids = ranked(UI.read(MISTAKES, {}));
    if (!ids.length) return [];
    const gaps = [...lessonGaps.flat(), ...D.gaps.flatMap(topic => topic.items)], nouns = P.nounPool();
    const found = [];
    for (const [id] of ids) {
      const [kind, i, k] = id.split(":");
      if (kind === "trap") {
        const trap = LESSON_EXTRA[i]?.traps?.[k];
        if (trap) {
          const [right, wrong, why, second, cue] = trap;
          found.push({ type: "trap", id, right, why, cue, options: shuffle([right, wrong, second]) });
        }
      } else if (kind === "gap") {
        const item = gaps.find(([text]) => "gap:" + text === id);
        if (item) found.push({ type: "gap", text: item[0], hint: item[1] });
      } else if (kind === "article") {
        const item = nouns.find(([a, n]) => `article:${a} ${n}` === id);
        if (item) found.push({ type: "article", art: item[0], noun: item[1], en: item[2] });
      } else {
        const card = P.cardById(id);
        if (card) found.push({ type: "recall", card });
      }
      if (found.length === 3) break;
    }
    return found.map(t => ({ ...t, review: true }));
  }
  // One extra tile: the form learners mix up with a word in the sentence.
  const MIXED_UP = { mich: "mir", mir: "mich", dich: "dir", dir: "dich", den: "dem", dem: "den", einen: "ein", eine: "einen", ein: "einen", einem: "einen", bin: "ist", ist: "bin", sind: "ist", habe: "hat", hat: "habe", hast: "habe", kann: "kannst", kannst: "kann", muss: "musst", möchte: "möchten", am: "im", im: "am", um: "am", nach: "zu", zur: "zum", zum: "zur", ins: "im", meine: "mein", deine: "dein", keine: "kein", uns: "sich" };
  function build() {
    const reach = P.nextLesson(), from = Math.max(0, reach - 7), near = course.slice(from, reach + 1);
    const phrases = P.uniqBy(near.flatMap(l => l.phrases), x => x[0]), take = (list, n) => shuffle(list).slice(0, n);
    const due = P.dueCards().filter(c => /^[wp]:/.test(c.id)).slice(0, 4);
    const fresh = [...take(P.phraseCards([course[reach]]), 5), ...take(P.lessonWords(reach), 4), ...take(P.wordCards(), 8)].filter(c => !P.srs.cards[c.id]);
    const recall = P.uniqBy([...due, ...fresh], c => c.id).slice(0, 4).map(card => ({ type: "recall", card }));
    const topics = [...D.gaps].sort((a, b) => (P.progress.gaps[a.id] || 0) - (P.progress.gaps[b.id] || 0));
    const lessonGap = take(lessonGaps.slice(from, reach + 1).flat(), 2), grammar = reach >= 5 ? take(topics[0].items, 1) : [];
    const gap = [...grammar, ...lessonGap].slice(0, 2).map(([text, hint]) => ({ type: "gap", text, hint, grammar: grammar.some(g => g[0] === text) }));
    const listen = take(phrases, 2).map(([de, en]) => ({ type: "listen", de, en, options: shuffle([en, ...UI.similar(phrases.map(p => p[1]), en, 2)]) }));
    const tiles = take(near.flatMap(l => l.dialogue).filter(([, de]) => { const n = words(de).length; return n >= 4 && n <= 8 && !/[.!?…] ./.test(de); }), 2)
      .map(([, de, en]) => { const w = words(de).map(x => x.replace(/[.,!?;:]/g, "")); const odd = shuffle(w.slice(1).map(x => MIXED_UP[x]).filter(x => x && !w.includes(x)))[0]; return { type: "tiles", de, en, first: w[0], rest: w.slice(1), odd, bank: shuffle([...w.slice(1), ...(odd ? [odd] : [])].map((x, i) => ({ x, i }))), picked: [] }; });
    const nouns = take(P.nounPool(), 1).map(([art, noun, en]) => ({ type: "article", art, noun, en }));
    const speak = take(phrases.filter(p => words(p[0]).length >= 3 && words(p[0]).length <= 9), 1).map(([de, en]) => ({ type: "speak", de: de.split(" / ")[0], en }));
    // Replace tasks of the same kind first. Keep listening, tiles and speaking in the mix.
    const review = reviews(), pool = [...nouns, ...gap, ...recall];
    for (const task of review) {
      let index = pool.findIndex(t => taskId(t) === taskId(task));
      if (index < 0) index = pool.findLastIndex(t => t.type === task.type || (task.type === "trap" && t.type === "gap"));
      if (index < 0) index = pool.length - 1;
      if (index >= 0) pool.splice(index, 1);
    }
    return [...review, ...shuffle([...pool, ...listen, ...tiles]), ...speak];
  }
  function session() { s = { items: build(), at: 0, right: 0, missed: [], total: 0 }; s.total = s.items.length; show(); }
  const cur = () => s.items[s.at];
  const say = text => TTS.supported && TTS.speak([["F", text]], { rate: .85 });
  function shortcut(event) {
    if (!s) return;
    const t = cur(), el = byId("view-session");
    let button;
    if (event.key.toLowerCase() === "r") {
      // Only replay available audio, keeping hidden solutions hidden.
      const text = el.querySelector("[data-td-say]")?.dataset.tdSay ||
        (t.done && (t.type === "article" ? `${t.art} ${t.noun}` : t.de));
      if (text) say(text);
      return;
    }
    if (!t.done && /^[1-4]$/.test(event.key)) {
      button = el.querySelectorAll("[data-td-pick], [data-td-art]")[Number(event.key) - 1];
    } else if (t.done && event.key === "Enter") button = el.querySelector("[data-td-next]");
    if (button) { event.preventDefault(); button.click(); }
  }
  function show() {
    const el = byId("view-session"), t = cur();
    if (!t) return end();
    const a = t.done, sound = text => TTS.supported ? `<button class="icon-btn" type="button" data-td-say="${esc(text)}" aria-label="Listen: ${esc(text)}">${icon("sound")}</button>` : "";
    const head = { trap: "Which one is right?", recall: "Say it in German", gap: "Fill the gap", listen: "What do you hear?", tiles: "Build the sentence", article: "Der, die or das?", speak: "Say it out loud" }[t.type];
    let body = "";
    if (t.type === "recall") body = `<p class="big-cue">${esc(t.card.en)}</p>${t.shown ? `<p class="big-de" lang="de">${esc(t.card.de)} ${sound(t.card.de)}</p>${a ? "" : `<div class="pair"><button class="button" type="button" data-td-self="0">I didn’t know</button><button class="button primary" type="button" data-td-self="1">I knew it</button></div>`}` : `<button class="button primary big" type="button" data-td-show>Show the answer</button>`}`;
    if (t.type === "gap") {
      const [before, answer, ...tail] = P.gapParts(t.text);
      const after = tail.map((part, i) => i % 2 ? part.split("|")[0] : part).join("");
      body = `<form data-td-form><p class="big-de gapline" lang="de">${esc(before)}<input type="text" id="tdInput" aria-label="Missing word" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="width:${Math.max(4, answer.split("|")[0].length + 2)}ch" value="${esc(t.value || "")}" ${a ? "disabled" : ""} class="${a ? (a.ok ? "is-ok" : "is-wrong") : ""}">${esc(after || "")}</p><p class="subtle">${esc(t.hint)}</p>
        ${a ? "" : `<div class="umlaut-bar">${["ä", "ö", "ü", "ß"].map(c => `<button type="button" data-insert="${c}">${c}</button>`).join("")}</div><button class="button primary big" type="submit">Check</button>`}</form>`;
    }
    if (t.type === "listen" || t.type === "trap") {
      const cue = t.type === "trap" ? (t.cue ? `<p class="big-cue small">${esc(t.cue)}</p>` : "") : TTS.supported ? `<button class="play" type="button" data-td-say="${esc(t.de)}" aria-label="Play the sentence">${icon("sound")}</button>` : `<p class="big-de" lang="de">${esc(t.de)}</p>`;
      body = `${cue}<div class="options" lang="${t.type === "trap" ? "de" : "en"}">${t.options.map((o, i) => `<button class="option ${a ? (o === (t.right ?? t.en) ? "correct" : a.pick === i ? "wrong" : "") : ""}" type="button" data-td-pick="${i}" ${a ? "disabled" : ""}><span>${esc(o)}</span></button>`).join("")}</div>`;
    }
    if (t.type === "tiles") body = `<p class="big-cue small">${esc(t.en)}</p>${t.odd ? `<p class="subtle">One word is left over.</p>` : ""}<div class="tile-row tile-answer" lang="de" style="min-height:${t.hold || 0}px"><span class="word-tile fixed">${esc(t.first)}</span>${t.picked.map((k, n) => `<button class="word-tile" type="button" data-td-back="${n}" ${a ? "disabled" : ""}>${esc(t.bank[k].x)}</button>`).join("")}</div>
      ${a ? "" : `<div class="tile-row" lang="de">${t.bank.map((b, k) => t.picked.includes(k) ? `<span class="word-tile gone" aria-hidden="true">${esc(b.x)}</span>` : `<button class="word-tile" type="button" data-td-tile="${k}">${esc(b.x)}</button>`).join("")}</div><button class="button primary big" type="button" data-td-tiles ${t.picked.length < 2 ? "disabled" : ""}>Check</button>`}`;
    if (t.type === "article") body = `<p class="big-de" lang="de"><span class="${a ? "art-" + t.art : "article-blank"}">${a ? t.art : "…"}</span> ${esc(t.noun)}</p><p class="subtle">${esc(t.en)}</p><div class="artikel-buttons">${articles.map(x => `<button type="button" class="art-btn art-${x} ${a ? (x === t.art ? "correct" : x === a.pick ? "wrong" : "dim") : ""}" data-td-art="${x}" ${a ? "disabled" : ""}>${x}</button>`).join("")}</div>`;
    if (t.type === "speak") body = `<p class="big-cue">${esc(t.en)}</p>${a ? "" : `${t.note ? `<p class="feedback bad" role="status">${esc(t.note)}</p>` : ""}${Speech.available ? `<button class="mic" type="button" data-td-mic>${icon("mic")}<span>${t.busy ? "Listening · Finish" : "Speak"}</span></button>` : ""}<button class="button" type="button" data-td-said>I said it. Show the sentence</button>`}`;
    const model = { trap: () => t.right, gap: () => P.gapParts(t.text).map((p, i) => i % 2 ? p.split("|")[0] : p).join(""), listen: () => t.de, tiles: () => t.de, speak: () => t.de }[t.type]?.();
    const verdict = a && !(t.type === "recall") ? `<div class="feedback ${a.ok ? "ok" : "bad"}" role="status"><b>${a.ok ? (a.note ? esc(a.note) : "Right.") : t.type === "speak" ? "Not everything came through." : "Not quite."}</b>${t.why ? `<p>${esc(t.why)}</p>` : ""}${a.words ? `<p class="heard" lang="de">${a.words.map(w => `<span class="${w.ok ? "hit" : "miss"}">${esc(w.w)}</span>`).join(" ")}</p>` : model ? `<p lang="de">${esc(model)} ${sound(model)}</p>` : ""}${!a.ok && !t.repeat ? `<p>You’ll see this one again at the end.</p>` : ""}</div>` : "";
    el.innerHTML = `
      <section class="session"><div class="session-top"><a class="icon-btn" href="#/start" aria-label="Leave the session">${icon("close")}</a>
        <ol class="track" aria-label="Task ${s.at + 1} of ${s.items.length}">${s.items.map((x, i) => `<li class="${x.done ? (x.done.ok ? "ok" : "miss") : i === s.at ? "now" : ""}"></li>`).join("")}</ol></div>
        <div class="task"><h1>${t.review ? "Review · " : ""}${head}</h1>${body}${verdict}${a ? `<button class="button primary big" type="button" data-td-next>${s.at === s.items.length - 1 ? "Finish" : "Next"}</button>` : ""}</div></section>`;
    if (t.type === "tiles" && !t.hold) t.hold = UI.reserve(el.querySelector(".tile-answer"), el.querySelector(".tile-row:not(.tile-answer)"));
    if (a) el.querySelector("[data-td-next]").focus({ preventScroll: true }); else el.querySelector("#tdInput")?.focus({ preventScroll: true });
  }
  function settle(ok, extra = {}) {
    const t = cur(); if (t.done) return;
    t.done = { ok, ...extra };
    // A first miss survives a successful immediate retry. Later recall works it off.
    record(taskId(t), ok ? -1 : t.repeat ? 1 : 2);
    hit(1);
    if (ok && !t.repeat) s.right += 1;
    if (!ok && !t.repeat) { const again = { ...t, done: null, repeat: true, shown: false, value: "", picked: [], note: "" }; if (t.type === "trap") again.options = shuffle(t.options); if (t.bank) again.bank = shuffle(t.bank); s.items.push(again); s.missed.push(t); }
    show();
  }
  function end() {
    hit(0, { session: true });
    const next = P.nextLesson(), label = t => t.type === "trap" ? [t.right, t.why] : t.type === "recall" ? [t.card.de, t.card.en] : t.type === "article" ? [`${t.art} ${t.noun}`, t.en] : t.type === "gap" ? [P.gapParts(t.text).map((p, i) => i % 2 ? p.split("|")[0] : p).join(""), t.hint] : [t.de, t.en];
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
    if (d.tdPick) settle(t.options[d.tdPick] === (t.right ?? t.en), { pick: Number(d.tdPick) });
    if (d.tdTile) { t.picked.push(Number(d.tdTile)); show(); }
    if (d.tdBack) { t.picked.splice(Number(d.tdBack), 1); show(); }
    if ("tdTiles" in d) settle(t.picked.map(k => t.bank[k].x).join(" ") === t.rest.join(" "));
    if (d.tdArt) { say(`${t.art} ${t.noun}`); settle(d.tdArt === t.art, { pick: d.tdArt }); }
    if ("tdSaid" in d) { Speech.stop(); say(t.de); settle(true, { note: "Compare it with yours." }); }
    if ("tdMic" in d) {
      if (t.busy) { Speech.submit(); return; }
      t.busy = true; t.note = ""; show();
      Speech.listen({ onResult: alts => { if (!s || cur() !== t) return; t.busy = false; const r = Speech.best(t.de, alts); settle(r.score >= 70, { words: r.words, note: "Compare the highlighted words with your answer." }); }, onError: m => { if (!s || cur() !== t) return; t.busy = false; t.note = m; show(); } });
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
  P.register("heute", { title: "Daily session", el: "view-session", render: session, shortcut });
})();
