/* Wortbahn — practice features: dashboard, flashcards (spaced repetition), gap texts,
   fill-in tables, article trainer, quizzes / A1 mock exam and grammar chapters.
   Relies on shared globals: course, usefulWordGroups, speakGerman, canSpeak, state, chooseLesson. */
(() => {
  const D = window.PRACTICE_DATA;
  const byId = id => document.getElementById(id);
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sample = (list, n) => shuffle(list).slice(0, n);
  const uniqBy = (list, key) => [...new Map(list.map(item => [key(item), item])).values()];
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v && typeof v === "object" ? { ...fallback, ...v } : { ...fallback }; } catch { return { ...fallback }; } };
  const persist = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } };
  const speak = text => { if (typeof speakGerman === "function") speakGerman([text]); };
  const audioOK = typeof canSpeak !== "undefined" && canSpeak;
  const localDay = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const dayKey = () => new Date(localDay()).toISOString().slice(0, 10);
  const speakBtn = text => audioOK ? `<button class="icon-btn" type="button" data-say="${esc(text)}" aria-label="Listen: ${esc(text)}">${UI.icon("sound")}</button>` : "";
  const articleClass = text => (/^(der|die|das) /.exec(text) || [])[1] || "";

  const progress = load("sprechen-practice-v1", { quiz: {}, mock: [], gaps: {}, tables: {}, artikel: 0 });
  // Synced files and older backups are input. Only numbers belong in score labels.
  for (const section of ["quiz", "gaps", "tables"]) {
    progress[section] = Object.fromEntries(Object.entries(progress[section] || {}).filter(([, n]) => Number.isFinite(n)));
  }
  if (!Number.isFinite(progress.artikel)) progress.artikel = 0;
  if (!Array.isArray(progress.mock)) progress.mock = [];
  const saveProgress = () => persist("sprechen-practice-v1", progress);
  const A1_LESSONS = course.filter(lesson => lesson.level.startsWith("A1")).length;
  // Four A1 exam-bridge lessons were inserted after lesson 20: move saved lesson-gap and unit-quiz scores along.
  if (!progress.course36) {
    progress.gaps = Object.fromEntries(Object.entries(progress.gaps).map(([key, value]) => {
      const n = /^stunde-(\d+)$/.exec(key);
      return [n && Number(n[1]) >= 20 ? `stunde-${Number(n[1]) + 4}` : key, value];
    }));
    progress.quiz = Object.fromEntries(Object.entries(progress.quiz).map(([key, value]) => {
      const n = /^unit(\d+)(-applied)?$/.exec(key);
      return [n && Number(n[1]) >= 5 ? `unit${Number(n[1]) + 1}${n[2] || ""}` : key, value];
    }));
    progress.course36 = true;
    saveProgress();
  }

  /* ================================================================ Answer checking */
  const norm = s => String(s).trim().replace(/\s+/g, " ").replace(/[.!?]$/, "");
  const fold = s => norm(s).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
  function judge(value, alternatives) {
    const v = norm(value);
    if (!v) return "empty";
    if (alternatives.some(a => norm(a) === v)) return "ok";
    if (alternatives.some(a => norm(a).toLowerCase() === v.toLowerCase())) return "case";
    if (alternatives.some(a => fold(a) === fold(v))) return "umlaut";
    return "wrong";
  }
  const judgeNote = { case: "Watch your capital letters (German nouns are capitalised).", umlaut: "Almost! Write ä, ö, ü or ß." };

  /* ================================================================ Router */
  /* Views register themselves here: { title, el, render(sub, id) }. */
  const VIEWS = {};
  const register = (name, view) => { VIEWS[name] = view; };
  let currentView = "", currentKey = "";
  let firstRoute = true;
  function route() {
    const [rawName, sub, id] = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
    // The clock, numbers and signs moved out of the exam; old links still arrive.
    const moved = rawName === "test" && { uhrzeit: "uhr", zahlen: "zahlen" }[sub];
    if (moved) { location.replace(`#/alltag/${moved}`); return; }
    let name = VIEWS[rawName] ? rawName : "start";
    const requested = name === "stunden" && /^\d+$/.test(sub) ? Number(sub) - 1 : -1;
    const lesson = requested >= 0 && requested < course.length;
    const view = lesson ? { title: course[requested].title, el: "view-lessons" } : VIEWS[name];
    // Tabs and drills inside one view keep their scroll position; a new page starts at the top.
    const key = lesson ? `lesson${requested}` : name === "ueben" && !sub ? "practice-home" : ["ueben", "test", "karten"].includes(name) ? name : name === "alltag" && sub ? `alltag/${sub}` : [name, sub, id].join("/");
    const changed = key !== currentKey;
    currentView = lesson ? "lektion" : name; currentKey = key;
    document.body.dataset.view = currentView;
    document.querySelectorAll(".view").forEach(el => el.classList.toggle("is-active", el.id === view.el));
    document.querySelectorAll("[data-route]").forEach(link => {
      const active = link.dataset.route === name;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
    });
    document.querySelector(".more-btn")?.classList.toggle("active", Boolean(document.querySelector(`#moreMenu [data-route="${name}"]`)));
    if (audioOK && changed) TTS.stop();
    if (lesson) { if (changed) chooseLesson(requested); LessonSteps.go(id, changed); } else view.render(sub, id);
    document.title = `${typeof view.title === "function" ? view.title(sub) : view.title} — Wortbahn`;
    if (changed) {
      window.scrollTo({ top: 0, behavior: "instant" });
      if (firstRoute) firstRoute = false;
      else {
        const heading = byId(view.el).querySelector(lesson && byId(view.el).classList.contains("stepping") ? "#stepTop h1" : "h1");
        if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
      }
    }
  }
  const go = hash => { if (location.hash === hash) route(); else location.hash = hash; };

  /* The first lesson that isn't finished: where the reader is on the line. */

  /* ================================================================ Flashcards (SRS) */
  const MIN = 60e3, DAY = 864e5;
  const srs = load("sprechen-srs-v1", { cards: {}, day: "", newCount: 0, newPerDay: 15, dir: "de", deck: "mine" });
  // The course now starts with the words of the reader's own lessons. Whoever chose a deck themselves keeps it.
  if (srs.deck === "words" && !srs.chosen) srs.deck = "mine";
  // The course's second speaker was renamed; cards are stored under their text, so move what was learned to the new text.
  for (const id of Object.keys(srs.cards)) if (/^p:.*(Motia|M–O–T–I–A)/.test(id)) { srs.cards[id.replace("Motia H.", "Noa Levi.").replace("Motia", "Noa").replace("M–O–T–I–A", "N–O–A")] ??= srs.cards[id]; delete srs.cards[id]; }
  // Phrases that were corrected later keep what was learned as well.
  for (const [from, to] of [["p:Haben Sie etwas später?", "p:Haben Sie später noch etwas frei?"], ["p:In meiner Nähe gibt es einen Park.", "p:In der Nähe gibt es einen Park."], ["p:Achtung am Gleis drei!", "p:Achtung an Gleis drei!"], ["w:frei haben", "w:freihaben"]]) if (srs.cards[from]) { srs.cards[to] ??= srs.cards[from]; delete srs.cards[from]; }
  const saveSrs = () => persist("sprechen-srs-v1", srs);
  const resetDay = () => { if (srs.day !== dayKey()) { srs.day = dayKey(); srs.newCount = 0; saveSrs(); } };

  const allWordGroups = [...usefulWordGroups, ...(window.EXTRA_WORDS || [])];
  const wordCards = () => allWordGroups.flatMap(([, list]) => list.map(([de, en]) => ({ id: "w:" + de, de, en })));
  const phraseCards = lessons => uniqBy(lessons.flatMap(lesson => lesson.phrases.map(([de, en]) => ({ id: "p:" + de, de, en }))), c => c.id);
  const lessonWords = i => LESSON_EXTRA[i].words.split("|").map(p => { const [de, en] = p.split("="); return { id: "w:" + de, de, en }; });
  const tableById = id => D.tables.find(t => t.id === id);
  let decks = [];
  function buildDecks() {
    const nounCards = D.nouns.map(([a, n, en]) => ({ id: "w:" + a + " " + n, de: a + " " + n, en }));
    const perfekt = tableById("perfekt").rows.map(([inf, aux, part]) => ({ id: "v:pp:" + inf, de: `${aux} ${part}`, en: `${inf} → perfect tense (er/sie)`, deFront: inf, hint: "Perfect tense?" }));
    const verbForms = ["vokalwechsel", "modalverben", "sein-haben", "wissen-moegen"].flatMap(id => {
      const t = tableById(id);
      return t.head.slice(1).map((verb, col) => ({ id: "v:f:" + verb, de: `du ${t.rows[1][col + 1]} · er ${t.rows[2][col + 1]} · ihr ${t.rows[4][col + 1]}`, en: `${verb}: du / er / ihr`, deFront: verb, hint: "du · er · ihr forms?" }));
    });
    const reached = nextLesson(), mine = [reached, ...Array.from({ length: reached }, (_, i) => reached - 1 - i)];
    decks = [
      { key: "mine", group: "Your lessons", label: reached ? `Lessons 1 to ${reached + 1}` : "Lesson 1", cards: uniqBy(mine.flatMap(i => lessonWords(i)), c => c.id), more: "all words" },
      { key: "words", group: "Vocabulary", label: `All ${wordCards().length} A1 words`, cards: wordCards() },
      { key: "lw", group: "Vocabulary", label: "Words from the lessons", cards: uniqBy(course.flatMap((_, i) => lessonWords(i)), c => c.id) },
      { key: "nouns", group: "Vocabulary", label: "60 nouns with articles", cards: nounCards },
      ...allWordGroups.map(([title, list], i) => ({ key: "wg" + i, group: "Vocabulary by topic", label: title, cards: list.map(([de, en]) => ({ id: "w:" + de, de, en })) })),
      { key: "phr-a11", group: "Phrases", label: "A1.1 · Lessons 1–14", cards: phraseCards(course.slice(0, 14)) },
      { key: "phr-a12", group: "Phrases", label: "A1.2 · Lessons 15–20", cards: phraseCards(course.slice(14, 20)) },
      { key: "phr-a1p", group: "Phrases", label: "A1 exam bridge · Lessons 21–24", cards: phraseCards(course.slice(20, 24)) },
      { key: "phr-a2", group: "Phrases", label: "A2 · Lessons 25–48", cards: phraseCards(course.slice(24)) },
      { key: "pp", group: "Grammar", label: "Perfect tense: past participles", cards: perfekt },
      { key: "vf", group: "Grammar", label: "Verb forms: du · er · ihr", cards: verbForms },
      ...course.map((lesson, i) => ({ key: "l" + i, group: "Single lessons", label: `${i + 1}. ${lesson.title}`, cards: [...lessonWords(i), ...phraseCards([lesson])] }))
    ];
  }
  const currentDeck = () => decks.find(d => d.key === srs.deck) || decks[0];

  function schedule(s, rating, now = Date.now()) {
    const n = { ease: 2.5, ivl: 0, step: 0, reps: 0, lapses: 0, learning: true, isNew: true, ...s };
    const graduate = ivl => Object.assign(n, { learning: false, ivl, step: 0, due: localDay(now) + ivl * DAY });
    if (n.learning) {
      if (rating === 1) Object.assign(n, { step: 0, due: now + MIN });
      else if (rating === 2) n.due = now + 6 * MIN;
      else if (rating === 3) { if (n.step >= 1) graduate(Math.max(1, n.ivl || 1)); else Object.assign(n, { step: 1, due: now + 10 * MIN }); }
      else graduate(Math.max(4, n.ivl + 1));
    } else if (rating === 1) {
      Object.assign(n, { lapses: n.lapses + 1, ease: Math.max(1.3, n.ease - 0.2), ivl: Math.max(1, Math.round(n.ivl * 0.5)), learning: true, step: 1, due: now + 10 * MIN });
    } else if (rating === 2) { n.ease = Math.max(1.3, n.ease - 0.15); graduate(Math.max(n.ivl + 1, Math.round(n.ivl * 1.2))); }
    else if (rating === 3) graduate(Math.max(n.ivl + 1, Math.round(n.ivl * n.ease)));
    else { n.ease += 0.15; graduate(Math.max(n.ivl + 2, Math.round(n.ivl * n.ease * 1.3))); }
    n.reps += 1;
    n.isNew = false;
    return n;
  }
  function intervalLabel(s, rating) {
    const now = Date.now();
    const n = schedule(s, rating, now);
    if (n.learning) { const m = Math.round((n.due - now) / MIN); return m < 2 ? "<1 min" : `${m} min`; }
    if (n.ivl < 31) return `${n.ivl} d`;
    return `${(n.ivl / 30).toFixed(1)} mo`;
  }
  function deckStats(deck) {
    resetDay();
    const now = Date.now();
    let fresh = 0, learning = 0, due = 0, mature = 0;
    deck.cards.forEach(c => {
      const s = srs.cards[c.id];
      if (!s) fresh += 1;
      else if (s.learning) learning += 1;
      else if (s.due <= now) due += 1;
      if (s && !s.learning && s.ivl >= 7) mature += 1;
    });
    return { fresh, newToday: Math.min(fresh, Math.max(0, srs.newPerDay - srs.newCount)), learning, due, mature, total: deck.cards.length };
  }
  function nextDueNote() {
    const dues = currentDeck().cards.map(c => srs.cards[c.id]).filter(s => s && !s.learning).map(s => s.due);
    if (!dues.length) return "The first cards come back tomorrow.";
    const days = Math.max(1, Math.ceil((Math.min(...dues) - Date.now()) / DAY));
    return `The next cards come back ${days === 1 ? "tomorrow" : `in ${days} days`}.`;
  }
  let lastCardId = null;
  function nextCard() {
    resetDay();
    const now = Date.now();
    const cards = currentDeck().cards;
    const withState = cards.map(c => [c, srs.cards[c.id]]);
    const byDue = (a, b) => a[1].due - b[1].due;
    const learningDue = withState.filter(([, s]) => s && s.learning && s.due <= now).sort(byDue);
    const reviewDue = withState.filter(([, s]) => s && !s.learning && s.due <= now).sort(byDue);
    const fresh = srs.newCount < srs.newPerDay ? withState.filter(([, s]) => !s) : [];
    const ahead = withState.filter(([, s]) => s && s.learning && s.due <= now + 20 * MIN).sort(byDue);
    const candidates = [...learningDue, ...reviewDue, ...fresh.slice(0, 1), ...ahead];
    const pick = candidates.find(([c]) => c.id !== lastCardId) || candidates[0];
    return pick ? pick[0] : null;
  }
  let activeCard = null, cardFlipped = false;

  // Search can open a particular word once, without changing the daily queue or saved deck.
  let requestedWord = null, optionsOpen = false;
  function cardsLeft(s) {
    const back = s.due + s.learning, parts = [back && `${back} to repeat`, s.newToday && `${s.newToday} new`].filter(Boolean);
    return `<b>${parts.join(" · ") || "Nothing left today"}</b>`;
  }
  function renderCards() {
    buildDecks();
    const deck = requestedWord ? decks.find(d => d.key === "words") : currentDeck();
    const stats = deckStats(deck);
    const groups = [...new Set(decks.map(d => d.group))];
    byId("view-cards").innerHTML = `
      <section class="drill cards">
        <header class="drill-top"><span></span><h1>Flashcards</h1><span></span></header>
        <p class="cards-now" aria-live="polite">${cardsLeft(stats)}<span class="subtle">${esc(deck.key === "mine" ? `Words from ${deck.label.replace("L", "l")}` : deck.label)}</span></p>
        <div id="cardStage"></div>
        <details class="options-box"${optionsOpen ? " open" : ""}><summary>${UI.icon("gear")} Choose your cards</summary><div>
          <label class="field"><span>Deck</span><select id="deckSelect">${groups.map(g => `<optgroup label="${esc(g)}">${decks.filter(d => d.group === g).map(d => `<option value="${d.key}" ${d.key === deck.key ? "selected" : ""}>${esc(d.label)} (${d.cards.length})</option>`).join("")}</optgroup>`).join("")}</select></label>
          <div class="field"><span>Which side first</span><div class="seg" role="group" aria-label="Which side first"><button type="button" data-dir="de" class="${srs.dir === "de" ? "active" : ""}" aria-pressed="${srs.dir === "de"}">German</button><button type="button" data-dir="en" class="${srs.dir === "en" ? "active" : ""}" aria-pressed="${srs.dir === "en"}">English</button></div></div>
          <label class="field"><span>New cards a day</span><select id="newPerDay">${[5, 10, 15, 20, 30, 50].map(n => `<option ${n === srs.newPerDay ? "selected" : ""}>${n}</option>`).join("")}</select></label>
          <p>How it works</p><ul><li>Say the answer out loud, flip the card and compare.</li><li>Rate yourself. The time under each button shows when the card comes back.</li><li>Cards you learned earlier come first, new ones after that.</li></ul>
          <p>This deck</p><ul><li>${stats.mature} of ${stats.total} known well, ${stats.learning} being learned, ${stats.fresh} not seen yet</li></ul></div></details>
      </section>`;
    renderCardStage();
  }
  function renderCardStage() {
    const stage = byId("cardStage");
    if (!stage) return;
    activeCard = requestedWord || nextCard();
    requestedWord = null;
    cardFlipped = false;
    if (!activeCard) {
      const stats = deckStats(currentDeck());
      stage.innerHTML = `<div class="empty-state"><h2>Done for today!</h2><p>${stats.fresh ? `${stats.fresh} new cards are still waiting in this deck.` : "You have seen every card in this deck."} ${nextDueNote()}</p>${stats.fresh ? `<button class="button primary big" type="button" data-more-new>Learn 10 more</button>` : currentDeck().key === "mine" ? `<a class="button primary big" href="${lessonHref(nextLesson())}">Open lesson ${nextLesson() + 1}</a>` : ""}</div>`;
      return;
    }
    stage.innerHTML = cardHTML();
    if (srs.dir === "de" && !activeCard.deFront) speak(activeCard.de);
  }
  function cardHTML() {
    const c = activeCard;
    const s = srs.cards[c.id];
    const front = srs.dir === "de" ? (c.deFront || c.de) : c.en;
    const frontIsGerman = srs.dir === "de";
    const tag = !s ? `<span class="card-tag new">New</span>` : s.learning ? `<span class="card-tag learn">Again today</span>` : `<span class="card-tag due">You know this one</span>`;
    return `
      <div class="flashcard ${cardFlipped ? "flipped" : ""}" id="flashcard">
        <div class="flash-top">${tag}${frontIsGerman ? speakBtn(front) : ""}</div>
        <div class="flash-front ${frontIsGerman ? articleClass(front) : ""}">${esc(front)}</div>
        ${c.hint && frontIsGerman ? `<div class="flash-hint">${esc(c.hint)}</div>` : ""}
        <div class="flash-answer ${cardFlipped ? "" : "ghost"}" ${cardFlipped ? "" : 'aria-hidden="true" inert'}><div class="flash-divider"></div><div class="flash-back ${frontIsGerman ? "" : articleClass(c.de)}">${esc(frontIsGerman ? c.en : c.de)} ${frontIsGerman ? "" : speakBtn(c.de)}</div>${frontIsGerman && c.deFront ? `<div class="flash-sub">${esc(c.de)} ${speakBtn(c.de)}</div>` : ""}</div>
        ${cardFlipped ? "" : ``}
      </div>
      ${cardFlipped ? `<div class="rate-row">${[[1, "Again", "again"], [2, "Hard", "hard"], [3, "Good", "good"], [4, "Easy", "easy"]].map(([r, label, cls]) => `<button class="rate ${cls}" type="button" data-rate="${r}"><b>${label}</b><small>${intervalLabel(s, r)}</small></button>`).join("")}</div>` : `<button class="button primary wide" type="button" data-flip>Show answer</button>`}
      <p class="kbd-hint"><span><kbd>Space</kbd> or <kbd>Enter</kbd> to flip</span> <span><kbd>1</kbd>–<kbd>4</kbd> to rate</span>${audioOK ? " <span><kbd>R</kbd> to listen</span>" : ""}</p>`;
  }
  function flipCard() {
    if (!activeCard || cardFlipped) return;
    cardFlipped = true;
    byId("cardStage").innerHTML = cardHTML();
    if (srs.dir === "en" || activeCard.deFront) speak(activeCard.de);
  }
  function rateCard(rating) {
    if (!activeCard || !cardFlipped) return;
    const prev = srs.cards[activeCard.id];
    if (!prev) srs.newCount += 1;
    srs.cards[activeCard.id] = schedule(prev, rating);
    lastCardId = activeCard.id;
    saveSrs();
    UI.hit(1);
    renderCards();
  }

  /* ================================================================ Practice: gaps, tables, articles */
  const gapParts = sentence => sentence.split(/\[([^\]]+)\]/);
  function gapSentence(sentence) {
    return gapParts(sentence).map((part, i) => {
      if (i % 2 === 0) return esc(part);
      const longest = Math.max(...part.split("|").map(a => a.length));
      return `<span class="gap-slot"><input class="gap-input" type="text" data-answers="${esc(part)}" style="width:calc(${Math.max(3, longest)}ch + 1.4em)" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Gap"></span>`;
    }).join("");
  }
  const umlautBar = () => `<div class="umlaut-bar" aria-label="Special characters">${["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"].map(ch => `<button type="button" data-insert="${ch}">${ch}</button>`).join("")}</div>`;
  let lastGapInput = null;

  let practiceState = { tab: "luecken", gap: null, table: null, level: "easy", lesson: null, artikel: null };
  function practiceHome() {
    const i = nextLesson(), lesson = course[i], key = "stunde-" + i;
    const best = progress.gaps[key];
    const ways = [
      ["#/ueben/luecken/topics", "Sentence gaps", "Choose another lesson or a grammar topic", 3],
      ["#/ueben/tabellen", "Tables", "Fill in verb forms and endings", 6],
      ["#/ueben/artikel", "Articles", 'Choose <span lang="de">der, die</span> or <span lang="de">das</span> for 20 nouns', 11],
      ["#/karten", "Flashcards", "Review words and phrases from your lessons", 23]
    ];
    byId("view-practice").innerHTML = `
      <header class="view-head"><h1>Practice</h1></header>
      <section class="feature-stop" style="${UI.skin(UI.unitOf(i))}">
        <img width="920" height="673" src="assets/scenes/mosaic/${i + 1}.webp" alt="">
        <div><p class="stop-label"><span class="line-no">${UI.lineName(UI.unitOf(i))}</span> Lesson ${i + 1}</p>
          <h2>${esc(lesson.topic)}</h2>
          <p>Pick the missing word in ${lessonGaps[i].length} sentences. ${best != null ? `Your best so far is ${best}%.` : "Use the English hints if you need them."}</p>
          <a class="button primary big" href="#/ueben/luecken/${key}">Fill the gaps ${UI.icon("exit")}</a></div>
      </section>
      <h2 class="rows-title">Choose a skill</h2>
      <ul class="rows practice-ways">${ways.map(([href, title, intro, art]) => `<li><a href="${href}"><img class="thumb" loading="lazy" width="74" height="54" alt="" src="assets/scenes/mosaic/${art}.webp"><span><b>${title}</b><small>${intro}</small></span>${UI.icon("next", "go-ic")}</a></li>`).join("")}</ul>`;
  }

  function renderPractice(sub, id) {
    if (!sub) return practiceHome();
    const tab = ["luecken", "tabellen", "artikel"].includes(sub) ? sub : "luecken";
    practiceState.tab = tab;
    const el = byId("view-practice");
    el.innerHTML = `
      <section class="drill practice"><header class="drill-top"><a href="#/ueben" class="icon-btn" aria-label="All practice">${UI.icon("back")}</a><h1>Practice</h1><span></span></header>
      <nav class="seg wide" aria-label="Kinds of practice">${[["luecken", "Gaps"], ["tabellen", "Tables"], ["artikel", "Articles"]].map(([k, l]) => `<a class="${k === tab ? "active" : ""}" ${k === tab ? 'aria-current="true"' : ""} href="#/ueben/${k}">${l}</a>`).join("")}</nav>
      <div id="practiceBody"></div></section>`;
    if (tab === "luecken") renderGapHome(id);
    if (tab === "tabellen") renderTableHome(id);
    if (tab === "artikel") renderArtikel();
  }

  function centerActiveChip(list) {
    const active = list?.querySelector(".active");
    if (active && list.scrollWidth > list.clientWidth) list.scrollLeft = active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2;
  }
  function scoreBadge(value) { return value ? `<span class="score-badge ${value >= 80 ? "good" : value >= 50 ? "mid" : "low"}">${value}%</span>` : `<span class="score-badge none">–</span>`; }

  const rowScore = value => value ? `<span class="row-end ${value >= 80 ? "good" : ""}">${value}%</span>` : "";

  function renderGapHome(id) {
    // Without a choice, practice what the reader is learning right now.
    if (!id) id = "stunde-" + nextLesson();
    const cat = D.gaps.find(g => g.id === id);
    const isLesson = id.startsWith("stunde-");
    const body = byId("practiceBody");
    body.innerHTML = `
      <div id="gapExercise"></div>
      <details class="options-box" ${id === "topics" ? "open" : ""}><summary>${UI.icon("gear")} Practise something else</summary><div>
        <label class="field"><span>From a lesson, with the words to choose from</span><select id="gapLessonSelect"><option value="">Choose a lesson …</option>${course.map((l, i) => `<option value="${i}" ${isLesson && Number(id.slice(7)) === i ? "selected" : ""}>${i + 1}. ${esc(l.title)} ${progress.gaps["stunde-" + i] ? `· ${progress.gaps["stunde-" + i]}%` : ""}</option>`).join("")}</select></label>
        <p>A grammar topic, ten sentences</p><ul class="rows">${D.gaps.map(g => `<li><a href="#/ueben/luecken/${g.id}" ${g.id === id ? 'aria-current="true"' : ""}><span><b>${esc(g.title)}</b></span>${rowScore(progress.gaps[g.id])}${UI.icon("next", "go-ic")}</a></li>`).join("")}</ul></div></details>`;
    if (id === "topics") return;
    if (cat) startGapExercise(cat.id, cat.title, sample(cat.items, Math.min(10, cat.items.length)).map(([s, hint]) => ({ s, hint })), false);
    else startLessonGaps(Number(id.slice(7)) || 0);
  }
  function startLessonGaps(index) {
    const lesson = course[index];
    if (!lesson) return;
    const items = shuffle(lessonGaps[index]).map(([s, hint]) => ({ s, hint, word: gapParts(s)[1] }));
    startGapExercise("stunde-" + index, `Lesson ${index + 1}: ${lesson.title}`, items, true);
  }
  function startGapExercise(key, title, items, withBank) {
    const bank = withBank ? shuffle(items.map(i => i.word)) : [];
    byId("gapExercise").innerHTML = `
      <section class="exercise" data-gap-key="${esc(key)}">
        <div class="exercise-head"><h2>${esc(title)}</h2><button class="button small ghost" type="button" data-gap-new>New round</button></div>
        ${withBank ? `<div class="word-bank" aria-label="Word bank">${bank.map(w => `<button type="button" class="bank-word" data-bank="${esc(w)}">${esc(w)}</button>`).join("")}</div>` : `<p class="subtle">Type the missing word. The hint in brackets shows the verb or the rule.</p>`}
        <ol class="gap-list">${items.map(item => `<li class="gap-item"><div class="gap-line">${gapSentence(item.s)}</div><div class="gap-hint">${withBank ? `<span class="english-hint">${esc(item.hint)}</span>` : `(${esc(item.hint)})`}</div><div class="gap-feedback"></div></li>`).join("")}</ol>
        <div class="sticky-actions">${umlautBar()}<div class="action-row"><button class="button primary" type="button" data-gap-check>Check</button><button class="button" type="button" data-gap-reveal>Show answers</button></div><p class="result-line" role="status" aria-live="polite"></p></div>
      </section>`;
    byId("gapExercise").querySelectorAll(".gap-item").forEach((item, n) => item.querySelectorAll(".gap-input").forEach((input, k, all) => input.setAttribute("aria-label", `Sentence ${n + 1}${all.length > 1 ? `, gap ${k + 1}` : ""}`)));
  }
  function checkGaps(container, key) {
    let right = 0, total = 0;
    container.querySelectorAll(".gap-item, tbody tr").forEach(row => {
      const inputs = [...row.querySelectorAll("input[data-answers]")];
      if (!inputs.length) return;
      const notes = [];
      inputs.forEach(input => {
        const alts = input.dataset.answers.split("|");
        const verdict = judge(input.value, alts);
        const ok = ["ok", "case", "umlaut"].includes(verdict);
        total += 1;
        if (ok) right += 1;
        input.classList.toggle("is-ok", ok);
        input.classList.toggle("is-wrong", !ok);
        input.setAttribute("aria-invalid", String(!ok));
        if (!ok && !input.closest(".gap-item")) input.title = `Correct: ${alts[0]}`;
        const cell = input.closest("td");
        if (cell) { if (ok) delete cell.dataset.solution; else cell.dataset.solution = alts[0]; }
        if (judgeNote[verdict]) notes.push(`<span class="note">${esc(alts[0])}: ${judgeNote[verdict]}</span>`);
        else if (!ok) notes.push(`<span class="solution">✔ ${esc(alts[0])}</span>`);
      });
      const fb = row.querySelector(".gap-feedback");
      if (fb) fb.innerHTML = notes.join(" ");
    });
    const score = pct(right, total);
    UI.hit(total);
    if (key) {
      const [bucket, id] = key.startsWith("table:") ? ["tables", key.slice(6)] : ["gaps", key];
      progress[bucket][id] = Math.max(score, progress[bucket][id] || 0);
      saveProgress();
    }
    const line = container.querySelector(".result-line");
    if (line) line.setAttribute("role", "status");
    if (line) line.innerHTML = `<b>${right} / ${total}</b> correct · ${score}% ${score === 100 ? "Perfect!" : score >= 80 ? "Very good!" : score >= 50 ? "Keep going!" : "Study the corrections, then try a new round."}`;
  }
  function revealGaps(container) {
    container.querySelectorAll("input[data-answers]").forEach(input => {
      if (input.classList.contains("is-ok")) return;
      input.value = input.dataset.answers.split("|")[0];
      input.classList.remove("is-wrong");
      input.classList.add("is-revealed");
      delete input.closest("td")?.dataset.solution;
    });
  }

  function renderTableHome(id) {
    // Without a choice: the first table that isn't solid yet.
    const table = D.tables.find(t => t.id === id) || D.tables.find(t => (progress.tables[t.id] || 0) < 80) || D.tables[0];
    const groups = [...new Set(D.tables.map(t => t.group))];
    byId("practiceBody").innerHTML = `<div id="tableExercise"></div>
      <details class="options-box"><summary>${UI.icon("gear")} Practise another table</summary><div>${groups.map(g => `<p>${g === "Kasus" ? "Cases and articles" : "Verbs"}</p><ul class="rows">${D.tables.filter(t => t.group === g).map(t => `<li><a href="#/ueben/tabellen/${t.id}" ${t === table ? 'aria-current="true"' : ""}><span><b>${esc(t.title)}</b></span>${rowScore(progress.tables[t.id])}${UI.icon("next", "go-ic")}</a></li>`).join("")}</ul>`).join("")}</div></details>`;
    renderFillTable(table);
  }
  function renderFillTable(t) {
    const ratio = { easy: 0.35, medium: 0.65, all: 1 }[practiceState.level];
    const cells = t.rows.flatMap((row, r) => row.slice(1).map((_, c) => `${r}:${c + 1}`));
    const blanks = new Set(sample(cells, Math.max(1, Math.round(cells.length * ratio))));
    byId("tableExercise").innerHTML = `
      <section class="exercise" data-gap-key="table:${t.id}">
        <div class="exercise-head"><div><h2>${esc(t.title)}</h2><p class="subtle">${esc(t.note)}</p></div><div class="seg wide" role="group" aria-label="Difficulty">${["easy", "medium", "all"].map(l => `<button type="button" data-level="${l}" class="${practiceState.level === l ? "active" : ""}">${{ easy: "A few", medium: "More", all: "All" }[l]}</button>`).join("")}</div></div>
        <div class="table-wrap"><table class="fill-table"><thead><tr>${t.head.map(h => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((row, r) => `<tr><th scope="row">${esc(row[0])}</th>${row.slice(1).map((cell, c) => blanks.has(`${r}:${c + 1}`) ? `<td class="blank"><input type="text" data-answers="${esc(cell)}" aria-label="${esc(row[0])}, ${esc(t.head[c + 1])}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></td>` : `<td>${esc(cell.split("|")[0])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
        <div class="sticky-actions">${umlautBar()}<div class="action-row"><button class="button primary" type="button" data-gap-check>Check</button><button class="button" type="button" data-gap-reveal>Show answers</button><button class="button" type="button" data-table-new>New blanks</button></div><p class="result-line" aria-live="polite"></p></div>
      </section>`;
  }

  function nounPool() {
    const fromWords = allWordGroups.flatMap(([, list]) => list).filter(([de]) => /^(der|die|das) [A-ZÄÖÜ]/.test(de)).map(([de, en]) => [de.split(" ")[0], de.slice(4), en]);
    return uniqBy([...fromWords, ...D.nouns], ([a, n]) => a + n);
  }
  function renderArtikel() {
    const body = byId("practiceBody");
    if (!practiceState.artikel || practiceState.artikel.over) practiceState.artikel = { items: sample(nounPool(), 20), i: 0, right: 0, wrong: [], answered: null };
    const s = practiceState.artikel;
    if (s.i >= s.items.length) {
      progress.artikel = Math.max(progress.artikel || 0, s.right); saveProgress(); s.over = true;
      body.innerHTML = `<section class="exercise artikel-intro"><h2>${s.right} of ${s.items.length} right</h2>${s.wrong.length ? `<p>Worth another look:</p><div class="word-bank">${s.wrong.map(([art, n]) => `<span class="bank-word static art-${art}">${art} ${esc(n)}</span>`).join("")}</div>` : `<p>Every single one.</p>`}<button class="button primary big" type="button" data-artikel-start>Another 20</button></section>`;
      return;
    }
    const [art, noun, en] = s.items[s.i];
    body.innerHTML = `
      <section class="exercise artikel-game">
        <div class="quiz-progress"><div style="width:${pct(s.i, s.items.length)}%"></div></div>
        <p class="subtle">Tap the right article. ${s.i + 1} of ${s.items.length}${progress.artikel ? `, best ${progress.artikel}` : ""}</p>
        <div class="artikel-noun">${s.answered ? `<span class="art-${art}">${art}</span> ` : "___ "}${esc(noun)}</div>
        <p class="artikel-en">${esc(en)}</p>
        <div class="artikel-buttons">${["der", "die", "das"].map(x => `<button type="button" class="art-btn art-${x} ${s.answered ? (x === art ? "correct" : x === s.answered ? "wrong" : "dim") : ""}" data-artikel="${x}" ${s.answered ? "disabled" : ""}>${x}</button>`).join("")}</div>
        ${s.answered ? `<button class="button primary wide" type="button" data-artikel-next>Next</button>` : ""}
      </section>`;
    byId("practiceBody").querySelector(s.answered ? "[data-artikel-next]" : ".art-btn")?.focus({ preventScroll: true });
  }

  /* ================================================================ Quiz engine */
  const UNITS = Array.from({ length: course.length / 4 }, (_, u) => ({ u, from: u * 4, to: u * 4 + 3, level: course[u * 4].level }));
  const mcQ = (section, prompt, answer, distractors, explain = "", extra = {}) => ({ type: "mc", section, prompt, answer, options: shuffle([answer, ...distractors]), explain, ...extra });
  const distract = (pool, answer, n = 3) => sample(uniqBy(pool.filter(x => x !== answer), x => x), n);

  const tileWords = text => text.toLocaleLowerCase("de").replace(/[.,!?;:]/g, "").split(" ");

  function unitQuestions(u) {
    const { from, to } = UNITS[u];
    const questions = unitQuizLessons.slice(from, to + 1).flat().map(([prompt, answer, explain, distractors, alternateOrders = [], decoys = []]) => {
      if (distractors) return mcQ("In context", esc(prompt), answer, distractors, esc(explain));
      const question = { type: "written", section: "Fill the gap", prompt: esc(prompt), answer, explain: esc(explain) };
      const words = tileWords(answer);
      if (words.length === 1) return { ...question, also: alternateOrders };
      const acceptedOrders = new Map([answer, ...alternateOrders].map(text => [tileWords(text).join(" "), text]));
      const tiles = shuffle([...words, ...decoys]);
      // Short questions can shuffle into a correct order by chance.
      for (let i = 0; i < tiles.length && acceptedOrders.has(tiles.join(" ")); i++) {
        tiles.push(tiles.shift());
      }
      return { ...question, type: "tiles", section: "Build the sentence", tiles, acceptedOrders, decoys };
    });
    return ["mc", "tiles", "written"].flatMap(type => shuffle(questions.filter(q => q.type === type)));
  }


  const unitQuizKey = u => `unit${u}-applied`;
  function startUnitQuiz(u) {
    startQuiz(unitQuizKey(u), `Einheit ${u + 1}`, unitQuestions(u), { unit: u });
  }

  // Nouns next to nouns and verbs next to verbs. Otherwise the form alone gives the answer away.
  const wordKind = de => /^(der|die|das) /.test(de) ? "noun" : /^(sich )?[a-zäöüß]+(en|ern|eln)$/.test(de) ? "verb" : /\s/.test(de) ? "phrase" : "other";
  const wordRivals = (list, de) => {
    const same = list.filter(w => wordKind(w[0]) === wordKind(de));
    return same.length > 3 ? same : list;
  };
  function vocabQuestions() {
    const groups = allWordGroups;
    return Array.from({ length: 20 }, (_, i) => {
      const [, list] = groups[Math.floor(Math.random() * groups.length)];
      const [de, en] = list[Math.floor(Math.random() * list.length)];
      return i % 2
        ? mcQ("Vocabulary", `What does <span class="q-big">${esc(de)}</span> mean?`, en, distract(wordRivals(list, de).map(w => w[1]), en), "", { sayPrompt: de })
        : mcQ("Vocabulary", `How do you say <span class="q-big">${esc(en)}</span> in German?`, de, distract(wordRivals(list, de).map(w => w[0]), de), "", { say: de });
    });
  }
  function grammarQuestions() {
    return sample(D.mc, 8).map(m => mcQ("Grammar", esc(m.q), m.o[0], m.o.slice(1), esc(m.x)));
  }

  const goetheSamples = "https://www.goethe.de/ins/us/en/spr/prf/ueb/pa1.html";

  let quiz = null;
  function startQuiz(key, title, questions, opts = {}) {
    quiz = { key, title, questions, i: 0, score: 0, max: questions.reduce((s, q) => s + (q.points || 1), 0), wrong: [], answered: false, ...opts };
    renderQuizQuestion();
  }
  function renderQuizHome(sub) {
    if (sub === "a2" && window.A2Exam) { quiz = null; A2Exam.render(location.hash.split("/")[3]); return; }
    if (sub === "mix" && window.ExamMix) { quiz = null; ExamMix.render(location.hash.split("/")[3]); return; }
    if (sub === "tastatur" && window.Keyboard) { quiz = null; Keyboard.render(); return; }
    if (window.A1Exam?.render(sub)) { quiz = null; return; }
    if (quiz && sub === "laufend") return renderQuizQuestion();
    quiz = null;
    const best = k => progress.quiz[k];
    const examBest = window.A1Exam?.best() || 0;
    const days = UI.daysToExam();
    const row = ([href, title, text, end = ""]) => `<li><a href="${href}"><span><b>${title}</b><small>${text}</small></span>${end}${UI.icon("next", "go-ic")}</a></li>`;
    const resume = A1Exam.resumeLabel();
    byId("view-quiz").innerHTML = `
      <header class="view-head"><h1>Exam</h1><p class="lead"><span lang="de">Goethe-Zertifikat A1</span> · ${days > 0 ? `<b>${days} ${days === 1 ? "day" : "days"} to go</b>` : `<button class="link" type="button" data-open-settings>Set your exam date</button>`}</p></header>
      <section class="feature-stop">
        <img width="920" height="673" src="assets/scenes/mosaic/23.webp" alt="">
        <div><p class="stop-label">${resume ? "Your saved exam" : "About 90 minutes · Pause anytime"}</p>
          <h2>A1 mock exam</h2>
          <p>${resume ? esc(resume) : "Listen, read, write and speak. You need 60 out of 100 points to pass."} ${examBest ? `Your best is ${examBest}.` : ""}</p>
          <a class="button primary big" href="#/test/${resume ? "laeuft" : "pruefung"}">${resume ? "Continue exam" : "Choose an exam"} ${UI.icon("exit")}</a>
          ${resume ? '<a href="#/test/pruefung">Other exams</a>' : ""}
        </div>
      </section>
      <h2 class="rows-title">Short on time?</h2>
      <ul class="rows exam-options">${[
        ["#/test/mix/a1", "A1 mix", "All four skills with feedback", "8 min"],
        ["#/test/mix/a2", "A2 mix", "A harder round without a timer", "8 min"],
        ["#/test/mini", "Mini exam", "A timed round at A1", "15 min"]
      ].map(([href,title,intro,time]) => row([href,title,intro,`<span class="row-end">${time}</span>`])).join("")}</ul>
      <div class="columns"><section><h2 class="rows-title">Get ready</h2>
        <ul class="rows">${[["#/test/training", "One part at a time", "Listening, reading and forms, with the answers at once"], ["#/test/sprechen", "Speaking", "Introduce yourself, word cards, picture cards"], ["#/test/schreiben", "Writing", "Eight short messages, scored with the official rubric"]].map(row).join("")}</ul></section>
        <section><h2 class="rows-title">Before the day</h2><ul class="rows">${[["#/test/a1", "Exam guide", "What happens in each part, and where points get lost"], ["#/test/tastatur", "German keyboard", "Find ä, ß, @ and the swapped Y and Z"], ["#/test/a2", "The A2 exam", "For after A1: a full practice set with all four skills"]].map(row).join("")}</ul></section></div>
      <h2 class="rows-title" id="unitQuizzes" tabindex="-1">Quizzes</h2><p class="subtle">One for every four lessons. Units 1–6 matter most for A1.</p>
      <div class="quiz-tiles">${UNITS.map(({ u, from, to }) => { const b = best(unitQuizKey(u)) ?? best("unit" + u); return `<button type="button" style="${UI.skin(u)}" data-start-unit="${u}" aria-label="Quiz ${u + 1}, lessons ${from + 1} to ${to + 1}${b ? `, best ${b}%` : ""}"><span class="line-no">${UI.lineName(u)}</span><small>${b ? `${b}%` : `${from + 1}–${to + 1}`}</small></button>`; }).join("")}</div>
      <p class="subtle quiz-more"><button class="link" type="button" data-start-vocab>Vocabulary sprint${best("vocab") ? ` (${best("vocab")}%)` : ""}</button><button class="link" type="button" data-start-grammar>Grammar drill</button><a href="${goetheSamples}" target="_blank" rel="noopener">Official Goethe samples</a></p>`;
  }
  function renderQuizQuestion() {
    const el = byId("view-quiz");
    if (location.hash !== "#/test/laufend") { history.replaceState(null, "", "#/test/laufend"); }
    if (quiz.i >= quiz.questions.length) return renderQuizResult();
    const q = quiz.questions[quiz.i];
    quiz.answered = false;
    const progressBar = `<div class="quiz-top"><button class="button small ghost" type="button" data-quiz-quit>✕ Quit</button><span class="quiz-count">${quiz.i + 1} / ${quiz.questions.length}</span></div><div class="quiz-progress"><div style="width:${pct(quiz.i, quiz.questions.length)}%"></div></div>`;
    let body = "";
    if (q.type === "listen") {
      body = audioOK
        ? `<div class="listen-box"><button class="listen-btn" type="button" data-play aria-label="Play German audio">▶</button><div><b>Listen, then answer</b><p class="subtle" role="status" data-play-count>${q.plays} ${q.plays === 1 ? "play" : "plays"} left</p></div></div>`
        : `<p class="subtle">Audio is unavailable in this browser. Read the transcript instead.</p><div class="reading-text" lang="de">${esc(q.script)}</div>`;
    }
    if (q.type === "form") {
      body = `${q.context}<div class="form-grid">${q.fields.map((f, i) => `<label class="form-field"><span>${esc(f.label)}</span><input type="text" data-field="${i}" autocomplete="off" autocorrect="off" spellcheck="false" ${quiz.answered ? "disabled" : ""}><small class="form-feedback"></small></label>`).join("")}</div>`;
    } else if (q.context) body += q.context;
    const options = !q.options ? "" : `<div class="options ${q.options.length === 2 ? "two" : ""}">${q.options.map((o, i) => `<button class="option" type="button" data-option="${i}"><span class="option-key">${String.fromCharCode(65 + i)}</span><span>${esc(o)}</span></button>`).join("")}</div>`;
    el.innerHTML = `
      <section class="quiz-shell">
        ${progressBar}
        <div class="quiz-card">
          <p class="quiz-section">${esc(quiz.title)} · ${esc(q.section)}</p>
          ${body}
          <div class="quiz-prompt">${q.prompt} ${q.sayPrompt ? speakBtn(q.sayPrompt) : ""}</div>
          ${options}
          ${q.type === "tiles" ? sentenceTiles(q) : ""}
          ${q.type === "written" ? `<label class="form-field"><span>Your answer in German</span><input type="text" lang="de" data-field="0" autocomplete="off" autocorrect="off" spellcheck="false" required></label>` : ""}
          ${q.type === "form" || q.type === "written" ? `<div class="sticky-actions">${umlautBar()}<button class="button primary wide" type="button" data-form-check>Check</button></div>` : ""}
          <div class="quiz-feedback" aria-live="polite"></div>
        </div>
      </section>`;
    if (q.type === "tiles") UI.reserve(document.querySelector("#view-quiz [data-tile-answer]"), document.querySelector("#view-quiz [data-tile-bank]"));
  }
  function sentenceTiles(q) {
    return `
      <div class="quiz-tiles">
        <p id="tile-answer-label">Your answer</p>
        <div class="tile-row tile-answer" lang="de" role="group" aria-labelledby="tile-answer-label" data-tile-answer></div>
        <p id="tile-bank-label">Tap words to put them in order.${q.decoys.length ? ` ${q.decoys.length === 1 ? "One word is" : "Two words are"} left over.` : ""}</p>
        <div class="tile-row" lang="de" role="group" aria-labelledby="tile-bank-label" data-tile-bank>
          ${q.tiles.map(word => `<button class="word-tile" type="button" data-quiz-tile>${esc(word)}</button>`).join("")}
        </div>
        <p class="sr-only" role="status" data-tile-status></p>
        <button class="button primary wide" type="button" data-tile-check disabled>Check</button>
      </div>`;
  }

  function moveQuizTile(tile) {
    if (!quiz || quiz.answered) return;
    const group = tile.closest(".quiz-tiles");
    const answer = group.querySelector("[data-tile-answer]");
    const bank = group.querySelector("[data-tile-bank]");
    const adding = tile.parentElement === bank;
    UI.moveTile(tile, answer, bank);
    const next = (adding ? bank : answer).querySelector("button");
    const check = group.querySelector("[data-tile-check]");
    check.disabled = answer.querySelectorAll("button").length < 2;
    group.querySelector("[data-tile-status]").textContent = [...answer.children].map(button => button.textContent).join(" ");
    (next || (adding && !check.disabled ? check : tile)).focus({ preventScroll: true });
  }

  function checkQuizTiles(button) {
    if (!quiz || quiz.answered || button.disabled) return;
    const q = quiz.questions[quiz.i];
    const group = button.closest(".quiz-tiles");
    const words = [...group.querySelectorAll("[data-tile-answer] button")];
    const chosen = words.map(tile => tile.textContent).join(" ");
    const correctSentence = q.acceptedOrders.get(chosen);
    const ok = Boolean(correctSentence);
    quiz.answered = true;
    if (ok) quiz.score += 1; else quiz.wrong.push({ q, chosen });
    words.forEach(tile => { tile.disabled = true; });
    button.hidden = true;
    const example = correctSentence || q.answer;
    const model = `<b lang="de">${esc(example)}</b> ${speakBtn(example)}`;
    showQuizFeedback(ok, ok ? `Correct! ${model}` : `One correct order is: ${model}`, q.explain);
  }

  function playQuizAudio(button) {
    if (!quiz || quiz.answered || button.disabled) return;
    const q = quiz.questions[quiz.i];
    const count = byId("view-quiz").querySelector("[data-play-count]");
    if (q._audioState === "playing") {
      TTS.pause();
      q._audioState = "paused";
      button.textContent = "▶";
      button.setAttribute("aria-label", "Resume German audio");
      count.textContent = "Paused · tap to resume";
      return;
    }
    if (q._audioState === "paused") {
      TTS.resume();
      q._audioState = "playing";
      button.textContent = "⏸";
      button.setAttribute("aria-label", "Pause German audio");
      count.textContent = `${q.plays} ${q.plays === 1 ? "play" : "plays"} left`;
      return;
    }
    q.plays -= 1;
    q._audioState = "playing";
    button.textContent = "⏸";
    button.setAttribute("aria-label", "Pause German audio");
    count.textContent = `${q.plays} ${q.plays === 1 ? "play" : "plays"} left`;
    const restore = message => {
      if (quiz?.questions[quiz.i] !== q || quiz.answered) return;
      q._audioState = null;
      q.plays += 1;
      button.disabled = false;
      button.textContent = "▶";
      button.setAttribute("aria-label", "Play German audio");
      count.textContent = message;
    };
    TTS.speak(q.script, {
      rate: 0.82,
      onDone: () => {
        if (quiz?.questions[quiz.i] !== q || quiz.answered) return;
        q._audioState = null;
        button.textContent = "▶";
        button.setAttribute("aria-label", "Play German audio");
        button.disabled = q.plays === 0;
      },
      onStop: () => restore("Stopped. Tap play again."),
      onFail: () => restore("Audio could not play. Check the sound and tap again.")
    });
  }

  function answerOption(index) {
    if (!quiz || quiz.answered) return;
    const q = quiz.questions[quiz.i];
    const chosen = q.options[index];
    const ok = chosen === q.answer;
    quiz.answered = true;
    if (ok) quiz.score += 1; else quiz.wrong.push({ q, chosen });
    document.querySelectorAll("#view-quiz .option").forEach((btn, i) => {
      btn.disabled = true;
      if (q.options[i] === q.answer) btn.classList.add("correct");
      else if (i === index) btn.classList.add("wrong");
    });
    if (q.type === "listen" && audioOK) {
      byId("view-quiz").querySelector("[data-play]").disabled = true;
      byId("view-quiz").querySelector("[data-play-count]").textContent = "Transcript shown below";
      TTS.stop();
    }
    if (q.say) speak(q.say);
    showQuizFeedback(ok, ok ? "Correct!" : `The correct answer is: <b>${esc(q.answer)}</b>`, q.explain);
  }
  function checkForm() {
    if (!quiz || quiz.answered) return;
    const q = quiz.questions[quiz.i];
    if (q.type === "written") {
      checkWrittenAnswer(q);
      return;
    }
    let right = 0;
    const misses = [];
    q.fields.forEach((f, i) => {
      const input = document.querySelector(`#view-quiz [data-field="${i}"]`);
      const v = input.value;
      const ok = f.contains ? f.contains.every(word => fold(v).includes(fold(word))) : ["ok", "case", "umlaut"].includes(judge(v, f.a));
      if (ok) right += 1; else misses.push(f.label);
      input.classList.add(ok ? "is-ok" : "is-wrong");
      input.disabled = true;
      input.parentElement.querySelector(".form-feedback").textContent = ok ? "" : `✔ ${f.a[0]}`;
    });
    quiz.answered = true;
    quiz.score += right;
    if (right < q.fields.length) quiz.wrong.push({ q: { prompt: `Form fields: ${misses.join(", ")}`, answer: "see the corrections in the form" }, chosen: `${right}/${q.fields.length}` });
    showQuizFeedback(right === q.fields.length, `${right} of ${q.fields.length} fields correct.`, "Read the text carefully and copy numbers, names and places exactly.");
  }
  function checkWrittenAnswer(q) {
    const field = byId("view-quiz").querySelector("[data-field]");
    const chosen = field.value.trim();
    if (!chosen) {
      field.value = "";
      field.reportValidity();
      return;
    }
    const answers = [q.answer, ...(q.also || [])];
    const verdict = judge(chosen, answers);
    const ok = verdict !== "wrong";
    quiz.answered = true;
    if (ok) quiz.score += 1; else quiz.wrong.push({ q, chosen });
    field.disabled = true;
    field.classList.add(ok ? "is-ok" : "is-wrong");
    const model = `<b>${esc(ok ? answers.find(a => judge(chosen, [a]) === verdict) : q.answer)}</b>`;
    const message = ok
      ? (verdict === "ok" ? "Correct!" : `Correct form: ${model}`)
      : `The expected answer is: ${model}`;
    const explain = [judgeNote[verdict], q.explain].filter(Boolean).join(" ");
    showQuizFeedback(ok, message, explain);
  }
  function showQuizFeedback(ok, message, explain) {
    UI.hit(1);
    const last = quiz.i === quiz.questions.length - 1;
    document.querySelector("#view-quiz .quiz-feedback").innerHTML = `<div class="feedback ${ok ? "ok" : "bad"}"><b>${ok ? "✓" : "✗"} ${message}</b>${explain ? `<p>${explain}</p>` : ""}</div><button class="button primary wide" type="button" data-quiz-next>${last ? "Show results" : "Next →"}</button>`;
    document.querySelector("#view-quiz [data-quiz-next]").focus({ preventScroll: true });
  }
  function renderQuizResult() {
    const score = pct(quiz.score, quiz.max);
    const passMark = 70;
    progress.quiz[quiz.key] = Math.max(progress.quiz[quiz.key] || 0, score);
    saveProgress();
    const finished = quiz;
    byId("view-quiz").innerHTML = `
      <section class="quiz-shell">
        <div class="result-hero ${score >= passMark ? "pass" : "fail"}">
          <div class="ring" style="--p:${score}"><span>${score}%</span></div>
          <div><p class="eyebrow">${esc(finished.title)}</p><h2>${score >= 90 ? "Excellent!" : score >= passMark ? "Well done!" : "A bit more practice needed"}</h2><p>${finished.score} of ${finished.max} points</p></div>
        </div>
        ${finished.wrong.length ? `<h3 class="section-title">Review these</h3><ul class="review-list">${finished.wrong.map(({ q, chosen }) => `<li><div class="review-q">${q.prompt}</div>${q.context ? `<details class="transcript"><summary>Show the reading text</summary>${q.context}</details>` : ""}<div class="review-a"><span class="bad">✗ ${esc(chosen)}</span><span class="good">✔ ${esc(q.answer)}</span></div>${q.explain ? `<p class="subtle">${q.explain}</p>` : ""}</li>`).join("")}</ul>` : ""}
        <div class="action-row"><button class="button primary" type="button" data-quiz-again>Try again</button><a class="button" href="#/test">Back to tests</a><a class="button" href="#/grammatik">Review grammar</a></div>
      </section>`;
    quiz = { ...finished, restart: true };
  }

  /* ================================================================ Grammar */
  function renderGrammar(id) {
    const chapters = D.grammar;
    const index = Math.max(0, chapters.findIndex(c => c.id === id));
    const c = chapters[index];
    const table = t => `<div class="table-wrap"><table class="g-table"><thead><tr>${t.head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((cell, i) => i ? `<td>${cell}</td>` : `<th scope="row">${cell}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    const prev = chapters[index - 1], next = chapters[index + 1];
    byId("view-grammar").innerHTML = `
      <header class="view-head"><h1>Grammar</h1><p class="lead">Sixteen short chapters. Look something up, then practise it.</p></header>
      <div class="grammar-layout">
        <nav class="chapter-list" aria-label="Chapters">${chapters.map((ch, i) => `<a class="chapter-link ${i === index ? "active" : ""}" href="#/grammatik/${ch.id}" ${i === index ? 'aria-current="true"' : ""}><span class="chapter-num">${i + 1}</span><span>${esc(ch.title)}</span></a>`).join("")}<button class="chapter-link" type="button" data-open-revision><span class="chapter-num">${UI.icon("book")}</span><span>All tables and 200 words</span></button></nav>
        <article class="chapter">
          <header class="chapter-head"><div><p class="eyebrow">Chapter ${index + 1}, ${c.level}</p><h2>${c.title}</h2></div></header>
          <div class="callout key"><b>In short</b><p>${c.summary}</p></div>
          ${c.sections.map(s => `<section class="g-section"><h3>${s.h}</h3>${s.p ? `<p>${s.p}</p>` : ""}${s.table ? table(s.table) : ""}${s.examples ? `<ul class="example-list">${s.examples.map(([de, en]) => `<li><div><b>${esc(de)}</b><span>${esc(en)}</span></div>${speakBtn(de)}</li>`).join("")}</ul>` : ""}</section>`).join("")}
          ${c.mistakes ? `<section class="g-section"><h3>Common mistakes</h3><ul class="mistake-list">${c.mistakes.map(([wrong, right, why]) => `<li><span class="wrong">✗ ${esc(wrong)}</span><span class="right">✔ ${esc(right)}</span><span class="why">${esc(why)}</span></li>`).join("")}</ul></section>` : ""}
          ${c.tip ? `<div class="callout tip"><b>Tip</b><p>${c.tip}</p></div>` : ""}
          <div class="practice-links"><p class="eyebrow">Practise this now</p><div class="action-row">${c.practice?.gaps ? `<a class="button primary" href="#/ueben/luecken/${c.practice.gaps}">Gap sentences</a>` : ""}${c.practice?.table ? `<a class="button" href="#/ueben/tabellen/${c.practice.table}">Fill in the table</a>` : ""}${c.practice?.artikel ? `<a class="button" href="#/ueben/artikel">Article trainer</a>` : ""}</div></div>
          <nav class="pager">${prev ? `<a href="#/grammatik/${prev.id}">${esc(prev.title)}</a>` : "<span></span>"}${next ? `<a href="#/grammatik/${next.id}">${esc(next.title)}</a>` : "<span></span>"}</nav>
        </article>
      </div>`;
    centerActiveChip(byId("view-grammar").querySelector(".chapter-list"));
    if (id) window.scrollTo({ top: 0 });
  }

  /* ================================================================ Events */
  document.addEventListener("click", event => {
    const t = event.target;
    const say = t.closest("[data-say]");
    if (say) { event.stopPropagation(); speak(say.dataset.say); return; }
    const insert = t.closest("[data-insert]");
    if (insert) {
      const writtenField = insert.closest(".quiz-card")?.querySelector('input[lang="de"][data-field]');
      const field = writtenField || (document.activeElement?.matches?.("input[type=text], textarea") ? document.activeElement : lastGapInput);
      if (field && document.body.contains(field) && !field.disabled) {
        const s = field.selectionStart ?? field.value.length, e = field.selectionEnd ?? field.value.length;
        field.value = field.value.slice(0, s) + insert.dataset.insert + field.value.slice(e);
        field.focus(); field.setSelectionRange(s + 1, s + 1);
        field.dispatchEvent(new Event("input", { bubbles: true }));
      }
      return;
    }
    const lessonBtn = t.closest("[data-go-lesson]");
    if (lessonBtn) { go(lessonHref(Number(lessonBtn.dataset.goLesson))); return; }
    if (t.closest("[data-open-revision]")) { byId("revisionDialog").showModal(); return; }

    // flashcards
    if (t.closest("[data-dir]")) { srs.dir = t.closest("[data-dir]").dataset.dir; saveSrs(); optionsOpen = true; renderCards(); optionsOpen = false; return; }
    if (t.closest("[data-flip]") || (t.closest("#flashcard") && !cardFlipped)) { flipCard(); return; }
    if (t.closest("[data-rate]")) { rateCard(Number(t.closest("[data-rate]").dataset.rate)); return; }
    if (t.closest("[data-more-new]")) { srs.newCount = Math.max(0, srs.newCount - 10); saveSrs(); renderCards(); return; }

    // gaps & tables
    const exercise = t.closest(".exercise[data-gap-key]");
    if (t.closest("[data-gap-check]") && exercise) { checkGaps(exercise, exercise.dataset.gapKey); return; }
    if (t.closest("[data-gap-reveal]") && exercise) { revealGaps(exercise); return; }
    if (t.closest("[data-gap-new]")) { const [, , , id] = location.hash.split("/"); renderGapHome(decodeURIComponent(id || "")); return; }
    if (t.closest("[data-table-new]")) { renderFillTable(D.tables.find(x => x.id === exercise.dataset.gapKey.slice(6))); return; }
    if (t.closest("[data-level]")) { practiceState.level = t.closest("[data-level]").dataset.level; renderFillTable(D.tables.find(x => x.id === exercise.dataset.gapKey.slice(6))); return; }
    const bank = t.closest("[data-bank]");
    if (bank) {
      const inputs = [...document.querySelectorAll("#gapExercise .gap-input")];
      const target = (lastGapInput && !lastGapInput.value && inputs.includes(lastGapInput)) ? lastGapInput : inputs.find(i => !i.value);
      if (target) { target.value = bank.dataset.bank; bank.classList.add("used"); const nextEmpty = inputs.find(i => !i.value); (nextEmpty || target).focus({ preventScroll: true }); lastGapInput = nextEmpty || target; }
      return;
    }

    // article trainer
    if (t.closest("[data-artikel-start]")) { practiceState.artikel = { items: sample(nounPool(), 20), i: 0, right: 0, wrong: [], answered: null }; renderArtikel(); return; }
    const art = t.closest("[data-artikel]");
    if (art && practiceState.artikel && !practiceState.artikel.answered) {
      const s = practiceState.artikel, [correct, noun] = s.items[s.i];
      s.answered = art.dataset.artikel;
      if (s.answered === correct) s.right += 1; else s.wrong.push(s.items[s.i]);
      UI.hit(1);
      speak(`${correct} ${noun}`);
      renderArtikel();
      return;
    }
    if (t.closest("[data-artikel-next]")) { const s = practiceState.artikel; s.i += 1; s.answered = null; renderArtikel(); return; }

    // quiz
    if (t.closest("[data-jump-to-units]")) {
      const heading = byId("unitQuizzes");
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: "start" });
      return;
    }
    if (t.closest("[data-start-unit]")) { const u = Number(t.closest("[data-start-unit]").dataset.startUnit); startUnitQuiz(u); return; }
    if (t.closest("[data-start-vocab]")) { startQuiz("vocab", "Wortschatz-Sprint", vocabQuestions()); return; }
    if (t.closest("[data-start-grammar]")) { startQuiz("grammar", "Grammar drill", grammarQuestions()); return; }
    const tile = t.closest("[data-quiz-tile]");
    if (tile) { moveQuizTile(tile); return; }
    const tileCheck = t.closest("[data-tile-check]");
    if (tileCheck) { checkQuizTiles(tileCheck); return; }
    if (t.closest("[data-option]")) { answerOption(Number(t.closest("[data-option]").dataset.option)); return; }
    if (t.closest("[data-form-check]")) { checkForm(); return; }
    if (t.closest("[data-play]")) { playQuizAudio(t.closest("[data-play]")); return; }
    if (t.closest("[data-quiz-next]")) { quiz.i += 1; renderQuizQuestion(); window.scrollTo({ top: 0 }); return; }
    if (t.closest("[data-quiz-quit]")) {
      const wasListening = quiz?.questions[quiz.i]?.type === "listen";
      quiz = null;
      if (wasListening && audioOK) TTS.stop();
      go("#/test");
      return;
    }
    if (t.closest("[data-quiz-again]")) {
      const k = quiz.key;
      if (k === "grammar") startQuiz("grammar", "Grammar drill", grammarQuestions());
      else if (k === "vocab") startQuiz("vocab", "Wortschatz-Sprint", vocabQuestions());
      else startUnitQuiz(quiz.unit);
      return;
    }
  });

  document.addEventListener("focusin", event => { if (event.target.matches?.("input[type=text], textarea")) lastGapInput = event.target; });
  // Keep the caret in the text field when tapping helper buttons.
  document.addEventListener("mousedown", event => { if (event.target.closest?.("[data-insert], [data-bank]")) event.preventDefault(); });
  document.addEventListener("input", event => { if (event.target.matches?.("input.is-wrong, input.is-ok")) event.target.classList.remove("is-wrong", "is-ok"); });
  document.addEventListener("change", event => {
    if (event.target.id === "deckSelect") { srs.deck = event.target.value; srs.chosen = true; optionsOpen = false; lastCardId = null; saveSrs(); renderCards(); }
    if (event.target.id === "newPerDay") { srs.newPerDay = Number(event.target.value); saveSrs(); optionsOpen = true; renderCards(); optionsOpen = false; }
    if (event.target.id === "gapLessonSelect" && event.target.value !== "") go(`#/ueben/luecken/stunde-${event.target.value}`);
  });
  document.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.isComposing || event.target.isContentEditable ||
        document.querySelector("dialog[open], :is(#moreMenu:popover-open)")) return;
    const typing = event.target.closest?.("input, textarea, select");
    if (typing && event.key === "Enter" && event.target.matches("input[data-answers], [data-field]")) {
      event.preventDefault();
      const scope = event.target.closest(".exercise, .quiz-card");
      const inputs = [...scope.querySelectorAll("input[data-answers], [data-field]")];
      const next = inputs[inputs.indexOf(event.target) + 1];
      if (next) next.focus(); else scope.querySelector("[data-gap-check], [data-form-check]")?.click();
      return;
    }
    if (typing || event.metaKey || event.ctrlKey) return;
    if (currentView === "lektion" && !event.shiftKey) {
      const prev = event.altKey ? "ArrowLeft" : "[", next = event.altKey ? "ArrowRight" : "]";
      if (event.key === prev || event.key === next) {
        event.preventDefault();
        const index = lessonIndex + (event.key === prev ? -1 : 1);
        if (!event.repeat && course[index]) go(lessonHref(index));
        return;
      }
    }
    if (event.altKey || event.repeat) return;
    // Leave native activation alone when tabbing through audio, navigation and help.
    if ((event.key === " " || event.key === "Enter") && event.target.closest?.("button, a, summary, [role=button]")) return;
    if (currentView === "karten" && activeCard) {
      if ((event.key === " " || event.key === "Enter") && !cardFlipped) { event.preventDefault(); flipCard(); }
      else if (cardFlipped && ["1", "2", "3", "4"].includes(event.key)) rateCard(Number(event.key));
      else if (event.key.toLowerCase() === "r" && audioOK) speak(activeCard.de);
    }
    VIEWS[currentView]?.shortcut?.(event);
    if (currentView === "test" && quiz && !quiz.answered && quiz.questions[quiz.i]?.options) {
      const n = "abcd1234".indexOf(event.key.toLowerCase()) % 4;
      if (n >= 0 && n < quiz.questions[quiz.i].options.length) answerOption(n);
    }
  });

  /* ================================================================ In-page picker
     Replaces the browser’s native <select> popup (which some browsers draw in the wrong place,
     unstyled) with a sheet inside the page. The <select> stays in the DOM as the source of truth. */
  const PICKABLE = "#deckSelect, #newPerDay, #gapLessonSelect";
  const iosNativePicker = "ongesturestart" in window; // Safari’s wheel picker is already good: leave it alone
  let pickerDialog = null, pickerSelect = null;
  function ensurePicker() {
    if (pickerDialog) return;
    pickerDialog = document.createElement("dialog");
    pickerDialog.className = "picker";
    pickerDialog.setAttribute("aria-labelledby", "pickerTitle");
    pickerDialog.innerHTML = `<div class="picker-head"><h2 id="pickerTitle"></h2><button class="icon-btn" type="button" data-picker-close aria-label="Close">✕</button></div><div class="picker-list" id="pickerList" role="listbox" aria-labelledby="pickerTitle"></div>`;
    document.body.appendChild(pickerDialog);
    pickerDialog.addEventListener("click", event => {
      if (event.target === pickerDialog || event.target.closest("[data-picker-close]")) { pickerDialog.close(); return; }
      const option = event.target.closest("[data-picker-value]");
      if (!option || !pickerSelect) return;
      const select = pickerSelect;
      const changed = select.value !== option.dataset.pickerValue;
      select.value = option.dataset.pickerValue;
      pickerDialog.close();
      if (changed) select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    pickerDialog.addEventListener("close", () => { if (pickerSelect && document.body.contains(pickerSelect)) pickerSelect.focus({ preventScroll: true }); });
  }
  function openPicker(select) {
    ensurePicker();
    pickerSelect = select;
    const title = select.getAttribute("aria-label") || select.closest("label")?.querySelector("span")?.textContent || "Choose";
    byId("pickerTitle").textContent = title;
    const row = o => `<button type="button" role="option" class="picker-option" data-picker-value="${esc(o.value)}" aria-selected="${o.selected}"><span>${esc(o.textContent)}</span>${o.selected ? `<span class="picker-check" aria-hidden="true">✓</span>` : ""}</button>`;
    byId("pickerList").innerHTML = [...select.children].map(child => child.tagName === "OPTGROUP"
      ? `<div role="group" aria-label="${esc(child.label)}"><p class="picker-group">${esc(child.label)}</p>${[...child.children].map(row).join("")}</div>`
      : row(child)).join("");
    pickerDialog.showModal();
    const current = byId("pickerList").querySelector('[aria-selected="true"]') || byId("pickerList").querySelector(".picker-option");
    current?.scrollIntoView({ block: "center" });
    current?.focus({ preventScroll: true });
  }
  if (!iosNativePicker) {
    // Stop the native popup from opening, then open ours.
    document.addEventListener("mousedown", event => { if (event.target.closest?.(PICKABLE)) event.preventDefault(); });
    document.addEventListener("click", event => {
      const select = event.target.closest?.(PICKABLE);
      if (select) { event.preventDefault(); select.focus({ preventScroll: true }); openPicker(select); }
    });
    document.addEventListener("keydown", event => {
      if (pickerDialog?.open) return;
      const select = event.target.closest?.(PICKABLE);
      if (select && (event.key === "Enter" || event.key === " " || (event.altKey && event.key === "ArrowDown"))) { event.preventDefault(); openPicker(select); }
    });
  }

  window.addEventListener("hashchange", route);
  buildDecks();
  register("karten", { title: "Flashcards", el: "view-cards", render: renderCards });
  register("ueben", { title: "Practice", el: "view-practice", render: renderPractice });
  register("alltag", { title: Everyday.pageTitle, el: "view-everyday", render: Everyday.render, shortcut: Everyday.shortcut });
  register("test", { title: "Exam", el: "view-quiz", render: renderQuizHome });
  register("grammatik", { title: "Grammar", el: "view-grammar", render: renderGrammar });

  /* Used by the other views (today, speak, stories). boot() runs once every view has registered. */
  const allCards = uniqBy(decks.flatMap(d => d.cards), c => c.id);
  window.Practice = {
    register, boot: route, go, fold, judge, judgeNote, gapParts, speakBtn, speak, pct, uniqBy, nounPool, tileWords, progress, saveProgress, srs,
    openWord(card) { requestedWord = card; go("#/karten"); },
    cardById: id => allCards.find(card => card.id === id),
    wordCards: () => decks[0].cards, allWords: () => uniqBy([...wordCards(), ...course.flatMap((_, i) => lessonWords(i))], c => c.id), lessonWords, phraseCards, UNITS, unitScore: u => progress.quiz[unitQuizKey(u)],
    dueCards: () => allCards.filter(c => { const s = srs.cards[c.id]; return s && s.due <= Date.now(); }).sort((a, b) => srs.cards[a.id].due - srs.cards[b.id].due),
    rate(id, rating) { resetDay(); if (!srs.cards[id]) srs.newCount += 1; srs.cards[id] = schedule(srs.cards[id], rating); saveSrs(); },
    nextLesson
  };
})();
