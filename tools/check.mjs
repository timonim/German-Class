// Run with node tools/check.mjs. No browser, server or npm install required.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createContext, Script } from "node:vm";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = file => readFileSync(join(root, file), "utf8");
const pages = ["index.html", "welcome.html", "design.html"];
const assets = readdirSync(join(root, "assets"), { recursive: true }).map(name => `assets/${name}`);
const units = 12, stops = 4, lessons = units * stops;
const nonempty = value => typeof value === "string" && value.trim().length > 0;
let failures = 0, checks = 0;

function check(name, test) {
  checks++;
  const issues = [];
  const expect = (ok, message) => { if (!ok) issues.push(message); };
  let detail;
  try {
    detail = test(expect);
  } catch (error) {
    issues.push(error.message);
  }
  if (issues.length) {
    failures++;
    console.log(`FAIL  ${name}\n  - ${issues.join("\n  - ")}`);
  } else {
    console.log(`PASS  ${name}${detail ? " · " + detail : ""}`);
  }
}

// The site's classic scripts share one global lexical environment. Keep each
// script separate so top-level const declarations and script order matter.
function scripts(html) {
  const result = [];
  for (const match of html.matchAll(/<!--[\s\S]*?-->|<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (match[1] === undefined) continue;
    const src = attribute(match[1], "src");
    const line = html.slice(0, match.index).split("\n").length;
    result.push({ src, code: match[2], line });
  }
  return result;
}

function attribute(tag, name) {
  const value = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return value && (value[1] ?? value[2] ?? value[3]);
}

function localPath(ref) {
  ref = ref.trim();
  if (!ref || /^(?:#|\?|\/\/|[a-z][\w+.-]*:)/i.test(ref)) return null;
  const path = decodeURIComponent(ref.split(/[?#]/)[0]).replace(/^\//, "");
  const file = resolve(root, path.endsWith("/") || !path ? path + "index.html" : path);
  if (!file.startsWith(root)) throw new Error(`Path outside the site: ${ref}`);
  return file.slice(root.length).split(sep).join("/");
}

function exists(file) {
  const stat = statSync(join(root, file), { throwIfNoEntry: false });
  return stat?.isFile() && stat.size > 0;
}

// Only run trusted project scripts. Keep Node APIs out of both VM contexts,
// create the stubs inside each context, and bound execution including microtasks.
function sandbox() {
  return createContext(Object.create(null), {
    codeGeneration: { strings: false, wasm: false }, microtaskMode: "afterEvaluate"
  });
}
function run(context, code, filename) {
  try {
    return new Script(code, { filename }).runInContext(context, { timeout: 1500 });
  } catch (error) {
    throw new Error(`${filename}: ${error.message}`);
  }
}
function snapshot(context, expression) {
  return JSON.parse(run(context, `JSON.stringify(${expression})`, "data"));
}

check("JavaScript syntax", expect => {
  const files = [...assets.filter(file => /^assets\/[^/]+\.js$/.test(file)), "sw.js"];
  const inline = scripts(read("index.html")).filter(script => script.src === null);
  function compile(file, code, line = 1) {
    try { new Script(code, { filename: file, lineOffset: line - 1 }); }
    catch (error) { expect(false, `${error.stack.split("\n")[0]}: ${error.message}`); }
  }
  for (const file of files) compile(file, read(file));
  for (const { code, line } of inline) compile("index.html", code, line);
  return `${files.length} files and ${inline.length} inline scripts`;
});

const site = sandbox();
check("Site scripts in index.html order", expect => {
  run(site, `
    window = globalThis;
    addEventListener = scrollTo = () => {};
    navigator = {};
    location = { hash: "#/geschichten", protocol: "file:" };
    localStorage = { getItem: () => null, setItem() {} };
    matchMedia = () => ({ matches: false, addEventListener });
    MutationObserver = class {};
    document = {
      addEventListener, documentElement: { dataset: {} },
      body: { dataset: {}, insertAdjacentHTML() {} },
      getElementById: id => id === "heroWall" ? null : ({ style: {}, addEventListener, querySelectorAll: () => [] }),
      querySelector: () => null, querySelectorAll: () => []
    };
    assertionErrors = [];
    console.assert = (ok, message) => { if (!ok) assertionErrors.push(message); };
  `, "browser stubs");
  const entries = scripts(read("index.html"));
  for (const { src, code, line } of entries) {
    if (src === null) run(site, code, `index.html:${line}`);
    else {
      const file = localPath(src);
      if (file) run(site, read(file), file);
    }
  }
  for (const message of snapshot(site, "assertionErrors")) expect(false, message);
  return `${entries.length} scripts`;
});

check("Course, plans, grammar, gaps and unit quizzes", expect => {
  const data = snapshot(site, "{course, LESSON_EXTRA, lessonPlans, grammarTopics, lessonGaps, unitQuizLessons}");
  for (const [name, rows] of Object.entries(data)) {
    expect(rows.length === lessons, `${name}: expected ${lessons} entries, got ${rows.length}`);
  }
  const ranges = snapshot(site, "Practice.UNITS");
  expect(ranges.length === units, `Expected ${units} quiz units, got ${ranges.length}`);
  for (let u = 0; u < units; u++) {
    const range = ranges[u];
    expect(range?.u === u && range.from === u * stops && range.to === u * stops + stops - 1,
      `Unit ${u + 1}: incorrect lesson range`);
  }
  for (let i = 0; i < lessons; i++) {
    const label = `Lesson ${i + 1}`;
    const plan = data.lessonPlans[i], extra = data.LESSON_EXTRA[i];
    expect(nonempty(data.course[i]?.title), `${label}: missing course title`);
    expect(nonempty(extra?.words) && extra.q?.length, `${label}: incomplete LESSON_EXTRA`);
    expect(plan?.visual?.length && plan.activity?.length, `${label}: incomplete lessonPlans`);
    expect(nonempty(data.grammarTopics[i]?.[1]), `${label}: missing grammar topic`);
    for (const name of ["lessonGaps", "unitQuizLessons"]) {
      const rows = data[name][i];
      expect(Array.isArray(rows) && rows.length === 3 && rows.every(r => nonempty(r?.[0]) && nonempty(r[1])),
        `${label}: expected three complete rows in ${name}`);
    }
  }
  return `${units} units × ${stops} lessons`;
});

check("Welcome route map", expect => {
  // UNITS is private to the welcome page's IIFE. Return it before drawing the map.
  const source = read("assets/welcome.js").replace(/\bconst\s+UNITS\s*=\s*/, "return ");
  const map = run(site, `JSON.stringify(${source.trim().replace(/;$/, "")})`, "assets/welcome.js");
  const routes = JSON.parse(map);
  const course = snapshot(site, "course");
  expect(routes.length === units, `Expected ${units} lines, got ${routes.length}`);
  routes.forEach(([, , line], u) => {
    expect(line.length === stops, `Line ${u + 1}: expected ${stops} stops, got ${line.length}`);
    line.forEach(([title], k) => {
      const i = u * stops + k, lesson = course[i];
      expect(title === lesson?.title,
        `Lesson ${i + 1}: "${title}" should be "${lesson?.title}"`);
    });
  });
  return `${lessons} lesson titles`;
});

const mosaic = id => `assets/scenes/mosaic/${id}.webp`;
check("Lesson mosaics", expect => {
  for (let i = 1; i <= lessons; i++) expect(exists(mosaic(i)), `Missing ${mosaic(i)}`);
  return `${lessons} images`;
});

check("Story glosses, mosaics and questions", expect => {
  const stories = snapshot(site, "STORIES");
  const ids = new Set();
  let keys = 0;
  expect(stories.length === 12, `Expected 12 stories, got ${stories.length}`);
  for (const { id, lines, gloss, questions } of stories) {
    expect(nonempty(id) && !ids.has(id), `Missing or duplicate story ID: ${id}`);
    ids.add(id);
    expect(exists(mosaic(id)), `Missing ${mosaic(id)}`);
    for (const key of Object.keys(gloss)) {
      keys++;
      // Same Unicode letter boundaries as stories.js, with literal gloss keys.
      const literal = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const word = new RegExp(`(^|[^\\p{L}])${literal}(?![\\p{L}])`, "u");
      expect(nonempty(key) && lines.some(([de]) => word.test(de)), `${id}: gloss "${key}" missing from German lines`);
    }
    expect(questions.length === 3, `${id}: expected 3 questions, got ${questions.length}`);
    questions.forEach(([prompt, options, answer, why], i) => {
      const label = `${id}, question ${i + 1}`;
      expect(nonempty(prompt) && nonempty(why) && Array.isArray(options) && options.length >= 2 && options.every(nonempty),
        `${label}: incomplete prompt, choices or explanation`);
      expect(Number.isInteger(answer) && answer >= 0 && answer < options.length, `${label}: invalid answer index ${answer}`);
    });
  }
  return `${stories.length} episodes, ${keys} glosses`;
});

check("Unique German vocabulary", expect => {
  const seen = new Map();
  for (const [list, groups] of Object.entries(snapshot(site, "{usefulWordGroups, EXTRA_WORDS}"))) {
    let count = 0;
    for (const [name, words] of groups) {
      for (const [de] of words) {
        const where = `${list} / ${name}`;
        expect(nonempty(de), `${where}: missing German word`);
        // Capitalization matters, for example "sie" and "Sie".
        const word = de.trim().normalize();
        expect(!seen.has(word), `"${word}" occurs in ${seen.get(word)} and ${where}`);
        seen.set(word, where);
        count++;
      }
    }
    expect(count === 200, `${list}: expected 200 words, got ${count}`);
  }
  return `${seen.size} words`;
});

check("Goethe A1 mock exams", expect => {
  const sets = snapshot(site, "A1_EXAM.sets");
  expect(sets.length === 3, `Expected 3 mock exams, got ${sets.length}`);
  for (const { id, hoeren, lesen, schreiben } of sets) {
    function count(label, rows, n) {
      expect(Array.isArray(rows) && rows.length === n && rows.every(Boolean),
        `${id}, ${label}: expected ${n} entries, got ${rows?.length ?? "none"}`);
    }
    [6, 4, 5].forEach((n, i) => count(`Hören ${i + 1}`, hoeren[`teil${i + 1}`], n));
    count("Lesen 1 texts", lesen.teil1, 2);
    expect(lesen.teil1.every(row => nonempty(row.text) && row.items?.length), `${id}: empty Lesen 1 text or statements`);
    count("Lesen 1 statements", lesen.teil1.flatMap(row => row.items), 5);
    count("Lesen 2", lesen.teil2, 5);
    count("Lesen 3", lesen.teil3, 5);
    const gaps = schreiben.teil1.fields.filter(field => !field.given);
    count("Schreiben form gaps", gaps, 5);
    expect(gaps.every(field => field.a?.length), `${id}: form gap without an answer`);
  }
  return `${sets.length} complete sets`;
});

check("Local page and service worker assets", expect => {
  const files = new Set();
  function verify(ref, source) {
    const file = localPath(ref);
    if (!file || files.has(file)) return;
    files.add(file);
    expect(exists(file), `${source}: missing ${file}`);
  }
  for (const page of pages) {
    // Include literal markup inside templates, but leave computed routes alone.
    const html = read(page).replace(/<!--[\s\S]*?-->/g, "");
    for (const [tag] of html.matchAll(/<[a-z][\w:-]*\s+(?:[^>"']|"[^"]*"|'[^']*')*>/gi)) {
      for (const name of ["src", "href"]) {
        const ref = attribute(tag, name);
        if (ref && !ref.includes("${")) verify(ref, page);
      }
    }
  }
  // Capture the real install list, including paths built from font weights.
  // Neither fetch nor CacheStorage touches the network or writes anything.
  const sw = sandbox();
  run(sw, `
    self = globalThis;
    const listeners = {}, requests = [];
    addEventListener = (name, fn) => listeners[name] = fn;
    skipWaiting = () => {};
    fetch = async url => {
      requests.push(url);
      return { text: async () => ${JSON.stringify(read("index.html"))} };
    };
    caches = { open: async () => ({ addAll: async urls => requests.push(...urls) }) };
  `, "worker stubs");
  const source = read("sw.js");
  run(sw, source, "sw.js");
  run(sw, `
    let installed = false, problem;
    listeners.install({ waitUntil(promise) {
      promise.then(() => installed = true, error => problem = String(error));
    } });
  `, "sw.js install");
  const result = snapshot(sw, "{ installed, problem, requests }");
  expect(result.installed, `sw.js install: ${result.problem ?? "did not finish"}`);
  for (const ref of result.requests) verify(ref, "sw.js");
  // Also cover hardcoded offline fallbacks outside the install handler.
  const literalPath = /(["'`])([^"'`\s$\\]+\.[a-z][a-z0-9]*(?:[?#][^"'`\s$]*)?)\1/gi;
  for (const [, , ref] of source.matchAll(literalPath)) verify(ref, "sw.js");
  return `${files.size} files`;
});

check("Service worker cache name", expect => {
  const sw = sandbox();
  run(sw, "self = { addEventListener() {} };", "worker stubs");
  run(sw, read("sw.js"), "sw.js");
  const name = snapshot(sw, "CACHE");
  expect(typeof name === "string" && /^sprechen-\d+$/.test(name), `Expected sprechen-<n>, got ${name}`);
  return name;
});

check("Third-party marks", expect => {
  // Heuristic for filenames, identifiers, SVG labels and image references.
  // Ordinary mentions in the footer, exam text and design notes are allowed.
  const brand = /(?:bvg|deutsche[\s_-]*bahn|db|goethe(?:[\s_-]*institut)?)/i;
  const mark = /(?:logo|wordmark|logotype|brandmark|seat[\s_-]*(?:pattern|fabric)|sitzmuster)/i;
  const namedMark = new RegExp(`(?:${brand.source}[\\s_./-]*${mark.source}|${mark.source}[\\s_./-]*${brand.source})`, "i");
  const image = new RegExp(`(?:^|[\\s"'/(])${brand.source}\\.(?:svg|png|jpe?g|webp|gif|avif|ico)\\b`, "i");
  const label = new RegExp(`(?:<img|<svg|<use|<symbol)\\b[^>]*\\b(?:alt|aria-label|id|href)=["']#?${brand.source}["']|<(?:title|text)\\b[^>]*>\\s*${brand.source}\\s*<`, "i");
  for (const file of [...pages, "sw.js", ...assets]) {
    expect(!namedMark.test(file) && !image.test(file), `Prohibited asset name: ${file}`);
    if (!/\.(?:html|css|js|svg)$/i.test(file)) continue;
    const source = read(file).replace(/\/\*[\s\S]*?\*\//g, comment => comment.replace(/[^\n]/g, ""));
    source.split("\n").forEach((line, i) => {
      const match = line.match(namedMark) || line.match(image) || line.match(label);
      if (match) expect(false, `${file}:${i + 1}: possible prohibited mark "${match[0]}"`);
    });
  }
});

console.log(`\n${checks - failures}/${checks} checks passed`);
process.exitCode = failures ? 1 : 0;
