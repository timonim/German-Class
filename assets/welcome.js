/* Wortbahn — welcome page: the arriving train, the route map and the three-question taster. */
(() => {
  const { esc, icon, wall, train, skin } = window.UI;
  const $ = id => document.getElementById(id), phone = matchMedia("(max-width: 760px)");

  /* ---------------------------------------------------------------- The train arrives, then the doors open */
  /* The train and the letters on the wall share one scale: the picture is 2100 pixels wide at scale 1, on phones 640. */
  const platform = $("platform"), picture = $("heroWall"), hear = $("hearWall");
  const fit = () => { const small = matchMedia("(max-width: 700px)").matches, s = picture.clientWidth / (small ? 640 : 2100), [x, y, h] = small ? [244, 376, 196] : [414, 366, 286]; platform.style.setProperty("--s", s); platform.style.setProperty("--ts", s * (small ? 1.35 : 1.45)); hear.style.cssText = `left:calc(50% - ${x * s}px);width:${2 * x * s}px;bottom:${y * s}px;height:${h * s}px`; };
  if (picture) { new ResizeObserver(fit).observe(picture); fit(); }
  hear.hidden = !window.TTS?.supported; hear.addEventListener("click", () => window.TTS.speak("Hallo!"));
  $("heroTrain").innerHTML = train({ unit: 0, dest: "Hallo, ich bin …" });
  $("heroTrain").addEventListener("animationend", () => $("platform").classList.add("doors-open"));
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) $("platform").classList.add("doors-open");

  /* ---------------------------------------------------------------- Route map. Stops are [German title, English topic]. */
  const UNITS = [
    ["First words", "Meet someone, spell your name, say where you’re from.", [["Hallo, ich bin …", "First meetings"], ["Ich verstehe nicht", "Classroom German"], ["Wie schreibt man das?", "Names and numbers"], ["Woher kommst du?", "Home and languages"]]],
    ["Daily life", "Talk about family, your day and what you like to eat.", [["Das ist meine Familie", "Family and people"], ["Mein normaler Tag", "Time and routines"], ["Was isst du gern?", "Food and preferences"], ["Wo ist der Supermarkt?", "Places and directions"]]],
    ["Home and errands", "Describe your flat, buy apples, get a ticket.", [["Das ist meine Wohnung", "Home and rooms"], ["Wie ist das Wetter?", "Weather and clothing"], ["Ich brauche ein Kilo Äpfel", "At the supermarket"], ["Eine Fahrkarte nach Berlin", "Basic transport"]]],
    ["Dates and catching up", "Say when, tell what’s new, hold a longer conversation.", [["Wann hast du Geburtstag?", "Dates and birthdays"], ["Ich kann schon viel!", "Conversation workshop"], ["Wieder im Gespräch", "Personal updates"], ["So sieht mein Tag aus", "Daily life"]]],
    ["Making plans", "Invite a friend, book an appointment, order and shop.", [["Hast du am Samstag Zeit?", "Free time and invitations"], ["Ich brauche einen Termin", "Appointments"], ["Für mich einen Kaffee", "At a café"], ["Kann ich das anprobieren?", "Shopping"]]],
    ["A1 exam bridge", "Practise exactly what the A1 exam asks for.", [["Eine Nachricht für Sie", "Messages and announcements"], ["Was steht auf dem Schild?", "Signs and opening hours"], ["Liebe Anna, …", "Forms and short messages"], ["Können Sie mir bitte helfen?", "Requests and questions"]]],
    ["Getting around", "Find the station, see a doctor, talk about last weekend.", [["Wie komme ich zum Bahnhof?", "Directions and transport"], ["So wohne ich", "Home and neighbourhood"], ["Was fehlt Ihnen?", "Health"], ["Wie war dein Wochenende?", "Past experiences"]]],
    ["Work, travel, phone", "Check in, describe your job, survive a phone call.", [["Ich habe reserviert", "Travel and hotels"], ["Was machst du beruflich?", "Work and learning"], ["Kann ich etwas ausrichten?", "Phone calls"], ["Was soll ich mitbringen?", "Invitations and celebrations"]]],
    ["Opinions and plans", "Compare, give reasons, plan something together.", [["Welche Option ist besser?", "Comparing and choosing"], ["Was hältst du davon?", "Opinions and reasons"], ["Lass uns das zusammen planen", "Planning together"], ["Der Gesprächsparcours", "A2 conversation workshop"]]],
    ["Feelings and memories", "Say how you feel, tell a childhood story, describe people.", [["Ich freue mich!", "Feelings"], ["Als ich klein war", "Childhood and memories"], ["Wie sieht sie aus?", "Describing people"], ["Was schenken wir ihr?", "Presents and favours"]]],
    ["Offices and mishaps", "Register your address, report a leak, chase a parcel.", [["Wissen Sie, wo das ist?", "Offices and forms"], ["Das ist kaputt!", "Repairs and complaints"], ["Das Paket, das nicht kommt", "Post and deliveries"], ["Mein Handy und ich", "Media and the internet"]]],
    ["A2 exam bridge", "Read, listen, write and speak the way the A2 exam asks you to.", [["Das steht in der Zeitung", "Reading for A2"], ["Morgen wird es am wärmsten", "Listening for A2"], ["Eine Mail an die Chefin", "Writing for A2"], ["Endstation Alexanderplatz", "Speaking for A2"]]]
  ];
  // Thirteen interchanges join twelve straight lines, drawn at 0, 45 or 90 degrees like a real network map.
  const WIDE = { w: 1100, h: 460, at: [[30, 215], [160, 215], [275, 100], [405, 100], [510, 205], [640, 205], [735, 300], [865, 300], [985, 180], [1075, 180], [1075, 310], [975, 410], [805, 410]], off: [[0, -54], [-52, -34], [0, -54], [52, -34], [0, -54], [-52, 34], [0, -54], [-52, -34], [0, -54], [-56, 0], [48, 30], [0, -54]] };
  const TALL = { w: 360, h: 650, at: [[24, 72], [150, 72], [232, 142], [232, 232], [150, 314], [50, 314], [50, 404], [130, 484], [240, 484], [326, 398], [326, 524], [256, 594], [100, 594]], off: [[0, -46], [44, -26], [50, 0], [44, 26], [0, -46], [50, 0], [-42, 24], [0, -46], [-40, -30], [-44, 22], [-46, -14], [0, -46]] };
  let sel = 0;
  const mid = (m, u) => m.at[u].map((v, k) => (v + m.at[u + 1][k]) / 2);
  function drawNet() {
    const m = phone.matches ? TALL : WIDE, pct = ([x, y]) => `left:${x / m.w * 100}%;top:${y / m.h * 100}%`, r = phone.matches ? 6 : 7;
    $("net").innerHTML = `<svg viewBox="0 0 ${m.w} ${m.h}" aria-hidden="true">${UNITS.map((_, u) => { const [a, b] = [m.at[u], m.at[u + 1]], c = window.UI.line(u).c; return `<path d="M${a}L${b}" stroke="${c}" stroke-width="${r * 2.2}" stroke-linecap="round"/>${[.2, .4, .6, .8].map(t => `<circle cx="${a[0] + (b[0] - a[0]) * t}" cy="${a[1] + (b[1] - a[1]) * t}" r="${r * .62}" fill="#fff"/>`).join("")}`; }).join("")}${m.at.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r * 1.7}" fill="#fff" stroke="#17181a" stroke-width="${r * .7}"/>`).join("")}</svg>`
      + UNITS.map(([name], u) => { const [x, y] = mid(m, u); return `<button type="button" data-line="${u}" aria-pressed="${u === sel}" aria-label="Line ${window.UI.lineName(u)}: ${esc(name)}" style="${skin(u)};${pct([x + m.off[u][0], y + m.off[u][1]])}">${window.UI.lineName(u)}</button>`; }).join("")
      + `<img src="assets/icon.svg" alt="" style="${pct(mid(m, sel))}">`;
  }
  const unitHTML = u => { const [name, can, stops] = UNITS[u]; return `<h3>${window.UI.lineName(u)} ${esc(name)}</h3><p>${esc(can)}</p><ol>${stops.map(([de, en], k) => `<li><a href="./#/stunden/${u * 4 + k + 1}"><b lang="de">${esc(de)}</b><small>${esc(en)}</small></a></li>`).join("")}</ol>`; };
  function pick(u) {
    sel = u;
    const m = phone.matches ? TALL : WIDE, [x, y] = mid(m, u), img = $("net").querySelector("img");
    $("net").querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", i === u));
    img.style.left = `${x / m.w * 100}%`; img.style.top = `${y / m.h * 100}%`;
    const tall = $("unit").style.minHeight; $("unit").style.cssText = skin(u); $("unit").style.minHeight = tall;
    $("unit").innerHTML = unitHTML(u);
  }
  // The panel is as tall as its longest line from the start, so choosing another line leaves the page where it is.
  function fitUnit() {
    const live = $("unit"), probe = live.cloneNode(false); let h = 0;
    probe.removeAttribute("id"); probe.removeAttribute("aria-live");
    probe.style.cssText = `position:absolute;visibility:hidden;width:${live.offsetWidth}px`;
    live.after(probe);
    UNITS.forEach((_, u) => { probe.innerHTML = unitHTML(u); h = Math.max(h, probe.offsetHeight); });
    probe.remove(); live.style.minHeight = `${h}px`;
  }
  drawNet(); pick(0); fitUnit();
  let width = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; fitUnit(); } });
  phone.addEventListener("change", drawNet);
  $("net").addEventListener("click", event => { const b = event.target.closest("[data-line]"); if (b) pick(+b.dataset.line); });

  /* ---------------------------------------------------------------- Letters on the wall: [letters, sound, word, how it sounds, meaning] */
  const LETTERS = [["w", "v, as in very", "Wasser", "VAH-suh", "water"], ["z", "ts, as in cats", "Zug", "tsook", "train"], ["ei", "eye", "mein", "mine", "my"], ["ie", "ee, as in see", "Liebe", "LEE-buh", "love"], ["eu", "oy, as in boy", "Euro", "OY-roh", "euro"], ["ü", "ee, with your lips round", "Tür", "tür", "door"], ["ß", "a sharp s, never a b", "Straße", "SHTRAH-suh", "street"], ["sch", "sh", "Schule", "SHOO-luh", "school"]];
  function letter(n, tapped) {
    const [ch, sound, word, how, en] = LETTERS[n];
    $("wallTiles").innerHTML = LETTERS.map(([c], i) => `<button class="tile" type="button" lang="de" data-letter="${i}" aria-pressed="${i === n}">${c}</button>`).join("");
    $("tileSays").innerHTML = `<p><b lang="de">${ch}</b> sounds like ${sound}</p><p class="enamel-word"><b lang="de">${word}</b><span>${how}</span><span>${en}</span></p>`;
    if (tapped) { window.TTS?.supported && window.TTS.speak(word); $("wallTiles").children[n].focus({ preventScroll: true }); }
  }
  letter(0);
  $("wallTiles").addEventListener("click", event => { const b = event.target.closest("[data-letter]"); if (b) letter(+b.dataset.letter, true); });

  /* ---------------------------------------------------------------- Taster: [question, English, unit, [answer, right?, note]] */
  const ASK = [
    ["Wie heißt du?", "Someone at a party asks:", 0, [["Ich komme aus Berlin.", 0, "That says where you’re from. They asked for your name: Ich heiße …"], ["Ich heiße Alex.", 1, "“My name is Alex.” Right. Now ask back: Und du?"], ["Gut, danke.", 0, "“Fine, thanks” answers Wie geht’s? They asked for your name: Ich heiße …"]]],
    ["Möchten Sie einen Kaffee?", "Your neighbour asks:", 4, [["Ja, gern!", 1, "“Yes, please!” Gern means gladly. You’ll use it every day."], ["Ja, ich heiße Kaffee.", 0, "That’s “Yes, my name is Coffee.” To accept, say: Ja, gern!"], ["Auf Wiedersehen.", 0, "That means goodbye. To accept, say: Ja, gern!"]]],
    ["Wann fährt der Zug?", "Your friend is in a hurry:", 2, [["Nach Leipzig.", 0, "That’s where it goes. Wann asks when: Um acht Uhr."], ["Zwei Euro.", 0, "That’s a price. Wann asks when: Um acht Uhr."], ["Um acht Uhr.", 1, "“At eight o’clock.” Right. Wann always asks for a time."]]]
  ];
  let q = 0, chosen = null, right = 0;
  const NOTES = ASK.flatMap(a => a[3].map(o => o[2]));
  function ask(focus) {
    const end = q >= ASK.length, at = Math.min(q, ASK.length - 1), [de, who, , options] = ASK[at], open = chosen === null;
    // Every note and the button are laid out from the start, so an answer changes nothing around it.
    const task = `<p class="ask-who">${who}</p><p class="ask-row"><b lang="de">${esc(de)}</b>${window.TTS?.supported ? `<button class="icon-btn" type="button" data-hear aria-label="Listen to the question">${icon("sound")}</button>` : ""}</p>${options.map(([text, ok], i) => `<button class="reply ${open ? "" : ok ? "yes" : i === chosen ? "no" : ""}" type="button" lang="de" data-reply="${i}" ${open ? "" : "disabled"}>${esc(text)}</button>`).join("")}
      <div class="hold why">${NOTES.map(n => `<p class="ghost" aria-hidden="true">${n}</p>`).join("")}<p role="status">${open ? "" : options[chosen][2]}</p></div><div class="ask-foot"><button class="button lime ${open ? "ghost" : ""}" type="button" data-next ${open ? "disabled" : ""}>${at === ASK.length - 1 ? "See how it went" : "Next question"}</button><span>${at + 1} of ${ASK.length}</span></div>`;
    const body = end
      ? `<div class="hold"><div class="ghost" aria-hidden="true" inert>${task}</div><div><h3>${right === 3 ? "Three out of three." : `${right} out of 3.`}</h3><p>${right === 3 ? "You know more than you think. The map below shows where to get on." : "You just learned what those answers mean. That’s how the lessons work, too."}</p><a class="button primary big onward" href="./#/stunden/1">Start with lesson 1${icon("exit")}</a></div></div>`
      : task;
    $("tryTask").innerHTML = body;
    if (focus) $("tryTask").querySelector(focus)?.focus({ preventScroll: true });
  }
  ask();
  $("tryTask").addEventListener("click", event => {
    const reply = event.target.closest("[data-reply]");
    if (reply && chosen === null) { chosen = +reply.dataset.reply; right += ASK[q][3][chosen][1]; ask("[data-next]"); }
    else if (event.target.closest("[data-next]")) { q += 1; chosen = null; window.TTS?.stop(); ask(q >= ASK.length ? ".onward" : ".reply"); }
    else if (event.target.closest("[data-hear]")) window.TTS.speak(ASK[q][0]);
  });

  /* ---------------------------------------------------------------- Story covers */
  const picks = [0, 2, 4, 9].map(i => [STORIES[i], i]);
  $("covers").innerHTML = picks.map(([s]) => `<li><a href="./#/geschichten/${s.id}"><canvas class="wall" aria-hidden="true"></canvas><span lang="de">${esc(s.title)}</span></a></li>`).join("");
  $("covers").querySelectorAll("canvas").forEach((c, k) => { const [s, i] = picks[k]; wall(c, { unit: Math.floor((s.after - 1) / 4), stop: i + 3, mosaic: s.id }); });
})();
