/* Regenerate the 1200 × 630 link preview using the approved welcome page.
   PLAYWRIGHT_PATH=/path/to/playwright-core node tools/share-image.cjs http://127.0.0.1:8973/ */
const { chromium } = require(process.env.PLAYWRIGHT_PATH || process.env.PW);
const path = require("node:path");

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CH });
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 630 }, reducedMotion: "reduce", colorScheme: "light", serviceWorkers: "block"
    });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("requestfailed", request => errors.push(request.url()));
    page.on("response", response => { if (response.status() >= 400) errors.push(response.url()); });
    await page.goto(new URL("welcome.html", process.argv[2].replace(/\/?$/, "/")).href);
    await page.addStyleTag({ content: `
      .topnav > :not(.brand), .street-in > :not(h1) { display: none !important; }
      .page .topnav { justify-content: center; }
      .topnav .brand { margin: 0; font-size: 30px; }
      .street { --peek: -100px !important; }
      .street-in { align-content: start; padding-top: 32px; }
      .street h1 { font-size: 78px; line-height: 1; }
    ` });
    await page.waitForSelector("#street h1");
    await page.evaluate(async () => {
      await document.fonts.ready;
      await document.querySelector(".street picture img").decode();
    });
    await page.waitForLoadState("networkidle");
    if (errors.length) throw new Error(errors.join("\n"));
    await page.screenshot({ path: path.join(__dirname, "../assets/share.jpg"), type: "jpeg", quality: 92, animations: "disabled" });
  } finally { await browser.close(); }
})();
