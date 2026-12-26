/* Wortbahn — the route through one lesson: warm-up, words, scene, grammar check, game, speaking, writing, Germany.
   Order: meet the German in use first, then the rule, then produce it. Each step gets a tick when it has been done.
   Data: LESSON_EXTRA (lesson-extra.js, and the same fields in lessons-s-bahn.js), course, LessonPlay, speak.js results.
   Relies on shared globals: course, lessonIndex, speakGerman, canSpeak. */
window.LessonSteps = (() => {
  const { esc, icon, shuffle, read, write, hit } = window.UI;
  const $ = id => document.getElementById(id), STORE = "sprechen-lesson-steps-v1", TEXTS = "sprechen-writing-v1";
  const saved = read(STORE, {}), texts = read(TEXTS, {});
  const STEPS = [["warm", "Warm-up", "stepWarm"], ["words", "Words", "stepWords"], ["scene", "Scene", "stepScene"], ["grammar", "Grammar", "stepGrammar"], ["play", "Game", "lessonPlay"], ["speak", "Speaking", "stepSpeak"], ["write", "Writing", "stepWrite"]];
  const pairs = text => text.split("|").map(p => p.split("="));
  const say = de => canSpeak ? `<button class="icon-btn" type="button" data-say="${esc(de)}" aria-label="Listen: ${esc(de)}">${icon("sound")}</button>` : "";
  const noun = de => { const m = /^(der|die|das) (.+)$/.exec(de); return m ? `<i class="art ${m[1]}">${m[1]}</i> ${esc(m[2])}` : esc(de); };
  let i = 0, x = null;

  /* ---------------------------------------------------------------- ticks */
  const done = step => step === "play" ? Boolean(read("sprechen-lesson-play-v1", {})[i]) : Boolean(saved[i]?.[step]) || (step === "speak" && read("sprechen-speak-v1", { roles: {} }).roles?.[i] != null);
  function finish(step) {
    if (saved[i]?.[step]) return;
    (saved[i] ||= {})[step] = 1; write(STORE, saved); nav();
  }
  function nav() {
    const steps = STEPS.filter(([key]) => key !== "warm" || i > 0);
    $("lessonSteps").innerHTML = steps.map(([key, label, target]) => `<li class="${done(key) ? "done" : ""}"><button type="button" data-step="${target}"><i aria-hidden="true">${done(key) ? icon("check") : ""}</i>${label}${done(key) ? '<span class="sr-only">, done</span>' : ""}</button></li>`).join("");
  }

  /* ---------------------------------------------------------------- a question with options: right or wrong at once, with the reason */
  const why = (q, ok) => q.why ? esc(q.why) : ok ? "" : `The right answer is marked.${canSpeak ? " Listen once more for it." : ""}`;
  const question = (q, k, group, german) => `<div class="quick" data-quick="${group}"><p class="quick-q"${german ? ' lang="de"' : ""}>${esc(q.q)}</p><div class="lp-options">${q.options.map(o => `<button class="lp-option" type="button" data-pick="${k}"${q.german ? ' lang="de"' : ""}>${esc(o)}</button>`).join("")}</div><div class="hold"><p class="lp-explain learn ghost" aria-hidden="true"><b>Not quite.</b> ${why(q, false)}</p><div class="quick-why" aria-live="polite"></div></div></div>`;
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
    $("sceneQuiz").innerHTML = ask("scene", x.q.map(([q, right, ...wrong]) => ({ q, right, german: i >= 14, options: shuffle([right, ...wrong]) })), i >= 14);
  }
  function traps() {
    $("trapQuiz").innerHTML = ask("grammar", x.traps.map(([right, wrong, why]) => ({ q: "", right, why, german: true, options: shuffle([right, wrong]) })));
  }
  function writing() {
    const [task, model] = x.write;
    $("writeTask").textContent = task; $("writeText").value = texts[i] || ""; $("writeModel").hidden = true;
    $("writeModel").innerHTML = `<h3>One way to write it</h3><p lang="de">${esc(model)} ${say(model)}</p><p class="subtle">Yours can be quite different. Compare three things: is every point there, is the verb in the right place, do nouns have a capital letter?</p>`;
    count();
  }
  const count = () => { const n = ($("writeText").value.match(/[\p{L}\d]+/gu) || []).length; $("writeCount").textContent = `${n} ${n === 1 ? "word" : "words"}`; $("writeShow").disabled = n < 5; };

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
    if ((b = on("[data-step]"))) { const el = $(b.dataset.step); el.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); el.querySelector("h2")?.setAttribute("tabindex", "-1"); el.querySelector("h2")?.focus({ preventScroll: true }); }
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
    box.querySelector(".quick-why").innerHTML = `<p class="lp-explain ${ok ? "ok" : "learn"}"><b>${ok ? "Right." : "Not quite."}</b> ${why(q, ok)}</p>`;
    if (!ok && box.dataset.quick === "grammar") window.Mistakes.missTrap(i, k);
    hit(1); group.left.delete(k);
    if (!group.left.size) finish(box.dataset.quick);
  }
  $("writeText").addEventListener("input", () => { texts[i] = $("writeText").value; write(TEXTS, texts); count(); });
  return { mount, nav };
})();
