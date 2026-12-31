/* Cuts the bare wall out of the floor pictures of the welcome page, so the tiles in pages.css go behind the people and the kiosks.
   Run it again when a floor-*.webp changes:
   PLAYWRIGHT_PATH=/path/to/playwright-core CH=/usr/bin/google-chrome node tools/wall-masks.cjs
   In the shadow next to a thing the tiles get thinner, so the shadow in the picture shows through.
   The mask also holds the fade: nothing on the plain upper wall, full tiles from the middle of the picture down. */
const { chromium } = require(process.env.PLAYWRIGHT_PATH || process.env.PW);
const fs = require("node:fs"), path = require("node:path");
const dir = path.join(__dirname, "../assets/scenes");
// Where wall shows through a railing: [left, right, top, bottom] in the 1300 x 867 picture.
const RAILS = { sounds: [0, 420, 380, 700], practice: [1060, 1300, 380, 705] };

function cut([src, rail]) {
  const W = 1300, H = 867, image = new Image();
  image.src = src;
  return image.decode().then(() => {
    const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H }), g = canvas.getContext("2d");
    g.drawImage(image, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data, wall = [0, 0, 0];
    let n = 0;
    for (let y = 100; y < 200; y += 5) for (let x = 0; x < W; x += 7, n++) for (let k = 0; k < 3; k++) wall[k] += d[(y * W + x) * 4 + k];
    const ref = wall.map(v => v / n), sum = ref[0] + ref[1] + ref[2];
    // Wall is the wall's colour, or that colour in a soft shadow.
    const isWall = q => { const c = [d[q * 4], d[q * 4 + 1], d[q * 4 + 2]], light = (c[0] + c[1] + c[2]) / sum; return light > .55 && light < 1.08 && c.every((v, k) => Math.abs(v - ref[k] * light) < 16); };
    const seen = new Uint8Array(W * H), mask = g.createImageData(W, H);
    const fade = y => { const t = Math.min(1, Math.max(0, (y / H - .2) / .34)); return t * t * (3 - 2 * t); };
    for (let start = 0; start < W * H; start++) {
      if (seen[start] || !isWall(start)) continue;
      const part = [start]; let [x0, x1, y0, y1] = [W, 0, H, 0];
      seen[start] = 1;
      for (let i = 0; i < part.length; i++) {
        const q = part[i], x = q % W, y = q / W | 0;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        for (const next of [x ? q - 1 : -1, x < W - 1 ? q + 1 : -1, q - W, q + W]) if (next >= 0 && next < W * H && !seen[next] && isWall(next)) { seen[next] = 1; part.push(next); }
      }
      const inRail = rail && part.length > 150 && x0 >= rail[0] && x1 < rail[1] && y0 > rail[2] && y1 < rail[3];
      if (part.length > 50000 || inRail) for (const q of part) mask.data[q * 4 + 3] = 255 * fade(q / W | 0) * Math.min(1, Math.max(0, ((d[q * 4] + d[q * 4 + 1] + d[q * 4 + 2]) / sum - .5) / .44));
    }
    const sharp = Object.assign(document.createElement("canvas"), { width: W, height: H });
    sharp.getContext("2d").putImageData(mask, 0, 0);
    g.clearRect(0, 0, W, H); g.filter = "blur(.8px)"; g.drawImage(sharp, 0, 0);
    return canvas.toDataURL("image/webp", .8).split(",")[1];
  });
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CH });
  try {
    const page = await browser.newPage();
    for (const name of ["sounds", "lessons", "practice"]) {
      const src = "data:image/webp;base64," + fs.readFileSync(path.join(dir, `floor-${name}.webp`)).toString("base64");
      fs.writeFileSync(path.join(dir, `floor-${name}-wall.webp`), Buffer.from(await page.evaluate(cut, [src, RAILS[name]]), "base64"));
    }
  } finally { await browser.close(); }
})();
