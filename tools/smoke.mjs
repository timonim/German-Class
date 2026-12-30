// Local Chromium journeys. Run against a static server or a locally served draft build.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";

if (!process.env.PLAYWRIGHT_PATH || !process.argv[2]) {
  throw new Error("Usage: PLAYWRIGHT_PATH=/path/to/playwright-core node tools/smoke.mjs http://127.0.0.1:8973/");
}
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH);
const base = new URL(process.argv[2].replace(/\/?$/, "/"));
assert(["localhost", "127.0.0.1", "[::1]"].includes(base.hostname), "Use a local server");
const shots = process.env.SMOKE_SHOTS;

async function mia({ page, click, check }) {
  await page.goto(new URL("welcome.html", base).href);
  await check("welcome");
  await click('.topnav [href="#course"]');
  await click('#course [href="./#/lesen"]');
  await check("read");
  assert.equal(await page.innerText(".say-hello [lang=de]"), "Hallo!");
  await click(".read-page .primary");
  for (let part = 1; part <= 7; part++) {
    await page.waitForURL("**/#/lesen/" + part);
    await check("part" + part);
    for (let q = 0; q < 4; q++) {
      await click('[data-read="0"]');
      if (part === 1 && q === 0) await check("answer");
      await click("#readTask .drill-do .primary");
    }
  }
  await check("lesson");
  await click("#startButton");
  for (const step of ["words", "phrases", "scene", "grammar", "play", "speak", "write"]) {
    await page.waitForURL("**/#/stunden/1/" + step);
    await check(step);
    if (step === "words") {
      await click("#wordTest");
      await click("[data-word]");
    }
    if (step === "scene" || step === "grammar") {
      for (const item of await page.locator(".on [data-quick]").all()) await item.locator("button").first().click();
    }
    if (step === "play") {
      await click("[data-lp-start]");
      await page.waitForSelector(".lp-top");
    }
    if (step === "write") {
      const draft = "Hallo! Ich bin Mia. Wie heißt du?";
      await page.fill("#writeText", draft);
      await page.reload();
      assert.equal(await page.inputValue("#writeText"), draft);
      await click("#writeShow");
    }
    await click("[data-next-step]");
  }
  await check("finish");
  await click("#completeButton");
  await check("arrival");
  await click("#lessonArrival .exit");
  await page.waitForURL("**/#/start");
  await check("today");
  for (const day of [21, 22]) {
    await page.clock.setFixedTime(new Date(`2026-12-${day}T12:00Z`));
    await page.goto(base.href);
    await check("day" + day);
    assert(await page.evaluate(() => state.complete.includes(0)));
    assert.match(await page.innerText(".first-recall"), /From memory/);
  }
}

async function restore(page, file) {
  page.once("dialog", dialog => dialog.accept());
  await Promise.all([
    page.waitForEvent("load"),
    page.setInputFiles("#settingsDialog input[type=file]", file)
  ]);
}

