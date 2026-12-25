/* Wortbahn — German keyboard trainer (#/test/tastatur) for exam centres that use laptops.
   "Simulate" reads the physical key (event.code) and types what a German keyboard would type,
   so it also works on an English or Hebrew layout. */
window.Keyboard = (() => {
  const { esc, hit, read, write, icon } = window.UI;
  const K = [
    [["Backquote", "^", "°"], ["Digit1", "1", "!"], ["Digit2", "2", '"'], ["Digit3", "3", "§"], ["Digit4", "4", "$"], ["Digit5", "5", "%"], ["Digit6", "6", "&"], ["Digit7", "7", "/"], ["Digit8", "8", "("], ["Digit9", "9", ")"], ["Digit0", "0", "="], ["Minus", "ß", "?"], ["Equal", "´", "`"]],
    [["KeyQ", "q", "Q", "@"], ["KeyW", "w"], ["KeyE", "e", "E", "€"], ["KeyR", "r"], ["KeyT", "t"], ["KeyY", "z"], ["KeyU", "u"], ["KeyI", "i"], ["KeyO", "o"], ["KeyP", "p"], ["BracketLeft", "ü"], ["BracketRight", "+", "*"]],
    [["KeyA", "a"], ["KeyS", "s"], ["KeyD", "d"], ["KeyF", "f"], ["KeyG", "g"], ["KeyH", "h"], ["KeyJ", "j"], ["KeyK", "k"], ["KeyL", "l"], ["Semicolon", "ö"], ["Quote", "ä"], ["Backslash", "#", "'"]],
    [["ShiftLeft", "⇧"], ["KeyZ", "y"], ["KeyX", "x"], ["KeyC", "c"], ["KeyV", "v"], ["KeyB", "b"], ["KeyN", "n"], ["KeyM", "m"], ["Comma", ",", ";"], ["Period", ".", ":"], ["Slash", "-", "_"], ["ShiftRight", "⇧"]],
    [["Space", " "], ["AltRight", "Alt Gr"]]
  ];
  const map = {}, find = {};
  K.flat().forEach(([code, a, b, c]) => {
    if (/Shift|Alt/.test(code)) return;
    const up = b ?? a.toLocaleUpperCase("de");
    map[code] = [a, up, c]; find[a] ??= [code]; find[up] ??= [code, "ShiftLeft"]; if (c) find[c] = [code, "AltRight"];
  });
  const DRILLS = [
    { id: "yz", name: "Y and Z", tip: "Y and Z have swapped places. This catches almost everyone.", lines: ["zehn zwei zwölf", "Zeit Zug Zimmer", "bezahlen jetzt zurück", "Yoga im März", "zwanzig Plätze"] },
    { id: "uml", name: "ä ö ü ß", tip: "The umlauts sit to the right of L and P. ß is next to the zero.", lines: ["schön früh spät", "Grüße aus Köln", "fünf Brötchen", "Straße und Größe", "Ich möchte Käse", "Übung für Ärzte"] },
    { id: "sym", name: "@ ? ! :", tip: "@ is Alt Gr and Q. The question mark is Shift and ß.", lines: ["Wann kommst du?", "anna@web.de", "Bis bald!", "Preis: 3,50 €", "8:30 - 12:00"] },
    { id: "msg", name: "Exam message", tip: "Lines you can use in Schreiben Teil 2.", lines: ["Sehr geehrte Frau Müller,", "leider bin ich krank.", "Können Sie mir bitte helfen?", "Vielen Dank für Ihre Hilfe.", "Mit freundlichen Grüßen"] }
  ];
  const saved = read("sprechen-keyboard-v1", { best: {}, own: false });
  const view = () => document.getElementById("view-quiz");
  let k = null;
  const line = () => k.drill.lines[k.n];
  function start(id) { k = { drill: DRILLS.find(d => d.id === id), n: 0, at: 0, miss: 0, typed: 0, began: 0, bad: false, done: false }; draw(); }
  function draw() {
    if (!k) k = { drill: DRILLS[0], n: 0, at: 0, miss: 0, typed: 0, began: 0, bad: false };
    const next = k.done ? "" : line()[k.at], codes = find[next] || [];
    const score = Math.round(k.typed / Math.max(1, k.typed + k.miss) * 100), cpm = k.began ? Math.round(k.typed / Math.max(1, (k.last - k.began) / 60000)) : 0;
    view().innerHTML = `
      <header class="view-head"><a class="back-link" href="#/test">Exam</a><h1>German keyboard</h1><p class="lead">At some Goethe centres you take Lesen, Hören and Schreiben on a laptop with headphones and a German keyboard. There’s no autocorrect, so your fingers need to know where ß lives.</p></header>
      <div class="tabs">${DRILLS.map(d => `<button class="tab ${d === k.drill ? "active" : ""}" type="button" data-kb-drill="${d.id}" aria-pressed="${d === k.drill}">${d.name}${saved.best[d.id] ? ` <small>${saved.best[d.id]}%</small>` : ""}</button>`).join("")}</div>
      <section class="kb-stage" tabindex="0" id="kbStage" aria-label="Typing exercise">
        ${k.done ? `<div class="stage-end"><h2>${score}% of keys right the first time.</h2><p>${cpm} characters a minute. ${score >= 95 ? "You’re ready for the exam laptop." : "Go again and aim for 95%. Accuracy first; speed follows."}</p><button class="button primary" type="button" data-kb-drill="${k.drill.id}">Type it again</button></div>`
        : `<p class="subtle">${esc(k.drill.tip)} Line ${k.n + 1} of ${k.drill.lines.length}.</p><p class="kb-line ${k.bad ? "bad" : ""}" lang="de" aria-label="${esc(line())}">${[...line()].map((c, i) => `<span class="${i < k.at ? "ok" : i === k.at ? "cur" : ""}">${c === " " ? "&nbsp;" : esc(c)}</span>`).join("")}</p>
          <p class="kb-next" role="status">${next === " " ? "Space" : `<b>${esc(next)}</b>${codes[1] ? ` with ${codes[1] === "AltRight" ? "Alt Gr" : "Shift"}` : ""}`}</p>`}
        <div class="kb" aria-hidden="true">${K.map(row => `<div>${row.map(([code, a, b, c]) => `<button type="button" tabindex="-1" data-kb-key="${code}" class="${codes.includes(code) || (codes[1] === "ShiftLeft" && code === "ShiftRight") ? "hot" : ""} ${/Shift|Alt|Space/.test(code) ? "wide" : ""} ${"äöüßyz".includes(a) ? "odd" : ""}">${b ? `<small>${esc(b)}</small>` : ""}<span>${a === " " ? "" : esc(/^[a-zäöü]$/.test(a) ? a.toUpperCase() : a)}</span>${c ? `<i>${c}</i>` : ""}</button>`).join("")}</div>`).join("")}</div>
      </section>
      <div class="set-row"><span><b>My keyboard</b><small class="hold"><span ${saved.own ? "" : 'class="ghost" aria-hidden="true"'}>Types exactly what your keyboard sends.</span><span ${saved.own ? 'class="ghost" aria-hidden="true"' : ""}>Your keys act as if they were German, whatever is printed on them.</span></small></span><div class="seg" role="group" aria-label="Keyboard mode"><button type="button" data-kb-own="0" class="${saved.own ? "" : "active"}" aria-pressed="${!saved.own}">Simulate German</button><button type="button" data-kb-own="1" class="${saved.own ? "active" : ""}" aria-pressed="${saved.own}">Already German</button></div></div>
      <p class="subtle">Using a phone or tablet? Tap the highlighted key, or connect a keyboard. Ask your centre in advance whether your exam is on paper or on a laptop.</p>`;
    if (!matchMedia("(pointer: coarse)").matches) document.getElementById("kbStage").focus({ preventScroll: true });
  }
  function type(ch) {
    if (!k || k.done) return;
    k.last = Date.now(); k.began ||= k.last;
    if (ch === line()[k.at]) {
      k.at += 1; k.bad = false; k.typed += 1;
      if (k.at >= line().length) { k.n += 1; k.at = 0; hit(1); if (k.n >= k.drill.lines.length) { k.done = true; k.n -= 1; saved.best[k.drill.id] = Math.max(saved.best[k.drill.id] || 0, Math.round(k.typed / (k.typed + k.miss) * 100)); write("sprechen-keyboard-v1", saved); } }
    } else { if (!k.bad) k.miss += 1; k.bad = true; }
    draw();
  }
  const here = () => location.hash.startsWith("#/test/tastatur");
  document.addEventListener("keydown", event => {
    if (!here() || !k || k.done || event.metaKey || (event.ctrlKey && !event.altKey) || document.querySelector("dialog[open]")) return;
    if (event.target.closest?.("button, a, input") && (event.key === "Enter" || event.key === " " || event.key === "Tab") && !event.target.closest(".kb-stage")) return;
    if (event.key === "Tab" || event.key.startsWith("Shift") || event.key.startsWith("Alt")) return;
    let ch;
    if (saved.own) ch = event.key.length === 1 ? event.key : null;
    else { const m = map[event.code]; ch = m && ((event.altKey || event.getModifierState("AltGraph")) ? m[2] : event.shiftKey ? m[1] : m[0]); }
    if (!ch) return;
    event.preventDefault(); type(ch);
  });
  document.addEventListener("click", event => {
    const b = event.target.closest?.("[data-kb-drill], [data-kb-key], [data-kb-own]"); if (!b || !here()) return;
    if (b.dataset.kbDrill) start(b.dataset.kbDrill);
    else if (b.dataset.kbOwn) { saved.own = b.dataset.kbOwn === "1"; write("sprechen-keyboard-v1", saved); draw(); }
    else { const want = find[line()[k.at]] || []; if (/Shift|Alt/.test(b.dataset.kbKey)) return; type(b.dataset.kbKey === want[0] ? line()[k.at] : "\0"); }
  });
  return { render() { start(k?.drill.id || "yz"); }, map, find, DRILLS };
})();
