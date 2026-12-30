/* Wortbahn — Everyday German (#/alltag): the clock, numbers, signs and spelling, and lesson scenes sorted by situation.
   One thing to do per screen; choices sit behind Options. Loaded before exam.js, which uses the number and time helpers. */
window.Everyday = (() => {
  const { esc, icon, shuffle, skin, unitOf } = window.UI, X = window.A1_EXAM;
  const view = () => document.getElementById("view-everyday"), byId = id => document.getElementById(id);
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const canTTS = Boolean(window.TTS?.supported);
  const say = (text, opts) => window.TTS?.speak([["D", text]], { times: 1, ...opts });
  const sayBtn = text => canTTS ? `<button class="icon-btn" type="button" data-say="${esc(text)}" aria-label="Listen: ${esc(text)}">${icon("sound")}</button>` : "";
  /* A sound plays by itself only after the reader has tapped something. */
  const autoplay = text => { if (canTTS && navigator.userActivation?.hasBeenActive) say(text, { control: "[data-ev-play]" }); };

  /* ================================================================ Numbers and times as German words */
  const ONES = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
  const TENS = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];
  function nw(n) {
    if (n < 20) return ONES[n];
    if (n < 100) { const o = n % 10, t = TENS[Math.floor(n / 10)]; return o ? `${o === 1 ? "ein" : ONES[o]}und${t}` : t; }
    if (n < 1000) { const h = Math.floor(n / 100), r = n % 100; return `${h === 1 ? "ein" : ONES[h]}hundert${r ? nw(r) : ""}`; }
    const th = Math.floor(n / 1000), r = n % 1000; return `${th === 1 ? "ein" : nw(th)}tausend${r ? nw(r) : ""}`;
  }
  const ORD = { 1: "ersten", 3: "dritten", 7: "siebten", 8: "achten" };
  const ord = n => ORD[n] || (n < 20 ? `${nw(n)}ten` : `${nw(n)}sten`);
  const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pad = n => String(n).padStart(2, "0");

  const NUMBER_KINDS = {
    zahl: () => { const n = pick([rnd(13, 19), rnd(21, 99), rnd(21, 99), rnd(101, 999)]); return { say: nw(n), answer: String(n), accept: [String(n)], hint: "Type the number in digits." }; },
    telefon: () => {
      const prefix = pick(["0176", "0151", "0157", "0170", "030", "089", "040"]);
      const pairs = [rnd(10, 99), rnd(10, 99), rnd(10, 99)];
      const shown = `${prefix} ${pairs.join(" ")}`;
      return { say: `${[...prefix].map(d => ONES[d]).join(" ")}, ${pairs.map(nw).join(", ")}`, answer: shown, digits: shown.replace(/\D/g, ""), hint: "Phone number: the prefix digit by digit, then pairs." };
    },
    preis: () => { const e = rnd(1, 49), c = pick([10, 20, 49, 50, 79, 90, 95, 99]); return { say: `${e === 1 ? "ein" : nw(e)} Euro ${nw(c)}`, answer: `${e},${c} €`, digits: `${e}${c}`, hint: "Price: type euros and cents, e.g. 3,20." }; },
    datum: () => { const m = rnd(0, 11), d = rnd(1, [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m]); return { say: `am ${ord(d)} ${MONTHS[m]}`, answer: `${d}.${m + 1}.`, dateParts: [d, m + 1], hint: "Date: type day.month, e.g. 13.5." }; },
    plz: () => { const z = String(rnd(10000, 99999)); return { say: [...z].map(d => ONES[d]).join(" "), answer: z, digits: z, hint: "Postcode: five digits." }; }
  };
  const hour12 = x => (((x % 12) + 12) % 12) || 12;
  const formalTime = (h, m) => `${h === 1 ? "ein" : nw(h)} Uhr${m ? ` ${nw(m)}` : ""}`;
  const informalTime = (h, m) => {
    const hour = x => { const v = hour12(x); return v === 1 ? "eins" : nw(v); };
    if (m === 0) return `${hour12(h) === 1 ? "ein" : nw(hour12(h))} Uhr`;
    if (m === 15) return `Viertel nach ${hour(h)}`;
    if (m === 30) return `halb ${hour(h + 1)}`;
    if (m === 45) return `Viertel vor ${hour(h + 1)}`;
    if (m < 30) return `${nw(m)} nach ${hour(h)}`;
    return `${nw(60 - m)} vor ${hour(h + 1)}`;
  };
  function timeBreakdown(h, m) {
    const cur = hour12(h), nxt = hour12(h + 1);
    if (m === 0) return cur === 1 ? "Full hour: say “ein Uhr” (not “eins Uhr”)." : `Full hour: ${cur} → ${nw(cur)} Uhr.`;
    if (m === 15) return `Quarter past ${cur} → Viertel nach ${cur === 1 ? "eins" : nw(cur)}.`;
    if (m === 30) return `Halfway TO the next hour (after ${cur} comes ${nxt}) → halb ${nxt === 1 ? "eins" : nw(nxt)}.`;
    if (m === 45) return `Quarter to the next hour (after ${cur} comes ${nxt}) → Viertel vor ${nxt === 1 ? "eins" : nw(nxt)}.`;
    if (m === 25) return `25 past ${cur} (also commonly: „fünf vor halb ${nxt === 1 ? "eins" : nw(nxt)}“).`;
    if (m === 35) return `25 to ${nxt} (also commonly: „fünf nach halb ${nxt === 1 ? "eins" : nw(nxt)}“).`;
    if (m < 30) return `${m} minutes past ${cur} → ${nw(m)} nach ${cur === 1 ? "eins" : nw(cur)}.`;
    return `${60 - m} minutes before ${nxt} → ${nw(60 - m)} vor ${nxt === 1 ? "eins" : nw(nxt)}.`;
  }
  function timeTask() {
    const formal = Math.random() < 0.4;
    const h = formal ? rnd(6, 23) : rnd(1, 12);
    const m = pick(formal ? [0, 5, 10, 15, 20, 30, 40, 45, 50, 55] : [0, 5, 10, 15, 20, 30, 30, 40, 45, 45, 50, 55]);
    const say = formal ? formalTime(h, m) : informalTime(h, m);
    const answers = formal ? [`${h}:${pad(m)}`] : [`${h}:${pad(m)}`, `${h + 12 === 24 ? 0 : h + 12}:${pad(m)}`];
    return { say, answer: answers[0], times: answers, hint: formal ? "Official time (24-hour clock). Type it like 14:10." : "Everyday time. Type it like 7:30. Morning or evening are both accepted." };
  }
  const spellOut = word => [...word.toLowerCase()].map(ch => X.letterNames[ch] || ch).join(", ");

  /* ================================================================ A station clock: bars instead of numbers, as on every platform */
  let hands = null;
  function clock(h, m, { size = 260, live = false, still = false } = {}) {
    const bars = Array.from({ length: 60 }, (_, i) => i % 5 ? `<rect x="99.1" y="9" width="1.8" height="7" transform="rotate(${i * 6} 100 100)"/>` : `<rect x="${i % 15 ? 97 : 96}" y="9" width="${i % 15 ? 6 : 8}" height="${i % 15 ? 20 : 27}" transform="rotate(${i * 6} 100 100)"/>`).join("");
    const to = { h: ((h % 12) + m / 60) * 30, m: m * 6 }, from = still || !hands ? to : hands;
    const turn = (a, b) => b - (((b - a) % 360 + 540) % 360 - 180);     // where to start from, so the hand takes the short way
    if (!still) hands = to;
    return `<svg class="clock" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="A clock showing ${h}:${pad(m)}">
      <circle class="clock-rim" cx="100" cy="100" r="98"/><circle class="clock-face" cx="100" cy="100" r="92"/><g class="clock-bars">${bars}</g>
      <g class="clock-hand" data-to="${to.h}" style="transform:rotate(${turn(from.h, to.h)}deg)"><path d="M95 118 96 48h8l1 70z"/></g>
      <g class="clock-hand" data-to="${to.m}" style="transform:rotate(${turn(from.m, to.m)}deg)"><path d="M96.200 122 97.200 17h5.600l1 105z"/></g>
      ${live ? `<g class="clock-second"><path d="M99.200 126V38h1.600v88z"/><circle cx="100" cy="34" r="6.500"/></g>` : ""}<circle class="clock-pin" cx="100" cy="100" r="${live ? 3.5 : 4.5}"/></svg>`;
  }
  const turnHands = () => requestAnimationFrame(() => requestAnimationFrame(() => view().querySelectorAll(".clock-hand[data-to]").forEach(g => { g.style.transform = `rotate(${g.dataset.to}deg)`; })));

  /* ================================================================ Home: situations */
  const SITUATIONS = [
    ["Time and numbers", [["uhr", "7:30", "Tell the time", "Say what the clock shows"], ["uhr/hoeren", "Uhr", "Hear a time", "A friend, a doctor’s office, an announcement"], ["zahlen", "3,20", "Hear a number", "Prices, phone numbers, dates, postcodes"]]],
    ["Out and about", [["schilder", "Halt", "Read signs", "Closed, out of order, cash only"], 8, 12, 25, 22]],
    ["Food and shops", [19, 11, 20]],
    ["Appointments and health", [18, 27]],
    ["On the phone", [["buchstabieren", "ABC", "Spell a name", "Hear it letter by letter and write it down"], 3, 31, 21]],
    ["With people", [1, 17, 13, 32]],
    ["Home and travel", [9, 26, 29]]
  ];
  const now = () => { const d = new Date(), h = d.getHours(), m = d.getMinutes(); return { h, m, text: `Es ist ${m % 5 ? formalTime(h, m) : informalTime(h, m)}.` }; };
  let ticking = 0;
  function tick() {
    const box = view().querySelector("[data-ev-now]");
    if (!box?.isConnected || !view().classList.contains("is-active")) { clearInterval(ticking); ticking = 0; return; }
    const d = new Date(), t = now(), [hour, minute] = box.querySelectorAll(".clock-hand");
    // The second hand runs a little fast and waits at the top for the minute, like the clocks on German platforms.
    const second = box.querySelector(".clock-second"); second.classList.toggle("jump", d.getSeconds() === 0);
    second.style.transform = `rotate(${Math.min(360, d.getSeconds() * 360 / 58)}deg)`;
    if (box.dataset.evNow === `${t.h}:${t.m}`) return;
    box.dataset.evNow = `${t.h}:${t.m}`; hour.style.transform = `rotate(${((t.h % 12) + t.m / 60) * 30}deg)`; minute.style.transform = `rotate(${t.m * 6}deg)`;
    box.querySelector("[data-ev-digits]").textContent = `${pad(t.h)}:${pad(t.m)}`; box.querySelector("[data-ev-words]").innerHTML = `${esc(t.text)} ${sayBtn(t.text)}`;
  }
  function home() {
    const t = now(), roles = UI.read("sprechen-speak-v1", { roles: {} }).roles || {};
    const scene = n => { const l = course[n - 1], r = roles[n - 1]; return `<li><a href="#/sprechen/rolle/${n}"><img class="thumb" src="assets/scenes/mosaic/${n}.webp" alt="" width="92" height="67" loading="lazy"><span><b>${esc(l.dialogueTitle)}</b><small>Lesson ${n}, <span lang="de">${esc(l.title)}</span></small></span>${r ? `<span class="row-end good">${r}%</span>` : ""}${icon("next", "go-ic")}</a></li>`; };
    const tool = ([sub, badge, title, text]) => `<li><a href="#/alltag/${sub}"><span class="thumb word" aria-hidden="true" lang="de">${badge}</span><span><b>${title}</b><small>${text}</small></span>${icon("next", "go-ic")}</a></li>`;
    view().innerHTML = `
      <header class="view-head"><h1>Everyday German</h1><p class="lead">For the moments when you need it, sorted by where you are.</p></header>
      <section class="time-now" data-ev-now="${t.h}:${t.m}" aria-label="The time now">${clock(t.h, t.m, { size: 190, live: true, still: true })}
        <div><p class="subtle"><span data-ev-digits>${pad(t.h)}:${pad(t.m)}</span> right now</p><p class="now-words" lang="de" data-ev-words>${esc(t.text)} ${sayBtn(t.text)}</p><a class="button primary big" href="#/alltag/uhr">Practise the time</a></div></section>
      <div class="situations">${SITUATIONS.map(([title, list]) => `<section><h2>${title}</h2><ul class="rows">${list.map(x => typeof x === "number" ? scene(x) : tool(x)).join("")}</ul></section>`).join("")}</div>`;
    clearInterval(ticking); tick(); ticking = setInterval(tick, 1000);
  }

  /* ================================================================ One drill per screen */
  const shell = (title, body, { tabs = "", options = "", streak = 0 } = {}) => {
    view().innerHTML = `<section class="drill">
      <header class="drill-top"><a class="icon-btn" href="#/alltag" aria-label="Back to Everyday German">${icon("back")}</a><h1>${title}</h1><span class="streak" role="status">${streak > 1 ? `${streak} in a row` : ""}</span></header>
      ${tabs}${body}${options ? `<details class="options-box"><summary>${icon("gear")} Options</summary><div>${options}</div></details>` : ""}</section>`;
  };
  const modes = (list, active) => `<nav class="seg wide" aria-label="Ways to practise">${list.map(([href, label]) => `<a href="#/alltag/${href}" class="${href === active ? "active" : ""}"${href === active ? ' aria-current="true"' : ""}>${label}</a>`).join("")}</nav>`;
  const choice = (name, list, value) => `<div class="pick-row" role="group">${list.map(([k, label]) => `<button type="button" class="pill ${k === value ? "active" : ""}" aria-pressed="${k === value}" data-ev-${name}="${k}">${label}</button>`).join("")}</div>`;
  const deaf = `<p class="feedback bad">This browser can’t play German speech, so the listening drills don’t work here. Try Chrome, Edge or Safari.</p>`;

  /* ---------------------------------------------------------------- Tell the time */
  const TIME_MODES = [["uhr", "Say it"], ["uhr/hoeren", "Hear it"], ["uhr/regeln", "How it works"]];
  let drill = { level: "all", h: 7, m: 30, open: false, digits: true, streak: 0 };
  function draw(level = drill.level) {
    const mins = level === "easy" ? [0, 15, 30, 45] : level === "tricky" ? [15, 20, 25, 30, 30, 35, 40, 45, 50, 55] : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    let h, m; do { h = level === "official" ? rnd(0, 23) : rnd(6, 22); m = pick(mins); } while (h === drill.h && m === drill.m);
    drill = { ...drill, level, h, m, open: false };
  }
  function tellTime() {
    const { h, m, open, digits, level, streak } = drill, short = `Es ist ${informalTime(h, m)}.`, official = `Es ist ${formalTime(h, m)}.`;
    const order = level === "official" ? [["Official", official], ["Among friends", short]] : [["Among friends", short], ["Official, as in announcements", official]];
    shell("Tell the time", `<div class="drill-main">
        ${clock(h, m)}
        <p class="drill-ask"><span lang="de">Wie spät ist es?</span>${digits ? ` <b class="digits">${pad(h)}:${pad(m)}</b>` : ""}</p>
        <div class="hold"><div class="drill-answer ${open ? "in" : "ghost"}" ${open ? "" : 'aria-hidden="true" inert'}>${order.map(([label, text], k) => `<p class="${k ? "second" : "first"}"><small>${label}</small><b lang="de">${esc(text)}</b> ${sayBtn(text)}</p>`).join("")}<p class="subtle">${esc(timeBreakdown(h, m))}</p></div>
          ${open ? "" : `<p class="subtle drill-hint">Say it out loud, then check.</p>`}</div>
        <div class="drill-do">${open ? `<button class="button" type="button" data-ev-rate="miss">Not yet</button><button class="button primary" type="button" data-ev-rate="ok">I had it</button>` : `<button class="button primary big" type="button" data-ev-open>Show the answer</button>`}</div></div>`,
      { tabs: modes(TIME_MODES, "uhr"), streak, options: `<p>Which times</p>${choice("level", [["all", "All"], ["easy", "Quarter hours"], ["tricky", "Tricky ones"], ["official", "24-hour clock"]], level)}<label class="check-line"><input type="checkbox" data-ev-digits-on ${digits ? "checked" : ""}> Show the time in numbers too</label>` });
    turnHands();
    view().querySelector(open ? "[data-ev-rate=ok]" : "[data-ev-open]").focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------------- How German times work */
  function timeGuide() {
    const rows = [
      [7, 0, "Es ist sieben Uhr.", "Es ist sieben Uhr."],
      [7, 15, "Es ist Viertel nach sieben.", "Es ist sieben Uhr fünfzehn."],
      [7, 30, "Es ist halb acht.", "Es ist sieben Uhr dreißig."],
      [7, 45, "Es ist Viertel vor acht.", "Es ist sieben Uhr fünfundvierzig."],
      [14, 10, "Es ist zehn nach zwei.", "Es ist vierzehn Uhr zehn."],
      [19, 50, "Es ist zehn vor acht.", "Es ist neunzehn Uhr fünfzig."]
    ];
    return `
      <div class="ex-time-guide">
        <div class="ex-time-hero">
          <div class="ex-zone-diagram">
            <svg viewBox="0 0 260 220" width="260" height="220" role="img" aria-label="Clock zones: nach on the right, vor on the left, halb at the bottom">
              <path d="M130,22 A88,88 0 0,1 130,198 Z" fill="#dfe7fb"/>
              <path d="M130,198 A88,88 0 0,1 130,22 Z" fill="#fff0bd"/>
              <circle cx="130" cy="110" r="88" fill="none" stroke="#1b1c1e" stroke-width="3"/>
              <line x1="130" y1="22" x2="130" y2="198" stroke="#1b1c1e" stroke-width="1.5" stroke-dasharray="4 4"/>
              <line x1="42" y1="110" x2="218" y2="110" stroke="#1b1c1e" stroke-width="1.5" stroke-dasharray="4 4"/>
              <text x="172" y="96" text-anchor="middle" font-size="14" font-weight="900" fill="#1b1c1e">nach</text>
              <text x="172" y="112" text-anchor="middle" font-size="11" fill="#3d4568">(past)</text>
              <text x="88" y="96" text-anchor="middle" font-size="14" font-weight="900" fill="#8a5a10">vor</text>
              <text x="88" y="112" text-anchor="middle" font-size="11" fill="#6b5122">(to next hr)</text>
              <rect x="92" y="4" width="76" height="22" rx="11" fill="#1b1c1e"/>
              <text x="130" y="19" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">… Uhr (:00)</text>
              <rect x="178" y="99" width="80" height="22" rx="11" fill="#2456a6"/>
              <text x="218" y="114" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">Viertel nach</text>
              <rect x="2" y="99" width="78" height="22" rx="11" fill="#d47a27"/>
              <text x="41" y="114" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">Viertel vor</text>
              <rect x="74" y="194" width="112" height="22" rx="11" fill="#ffc800" stroke="#1b1c1e" stroke-width="1.5"/>
              <text x="130" y="209" text-anchor="middle" font-size="11" font-weight="900" fill="#1b1c1e">halb + next hour</text>
            </svg>
          </div>
          <div class="ex-time-rules">
            <h3>The 3 rules that cover 95% of German times</h3>
            <ol>
              <li><b>Ask the time:</b> <span lang="de">„Wie spät ist es?“</span> ${sayBtn("Wie spät ist es?")} or <span lang="de">„Wie viel Uhr ist es?“</span> ${sayBtn("Wie viel Uhr ist es?")}</li>
              <li><b>Right half (:01–:29) = <span lang="de">nach</span></b> (past the <em>current</em> hour).<br><small lang="de">8:10 → zehn nach acht · 8:15 → Viertel nach acht</small></li>
              <li><b>Left half (:31–:59) = <span lang="de">vor</span></b> (before the <em>next</em> hour).<br><small lang="de">8:45 → Viertel vor neun · 8:50 → zehn vor neun</small></li>
            </ol>
          </div>
        </div>
        <div class="ex-halb-box">
          <h4>The Golden Rule of „halb“</h4>
          <p>In German, <b>halb</b> looks <em>forward</em> to the next hour — never back! Think “halfway <b>to</b> eight”.</p>
          <div class="ex-halb-grid">
            ${[[7, 30, "halb acht"], [8, 30, "halb neun"], [12, 30, "halb eins"]].map(([hh, mm, phrase]) => `
              <div class="ex-halb-card">${clock(hh, mm, { size: 92, still: true })}<div><b>${hh}:${pad(mm)}</b><span lang="de">${phrase} ${sayBtn("Es ist " + phrase)}</span></div></div>`).join("")}
          </div>
        </div>
        <h3>Everyday (12h) vs. Official (24h)</h3>
        <p class="subtle">Friends and daily speech use the everyday form. Train stations, doctors, and Hören Teil 2 announcements use the official 24-hour form.</p>
        <div class="ex-guide-table"><table>
          <thead><tr><th>Clock</th><th>Everyday (informal)</th><th>Official (24h · exam announcements)</th></tr></thead>
          <tbody>${rows.map(([hh, mm, inf, off]) => `<tr><td><b>${pad(hh)}:${pad(mm)}</b></td><td lang="de">${inf} ${sayBtn(inf)}</td><td lang="de">${off} ${sayBtn(off)}</td></tr>`).join("")}</tbody>
        </table></div>
        <div class="ex-time-tips">
          <div><b>1:00 = „ein Uhr“</b><span>Drop the <em>-s</em> before „Uhr“ (<i lang="de">Es ist ein Uhr</i>), but keep it without „Uhr“ (<i lang="de">Viertel nach eins, halb eins</i>).</span></div>
          <div><b>Saying “at …” → „um“</b><span><i lang="de">Der Kurs beginnt <b>um</b> halb neun.</i> ${sayBtn("Der Kurs beginnt um halb neun.")}</span></div>
          <div><b>:25 and :35 (bonus!)</b><span>Germans often say <i lang="de">fünf vor halb acht</i> (7:25) and <i lang="de">fünf nach halb acht</i> (7:35) — both <i lang="de">fünfundzwanzig nach sieben</i> and <i lang="de">fünf vor halb acht</i> are right.</span></div>
        </div>
      </div>`;
  }

  /* ---------------------------------------------------------------- Listen and type: numbers, times, spelling */
  const HEAR = {
    zahlen: { title: "Hear a number", task: () => NUMBER_KINDS[num.kind === "all" ? pick(Object.keys(NUMBER_KINDS)) : num.kind]() },
    zeit: { title: "Tell the time", task: timeTask },
    wort: { title: "Spelling", task: () => { const word = pick(X.spellWords); return { word, say: spellOut(word), answer: word, hint: "Type the word you hear spelled." }; } }
  };
  let num = { what: "", kind: "all", task: null, result: null, value: "", streak: 0 };
  function nextNumber(what = num.what) { num = { ...num, what, task: HEAR[what].task(), result: null, value: "" }; }
  function hear(what) {
    if (what && (num.what !== what || !num.task)) { num.streak = 0; nextNumber(what); }
    const t = num.task, r = num.result, over = r !== null;
    const help = { zahlen: `<ul><li lang="de"><b>einundzwanzig</b> = 21: one-and-twenty. The ones come first.</li><li lang="de"><b>fünfundvierzig</b> (45) vs. <b>vierundfünfzig</b> (54): write the second number first.</li><li lang="de"><b>dreißig</b> (30) has ß, <b>sechzig</b> (60) and <b>siebzig</b> (70) are shortened.</li><li lang="de">Dates: <b>am dritten Mai</b> = 3.5. · Prices: <b>drei Euro zwanzig</b> = 3,20 €</li></ul>` }[num.what] || "";
    shell(HEAR[num.what].title, canTTS ? `<div class="drill-main">
        <button class="play" type="button" data-ev-play aria-label="Play it again">${icon("sound")}</button>
        <p class="drill-hint subtle">${esc(t.hint)}</p>
        <form data-ev-form><input class="big-input ${over ? (r ? "is-ok" : "is-wrong") : ""}" type="text" id="evInput" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${num.what === "wort" ? 'lang="de"' : ""} value="${esc(num.value)}" aria-label="Your answer" ${over ? "disabled" : ""}>
        ${num.what === "wort" && !over ? `<div class="umlaut-bar" aria-label="Special characters">${["ä", "ö", "ü", "ß"].map(c => `<button type="button" data-insert="${c}">${c}</button>`).join("")}</div>` : ""}
        <div class="hold"><div class="feedback ghost" aria-hidden="true"><b>${esc(t.answer)}</b><p>„${esc(t.say)}“</p></div>${over ? `<div class="feedback ${r ? "ok" : "bad"}" role="status"><b>${r ? "Right." : `Not quite: ${esc(t.answer)}`}</b><p lang="de">„${esc(t.say)}“</p></div>` : ""}</div>
        <div class="drill-do">${over ? `<button class="button primary big" type="button" data-ev-next>Next</button>` : `<button class="button primary big" type="submit">Check</button>`}</div></form></div>` : deaf,
      { streak: num.streak, tabs: num.what === "zeit" ? modes(TIME_MODES, "uhr/hoeren") : num.what === "wort" ? modes([["buchstabieren", "Hear a word"], ["alphabet", "The alphabet"]], "buchstabieren") : "",
        options: num.what === "zahlen" ? `<p>What to listen for</p>${choice("kind", [["all", "A mix"], ["zahl", "Numbers"], ["preis", "Prices"], ["telefon", "Phone numbers"], ["datum", "Dates"], ["plz", "Postcodes"]], num.kind)}<p>How German numbers work</p>${help}` : "" });
    (over ? view().querySelector("[data-ev-next]") : byId("evInput"))?.focus({ preventScroll: true });
  }
  function checkNumber(value) {
    const t = num.task, v = value.trim();
    if (!v || num.result !== null) return;
    let ok;
    if (t.word) ok = v.toLowerCase() === t.answer.toLowerCase();
    else if (t.times) ok = t.times.includes(v.replace(/[.h]/g, ":").replace(/^0(\d):/, "$1:").replace(/:(\d)$/, ":0$1").replace(/\s*uhr$/i, ""));
    else if (t.dateParts) { const m = v.match(/^(\d{1,2})[.\/ -]+(\d{1,2})\.?$/); ok = Boolean(m) && Number(m[1]) === t.dateParts[0] && Number(m[2]) === t.dateParts[1]; }
    else if (t.digits) ok = v.replace(/\D/g, "") === t.digits;
    else ok = t.accept.includes(v.replace(/\D/g, ""));
    num = { ...num, value: v, result: ok, streak: ok ? num.streak + 1 : 0 }; UI.hit(1);
    hear();
  }

  /* ---------------------------------------------------------------- Alphabet */
  function alphabet() {
    shell("Spelling", `<p class="subtle">Tap a letter to hear its name. The marked ones are easy to mix up.</p>
      <div class="letters">${Object.entries(X.letterNames).map(([ch, name]) => `<button type="button" class="ex-abc ${"eijvwyzqäöüß".includes(ch) ? "tricky" : ""}" data-say="${esc(name)}"><b>${ch.toUpperCase()}</b><span lang="de">${esc(name)}</span></button>`).join("")}</div>
      <h2>Spell these out loud</h2><p class="subtle">Then tap to hear them. Do the same with your own name and street.</p><div class="word-bank">${shuffle(X.spellWords).slice(0, 6).map(w => `<button type="button" class="bank-word" data-say="${esc(spellOut(w))}" lang="de">${esc(w)}</button>`).join("")}</div>`,
      { tabs: modes([["buchstabieren", "Hear a word"], ["alphabet", "The alphabet"]], "alphabet") });
  }

  /* ---------------------------------------------------------------- Signs */
  let sign = null, signStreak = 0;
  function newSign() {
    const [de, en, example] = pick(X.signVocab.filter(v => v[0] !== sign?.de));
    sign = { de, en, example, options: shuffle([en, ...shuffle(X.signVocab.filter(v => v[1] !== en)).slice(0, 2).map(v => v[1])]), chosen: null };
  }
  function signs() {
    if (!sign) newSign();
    const t = sign, over = t.chosen !== null, ok = t.chosen === t.en;
    shell("Read signs", `<div class="drill-main">
        <div class="plate" lang="de"><i></i><i></i><i></i><i></i><b>${esc(t.de)}</b></div>
        <p class="drill-ask">What does it say?</p>
        <div class="options">${t.options.map(o => `<button class="option ${over ? (o === t.en ? "correct" : o === t.chosen ? "wrong" : "") : ""}" type="button" data-ev-sign="${esc(o)}" ${over ? "disabled" : ""}><span>${esc(o)}</span></button>`).join("")}</div>
        <div class="hold"><div class="feedback ghost" aria-hidden="true"><b>${esc(t.en)}</b><p>${esc(t.example)} ${sayBtn(t.example)}</p></div>${over ? `<div class="feedback ${ok ? "ok" : "bad"}" role="status"><b>${ok ? "Right." : "Not quite."}</b><p lang="de">${esc(t.example)} ${sayBtn(t.example)}</p></div>` : ""}</div>
        <div class="drill-do">${over ? `<button class="button primary big" type="button" data-ev-newsign>Next sign</button>` : `<span class="button primary big ghost-slot" aria-hidden="true">Next sign</span>`}</div></div>
        <details class="options-box"><summary>${icon("book")} All ${X.signVocab.length} words</summary><div class="ex-sign-ref">${X.signVocab.map(([de, en, ex]) => `<div><b lang="de">${esc(de)}</b> ${sayBtn(de)} <span>${esc(en)}</span><small lang="de">${esc(ex)}</small></div>`).join("")}</div></details>`,
      { streak: signStreak });
    if (over) view().querySelector("[data-ev-newsign]").focus({ preventScroll: true });
  }

  /* ================================================================ Routing and taps */
  let shown = "";
  function render(sub = "", id = "") {
    const key = sub && id ? `${sub}/${id}` : sub, fresh = key !== shown; shown = key; if (fresh) hands = null;
    window.TTS?.stop();
    if (key === "uhr") { if (fresh) { draw(); drill.streak = 0; } return tellTime(); }
    if (key === "uhr/regeln") return shell("Tell the time", timeGuide(), { tabs: modes(TIME_MODES, "uhr/regeln") });
    if (key === "alphabet") return alphabet();
    if (key === "schilder") { if (fresh) { sign = null; signStreak = 0; } return signs(); }
    const what = { "uhr/hoeren": "zeit", zahlen: "zahlen", buchstabieren: "wort" }[key];
    if (what) { num.what = ""; hear(what); return autoplay(num.task.say); }
    home();
  }
  const pageTitle = sub => ({ uhr: "Tell the time", zahlen: "Hear a number", buchstabieren: "Spelling", alphabet: "The alphabet", schilder: "Read signs" })[sub] || "Everyday German";
  document.addEventListener("click", event => {
    const b = event.target.closest?.("#view-everyday button"); if (!b) return;
    const d = b.dataset;
    if ("evOpen" in d) { drill.open = true; tellTime(); say(`Es ist ${drill.level === "official" ? formalTime(drill.h, drill.m) : informalTime(drill.h, drill.m)}.`); }
    else if (d.evRate) { drill.streak = d.evRate === "ok" ? drill.streak + 1 : 0; UI.hit(1); window.TTS?.stop(); draw(); tellTime(); }
    else if (d.evLevel) { draw(d.evLevel); tellTime(); reopen(); }
    else if (d.evKind) { num.kind = d.evKind; nextNumber(); hear(); reopen(); say(num.task.say, { control: "[data-ev-play]" }); }
    else if ("evPlay" in d) { say(num.task.say); byId("evInput")?.focus({ preventScroll: true }); }
    else if ("evNext" in d) { nextNumber(); hear(); say(num.task.say, { control: "[data-ev-play]" }); }
    else if (d.evSign && sign.chosen === null) { sign.chosen = d.evSign; signStreak = sign.chosen === sign.en ? signStreak + 1 : 0; UI.hit(1); signs(); }
    else if ("evNewsign" in d) { newSign(); signs(); }
  });
  const reopen = () => { const box = view().querySelector(".options-box"); if (box) box.open = true; };
  document.addEventListener("change", event => { if (event.target.matches?.("[data-ev-digits-on]")) { drill.digits = event.target.checked; tellTime(); reopen(); } });
  document.addEventListener("submit", event => { if (event.target.matches?.("[data-ev-form]")) { event.preventDefault(); checkNumber(byId("evInput").value); } });
  function shortcut(event) {
    if (event.key.toLowerCase() === "r") { const b = view().querySelector("[data-ev-play], .drill-answer.in [data-say], .drill .feedback [data-say]"); b?.click(); }
    if (/^[1-3]$/.test(event.key) && shown === "schilder") view().querySelectorAll("[data-ev-sign]:not(:disabled)")[event.key - 1]?.click();
  }
  return { render, shortcut, pageTitle, nw, spellOut, informalTime };
})();
