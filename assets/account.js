/* Wortbahn — optional account (#/konto) and sync. Only the hosted site loads this file (see tools/build.mjs).
   The course always works from this browser's storage. Sync copies it to the account and brings back what other devices did.
   The views keep their progress in memory, so changes from elsewhere arrive with a reload, and only on Today or this page. */
window.Account = (() => {
  const { esc } = window.UI, P = window.Practice, STORE = "wortbahn-account", PREFIX = window.LANG.storagePrefix;
  const read = () => { try { return JSON.parse(localStorage.getItem(STORE)); } catch { return null; } };
  /* { id, email, rev, base, synced, expired }: who is signed in here and what the account held after the last sync. */
  let me = read(), view = "", busy = "", note = "", draft = { email: "", code: false }, incoming = false, running = null;
  const save = value => {
    me = value;
    try { if (value) localStorage.setItem(STORE, JSON.stringify(value)); else localStorage.removeItem(STORE); }
    catch { try { localStorage.setItem(STORE, JSON.stringify({ ...value, base: null })); } catch { /* storage unavailable */ } }
  };
  const local = () => Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith(PREFIX)).map(k => [k, localStorage.getItem(k)]));
  const equal = (a, b) => { const keys = Object.keys(a); return keys.length === Object.keys(b).length && keys.every(k => a[k] === b[k]); };
  const root = () => document.getElementById("view-account");
  const here = () => /^#\/konto\b/.test(location.hash);
  const signedIn = () => Boolean(me && !me.expired);

  const PROBLEMS = {
    offline: "No connection. Check your internet and try again.",
    "account-changed": "The signed-in account changed. Reload before continuing.",
    "work-changed": "Your progress changed while signing out. It’s still here. Save it and try again.",
    "bad-email": "That doesn’t look like an email address. Check it and try again.",
    "wrong-code": "That code isn’t right. Check the email and try again.",
    "code-expired": "That code no longer works. Send a new one.",
    "too-many-codes": "You’ve asked for several codes. Use the latest one, or try again in an hour.",
    "slow-down": "Too many tries. Wait a minute, then try again.",
    "email-failed": "We couldn’t send the email. Check the address and try again.",
    "signed-out": "You’ve been signed out. Sign in again to keep saving to your account.",
    "too-big": "Your progress is too large to save in your account. It’s still saved in this browser.",
    "storage-full": "This browser has no space left for your progress. Free some storage and try again."
  };
  const explain = error => PROBLEMS[error.message] || "Something went wrong on our side. Try again in a few minutes.";
  async function api(method, path, data, keepalive = false, accountId) {
    const headers = data ? { "content-type": "application/json" } : {};
    if (accountId != null) headers["x-wortbahn-account"] = String(accountId);
    let response;
    try { response = await fetch(`/api/${path}`, { method, keepalive, cache: "no-store", headers, body: data && JSON.stringify(data) }); }
    catch { throw new Error("offline"); }
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "server");
    return result;
  }

  /* ---------------------------------------------------------------- sync */
  function checkAccount(id) {
    if (me?.id !== id || read()?.id !== id) throw new Error("account-changed");
  }
  async function exchange({ id, leaving, last }) {
    for (let tries = 0; tries < 4; tries++) {
      checkAccount(id);
      const mine = local(), base = me.base;
      if (leaving && base && equal(mine, base)) return;
      const got = await api("GET", `progress?have=${base ? me.rev : 0}`, null, leaving, id);
      checkAccount(id);
      const theirs = got.data || base, merged = mergeProgress(base, mine, theirs);
      let rev = got.rev;
      if (!equal(merged, theirs)) {
        const size = JSON.stringify(merged).length;
        try { ({ rev } = await api("PUT", "progress", { rev, data: merged }, leaving && size < 6e4, id)); }
        catch (error) { if (error.message === "newer-version") continue; throw error; }
      }
      checkAccount(id);
      if (last) return;
      const now = local(), next = equal(now, mine) ? merged : mergeProgress(base, now, merged);
      incoming = !equal(next, now);
      if (!incoming) save({ ...me, rev, base: merged, synced: Date.now() });
      else if (/^(#\/?|#\/start|#\/konto.*)?$/.test(location.hash) && !document.querySelector("dialog[open]")) arrive(now, next, { rev, base: merged });
      return;
    }
    throw new Error("server");
  }
  function arrive(now, next, state) {
    try {
      for (const key of Object.keys(now)) if (!(key in next)) localStorage.removeItem(key);
      for (const [key, value] of Object.entries(next)) if (now[key] !== value) localStorage.setItem(key, value);
    } catch {
      // Put everything back: half of it would look like deleted progress next time.
      for (const key of Object.keys(next)) if (!(key in now)) localStorage.removeItem(key);
      for (const [key, value] of Object.entries(now)) try { localStorage.setItem(key, value); } catch { /* it was there before */ }
      throw new Error("storage-full");
    }
    save({ ...me, ...state, synced: Date.now() });
    location.reload();
  }
  async function sync({ leaving = false, loud = false, last = false } = {}) {
    if (!signedIn()) return false;
    const id = me.id;
    if (last) await running?.catch(() => {});
    // One tab at a time: two would send the same changes twice.
    const work = async () => { checkAccount(id); me = read(); return exchange({ id, leaving, last }); };
    running ||= (navigator.locks ? navigator.locks.request(STORE, work) : work()).finally(() => { running = null; });
    try { await running; note = ""; if (here() && !busy) draw(); return true; }
    catch (error) {
      if (error.message === "signed-out" && me?.id === id && read()?.id === id) save({ ...me, expired: true });
      if (error.message !== "offline" || loud) note = explain(error);
      if (here() && !busy) draw();
      return false;
    }
  }

  /* ---------------------------------------------------------------- the page */
  const ago = time => {
    const minutes = Math.round((Date.now() - time) / 6e4);
    return minutes < 1 ? "just now" : new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(...(minutes < 60 ? [-minutes, "minute"] : minutes < 1440 ? [-Math.round(minutes / 60), "hour"] : [-Math.round(minutes / 1440), "day"]));
  };
  const status = () => `<p class="account-note" role="alert">${esc(note)}</p>`;
  const off = () => busy ? "disabled" : "";
  function draw() {
    const next = signedIn() ? "in" : draft.code ? "code" : "email", moved = view !== next; view = next;
    root().innerHTML = `<div class="account">${{
      in: () => `<header class="view-head"><h1>Your account</h1><p class="lead">Your progress is saved in your account and on every device where you sign in.</p></header>
        <div class="set-row"><span><b>${esc(me.email)}</b><small>${me.synced ? `Last saved ${ago(me.synced)}` : "Not saved yet"}</small></span><button class="button" type="button" data-ac="sync" ${off()}>Save now</button></div>
        ${status()}
        <div class="set-row"><span><b>Sign out</b><small>Removes your progress from this browser. It stays in your account.</small></span><button class="button" type="button" data-ac="out" ${off()}>Sign out</button></div>
        <div class="set-row"><span><b>Delete account</b><small>Deletes your email address and saved progress from our servers. The progress in this browser stays.</small></span><button class="button" type="button" data-ac="delete" ${off()}>Delete account</button></div>`,
      email: () => `<header class="view-head"><h1>${me?.expired ? "Sign in again" : "Keep your progress safe"}</h1><p class="lead">With a free account your progress is saved outside this browser, and you can go on from any device. The course works without one, too.</p></header>
        <form data-ac-form="email"><label for="acEmail">Email address</label><input id="acEmail" type="email" name="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254" required value="${esc(draft.email || me?.email || "")}">
        ${status()}<button class="button primary big" ${off()}>${busy === "email" ? "Sending …" : "Email me a code"}</button></form>
        <p class="subtle">No password needed. If you’re new, this creates your account. See <a href="privacy.html">how we handle your data</a>.</p>`,
      code: () => `<header class="view-head"><h1>Check your email</h1><p class="lead">We sent a six-digit code to <b>${esc(draft.email)}</b>. It works for 10 minutes.</p></header>
        <form data-ac-form="code"><label for="acCode">Code</label><input id="acCode" class="account-code" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="\\s*(\\d\\s*){6}" title="Six digits" maxlength="12" required>
        ${status()}<button class="button primary big" ${off()}>${busy === "code" ? "Signing in …" : "Sign in"}</button></form>
        <p class="subtle">No email? Look in your spam folder, <button class="link" type="button" data-ac="again" ${off()}>send a new code</button> or <button class="link" type="button" data-ac="back" ${off()}>change the address</button>.</p>`
    }[view]()}</div>`;
    if (moved && view === "code") document.getElementById("acCode").focus();
  }
  async function attempt(name, work) {
    if (busy) return;
    busy = name; note = "";
    root().querySelectorAll("button").forEach(b => { b.disabled = true; });
    try { await work(); } catch (error) { note = explain(error); }
    busy = "";
    if (here()) { draw(); if (note) root().querySelector("input")?.focus(); }
  }
  const send = email => attempt("email", async () => { await api("POST", "code", { email }); draft = { email, code: true }; });

  async function signIn(code) {
    const user = await api("POST", "session", { email: draft.email, code });
    me = read();
    if (me && me.id !== user.id) {
      if (!confirm(`This browser has progress from ${me.email}. Replace it with the progress of ${user.email}?`)) { await api("DELETE", "session", null, false, user.id); draft = { email: "", code: false }; return; }
      wipe();
    }
    // Signing in again after a session ran out continues from the last sync.
    save(me ? { ...me, email: user.email, expired: false } : { ...user, rev: 0, base: null, synced: 0 });
    draft = { email: "", code: false };
    await sync({ loud: true });
  }
  function wipe() { Object.keys(local()).forEach(k => localStorage.removeItem(k)); save(null); }
  async function signOut() {
    const id = me.id, snapshot = local();
    if (!await sync({ loud: true, last: true })) return; // sync says why; nothing is removed
    checkAccount(id);
    if (!equal(snapshot, local())) throw new Error("work-changed");
    await api("DELETE", "session", null, false, id);
    checkAccount(id);
    if (!equal(snapshot, local())) {
      save({ ...me, expired: true });
      throw new Error("work-changed");
    }
    wipe(); location.replace("welcome.html");
  }

  document.addEventListener("submit", event => {
    const form = event.target.closest("[data-ac-form]"); if (!form) return;
    event.preventDefault();
    const value = form.elements[0].value.trim();
    if (form.dataset.acForm === "email") { draft.email = value; send(value); } else attempt("code", () => signIn(value));
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-ac]"); if (!button) return;
    ({
      sync: () => attempt("sync", () => sync({ loud: true })),
      out: () => attempt("out", signOut),
      again: () => send(draft.email),
      back: () => { draft.code = false; note = ""; draw(); document.getElementById("acEmail").focus(); },
      delete: () => { if (confirm("Delete your account and the progress saved in it? This can’t be undone.")) attempt("delete", async () => { const id = me.id; await api("DELETE", "account", null, false, id); checkAccount(id); save(null); }); }
    })[button.dataset.ac]();
  });

  document.getElementById("main").insertAdjacentHTML("beforeend", '<section class="view" id="view-account" aria-label="Account"></section>');
  P.register("konto", { title: "Account", el: "view-account", render: draw });

  /* When to sync: on opening, every minute of study, on leaving, on coming back, and when a waiting change can come in. */
  addEventListener("storage", event => { if (event.key === STORE) { const was = me?.id; me = read(); if (was !== me?.id) location.reload(); } });
  addEventListener("online", () => sync());
  addEventListener("hashchange", () => { if (incoming) sync(); });
  document.addEventListener("visibilitychange", () => sync({ leaving: document.hidden }));
  setInterval(() => { if (!document.hidden && signedIn() && !(me.base && equal(local(), me.base))) sync(); }, 6e4);
  (async () => {
    // Safari can empty the storage and keep the session. Pick the account up again.
    if (!me && document.cookie.includes("wb-signed-in=1")) {
      try { const { id, email } = await api("GET", "session"); if (!me) save({ id, email, rev: 0, base: null, synced: 0 }); } catch { /* sign in by hand */ }
    }
    sync();
  })();

  return {
    get signedIn() { return signedIn(); },
    settingsRow: () => `<div class="set-row"><span><b>Account</b><small>${signedIn() ? `Signed in as ${esc(me.email)}` : "Save your progress and use it on all your devices. Free and optional."}</small></span><a class="button" href="#/konto" data-close>${signedIn() ? "Manage" : "Sign in"}</a></div>`
  };
})();
