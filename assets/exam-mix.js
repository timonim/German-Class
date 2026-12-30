/* Wortbahn — exam mix (#/test/mix/a1 and #/test/mix/a2): one short task from almost every part of the exam,
   one per screen, explained at once and without a clock. Tasks come from exam-mix-a1.js and exam-mix-a2.js first,
   then from the mock exams. A text that was shown goes to the back of the queue, with all its questions. */
window.ExamMix = (() => {
  const { esc, icon, shuffle, read, write, hit } = window.UI, STORE = "sprechen-exam-mix-v1";
  // seen: task → number of the mix that showed it last. turn: place in the mix → which kind of task comes next.
  const saved = { seen: {}, done: 0, turn: {}, ...read(STORE, {}) };
  saved.n ??= Math.max(saved.done, 0, ...Object.values(saved.seen));
  const view = () => document.getElementById("view-quiz"), br = t => esc(t).replace(/\n/g, "<br>");
  const RF = ["Richtig", "Falsch"], JN = ["Ja", "Nein"];
  let m = null;

  /* ---------------------------------------------------------------- tasks: every kind in one shape
     `group` names the text a question belongs to. `own` marks tasks that exist only here. */
  const say = lines => lines.map(x => [x[0], x.slice(3)]);
  const own = (id, list, make) => list.map((x, i) => ({ key: `mix-${id}-${i}`, own: true, ...make(x, i) }));
  const ownParts = (id, list, make) => list.flatMap((x, i) => make(x, i).map((t, k) => ({ key: `mix-${id}-${i}-${k}`, group: `mix-${id}-${i}`, own: true, ...t })));
  const heardTask = (part, plays, hint) => ({ module: "Hören", part, type: "pick", plays, hint });
  const readTask = (part, hint) => ({ module: "Lesen", part, type: "pick", hint });
  const letterTask = (key, w, extra) => w.points.map((point, i) => ({ key: `${key}-${i}`, group: key, module: "Schreiben", type: "write", hint: "Write one or two sentences for this point.", text: ["", w.task], q: point, model: w.model, ...extra }));
  const ownLetters = (id, list, extra) => list.flatMap(([name, task, points, model]) => letterTask(`mix-${id}-${name}`, { task, points, model }, { own: true, ...extra }));
  const speakTask = (part, hint) => ({ module: "Sprechen", part, type: "speak", hint });

  // Kinds that both levels share.
  const reply = (id, list, link) => own(id, list, ([line, o, a, why]) => ({ module: "Sprechen", part: "Reaktion", type: "pick", plays: 2, hint: "Listen to your partner. What do you answer?", q: "Was antworten Sie?", lines: say([line]), o, a, why, link }));
  const gap = (id, list, link) => own(id, list, ([task, text, o, a, why]) => ({ module: "Schreiben", part: "Kontrolle", type: "pick", hint: "The writer forgot one point. Which one?", task, text: ["", text], q: "Was fehlt?", o, a, why, link }));
  const order = (id, list, link) => own(id, list, ([task, lines]) => {
    const middle = lines.slice(1, -2);
    let bank; do bank = shuffle(middle.map((_, i) => i)); while (bank.every((x, i) => x === i));
    return { module: "Schreiben", part: "Textaufbau", type: "order", hint: "Tap the sentences in the right order.", q: task, first: lines[0], last: lines.slice(-2).join("\n"), middle, bank, picked: [], link };
  });

  // Numbers, names, prices, times and dates are made up fresh each time.
  const some = list => list[Math.floor(Math.random() * list.length)], num = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  function dictation(level) {
    const { nw, spellOut, informalTime } = window.A1Exam, hard = level === "a2";
    const ordinal = n => ({ 1: "ersten", 3: "dritten", 7: "siebten", 8: "achten" })[n] || nw(n) + (n < 20 ? "ten" : "sten");
    const two = n => String(n).padStart(2, "0"), who = () => some(["F", "M"]);
    const name = some(["Brandt", "Schäfer", "Kowalski", "Yildirim", "Jäger", "Vogt", "Weiß", "Petrova", "Hübner", "Quandt", "Fischer", "Nguyen", "Zielke", "Böhm", "Martinez", "Krüger", "Ahmadi", "Lindholm", "Bayer"]);
    const phone = ["0", "1", some(["5", "6", "7"]), String(num(0, 9)), ...Array.from({ length: 5 }, () => String(num(0, 9)))];
    const [euro, wrongEuro] = shuffle([num(3, 19), num(21, 98)]), cent = some([20, 35, 49, 50, 75, 90, 95]);
    const h = num(7, 11), min = some([15, 30, 45, 10, 20, 50]), later = some([15, 30, 45].filter(x => x !== min));
    const day = num(1, 28), month = num(2, 11), otherDay = day > 15 ? day - 7 : day + 7;
    const clock = [`${h}:${two(min)}`, `${h}.${two(min)}`, `${h + 12}:${two(min)}`, `${h + 12}.${two(min)}`];
    const date = [`${day}.${month}.`, `${day}. ${MONTHS[month - 1]}`, `${day}.${month}`, `${two(day)}.${two(month)}.`, `${two(day)}.${two(month)}`];
    return [
      ["name", "Name", "Listen and write the name.", { a: [name] }, `Guten Tag, mein Name ist ${name}. Ich buchstabiere: ${spellOut(name)}.`],
      ["phone", "Telefonnummer", "Listen and write the number.", { a: [phone.join("")], digits: true }, `${hard ? "Rufen Sie mich bitte am Nachmittag zurück. Sie erreichen mich unter" : "Meine Nummer ist"}: ${phone.slice(0, 4).map(x => nw(Number(x))).join(", ")}. ${phone.slice(4).map(x => nw(Number(x))).join(", ")}.`],
      ["price", "Preis in Euro", "Listen and write the price.", { a: [`${euro},${cent}`, `${euro}.${cent}`], unit: /\s*(€|euro)$/i }, hard ? `Früher hat die Karte ${nw(wrongEuro)} Euro gekostet. Jetzt bezahlen Sie ${nw(euro)} Euro ${nw(cent)}.` : `Das macht zusammen ${nw(euro)} Euro ${nw(cent)}, bitte.`],
      ["time", "Uhrzeit", "Listen and write the time, like 7:30.", { a: clock, unit: /\s*uhr$/i }, hard ? `Der Kurs beginnt heute nicht um ${informalTime(h, later)}, sondern um ${informalTime(h, min)}.` : `Wir treffen uns um ${informalTime(h, min)}. Bis dann!`],
      ["date", "Datum", "Listen and write the date, like 5.3.", { a: date }, hard ? `Ihr Termin am ${ordinal(otherDay)} ${MONTHS[month - 1]} geht leider nicht. Bitte kommen Sie am ${ordinal(day)} ${MONTHS[month - 1]}.` : `Ich habe am ${ordinal(day)} ${MONTHS[month - 1]} Geburtstag.`]
    ].map(([id, q, hint, field, line]) => ({ key: `mix-${level}-dict-${id}`, own: true, module: "Hören", part: "Diktat", type: "field", plays: 2, hint, q, field, lines: [[who(), line]], link: `#/alltag/${{ name: "buchstabieren", time: "uhr/hoeren" }[id] || "zahlen"}` }));
  }

  /* Each entry is one place in the mix. The kinds in it take turns. */
  function a1() {
    const X = window.A1_EXAM, N = window.EXAM_MIX_A1, pool = window.A1Exam.pool, write = "#/test/schreiben";
    const L1 = readTask("Teil 1", "True or false?"), L2 = readTask("Teil 2", "Which one fits?"), L3 = readTask("Teil 3", "True or false?");
    const H1 = heardTask("Teil 1", 2, "Listen to the conversation. It plays twice."), H2 = heardTask("Teil 2", 1, "Read the sentence first. The announcement plays only once."), H3 = heardTask("Teil 3", 2, "Listen to the phone message. It plays twice.");
    const heard = (teil, base) => pool(teil).map(x => ({ ...base, key: x.key, teil, lines: x.lines, q: x.q, o: x.o || RF, a: x.o ? x.a : x.a ? 0 : 1 }));
    const ask = (thema, [word, question, answer]) => ({ q: `${thema}: ${word}`, model: `${question}\n${answer}` }), request = ([sign, word, question, answer]) => ({ q: `${sign} ${word}`, model: `${question}\n${answer}` });
    const ASK = speakTask("Teil 2", "Ask a question with this word. Then answer it yourself."), REQUEST = speakTask("Teil 3", "Ask for this politely. Then answer."), T2 = { part: "Teil 2" };
    const form = { module: "Schreiben", part: "Teil 1", type: "field", hint: "Copy the missing detail for the form." };
    const h1 = [...own("h1", N.hear1, ([q, o, a, ...lines]) => ({ ...H1, q, o, a, lines: say(lines) })), ...heard("h1", H1)];
    const h2 = [...own("h2", N.hear2, ([q, yes, line]) => ({ ...H2, q, o: RF, a: yes ? 0 : 1, lines: say([line]) })), ...heard("h2", H2)];
    const h3 = [...own("h3", N.hear3, ([q, o, a, ...lines]) => ({ ...H3, q, o, a, lines: say(lines) })), ...heard("h3", H3)];
    const l1 = [...ownParts("l1", N.texts, ([title, text, items]) => items.map(([q, yes, why]) => ({ ...L1, text: [title, text], q, o: RF, a: yes ? 0 : 1, why }))),
      ...pool("l1").flatMap((t, i) => t.items.map(x => ({ ...L1, key: x.key, group: `l1-${i}`, teil: "l1", text: [t.title, t.text], q: x.q, o: RF, a: x.a ? 0 : 1 })))];
    const l2 = [...own("l2", N.ads, ([q, one, two, a, why]) => ({ ...L2, q, ads: [one, two], a, why })), ...pool("l2").map(x => ({ ...L2, key: x.key, teil: "l2", q: x.q, ads: x.ads, a: x.a, why: x.why }))].map(t => ({ ...t, o: t.ads.map(ad => ad[0]) }));
    const l3 = [...own("l3", N.signs, ([place, sign, q, yes, why]) => ({ ...L3, place, sign, q, o: RF, a: yes ? 0 : 1, why })), ...pool("l3").map(x => ({ ...L3, key: x.key, teil: "l3", place: x.place, sign: x.sign, q: x.q, o: RF, a: x.a ? 0 : 1, why: x.why }))];
    const forms = [...ownParts("form", N.forms, ([title, text, fields]) => fields.map(([q, a, how]) => ({ ...form, text: [title, text], q, field: { a, digits: how === "digits", loose: how === "loose" ? a[0].toLowerCase().split(" ") : null } }))),
      ...pool("s1").flatMap(f => f.fields.filter(x => x.a && !x.choice).map(x => ({ ...form, key: `${f.key}-${x.label}`, group: f.key, text: [f.form, f.text], q: x.label, field: x })))];
    const letters = [...ownLetters("a1", N.letters, T2), ...Object.entries(X.letters).flatMap(([id, w]) => letterTask(`a1-${id}`, w, T2))];
    const asks = [...ownParts("ask", N.ask, ([thema, cards]) => cards.map(c => ({ ...ASK, ...ask(thema, c) }))),
      ...X.sets.flatMap(s => s.sprechen.teil2.flatMap(t => t.cards.map(c => ({ ...ASK, key: `${s.id}-p2-${c[0]}`, group: `${s.id}-${t.thema}`, ...ask(t.thema, c) }))))];
    const requests = [...own("request", N.request, c => ({ ...REQUEST, ...request(c) })), ...X.sets.flatMap(s => s.sprechen.teil3.map(c => ({ ...REQUEST, key: `${s.id}-p3-${c[1]}`, ...request(c) })))];
    const intro = own("intro", N.intro, ([q, model]) => ({ ...speakTask("Teil 1", "Answer the examiner out loud."), q, model }));
    return { h1: [h1], h2: [h2], h3: [h3], l1: [l1], l2: [l2], l3: [l3], detail: [forms, dictation("a1")],
      write: [letters, order("a1-order", N.order, write), letters, gap("a1-gap", N.gap, write)], speak: [asks, reply("a1-reply", N.reply, "#/test/sprechen"), requests, intro] };
  }

  const HINTS = {
    hoeren: ["Listen to the radio or phone message. It plays twice.", "Read the question first. The conversation plays only once.", "Read the question first. The conversation plays only once.", "Listen to the interview. It plays twice."],
    lesen: ["Read the newspaper article and finish the sentence.", "Which floor do you go to?", "Read the e-mail and finish the sentence.", "Which ad fits? If none does, choose X."]
  };
  function a2() {
    const X = window.A2_EXAM, N = window.EXAM_MIX_A2, ABC = ["a", "b", "c", "d", "e", "f", "X"];
    const H = n => ({ ...heardTask(`Teil ${n}`, n === 1 || n === 4 ? 2 : 1, HINTS.hoeren[n - 1]), link: `#/test/a2/hoeren-${n}` }), L = n => ({ ...readTask(`Teil ${n}`, HINTS.lesen[n - 1]), link: `#/test/a2/lesen-${n}` });
    // In the practice set, Lesen and Hören Teil 2 and 4 have one text for all five questions.
    const set = (mod, n) => { const t = X[mod].find(x => x.n === n); return t.items.map((x, i) => ({ ...(mod === "lesen" ? L(n) : H(n)), key: `a2-${mod}-${n}-${i}`, group: x.lines ? null : `a2-${mod}-${n}`, text: t.text, lines: x.lines || t.lines, q: mod === "hoeren" && n === 2 ? `Was macht Karla am ${x.q}?` : x.q, o: x.o, a: x.a, why: x.why })); };
    const heard = (id, n, list) => own(id, list, ([q, o, a, why, ...lines]) => ({ ...H(n), q, o, a, why, lines: say(lines) }));
    const texts = (id, n, list) => ownParts(id, list, ([title, text, items]) => items.map(([q, o, a, why]) => ({ ...L(n), text: [title, text], q, o, a, why })));
    const weeks = ownParts("a2-h2", N.weeks, ([name, o, days, ...lines]) => days.map(([day, a, why]) => ({ ...H(2), lines: say(lines), q: `Was macht ${name} am ${day}?`, o, a, why })));
    const talks = ownParts("a2-h4", N.talks, ([items, ...lines]) => items.map(([q, yes, why]) => ({ ...H(4), lines: say(lines), q, o: JN, a: yes ? 0 : 1, why })));
    const ads = ownParts("a2-l4", N.ads, ([text, people]) => people.map(([q, right, why]) => ({ ...L(4), text: ["Anzeigen im Internet", text], q, o: ABC, a: ABC.indexOf(right), why })));
    const wlink = "#/test/a2/schreiben", slink = "#/test/a2/sprechen", W1 = { part: "Teil 1", link: wlink }, W2 = { part: "Teil 2", link: wlink };
    const letter = (id, extra) => letterTask(`a2-${id}`, X.schreiben.find(w => w.id === id), extra);
    const [ask, tell, plan] = X.sprechen, asked = ask.model.match(/[^?]+\?/g).map(x => x.trim()), S = (n, hint) => ({ ...speakTask(`Teil ${n}`, hint), link: slink });
    const ASK = S(1, "Ask your partner a question about this. Then answer it yourself."), TELL = S(2, "Talk about this for about a minute. The words help you."), PLAN = S(3, "Find a time together. Play both people. This is your calendar:");
    const asks = [...own("a2-ask", N.ask, ([q, model]) => ({ ...ASK, q, model })), ...ask.cards.map((q, i) => ({ ...ASK, key: `a2-p1-${i}`, q, model: asked[i] }))];
    const tells = [...own("a2-tell", N.tell, ([q, cards, model]) => ({ ...TELL, q, cards, model })), { ...TELL, key: "a2-p2", q: tell.topic, cards: tell.cards, model: tell.model }];
    const plans = [...own("a2-plan", N.plan, ([q, cards, model]) => ({ ...PLAN, q, cards, model })), { ...PLAN, key: "a2-p3", q: "Sie möchten am Samstag ein Geschenk für Patrick kaufen.", cards: plan.cards, model: plan.model }];
    return { h1: [[...heard("a2-h1", 1, N.hear1), ...set("hoeren", 1)]], h3: [[...heard("a2-h3", 3, N.hear3), ...set("hoeren", 3)]],
      find: [[...texts("a2-l2", 2, N.boards), ...set("lesen", 2)], [...ads, ...set("lesen", 4)]], text: [[...texts("a2-l1", 1, N.articles), ...set("lesen", 1)], [...texts("a2-l3", 3, N.mails), ...set("lesen", 3)]],
      long: [[...weeks, ...set("hoeren", 2)], [...talks, ...set("hoeren", 4)]], write: [[...ownLetters("a2-sms", N.sms, W1), ...letter("sms", W1)], [...ownLetters("a2-mail", N.mail, W2), ...letter("mail", W2)]],
      skill: [order("a2-order", N.order, wlink), dictation("a2"), gap("a2-gap", N.gap, wlink)], speak: [asks, tells, reply("a2-reply", N.reply, slink), plans] };
  }

  /* ---------------------------------------------------------------- choosing */
  // The text that was shown longest ago comes first: new ones from this file, then new ones from the mock exams.
  function choose(list) {
    const last = {}, name = t => t.group || t.key;
    for (const t of list) last[name(t)] = Math.max(last[name(t)] || 0, saved.seen[t.key] || 0);
    const rank = t => last[name(t)] ? last[name(t)] + 1 : t.own ? 0 : 1;
    const best = Math.min(...list.map(rank)), text = name(some(list.filter(t => rank(t) === best)));
    return shuffle(list.filter(t => name(t) === text)).sort((a, b) => (saved.seen[a.key] || 0) - (saved.seen[b.key] || 0))[0];
  }
  // Answers move around, except numbers, times and fixed labels, which read better in order.
  const FIXED = /\d|^(Ja|Nein|Richtig|Falsch|[a-fX]|(Ein|Zwei|Drei|Vier|Fünf|Sechs)\.|.* (Tage|Wochen?)\.)$/;
  function mixAnswers(t) {
    if (t.type !== "pick" || t.o.some(x => FIXED.test(x)) && !t.ads) return t;
    const turn = shuffle(t.o.map((_, i) => i));
    return { ...t, o: turn.map(i => t.o[i]), ads: t.ads && turn.map(i => t.ads[i]), a: turn.indexOf(t.a) };
  }
  // A new order every time: never two tasks of the same part in a row, and nothing to write or say at the very start.
  function arrange(items) {
    for (let i = 0; i < 300; i++) { const list = shuffle(items); if (list[0].type === "pick" && list.every((t, k) => !k || t.module !== list[k - 1].module)) return list; }
    return items;
  }
  function start(level) {
    TTS.stop();
    saved.n += 1;
    const slots = level === "a2" ? a2() : a1();
    const items = Object.entries(slots).map(([slot, all]) => {
      const kinds = TTS.supported ? all : all.filter(list => list[0].part !== "Diktat");      // without a voice its text would give the answer
      const id = `${level}-${slot}`, turn = saved.turn[id] ?? Math.floor(Math.random() * kinds.length);
      saved.turn[id] = (turn + 1) % kinds.length;
      return choose(kinds[turn % kinds.length]);
    });
    m = { level, n: saved.n, at: 0, items: arrange(items).map(t => ({ ...mixAnswers(t), left: t.plays })) };
    write(STORE, saved);
    show();
  }

  /* ---------------------------------------------------------------- one task */
  const cur = () => m.items[m.at];
  const script = lines => `<div class="reading-text" lang="de">${lines.map(([, x]) => `<p>${esc(x)}</p>`).join("")}</div>`;
  const model = t => `<p lang="de">${br(t.model)} ${TTS.supported ? `<button class="icon-btn" type="button" data-mix-say aria-label="Listen to the example">${icon("sound")}</button>` : ""}</p>`;

  function sound(t) {
    if (!TTS.supported) return t.done ? "" : script(t.lines);
    const on = t.playing, left = t.done ? 1 : t.left;
    const note = t.done ? "Listen again" : on ? "" : left < 1 ? "No plays left" : left === 1 ? "Plays once" : "Plays twice";
    return `<div class="mix-play"><button class="play" type="button" data-mix-play aria-label="${on ? (t.paused ? "Continue" : "Pause") : "Play"}" ${!on && left < 1 ? "disabled" : ""}>${icon(on ? (t.paused ? "play" : "pause") : "sound")}</button><span class="subtle">${left < t.plays && left === 1 && !on && !t.done ? "One play left" : note}</span></div>`;
  }

  function show(focus) {
    const t = cur(), el = view();
    if (!t) return end();
    if (!saved.seen[t.key] || saved.seen[t.key] < m.n) { saved.seen[t.key] = m.n; write(STORE, saved); }
    const a = t.done, state = k => a ? (k === t.a ? "correct" : k === a.pick ? "wrong" : "") : "";
    let body = "";
    if (t.task) body += `<p lang="de">${esc(t.task)}</p>`;
    if (t.text) body += `<div class="ex-letter-text" lang="de">${t.text[0] ? `<p class="reading-title">${esc(t.text[0])}</p>` : ""}${br(t.text[1])}</div>`;
    if (t.sign) body += `<div><p class="subtle" lang="de">${esc(t.place)}</p><div class="ex-sign small" lang="de">${br(t.sign)}</div></div>`;
    if (t.lines) body += sound(t);
    body += `<p class="big-cue small" lang="de">${esc(t.q)}</p>`;
    if (t.cards) body += `<ul class="mix-cards" lang="de">${t.cards.map(c => `<li>${esc(c)}</li>`).join("")}</ul>`;
    if (t.type === "order") {
      const line = (k, i) => a ? `<li class="${k === i ? "correct" : "wrong"}">${esc(t.middle[k])}</li>` : `<li><button type="button" data-mix-back="${i}">${esc(t.middle[k])}</button></li>`;
      body += `<div class="ex-letter-text mix-order" lang="de"><p>${esc(t.first)}</p><ol>${t.picked.map(line).join("")}${t.picked.length < t.middle.length ? `<li class="mix-hole" aria-hidden="true"></li>` : ""}</ol><p>${br(t.last)}</p></div>
        ${a ? "" : `<div class="options" lang="de">${t.bank.filter(k => !t.picked.includes(k)).map(k => `<button class="option" type="button" data-mix-line="${k}"><span>${esc(t.middle[k])}</span></button>`).join("")}</div>${t.picked.length === t.middle.length ? `<button class="button primary big" type="button" data-mix-order>Check</button>` : ""}`}`;
    }
    if (t.type === "pick") body += t.ads
      ? `<div class="ex-ads">${t.ads.map(([name, text], k) => `<button class="ex-ad ${a ? (k === t.a ? "right" : k === a.pick ? "wrong" : "") : ""}" type="button" lang="de" data-mix-pick="${k}" ${a ? "disabled" : ""}><b>${esc(name)}</b><span>${br(text)}</span></button>`).join("")}</div>`
      : `<div class="${t.o.length > 3 && t.o[0].length < 3 ? "a2-short" : `options ${t.o.length === 2 ? "two" : ""}`}">${t.o.map((o, k) => `<button class="option ${state(k)}" type="button" lang="de" data-mix-pick="${k}" ${a ? "disabled" : ""}><span>${esc(o)}</span></button>`).join("")}</div>`;
    const umlauts = a ? "" : `<div class="umlaut-bar">${["ä", "ö", "ü", "ß"].map(c => `<button type="button" data-insert="${c}">${c}</button>`).join("")}</div>`;
    if (t.type === "field") body += `<form class="mix-form" data-mix-form><input type="text" lang="de" aria-label="${esc(t.q)}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(t.value || "")}" ${a ? "disabled" : ""} class="${a ? (a.ok ? "is-ok" : "is-wrong") : ""}">${umlauts}${a ? "" : `<button class="button primary big" type="submit">Check</button>`}</form>`;
    if (t.type === "write") body += `<textarea class="writing-area" rows="4" lang="de" spellcheck="false" aria-label="Your sentences" ${t.shown ? "readonly" : ""}>${esc(t.value || "")}</textarea>${t.shown ? "" : umlauts}`;
    if ((t.type === "write" || t.type === "speak") && !a) body += t.shown
      ? `<div class="feedback ok" role="status"><b>${t.type === "write" ? "The whole message could look like this:" : "For example:"}</b>${model(t)}</div><div class="pair"><button class="button" type="button" data-mix-self="0">Not yet</button><button class="button primary" type="button" data-mix-self="1">Mine works too</button></div>`
      : `<button class="button primary big" type="button" data-mix-show ${t.type === "write" && !t.value ? "disabled" : ""}>${t.type === "write" ? "Compare" : "I said it. Show an example"}</button>`;
    if (a && t.type !== "write" && t.type !== "speak") {
      const right = t.type === "field" ? t.field.a[0] : t.type === "order" ? "" : t.o[t.a];
      if (t.type === "order") body += `<div class="feedback ${a.ok ? "ok" : "bad"}" role="status"><b>${a.ok ? "Right." : "Not quite. This is the right order:"}</b>${a.ok ? "" : t.middle.map(x => `<p lang="de">${esc(x)}</p>`).join("")}</div>`;
      else body += `<div class="feedback ${a.ok ? "ok" : "bad"}" role="status"><b>${a.ok ? "Right." : `Not quite. It’s <span lang="de">${esc(right)}</span>`}</b>${t.why ? `<p>${esc(t.why)}</p>` : ""}</div>${t.lines ? script(t.lines) : ""}`;
    }
    el.innerHTML = `
      <section class="session mix"><div class="session-top"><a class="icon-btn" href="#/test" aria-label="Leave the mix">${icon("close")}</a>
        <ol class="track" aria-label="Task ${m.at + 1} of ${m.items.length}">${m.items.map((x, i) => `<li class="${x.done ? (x.done.ok ? "ok" : "miss") : i === m.at ? "now" : ""}"></li>`).join("")}</ol></div>
        <div class="task"><div><h1 tabindex="-1"><span lang="de">${t.module} ${t.part}</span></h1><p>${esc(t.hint)}</p></div>${body}${a ? `<button class="button primary big" type="button" data-mix-next>${m.at === m.items.length - 1 ? "Finish" : "Next"}</button>` : ""}</div></section>`;
    const target = focus ? el.querySelector(focus) : a ? el.querySelector("[data-mix-next]") : el.querySelector("h1");
    target?.focus({ preventScroll: true });
  }

  function settle(ok, extra = {}) {
    const t = cur(); if (t.done) return;
    TTS.stop();
    t.playing = false; t.done = { ok, ...extra };
    // Missed A1 reading and listening tasks also go to the exam's own list of mistakes.
    if (t.teil) window.A1Exam.record([{ teil: t.teil, key: t.key, ok }]);
    hit(1);
    if (t.type === "write" || t.type === "speak") next(); else show();
  }
  function next() { m.at += 1; show(); scrollTo({ top: 0, behavior: "instant" }); }

  function end() {
    const parts = ["Hören", "Lesen", "Schreiben", "Sprechen"].map(name => { const list = m.items.filter(t => t.module === name); return [name, list.filter(t => t.done.ok).length, list.length]; });
    const missed = m.items.filter(t => !t.done.ok), right = m.items.length - missed.length;
    if (!m.over) { m.over = true; saved.done += 1; write(STORE, saved); }
    const answer = t => t.type === "order" ? t.middle[0] : t.type === "field" ? t.field.a[0] : t.type === "pick" ? t.o[t.a] : t.type === "write" ? "Write it once more" : t.model.split("\n")[0];
    view().innerHTML = `<section class="session"><div class="task end"><h1 tabindex="-1">${right} of ${m.items.length} right</h1>
      <ul class="look">${parts.map(([name, ok, all]) => `<li><b lang="de">${name}</b><span>${ok} of ${all}</span></li>`).join("")}</ul>
      ${missed.length ? `<h2>Worth another look</h2><ul class="look">${missed.map(t => `<li><b lang="de">${esc(t.q)}</b><span lang="${t.type === "write" ? "en" : "de"}">${esc(answer(t))}</span>${t.why ? `<small>${esc(t.why)}</small>` : ""}<small><a href="${t.link || (t.module === "Schreiben" ? "#/test/schreiben" : t.module === "Sprechen" ? "#/test/sprechen" : "#/test/training")}">Practise ${t.module} ${t.part}</a></small></li>`).join("")}</ul>` : `<p>Nothing missed.</p>`}
      <p class="subtle">A mix is too short to predict your exam result. A full mock exam can.</p>
      <div class="action-row"><button class="button primary" type="button" data-mix-again>Another mix</button><a class="button" href="${m.level === "a2" ? "#/test/a2" : "#/test/pruefung"}">${m.level === "a2" ? "A2 practice" : "Full mock exam"}</a><a class="button" href="#/test">Back to Exam</a></div></div></section>`;
    view().querySelector("h1").focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------------- events */
  const here = () => m && location.hash.startsWith("#/test/mix");
  function play() {
    const run = m, t = cur(), alive = () => m === run && cur() === t && here();
    if (t.playing) { t.paused = !t.paused; if (t.paused) TTS.pause(); else TTS.resume(); show("[data-mix-play]"); return; }
    const counts = !t.done, back = () => { if (!alive()) return; t.playing = false; keep(); show("[data-mix-play]"); };
    if (counts) t.left -= 1;
    TTS.stop(); t.playing = true; t.paused = false; show("[data-mix-play]");
    TTS.speak(t.lines, { rate: .9, onDone: back, onStop: back, onFail: () => { if (counts) t.left += 1; back(); } });
  }
  // Text typed so far must survive a redraw.
  const keep = () => { const box = view().querySelector(".mix input[type=text], .mix textarea"); if (box) cur().value = box.value; };
  document.addEventListener("click", event => {
    if (!here() || !event.target.closest?.("#view-quiz")) return;
    const b = event.target.closest("button"); if (!b) return;
    const d = b.dataset;
    if ("mixAgain" in d) { start(m.level); scrollTo({ top: 0, behavior: "instant" }); return; }
    const t = cur(); if (!t) return;
    if ("mixPlay" in d) play();
    else if ("mixSay" in d) TTS.speak([["F", t.model.replace(/\n|–/g, " ")]], { rate: .85 });
    else if ("mixNext" in d) { TTS.stop(); next(); }
    else if (t.done) return;
    else if (d.mixLine) { t.picked.push(Number(d.mixLine)); show(t.picked.length === t.middle.length ? "[data-mix-order]" : "[data-mix-line]"); }
    else if (d.mixBack) { t.picked.splice(Number(d.mixBack), 1); show("[data-mix-line]"); }
    else if ("mixOrder" in d) settle(t.picked.every((k, i) => k === i));
    else if (d.mixPick) settle(Number(d.mixPick) === t.a, { pick: Number(d.mixPick) });
    else if ("mixShow" in d) { keep(); t.shown = true; show("[data-mix-self='1']"); }
    else if (d.mixSelf) settle(d.mixSelf === "1");
  });
  document.addEventListener("input", event => {
    if (!here() || !event.target.matches?.(".mix textarea")) return;
    cur().value = event.target.value;
    view().querySelector("[data-mix-show]").disabled = event.target.value.trim().split(/\s+/).length < 3;
  });
  document.addEventListener("submit", event => {
    if (!event.target.matches?.("[data-mix-form]")) return;
    event.preventDefault(); keep();
    const t = cur();
    if (!t.value?.trim()) { event.target.querySelector("input").focus(); return; }
    settle(window.A1Exam.formFieldRight(t.field, t.value.trim().replace(t.field.unit || "", "")));
  });

  // Coming back to an unfinished mix continues it.
  function render(level) {
    const want = level === "a2" ? "a2" : "a1";
    // The two large question banks load after the rest of the course, even on a deep link.
    if (!window[want === "a2" ? "EXAM_MIX_A2" : "EXAM_MIX_A1"]) {
      const route = location.hash;
      if (document.readyState === "loading") {
        view().innerHTML = '<p role="status">Loading questions…</p>';
        document.addEventListener("DOMContentLoaded", () => { if (location.hash === route) render(level); }, { once: true });
      } else view().innerHTML = '<p role="alert">Questions unavailable. Reload to try again.</p><a href="#/test">Back to Exam</a>';
      return;
    }
    if (!m || m.over || m.level !== want) start(want); else { const t = cur(); t.playing = false; show(); }
  }
  return { render };
})();
