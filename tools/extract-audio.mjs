// Extracts every static German utterance from Wortbahn's data files into JSON
// so tools/render-audio.py can render them with Supertonic 3.
// Usage: node tools/extract-audio.mjs [--out /tmp/wortbahn-lines.json]
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createContext, Script } from "node:vm";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = file => readFileSync(join(root, file), "utf8");

// Must match assets/tts.js exactly.
export function normText(text) {
  return String(text || "").replace(/\s+/g, " ").trim();
}

export function audioKey(who, text) {
  const s = `${who}\n${normText(text)}`;
  let h1 = 0x811c9dc5, h2 = 0x9e3779b9;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
  }
  return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0").slice(0, 4);
}

// Load all data files in a sandboxed VM (same pattern as tools/check.mjs).
const ctx = createContext(Object.create(null));
const stub = `
  window = globalThis;
  addEventListener = scrollTo = () => {};
  navigator = {};
  location = { hash: "", protocol: "https:" };
  localStorage = { getItem: () => null, setItem() {} };
  matchMedia = () => ({ matches: false, addEventListener() {} });
  MutationObserver = class {};
  document = {
    addEventListener() {}, documentElement: { dataset: {} },
    body: { dataset: {}, insertAdjacentHTML() {} },
    getElementById: () => ({ style: {}, addEventListener() {}, querySelectorAll: () => [] }),
    querySelector: () => null, querySelectorAll: () => []
  };
`;
new Script(stub, { filename: "stub" }).runInContext(ctx);

const dataFiles = [
  "assets/lang-de.js",
  "assets/ui.js",
  "assets/course-data.js",
  "assets/lesson-plans.js",
  "assets/lessons-s-bahn.js",
  "assets/lesson-extra.js",
  "assets/course-state.js",
  "assets/vocab-extra.js",
  "assets/lesson-gaps.js",
  "assets/unit-quiz-data.js",
  "assets/stories-data.js",
  "assets/speak-data.js",
  "assets/practice-data.js",
  "assets/exam-data.js",
  "assets/exam-mix-a1.js",
  "assets/exam-mix-a2.js",
  "assets/a2-data.js",
];

for (const file of dataFiles) {
  new Script(read(file), { filename: file }).runInContext(ctx);
}

const F_ALL = ["F1", "F2", "F3", "F4", "F5"];
const M_ALL = ["M1", "M2", "M3", "M4", "M5"];
const F_ALT = ["F2", "F3", "F4", "F5"];
const M_ALT = ["M2", "M3", "M4", "M5"];
const D_ALL = ["F1", "M1", "F2", "M2", "F3", "M3", "F4", "M4", "F5", "M5"];

const pick = (pool, seed) => pool[parseInt(seed.slice(0, 6), 16) % pool.length];

const items = new Map();
function add(who, text, voiceHint, source) {
  const clean = normText(text);
  if (!clean || clean.length < 2 && !/^[a-zäöüß0-9]$/i.test(clean)) return;
  const w = who === "F" || who === "M" ? who : "D";
  const id = audioKey(w, clean);
  if (items.has(id)) return;
  let voice = voiceHint;
  if (!voice) {
    if (w === "F") voice = pick(F_ALT, id);
    else if (w === "M") voice = pick(M_ALT, id);
    else voice = pick(D_ALL, id);
  }
  items.set(id, { id, who: w, voice, text: clean, source });
}

const stripBars = s => String(s || "").replace(/\|/g, "");
const cleanStory = s => String(s || "").replace(/\[([^\]]+)\]/g, "$1");

const snap = expr => JSON.parse(new Script(`JSON.stringify(${expr})`).runInContext(ctx));

// 1. Course lessons (1-48)
const course = snap("course");
course.forEach((lesson, idx) => {
  const src = `L${idx + 1}`;
  for (const [de] of lesson.phrases || []) {
    add("D", de, null, `${src}:phrase`);
    // Some phrases have "A / B" variants
    if (de.includes(" / ")) for (const part of de.split(" / ")) add("D", part, null, `${src}:phrase-part`);
  }
  for (const [speaker, de] of lesson.dialogue || []) {
    // Tim = A (M1), Noa = B (F1) in main course dialogues
    const isA = speaker === "A" || speaker === "M";
    const who = isA ? "M" : "F";
    const voice = isA ? "M1" : "F1";
    add(who, de, voice, `${src}:dialogue`);
  }
  for (const [, de] of lesson.pronunciation || []) add("D", de, null, `${src}:pron`);
});

// 2. Grammar topics, pronunciation, basics, sentence patterns, 400 vocab words
const grammarTopics = snap("typeof grammarTopics !== 'undefined' ? grammarTopics : []");
for (const g of grammarTopics) {
  for (const [de] of g[2] || []) add("D", de, null, "grammar");
}
const pronTopics = snap("typeof pronunciationTopics !== 'undefined' ? pronunciationTopics : []");
for (const p of pronTopics) {
  for (const [de] of p[2] || []) add("D", de, null, "pron");
}
const basicsGroups = snap("typeof basicsGroups !== 'undefined' ? basicsGroups : []");
for (const g of basicsGroups) {
  for (const [de] of g[2] || []) {
    const parts = de.split(de.includes(" — ") ? " — " : " · ");
    if (parts[0]) add("D", parts[0], null, "basics");
    if (parts[1]) add("D", parts[1], null, "basics");
  }
}
const sentencePatterns = snap("typeof sentencePatterns !== 'undefined' ? sentencePatterns : []");
for (const p of sentencePatterns) if (p.sentence) add("D", p.sentence, null, "pattern");

