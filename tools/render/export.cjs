/* node export.cjs <mosaics.js> <out.json>: needs playwright-core and CH=<path to a Chromium>. */
const { chromium } = require(process.env.PW || "playwright-core"), fs = require("fs");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CH }), p = await b.newPage();
  await p.addScriptTag({ path: process.argv[2] }); await p.addScriptTag({ path: __dirname + "/stones.js" });
  const data = await p.evaluate(() => Object.fromEntries(Object.entries(window.MOSAICS).map(([k, art]) => {
    const { out, keys } = window.stonesOf(art, 45, 32);
    const h = c => "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
    return [k, out.map(s => [h(keys[s.a]), s.cut ? h(keys[s.b]) : 0, s.cut || 0, s.halo ? 1 : 0])];
  })));
  fs.writeFileSync(process.argv[3], JSON.stringify(data)); console.log(Object.keys(data).length, "mosaics");
  await b.close();
})();
