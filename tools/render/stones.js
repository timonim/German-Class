/* Turns the drawings in mosaics.js into stones for mosaic.py. Runs in a browser: see export.cjs. */
window.stonesOf = (() => {
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), rgb = c => c.join(",");
  /* Draws a picture from mosaics.js onto a hidden canvas and reads it back as stones.
     A stone is one colour, or two when an edge runs diagonally through it: then it is cut, as a mosaic layer would. */
  const D2R = Math.PI / 180, PALETTE = window.MOSAIC_COLOURS || {};
  function paint(g, art) {
    const [ground, ...shapes] = art.split(";");
    g.fillStyle = PALETTE[ground]; g.fillRect(-40, -10, 112, 60);
    const shape = (colour, kind, nums) => {
      const v = nums.join(" ").split(/[ ,]+/).map(Number), c = PALETTE[colour[0]];
      g.beginPath(); g.fillStyle = g.strokeStyle = c; g.lineJoin = "round"; g.lineCap = "butt";
      if (kind === "r") g.rect(...v);
      if (kind === "c") g.arc(v[0], v[1], v[2], 0, 7);
      if (kind === "e") g.ellipse(v[0], v[1], v[2], v[3], 0, 0, 7);
      if (kind === "o") { g.moveTo(v[0], v[1]); g.arc(v[0], v[1], v[2], v[3] * D2R, v[4] * D2R); }
      if (kind === "p") for (let i = 0; i < v.length; i += 2) g.lineTo(v[i], v[i + 1]);
      if (kind === "l") { g.lineWidth = v[0]; for (let i = 1; i < v.length; i += 2) g.lineTo(v[i], v[i + 1]); g.stroke(); return; }
      if (kind === "n") { g.lineWidth = v[0]; g.arc(v[1], v[2], v[3], v[4] * D2R, v[5] * D2R); g.stroke(); return; }
      if (kind === "m") {
        const [x, y, k] = v, [skin, hair, coat] = colour;
        shape(coat, "e", [`${x},${y + 11.5 * k},${6.6 * k},${6.6 * k}`]); shape(coat, "r", [`${x - 6.6 * k},${y + 11.5 * k},${13.2 * k},12`]);
        shape(skin, "r", [`${x - 1.4 * k},${y + 2 * k},${2.8 * k},${4 * k}`]);
        shape(hair, "c", [`${x},${y - .8 * k},${4.6 * k}`]); shape(skin, "e", [`${x},${y + .7 * k},${3.6 * k},${3.9 * k}`]);
        shape(hair, "o", [`${x},${y - 1.2 * k},${3.9 * k},180,360`]);
        const eye = Math.round(y + .4 * k); // whole numbers, so that each eye is exactly one stone
        [x - 2 * k, x + 2 * k - 1].forEach(ex => shape("K", "r", [`${Math.round(ex)},${eye},1,1`]));
        return;
      }
      g.fill();
    };
    shapes.forEach(x => { const [colour, kind, ...nums] = x.split(" "); shape(colour, kind, nums); });
  }
  const T4 = [[[.5, .1], [.3, .2], [.7, .2], [.5, .3]], [[.9, .5], [.8, .3], [.8, .7], [.7, .5]], [[.5, .9], [.3, .8], [.7, .8], [.5, .7]], [[.1, .5], [.2, .3], [.2, .7], [.3, .5]]];
  function stones(art, cols, rows) {
    const z = 10, cv = document.createElement("canvas"); cv.width = cols * z; cv.height = rows * z;
    const g = cv.getContext("2d", { willReadFrequently: true }), u = rows / 32 * z;
    g.setTransform(u, 0, 0, u, cols * z / 2 - 16 * u, 0); paint(g, art);
    const px = g.getImageData(0, 0, cv.width, cv.height).data, keys = Object.values(PALETTE).map(hex), known = new Map(keys.map((c, i) => [c[0] << 16 | c[1] << 8 | c[2], i]));
    const at = (x, y) => { const p = (Math.floor(y * z) * cv.width + Math.floor(x * z)) * 4; return known.get(px[p] << 16 | px[p + 1] << 8 | px[p + 2]); };
    const most = list => { const n = {}; let best = -1, top = 0; list.forEach(k => { if (k !== undefined && (n[k] = (n[k] || 0) + 1) > top) { top = n[k]; best = k; } }); return best; };
    const ground = keys.findIndex(c => rgb(c) === rgb(hex(PALETTE[art[0]]))), out = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const tri = T4.map(points => points.map(([i, j]) => at(x + i, y + j))), all = most(tri.flat()), [t, r, b, l] = tri.map(most);
      out.push(t === r && b === l && t !== b && t >= 0 && b >= 0 ? { a: t, b, all, cut: 1 } : t === l && b === r && t !== b && t >= 0 && b >= 0 ? { a: t, b, all, cut: 2 } : { a: Math.max(all, 0) });
    }
    // A cut half must continue into a whole stone of its colour; loose slivers would only read as noise.
    const joins = (i, k, ...near) => near.some(n => out[i + n] && out[i + n].a === k && !out[i + n].cut);
    const loose = out.filter((s, i) => s.cut && !(s.cut === 1 ? joins(i, s.a, -cols, 1) && joins(i, s.b, cols, -1) : joins(i, s.a, -cols, -1) && joins(i, s.b, cols, 1)));
    loose.forEach(s => { s.cut = 0; s.a = s.all; });
    // One row of lighter stones follows the outline of the figure.
    const plain = (x, y) => x < 0 || y < 0 || x >= cols || y >= rows || (out[y * cols + x].a === ground && !out[y * cols + x].cut);
    out.forEach((s, i) => { const x = i % cols, y = Math.floor(i / cols); s.halo = plain(x, y) && !(plain(x - 1, y) && plain(x + 1, y) && plain(x, y - 1) && plain(x, y + 1)); });
    return { out, keys };
  }
  return stones;
})();
