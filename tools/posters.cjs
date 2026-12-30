/* The posters on the welcome page: real screens of the course, without the menus. Run again after a visible change to one of them.
   PLAYWRIGHT_PATH=/path/to/playwright-core node tools/posters.cjs http://127.0.0.1:8973/   (writes PNG to the folder in OUT; save as WebP, quality 82) */
const { chromium } = require(process.env.PLAYWRIGHT_PATH || process.env.PW);
const path = require("node:path");
const POSTERS = { read: "lesen", vowels: "lesen/1", lesson: "stunden/6", words: "stunden/6/words", speak: "sprechen", story: "geschichten" };

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CH });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 640 }, deviceScaleFactor: 1.5, reducedMotion: "reduce", colorScheme: "light", serviceWorkers: "block" });
    for (const [name, route] of Object.entries(POSTERS)) {
      const page = await context.newPage();
      await page.goto(new URL("index.html#/" + route, process.argv[2].replace(/\/?$/, "/")).href);
      await page.addStyleTag({ content: ".topnav, .tabbar { display: none !important; }" });
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(800);
      await page.screenshot({ path: path.join(process.env.OUT || ".", `poster-${name}.png`) });
      await page.close();
    }
  } finally { await browser.close(); }
})();
