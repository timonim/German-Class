/* Sprechen! — practice features: dashboard, flashcards (spaced repetition), gap texts,
   fill-in tables, article trainer, quizzes / A1 mock exam and grammar chapters.
   Relies on globals from index.html: course, usefulWordGroups, speakGerman, canSpeak, state, chooseLesson. */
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
  const speakBtn = text => audioOK ? `<button class="icon-btn" type="button" data-say="${esc(text)}" aria-label="Listen: ${esc(text)}">🔊</button>` : "";
  const articleClass = text => (/^(der|die|das) /.exec(text) || [])[1] || "";

  const progress = load("sprechen-practice-v1", { quiz: {}, mock: [], gaps: {}, tables: {}, artikel: 0 });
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
  const ROUTES = ["start", "stunden", "karten", "ueben", "test", "grammatik"];
  const TITLES = { start: "Home", stunden: "Lessons", karten: "Flashcards", ueben: "Practice", test: "Test", grammatik: "Grammar" };
  let currentView = "";
  let firstRoute = true;
  function route() {
    const [rawName, sub, id] = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
    const name = ROUTES.includes(rawName) ? rawName : "start";
    const changed = name !== currentView;
    const requestedLesson = name === "stunden" && /^\d+$/.test(sub) ? Number(sub) - 1 : -1;
    const lessonChanged = requestedLesson >= 0 && requestedLesson < course.length && requestedLesson !== lessonIndex;
    currentView = name;
    document.body.dataset.view = name;
    document.querySelectorAll("[data-route]").forEach(link => {
      const active = link.dataset.route === name;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
    });
    const title = byId("appbarTitle");
    if (title) title.textContent = TITLES[name];
    if (audioOK && changed) TTS.stop();
    ({ start: renderStart, karten: renderCards, ueben: () => renderPractice(sub, id), test: () => renderQuizHome(sub), grammatik: () => renderGrammar(sub) })[name]?.();
    if (lessonChanged) chooseLesson(requestedLesson);
    document.title = `${name === "stunden" ? course[lessonIndex].title : TITLES[name]} — Sprechen!`;
    if (changed || lessonChanged) {
      window.scrollTo({ top: 0, behavior: "instant" });
      if (firstRoute) firstRoute = false;
      else {
        const heading = document.querySelector(name === "stunden" ? "#lessonTitle" : `#view-${{ start: "start", karten: "cards", ueben: "practice", test: "quiz", grammatik: "grammar" }[name]} h1`);
        if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
      }
    }
  }
  const go = hash => { if (location.hash === hash) route(); else location.hash = hash; };

  /* ================================================================ Flashcards (SRS) */
  const MIN = 60e3, DAY = 864e5;
  const srs = load("sprechen-srs-v1", { cards: {}, day: "", newCount: 0, newPerDay: 15, dir: "de", deck: "words" });
  const saveSrs = () => persist("sprechen-srs-v1", srs);
  const resetDay = () => { if (srs.day !== dayKey()) { srs.day = dayKey(); srs.newCount = 0; saveSrs(); } };

  const wordCards = () => usefulWordGroups.flatMap(([, list]) => list.map(([de, en]) => ({ id: "w:" + de, de, en })));
  const phraseCards = lessons => uniqBy(lessons.flatMap(lesson => lesson.phrases.map(([de, en]) => ({ id: "p:" + de, de, en }))), c => c.id);
  const tableById = id => D.tables.find(t => t.id === id);
  let decks = [];
  function buildDecks() {
    const nounCards = D.nouns.map(([a, n, en]) => ({ id: "w:" + a + " " + n, de: a + " " + n, en }));
    const perfekt = tableById("perfekt").rows.map(([inf, aux, part]) => ({ id: "v:pp:" + inf, de: `${aux} ${part}`, en: `${inf} → perfect tense (er/sie)`, deFront: inf, hint: "Perfect tense?" }));
    const verbForms = ["vokalwechsel", "modalverben", "sein-haben", "wissen-moegen"].flatMap(id => {
      const t = tableById(id);
      return t.head.slice(1).map((verb, col) => ({ id: "v:f:" + verb, de: `du ${t.rows[1][col + 1]} · er ${t.rows[2][col + 1]} · ihr ${t.rows[4][col + 1]}`, en: `${verb}: du / er / ihr`, deFront: verb, hint: "du · er · ihr forms?" }));
    });
    decks = [
      { key: "words", group: "Vocabulary", label: "All 200 A1 words", cards: wordCards() },
      { key: "nouns", group: "Vocabulary", label: "60 nouns with articles", cards: nounCards },
      ...usefulWordGroups.map(([title, list], i) => ({ key: "wg" + i, group: "Vocabulary by topic", label: title, cards: list.map(([de, en]) => ({ id: "w:" + de, de, en })) })),
      { key: "phr-a11", group: "Phrases", label: "A1.1 · Lessons 1–14", cards: phraseCards(course.slice(0, 14)) },
      { key: "phr-a12", group: "Phrases", label: "A1.2 · Lessons 15–20", cards: phraseCards(course.slice(14, 20)) },
      { key: "phr-a1p", group: "Phrases", label: "A1 exam bridge · Lessons 21–24", cards: phraseCards(course.slice(20, 24)) },
      { key: "phr-a2", group: "Phrases", label: "A2 · Lessons 25–36", cards: phraseCards(course.slice(24)) },
      { key: "pp", group: "Grammar", label: "Perfect tense: past participles", cards: perfekt },
      { key: "vf", group: "Grammar", label: "Verb forms: du · er · ihr", cards: verbForms },
      ...course.map((lesson, i) => ({ key: "l" + i, group: "Single lessons", label: `${i + 1}. ${lesson.title}`, cards: phraseCards([lesson]) }))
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
    if (!dues.length) return "Due cards are cards you have already learned and need to repeat. You have none yet, because you started today. They show up here automatically, starting tomorrow.";
    const days = Math.max(1, Math.ceil((Math.min(...dues) - Date.now()) / DAY));
    return `Nothing is due right now. Your next review cards appear here automatically in ${days === 1 ? "about a day" : days + " days"} — there is no separate due screen.`;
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

  function renderCards() {
    if (!decks.length) buildDecks();
    const deck = currentDeck();
    const stats = deckStats(deck);
    const groups = [...new Set(decks.map(d => d.group))];
    byId("view-cards").innerHTML = `
      <header class="view-head"><p class="eyebrow">Flashcards · Spaced repetition</p><h1>Flashcards</h1><p class="lead">Works like Anki: you see a card, try to remember the answer, flip it, and rate yourself honestly. Hard cards come back soon; easy ones only after days.</p></header>
      <div class="cards-layout">
      <div class="toolbar" id="cardsToolbar">
        <label class="field"><span>Deck</span><select id="deckSelect">${groups.map(g => `<optgroup label="${esc(g)}">${decks.filter(d => d.group === g).map(d => `<option value="${d.key}" ${d.key === deck.key ? "selected" : ""}>${esc(d.label)} (${d.cards.length})</option>`).join("")}</optgroup>`).join("")}</select></label>
        <div class="field"><span>Direction</span><div class="seg" role="group" aria-label="Direction"><button type="button" data-dir="de" class="${srs.dir === "de" ? "active" : ""}">DE → EN</button><button type="button" data-dir="en" class="${srs.dir === "en" ? "active" : ""}">EN → DE</button></div></div>
        <label class="field"><span>New cards / day</span><select id="newPerDay">${[5, 10, 15, 20, 30, 50].map(n => `<option ${n === srs.newPerDay ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      </div>
      <div class="srs-counts" aria-live="polite"><span class="count new"><b>${stats.newToday}</b> new</span><span class="count learn" title="Cards you saw today that come back within minutes"><b>${stats.learning}</b> learning</span><span class="count due" title="Cards you already learned that are ready to repeat today"><b>${stats.due}</b> due</span><span class="count mature"><b>${stats.mature}</b>/${stats.total} mastered</span></div>
      <div id="cardStage"></div>
      <details class="help-box"><summary>How does this work?</summary><ol><li>Read the front of the card and say the answer <b>out loud</b>.</li><li>Flip the card (tap it, or press space) and compare.</li><li>Rate yourself: <b>Again</b> = wrong, <b>Hard</b> = remembered with effort, <b>Good</b> = correct, <b>Easy</b> = instant. Keys 1–4.</li><li><b>Due</b> = cards you learned earlier that are ready to repeat. They appear automatically in this same stack, before new cards — there is no separate screen. On your first day it shows 0; the first due cards arrive the next day.</li><li>Come back every day for about 10 minutes — the <b>due</b> cards matter most. The time under each button shows when you will see the card next.</li></ol></details>
      </div>`;
    renderCardStage();
  }
  function renderCardStage() {
    const stage = byId("cardStage");
    if (!stage) return;
    activeCard = nextCard();
    cardFlipped = false;
    if (!activeCard) {
      const stats = deckStats(currentDeck());
      stage.innerHTML = `<div class="empty-state"><div class="empty-icon">🎉</div><h2>Done for today!</h2><p>${stats.fresh ? `${stats.fresh} new cards are still waiting in this deck.` : "You have seen every card in this deck."}</p><p class="subtle">${nextDueNote()}</p>${stats.fresh ? `<button class="button primary" type="button" data-more-new>Learn 10 more new cards</button>` : ""}</div>`;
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
    const tag = !s ? `<span class="card-tag new">new</span>` : s.learning ? `<span class="card-tag learn">learning</span>` : `<span class="card-tag due">review</span>`;
    return `
      <div class="flashcard ${cardFlipped ? "flipped" : ""}" id="flashcard" role="button" tabindex="0" aria-label="Flip card">
        <div class="flash-top">${tag}${frontIsGerman ? speakBtn(front) : ""}</div>
        <div class="flash-front ${frontIsGerman ? articleClass(front) : ""}">${esc(front)}</div>
        ${c.hint && frontIsGerman ? `<div class="flash-hint">${esc(c.hint)}</div>` : ""}
        ${cardFlipped ? `<div class="flash-divider"></div><div class="flash-back ${frontIsGerman ? "" : articleClass(c.de)}">${esc(frontIsGerman ? c.en : c.de)} ${frontIsGerman ? "" : speakBtn(c.de)}</div>${frontIsGerman && c.deFront ? `<div class="flash-sub">${esc(c.de)} ${speakBtn(c.de)}</div>` : ""}` : `<div class="flash-tap">Tap to flip</div>`}
      </div>
      ${cardFlipped ? `<div class="rate-row">${[[1, "Again", "again"], [2, "Hard", "hard"], [3, "Good", "good"], [4, "Easy", "easy"]].map(([r, label, cls]) => `<button class="rate ${cls}" type="button" data-rate="${r}"><b>${label}</b><small>${intervalLabel(s, r)}</small></button>`).join("")}</div>` : `<button class="button primary wide" type="button" data-flip>Show answer</button>`}
      <p class="kbd-hint">Space: flip · 1 – 4: rate</p>`;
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

  let practiceState = { tab: "luecken", gap: null, table: null, level: "medium", lesson: null, artikel: null };
  function renderPractice(sub, id) {
    const tab = ["luecken", "tabellen", "artikel"].includes(sub) ? sub : "luecken";
    practiceState.tab = tab;
    const el = byId("view-practice");
    el.innerHTML = `
      <header class="view-head"><p class="eyebrow">Write · Remember · Check</p><h1>Practice</h1><p class="lead">Type the missing words in sentences, complete the case and verb tables, and train der / die / das. Press <b>Check</b> to see your score — your best result for each exercise is saved.</p></header>
      <div class="tabs" role="tablist">${[["luecken", "✏️ Gaps"], ["tabellen", "▦ Tables"], ["artikel", "🎨 Articles"]].map(([k, l]) => `<a class="tab ${k === tab ? "active" : ""}" role="tab" aria-selected="${k === tab}" href="#/ueben/${k}">${l}</a>`).join("")}</div>
      <div id="practiceBody"></div>`;
    if (tab === "luecken") renderGapHome(id);
    if (tab === "tabellen") renderTableHome(id);
    if (tab === "artikel") renderArtikel();
  }

  function centerActiveChip(list) {
    const active = list?.querySelector(".active");
    if (active && list.scrollWidth > list.clientWidth) list.scrollLeft = active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2;
  }
  function scoreBadge(value) { return value ? `<span class="score-badge ${value >= 80 ? "good" : value >= 50 ? "mid" : "low"}">${value}%</span>` : `<span class="score-badge none">–</span>`; }

  function renderGapHome(id) {
    const cat = D.gaps.find(g => g.id === id);
    const isLesson = id && id.startsWith("stunde-");
    const body = byId("practiceBody");
    body.innerHTML = `
      <div class="chooser">
        <p class="chooser-label">Grammar topics</p>
        <div class="chip-grid">${D.gaps.map(g => `<a class="chip-card ${g.id === id ? "active" : ""}" href="#/ueben/luecken/${g.id}"><span class="chip-icon">${g.icon}</span><span class="chip-title">${esc(g.title)}</span>${scoreBadge(progress.gaps[g.id])}</a>`).join("")}</div>
        <p class="chooser-label">From your lessons (with a word bank)</p>
        <label class="field inline"><select id="gapLessonSelect"><option value="">Choose a lesson …</option>${course.map((l, i) => `<option value="${i}" ${isLesson && Number(id.slice(7)) === i ? "selected" : ""}>${i + 1}. ${esc(l.title)} ${progress.gaps["stunde-" + i] ? `· ${progress.gaps["stunde-" + i]}%` : ""}</option>`).join("")}</select></label>
      </div>
      <div id="gapExercise"></div>`;
    body.querySelectorAll(".chip-grid").forEach(centerActiveChip);
    if (cat) startGapExercise(cat.id, cat.title, sample(cat.items, Math.min(10, cat.items.length)).map(([s, hint]) => ({ s, hint })), false);
    else if (isLesson) startLessonGaps(Number(id.slice(7)));
    else byId("gapExercise").innerHTML = `<div class="empty-state small"><div class="empty-icon">✏️</div><p><b>How it works:</b> pick a grammar topic above. You get about 10 sentences with a missing word — type the correct German form. Tip: start with <b>sein &amp; haben</b> and <b>Präsens</b>.</p></div>`;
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
        <div class="exercise-head"><h2>${esc(title)}</h2><button class="button small" type="button" data-gap-new>🔀 New round</button></div>
        ${withBank ? `<div class="word-bank" aria-label="Word bank">${bank.map(w => `<button type="button" class="bank-word" data-bank="${esc(w)}">${esc(w)}</button>`).join("")}</div>` : `<p class="subtle"><b>Task:</b> type the missing German word in each gap. The hint in brackets shows the base verb, the rule, or what the gap asks for.</p>`}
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
    if (key) {
      const [bucket, id] = key.startsWith("table:") ? ["tables", key.slice(6)] : ["gaps", key];
      progress[bucket][id] = Math.max(score, progress[bucket][id] || 0);
      saveProgress();
    }
    const line = container.querySelector(".result-line");
    if (line) line.setAttribute("role", "status");
    if (line) line.innerHTML = `<b>${right} / ${total}</b> correct · ${score}% ${score === 100 ? "🎉 Perfect!" : score >= 80 ? "👍 Very good!" : score >= 50 ? "Keep going!" : "Study the corrections, then try a new round."}`;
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
    const table = D.tables.find(t => t.id === id) || null;
    const groups = [...new Set(D.tables.map(t => t.group))];
    byId("practiceBody").innerHTML = `
      <div class="chooser">${groups.map(g => `<p class="chooser-label">${g === "Kasus" ? "Cases &amp; articles" : "Verb conjugation"}</p><div class="chip-grid">${D.tables.filter(t => t.group === g).map(t => `<a class="chip-card ${t.id === id ? "active" : ""}" href="#/ueben/tabellen/${t.id}"><span class="chip-title">${esc(t.title)}</span>${scoreBadge(progress.tables[t.id])}</a>`).join("")}</div>`).join("")}</div>
      <div id="tableExercise">${table ? "" : `<div class="empty-state small"><div class="empty-icon">▦</div><p><b>How it works:</b> pick a table above and type the missing forms into the empty cells. Choose <b>Easy</b> (a few blanks), <b>Medium</b>, or <b>All</b> (everything blank). The case tables are the heart of A1 grammar.</p></div>`}</div>`;
    byId("practiceBody").querySelectorAll(".chip-grid").forEach(centerActiveChip);
    if (table) renderFillTable(table);
  }
  function renderFillTable(t) {
    const ratio = { easy: 0.35, medium: 0.65, all: 1 }[practiceState.level];
    const cells = t.rows.flatMap((row, r) => row.slice(1).map((_, c) => `${r}:${c + 1}`));
    const blanks = new Set(sample(cells, Math.max(1, Math.round(cells.length * ratio))));
    byId("tableExercise").innerHTML = `
      <section class="exercise" data-gap-key="table:${t.id}">
        <div class="exercise-head"><div><h2>${esc(t.title)}</h2><p class="subtle">${esc(t.note)}</p></div><div class="seg" role="group" aria-label="Difficulty">${["easy", "medium", "all"].map(l => `<button type="button" data-level="${l}" class="${practiceState.level === l ? "active" : ""}">${l[0].toUpperCase() + l.slice(1)}</button>`).join("")}</div></div>
        <div class="table-wrap"><table class="fill-table"><thead><tr>${t.head.map(h => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((row, r) => `<tr><th scope="row">${esc(row[0])}</th>${row.slice(1).map((cell, c) => blanks.has(`${r}:${c + 1}`) ? `<td class="blank"><input type="text" data-answers="${esc(cell)}" aria-label="${esc(row[0])}, ${esc(t.head[c + 1])}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></td>` : `<td>${esc(cell.split("|")[0])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
        <div class="sticky-actions">${umlautBar()}<div class="action-row"><button class="button primary" type="button" data-gap-check>Check</button><button class="button" type="button" data-gap-reveal>Show answers</button><button class="button" type="button" data-table-new>🔀 New blanks</button></div><p class="result-line" aria-live="polite"></p></div>
      </section>`;
  }

  function nounPool() {
    const fromWords = usefulWordGroups.flatMap(([, list]) => list).filter(([de]) => /^(der|die|das) [A-ZÄÖÜ]/.test(de)).map(([de, en]) => [de.split(" ")[0], de.slice(4), en]);
    return uniqBy([...fromWords, ...D.nouns], ([a, n]) => a + n);
  }
  function renderArtikel() {
    const body = byId("practiceBody");
    if (!practiceState.artikel) {
      body.innerHTML = `<section class="exercise artikel-intro"><div class="empty-icon">🎨</div><h2>Article trainer</h2><p>You will see 20 nouns from the A1 vocabulary list. Tap the correct article — <b class="art-der">der</b>, <b class="art-die">die</b> or <b class="art-das">das</b> — as quickly as you can. Nouns you get wrong are listed at the end so you can review them.</p><p class="subtle">Best score: ${progress.artikel ? progress.artikel + " / 20" : "none yet"}</p><button class="button primary" type="button" data-artikel-start>Start</button></section>`;
      return;
    }
    const s = practiceState.artikel;
    if (s.i >= s.items.length) {
      progress.artikel = Math.max(progress.artikel || 0, s.right); saveProgress();
      body.innerHTML = `<section class="exercise artikel-intro"><div class="empty-icon">${s.right >= 17 ? "🏆" : s.right >= 12 ? "👍" : "💪"}</div><h2>${s.right} / ${s.items.length} correct</h2>${s.wrong.length ? `<p>Review these nouns:</p><div class="word-bank">${s.wrong.map(([art, n]) => `<span class="bank-word static art-${art}">${art} ${esc(n)}</span>`).join("")}</div>` : `<p>All correct — excellent!</p>`}<button class="button primary" type="button" data-artikel-start>Play again</button></section>`;
      return;
    }
    const [art, noun, en] = s.items[s.i];
    body.innerHTML = `
      <section class="exercise artikel-game">
        <div class="quiz-progress"><div style="width:${pct(s.i, s.items.length)}%"></div></div>
        <p class="subtle">${s.i + 1} / ${s.items.length} · ${s.right} correct</p>
        <div class="artikel-noun">${s.answered ? `<span class="art-${art}">${art}</span> ` : "___ "}${esc(noun)}</div>
        <p class="artikel-en">${esc(en)}</p>
        <div class="artikel-buttons">${["der", "die", "das"].map(x => `<button type="button" class="art-btn art-${x} ${s.answered ? (x === art ? "correct" : x === s.answered ? "wrong" : "dim") : ""}" data-artikel="${x}" ${s.answered ? "disabled" : ""}>${x}</button>`).join("")}</div>
        ${s.answered ? `<button class="button primary wide" type="button" data-artikel-next>Next →</button>` : ""}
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
    const questions = unitQuizLessons.slice(from, to + 1).flat().map(([prompt, answer, explain, distractors, alternateOrders = []]) => {
      if (distractors) return mcQ("In context", esc(prompt), answer, distractors, esc(explain));
      const question = { type: "written", section: "Fill the gap", prompt: esc(prompt), answer, explain: esc(explain) };
      const words = tileWords(answer);
      if (words.length === 1) return question;
      const acceptedOrders = new Map([answer, ...alternateOrders].map(text => [tileWords(text).join(" "), text]));
      const tiles = shuffle(words);
      // Short questions can shuffle into a correct order by chance.
      for (let i = 0; i < tiles.length && acceptedOrders.has(tiles.join(" ")); i++) {
        tiles.push(tiles.shift());
      }
      return { ...question, type: "tiles", section: "Build the sentence", tiles, acceptedOrders };
    });
    return ["mc", "tiles", "written"].flatMap(type => shuffle(questions.filter(q => q.type === type)));
  }


  const unitQuizKey = u => `unit${u}-applied`;
  function startUnitQuiz(u) {
    startQuiz(unitQuizKey(u), `Einheit ${u + 1}`, unitQuestions(u), { unit: u });
  }

  function vocabQuestions() {
    const groups = usefulWordGroups;
    return Array.from({ length: 20 }, (_, i) => {
      const [, list] = groups[Math.floor(Math.random() * groups.length)];
      const [de, en] = list[Math.floor(Math.random() * list.length)];
      return i % 2
        ? mcQ("Vocabulary", `What does <span class="q-big">${esc(de)}</span> mean?`, en, distract(list.map(w => w[1]), en), "", { sayPrompt: de })
        : mcQ("Vocabulary", `How do you say <span class="q-big">${esc(en)}</span> in German?`, de, distract(list.map(w => w[0]), de), "", { say: de });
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
    if (window.A1Exam?.render(sub)) { quiz = null; return; }
    if (quiz && sub === "laufend") return renderQuizQuestion();
    quiz = null;
    const best = k => progress.quiz[k];
    const examBest = window.A1Exam?.best() || 0;
    byId("view-quiz").innerHTML = `
      <header class="view-head"><p class="eyebrow">Test · Review · Exam prep</p><h1>Test &amp; A1 exam</h1><p class="lead">Prepare for Goethe-Zertifikat A1: Start Deutsch 1 with full mock exams and targeted training, or review four lessons at a time.</p>
        <div class="action-row"><button class="button" type="button" data-jump-to-units>Jump to unit quizzes ↓</button></div>
      </header>
      <section class="feature-grid">
        <a class="feature-card accent" href="#/test/pruefung"><span class="feature-icon">🎓</span><b>A1 mock exam</b><span>All four modules, built and scored like Goethe Start Deutsch 1: 15 listening items, 15 reading items, a form, a message and speaking.</span>${examBest ? `<span class="feature-score">Best: ${examBest} / 100</span>` : `<span class="feature-score">Not taken yet</span>`}</a>
        <a class="feature-card" href="#/test/training"><span class="feature-icon">🎯</span><b>Train single parts</b><span>One exam part at a time, such as Hören Teil 2 or Lesen Teil 3, with instant feedback and transcripts.</span></a>
        <a class="feature-card" href="#/test/zahlen"><span class="feature-icon">🔢</span><b>Numbers &amp; spelling</b><span>Phone numbers, prices, times like <i lang="de">halb acht</i>, and the German alphabet. These are where most points get lost.</span></a>
        <a class="feature-card" href="#/test/a1"><span class="feature-icon">📘</span><b>Exam guide</b><span>How the exam works, how it’s scored and where candidates lose points.</span></a>
        <a class="feature-card" href="#/test/sprechen"><span class="feature-icon">🗣️</span><b>Speaking practice</b><span>Self-introduction, topic cards, picture cards and partner questions. Record yourself and compare.</span></a>
        <a class="feature-card" href="#/test/schreiben"><span class="feature-icon">✉️</span><b>Writing practice</b><span>Eight short-message tasks, formal and informal, with clickable phrases and the official rubric.</span></a>
      </section>
      <div class="action-row"><a class="button primary" href="#/test/mini">⚡ 15-min Mini-Prüfung</a><a class="button" href="#/test/uhrzeit">🕐 What’s the hour?</a><button class="button" type="button" data-start-vocab>Vocabulary sprint${best("vocab") ? ` · ${best("vocab")}%` : ""}</button><button class="button" type="button" data-start-grammar>Grammar drill</button><a class="button" href="${goetheSamples}" target="_blank" rel="noopener">Official Goethe sample exams ↗</a></div>
      <h2 class="section-title" id="unitQuizzes" tabindex="-1">Unit quizzes</h2>
      <p class="subtle">Choose replies, tap words to build German sentences, and type short missing words. Each quiz covers all four lessons. For the A1 exam, units 1–6 matter most.</p>
      <div class="unit-grid">${UNITS.map(({ u, from, to, level }) => `<button class="unit-card ${level.startsWith("A2") ? "a2" : ""}" type="button" data-start-unit="${u}"><span class="unit-level">${level}</span><b>Unit ${u + 1}</b><span class="unit-range">Lessons ${from + 1}–${to + 1}</span><span class="unit-titles">${course.slice(from, to + 1).map(l => l.icon).join(" ")}</span>${scoreBadge(best(unitQuizKey(u)))}${best("unit" + u) != null ? `<span class="unit-range">Previous format: ${esc(best("unit" + u))}%</span>` : ""}</button>`).join("")}</div>`;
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
  }
  function sentenceTiles(q) {
    return `
      <div class="quiz-tiles">
        <p id="tile-answer-label">Your answer</p>
        <div class="tile-row tile-answer" lang="de" role="group" aria-labelledby="tile-answer-label" data-tile-answer></div>
        <p id="tile-bank-label">Tap words to put them in order</p>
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
    const next = tile.nextElementSibling || tile.previousElementSibling;
    (adding ? answer : bank).append(tile);
    const check = group.querySelector("[data-tile-check]");
    check.disabled = bank.childElementCount > 0;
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
    const verdict = judge(chosen, [q.answer]);
    const ok = verdict !== "wrong";
    quiz.answered = true;
    if (ok) quiz.score += 1; else quiz.wrong.push({ q, chosen });
    field.disabled = true;
    field.classList.add(ok ? "is-ok" : "is-wrong");
    const model = `<b>${esc(q.answer)}</b>`;
    const message = ok
      ? (verdict === "ok" ? "Correct!" : `Correct form: ${model}`)
      : `The expected answer is: ${model}`;
    const explain = [judgeNote[verdict], q.explain].filter(Boolean).join(" ");
    showQuizFeedback(ok, message, explain);
  }
  function showQuizFeedback(ok, message, explain) {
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
      <header class="view-head"><p class="eyebrow">A1 grammar · explained simply</p><h1>Grammar</h1><p class="lead">16 short chapters with rules, tables, example sentences you can listen to, and typical mistakes. Each chapter ends with buttons that take you straight to matching exercises.</p>
        <div class="action-row"><button class="button" type="button" data-open-revision>📚 Reference: all tables, sentence lab &amp; 200 words</button></div></header>
      <div class="grammar-layout">
        <nav class="chapter-list" aria-label="Chapters">${chapters.map((ch, i) => `<a class="chapter-link ${i === index ? "active" : ""}" href="#/grammatik/${ch.id}" ${i === index ? 'aria-current="true"' : ""}><span class="chapter-num">${i + 1}</span><span>${esc(ch.title)}</span></a>`).join("")}</nav>
        <article class="chapter">
          <header class="chapter-head"><span class="chapter-icon">${c.icon}</span><div><p class="eyebrow">Chapter ${index + 1} · ${c.level}</p><h2>${c.title}</h2></div></header>
          <div class="callout key"><b>In short</b><p>${c.summary}</p></div>
          ${c.sections.map(s => `<section class="g-section"><h3>${s.h}</h3>${s.p ? `<p>${s.p}</p>` : ""}${s.table ? table(s.table) : ""}${s.examples ? `<ul class="example-list">${s.examples.map(([de, en]) => `<li><div><b>${esc(de)}</b><span>${esc(en)}</span></div>${speakBtn(de)}</li>`).join("")}</ul>` : ""}</section>`).join("")}
          ${c.mistakes ? `<section class="g-section"><h3>Common mistakes</h3><ul class="mistake-list">${c.mistakes.map(([wrong, right, why]) => `<li><span class="wrong">✗ ${esc(wrong)}</span><span class="right">✔ ${esc(right)}</span><span class="why">${esc(why)}</span></li>`).join("")}</ul></section>` : ""}
          ${c.tip ? `<div class="callout tip"><b>💡 Tip</b><p>${c.tip}</p></div>` : ""}
          <div class="practice-links"><p class="eyebrow">Practise this now</p><div class="action-row">${c.practice?.gaps ? `<a class="button primary" href="#/ueben/luecken/${c.practice.gaps}">✏️ Gap sentences</a>` : ""}${c.practice?.table ? `<a class="button" href="#/ueben/tabellen/${c.practice.table}">▦ Fill in the table</a>` : ""}${c.practice?.artikel ? `<a class="button" href="#/ueben/artikel">🎨 Article trainer</a>` : ""}</div></div>
          <nav class="pager">${prev ? `<a href="#/grammatik/${prev.id}">← ${esc(prev.title)}</a>` : "<span></span>"}${next ? `<a href="#/grammatik/${next.id}">${esc(next.title)} →</a>` : "<span></span>"}</nav>
        </article>
      </div>`;
    centerActiveChip(byId("view-grammar").querySelector(".chapter-list"));
    if (id) window.scrollTo({ top: 0 });
  }

  /* ================================================================ Start / dashboard */
  let homeShown = false;
  function renderStart() {
    if (!decks.length) buildDecks();
    const a1Done = state.complete.filter(i => i < A1_LESSONS).length;
    const words = decks[0].cards;
    const learned = words.filter(c => { const s = srs.cards[c.id]; return s && !s.learning; }).length;
    const dueAll = uniqBy(decks.flatMap(d => d.cards), c => c.id).filter(c => { const s = srs.cards[c.id]; return s && s.due <= Date.now(); }).length;
    const gapAvg = Math.round(D.gaps.reduce((sum, g) => sum + (progress.gaps[g.id] || 0), 0) / D.gaps.length);
    const tableAvg = Math.round(D.tables.reduce((sum, t) => sum + (progress.tables[t.id] || 0), 0) / D.tables.length);
    // Older saves may hold scores from the previous short skills check.
    const mockBest = Math.max(window.A1Exam?.best() || 0, ...progress.mock.filter(m => m.format === "skills").map(m => m.pct));
    const parts = [pct(a1Done, A1_LESSONS), pct(learned, words.length), Math.round((gapAvg + tableAvg) / 2), mockBest];
    const readiness = Math.round(parts[0] * 0.25 + parts[1] * 0.25 + parts[2] * 0.25 + parts[3] * 0.25);
    const nextLesson = course.findIndex((_, i) => !state.complete.includes(i)) >= 0 ? course.findIndex((_, i) => !state.complete.includes(i)) : 0;
    const weakest = [...D.gaps].sort((a, b) => (progress.gaps[a.id] || 0) - (progress.gaps[b.id] || 0))[0];
    const tile = (icon, label, value, sub, p, href) => `<a class="stat-tile" href="${href}"><span class="stat-icon">${icon}</span><span class="stat-label">${label}</span><b class="stat-value">${value}</b><span class="stat-sub">${sub}</span><span class="meter"><span style="width:${p}%"></span></span></a>`;
    byId("view-start").innerHTML = `
      <section class="start-hero" aria-labelledby="startTitle">
        <div class="sign">
          <div class="sign-copy"><h1 id="startTitle">Hallo, Motia!</h1><p class="sign-sub" lang="de">Ziel: Goethe-Zertifikat A1</p></div>
          <div class="readiness" aria-label="A1 study progress ${readiness}%"><div class="ring big" style="--p:${readiness}"><span>${readiness}%</span></div><p>on the way to A1</p></div>
        </div>
        <div class="start-actions">
          <p>A little every day: one speaking lesson, a few flashcards, one exercise.</p>
          <div class="action-row"><a class="button primary" href="#/karten">Review flashcards${dueAll ? ` (${dueAll} due)` : ""}</a><button class="button" type="button" data-go-lesson="${nextLesson}">Continue with lesson ${nextLesson + 1}</button></div>
        </div>
      </section>
      <section class="stat-grid">
        ${tile("🗣️", `A1 lessons (1–${A1_LESSONS})`, `${a1Done}/${A1_LESSONS}`, "conversation lessons completed", parts[0], "#/stunden")}
        ${tile("🃏", "Words learned", `${learned}/${words.length}`, `${dueAll} cards due today`, parts[1], "#/karten")}
        ${tile("✏️", "Exercises", `${parts[2]}%`, "average of gap sentences &amp; tables", parts[2], "#/ueben")}
        ${tile("🎓", "A1 mock exam", mockBest ? `${mockBest}` : "–", "best score of 100 · pass = 60", parts[3], "#/test/pruefung")}
      </section>
      <h2 class="section-title">Your plan for today</h2>
      <ol class="today-plan">
        <li><a href="#/karten"><span>1</span><div><b>10 minutes of flashcards</b><small>Due cards first, then new words.</small></div></a></li>
        <li><button type="button" data-go-lesson="${nextLesson}"><span>2</span><div><b>Lesson ${nextLesson + 1}: ${esc(course[nextLesson].title)}</b><small>Read the phrases out loud and act out the dialogue.</small></div></button></li>
        <li><a href="#/ueben/luecken/${weakest.id}"><span>3</span><div><b>Gap sentences: ${esc(weakest.title)}</b><small>Your weakest grammar topic so far.</small></div></a></li>
        <li><a href="#/test/zahlen"><span>4</span><div><b>5 minutes: numbers, times &amp; spelling</b><small>The most common source of lost points in Hören.</small></div></a></li>
        <li><a href="#/test/pruefung"><span>5</span><div><b>Once a week: A1 mock exam or one exam part</b><small>Measure your progress against the 60-point pass mark.</small></div></a></li>
      </ol>
      <h2 class="section-title">What the A1 exam looks like</h2>
      <section class="exam-grid">${D.examInfo.map(([icon, title, time, text]) => `<article class="exam-part"><span class="exam-icon">${icon}</span><div><b>${title}</b> <span class="subtle">${time}</span><p>${text}</p></div></article>`).join("")}</section>
      <p class="subtle center">Each module counts 25 points. You pass with 60 of 100 points and must take all four modules. <a href="#/test/a1">Read the exam guide</a>. Your practice progress is saved in this browser.</p>`;
    byId("view-start").classList.toggle("start-anim", !homeShown);
    homeShown = true;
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
    if (t.closest("[data-dir]")) { srs.dir = t.closest("[data-dir]").dataset.dir; saveSrs(); renderCards(); return; }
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
    if (event.target.id === "deckSelect") { srs.deck = event.target.value; lastCardId = null; saveSrs(); renderCards(); }
    if (event.target.id === "newPerDay") { srs.newPerDay = Number(event.target.value); saveSrs(); renderCards(); }
    if (event.target.id === "gapLessonSelect" && event.target.value !== "") go(`#/ueben/luecken/stunde-${event.target.value}`);
  });
  document.addEventListener("keydown", event => {
    if (byId("revisionDialog")?.open) return;
    const typing = event.target.matches?.("input, textarea, select");
    if (typing && event.key === "Enter" && event.target.matches("input[data-answers], [data-field]")) {
      event.preventDefault();
      const scope = event.target.closest(".exercise, .quiz-card");
      const inputs = [...scope.querySelectorAll("input[data-answers], [data-field]")];
      const next = inputs[inputs.indexOf(event.target) + 1];
      if (next) next.focus(); else scope.querySelector("[data-gap-check], [data-form-check]")?.click();
      return;
    }
    if (typing || event.metaKey || event.ctrlKey || event.altKey) return;
    if (currentView === "karten" && activeCard) {
      if ((event.key === " " || event.key === "Enter") && !cardFlipped) { event.preventDefault(); flipCard(); }
      else if (cardFlipped && ["1", "2", "3", "4"].includes(event.key)) rateCard(Number(event.key));
      else if (cardFlipped && event.key === " ") { event.preventDefault(); rateCard(3); }
    }
    if (currentView === "test" && quiz && !quiz.answered && quiz.questions[quiz.i]?.options) {
      const n = "abcd1234".indexOf(event.key.toLowerCase()) % 4;
      if (n >= 0 && n < quiz.questions[quiz.i].options.length) answerOption(n);
    }
  });

  /* ================================================================ In-page picker
     Replaces the browser's native <select> popup (which some browsers draw in the wrong place,
     unstyled) with a sheet inside the page. The <select> stays in the DOM as the source of truth. */
  const PICKABLE = "#mobileSelect, #deckSelect, #newPerDay, #gapLessonSelect";
  const iosNativePicker = "ongesturestart" in window; // Safari's wheel picker is already good: leave it alone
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
  route();
})();
