/* Wortbahn — "Üben & verstehen": a short interactive round inside every lesson.
   Built from the lesson’s own material: phrases (listening, meaning, memory game), the dialogue
   (what comes next?), lesson gaps and the lesson’s unit-quiz items (choices, sentence tiles, typing).
   Principle: the goal is to understand, not to be right. Every answer shows an explanation,
   a wrong choice also explains what the chosen option means, and missed rounds come back once.
   Relies on globals from index.html: course, grammarTopics, speakGerman, canSpeak, lessonIndex;
   and lessonGaps (lesson-gaps.js), unitQuizLessons (unit-quiz-data.js). */
window.LessonPlay = (() => {
  const STORE = "sprechen-lesson-play-v1";
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const plain = html => String(html).replace(/<[^>]+>/g, "");
  const fold = s => String(s).trim().toLowerCase().replace(/[.!?]$/, "").replace(/\s+/g, " ").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
  const words = text => text.toLocaleLowerCase("de").replace(/[.,!?;:]/g, "").split(/\s+/).filter(Boolean);
  const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };
  const save = data => { try { localStorage.setItem(STORE, JSON.stringify(data)); } catch { /* storage unavailable */ } };
  const audio = () => typeof canSpeak !== "undefined" && canSpeak;
  const say = text => { if (audio()) speakGerman([plain(text)], `#lessonPlay [data-lp-say="${CSS.escape(text)}"]`); };
  const sayBtn = text => audio() ? `<button class="icon-btn" type="button" data-lp-say="${esc(text)}" aria-label="Listen: ${esc(text)}">${UI.icon("sound")}</button>` : "";
  const umlauts = () => `<div class="umlaut-bar" aria-label="Special characters">${["ä", "ö", "ü", "ß"].map(ch => `<button type="button" data-insert="${ch}">${ch}</button>`).join("")}</div>`;

  /* Where each lesson connects to exam practice elsewhere on the site. */
  const EXAM_LINKS = {
    0: [["#/test/sprechen", "Speaking part 1: introduce yourself"]],
    2: [["#/test/zahlen", "Numbers & spelling trainer"]],
    3: [["#/test/sprechen", "Speaking part 1: introduce yourself"]],
    5: [["#/test/zahlen", "Practise times like halb acht"]],
    10: [["#/test/zahlen", "Prices and numbers by ear"]],
    11: [["#/test/training", "Listening: announcements at the station"]],
    12: [["#/test/zahlen", "Dates by ear: am dritten Mai"]],
    13: [["#/test/sprechen", "Speaking parts 1–3"]],
    17: [["#/test/training", "Listening part 3: phone messages"]],
    18: [["#/test/sprechen", "Speaking part 3: requests"]],
    20: [["#/test/training", "Listening parts 2 and 3"], ["#/test/zahlen", "Phone numbers by ear"]],
    21: [["#/test/training", "Reading part 3: signs"]],
    22: [["#/test/schreiben", "Writing practice with the rubric"]],
    23: [["#/test/sprechen", "Speaking parts 2 and 3"]],
    44: [["#/test/a2", "A2 practice set: reading"]],
    45: [["#/test/a2", "A2 practice set: listening"]],
    46: [["#/test/a2", "A2 practice set: writing"]],
    47: [["#/test/a2", "A2 practice set: speaking"]]
  };

  let st = null;
  const el = () => document.getElementById("lessonPlay");

  /* ---------------------------------------------------------------- building the rounds */
  function buildRounds(index) {
    const lesson = course[index];
    const phrases = lesson.phrases;
    const rounds = [];
    const meaning = de => (phrases.find(([g]) => g === de) || lesson.dialogue.map(([, g, e]) => [g, e]).find(([g]) => g === de) || [, ""])[1];
    const others = (list, keep, n) => shuffle(list.filter(x => x !== keep)).slice(0, n);

    const [p1, p2] = shuffle(phrases.map((_, i) => i)).slice(0, 2).map(i => phrases[i]);
    if (p1) rounds.push({ type: "listen", de: p1[0], en: p1[1], options: shuffle([p1[1], ...others(phrases.map(p => p[1]), p1[1], 2)]), answer: p1[1] });

    const quiz = (typeof unitQuizLessons !== "undefined" && unitQuizLessons[index]) || [];
    const gaps = (typeof lessonGaps !== "undefined" && lessonGaps[index]) || [];
    const quizRounds = quiz.map(([prompt, answer, explain, distractors, alt = []]) => {
      if (distractors) return { type: "choice", prompt, answer, explain, options: shuffle([answer, ...distractors]) };
      if (words(answer).length > 1) {
        const accepted = [answer, ...alt].map(a => words(a).join(" "));
        let tiles = shuffle(words(answer));
        for (let i = 0; i < tiles.length && accepted.includes(tiles.join(" ")); i++) tiles.push(tiles.shift());
        return { type: "tiles", prompt, answer, explain, tiles, accepted };
      }
      return { type: "type", prompt, answer, also: alt, explain };
    });
    const gapRounds = gaps.map(([sentence, en]) => {
      const m = /^(.*)\[(.+?)\](.*)$/.exec(sentence);
      return m && { type: "gap", before: m[1], word: m[2], after: m[3], full: m[1] + m[2] + m[3], en };
    }).filter(Boolean);

    if (quizRounds[0]) rounds.push(quizRounds[0]);
    if (gapRounds[0]) rounds.push(gapRounds[0]);
    if (quizRounds[1]) rounds.push(quizRounds[1]);
    if (p2) rounds.push({ type: "pick-de", de: p2[0], en: p2[1], options: shuffle([p2[0], ...others(phrases.map(p => p[0]), p2[0], 2)]), answer: p2[0] });
    if (gapRounds[1]) rounds.push(gapRounds[1]);

    const turns = lesson.dialogue;
    if (turns.length >= 4) {
      const at = 1 + Math.floor(Math.random() * (turns.length - 2));
      const prev = turns[at - 1], next = turns[at];
      const pool = turns.filter((t, i) => i !== at && i !== at - 1).map(t => t[1]);
      rounds.push({ type: "next", prev: prev[1], prevEn: prev[2], answer: next[1], answerEn: next[2], options: shuffle([next[1], ...shuffle(pool).slice(0, 2)]), meaning });
    }
    // One noun without its article, and one short phrase written from hearing.
    const vocab = LESSON_EXTRA[index].words.split("|").map(p => p.split("=")), nouns = vocab.filter(([de]) => /^(der|die|das) /.test(de) && !/^die (Eltern|Geschwister|Großeltern|Augen|Unterlagen|Nachrichten)$/.test(de));
    const [noun] = shuffle(nouns);
    if (noun) rounds.push({ type: "choice", prompt: `der, die or das? ___ ${noun[0].slice(4)} (${noun[1]})`, answer: noun[0].slice(0, 3), options: ["der", "die", "das"], explain: `${noun[0]} = ${noun[1]}. Learn the article as part of the word.`, sayRight: noun[0] });
    const [dictation] = shuffle(phrases.filter(([de]) => de.split(" ").length >= 3 && de.length < 34 && !/[,/…:–—()]|[.!?] ./.test(de)));
    if (dictation && audio()) rounds.push({ type: "type", heard: true, prompt: "Listen and write what you hear.", answer: dictation[0], explain: `It means “${dictation[1]}”` });
    if (quizRounds[2]) rounds.push(quizRounds[2]);
    if (gapRounds[2]) rounds.push(gapRounds[2]);

    const pairs = [...shuffle(vocab).slice(0, 2), ...shuffle(phrases.filter(([de]) => de.length <= 42)).slice(0, 2)];
    if (pairs.length >= 3) rounds.push({ type: "memory", pairs });
    rounds.forEach((r, i) => { r.id = i; r.meaning = meaning; });
    return rounds;
  }

  /* ---------------------------------------------------------------- rendering */
  function mount(index) {
    if (!el()) return;
    st = { index, phase: "intro" };
    renderIntro();
  }

  function renderIntro() {
    el().style.minHeight = "";
    const lesson = course[st.index];
    const done = load()[st.index];
    const links = EXAM_LINKS[st.index] || [];
    el().innerHTML = `
      <div class="panel-head lp-head">
        <div><h2 id="lessonPlayTitle">Play this lesson</h2></div>
        ${done ? `<span class="lp-badge">Played ${done.times > 1 ? `${done.times}×` : "once"}</span>` : ""}
      </div>
      <p class="lp-lead">About 6 minutes of listening, writing, building sentences and a memory game, all with this lesson’s German. Every answer is explained, and anything tricky comes back once. Getting it right isn’t the point. Understanding is.</p>
      <ul class="lp-kinds" aria-label="What’s inside">
        <li>Listen</li><li>Build sentences</li><li>Fill gaps</li><li>What comes next?</li><li>der, die, das</li><li>Dictation</li><li>Memory</li>
      </ul>
      <div class="action-row"><button class="button primary" type="button" data-lp-start>Start${done ? " again" : ""}</button><a class="button" href="#/ueben/luecken/stunde-${st.index}">More gap sentences</a>${links.map(([href, label]) => `<a class="button" href="${href}">${esc(label)}</a>`).join("")}</div>`;
  }

  function start() {
    const rounds = buildRounds(st.index);
    keepHeight();
    st = { index: st.index, phase: "play", queue: rounds.map(r => r.id), rounds, retried: new Set(), firstTry: 0, learned: [], answered: false, total: rounds.length };
    renderRound();
    el().scrollIntoView({ block: "start", behavior: "smooth" });
  }

  // The game never gets shorter between rounds, so the rest of the lesson stays where it is.
  const keepHeight = () => { el().style.minHeight = `${el().offsetHeight}px`; };
  const current = () => st.rounds[st.queue[0]];
  const counter = () => {
    const finished = st.total - st.queue.filter(id => !st.retried.has(id)).length;
    return `<div class="lp-top"><span>Round ${Math.min(finished + 1, st.total)} of ${st.total}${st.retried.has(st.queue[0]) ? " · one more time" : ""}</span><button class="button small ghost" type="button" data-lp-stop>Stop</button></div>
      <div class="lp-progress" aria-hidden="true"><span style="width:${finished / st.total * 100}%"></span></div>`;
  };

  function renderRound() {
    const r = current();
    if (!r) return renderEnd();
    st.answered = false;
    st.tries = 0;
    let body = "";
    if (r.type === "listen") {
      body = `<p class="lp-task">Listen. What does it mean?</p>
        <div class="lp-listen">${audio() ? `<button class="listen-btn" type="button" data-lp-say="${esc(r.de)}" aria-label="Play German">▶</button><span class="subtle">Tap to hear it again</span>` : `<p class="lp-german" lang="de">${esc(r.de)}</p>`}</div>
        ${optionsHTML(r.options)}`;
    } else if (r.type === "pick-de") {
      body = `<p class="lp-task">How do you say this in German?</p><p class="lp-english">“${esc(r.en)}”</p>${optionsHTML(r.options, true)}`;
    } else if (r.type === "choice") {
      body = `<p class="lp-task">${esc(r.prompt)}</p>${optionsHTML(r.options, true)}`;
    } else if (r.type === "next") {
      body = `<p class="lp-task">What fits as the next line in the dialogue?</p>
        <div class="lp-bubble" lang="de">${esc(r.prev)} ${sayBtn(r.prev)}</div>
        <details class="lp-hint"><summary>What does that mean?</summary><p>${esc(r.prevEn)}</p></details>
        ${optionsHTML(r.options, true)}`;
    } else if (r.type === "gap") {
      body = `<p class="lp-task">Fill the gap.</p>
        <form class="lp-gap" data-lp-form lang="de"><span>${esc(r.before)}</span><input type="text" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Missing word" size="${Math.max(4, r.word.length + 1)}" data-lp-input><span>${esc(r.after)}</span></form>
        <p class="lp-english">“${esc(r.en)}”</p>
        ${umlauts()}
        <div class="action-row"><button class="button primary" type="button" data-lp-check>Check</button><button class="button ghost" type="button" data-lp-hint>Hint</button></div>`;
    } else if (r.type === "type") {
      body = `<p class="lp-task">${esc(r.prompt)}</p>${r.heard ? `<div class="lp-listen"><button class="listen-btn" type="button" data-lp-say="${esc(r.answer)}" aria-label="Play German">▶</button><span class="subtle">Tap to hear it again</span></div>` : ""}
        <form class="lp-gap" data-lp-form lang="de"><input type="text" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Your answer in German" data-lp-input class="wide"></form>
        ${umlauts()}
        <div class="action-row"><button class="button primary" type="button" data-lp-check>Check</button><button class="button ghost" type="button" data-lp-hint>Hint</button></div>`;
    } else if (r.type === "tiles") {
      body = `<p class="lp-task">${esc(r.prompt)}</p>
        <p class="lp-sub">Tap the words in the right order.</p>
        <div class="tile-row tile-answer lp-answer" lang="de" data-lp-answer aria-label="Your sentence"></div>
        <div class="tile-row" lang="de" data-lp-bank aria-label="Words">${r.tiles.map(w => `<button class="word-tile" type="button" data-lp-tile>${esc(w)}</button>`).join("")}</div>
        <div class="action-row"><button class="button primary" type="button" data-lp-check disabled>Check</button><button class="button ghost" type="button" data-lp-hint>Hint</button></div>`;
    } else if (r.type === "memory") {
      const cards = shuffle(r.pairs.flatMap(([de, en], i) => [{ pair: i, text: de, lang: "de" }, { pair: i, text: en, lang: "en" }]));
      st.memory = { cards, open: [], matched: new Set(), flips: 0 };
      body = `<p class="lp-task">Memory: match each German phrase with its meaning.</p><p class="lp-sub">Tap two cards. Matched pairs stay open and you hear the German.</p>
        <div class="lp-memory">${cards.map((c, i) => `<button class="lp-card" type="button" data-lp-card="${i}" aria-label="Hidden card"><span class="lp-card-back" aria-hidden="true">?</span><span class="lp-card-face" lang="${c.lang}">${esc(c.text)}</span></button>`).join("")}</div>`;
    }
    el().innerHTML = `${counter()}<div class="lp-round">${body}<div class="lp-feedback" aria-live="polite"></div></div>`;
    if (r.type === "tiles") UI.reserve(el().querySelector("[data-lp-answer]"), el().querySelector("[data-lp-bank]"));
    keepHeight();
    if (r.type === "listen" || r.heard) setTimeout(() => say(r.de || r.answer), 250);
    el().querySelector("[data-lp-input]")?.focus({ preventScroll: true });
  }

  function optionsHTML(options, german) {
    return `<div class="lp-options">${options.map((o, i) => `<button class="lp-option" type="button" data-lp-option="${i}" ${german ? 'lang="de"' : ""}><span class="ex-letter">${"abcd"[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>`;
  }

  /* ---------------------------------------------------------------- answering */
  function explainFor(r, ok, chosen) {
    const rule = grammarTopics[st.index];
    const parts = [];
    if (r.type === "listen") {
      parts.push(`<p><b lang="de">${esc(r.de)}</b> ${sayBtn(r.de)} means “${esc(r.en)}”.</p>`);
      if (!ok) { const de = course[st.index].phrases.find(([, e]) => e === chosen); if (de) parts.push(`<p class="lp-other">The meaning you picked, “${esc(chosen)}”, belongs to <i lang="de">${esc(de[0])}</i>.</p>`); }
    } else if (r.type === "pick-de") {
      parts.push(`<p><b lang="de">${esc(r.de)}</b> ${sayBtn(r.de)} = “${esc(r.en)}”.</p>`);
      if (!ok) parts.push(`<p class="lp-other"><i lang="de">${esc(chosen)}</i> means “${esc(r.meaning(chosen))}”.</p>`);
    } else if (r.type === "next") {
      parts.push(`<p><span lang="de">${esc(r.prev)}</span> → <b lang="de">${esc(r.answer)}</b> ${sayBtn(r.answer)}</p><p class="subtle">“${esc(r.prevEn)}” → “${esc(r.answerEn)}”</p>`);
      if (!ok) parts.push(`<p class="lp-other"><i lang="de">${esc(chosen)}</i> means “${esc(r.meaning(chosen))}”, which doesn’t answer the line before.</p>`);
    } else if (r.type === "gap") {
      parts.push(`<p><b lang="de">${esc(r.before)}<mark>${esc(r.word)}</mark>${esc(r.after)}</b> ${sayBtn(r.full)}</p><p class="subtle">“${esc(r.en)}”</p>`);
      if (rule) parts.push(`<details class="lp-rule"><summary>The rule behind it: ${esc(rule[0])}</summary><p>${UI.mark(rule[1])}</p></details>`);
    } else {
      if (r.type !== "choice" || !ok) parts.push(`<p><b lang="de">${esc(r.answer)}</b> ${sayBtn(r.answer)}</p>`);
      parts.push(`<p>${esc(r.explain)}</p>`);
    }
    return parts.join("");
  }

  function finishRound(ok, chosen, note = "") {
    UI.hit(1);
    const r = current();
    st.answered = true;
    if (ok && !st.retried.has(r.id) && st.tries === 0) st.firstTry += 1;
    if (!ok && !st.learned.includes(r)) st.learned.push(r);
    const missedBefore = st.retried.has(r.id);
    const head = ok ? (missedBefore ? "Now you’ve got it." : "Right!") : "Not quite. Here’s why:";
    el().querySelector(".lp-feedback").innerHTML = `
      <div class="lp-explain ${ok ? "ok" : "learn"}"><b class="lp-verdict">${head}</b>${note ? `<p>${esc(note)}</p>` : ""}${explainFor(r, ok, chosen)}
      ${!ok && !missedBefore ? `<p class="lp-again">This one comes back once at the end.</p>` : ""}</div>
      <button class="button primary wide" type="button" data-lp-next>Continue</button>`;
    keepHeight();
    el().querySelector("[data-lp-next]").focus({ preventScroll: true });
    st.lastOk = ok;
  }

  function next() {
    const id = st.queue.shift();
    if (!st.lastOk && !st.retried.has(id)) { st.retried.add(id); st.queue.push(id); }
    renderRound();
  }

  function chooseOption(i) {
    if (st.answered) return;
    const r = current();
    const chosen = r.options[i];
    const ok = chosen === r.answer;
    el().querySelectorAll("[data-lp-option]").forEach((b, j) => {
      b.disabled = true;
      if (r.options[j] === r.answer) b.classList.add("right");
      else if (j === i) b.classList.add("wrong");
    });
    if (r.type === "pick-de" || r.type === "next" || r.sayRight) say(r.sayRight || r.answer);
    finishRound(ok, chosen);
  }

  function checkTyped() {
    if (st.answered) return;
    const r = current();
    const input = el().querySelector("[data-lp-input]");
    const value = input.value.trim();
    if (!value) { input.focus(); return; }
    const wanted = r.type === "gap" ? r.word : r.answer;
    const target = [wanted, ...(r.also || [])].find(a => fold(a) === fold(value)) || wanted;
    const exact = value.replace(/[.!?]$/, "") === target.replace(/[.!?]$/, "");
    const close = fold(value) === fold(target);
    input.disabled = true;
    input.classList.add(close ? "is-ok" : "is-wrong");
    const note = !exact && close ? (value.toLowerCase() === target.toLowerCase() ? "Watch the capital letters: German nouns start with a capital." : "Almost: write ä, ö, ü or ß (or check the capitals).") : !close ? `You wrote „${value}“. The answer is „${target}“.` : "";
    say(r.type === "gap" ? r.full : r.answer);
    finishRound(close, value, note);
  }

  function hint() {
    const r = current();
    const box = el().querySelector(".lp-feedback");
    if (st.answered || !box) return;
    st.tries += 1;
    let text = "";
    if (r.type === "gap") text = `It starts with „${r.word[0]}“ and has ${r.word.length} letters.`;
    else if (r.type === "type") text = `It starts with „${r.answer[0]}“ and has ${r.answer.length} letters.`;
    else if (r.type === "tiles") text = `The sentence starts with „${words(r.answer)[0]}“.`;
    const rule = grammarTopics[st.index];
    box.innerHTML = `<div class="lp-explain hint"><b class="lp-verdict">Hint</b><p>${esc(text)}</p>${rule ? `<p class="subtle">Lesson rule: ${esc(rule[0])}</p>` : ""}</div>`;
  }

  function moveTile(tile) {
    if (st.answered) return;
    const answer = el().querySelector("[data-lp-answer]");
    const bank = el().querySelector("[data-lp-bank]");
    el().querySelector("[data-lp-check]").disabled = UI.moveTile(tile, answer, bank) > 0;
  }
  function checkTiles() {
    if (st.answered) return;
    const r = current();
    const chosen = [...el().querySelectorAll("[data-lp-answer] [data-lp-tile]")].map(b => b.textContent).join(" ");
    const ok = r.accepted.includes(chosen);
    el().querySelectorAll("[data-lp-tile]").forEach(b => { b.disabled = true; });
    el().querySelector("[data-lp-answer]").classList.add(ok ? "is-right" : "is-wrong");
    say(r.answer);
    finishRound(ok, chosen, ok ? "" : `Your order: „${chosen}“.`);
  }

  function flipCard(i) {
    const m = st.memory;
    const r = current();
    if (st.answered || m.matched.has(m.cards[i].pair) || m.open.includes(i) || m.open.length === 2) return;
    const buttons = el().querySelectorAll("[data-lp-card]");
    buttons[i].classList.add("open");
    buttons[i].setAttribute("aria-label", m.cards[i].text);
    m.open.push(i);
    if (m.open.length < 2) return;
    m.flips += 1;
    const [a, b] = m.open.map(k => m.cards[k]);
    const box = el().querySelector(".lp-feedback");
    if (a.pair === b.pair && a.lang !== b.lang) {
      m.matched.add(a.pair);
      m.open.forEach(k => buttons[k].classList.add("matched"));
      m.open = [];
      const [de, en] = r.pairs[a.pair];
      say(de);
      box.innerHTML = `<div class="lp-explain ok"><b class="lp-verdict">✓ Pair!</b><p><b lang="de">${esc(de)}</b> = “${esc(en)}”</p></div>`;
      if (m.matched.size === r.pairs.length) {
        const extra = m.flips - r.pairs.length;
        st.answered = true;
        st.lastOk = true;
        if (!st.retried.has(r.id)) st.firstTry += 1;
        box.innerHTML = `<div class="lp-explain ok"><b class="lp-verdict">✓ All pairs found${extra ? ` in ${m.flips} tries` : " without a single miss"}.</b>
          <ul class="lp-pairs">${r.pairs.map(([de, en]) => `<li><b lang="de">${esc(de)}</b> ${sayBtn(de)} <span>${esc(en)}</span></li>`).join("")}</ul></div>
          <button class="button primary wide" type="button" data-lp-next>Continue</button>`;
      }
    } else {
      const deCard = [a, b].find(c => c.lang === "de");
      const enCard = [a, b].find(c => c.lang === "en");
      const realEn = deCard ? r.pairs[deCard.pair][1] : "";
      box.innerHTML = `<div class="lp-explain learn"><b class="lp-verdict">Not a pair</b><p>${deCard && enCard ? `<i lang="de">${esc(deCard.text)}</i> means “${esc(realEn)}”, not “${esc(enCard.text)}”.` : "Pick one German card and one English card."}</p></div>`;
      setTimeout(() => {
        m.open.forEach(k => { buttons[k].classList.remove("open"); buttons[k].setAttribute("aria-label", "Hidden card"); });
        m.open = [];
      }, 1300);
    }
  }

  function renderEnd() {
    el().style.minHeight = "";
    const data = load();
    const prev = data[st.index];
    data[st.index] = { times: (prev?.times || 0) + 1, last: new Date().toISOString().slice(0, 10), firstTry: st.firstTry, total: st.total };
    save(data);
    window.LessonSteps?.nav();
    const learned = st.learned;
    const lesson = course[st.index];
    el().innerHTML = `
      <div class="lp-end">
        <h2>Done, ${st.firstTry === st.total ? "and everything clicked first time." : "and every round is now explained."}</h2>
        <p class="lp-lead">${st.firstTry} of ${st.total} rounds right on the first try. ${learned.length ? "These were new or tricky. Here they are once more, in short:" : "Nothing to repeat. Try the speaking task below next."}</p>
        ${learned.length ? `<ul class="lp-recap">${learned.map(r => `<li>${recap(r)}</li>`).join("")}</ul>` : ""}
        <div class="action-row"><button class="button primary" type="button" data-lp-start>Play again (new mix)</button><a class="button" href="#/ueben/luecken/stunde-${st.index}">More gap sentences</a>${(EXAM_LINKS[st.index] || []).map(([href, label]) => `<a class="button" href="${href}">${esc(label)}</a>`).join("")}</div>
        <p class="subtle">Next: the speaking task <i>${esc(lessonPlans[st.index]?.activity[0] || "")}</i> for “${esc(lesson.title)}”.</p>
      </div>`;
  }

  function recap(r) {
    if (r.type === "listen" || r.type === "pick-de") return `<b lang="de">${esc(r.de)}</b> ${sayBtn(r.de)} <span>${esc(r.en)}</span>`;
    if (r.type === "next") return `<span lang="de">${esc(r.prev)}</span> → <b lang="de">${esc(r.answer)}</b> ${sayBtn(r.answer)}`;
    if (r.type === "gap") return `<b lang="de">${esc(r.full)}</b> ${sayBtn(r.full)} <span>${esc(r.en)}</span>`;
    return `<b lang="de">${esc(r.answer)}</b> ${sayBtn(r.answer)} <span>${esc(r.explain)}</span>`;
  }

  /* ---------------------------------------------------------------- events */
  document.addEventListener("click", event => {
    const t = event.target;
    if (!t.closest?.("#lessonPlay")) return;
    const hit = sel => t.closest(sel);
    let b;
    if ((b = hit("[data-lp-say]"))) { say(b.dataset.lpSay); return; }
    if (hit("[data-lp-start]")) { start(); return; }
    if (hit("[data-lp-stop]")) { window.TTS?.stop(); mount(st.index); return; }
    if (!st || st.phase !== "play") return;
    if ((b = hit("[data-lp-option]"))) { chooseOption(Number(b.dataset.lpOption)); return; }
    if ((b = hit("[data-lp-tile]"))) { moveTile(b); return; }
    if ((b = hit("[data-lp-card]"))) { flipCard(Number(b.dataset.lpCard)); return; }
    if (hit("[data-lp-check]")) { if (current().type === "tiles") checkTiles(); else checkTyped(); return; }
    if (hit("[data-lp-hint]")) { hint(); return; }
    if (hit("[data-lp-next]")) { next(); el().querySelector(".lp-top")?.scrollIntoView({ block: "nearest" }); return; }
  });
  document.addEventListener("submit", event => {
    if (!event.target.matches?.("[data-lp-form]")) return;
    event.preventDefault();
    if (!st.answered) checkTyped();
    else next();
  });

  if (typeof lessonIndex !== "undefined") mount(lessonIndex);
  return { mount };
})();
