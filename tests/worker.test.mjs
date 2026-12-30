// The real Worker against a real SQLite database, with D1's small interface around it. Nothing to install.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { beforeEach, test } from "node:test";
import worker from "../server/worker.js";

const folder = new URL("../server/migrations/", import.meta.url);
let db, env, mail, allowed;
const statement = (sql, args = []) => ({
  bind: (...values) => statement(sql, values),
  first: async () => db.prepare(sql).get(...args) ?? null,
  run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } })
});
beforeEach(() => {
  db = new DatabaseSync(":memory:"); mail = []; allowed = true;
  for (const file of readdirSync(folder).sort()) db.exec(readFileSync(new URL(file, folder), "utf8"));
  env = {
    AUTH_SECRET: "test", EMAIL_FROM: "login@example.com", EMAILS_PER_HOUR: "20",
    DB: { prepare: statement, batch: list => Promise.all(list.map(s => s.run())) },
    EMAIL: { send: async m => { mail.push(m); } }, AUTH_LIMIT: { limit: async () => ({ success: allowed }) }
  };
});
async function call(method, path, { body, cookie, headers } = {}) {
  const response = await worker.fetch(new Request(`https://w.test/api/${path}`, {
    method, body: body && JSON.stringify(body),
    headers: { "sec-fetch-site": "same-origin", ...(body && { "content-type": "application/json" }), ...(cookie && { cookie }), ...headers }
  }), env);
  return { status: response.status, set: response.headers.getSetCookie(), ...await response.json() };
}
const code = () => /\d{6}/.exec(mail.at(-1).subject)[0];
const other = right => String((Number(right) + 1) % 1e6).padStart(6, "0");
async function signIn(email = "ada@example.com") {
  await call("POST", "code", { body: { email } });
  const result = await call("POST", "session", { body: { email, code: code() } });
  return { ...result, cookie: result.set[0].split(";")[0] };
}

