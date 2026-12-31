"""Puts a redrawn detail back into a floor picture: python floor_patch.py <floor.png> <redrawn.png> <x,y of the section> <left,top,right,bottom> <soft edge> <out.png>
(needs numpy and Pillow). The section is the 1536 x 1024 piece that went to the image tool with prompts/floor-fixes.txt.
Everything outside the box stays exactly as it was; the piece is first moved and tinted so its rim matches the old picture.
Then save the result as floor-<name>.webp (2600 wide, quality 78) and floor-<name>-small.webp (1500), and run tools/wall-masks.cjs."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

floor, redrawn, corner, box, soft, target = sys.argv[1:]
ox, oy = map(int, corner.split(","))
left, top, right, bottom = map(int, box.split(","))
soft = int(soft)
old = np.asarray(Image.open(floor).convert("RGB")).astype(np.float32)
new = np.asarray(Image.open(redrawn).convert("RGB")).astype(np.float32)
now = old[top:bottom, left:right]
rim = np.ones(now.shape[:2], bool)
rim[3 * soft:-3 * soft, 3 * soft:-3 * soft] = False
best = None
for dy in range(-10, 11):
    for dx in range(-10, 11):
        y, x = top - oy + dy, left - ox + dx
        piece = new[max(0, y):y + bottom - top, max(0, x):x + right - left]
        if piece.shape != now.shape:
            continue
        tint = np.median((now - piece)[rim], 0)
        miss = np.abs(piece + tint - now)[rim].mean()
        if best is None or miss < best[0]:
            best = (miss, dx, dy, tint, piece)
miss, dx, dy, tint, piece = best
print("moved", dx, dy, "tint", tint, "difference at the rim", round(float(miss), 1))
mask = Image.new("L", (right - left, bottom - top))
ImageDraw.Draw(mask).rounded_rectangle((soft, soft, right - left - soft, bottom - top - soft), 2 * soft, fill=255)
mask = np.asarray(mask.filter(ImageFilter.GaussianBlur(soft / 2.2))).astype(np.float32)[..., None] / 255
old[top:bottom, left:right] = now * (1 - mask) + (piece + tint) * mask
Image.fromarray(np.clip(old, 0, 255).astype(np.uint8)).save(target)
