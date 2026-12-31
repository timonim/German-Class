/* Wortbahn — shared pieces: icons, line colours, tile walls, signs, the train, activity log, settings, theme and backup.
   Loaded before the views. Exposes window.UI. */
window.UI = (() => {
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  /* English text with *German* words in it: the German gets its own style and language. */
  const mark = value => esc(value).replace(/\*([^*]+)\*/g, '<b class="de" lang="de">$1</b>');
  const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const read = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v && typeof v === "object" ? { ...fallback, ...v } : { ...fallback }; } catch { return { ...fallback }; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } };
  const icon = (name, cls = "") => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

  // The first visit paints before a new worker can intercept requests. Give it the
  // pictures already seen here, including ones loaded while it was installing.
  if ("serviceWorker" in navigator && window.isSecureContext && location.protocol !== "file:") {
    addEventListener("load", async () => {
      const sw = navigator.serviceWorker, first = !sw.controller;
      try {
        await sw.register("sw.js");
        if (first) {
          const { active } = await sw.ready;
          const images = performance.getEntriesByType("resource").map(e => e.name).filter(url => url.endsWith(".webp"));
          active?.postMessage({ images });
        }
      } catch { /* the course still works without offline storage */ }
    }, { once: true });
  }

  /* Icons live here so every page gets them. */
  document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <symbol id="i-home" viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v9h-5.5v-6h-5v6H4z"/></symbol>
    <symbol id="i-line" viewBox="0 0 24 24"><path d="M6 4v16"/><circle cx="6" cy="6" r="2.4"/><circle cx="6" cy="18" r="2.4"/><path d="M12 6h8M12 18h8M12 12h5"/></symbol>
    <symbol id="i-mic" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></symbol>
    <symbol id="i-exam" viewBox="0 0 24 24"><path d="M6 3h9l3.5 3.5V21H6z"/><path d="m9 13.5 2.2 2.2 4.3-4.7"/></symbol>
    <symbol id="i-more" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></symbol>
    <symbol id="i-book" viewBox="0 0 24 24"><path d="M12 6.5C10 5 7 4.5 3.5 4.5v13c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-13C17 4.5 14 5 12 6.5zM12 6.5v13"/></symbol>
    <symbol id="i-sound" viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></symbol>
    <symbol id="i-pause" viewBox="0 0 24 24"><path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="3"/></symbol>
    <symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5.5v13L18.5 12z" fill="currentColor"/></symbol>
    <symbol id="i-stop" viewBox="0 0 24 24"><rect x="6.5" y="6.5" width="11" height="11"/></symbol>
    <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></symbol>
    <symbol id="i-close" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></symbol>
    <symbol id="i-search" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></symbol>
    <symbol id="i-gear" viewBox="0 0 24 24"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/></symbol>
    <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M18.7 5.3l-1.5 1.5M6.8 17.2l-1.5 1.5"/></symbol>
    <symbol id="i-moon" viewBox="0 0 24 24"><path d="M20 14.3A8.3 8.3 0 0 1 9.700 4 8.300 8.300 0 1 0 20 14.300Z"/></symbol>
    <symbol id="i-person" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/></symbol>
    <symbol id="i-next" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></symbol>
    <symbol id="i-back" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></symbol>
    <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/></symbol>
    <symbol id="i-exit" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
    <symbol id="i-cards" viewBox="0 0 24 24"><rect x="4" y="7" width="12" height="13" rx="1.5"/><path d="M8 4h12v13"/></symbol>
    <symbol id="i-train" viewBox="0 0 24 24"><path d="M7 3h10a3 3 0 0 1 3 3v12H4V6a3 3 0 0 1 3-3zM7 7h10v6H7zM7 21v-3M17 21v-3"/></symbol></defs></svg>`);

  /* ---------------------------------------------------------------- Lines
     The nine unit colours are the nine line colours of the Berlin U-Bahn. U2 and U6 are a touch darker so
     white numbers stay readable, U1 and U7 have swapped colours so the course starts in blue, and light lines carry black numbers. `deep` is safe behind white text. */
  const LINES = [
    { c: "#009bd5", on: "#000000", deep: "#006f9c" }, { c: "#d23c19", on: "#ffffff", deep: "#b8300f" }, { c: "#16683d", on: "#ffffff", deep: "#16683d" },
    { c: "#f0d722", on: "#000000", deep: "#776600" }, { c: "#7e5330", on: "#ffffff", deep: "#7e5330" }, { c: "#8464a6", on: "#ffffff", deep: "#735293" },
    { c: "#7dad4c", on: "#000000", deep: "#4a7423" }, { c: "#224f86", on: "#ffffff", deep: "#224f86" }, { c: "#f3791d", on: "#000000", deep: "#a84e05" },
    // Berlin has no U10. The last three units change to the S-Bahn: S1, S2 and S3.
    { c: "#dc6ba6", on: "#000000", deep: "#a2316c" }, { c: "#007734", on: "#ffffff", deep: "#007734" }, { c: "#0066ad", on: "#ffffff", deep: "#0066ad" }
  ];
  const lineName = unit => unit < 9 ? `U${unit + 1}` : `S${unit - 8}`;
  const line = unit => LINES[unit % LINES.length];
  const skin = unit => { const l = line(unit); return `--lc:${l.c};--on-lc:${l.on};--glaze:${l.deep}`; };
  const unitOf = lesson => Math.floor(lesson / 4);

  /* ---------------------------------------------------------------- Station walls
     Alfred Grenander gave neighbouring Berlin stations different tile colours so riders knew where they were.
     Here the stop picks the colour and the line picks the tile format. */
  const GLAZES = [
    { name: "Cobalt", c: "#2f5b9c" }, { name: "Oxblood", c: "#8f3325" }, { name: "Cream", c: "#d8cda9" }, { name: "Bottle green", c: "#2f6b52" },
    { name: "Turquoise", c: "#5c9c8e" }, { name: "Burnt orange", c: "#c4622a" }, { name: "White", c: "#e3e5df" }, { name: "Violet", c: "#6f5088" },
    { name: "Sky", c: "#79a9c0" }, { name: "Moss", c: "#7b8a3c" }, { name: "Rose", c: "#c08a86" }, { name: "Slate", c: "#4f6470" }
  ];
  const BONDS = [
    { w: 1, h: 2, off: 0 }, { w: 2, h: 1, off: 1 }, { w: 2, h: 2, off: 0 }, { w: 1, h: 1, off: 0 }, { w: 3, h: 1, off: 1 },
    { w: 1, h: 2, off: 0, stagger: true }, { w: 2, h: 1, off: 0 }, { w: 2, h: 2, off: 1 }, { w: 1, h: 1, off: 0, check: true }
  ];
  const glazeOf = stop => (stop * 5) % GLAZES.length;
  /* The stations and trains are renders of 3D models (tools/render). Each station exists with white and with black tiles;
     mixing the two gives any glaze, with the lamp reflections and the light on the platform still right. All sizes below are
     CSS pixels at scale 1, measured from the bottom edge of the picture. */
  const kindOf = unit => unit < 4 ? "hall" : unit < 9 ? "modern" : "sbahn";
  const VIEW = { wide: { w: 2400, h: 840, top: 575, train: 1.45 }, tall: { w: 640, h: 860, top: 650, train: 1.35 } }, EDGE = 70, TRAIN_H = 196, BAY = 336, MOSAIC = 920 / 673;
  const pictures = new Map();
  const picture = name => pictures.get(name) || pictures.set(name, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `assets/scenes/${name}.webp`; })).get(name);
  function prepareStation(stop) {
    const unit = unitOf(stop), type = unit > 8 ? "s" : "u";
    const scene = kindOf(unit) + (innerWidth < 700 ? "-tall" : "-wide");
    for (const name of [`train-${type}`, `train-${type}-doors`, `mosaic/${stop + 1}`, scene + "-white", scene + "-black"]) {
      picture(name).catch(() => pictures.delete(name));
    }
  }
  const mosaicSrc = name => `assets/scenes/mosaic/${name}.webp`;
  const walls = new WeakMap();
  /* Paints the station on a canvas and hangs the picture named by `mosaic` on its wall. Sets --s, the scale, for the train in front. */
  function wall(canvas, { unit = 0, stop = unit * 4, mosaic = "", glaze = glazeOf(stop), whole = false } = {}) {
    if (!canvas) return;
    const host = canvas.parentElement, cover = canvas.closest("li"), kind = kindOf(unit);
    let art = host.querySelector(":scope > .mosaic");
    if (mosaic && !cover) {
      if (!art) { art = new Image(920, 673); art.className = "mosaic"; art.alt = ""; canvas.after(art); }
      art.onload = () => art.classList.add("in"); art.onerror = () => art.remove();
      if (art.dataset.name !== String(mosaic)) { art.classList.remove("in"); art.dataset.name = mosaic; art.src = mosaicSrc(mosaic); }
    } else art?.remove();
    const draw = async () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const small = w < 700 && !cover, form = small ? "tall" : "wide", v = VIEW[form], run = host.querySelector(".train-run"), sign = host.querySelector(".sign, .station-in");
      let s = cover ? Math.max(.5, h / 460) : Math.max(w / v.w, h / (h > 520 ? v.h : v.h * .83)), mid = w / 2, low = 0;
      if (cover && whole) s = Math.max(w / v.w, h / v.h);
      else if (cover) { mid = w / 2 - BAY * s; low = -100 * s; }
      else if (mosaic) {
        const place = sc => {
          const floor = (run ? EDGE + TRAIN_H * v.train : EDGE + 50) * sc, room = small ? sign.getBoundingClientRect().top - host.getBoundingClientRect().top - Math.max(14, h - v.top * sc) : Math.min(v.top * sc, h - 10) - floor;
          const ah = Math.min(small ? room - 14 : room * (run ? .86 : .70), run ? 300 : 240, (small ? w - 56 : w * .34) / MOSAIC), aw = ah * MOSAIC, bottom = small ? Math.min(v.top * sc, h) - ah - 6 : floor + (room - ah) / 2, x = small ? w / 2 : Math.min(w - 24, w / 2 + 516) - aw / 2;
          return { ah, aw, bottom, x };
        };
        let box = place(s);
        // The bay is moved to where the picture hangs, so no pillar runs through it.
        if (!small) { const shift = box.x - (w / 2 + BAY * s); s = Math.max(s, (w + 2 * Math.abs(shift)) / v.w); box = place(s); mid = box.x - BAY * s; }
        art.hidden = box.ah < 60;
        Object.assign(art.style, { width: `${box.aw}px`, height: `${box.ah}px`, left: `${box.x - box.aw / 2}px`, bottom: `${box.bottom}px` });
      }
      if (!cover) { host.style.setProperty("--s", s); host.style.setProperty("--ts", s * v.train); }
      const [white, black, tiles] = await Promise.all([picture(`${kind}-${form}-white`), picture(`${kind}-${form}-black`), cover && mosaic ? picture(`mosaic/${mosaic}`).catch(() => null) : null]);
      if (!canvas.isConnected) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1), layer = document.createElement("canvas"), g = canvas.getContext("2d"), b = layer.getContext("2d");
      canvas.width = layer.width = w * dpr; canvas.height = layer.height = h * dpr;
      const base = [1, 3, 5].map(k => Math.min(255, parseInt(GLAZES[glaze].c.slice(k, k + 2), 16) * 1.12)), at = [(mid - v.w * s / 2) * dpr, (h - v.h * s - low) * dpr, v.w * s * dpr, v.h * s * dpr];
      const tint = (c, img, rgb) => { c.imageSmoothingQuality = "high"; c.drawImage(img, ...at); c.globalCompositeOperation = "multiply"; c.fillStyle = `rgb(${rgb})`; c.fillRect(0, 0, canvas.width, canvas.height); c.globalCompositeOperation = "source-over"; };
      tint(g, white, base); tint(b, black, base.map(x => 255 - x));
      g.globalCompositeOperation = "lighter"; g.drawImage(layer, 0, 0); g.globalCompositeOperation = "source-over";
      if (tiles) { const ah = Math.min(h - 22, (w - 22) / MOSAIC) * dpr, aw = ah * MOSAIC; g.shadowColor = "#000000a0"; g.shadowBlur = 14 * dpr; g.shadowOffsetY = 6 * dpr; g.drawImage(tiles, (canvas.width - aw) / 2, (canvas.height - ah) / 2, aw, ah); g.shadowColor = "transparent"; }
      canvas.classList.add("in");
    };
    walls.get(canvas)?.disconnect();
    let size = "";
    const seen = new ResizeObserver(() => { const now = `${canvas.clientWidth} ${canvas.clientHeight}`; if (now !== size) { size = now; draw().catch(() => {}); } });
    seen.observe(canvas); walls.set(canvas, seen);
  }

  /* ---------------------------------------------------------------- Station sign, as on Berlin platforms:
     white panel, strip in the line colour, the line number dropping out of the strip, the name in black. */
  const sign = ({ unit = 0, no = lineName(unit), to = "", title, sub = "", lang = "", level = 1 }) => `<div class="sign" style="${skin(unit)}"><div class="sign-bar"><span class="sign-no">${no}</span>${to ? `<span class="sign-to">${to}</span>` : ""}</div><h${level}${lang ? ` lang="${lang}"` : ""}>${title}</h${level}>${sub ? `<p>${sub}</p>` : ""}</div>`;

  /* ---------------------------------------------------------------- The train
     A strip rendered from a model of the JK series, in service since 2025; units ten to twelve get an S-Bahn. It exists with
     closed and with open doors: each door shows the open strip, covered by two leaves cut from the closed one.
     No BVG logo or seat fabric; both belong to someone else. DOORS and SIGNS are printed by tools/render/train.py. */
  const DOORS = [476, 804, 1132, 1532.1, 1874.8, 2217.5], SIGNS = [640, 1703.5];
  const train = ({ unit = 0, dest = "" } = {}) => `<div class="train ${unit > 8 ? "s" : "u"}" aria-hidden="true" style="${skin(unit)}">${DOORS.map(x => `<i class="door" style="--x:${x}"><i class="leaf left"></i><i class="leaf right"></i></i>`).join("")}${SIGNS.map(x => `<span class="dest" style="--x:${x}"><b>${lineName(unit)}</b><span lang="de" style="--fit:${Math.min(1, Math.max(.55, 17.5 / (dest.length || 1))).toFixed(2)}">${esc(dest)}</span></span>`).join("")}</div>`;

  /* ---------------------------------------------------------------- Activity log: which days, how many answers, how long */
  const LOG = "sprechen-activity-v1";
  const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const log = read(LOG, { days: {} });
  let lastHit = 0;
  function hit(n = 1, extra = {}) {
    const now = Date.now(), d = log.days[day()] ||= { n: 0, s: 0 };
    d.n += n;
    d.s += Math.min(60, lastHit ? (now - lastHit) / 1000 : 8); // idle gaps count for at most a minute
    lastHit = now;
    Object.assign(d, extra);
    write(LOG, log);
  }
  const today = () => log.days[day()] || { n: 0, s: 0 };
  function week() {
    const start = new Date(); start.setHours(12, 0, 0, 0); start.setDate(start.getDate() - (start.getDay() + 6) % 7);
    return Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return { key: day(d), label: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"][i], name: d.toLocaleDateString("en", { weekday: "long" }), done: Boolean(log.days[day(d)]?.n), today: day(d) === day(), future: day(d) > day() }; });
  }
  const studyDays = () => Object.values(log.days).filter(d => d.n).length;

  /* ---------------------------------------------------------------- Settings, theme, backup */
  const SET = "sprechen-settings-v1";
  const settings = read(SET, { exam: "", theme: "system", speed: "normal" });
  if (settings.speed !== "slow") settings.speed = "normal";
  function setSetting(key, value) {
    settings[key] = value; write(SET, settings);
    if (key === "theme") applyTheme();
    if (key === "speed") syncSpeed();
  }
  const speedButton = () => window.TTS?.supported ? `<button class="button small" type="button" data-speed-toggle aria-label="Slow speech" aria-pressed="${settings.speed === "slow"}">${icon("check")} Slow</button>` : "";
  function syncSpeed() {
    document.querySelectorAll("[data-speed-toggle], [data-speed-pick]").forEach(b => {
      const pressed = settings.speed === (b.dataset.speedPick || "slow");
      b.setAttribute("aria-pressed", pressed);
      if (b.dataset.speedPick) b.classList.toggle("active", pressed);
    });
  }
  function applyTheme() {
    if (settings.theme === "system") delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = settings.theme;
    const dark = settings.theme === "dark" || (settings.theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#1c1e20" : "#ffffff");
  }
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
  applyTheme();
  const offline = document.querySelector(".offline-status");
  if (offline) {
    const updateConnection = () => {
      offline.innerHTML = navigator.onLine ? "" : 'Offline<span class="sr-only">. Progress stays saved in this browser.</span>';
    };
    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);
    updateConnection();
  }
  /* name: null = not asked yet, "" = skipped. The course had one learner before names existed, so progress saved back then keeps its greeting. */
  if (settings.name === undefined && document.getElementById("view-start")) {
    const used = ["sprechen-a1-a2-36", "sprechen-a1-a2-32", "sprechen-a1-a2", "sprechen-a12-a2"].some(k => read(k, {}).complete?.length) || Object.keys(read("sprechen-srs-v1", {}).cards || {}).length > 0;
    setSetting("name", used ? "Motia" : null);
  }
  function daysToExam() {
    if (!settings.exam) return null;
    const d = new Date(settings.exam + "T12:00:00"), now = new Date(); now.setHours(12, 0, 0, 0);
    return Number.isNaN(+d) ? null : Math.round((d - now) / 864e5);
  }
  function downloadBackup() {
    const lastBackup = Date.now();
    const data = Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith("sprechen-")).map(k => [k, localStorage.getItem(k)]));
    data[SET] = JSON.stringify({ ...settings, lastBackup });
    const file = JSON.stringify({ app: "sprechen", saved: day(), data });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([file], { type: "application/json" }));
    a.download = `wortbahn-${day()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    setSetting("lastBackup", lastBackup);
    document.querySelector(".backup-reminder")?.remove();
  }
  function parseBackup(text) {
    const file = JSON.parse(text);
    const entries = Object.entries(file?.data || {}).filter(([k, v]) => k.startsWith("sprechen-") && typeof v === "string");
    if (file?.app !== "sprechen" || !entries.length) throw new Error("not a backup");
    const parsed = new Map(entries.map(([k, v]) => [k, JSON.parse(v)]));
    // Opening Settings already created the current key, masking an older imported save.
    if (typeof legacyLessons === "function" && !parsed.has(stateKey)) {
      const lessons = legacyLessons(key => parsed.get(key));
      if (lessons) entries.push([stateKey, JSON.stringify(lessons)]);
    }
    return entries;
  }
  function openSettings() {
    let d = document.getElementById("settingsDialog");
    if (!d) {
      d = document.createElement("dialog"); d.id = "settingsDialog"; d.className = "sheet"; d.setAttribute("aria-labelledby", "settingsTitle");
      document.body.append(d);
      d.addEventListener("click", async event => {
        if (event.target === d || event.target.closest("[data-close]")) { d.close(); return; }
        const theme = event.target.closest("[data-theme-pick]");
        if (theme) { setSetting("theme", theme.dataset.themePick); paint(); d.querySelector(`[data-theme-pick="${settings.theme}"]`).focus(); return; }
        if (event.target.closest("[data-import]")) d.querySelector("input[type=file]").click();
      });
      d.addEventListener("change", async event => {
        if (event.target.matches("#setName")) { setSetting("name", event.target.value.trim()); return; }
        if (event.target.matches("#examDate")) { setSetting("exam", event.target.value); return; }
        if (event.target.matches("input[type=file]") && event.target.files[0]) {
          try {
            const entries = parseBackup(await event.target.files[0].text());
            if (!confirm("Replace the progress on this device with the backup?")) return;
            const original = entries.map(([key]) => [key, localStorage.getItem(key)]);
            try {
              entries.forEach(([k, v]) => localStorage.setItem(k, v));
            } catch {
              // Restore the previous values if the browser runs out of storage.
              for (const [key] of entries) localStorage.removeItem(key);
              for (const [key, value] of original) if (value !== null) localStorage.setItem(key, value);
              d.querySelector("[data-note]").textContent = "There isn’t enough storage to restore that backup.";
              return;
            }
            location.reload();
          } catch { d.querySelector("[data-note]").textContent = "That file isn’t a Wortbahn backup. Choose the .json file you saved from here."; }
        }
      });
      // Refresh the countdown, but never re-render a running exercise.
      d.addEventListener("close", () => { if (["", "#/", "#/start", "#/test"].includes(location.hash)) dispatchEvent(new HashChangeEvent("hashchange")); });
    }
    const paint = () => {
      d.innerHTML = `
        <header><h2 id="settingsTitle">Settings</h2><button class="icon-btn" type="button" data-close aria-label="Close">${icon("close")}</button></header>
        <label class="set-row"><span><b>First name</b><small>For the greeting on the start page.</small></span><input type="text" id="setName" maxlength="24" autocomplete="given-name" autocapitalize="words" spellcheck="false" value="${esc(settings.name || "")}"></label>
        <label class="set-row"><span><b>Exam date</b><small>Shows a countdown and a weekly target on the start page.</small></span><input type="date" id="examDate" value="${esc(settings.exam)}"></label>
        <div class="set-row"><span><b>Speech speed</b></span><div class="seg" role="group" aria-label="Speech speed"><button type="button" data-speed-pick="normal">Normal</button><button type="button" data-speed-pick="slow">Slow</button></div></div>
        <div class="set-row"><span><b>Appearance</b></span><div class="seg" role="group" aria-label="Appearance">${["system", "light", "dark"].map(t => `<button type="button" data-theme-pick="${t}" class="${settings.theme === t ? "active" : ""}" aria-pressed="${settings.theme === t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join("")}</div></div>
        ${window.Account?.settingsRow() ?? ""}
        <div class="set-row stack"><span><b>Backup</b><small>${window.Account?.signedIn ? "Your progress is saved in your account. You can also keep a copy as a file." : "Progress is stored only in this browser. Safari can delete it after a week without a visit, so save a copy now and then, or use one to move to another device."}</small></span>
          <div class="action-row"><button class="button" type="button" data-export>Save backup</button><button class="button" type="button" data-import>Restore backup</button><input type="file" accept="application/json,.json" hidden></div><p class="subtle" role="status" data-note></p></div>
        <div class="set-row"><a class="link" href="welcome.html">Welcome page</a><a class="link" href="design.html">Design system</a></div>`;
      syncSpeed();
    };
    paint(); d.showModal();
  }
  document.addEventListener("click", event => {
    const exportButton = event.target.closest("[data-export]");
    if (exportButton) {
      downloadBackup();
      const note = exportButton.closest("dialog")?.querySelector("[data-note]");
      if (note) note.textContent = "Backup download started.";
    }
    const speed = event.target.closest("[data-speed-toggle], [data-speed-pick]");
    if (speed) setSetting("speed", speed.dataset.speedPick || (settings.speed === "slow" ? "normal" : "slow"));
    if (event.target.closest("[data-open-settings]")) { document.getElementById("moreMenu")?.hidePopover?.(); openSettings(); }
    if (event.target.closest("#moreMenu a")) document.getElementById("moreMenu").hidePopover?.();
  });

  /* ---------------------------------------------------------------- Word tiles that leave their slot behind
     A tapped word moves up into the sentence. The others stay put, so the next tap lands on the word you aimed at. */
  function moveTile(tile, answer, bank) {
    if (tile.parentElement === bank) {
      const hole = document.createElement("span");
      hole.className = "word-tile gone"; hole.textContent = tile.textContent; hole.setAttribute("aria-hidden", "true");
      tile.hole = hole; tile.replaceWith(hole); answer.append(tile);
    } else tile.hole.replaceWith(tile);
    return bank.querySelectorAll("button").length;
  }
  /* Makes the empty answer box as tall as the finished sentence. */
  function reserve(answer, bank) {
    const copies = [...bank.children].map(n => { const c = n.cloneNode(true); c.style.visibility = "hidden"; return c; });
    answer.append(...copies);
    const h = answer.offsetHeight;
    copies.forEach(c => c.remove());
    answer.style.minHeight = `${h}px`;
    return h;
  }

  /* The options most like the right one: same kind of sentence, shared words, similar length.
     Random ones are too easy to rule out. A little chance keeps repeats from looking the same. */
  function similar(list, right, n) {
    const set = t => new Set(t.toLowerCase().match(/[\p{L}\d]+/gu) || []), kind = t => /[?!.]$/.exec(t.trim())?.[0] || "", goal = set(right);
    const score = t => [...set(t)].filter(w => goal.has(w)).length * 2 + (kind(t) === kind(right) ? 2 : 0) - Math.abs(t.length - right.length) / 8 + Math.random() * 1.5;
    return [...new Set(list)].filter(t => t !== right).map(t => [score(t), t]).sort((a, b) => b[0] - a[0]).slice(0, n).map(([, t]) => t);
  }

  return { prepareStation, moveTile, reserve, similar, esc, mark, shuffle, read, write, icon, unitOf, lineName, LINES, GLAZES, line, skin, glazeOf, wall, sign, train, hit, today, week, studyDays, settings, setSetting, speedButton, daysToExam, openSettings };
})();
