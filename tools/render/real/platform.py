"""Makes platform.webp, the paved platform of the welcome page, from the image tool's answer to prompts/platform.txt.
   python platform.py out.png platform.webp
Six columns of slabs become twelve in another order, so the repeat does not show; the ends join. The paving is
flattened, because it lies on the ground while the edge and the beam below it face the camera."""
import sys
import numpy as np
from PIL import Image

src = Image.open(sys.argv[1]).convert("RGB")
C = 256
# top, bottom, height in the result, order of the columns (None: runs on without joints)
ROWS = [(200, 296, 62, [0, 1, 2, 3, 4, 5, 2, 0, 5, 1, 3, 4]),
        (296, 392, 66, [0, 1, 2, 3, 4, 5, 3, 1, 4, 0, 5, 2]),
        (392, 528, 104, [0, 1, 2, 3, 4, 5, 1, 4, 2, 5, 0, 3]),
        (528, 784, 236, None)]
out = Image.new("RGB", (12 * C, sum(r[2] for r in ROWS)))
y = 0
for top, bottom, height, order in ROWS:
    band = src.crop((0, top, 6 * C, bottom))
    if order:
        band = band.point(lambda v: min(255, round(v * 1.13)))  # the light comes from above
        row = Image.new("RGB", (12 * C, bottom - top))
        for i, k in enumerate(order):
            row.paste(band.crop((k * C, 0, (k + 1) * C, bottom - top)), (i * C, 0))
    else:
        # spread the small difference between the two ends over the whole width
        a = np.asarray(band, float)
        gap = a[:, -24:].mean(1) - a[:, :24].mean(1)
        a -= gap[:, None] * (np.linspace(-.5, .5, a.shape[1])[None, :, None])
        row = Image.fromarray(np.hstack([a, a]).clip(0, 255).astype("uint8"))
    out.paste(row.resize((12 * C, height), Image.LANCZOS), (0, y))
    y += height
out.save(sys.argv[2], quality=84, method=6)
print(out.size)
