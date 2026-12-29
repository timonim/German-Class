import assert from "node:assert/strict";
import { test } from "node:test";
import "../assets/account-merge.js";

const pack = data => Object.fromEntries(Object.entries(data).map(([k, v]) => [k, JSON.stringify(v)]));
const merge = (base, mine, theirs) => Object.fromEntries(Object.entries(mergeProgress(base && pack(base), pack(mine), pack(theirs))).map(([k, v]) => [k, JSON.parse(v)]));
const COURSE = "sprechen-a1-a2-36", SRS = "sprechen-srs-v1";

test("first sign-in on a second device joins both", () => {
  const out = merge(null, { [COURSE]: { lesson: 3, complete: [0, 1, 2], checks: { 0: [1] } } }, { [COURSE]: { lesson: 1, complete: [0, 5], checks: { 0: [0], 5: [2] } } });
  assert.deepEqual(out[COURSE].complete.toSorted(), [0, 1, 2, 5]);
  assert.equal(out[COURSE].lesson, 3);
  assert.deepEqual(out[COURSE].checks[0].toSorted(), [0, 1]);
  assert.deepEqual(out[COURSE].checks[5], [2]);
});
test("an empty new device takes over the account's settings", () => {
  const key = "sprechen-settings-v1";
  assert.deepEqual(merge(null, { [key]: { exam: "", theme: "system", name: null } }, { [key]: { exam: "2027-03-01", theme: "dark", name: "Ada" } })[key], { exam: "2027-03-01", theme: "dark", name: "Ada" });
});
test("a change on one side wins, deletions included", () => {
  const base = { a: { x: 1, done: [1, 2] }, "sprechen-a1-run-v1": { step: 2 } };
  assert.deepEqual(merge(base, { a: { x: 1, done: [1] } }, base), { a: { x: 1, done: [1] } });
  assert.deepEqual(merge(base, base, { a: { x: 5, done: [1, 2] } }), { a: { x: 5, done: [1, 2] } });
});
test("both changed: lists keep additions and removals, numbers only go up", () => {
  assert.deepEqual(merge({ a: { l: [1, 2], n: 1 } }, { a: { l: [2, 3], n: 4 } }, { a: { l: [1, 2, 9], n: 2 } }), { a: { l: [2, 9, 3], n: 4 } });
});
test("a flashcard keeps one whole schedule: the one with more reviews", () => {
  const card = (reps, due, ease) => ({ [SRS]: { cards: { "w:Haus": { reps, due, ease, ivl: reps } } } });
  assert.deepEqual(merge(card(1, 1, 2.5), card(2, 99, 2.6), card(4, 50, 1.3)), card(4, 50, 1.3));
});
test("lists with a fixed order are never joined", () => {
  assert.deepEqual(merge({ a: { p: [null, null] } }, { a: { p: [3, null] } }, { a: { p: [null, 5] } }), { a: { p: [3, null] } });
});
test("syncing again changes nothing, and unreadable values don't break it", () => {
  const a = pack({ [COURSE]: { complete: [1] } }), b = pack({ [COURSE]: { complete: [2] } });
  const once = mergeProgress(null, a, b);
  assert.deepEqual(mergeProgress(once, once, once), once);
  assert.deepEqual(mergeProgress(a, once, once), once);
  assert.deepEqual(mergeProgress(null, { k: "{broken" }, { k: "{\"x\":1}" }), { k: "{\"x\":1}" });
});