const wordGroups = [
  ...snap("typeof usefulWordGroups !== 'undefined' ? usefulWordGroups : []"),
  ...snap("typeof EXTRA_WORDS !== 'undefined' ? EXTRA_WORDS : []"),
];
for (const group of wordGroups) {
  const list = Array.isArray(group) ? group[1] : (group?.words || []);
  for (const w of list || []) {
    const word = Array.isArray(w) ? w[0] : w?.de;
    if (word) add("D", word, null, "vocab");
  }
}

// 3. Lesson extra (words, scene, write.model) & lesson gaps
const lessonExtra = snap("typeof LESSON_EXTRA !== 'undefined' ? LESSON_EXTRA : []");
lessonExtra.forEach((ex, idx) => {
  if (!ex) return;
  for (const w of ex.words || []) {
    const de = Array.isArray(w) ? w[0] : w.de;
    if (de) add("D", de, null, `L${idx + 1}:word`);
  }
  if (ex.write?.model) add("F", ex.write.model.replace(/\n|–/g, " "), "F1", `L${idx + 1}:write`);
});
const lessonGaps = snap("typeof lessonGaps !== 'undefined' ? lessonGaps : []");
for (const group of lessonGaps) {
  for (const item of group || []) {
    const s = Array.isArray(item) ? item[0] : item;
    if (typeof s === "string") add("D", s.replace(/\[([^\]]+)\]/g, "$1"), null, "gap");
  }
}

// 4. Stories (Noa narrating = F1)
const stories = snap("typeof STORIES !== 'undefined' ? STORIES : []");
stories.forEach((st, idx) => {
  for (const line of st.lines || []) {
    const de = Array.isArray(line) ? line[0] : line;
    add("F", cleanStory(de), "F1", `story:${idx + 1}`);
  }
});

// 5. Speak quick questions (M) & model answers (F)
const quickQ = snap("typeof QUICK_QUESTIONS !== 'undefined' ? QUICK_QUESTIONS : []");
for (const q of quickQ) {
  if (typeof q[0] === "string") add("M", q[0], null, "speak-q");
  if (typeof q[2] === "string") add("F", q[2], null, "speak-a");
}

// 6. Exam data, Exam mix A1/A2, A2 data, Practice data (all [who, text] & "F: ..." lines & models)
function walkScripts(node, source) {
  if (!node) return;
  if (typeof node === "string") {
    const m = node.match(/^([FMD]):\s+(.+)$/);
    if (m) add(m[1], m[2], null, source);
    return;
  }
  if (typeof node !== "object") return;
  if (Array.isArray(node)) {
    if (node.length === 2 && (node[0] === "F" || node[0] === "M" || node[0] === "D") && typeof node[1] === "string") {
      add(node[0], node[1], null, source);
      return;
    }
    for (const el of node) walkScripts(el, source);
    return;
  }
  if (typeof node.model === "string") add("F", node.model.replace(/\n|–/g, " "), null, `${source}:model`);
  for (const val of Object.values(node)) walkScripts(val, source);
}

for (const name of ["A1_EXAM", "A2_EXAM", "EXAM_MIX_A1", "EXAM_MIX_A2", "PRACTICE_DATA"]) {
  const val = snap(`typeof ${name} !== 'undefined' ? ${name} : null`);
  if (val) walkScripts(val, name.toLowerCase());
}

// 7. Welcome page prompts & orders
for (const [who, text, voice] of [
  ["F", "Hallo, ich bin Noa.", "F1"],
  ["M", "Hallo!", "M1"],
  ["F", "Wie heißt du?", "F1"],
  ["F", "Ich heiße …", "F1"],
  ["M", "Kaffee oder Tee?", "M2"],
  ["F", "Einen Kaffee, bitte.", "F1"],
  ["F", "Einen Tee, bitte.", "F1"],
  ["F", "Den Hund, bitte.", "F1"],
  ["F", "Einfach oder hin und zurück?", "F2"],
  ["M", "Hin und zurück, bitte.", "M1"],
  ["F", "Was möchten Sie?", "F2"],
]) add(who, text, voice, "welcome");

// 8. Reading course words (assets/read.js)
const readSrc = read("assets/read.js");
for (const m of readSrc.matchAll(/\["([^"]+)",\s*"[^"]+",\s*"[^"]+"/g)) {
  if (/[a-zäöüß]/i.test(m[1]) && !m[1].includes(" ")) add("D", m[1], null, "read");
}

const list = [...items.values()];
const outArg = process.argv.indexOf("--out");
if (outArg >= 0 && process.argv[outArg + 1]) {
  writeFileSync(process.argv[outArg + 1], JSON.stringify(list, null, 2));
}

// Summary
const bySource = {};
for (const it of list) {
  const k = it.source.split(":")[0];
  bySource[k] = (bySource[k] || 0) + 1;
}
const totalChars = list.reduce((a, b) => a + b.text.length, 0);
console.log(`Extracted ${list.length} unique German clips (${totalChars.toLocaleString()} chars)`);
console.log("By source:", bySource);
