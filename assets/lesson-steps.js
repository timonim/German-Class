/* Wortbahn — the route through one lesson: warm-up, words, scene, grammar check, game, speaking, writing, Germany.
   Order: meet the German in use first, then the rule, then produce it. The page shows one step at a time (#/stunden/12/scene);
   #/stunden/12 is the start with the station and the list of steps. A step gets a tick when its task is done or the reader moves on.
   Data: LESSON_EXTRA (lesson-extra.js, and the same fields in lessons-s-bahn.js), course, LessonPlay, speak.js results.
   Relies on shared globals: course, lessonIndex, speakGerman, canSpeak. */
window.LessonSteps = (() => {
  const { esc, icon, shuffle, read, write, hit } = window.UI;
  const $ = id => document.getElementById(id), STORE = "sprechen-lesson-steps-v1", TEXTS = "sprechen-writing-v1";
  const saved = read(STORE, {}), texts = read(TEXTS, {});
  const STEPS = [["warm", "Warm-up", "stepWarm"], ["words", "Words", "stepWords"], ["phrases", "Phrases", "stepPhrases"], ["scene", "Scene", "stepScene"], ["grammar", "Grammar", "stepGrammar"], ["play", "Game", "lessonPlay"], ["speak", "Speaking", "stepSpeak"], ["write", "Writing", "stepWrite"]];
  const pairs = text => text.split("|").map(p => p.split("="));
  const say = de => canSpeak ? `<button class="icon-btn" type="button" data-say="${esc(de)}" aria-label="Listen: ${esc(de)}">${icon("sound")}</button>` : "";
  const noun = de => { const m = /^(der|die|das) (.+)$/.exec(de); return m ? `<i class="art ${m[1]}">${m[1]}</i> ${esc(m[2])}` : esc(de); };
  let i = 0, x = null, at = "";

  /* ---------------------------------------------------------------- ticks */
  const done = step => (step === "play" && Boolean(read("sprechen-lesson-play-v1", {})[i])) || Boolean(saved[i]?.[step]) || (step === "speak" && read("sprechen-speak-v1", { roles: {} }).roles?.[i] != null);
  function finish(step) {
    if (saved[i]?.[step]) return;
    (saved[i] ||= {})[step] = 1; write(STORE, saved); nav();
  }
  const list = () => STEPS.filter(([key]) => key !== "warm" || i > 0);
  const href = key => `#/stunden/${i + 1}${key ? `/${key}` : ""}`;
  const mark = key => `<i aria-hidden="true">${done(key) ? icon("check") : ""}</i>`;
  function nav() {
    const steps = list(), over = state.complete.includes(i), now = steps.findIndex(([key]) => key === at);
    $("lessonSteps").innerHTML = steps.map(([key, label]) => `<li class="${done(key) ? "done" : ""} ${key === at ? "now" : ""}"><a href="${href(key)}"${key === at ? ' aria-current="step"' : ""}>${mark(key)}${label}${done(key) ? '<span class="sr-only">, done</span>' : ""}</a></li>`).join("") + `<li class="${over ? "done" : ""} ${at === "finish" ? "now" : ""}"><a href="${href("finish")}"${at === "finish" ? ' aria-current="step"' : ""}><i aria-hidden="true">${over ? icon("check") : ""}</i>Finish</a></li>`;
    // The start of the lesson: one button that goes to the first open step, and what each step is about.
    const about = { warm: "A few sentences from earlier lessons", words: `${pairs(x.words).length} words for this lesson`, phrases: "Hear them, then say them out loud", scene: course[i].dialogueTitle, grammar: grammarTopics[i][0], play: "A mixed round, about 6 minutes", speak: lessonPlans[i].activity[0], write: "A short text of your own" };
    const open = steps.find(([key]) => !done(key)), begun = steps.some(([key]) => done(key));
    $("startButton").href = href(open ? open[0] : "finish"); $("startButton").innerHTML = `${!begun ? i ? "Start the warm-up" : "Start with words" : open ? `Continue with ${open[1].toLowerCase()}` : over ? "Look at the end again" : "Finish the lesson"} ${icon("exit")}`;
    $("lessonOverview").innerHTML = steps.map(([key, label]) => `<li class="${done(key) ? "done" : ""}"><a href="${href(key)}">${mark(key)}<span><b>${label}</b><small${key === "grammar" ? ' lang="de"' : ""}>${esc(about[key])}</small></span>${done(key) ? '<span class="sr-only">done</span>' : ""}${icon("next", "go-ic")}</a></li>`).join("");
    $("readFirst").hidden = i > 0 || begun || Boolean(window.Reading?.finished());
    if (!at) return;
    $("stepTop").innerHTML = `<h1 class="sr-only">${esc(course[i].title)}: ${at === "finish" ? "Finish" : steps[now][1]}</h1><a class="icon-btn" href="${href("")}" aria-label="All steps of this lesson">${icon("close")}</a><ol class="track" aria-label="${at === "finish" ? "All steps passed" : `Step ${now + 1} of ${steps.length}: ${steps[now][1]}`}">${steps.map(([key]) => `<li class="${key === at ? "now" : done(key) ? "ok" : ""}"></li>`).join("")}</ol>`;
    const before = at === "finish" ? steps[steps.length - 1] : steps[now - 1], after = steps[now + 1];
    $("stepNext").innerHTML = `<a class="button ghost" href="${href(before?.[0])}">${icon("back")} Back</a>${at === "finish" ? "" : `<a class="button big ${at === "play" && !done("play") ? "" : "primary"}" href="${href(after ? after[0] : "finish")}" data-next-step>${after ? `Next: ${after[1].toLowerCase()}` : "To the end"} ${icon("exit")}</a>`}`;
  }
  /* Shows one step. `fresh`: the lesson itself has just been opened. */
  function go(step = "", fresh = false) {
    at = step === "finish" || list().some(([key]) => key === step) ? step : "";
    const target = at === "finish" ? "stepFinish" : list().find(([key]) => key === at)?.[2];
    $("view-lessons").classList.toggle("stepping", Boolean(at));
    document.querySelectorAll(".lesson-shell > .panel").forEach(el => el.classList.toggle("on", el.id === target || (at === "finish" && el.matches(".lesson-note"))));
    $("arrivalReview").hidden = true;
    $("lessonArrival").hidden = true; $("lessonArrival").innerHTML = "";
    nav();
    if (fresh) return;
    window.TTS?.stop();
    window.scrollTo({ top: 0, behavior: "instant" });
    const heading = at ? $(target).querySelector("h2") : $("lessonTitle");
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
  }
  /* The lesson is finished: a train comes in, and the next stop is one tap away. */
  function arrive() {
    const next = course[i + 1], unit = UI.unitOf(i), box = $("lessonArrival"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.style.cssText = UI.skin(unit); box.className = `station home-station ${still ? "doors-open" : "arriving"}`; box.hidden = false;
    const first = i === 0 && !state.complete.includes(1);
    const recap = first ? 'Say it once more with your name. <b lang="de">Hallo, ich heiße … Wie heißt du?</b>'
      : `You can now ${esc(course[i].goals.join(", ").replace(/, ([^,]*)$/, " and $1"))}.`;
    box.innerHTML = `<canvas class="wall" aria-hidden="true"></canvas><div class="station-in">${UI.sign({ unit, to: `<span lang="de">${esc(course[i].title)}</span>`, title: `Lesson ${i + 1} finished`, sub: recap, level: 2 })}
      <a class="exit" href="${next && !first ? `#/stunden/${i + 2}` : "#/start"}"><span>${first ? "See my plan for tomorrow" : next ? `Next: <span lang="de">${esc(next.title)}</span>` : "Back to Today"}</span>${icon("exit")}</a></div><div class="train-run">${UI.train({ unit: next ? UI.unitOf(i + 1) : unit, dest: next ? next.title : course[i].title })}</div>`;
    $("arrivalReview").hidden = false;
    $("arrivalReview").innerHTML = `${first ? "<p>Tomorrow, try that greeting from memory. Then learn how to ask someone to repeat a sentence.</p>" : ""}
      <button type="button" class="button small" data-review-finish>Review the checklist</button>`;
    UI.wall(box.querySelector(".wall"), { unit, stop: i, mosaic: i + 1 });
    box.querySelector(".train").addEventListener("animationend", () => box.classList.add("doors-open"));
    window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    const heading = box.querySelector("h2"); heading.tabIndex = -1; heading.focus({ preventScroll: true });
    nav();
  }

  /* ---------------------------------------------------------------- a question with options: right or wrong at once, with the reason */
  // The line with the answer. A short reply only makes sense after its question.
  const proof = n => {
    const lines = course[i].dialogue, [who, de] = lines[n], before = lines[n - 1];
    return before && before[0] !== who && before[1].endsWith("?") && de.split(" ").length < 12 ? [before, lines[n]] : [lines[n]];
  };
  const why = q => q.why ? esc(q.why) : `<span lang="de">${q.proof.map(l => `„${esc(l[1])}“`).join(" ")}</span> <span class="subtle">${q.proof.map(l => esc(l[2])).join(" ")}</span>`;
  const question = (q, k, group, german) => `<div class="quick" data-quick="${group}">${q.q ? `<p class="quick-q"${german ? ' lang="de"' : ""}>${esc(q.q)}</p>` : ""}<div class="lp-options">${q.options.map(o => `<button class="lp-option" type="button" data-pick="${k}"${q.german ? ' lang="de"' : ""}>${esc(o)}</button>`).join("")}</div><div class="hold"><p class="lp-explain learn ghost" aria-hidden="true"><b>Look again.</b> ${why(q)}</p><div class="quick-why" aria-live="polite"></div></div></div>`;
  let bank = {};
  const ask = (group, list, german) => { bank[group] = { list, left: new Set(list.map((_, k) => k)) }; return list.map((q, k) => question(q, k, group, german)).join(""); };

  /* ---------------------------------------------------------------- sections */
  function warm() {
    $("stepWarm").hidden = i === 0;
    if (!i) return;
    // One phrase each from the last lesson, from three back and from seven back: spaced recall instead of rereading.
    const picks = [1, 3, 7].filter(b => i - b >= 0).map(b => { const from = i - b, [de, en] = shuffle(course[from].phrases.filter(p => !/…/.test(p[0])))[0]; return { de, en, from }; });
    $("warmBody").innerHTML = `<p>Say ${picks.length === 1 ? "this" : "these"} in German, out loud. Then check.</p><ul class="recall">${picks.map(p => `<li><div><b>${esc(p.en)}</b><small>Lesson ${p.from + 1}</small></div><button class="button small" type="button" data-recall aria-expanded="false">Check</button><p class="answer covered" lang="de"><span>${esc(p.de)}</span> ${say(p.de)}</p></li>`).join("")}</ul>`;
  }
  function words() {
    $("wordList").innerHTML = pairs(x.words).map(([de, en]) => `<li><span lang="de" class="w-de">${noun(de)}</span><button class="w-en" type="button" data-word disabled><span>${esc(en)}</span></button>${say(de)}</li>`).join("");
    $("wordList").classList.remove("test"); $("wordTest").textContent = "Cover the English";
  }
  function scene() {
    $("sceneAsk").textContent = x.ask; $("sceneAsk").lang = i >= 14 ? "de" : "en";
    $("dialogue").hidden = canSpeak; $("sceneText").hidden = !canSpeak; $("sceneText").textContent = "Show the text"; $("sceneText").setAttribute("aria-expanded", "false");
    $("sceneQuiz").innerHTML = ask("scene", x.q.map(([q, right, a, b, line]) => ({ q, right, proof: proof(line), german: i >= 14, options: shuffle([right, a, b]) })), i >= 14);
  }
  function traps() {
    $("trapQuiz").innerHTML = ask("grammar", x.traps.map(([right, wrong, why, second, cue = ""]) => ({ q: cue, right, why, german: true, options: shuffle([right, wrong, second]) })));
  }
  function writing() {
    const [task, model] = x.write;
    $("writeTask").textContent = task; $("writeText").value = texts[i] || ""; $("writeModel").hidden = true;
    $("writeModel").innerHTML = `<h3>One way to write it</h3><p lang="de">${esc(model)} ${say(model)}</p><p class="subtle">Yours can be quite different. Compare three things: is every point there, is the verb in the right place, do nouns have a capital letter?</p>`;
    count();
  }
  const count = () => { const n = ($("writeText").value.match(/[\p{L}\d]+/gu) || []).length; $("writeCount").textContent = `${n} ${n === 1 ? "word" : "words"}${n < 5 ? " · Write 5 to compare" : ""}`; $("writeShow").disabled = n < 5; };

  function mount(index) {
    i = index; x = window.LESSON_EXTRA[i]; bank = {};
    warm(); words(); scene(); traps(); writing();
    $("noteTitle").textContent = x.note[0]; $("noteText").textContent = x.note[1];
    nav();
  }

  /* ---------------------------------------------------------------- events */
  $("view-lessons").addEventListener("click", event => {
    const on = sel => event.target.closest(sel);
    let b;
    if (on("[data-review-finish]")) go("finish");
    else if (on("[data-next-step]")) finish(at);
    else if ((b = on("[data-recall]"))) {
      b.nextElementSibling.classList.remove("covered"); b.setAttribute("aria-expanded", "true"); b.disabled = true; hit(1);
      if (![...$("warmBody").querySelectorAll("[data-recall]")].some(n => !n.disabled)) finish("warm");
    }
    else if ((b = on("[data-pick]"))) pick(b);
    else if (on("#wordTest")) {
      const test = $("wordList").classList.toggle("test");
      $("wordList").querySelectorAll(".seen").forEach(n => n.classList.remove("seen"));
      $("wordList").querySelectorAll("[data-word]").forEach(n => { n.disabled = !test; if (test) n.setAttribute("aria-label", "Show the meaning"); else n.removeAttribute("aria-label"); });
      $("wordTest").textContent = test ? "Show the English" : "Cover the English";
      if (!test) finish("words");
    }
    else if ((b = on("[data-word]"))) {
      if (!$("wordList").classList.contains("test")) return;
      b.classList.add("seen"); b.removeAttribute("aria-label"); hit(1);
      if ($("wordList").querySelectorAll(".seen").length === $("wordList").children.length) finish("words");
    }
    else if (on("#sceneText")) { const show = $("dialogue").hidden; $("dialogue").hidden = !show; $("sceneText").textContent = show ? "Hide the text" : "Show the text"; $("sceneText").setAttribute("aria-expanded", show); }
    else if ((b = on(".turn [lang=de]"))) speakGerman([b.textContent]);
    else if (on("#writeShow")) { $("writeModel").hidden = false; hit(1); finish("write"); }
  });
  function pick(b) {
    const box = b.closest("[data-quick]"), group = bank[box.dataset.quick], k = Number(b.dataset.pick), q = group.list[k], ok = b.textContent === q.right;
    box.querySelectorAll("[data-pick]").forEach(o => { o.disabled = true; if (o.textContent === q.right) o.classList.add("right"); else if (o === b) o.classList.add("wrong"); });
    box.querySelector(".quick-why").innerHTML = `<p class="lp-explain ${ok ? "ok" : "learn"}"><b>${ok ? "You got it." : "Look again."}</b> ${why(q)}</p>`;
    if (!ok && box.dataset.quick === "grammar") window.Mistakes.missTrap(i, k);
    hit(1); group.left.delete(k);
    if (!group.left.size) finish(box.dataset.quick);
  }
  $("writeText").addEventListener("input", () => { texts[i] = $("writeText").value; write(TEXTS, texts); count(); });
  return { mount, nav, go, arrive };
})();
