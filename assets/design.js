/* Wortbahn — design system page. Every example uses the shared code, so it can’t drift from the site. */
(() => {
  const { esc, icon, wall, train, sign, skin, LINES, GLAZES } = window.UI;
  const $ = id => document.getElementById(id), root = document.documentElement;
  const NAMES = ["First words", "Daily life", "Home and errands", "Dates and catching up", "Making plans", "A1 exam bridge", "Getting around", "Work, travel, phone", "Opinions and plans", "Feelings and memories", "Offices and mishaps", "A2 exam bridge"];

  $("dsRun").innerHTML = train({ unit: 6, dest: "Design system" });
  wall($("dsWall"), { unit: 6, glaze: 8, mosaic: "palette" });

  /* Colours, read live from the stylesheet */
  function swatches() {
    const css = getComputedStyle(root);
    document.querySelectorAll("[data-swatches]").forEach(list => { list.innerHTML = list.dataset.swatches.split("|").map(x => { const [name, use] = x.split(":"); return `<li><i style="background:var(--${name})"></i><b>${use}</b><small><code>--${name}</code><br>${esc(css.getPropertyValue(`--${name}`).trim())}</small></li>`; }).join(""); });
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    document.querySelectorAll("[data-mode]").forEach(b => { const on = (b.dataset.mode === "dark") === dark; b.classList.toggle("active", on); b.setAttribute("aria-pressed", on); });
  }
  swatches();
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", swatches);
  document.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => { root.dataset.theme = b.dataset.mode; swatches(); }));

  const lum = c => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return ((x + .05) / (y + .05)).toFixed(1); };
  $("linesBody").innerHTML = LINES.map((l, u) => `<tr style="${skin(u)}"><td><span class="line-no">${window.UI.lineName(u)}</span></td><td>${NAMES[u]}</td><td class="hide-s"><code>${l.c}</code></td><td>${ratio(l.c, l.on)} : 1</td><td><span class="deep">${l.deep}</span></td></tr>`).join("");

  const grid = (id, items, draw) => { $(id).innerHTML = items.map(x => `<li><canvas class="wall" aria-hidden="true"></canvas><span>${x}</span></li>`).join(""); $(id).querySelectorAll("canvas").forEach((c, i) => wall(c, draw(i))); };
  grid("glazes", GLAZES.map(g => g.name), i => ({ unit: 3, glaze: i }));
  grid("bonds", ["U1 to U4, 1920s", "U5 to U9, 1970s", "S1 to S3, viaduct"], i => ({ unit: [0, 4, 9][i], glaze: [0, 5, 1][i], whole: true }));
  const pics = [["ankunft", "Ankunft"], ["weg", "Der falsche Weg"], ["geburtstag", "Eine Prise Salz"], ["dresden", "Regen in Dresden"]];
  grid("mosaics", pics.map(p => `<span lang="de">${p[1]}</span>`), i => ({ unit: i, stop: [3, 5, 7, 12][i], mosaic: pics[i][0] }));

  wall($("signWall"), { unit: 7, glaze: 5 });
  $("signDemo").innerHTML = sign({ unit: 7, to: "Lesson 29, A2.1", title: "Ich habe reserviert", sub: "Check in and give your booking details.", lang: "de", level: 3 }).replace('<p>', '<p lang="en">') + `<a class="exit" href="./#/stunden/29">Open lesson 29${icon("exit")}</a>`;

  $("dsTrain").innerHTML = train({ unit: 1, dest: "Was isst du gern?" });

  $("icons").innerHTML = ["home", "line", "mic", "exam", "book", "cards", "train", "sound", "play", "pause", "stop", "check", "close", "gear", "person", "exit"].map(n => icon(n)).join("");

  const run = $("motionTrain");
  run.innerHTML = train({ unit: 4, dest: "Einsteigen, bitte" });
  run.addEventListener("animationend", () => run.classList.add("doors-open"));
  $("replay").addEventListener("click", () => { run.classList.remove("arriving", "doors-open"); void run.offsetWidth; run.classList.add("arriving"); if (matchMedia("(prefers-reduced-motion: reduce)").matches) run.classList.add("doors-open"); });
})();
