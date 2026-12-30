// Settings is already open when a learner picks a file, so a current save always exists.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const key = "sprechen-a1-a2-36";
function settings() {
  const values = new Map(), handlers = {}, note = {};
  const dialog = {
    addEventListener: (type, fn) => handlers[type] = fn, setAttribute() {}, showModal() {}, querySelector: () => note
  };
  const context = vm.createContext({
    navigator: {}, confirm: () => true, matchMedia: () => ({ addEventListener() {} }),
    location: { reload() { context.reloaded = true; } },
    document: {
      addEventListener() {}, body: { insertAdjacentHTML() {}, append() {} }, documentElement: { dataset: {} },
      getElementById: () => null, createElement: () => dialog, querySelector: () => null, querySelectorAll: () => []
    },
    localStorage: {
      getItem: k => values.get(k) ?? null, removeItem: k => values.delete(k),
      setItem(k, v) { if (v.length > 10000) throw new Error("quota"); values.set(k, v); }
    }
  });
  context.window = context;
  for (const file of ["ui", "course-data", "lesson-plans", "lessons-s-bahn", "lesson-extra", "course-state"]) {
    vm.runInContext(readFileSync(new URL(`../assets/${file}.js`, import.meta.url), "utf8"), context);
  }
  context.window.UI.openSettings();
  const restore = data => handlers.change({ target: {
    matches: s => s === "input[type=file]", files: [{ text: async () => JSON.stringify({ app: "sprechen", data }) }]
  } });
  return { context, values, note, restore };
}

test("an old backup supersedes the current key and keeps its ticks in the right lessons", async () => {
  for (const [old, index] of [["sprechen-a1-a2-32", 20], ["sprechen-a1-a2", 14], ["sprechen-a12-a2", 6]]) {
    const { context, values, restore } = settings();
    assert.ok(values.has(key));
    const saved = JSON.stringify({ lesson: index, complete: [index], checks: { [index]: [1] } });
    await restore({ [old]: saved });
    assert.equal(context.reloaded, true);
    assert.equal(values.get(old), saved);
    assert.deepEqual(JSON.parse(values.get(key)), { lesson: 24, complete: [24], checks: { 24: [1] } });
  }
});

test("a modern backup wins over its older copy and unrelated keys stay untouched", async () => {
  const { values, restore } = settings();
  const recent = JSON.stringify({ complete: [46] });
  await restore({ [key]: recent, "sprechen-a1-a2-32": "{}", other: "1" });
  assert.equal(values.get(key), recent);
  assert.equal(values.has("other"), false);
});

test("running out of space mid-restore leaves the previous progress intact", async () => {
  const { values, context, restore, note } = settings();
  const before = new Map(values);
  await restore({ [key]: "{}", "sprechen-settings-v1": "{}", "sprechen-srs-v1": JSON.stringify("x".repeat(10000)) });
  assert.match(note.textContent, /storage/);
  assert.deepEqual(values, before);
  assert.ok(!context.reloaded);
});
