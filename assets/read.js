/* Wortbahn — how to read German (#/lesen): the stop before lesson 1, for people who have never seen the language.
   Seven short parts. Each shows a few letters to tap and hear, one rule, and four questions, one at a time.
   Sounds are written the way an English speaker would read them; capitals mark the stressed part. Nothing here needs a voice to work.
   PARTS: [title, what you can do, lead, letters, rule, questions]
   letters: [letters, sound, example, how it sounds, meaning]      questions: see ask() */
window.Reading = (() => {
  const { esc, icon, mark, read, write, hit } = window.UI;
  const STORE = "sprechen-reading-v1", saved = read(STORE, { done: {} });
  const view = () => document.getElementById("view-read");
  const canTTS = Boolean(window.TTS?.supported);
  /* h: hear a word, choose its spelling.  s: see a word, choose how it sounds.
     [kind, word, how it sounds, options, right one, why] */
  const PARTS = [
    ["Vowels", "a, e, i, o, u", "German vowels are pure and steady. Say one sound and hold it, without sliding into another.", [
      ["a", "ah, as in father", "Name", "NAH-muh", "name"],
      ["e", "ay, cut short before the y", "Tee", "tay", "tea"],
      ["i", "ee, as in see", "Kino", "KEE-noh", "cinema"],
      ["o", "oh, as in go", "Foto", "FOH-toh", "photo"],
      ["u", "oo, as in food", "gut", "goot", "good"],
      ["-e", "uh, at the end of a word", "danke", "DAHN-kuh", "thank you"]
    ], "Say the final *e* in *Name*. *Name* has two beats: NAH-muh.", [
      ["s", "Name", "NAH-muh", ["naym", "NAH-muh", "nahm"], 1, "*a* is “ah”, and you say the *e* at the end."],
      ["h", "gut", "goot", ["gut", "Gott", "geht"], 0, "*u* is “oo”. *Gott* means God, and *geht* means goes."],
      ["s", "Kino", "KEE-noh", ["KYE-noh", "KIN-oo", "KEE-noh"], 2, "*i* is “ee”, *o* is “oh”."],
      ["s", "Hose", "HOH-zuh", ["hohz", "HOH-zuh", "HOO-zee"], 1, "Two beats, because the *e* counts. *Hose* means trousers."]
    ]],
    ["Long or short", "Tee, Bahn, Bett", "Every vowel has a long and a short version. The letters after it tell you which one to say.", [
      ["ee", "a double vowel is long", "Tee", "tay", "tea"],
      ["ah", "h after a vowel is silent and makes it long", "Bahn", "bahn", "railway"],
      ["tt", "a double consonant makes the vowel short", "Bett", "bet", "bed"],
      ["mm", "short again", "kommen", "KOM-en", "to come"]
    ], "Double consonant: short. Silent *h* or double vowel: long. *offen* is short, *Ofen* is long.", [
      ["h", "Ofen", "OH-fen", ["Ofen", "offen"], 0, "One *f*, so the *o* is long. *Ofen* means oven, *offen* means open."],
      ["s", "Uhr", "oor", ["OO-her", "oor", "ur"], 1, "The *h* is silent. It only makes the *u* long. *Uhr* means clock."],
      ["h", "Bett", "bet", ["Beet", "Bett"], 1, "Short, because of *tt*. *Beet* is a flower bed, with a long “ay”."],
      ["s", "zehn", "tsayn", ["TSAY-hen", "tsen", "tsayn"], 2, "Silent *h*, long *e*. *zehn* means ten."]
    ]],
    ["Two letters, one sound", "ei, ie, au, eu", "These pairs keep the same sound. Learn four sounds and you can read hundreds of words.", [
      ["ei", "eye", "mein", "mine", "my"],
      ["ie", "ee", "Liebe", "LEE-buh", "love"],
      ["au", "ow, as in cow", "Haus", "house", "house"],
      ["eu", "oy, as in boy", "neun", "noyn", "nine"],
      ["äu", "oy, the same again", "Häuser", "HOY-zuh", "houses"]
    ], "For *ei* and *ie*, say the English name of the **second** letter: *ei* is “eye”, *ie* is “ee”.", [
      ["h", "Lied", "leet", ["Leid", "Lied"], 1, "*ie* is “ee”. *Lied* means song, *Leid* means sorrow."],
      ["s", "Eis", "ice", ["ees", "ayss", "ice"], 2, "*ei* is “eye”. *Eis* means ice cream."],
      ["s", "Euro", "OY-roh", ["OY-roh", "YOO-roh", "AY-roh"], 0, "*eu* is “oy”, also in the name of the money."],
      ["h", "Reise", "RYE-zuh", ["Riese", "Reise"], 1, "*ei* is “eye”. *Reise* means journey, *Riese* means giant."]
    ]],
    ["The new letters", "ä, ö, ü, ß", "Four letters you won’t find in English. The dots change the sound, and often the meaning too.", [
      ["ä", "e, as in bed", "Äpfel", "EP-fel", "apples"],
      ["ö", "say ay, but round your lips as for oh", "hören", "HÖ-ren", "to hear"],
      ["ü", "say ee, but round your lips as for oo", "Tür", "tür", "door"],
      ["ß", "a sharp s, never a b", "heiß", "hice", "hot"]
    ], "No *ß* or dots on your keyboard? Write *ss*, *ae*, *oe* and *ue*. Everyone will understand you.", [
      ["s", "heiß", "hice", ["hibe", "heess", "hice"], 2, "*ei* is “eye” and *ß* is a sharp s."],
      ["h", "Mütter", "MÜ-tuh", ["Mutter", "Mütter"], 1, "With dots it’s more than one: *Mutter* is mother, *Mütter* is mothers."],
      ["h", "schon", "shohn", ["schon", "schön"], 0, "No dots, so a plain “oh”. *schon* means already, *schön* means beautiful."],
      ["s", "Käse", "KAY-zuh", ["KAH-zuh", "KAY-zuh", "kayz"], 1, "Here *ä* is long, close to “ay”, and the final *e* counts. *Käse* means cheese."]
    ]],
    ["Letters that trick you", "w, v, z, s, j, r", "You know these letters, but in German they do a different job.", [
      ["w", "v, as in very", "Wasser", "VAH-suh", "water"],
      ["v", "usually f", "Vater", "FAH-tuh", "father"],
      ["z", "ts, as in cats", "Zug", "tsook", "train"],
      ["s", "z before a vowel", "Sonne", "ZON-uh", "sun"],
      ["j", "y, as in yes", "ja", "yah", "yes"],
      ["r", "made far back, at the throat", "rot", "roht", "red"],
      ["-er", "uh, with no r at the end", "Mutter", "MOO-tuh (oo as in book)", "mother"],
      ["-d", "t, at the end of a word", "Hund", "hoont (oo as in book)", "dog"]
    ], "At the end of a word *b*, *d* and *g* turn hard: *gelb* ends in p, *Hund* in t and *Zug* in k.", [
      ["s", "Wein", "vine", ["ween", "vine", "wine"], 1, "*w* is “v” and *ei* is “eye”. *Wein* means wine."],
      ["s", "vier", "feer", ["veer", "vyer", "feer"], 2, "*v* is “f” and *ie* is “ee”. *vier* means four."],
      ["h", "Zoo", "tsoh", ["so", "Zoo"], 1, "*z* is “ts”. The word *so* starts with a soft “z”."],
      ["s", "Januar", "YAH-noo-ar", ["YAH-noo-ar", "JAN-yoo-ar", "ZHAH-noo-ar"], 0, "*j* is “y”. You can read a calendar now."]
    ]],
    ["Letters in groups", "sch, ch, sp, st", "Long German words look less wild when you see the groups in them.", [
      ["sch", "sh", "Schule", "SHOO-luh", "school"],
      ["ch", "after e, i: like the h in huge", "ich", "ikh, softly", "I"],
      ["ch", "after a, o, u: rough, as in Loch Ness", "acht", "akht", "eight"],
      ["st-", "sht, at the start", "Straße", "SHTRAH-suh", "street"],
      ["sp-", "shp, at the start", "Sport", "shport", "sport"],
      ["qu", "kv", "Quark", "kvark", "a soft white cheese"],
      ["-ig", "like ich, at the end", "zwanzig", "TSVAHN-tsikh", "twenty"]
    ], "Cut long words into pieces: *Bahn·hof·straße* is just railway, yard and street.", [
      ["s", "Stein", "shtine", ["steen", "stayn", "shtine"], 2, "*st* at the start is “sht”, *ei* is “eye”. *Stein* means stone."],
      ["h", "Tisch", "tish", ["Tisch", "dich"], 0, "*sch* is “sh”. *Tisch* means table, *dich* means you."],
      ["s", "Spiel", "shpeel", ["speel", "shpeel", "spile"], 1, "*sp* is “shp”, *ie* is “ee”. *Spiel* means game."],
      ["h", "Nacht", "nakht", ["nackt", "Nacht"], 1, "The rough *ch* in *Nacht*, night. *nackt* means naked, so it’s worth knowing."]
    ]],
    ["Read the station", "Signs and your first sentence", "Say each one out loud first. Then tap it and compare.", [
      ["Zug", "z is ts, final g is k", "Zug", "tsook", "train"],
      ["Ausgang", "au is ow", "Ausgang", "OWSS-gang", "exit"],
      ["Bahnhof", "say Bahn, then hof with an h", "Bahnhof", "BAHN-hohf", "railway station"],
      ["Straße", "st is sht, ß is s", "Straße", "SHTRAH-suh", "street"],
      ["Zeitung", "ei is eye", "Zeitung", "TSY-toong", "newspaper"],
      ["zwei", "w is v", "zwei", "tsvy", "two"]
    ], "All nouns start with a capital letter in German, wherever they stand. It helps you find the things in a sentence.", [
      ["s", "Ich heiße Alex.", "ikh HYE-suh AH-lex", ["itch HEE-suh AH-lex", "ikh HYE-suh AH-lex", "ikh hayz AH-lex"], 1, "“My name is Alex.” Now try it with your own name."],
      ["h", "zwei", "tsvy", ["zwei", "drei", "frei"], 0, "*zw* is “tsv”. *drei* means three, *frei* means free."],
      ["s", "Eingang", "INE-gang", ["EEN-gang", "AYN-gang", "INE-gang"], 2, "*ei* is “eye”. *Eingang* is the way in, *Ausgang* the way out."],
      ["s", "Wie heißt du?", "vee hyst doo", ["vye heest doo", "vee hyst doo", "wee hayst duh"], 1, "“What’s your name?” Now you can answer that too."]
    ]]
  ];
  const rich = text => mark(text.replace(/\*\*(.+?)\*\*/g, "\u0001$1\u0002")).replace(/\u0001/g, "<b>").replace(/\u0002/g, "</b>");
  const count = () => PARTS.filter((_, i) => saved.done[i]).length;
  const nextPart = () => { const i = PARTS.findIndex((_, n) => !saved.done[n]); return i < 0 ? 0 : i; };
  const sayBtn = (word, cls = "icon-btn") => canTTS ? `<button class="${cls}" type="button" data-say="${esc(word)}" aria-label="Listen to the example">${icon("sound")}</button>` : "";

  function home() {
    const n = count(), all = n === PARTS.length;
    view().innerHTML = `<picture class="read-wall"><source media="(max-width: 760px)" srcset="assets/scenes/lesen-tall.webp" width="1280" height="1720"><img src="assets/scenes/lesen-wide.webp" width="2800" height="1147" alt="Station wall with the letters Ä, Ö, Ü and ß"></picture>
      <div class="read-page read-home">
      <header class="first-word">
        <div><h1>Read German aloud</h1>
          <p>${all ? "You’ve finished all seven parts." : n ? `You’ve finished ${n} of 7 parts.` : "Start with a word you can say right now."}</p>
        </div>
        <div>
          <p class="say-hello"><span lang="de">Hallo!</span> ${sayBtn("Hallo!")}</p>
          <p><b>hah-LOH</b> · Hello!</p>
          <p>${all ? "Take that greeting into your first conversation." : 'Say it aloud. Hold the last sound. That’s the German letter <b lang="de">o</b>.'}</p>
          <div class="action-row">${all ? `<a class="button primary big onward" href="#/stunden/1">Go to lesson 1${icon("exit")}</a>` : `<a class="button primary big onward" href="#/lesen/${nextPart() + 1}">${n ? "Continue" : "Start with vowels"}${icon("exit")}</a><a href="#/stunden/1">Skip to lesson 1</a>`}</div>
        </div>
      </header>
      <h2>Seven short parts</h2>
      <ol class="rows read-list">${PARTS.map(([title, what], i) => `<li class="${saved.done[i] ? "done" : ""}"><a href="#/lesen/${i + 1}"><i aria-hidden="true">${saved.done[i] ? icon("check") : ""}</i><span><b>${title}</b><small${i < 6 ? ' lang="de"' : ""}>${what}</small></span>${saved.done[i] ? '<span class="sr-only">done</span>' : ""}${icon("next", "go-ic")}</a></li>`).join("")}</ol>
      <p class="subtle">Want to spell your name on the phone? That uses the names of the letters: <a href="#/alltag/alphabet">hear the alphabet</a>.</p></div>`;
  }

  let at = -1, q = 0, chosen = null;
  function part() {
    const [title, , lead, letters, rule] = PARTS[at], last = at === PARTS.length - 1;
    view().innerHTML = `<div class="read-page"><div class="step-top"><a class="icon-btn" href="#/lesen" aria-label="All parts">${icon("close")}</a><ol class="track" aria-label="Part ${at + 1} of ${PARTS.length}">${PARTS.map((_, i) => `<li class="${i === at ? "now" : saved.done[i] ? "ok" : ""}"></li>`).join("")}</ol></div>
      <header class="view-head"><h1>${title}</h1><p class="lead">${rich(lead)}</p></header>
      <ul class="tiles ${last ? "words" : ""}">${letters.map(([ch, sound, word, how, en]) => `<li><button type="button" class="tile"${canTTS ? ` data-say="${esc(word)}"` : " disabled"}><b lang="de">${esc(ch)}</b></button><p><span class="tile-sound">${esc(sound)}</span>${last ? "" : `<b lang="de">${esc(word)}</b>`}<small>${esc(how)} · ${esc(en)}</small></p></li>`).join("")}</ul>
      <p class="read-rule">${rich(rule)}</p>
      <section class="read-check" aria-labelledby="checkTitle"><h2 id="checkTitle">Now you</h2><div id="readTask"></div></section></div>`;
    q = 0; chosen = null; ask();
  }
  const task = (k, answer) => {
    const [kind, word, how, options, right] = PARTS[at][5][k], open = answer === null, hear = kind === "h";
    return `<p class="read-ask">${hear ? canTTS ? "Which word do you hear?" : `Which word sounds like “${esc(how)}”?` : `<span>How do you say <b class="de" lang="de">${esc(word.replace(/[.?]$/, ""))}</b>?</span>`}${hear && canTTS ? ` ${sayBtn(word)}` : ""}</p>
      <div class="options">${options.map((o, i) => `<button class="option ${open ? "" : i === right ? "correct" : i === answer ? "wrong" : ""}" type="button" data-read="${i}"${hear ? ' lang="de"' : ""} ${open ? "" : "disabled"}><span>${esc(o)}</span></button>`).join("")}</div>
      ${hear && canTTS ? `<details class="no-sound"><summary>No sound?</summary><p>It’s said “${esc(how)}”.</p></details>` : ""}`;
  };
  function ask(focus) {
    const list = PARTS[at][5], box = document.getElementById("readTask"), open = chosen === null, [, word, , , right, why] = list[q], next = PARTS[at + 1];
    const end = q === list.length - 1;
    box.innerHTML = `<p class="subtle">${q + 1} of ${list.length}</p>${task(q, chosen)}
      <div class="hold"><div class="feedback ghost" aria-hidden="true"><b>Try it this way.</b><p>${rich(why)} ${sayBtn(word)}</p></div>${open ? "" : `<div class="feedback ${chosen === right ? "ok" : "bad"}" role="status"><b>${chosen === right ? "You got it." : "Try it this way."}</b><p>${rich(why)} ${sayBtn(word)}</p></div>`}</div>
      <div class="drill-do">${open ? `<span class="button primary big ghost-slot" aria-hidden="true">Next</span>` : end ? `<a class="button primary big onward" href="${next ? `#/lesen/${at + 2}` : "#/stunden/1"}">${next ? `Next: ${next[0].toLowerCase()}` : "Go to lesson 1"}${icon("exit")}</a>` : `<button class="button primary big" type="button" data-read-next>Next</button>`}</div>`;
    if (focus) {
      const target = box.querySelector(focus);
      target?.focus({ preventScroll: true });
      if (target && target.getBoundingClientRect().bottom > innerHeight - 80) target.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }
  document.addEventListener("click", event => {
    const b = event.target.closest?.("#view-read button"); if (!b) return;
    if ("read" in b.dataset && chosen === null) {
      const [, word, , , right] = PARTS[at][5][q];
      chosen = Number(b.dataset.read); hit();
      if (q === PARTS[at][5].length - 1) { saved.done[at] = 1; write(STORE, saved); }
      ask(".drill-do .primary");
      if (canTTS && chosen === right) window.TTS.speak([["D", word]], { times: 1, rate: .8 });
    } else if ("readNext" in b.dataset) {
      q += 1; chosen = null; ask(".option");
      const [kind, word] = PARTS[at][5][q];
      if (kind === "h" && canTTS) window.TTS.speak([["D", word]], { times: 1, rate: .8, control: ".read-ask .icon-btn" });
    }
  });
  function render(sub = "") {
    const n = Number(sub) - 1;
    if (PARTS[n]) { at = n; part(); } else { at = -1; home(); }
  }
  const title = sub => PARTS[Number(sub) - 1]?.[0] || "Learn to read German";
  window.Practice.register("lesen", { title, el: "view-read", render });
  return { parts: PARTS, count, total: PARTS.length, finished: () => count() === PARTS.length };
})();