test("sign in, stay signed in, sign out", async () => {
  const a = await signIn(" Ada@Example.com ".trim());
  assert.equal(a.email, "ada@example.com");
  assert.match(a.set[0], /^__Host-session=[0-9a-f]{64};.*HttpOnly; Secure; SameSite=Lax/);
  assert.equal((await call("GET", "session", { cookie: a.cookie })).id, a.id);
  const again = await signIn();
  assert.equal(again.id, a.id);
  await call("DELETE", "session", { cookie: a.cookie });
  assert.equal((await call("GET", "session", { cookie: a.cookie })).status, 401);
  assert.equal((await call("GET", "session", { cookie: again.cookie })).status, 200);
});
test("neither codes nor session tokens are stored readably", async () => {
  const { cookie } = await signIn();
  await call("POST", "code", { body: { email: "b@example.com" } });
  const stored = JSON.stringify([db.prepare("SELECT * FROM sessions").all(), db.prepare("SELECT hash FROM codes").all()]);
  assert.ok(!stored.includes(cookie.split("=")[1]) && !stored.includes(code()));
});
test("a code works once, for ten minutes, for its own address", async () => {
  const body = { email: "ada@example.com" };
  await call("POST", "code", { body });
  const right = code();
  assert.equal((await call("POST", "session", { body: { email: "eve@example.com", code: right } })).error, "code-expired");
  assert.equal((await call("POST", "session", { body: { ...body, code: right } })).status, 200);
  assert.equal((await call("POST", "session", { body: { ...body, code: right } })).error, "code-expired");
  await call("POST", "code", { body });
  db.exec("UPDATE codes SET expires = 1");
  assert.equal((await call("POST", "session", { body: { ...body, code: code() } })).error, "code-expired");
});
test("five wrong tries end a code, even all at once", async () => {
  const email = "ada@example.com";
  await call("POST", "code", { body: { email } });
  const right = code();
  await Promise.all(Array.from({ length: 5 }, () => call("POST", "session", { body: { email, code: other(right) } })));
  assert.equal((await call("POST", "session", { body: { email, code: right } })).error, "code-expired");
});
test("limits on emails: per address, for the whole site, per visitor", async () => {
  const ask = email => call("POST", "code", { body: { email } });
  for (let i = 0; i < 5; i++) assert.equal((await ask("ada@example.com")).status, 200);
  assert.equal((await ask("ada@example.com")).error, "too-many-codes");
  for (let i = 0; i < 15; i++) assert.equal((await ask(`u${i}@example.com`)).status, 200);
  assert.equal((await ask("late@example.com")).error, "busy");
  db.exec("UPDATE codes SET since = 1");
  assert.equal((await ask("ada@example.com")).status, 200);
  allowed = false;
  assert.equal((await ask("ada@example.com")).error, "slow-down");
  assert.equal(mail.length, 21);
});
test("other sites can't act for a learner, and addresses can't smuggle headers", async () => {
  const { cookie } = await signIn();
  assert.equal((await call("DELETE", "account", { cookie, headers: { "sec-fetch-site": "cross-site" } })).status, 403);
  assert.equal((await call("DELETE", "account", { cookie, headers: { "sec-fetch-site": "", origin: "https://evil.test" } })).status, 403);
  for (const email of ["", "x", "a@b", "a@b.de,c@d.de", "a@b.de\nBcc: c@d.de", null, { a: 1 }]) assert.equal((await call("POST", "code", { body: { email } })).error, "bad-email");
});
test("progress: revisions, conflicts, checks", async () => {
  const { cookie } = await signIn(), data = { "sprechen-a1-a2-36": "{\"complete\":[1]}" };
  const put = (rev, d = data) => call("PUT", "progress", { cookie, body: { rev, data: d } });
  assert.deepEqual((await call("GET", "progress", { cookie })).data, {});
  assert.equal((await put(0)).rev, 1);
  assert.equal((await put(0)).error, "newer-version");
  assert.equal((await put(1)).rev, 2);
  assert.equal((await put(1)).error, "newer-version");
  assert.deepEqual((await call("GET", "progress?have=1", { cookie })).data, data);
  const same = await call("GET", "progress?have=2", { cookie });
  assert.equal(same.rev, 2); assert.equal(same.data, undefined);
  for (const bad of [{ other: "1" }, { "sprechen-x": 1 }, [], null]) assert.equal((await put(2, bad)).status, 400);
  assert.equal((await put(2, { "sprechen-x": "x".repeat(1e6) })).status, 413);
  assert.equal((await call("PUT", "progress", { body: { rev: 0, data } })).status, 401);
});
test("learners only see their own progress; deleting removes everything", async () => {
  const a = await signIn("a@example.com"), b = await signIn("b@example.com"), data = { "sprechen-x": "1" };
  await call("PUT", "progress", { cookie: a.cookie, body: { rev: 0, data } });
  assert.deepEqual((await call("GET", "progress", { cookie: b.cookie })).data, {});
  assert.equal((await call("DELETE", "account", { cookie: a.cookie })).status, 200);
  assert.equal((await call("GET", "session", { cookie: a.cookie })).status, 401);
  for (const table of ["users", "sessions", "codes"]) assert.equal(db.prepare(`SELECT count(*) n FROM ${table}`).get().n, 1, table);
  assert.equal(db.prepare("SELECT count(*) n FROM progress").get().n, 0);
});
test("the nightly job clears old sessions and codes; long study keeps a session", async () => {
  const { cookie } = await signIn();
  db.exec("UPDATE sessions SET seen = 1");
  assert.equal((await call("GET", "session", { cookie })).set.length, 2);
  db.exec("UPDATE sessions SET expires = 1; UPDATE codes SET since = 1");
  assert.equal((await call("GET", "session", { cookie })).status, 401);
  await worker.scheduled({}, env);
  assert.equal(db.prepare("SELECT (SELECT count(*) FROM sessions) + (SELECT count(*) FROM codes) n").get().n, 0);
});

test("an old tab cannot read, save, sign out or delete a different signed-in account", async () => {
  const first = await signIn(), second = await signIn("second@example.com");
  const headers = { "x-wortbahn-account": first.id }, cookie = second.cookie;
  for (const [method, path] of [["GET", "progress"], ["PUT", "progress"], ["DELETE", "session"], ["DELETE", "account"]]) {
    const reply = await call(method, path, { cookie, headers, body: method === "PUT" ? { rev: 0, data: {} } : undefined });
    assert.equal(reply.error, "account-changed");
  }
  const got = await call("GET", "progress", { cookie, headers: { "x-wortbahn-account": second.id } });
  assert.equal(got.status, 200);
  assert.equal(got.rev, 0);
});

test("the origin fallback checks the scheme as well as the hostname", async () => {
  const body = { email: "test@example.com" };
  for (const [origin, status] of [["http://w.test", 403], ["https://w.test", 200]]) {
    assert.equal((await call("POST", "code", { body, headers: { "sec-fetch-site": "", origin } })).status, status);
  }
});