async function jonas({ page, click, check, nav }) {
  await page.goto(new URL("welcome.html", base).href);
  await click('#course a[href="./#/stunden"]');
  await check("lessons");
  await click("[data-placement]:visible");
  await check("placement");
  for (const n of [0, 1, 2, 1, 1, 2, 1, 2]) await click(`[data-answer="${n}"]`);
  await click(".placement [data-start]");
  await page.waitForURL("**/#/stunden/21");
  await check("middle");
  await nav("sprechen");
  await check("studio");
  await click('a[href*="/rolle/"]:visible');
  await click("[data-sp-role=A]");
  await click("[data-sp-begin]");
  await click("[data-sp-self]");
  await check("role");
  await click("[data-sp-next]");
  await nav("geschichten");
  await page.waitForSelector(".episodes .wall.in");
  await check("stories");
  await click(".episodes a");
  await check("story");
  await click("[data-st-gloss]");
  const questions = page.locator("[data-st-q]:enabled");
  const count = await questions.count();
  assert(count > 0);
  for (let n = 0; n < count && await questions.count(); n++) await questions.first().click();
  assert.equal(await questions.count(), 0);
  await nav("test");
  await check("exam");
  await click('[href="#/test/pruefung"]:visible');
  await click("[data-x-start]");
  await check("mock");
  await click("[data-x-pause]");
  await click("[data-x-resume]");
  await page.keyboard.press("Control+k");
  await page.fill("[role=combobox]", "Bahnhof");
  await check("search");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.waitForSelector("[role=combobox]", { state: "hidden" });
  await click("header [data-open-settings]");
  await check("backup");
  const download = page.waitForEvent("download");
  await click("[data-export]");
  const file = await (await download).path();
  await page.evaluate(() => localStorage.clear());
  await restore(page, file);
  assert.equal(await page.evaluate(() => state.complete.length), 20);
  for (const key of ["ueben", "alltag", "karten", "grammatik"]) {
    await nav(key);
    await check(key);
  }

  // A legacy file must also work on a device that already has newer keys.
  await click("header [data-open-settings]");
  const data = {
    "sprechen-a1-a2-32": JSON.stringify({ lesson: 20, complete: [0, 20], checks: { 20: [1] } }),
    "sprechen-practice-v1": JSON.stringify({ gaps: { "stunde-1": "<b>invalid</b>", "stunde-2": 95 } })
  };
  await restore(page, { name: "old.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ app: "sprechen", data })) });
  assert.deepEqual(await page.evaluate(() => [state.complete, state.checks[24]]), [[0, 24], [1]]);
  await nav("ueben");
  assert.doesNotMatch(await page.innerText(".is-active"), /invalid/);
  assert.equal(await page.evaluate(() => Practice.progress.gaps["stunde-2"]), 95);
  await click(".is-active .feature-stop .primary");
  await check("worksheet");
}

async function ride({ page, click, check }) {
  await page.goto(new URL("welcome.html", base).href);
  await check("platform");
  await page.focus("#board");
  await page.keyboard.press("Enter");
  await check("hello");
  await click("#said");
  await page.fill("#rideName", "Mia");
  await check("name");
  await click("#said");
  await click('[data-order="2"]');
  await check("order");
  await click("#said");
  await page.waitForSelector(".ride-board");
  await check("transcript");
  const transcript = await page.innerText(".ride-board");
  assert.match(transcript, /Ich heiße Mia/);
  assert.match(transcript, /Der Hund fährt schon mit/);
  assert.equal(await page.locator("#rideMap li").count(), 48);
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await click("#arrival .onward");
  await page.waitForSelector(".read-home");
  assert.equal(await page.evaluate(() => UI.settings.name), "Mia");
}

async function run(browser, viewport, colorScheme, journey) {
  const label = `${viewport.width}-${colorScheme}`;
  const page = await browser.newPage({ viewport, colorScheme, reducedMotion: "reduce", serviceWorkers: "block", timezoneId: "UTC" });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  page.on("requestfailed", request => errors.push(`${request.url()} ${request.failure().errorText}`));
  page.on("response", response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  const click = selector => page.locator(selector).first().click();
  async function check(name) {
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, name + " overflows");
    assert.deepEqual(errors, [], name + ": " + errors.join(", "));
    if (shots) {
      await page.waitForFunction(() => [...document.querySelectorAll(".is-active canvas.wall")].every(el =>
        !el.clientWidth || !el.clientHeight || el.classList.contains("in")));
      await page.screenshot({ path: join(shots, `after-${label}-${name}.png`), animations: "disabled" });
    }
  }
  async function nav(key) {
    const link = `[data-route="${key}"]:visible`;
    if (!await page.locator(link).count()) await click(".more-btn");
    await click(link);
    await page.waitForURL("**/#/" + key);
  }
  try {
    await page.clock.setFixedTime(new Date("2026-12-20T12:00Z"));
    await journey({ page, click, check, nav });
    await page.waitForLoadState("networkidle");
    assert.deepEqual(errors, []);
    console.log("PASS", label, journey.name);
  } catch (error) {
    console.error("FAIL", label, journey.name, page.url(), errors);
    throw error;
  } finally { await page.close(); }
}

const browser = await chromium.launch();
try {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    for (const theme of ["light", "dark"]) {
      for (const journey of [mia, jonas, ride]) await run(browser, viewport, theme, journey);
    }
  }
} finally { await browser.close(); }
