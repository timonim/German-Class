// Exercise the real client while another tab changes local storage mid-request.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import "../assets/account-merge.js";

const key = "sprechen-settings-v1", store = "wortbahn-account";
const source = readFileSync(new URL("../assets/account.js", import.meta.url), "utf8");
async function client() {
  const data = { [key]: '{"name":"Ada"}' }, user = { id: "ada", base: data, rev: 1 };
  const storage = { ...data, [store]: JSON.stringify(user) };
  const handlers = {}, requests = [], page = { insertAdjacentHTML() {}, querySelectorAll: () => [], querySelector: () => null };
  const localStorage = new Proxy(storage, { get: (target, name) => ({
    getItem: k => target[k] ?? null, setItem: (k, v) => target[k] = v, removeItem: k => delete target[k]
  })[name] ?? target[name] });
  const context = {
    localStorage, mergeProgress, navigator: {}, setInterval() {}, addEventListener() {},
    document: { getElementById: () => page, addEventListener: (type, fn) => handlers[type] = fn },
    window: { UI: { esc: String }, LANG: { storagePrefix: "sprechen-" }, Practice: { register() {} } },
    location: { hash: "#/konto", replace() { page.left = true; } },
    fetch: async (url, init) => {
      requests.push(init.method);
      assert.equal(init.headers["x-wortbahn-account"], "ada");
      page.during?.(init.method);
      return Response.json({ rev: 1, data });
    }
  };
  vm.runInNewContext(source, context);
  const settle = () => new Promise(resolve => setImmediate(resolve));
  await settle();
  requests.length = 0;
  return { storage, requests, page, async signOut() {
    handlers.click({ target: { closest: () => ({ dataset: { ac: "out" } }) } });
    await settle();
  } };
}

test("sign out clears this browser only after a successful final save", async () => {
  const { storage, requests, page, signOut } = await client();
  storage[key] = '{"name":"Ida"}';
  await signOut();
  assert.deepEqual(requests, ["GET", "PUT", "DELETE"]);
  assert.deepEqual(storage, {});
  assert.equal(page.left, true);
});

test("sign out keeps edits made while saving or closing the session", async () => {
  for (const phase of ["GET", "DELETE"]) {
    const { storage, page, signOut } = await client();
    page.during = method => { if (method === phase) storage[key] = '{"name":"New"}'; };
    await signOut();
    assert.equal(storage[key], '{"name":"New"}');
    assert.match(page.innerHTML, /progress changed/);
    assert.ok(!page.left);
  }
});

test("a change of account in another tab stops a pending save and sign-out", async () => {
  const { storage, requests, page, signOut } = await client();
  storage[key] = '{"name":"New"}';
  page.during = () => { storage[store] = '{"id":"another"}'; };
  await signOut();
  assert.deepEqual(requests, ["GET"]);
  assert.equal(storage[store], '{"id":"another"}');
  assert.ok(storage[key]);
  assert.match(page.innerHTML, /account changed/);
});
