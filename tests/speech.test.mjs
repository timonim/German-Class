import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";

function studio() {
  const sessions = [];
  class Recognition {
    start() { sessions.push(this); }
    abort() { this.onend(); }
  }
  const env = {
    SpeechRecognition: Recognition, document: { addEventListener() {} }, addEventListener() {},
    UI: { read: (_, fallback) => fallback }, Practice: { register() {} }, navigator: {},
    setTimeout, clearTimeout
  };
  vm.runInNewContext(readFileSync(new URL("../assets/speak.js", import.meta.url), "utf8"), { ...env, window: env });
  return { speech: env.Speech, sessions };
}

test("German spelling, apostrophes, times and amounts match recogniser output", () => {
  const { speech } = studio();
  for (const [line, text] of [
    ["Für die Straße", "fuer die strasse"], ["Grüße", "Gru\u0308ße"],
    ["Wie geht’s dir?", "Wie geht es dir"], ["Gibt es Tee?", "Gibts Tee"],
    ["Um acht Uhr dreißig", "Um 08:30 Uhr"], ["ein Uhr", "1:00"],
    ["ein Euro", "1 €"], ["zweiundvierzig Euro", "42 €"], ["drei Euro fünfzig", "3,50 €"],
    ["Ich heiße Noa Levi", "ich heisse Noah Levy"]
  ]) assert.equal(speech.compare(line, text).score, 100, line);
});

test("missing names, different words and reversed order cost points", () => {
  const { speech } = studio();
  for (const [line, text] of [["Tim", ""], ["nicht", "Licht"], ["meine", "keine"], ["drei", "frei"]])
    assert.equal(speech.compare(line, text).score, 0);
  assert.equal(speech.compare("Ich bin Tim", "Tim bin ich").score, 33);
  assert.equal(speech.best("Guten Morgen", ["gute nacht", "guten morgen"]).score, 100);
});

test("paused phrases join once and stale recognition events are ignored", () => {
  const { speech, sessions } = studio(), results = [];
  const options = { onResult: a => results.push(a[0]), onError: assert.fail };
  speech.listen(options);
  speech.stop();
  speech.listen(options);
  sessions[0].onresult({ results: [[{ transcript: "stale" }]] });
  sessions[1].onresult({ results: [[{ transcript: "Hallo" }], [{ transcript: "ich bin Tim" }]] });
  speech.submit();
  sessions[1].onend();
  assert.deepEqual(results, ["Hallo ich bin Tim"]);
});

test("only numeric scores from a backup reach the speaking page", () => {
  const area = {}, saved = { roles: { 0: "<bad>" }, echo: { 0: 82 }, quick: "<bad>" };
  let home;
  const env = {
    document: { addEventListener() {}, getElementById: () => area }, addEventListener() {},
    UI: { read: () => saved, esc: String, icon: () => "", skin: () => "", unitOf: () => 0 },
    Practice: { register: (_, view) => home = view.render, nextLesson: () => 0 },
    course: [{ title: "Hallo", dialogueTitle: "Hello" }], navigator: {}
  };
  env.window = env;
  vm.runInNewContext(readFileSync(new URL("../assets/speak.js", import.meta.url), "utf8"), env);
  home();
  assert.doesNotMatch(area.innerHTML, /<bad>/);
  assert.match(area.innerHTML, /82%/);
});
