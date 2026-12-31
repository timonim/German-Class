/* Turns the ceramic props of the welcome page into web pictures: PLAYWRIGHT_PATH=… CH=… node props.cjs <folder>
   The folder holds what ChatGPT's image tool made from prompts/props.txt: bubble.png, sign.png, buttons.png (on magenta) and tiles.png.
   Out come the four bubbles (white and green glaze), sign.webp, button.webp, button-blue.webp, tiles.webp and letters.webp (five single tiles in a row).
   Every bubble is drawn whole, for the proportions of its own text (`em`, the size of the button in the page): put together in CSS from nine
   parts, it shows thin lines between them on screens with a scale like 125 %. After a change to a text, measure the button and run this again.
   tiles.webp is neutral: its middle grey stands for the colour of the wall, which pages.css puts under it with hard-light. */
const { chromium } = require(process.env.PLAYWRIGHT_PATH || process.env.PW);
const fs = require("node:fs"), path = require("node:path");
const from = process.argv[2], to = path.join(__dirname, "../../assets/scenes");

async function make({ src, part = [0, 1], width, look, quality, em, cells }) {
  const image = new Image(); image.src = src; await image.decode();
  const W = image.width * (part[1] - part[0]) | 0, H = image.height;
  const canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  let c = canvas(W, H), g = c.getContext("2d");
  g.drawImage(image, -image.width * part[0], 0);
  const data = g.getImageData(0, 0, W, H), d = data.data;
  let [x0, x1, y0, y1] = [0, W - 1, 0, H - 1];
  if (look === "tiles") {
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += d[i + 1];
    const mean = sum / (d.length / 4);
    // Keep the drawing of the glaze, calm the bright patches.
    for (let i = 0; i < d.length; i += 4) { const v = d[i + 1] - mean; d[i] = d[i + 1] = d[i + 2] = 128 + Math.max(-34, v * (v > 0 ? 1.7 : 1.15)); }
    [x0, x1, y0, y1] = [2, W - 3, 2, H - 3]; // half a joint on every side, so the picture repeats
  } else {
    [x0, x1, y0, y1] = [W, 0, H, 0];
    const back = [d[0], d[1], d[2]], full = Math.min(back[0], back[2]) - back[1];
    for (let i = 0; i < d.length; i += 4) {
      let a = 1 - Math.max(0, Math.min(d[i], d[i + 2]) - d[i + 1]) / full;
      a = a < .06 ? 0 : a > .94 ? 1 : a;
      if (a) for (let k = 0; k < 3; k++) d[i + k] = (d[i + k] - (1 - a) * back[k]) / a;
      if (a && look) {
        const v = (d[i] * .5 + d[i + 1] * .4 + d[i + 2] * .1) / 236, shine = Math.max(0, v - 1.0) / .08;
        const base = look === "you" ? [28, 92, 62] : [253, 250, 243];
        for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, base[k] * v ** (look === "you" ? 1.5 : .8) + (look === "you" ? 120 : 6) * Math.min(1, shine));
      }
      d[i + 3] = 255 * a;
      if (a > .5) { const x = (i / 4) % W, y = i / 4 / W | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    }
  }
  g.putImageData(data, 0, 0);
  if (cells) {
    const size = 200, row = canvas(size * cells.length, size), r = row.getContext("2d"), cell = W / 8;
    r.imageSmoothingQuality = "high";
    cells.forEach(([x, y], i) => r.drawImage(c, (x + .07) * cell, (y + .07) * cell, cell * .86, cell * .86, i * size, 0, size, size));
    return [row.width, row.height, row.toDataURL("image/webp", quality).split(",")[1]];
  }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, out = canvas(width, Math.round(width * h / w)), o = out.getContext("2d");
  o.imageSmoothingQuality = "high"; o.drawImage(c, x0, y0, w, h, 0, 0, out.width, out.height);
  if (em) {
    // Corners and tail keep their shape, the plain parts between them give way.
    const u = 76, whole = canvas(Math.round(em[0] * u), Math.round(em[1] * u)), q = whole.getContext("2d"), a = [0, 335, 870, out.width], b = [0, 120, out.height - 214, out.height];
    const x = [0, 335, whole.width - 130, whole.width], y = [0, 120, whole.height - 214, whole.height];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) q.drawImage(out, a[i], b[j], a[i + 1] - a[i], b[j + 1] - b[j], x[i], y[j], x[i + 1] - x[i], y[j + 1] - y[j]);
    return [whole.width, whole.height, whole.toDataURL("image/webp", quality).split(",")[1]];
  }
  return [out.width, out.height, out.toDataURL("image/webp", quality).split(",")[1]];
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CH });
  try {
    const page = await browser.newPage();
    for (const [name, file, options] of [
      ["bubble-ticket", "bubble", { width: 1000, look: "white", em: [15.92, 4.97] }], ["bubble-return", "bubble", { width: 1000, look: "you", em: [12.48, 4.97] }],
      ["bubble-order", "bubble", { width: 1000, look: "white", em: [10.9, 4.97] }], ["bubble-tea", "bubble", { width: 1000, look: "you", em: [10, 4.97] }],
      ["sign", "sign", { width: 1300 }], ["button", "buttons", { width: 240, part: [0, .5] }], ["button-blue", "buttons", { width: 240, part: [.5, 1] }],
      ["tiles", "tiles", { width: 1024, look: "tiles", quality: .72 }], ["letters", "tiles", { look: "tiles", cells: [[1, 3], [4, 4], [2, 6], [6, 5], [5, 2]] }]
    ]) {
      const src = "data:image/png;base64," + fs.readFileSync(path.join(from, file + ".png")).toString("base64");
      const [w, h, data] = await page.evaluate(make, { quality: .86, ...options, src });
      fs.writeFileSync(path.join(to, name + ".webp"), Buffer.from(data, "base64"));
      console.log(name, w, h, Math.round(data.length * .75 / 1024) + " KB");
    }
  } finally { await browser.close(); }
})();
