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

test("TTS plays pre-rendered clips first and falls back to Web Speech for dynamic lines", () => {
  const played = [], spoken = [];
  class FakeAudio {
    play() { played.push(this.src); queueMicrotask(() => { this.onplaying?.(); this.onended?.(); }); return Promise.resolve(); }
    pause() {}
    removeAttribute() {}
    load() {}
  }
  class FakeUtterance { constructor(text) { this.text = text; } }
  const env = {
    Audio: FakeAudio,
    SpeechSynthesisUtterance: FakeUtterance,
    speechSynthesis: {
      getVoices: () => [], addEventListener() {}, resume() {}, cancel() {},
      speak(u) { spoken.push(u.text); queueMicrotask(() => { u.onstart?.(); u.onend?.(); }); }
    },
    document: { addEventListener() {}, body: {}, querySelectorAll: () => [] },
    MutationObserver: class { observe() {} disconnect() {} },
    CSS: { escape: s => s },
    navigator: {}, setTimeout, clearTimeout, setInterval, clearInterval,
    UI: { settings: { speed: "normal" } }
  };
  env.window = env;
  vm.runInNewContext(readFileSync(new URL("../assets/tts.js", import.meta.url), "utf8"), env);
  const halloId = env.TTS.audioKey("M", "Hallo!");
  env.TTS_AUDIO = new Set([halloId]);

  assert.equal(env.TTS.clipUrl("M", "Hallo!"), `assets/audio/${halloId}.mp4`);
  assert.equal(env.TTS.clipUrl("D", "Hallo!"), `assets/audio/${halloId}.mp4`);
  assert.equal(env.TTS.clipUrl("F", "Hallo Tim, dynamisch!"), null);

  env.TTS.speak([["M", "Hallo!"], ["F", "Hallo Tim, dynamisch!"]], { lineGap: () => 0 });
  return new Promise(resolve => setTimeout(() => {
    assert.deepEqual(played, [`assets/audio/${halloId}.mp4`]);
    assert.deepEqual(spoken, ["Hallo Tim, dynamisch!"]);
    resolve();
  }, 50));
});

test("Speech prefers LocalASR when available and forwards submit/stop", () => {
  const calls = [];
  const env = {
    LocalASR: {
      supported: true,
      listen(opts) { calls.push("listen"); opts.onStatus?.("Listening…"); opts.onResult?.(["Hallo!"]); },
      submit() { calls.push("submit"); },
      stop() { calls.push("stop"); }
    },
    document: { addEventListener() {} }, addEventListener() {},
    UI: { read: (_, fallback) => fallback }, Practice: { register() {} }, navigator: {},
    setTimeout, clearTimeout
  };
  env.window = env;
  vm.runInNewContext(readFileSync(new URL("../assets/speak.js", import.meta.url), "utf8"), env);
  assert.equal(env.Speech.available, true);
  assert.equal(env.Speech.local, true);
  const out = [], statuses = [];
  env.Speech.listen({ onStatus: s => statuses.push(s), onResult: a => out.push(a[0]), onError: assert.fail });
  assert.deepEqual(calls, ["listen"]);
  assert.deepEqual(statuses, ["Listening…"]);
  assert.deepEqual(out, ["Hallo!"]);
});
