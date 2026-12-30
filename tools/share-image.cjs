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
      .topnav > :not(.brand), .hall-go, .hall-in p { display: none !important; }
      .page .topnav { justify-content: center; }
      .topnav .brand { margin: 0; font-size: 30px; }
      .hall h1 { font-size: 96px; }
    ` });
    await page.waitForSelector("#hall.doors-open .train");
    await page.evaluate(async () => {
      await document.fonts.ready;
      await document.querySelector(".hall picture img").decode();
      document.querySelector(".hall-train .dest").textContent = "U1  Alexanderplatz";
    });
    await page.waitForLoadState("networkidle");
    if (errors.length) throw new Error(errors.join("\n"));
    await page.screenshot({ path: path.join(__dirname, "../assets/share.jpg"), type: "jpeg", quality: 92, animations: "disabled" });
  } finally { await browser.close(); }
})();
