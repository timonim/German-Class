/* Wortbahn API: sign in with an emailed code, keep progress in step between devices, delete the account.
   Everything outside /api/ is a static file and never reaches this code. */
const MINUTE = 60e3, HOUR = 60 * MINUTE, DAY = 24 * HOUR;
const CODE_LIFE = 10 * MINUTE, CODE_TRIES = 5, CODES_PER_HOUR = 5, SESSION_LIFE = 180 * DAY;
const MAX_PROGRESS = 1_000_000; // characters; a D1 row holds 2 MB
const COOKIE = "__Host-session", HINT = "wb-signed-in";

class Refusal extends Error {
  constructor(status, code) { super(code); this.status = status; this.body = { error: code }; }
}
const reply = (body, cookies = []) => {
  const headers = new Headers({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" });
  cookies.forEach(c => headers.append("set-cookie", c));
  return new Response(JSON.stringify(body), { headers });
};
const hex = buffer => [...new Uint8Array(buffer)].map(b => b.toString(16).padStart(2, "0")).join("");
const sha256 = async text => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
/* Six digits are quickly guessed from a plain hash. This one also needs the server's secret. */
async function codeHash(env, email, code) {
  if (!env.AUTH_SECRET) throw new Error("AUTH_SECRET is not set");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.AUTH_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${email}\n${code}`)));
}
function sixDigits() {
  const n = new Uint32Array(1);
  do crypto.getRandomValues(n); while (n[0] >= 4_294_000_000); // no code more likely than another
  return String(n[0] % 1e6).padStart(6, "0");
}

/* The session cookie is invisible to scripts. The second cookie only tells the page that one exists. */
const cookies = (token, life) => [
  `${COOKIE}=${token}; Path=/; Max-Age=${life / 1000}; HttpOnly; Secure; SameSite=Lax`,
  `${HINT}=${token ? 1 : ""}; Path=/; Max-Age=${life / 1000}; Secure; SameSite=Lax`
];
const readToken = request => new RegExp(`(?:^|;\\s*)${COOKIE}=([\\w-]+)`).exec(request.headers.get("cookie") || "")?.[1];

function sameSite(request) {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  try { return new URL(request.headers.get("origin")).origin === new URL(request.url).origin; } catch { return false; }
}
async function body(request, limit = 2000) {
  if (!/^application\/json\b/.test(request.headers.get("content-type") || "")) throw new Refusal(415, "json-only");
  if (Number(request.headers.get("content-length")) > limit * 4) throw new Refusal(413, "too-big");
  const text = await request.text();
  if (text.length > limit) throw new Refusal(413, "too-big");
  let value;
  try { value = JSON.parse(text); } catch { /* refused below */ }
  if (!value || typeof value !== "object") throw new Refusal(400, "bad-request");
  return value;
}
function cleanEmail(value) {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@<>"(),:;\\]+@[^\s@<>"(),:;\\]+\.[^\s@.<>"(),:;\\]{2,}$/.test(email)) throw new Refusal(400, "bad-email");
  return email;
}
async function limit(env, request) {
  const { success } = await env.AUTH_LIMIT.limit({ key: request.headers.get("cf-connecting-ip") || "unknown" });
  if (!success) throw new Refusal(429, "slow-down");
}
async function session(env, request) {
  const token = readToken(request);
  if (!token) throw new Refusal(401, "signed-out");
  const hash = await sha256(token), now = Date.now();
  const row = await env.DB.prepare("SELECT s.seen, u.id, u.email, u.created FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.hash = ? AND s.expires > ?").bind(hash, now).first();
  if (!row) throw new Refusal(401, "signed-out");
  // Cookies are shared across tabs. An older tab must never sync into a newly opened account.
  const expected = request.headers.get("x-wortbahn-account");
  if (expected !== null && expected !== String(row.id)) throw new Refusal(409, "account-changed");
  // Whoever keeps studying stays signed in.
  let fresh = [];
  if (row.seen < now - DAY) {
    await env.DB.prepare("UPDATE sessions SET seen = ?, expires = ? WHERE hash = ?").bind(now, now + SESSION_LIFE, hash).run();
    fresh = cookies(token, SESSION_LIFE);
  }
  return { hash, id: row.id, email: row.email, created: row.created, fresh };
}

async function sendCode(env, request) {
  await limit(env, request);
  const email = cleanEmail((await body(request)).email), now = Date.now(), hourAgo = now - HOUR;
  const { n } = await env.DB.prepare("SELECT coalesce(sum(sent), 0) AS n FROM codes WHERE since > ?").bind(hourAgo).first();
  if (n >= Number(env.EMAILS_PER_HOUR)) { console.error("Hourly email limit reached"); throw new Refusal(503, "busy"); }
  const code = sixDigits();
  // One statement, so two requests at once can't both slip under the limit.
  const saved = await env.DB.prepare(`INSERT INTO codes (email, hash, expires, tries, sent, since) VALUES (?1, ?2, ?3, 0, 1, ?4)
    ON CONFLICT(email) DO UPDATE SET hash = excluded.hash, expires = excluded.expires, tries = 0,
      sent = CASE WHEN since <= ?5 THEN 1 ELSE sent + 1 END, since = CASE WHEN since <= ?5 THEN ?4 ELSE since END
    WHERE since <= ?5 OR sent < ?6 RETURNING email`).bind(email, await codeHash(env, email, code), now + CODE_LIFE, now, hourAgo, CODES_PER_HOUR).first();
  if (!saved) throw new Refusal(429, "too-many-codes");
  try {
    await env.EMAIL.send({
      from: { email: env.EMAIL_FROM, name: "Wortbahn" }, to: email, subject: `${code} is your Wortbahn code`,
      text: `Your code is ${code}\n\nEnter it on the Wortbahn page where you asked for it. It works for 10 minutes.\n\nIf you didn’t ask for a code, you can ignore this email.\n`,
      html: `<div style="font:16px/1.5 sans-serif;color:#17181a"><p>Your Wortbahn code:</p><p style="font-size:32px;font-weight:700;letter-spacing:4px;margin:16px 0">${code}</p><p>Enter it on the page where you asked for it. It works for 10 minutes.</p><p style="color:#484d50">If you didn’t ask for a code, you can ignore this email.</p></div>`
    });
  } catch (error) { console.error("Email failed", error.code || error.message); throw new Refusal(502, "email-failed"); }
  return reply({ ok: true });
}

async function signIn(env, request) {
  await limit(env, request);
  const input = await body(request), email = cleanEmail(input.email), code = String(input.code ?? "").replace(/\s/g, ""), now = Date.now();
  if (!/^\d{6}$/.test(code)) throw new Refusal(400, "wrong-code");
  // Count the try before comparing, so parallel guesses all count.
  const tried = await env.DB.prepare("UPDATE codes SET tries = tries + 1 WHERE email = ? AND hash IS NOT NULL AND expires > ? AND tries < ? RETURNING tries").bind(email, now, CODE_TRIES).first();
  if (!tried) throw new Refusal(400, "code-expired");
  const used = await env.DB.prepare("UPDATE codes SET hash = NULL WHERE email = ? AND hash = ? RETURNING email").bind(email, await codeHash(env, email, code)).first();
  if (!used) throw new Refusal(400, tried.tries >= CODE_TRIES ? "code-expired" : "wrong-code");
  await env.DB.prepare("INSERT INTO users (id, email, created) VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING").bind(crypto.randomUUID(), email, now).run();
  const user = await env.DB.prepare("SELECT id, email FROM users WHERE email = ?").bind(email).first();
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.prepare("INSERT INTO sessions (hash, user_id, seen, expires) VALUES (?, ?, ?, ?)").bind(await sha256(token), user.id, now, now + SESSION_LIFE).run();
  return reply({ id: user.id, email: user.email }, cookies(token, SESSION_LIFE));
}

async function getProgress(env, request) {
  const user = await session(env, request), have = Number(new URL(request.url).searchParams.get("have"));
  const row = await env.DB.prepare("SELECT rev, CASE WHEN rev = ? THEN NULL ELSE data END AS data FROM progress WHERE user_id = ?").bind(have, user.id).first();
  // No data means: nothing has changed since the revision you have.
  return reply(row ? { rev: row.rev, data: row.data === null ? undefined : JSON.parse(row.data) } : { rev: 0, data: {} }, user.fresh);
}
async function putProgress(env, request) {
  const user = await session(env, request), { rev, data } = await body(request, MAX_PROGRESS);
  const valid = Number.isInteger(rev) && rev >= 0 && data && typeof data === "object" && !Array.isArray(data)
    && Object.entries(data).every(([key, value]) => /^sprechen-[a-z0-9-]{1,60}$/.test(key) && typeof value === "string");
  if (!valid) throw new Refusal(400, "bad-request");
  const text = JSON.stringify(data), now = Date.now();
  const { meta } = rev === 0
    ? await env.DB.prepare("INSERT INTO progress (user_id, rev, data, updated) VALUES (?, 1, ?, ?) ON CONFLICT(user_id) DO NOTHING").bind(user.id, text, now).run()
    : await env.DB.prepare("UPDATE progress SET rev = rev + 1, data = ?, updated = ? WHERE user_id = ? AND rev = ?").bind(text, now, user.id, rev).run();
  // Another device saved first. The page fetches that version, merges and tries again.
  if (!meta.changes) throw new Refusal(409, "newer-version");
  return reply({ rev: rev + 1 }, user.fresh);
}

const routes = {
  "POST /api/code": sendCode,
  "POST /api/session": signIn,
  async "GET /api/session"(env, request) { const { id, email, created, fresh } = await session(env, request); return reply({ id, email, created }, fresh); },
  async "DELETE /api/session"(env, request) {
    if (request.headers.has("x-wortbahn-account")) await session(env, request);
    const token = readToken(request);
    if (token) await env.DB.prepare("DELETE FROM sessions WHERE hash = ?").bind(await sha256(token)).run();
    return reply({ ok: true }, cookies("", 0));
  },
  "GET /api/progress": getProgress,
  "PUT /api/progress": putProgress,
  async "DELETE /api/account"(env, request) {
    const user = await session(env, request);
    await env.DB.batch([ // sessions and progress go with the user
      env.DB.prepare("DELETE FROM codes WHERE email = ?").bind(user.email),
      env.DB.prepare("DELETE FROM users WHERE id = ?").bind(user.id)
    ]);
    return reply({ ok: true }, cookies("", 0));
  },
  async "GET /api/health"(env) { await env.DB.prepare("SELECT count(*) FROM users WHERE id = ''").first(); return reply({ ok: true }); }
};

export default {
  async fetch(request, env) {
    try {
      const handler = routes[`${request.method} ${new URL(request.url).pathname}`];
      if (!handler) throw new Refusal(404, "not-found");
      if (request.method !== "GET" && !sameSite(request)) throw new Refusal(403, "other-site");
      return await handler(env, request);
    } catch (error) {
      if (!(error instanceof Refusal)) console.error(error.stack || String(error));
      const { status, body } = error instanceof Refusal ? error : { status: 500, body: { error: "server" } };
      return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
    }
  },
  async scheduled(_event, env) {
    const now = Date.now();
    await env.DB.batch([
      env.DB.prepare("DELETE FROM sessions WHERE expires < ?").bind(now),
      env.DB.prepare("DELETE FROM codes WHERE since < ?").bind(now - DAY)
    ]);
  }
};
