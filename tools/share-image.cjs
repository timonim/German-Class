/* Makes assets/share.jpg, the picture shown when someone shares a link: the welcome page's own station, 1200 x 630.
   Run: PW=<path to playwright-core> CH=<path to chrome> node tools/share-image.cjs http://127.0.0.1:8766/ */
const { chromium } = require(process.env.PW), path = require("path");
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CH });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(process.argv[2] + "welcome.html");
  await page.addStyleTag({ content: ".topnav{display:none!important}.platform{height:630px!important}" });
  await page.evaluate(() => {
    document.querySelector(".platform .sign-no").innerHTML = '<img src="assets/icon.svg" alt="" width="46" height="46" style="display:block">';
    document.querySelector(".platform .sign-to").innerHTML = '<b style="font-size:27px;line-height:1">Wortbahn</b>';
    dispatchEvent(new Event("resize"));
  });
  await page.waitForTimeout(5000);
  await page.screenshot({ path: path.join(__dirname, "../assets/share.jpg"), type: "jpeg", quality: 88 });
  await browser.close();
})();
