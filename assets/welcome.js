/* Wortbahn — welcome page: the visitor's first ride. No progress is awarded. The only microphone turn is Hallo. */
(() => {
  const { esc, icon, train, skin, lineName } = UI;
  const $ = id => document.getElementById(id);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const prompts = [
    ["M", "Hallo!", "hah-LOH", "Hello!"],
    ["F", "Wie heißt du?", "vee hyst doo", "What’s your name?"],
    ["M", "Kaffee oder Tee?", "KAH-fay OH-duh tay", "Coffee or tea?"]
  ];
  const orders = [
    ["Einen Kaffee, bitte.", "EYE-nen KAH-fay, BIT-uh", "A coffee, please.", "Ein Kaffee. Bitte schön!", "Here’s your coffee!"],
    ["Einen Tee, bitte.", "EYE-nen tay, BIT-uh", "A tea, please.", "Hier ist dein Tee.", "Here’s your tea."],
    ["Einen Hund, bitte.", "EYE-nen hoont, BIT-uh", "A dog, please.", "Der Hund fährt schon mit!", "The dog’s already on board!"]
  ];
  // What a passenger says back, before the train moves on. The last answer depends on the order.
  const thanks = [["M", "Super!", "ZOO-per", "Great!"], ["F", "Freut mich!", "froyt mikh", "Nice to meet you!"]];
  const DOORS = [476, 804, 1132];
  let step = 0, name = "", choice = 0, mic, timer, beat;
  // The trains that call at the platform, one after the other. The visitor boards whichever is standing there.
  // The second one carries other people. They play the same parts: he waves, she asks, he has a dog.
  const fleet = [[0, "Berlin"], [1, "Pankow"], [2, "Dahlem"]].map(([unit, dest]) => train({ unit, dest }));
  fleet[1] = fleet[1].replace('class="train', 'class="crew-2 train');
  let current = 0, standing = false, armed = true, before = scrollY;
  const park = () => { $("hallTrain").innerHTML = fleet[current] + `<i class="tail${current === 1 ? " crew-2" : ""}"></i>`; };
  park();
  // The train pulls in when the camera gets down to the platform.
  const hall = $("hall");
  // The train takes all the height the heading leaves, as long as the first door still fits beside the cab. Phones have a fixed size.
  const size = () => {
    if (hall.hidden) return;
    hall.style.removeProperty("--t");
    if (innerWidth <= 600) return;
    const space = hall.clientHeight - 66 - hall.querySelector(".hall-in").offsetHeight - hall.querySelector(".hall-floor").offsetHeight - 40;
    hall.style.setProperty("--t", Math.max(1, Math.min(3.4, innerWidth / 600, space / 202)).toFixed(3));
  };
  size(); addEventListener("resize", size); document.fonts?.ready.then(size);
  if (still.matches) hall.classList.add("doors-open");
  else {
    hall.classList.add("waiting");
    $("hallTrain").addEventListener("animationend", e => {
      if (e.animationName !== "pull-in") return;
      hall.classList.add("doors-open");
      const whole = new Image();
      whole.onload = () => { hall.classList.add("long"); standing = true; };
      whole.src = "assets/scenes/train-u-big.webp";
    });
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      hall.classList.replace("waiting", "arriving");
    }, { rootMargin: "0px 0px -45%" });
    seen.observe(hall);
    addEventListener("scroll", leaving, { passive: true });
  }
  // Scrolling on sends the train off, once per visit to the platform. From then on it moves by itself, so the scrollbar never drags it back.
  function leaving() {
    const down = scrollY > before, box = hall.getBoundingClientRect(), gone = Math.min(innerHeight, box.height) - box.bottom;
    before = scrollY;
    if (hall.hidden) return;
    if (gone < 20) armed = true;
    else if (armed && standing && down && gone > 90 && box.bottom > 200) { armed = false; send(); }
  }
  async function send() {
    const el = $("hallTrain"), tail = el.querySelector(".tail");
    standing = false;
    hall.classList.remove("doors-open");
    const people = new Image();
    if (current === 0) people.src = "assets/scenes/train-u-big-2.webp";
    const loaded = current === 0 ? people.decode().then(() => true, () => false) : true;
    const out = el.animate({ transform: ["none", `translateX(${-(el.offsetLeft + tail.offsetLeft + tail.offsetWidth)}px)`] },
      { delay: 450, duration: 2100, easing: "cubic-bezier(.5, 0, .85, .6)", fill: "forwards" });
    await out.finished;
    // Without its picture the second train stays away, and the third one comes instead.
    current = await loaded ? (current + 1) % fleet.length : 2;
    park();
    const next = el.animate({ transform: ["translateX(100vw)", "none"] }, { delay: 500, duration: 1900, easing: "cubic-bezier(.12, .72, .16, 1)", fill: "backwards" });
    out.cancel();
    await next.finished;
    hall.classList.add("doors-open");
    standing = true;
  }
  // The sign and the clay people on the floors can be heard right there.
  document.querySelectorAll("#street [data-say], #floors [data-say]").forEach(b => {
    if (TTS.supported) b.addEventListener("click", () => TTS.speak([[b.dataset.voice || "D", b.dataset.say]], { rate: .82 }));
    else b.disabled = true;
  });
  const header = document.querySelector(".topnav");
  const shade = () => header.classList.toggle("over", !hall.hidden && scrollY < 50);
  addEventListener("scroll", shade, { passive: true });

  // Light or dark: the street turns to day or evening with the page. The new picture is loaded first, so both change at once.
  const system = matchMedia("(prefers-color-scheme: dark)"), root = document.documentElement, mode = $("mode");
  const isDark = () => UI.settings.theme === "dark" || (UI.settings.theme !== "light" && system.matches);
  const label = () => { const dark = root.classList.contains("evening"); mode.innerHTML = icon(dark ? "sun" : "moon"); mode.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode"); mode.title = dark ? "Light mode" : "Dark mode"; mode.hidden = false; };
  const streetEnd = dark => dark ? "-evening.webp" : ".webp";
  async function light(dark, save = () => {}) {
    const next = new Image();
    next.src = `assets/scenes/street-${innerWidth <= 600 ? "tall" : "wide"}${streetEnd(dark)}`;
    await next.decode().catch(() => {});
    const change = async () => {
      save();
      root.classList.toggle("evening", dark);
      const img = document.querySelector(".street picture img");
      img.previousElementSibling.srcset = `assets/scenes/street-tall${streetEnd(dark)}`;
      img.src = `assets/scenes/street-wide${streetEnd(dark)}`;
      label();
      await img.decode().catch(() => {});
    };
    if (still.matches || !document.startViewTransition) await change(); else await document.startViewTransition(change).finished.catch(() => {});
  }
  let turning = false;
  mode.addEventListener("click", async () => {
    if (turning) return;
    turning = true;
    const dark = !isDark();
    // Back to what the device uses anyway means following the device again.
    await light(dark, () => UI.setSetting("theme", dark === system.matches ? "system" : dark ? "dark" : "light"));
    turning = false;
  });
  system.addEventListener("change", () => light(isDark()));
  label();
  const move = el => {
    window.scrollTo({ top: 0, behavior: "instant" });
    el.focus({ preventScroll: true });
  };

  // Each platform is a real station wall. The doors and the walls travel at different speeds.
  function board() {
    if (!$("ride").hidden) return;
    $("street").hidden = $("floors").hidden = hall.hidden = true;
    $("ride").hidden = false;
    header.classList.add("riding");
    shade();
    $("platforms").innerHTML = [0, 4, 9].map((_, i) => (i ? '<li class="tunnel" aria-hidden="true"></li>' : "") + '<li><canvas class="wall"></canvas></li>').join("");
    [0, 4, 9].forEach((unit, i) => UI.wall($("platforms").querySelectorAll("canvas")[i], { unit }));
    $("carriage").innerHTML = fleet[current];
    fit(); turn(0);
  }
  // On a wide screen the train fills the height under a strip of the station, as long as two doors fit side by side.
  // The rest of the height is platform. The picture is sharp up to about five times its size. Above the words on a phone, the whole train stands at the platform.
  function fit() {
    const height = $("ride").querySelector(".ride-window").clientHeight, whole = height < $("ride").clientHeight;
    const scale = whole ? height * .81 / 196 : Math.min(5, height * .93 / 196, Math.max(innerWidth * .79 / 372, height * .72 / 196));
    $("ride").style.setProperty("--s", scale);
    $("ride").style.setProperty("--roof", `${height * (whole ? .1 : .07)}px`);
    $("ride").style.setProperty("--ground", `${whole ? height * .09 : Math.max(0, height * .93 - 196 * scale)}px`);
  }
  addEventListener("resize", () => { if (!$("ride").hidden) fit(); });
  // The passenger answers, the display goes dark, the train drives one door on.
  function answer() {
    stop();
    const last = step === 2, [, , , de, en] = orders[choice], [voice, line, how, meaning] = last ? ["M", de, "", en] : thanks[step];
    const said = step === 1 && name ? line.replace("!", () => ", " + name + "!") : line;
    $("turn").innerHTML = `<div class="ride-answer"><h2 tabindex="-1"><span lang="de">${esc(said)}</span></h2><p class="pronounce">${how} <span>${meaning}</span></p></div>`;
    move($("turn").querySelector("h2")); speak([[voice, line]]);
    const next = step + 1;
    beat = setTimeout(() => {
      if (last) return arrive();
      if (still.matches) return turn(next);
      $("ride").classList.add("moving"); drive(next);
      beat = setTimeout(() => { $("ride").classList.remove("moving"); turn(next); }, 1900);
    }, last ? 2600 : 2100);
  }
  function drive(n) {
    $("platforms").style.transform = `translateX(-${n * 165}%)`;
    $("carriage").style.setProperty("--door", DOORS[n]);
    [...$("rideRoute").children].forEach((li, i) => {
      li.classList.toggle("done", i < n);
      if (i === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
  }
  const canMic = Boolean(window.LocalASR?.supported || SR);
  function stopMic() {
    clearTimeout(timer);
    if (mic === "local") { mic = null; window.LocalASR?.stop(); return; }
    if (!mic) return;
    const old = mic;
    mic = null;
    old.abort();
  }
  const stop = () => { clearTimeout(beat); $("ride").classList.remove("moving"); stopMic(); TTS.stop(); };
  addEventListener("pagehide", stop);
  // Back can restore a frozen answer after its timer was cleared on departure.
  addEventListener("pageshow", event => {
    if (event.persisted && !$("ride").hidden && !$("said")) turn(step, true);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { stopMic(); TTS.stop(); } });
  function listen() {
    stop();
    const note = $("micNote");
    const done = message => { stopMic(); if (note) note.textContent = message; };
    if (window.LocalASR?.supported) {
      mic = "local";
      const match = txt => /\bhallo\b/i.test(txt || "");
      window.LocalASR.listen({
        lang: "de",
        onStatus: msg => { if (mic === "local" && note) note.textContent = msg === "Listening…" ? "Listening for hah-LOH…" : msg; },
        onPartial: txt => { if (mic === "local" && match(txt)) { stopMic(); answer(); } },
        onResult: a => {
          if (mic !== "local") return;
          if (match(a[0])) { stopMic(); answer(); }
          else done("Try hah-LOH again, or choose “I said it”.");
        },
        onError: msg => { if (mic === "local") done(msg || "No clear sound. Say hah-LOH and choose “I said it”."); }
      });
      return;
    }
    try {
      const run = mic = new SR();
      run.lang = "de-DE";
      run.onresult = e => {
        if (mic !== run) return;
        if (/\bhallo\b/i.test(e.results[0][0].transcript)) answer();
        else done("Try hah-LOH again, or choose “I said it”.");
      };
      run.onerror = run.onend = () => {
        if (mic === run) done("No clear sound. Say hah-LOH and choose “I said it”.");
      };
      run.start();
      note.textContent = "Listening for hah-LOH…";
      timer = setTimeout(() => done("Take your time. You can continue without the mic."), 12000);
    } catch { done("The mic isn’t available. Say it aloud and choose “I said it”."); }
  }
  const sound = (n, label) => TTS.supported ? `<button type="button" class="icon-btn" data-hear="${n}" aria-label="${label}">${icon("sound")}</button>` : "";
  const introduction = ["Ich heiße …", "ikh HYE-suh", "My name is …"];
  const response = () => step === 0 ? prompts[0].slice(1) : step === 1 ? introduction : orders[choice];
  function speak(lines) {
    stopMic();
    if (!TTS.supported) return;
    // Never pass the typed name to a synthesis provider.
    TTS.speak(lines, {
      rate: .82,
      lineGap: text => text === introduction[0] ? 1600 : 350,
      onFail: () => {
        if ($("replayNote")) $("replayNote").textContent = "Audio isn’t available. Read your lines aloud once more.";
        else if ($("voiceNote")) $("voiceNote").textContent = "No audio? Use the sound guide below the German.";
      }
    });
  }
  function turn(n, quiet) {
    stop();
    step = n;
    drive(n);
    const [, de, how, en] = prompts[n];
    const cue = ["He waves at you and says:", "At the next door, she asks:", "He’s getting drinks and asks:"][n];
    $("turn").innerHTML = `<p class="ride-cue">${cue}</p>
      <h2 tabindex="-1"><span lang="de">${de}</span> ${sound(0, "Hear the passenger")}</h2>
      <p class="pronounce">${how} <span>${en}</span></p>
      <div class="your-turn">
        <h3>${["Say it back out loud", "Say this with your name", "Choose one and say it aloud"][n]}</h3>
        ${n === 1 ? `<div id="reply"><div class="say"><label for="rideName" lang="de">Ich heiße</label> <input id="rideName" autocomplete="off" spellcheck="false" maxlength="24" placeholder="your name" aria-describedby="nameNote"> ${sound(1, "Hear your line")}</div>
          <p class="pronounce">${introduction[1]} <span>${introduction[2]}</span></p></div>` : ""}
        ${n === 2 ? `<div class="seg" role="group" aria-label="Your order">${["Coffee", "Tea", "The dog"].map((x, i) => `<button type="button" data-order="${i}" aria-pressed="${choice === i}">${x}</button>`).join("")}</div>` : ""}
        ${n === 2 ? '<div id="reply" class="hold" aria-live="polite"></div>' : ""}
        <div class="action-row"><button class="button big primary" id="said">I said it ${icon("exit")}</button>
          ${!n && canMic ? `<button class="button" id="tryMic" aria-describedby="micNote">${icon("mic")} Try the mic</button>` : ""}</div>
        ${!n && canMic ? `<p class="subtle" role="status" id="micNote">${window.LocalASR?.supported ? "Optional. Speech recognition runs on this device (33 MB the first time). Wortbahn keeps no recording." : "Optional. Your browser may send your voice to a speech service. Wortbahn keeps no recording."}</p>` : ""}
        ${n === 1 ? '<p class="subtle" id="nameNote">Typing your name is optional. It stays here until you open the course.</p>' : ""}
        <p role="status" class="subtle" id="voiceNote"></p>
      </div>`;
    if (n === 1) $("rideName").value = name;
    if (n === 2) reply();
    if (quiet) return;
    move($("turn").querySelector("h2"));
    speak([prompts[n]]);
  }
  function reply() {
    // Reserve the tallest order so the confirmation button stays under the same thumb.
    $("reply").innerHTML = orders.map(([de, how, en], i) =>
      `<div${i === choice ? "" : ' class="ghost" inert aria-hidden="true"'}><div class="say"><strong lang="de">${de}</strong> ${sound(1, "Hear your line")}</div><p class="pronounce">${how} <span>${en}</span></p></div>`
    ).join("");
  }
  $("turn").addEventListener("input", e => {
    name = e.target.value.trim();
  });
  $("turn").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.id === "tryMic") listen();
    if (b.id === "said") answer();
    if ("hear" in b.dataset) speak([+b.dataset.hear ? ["D", response()[0]] : prompts[step]]);
    if ("order" in b.dataset) {
      choice = +b.dataset.order;
      b.parentElement.querySelectorAll("button").forEach(el => el.setAttribute("aria-pressed", el === b));
      reply();
      speak([["D", response()[0]]]);
    }
  });

  function arrive() {
    stop();
    const [order, , , de] = orders[choice];
    const lines = [prompts[0], ["D", "Hallo!"], thanks[0], prompts[1], ["D", introduction[0]], thanks[1], prompts[2], ["D", order], ["M", de]];
    $("ride").hidden = true;
    header.classList.remove("riding");
    $("arrival").hidden = false;
    $("arrival").innerHTML = `<div class="wrap"><h2 tabindex="-1">You just spoke German.</h2>
      <p class="lead">${name ? esc(name) + ", that" : "That"} was a real conversation: a hello, your name and an order. Here it is.</p>
      <div class="ride-board"><header><h3>Your first ride</h3>${TTS.supported ? '<button class="button small" id="replayRide">Hear it all</button>' : ""}</header>
      <ol>${lines.map(([voice, line], i) => `<li${voice === "D" ? ' class="mine"' : ""}><small>${voice === "D" ? "You" : "Passenger"}</small><b lang="de">${esc(i === 4 && name ? "Ich heiße " + name + "." : i === 5 && name ? "Freut mich, " + name + "!" : line)}</b>${sound(i, "Replay line " + (i + 1))}</li>`).join("")}</ol></div>
      <p class="subtle"><span id="replayNote" role="status">${TTS.supported ? "These are model voices. Say your name in the gap." : "Read your lines aloud once more."}</span> <button class="link" id="again">Ride again</button></p>
      <div class="action-row"><a class="button primary big onward" href="./#/lesen">Keep going: learn the sounds ${icon("exit")}</a></div></div>
      <div class="last-train waiting" aria-hidden="true"><div class="run">${train({ unit: 9, dest: "Berlin" })}<i class="tail"></i></div></div>`;
    const night = $("arrival").querySelector(".last-train");
    new IntersectionObserver(([e], seen) => { if (e.isIntersecting) { seen.disconnect(); night.classList.replace("waiting", "arriving"); } }, { threshold: .5 }).observe(night);
    $("arrival").onclick = e => {
      const b = e.target.closest("button");
      if (!b) return;
      if ("hear" in b.dataset) speak([lines[+b.dataset.hear]]);
      if (b.id === "replayRide") speak(lines);
      if (b.id === "again") {
        name = ""; choice = 0;
        $("arrival").hidden = true; $("arrival").replaceChildren();
        $("ride").hidden = false; header.classList.add("riding"); turn(0);
      }
    };
    move($("arrival").querySelector("h2"));
  }
  function enter() {
    if (still.matches || !document.startViewTransition) return board();
    document.startViewTransition(board).ready.catch(() => {});
  }
  $("board").addEventListener("click", enter);

  // Leaving for the course mid-answer: the stop waits as it was, without pulling the visitor back up.
  document.querySelector('.button[href="#course"]').addEventListener("click", () => { stop(); if (!$("ride").hidden) turn(step, true); });
  [$("course"), $("arrival")].forEach(el => el.addEventListener("click", e => {
    if (name && e.target.closest("a")) UI.setSetting("name", name);
  }));
  const lessons = [...course, ...MORE_LESSONS];
  $("rideMap").innerHTML = LANG.unitNames.map((title, u) => `<details style="${skin(u)}"><summary><b class="line-no">${lineName(u)}</b> ${esc(title)}</summary>
    <ol>${lessons.slice(4*u, 4*u+4).map(({ topic, title }, i) => `<li><a href="./#/stunden/${4*u+i+1}">${esc(topic)} <span lang="de">${esc(title)}</span></a></li>`).join("")}</ol></details>`).join("");
})();
