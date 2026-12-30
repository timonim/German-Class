// Cuts the sky out of the street picture, so the headline can stand behind the roofs.
// node street_cut.cjs in.png out.png <width>   (needs playwright-core and Chromium; PLAYWRIGHT_PATH may point to it)
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright-core");
const { readFileSync, writeFileSync } = require("fs");
const [from, to, width] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage();
  const png = await page.evaluate(async ([src, width]) => {
    const img = new Image(); img.src = src; await img.decode();
    const c = document.createElement("canvas"), w = c.width = img.width, h = c.height = img.height, g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const data = g.getImageData(0, 0, w, h), p = data.data, sky = [p[4 * (w >> 1) + 80 * w], p[4 * (w >> 1) + 80 * w + 1], p[4 * (w >> 1) + 80 * w + 2]];
    const off = i => Math.hypot(p[4 * i] - sky[0], p[4 * i + 1] - sky[1], p[4 * i + 2] - sky[2]);
    // Flood from the top edge: window panes of the same colour stay.
    const seen = new Uint8Array(w * h), todo = [];
    for (let x = 0; x < w; x++) { todo.push(x); seen[x] = 1; }
    while (todo.length) {
      const i = todo.pop(), x = i % w, d = off(i);
      p[4 * i + 3] = d < 16 ? 0 : Math.min(255, (d - 16) * 6);
      if (d > 34) continue;
      for (const n of [x && i - 1, x < w - 1 && i + 1, i >= w && i - w, i < w * (h - 1) && i + w]) if (n && !seen[n]) { seen[n] = 1; todo.push(n); }
    }
    g.putImageData(data, 0, 0);
    const o = document.createElement("canvas"); o.width = width; o.height = Math.round(h * width / w);
    const q = o.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(c, 0, 0, o.width, o.height);
    return o.toDataURL("image/png").split(",")[1];
  }, ["data:image/png;base64," + readFileSync(from).toString("base64"), +width]);
  writeFileSync(to, Buffer.from(png, "base64"));
  await browser.close();
})();
