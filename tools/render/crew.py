"""A second set of passengers for the big U-Bahn: python crew.py <folder>   (needs numpy and Pillow)

The folder holds a.png to d.png, four sections of train-u-big.webp redrawn by ChatGPT's image tool with prompts/crew.txt.
Only what is inside the black window and door frames is taken from them. The paint, the frames, the doors and the outline stay
those of the first train, so everything the page lays over the picture still fits. Writes assets/scenes/train-u-big-2.webp."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SCENES = Path(__file__).resolve().parents[2] / "assets" / "scenes"
# section: left edge and width in the strip, then the outer edges of each black frame there (left, top, right, bottom)
SECTIONS = {
    "a": (1370, 1536, [(1442, 324, 1786, 758), (1847, 262, 2374, 1060)]),
    "b": (2370, 1536, [(2442, 328, 3226, 760), (3296, 262, 3818, 1060)]),
    "c": (3860, 1770, [(3881, 328, 4669, 758), (4738, 264, 5257, 1060), (5318, 328, 5630, 758)]),
    "d": (5480, 1590, [(6052, 324, 6428, 759), (6493, 259, 7019, 1060)]),
}
FRAME, REACH = 17, 14  # half the frame, and how far a section may have moved, in pixels


def main(folder):
    strip = Image.open(SCENES / "train-u-big.webp").convert("RGBA")
    base = np.asarray(strip.convert("RGB")).astype(np.float32)
    out, height = base.copy(), base.shape[0]
    for name, (x0, width, frames) in SECTIONS.items():
        picture = Image.open(Path(folder) / f"{name}.png").convert("RGB")
        picture = picture.resize((width, round(picture.height * width / picture.width)), Image.LANCZOS)
        new = np.asarray(picture).astype(np.float32)
        for left, top, right, bottom in frames:
            def shape(inset):
                m = Image.new("L", (right - left, height - top))
                ImageDraw.Draw(m).rounded_rectangle((inset, inset, right - left - inset, bottom - top - inset), 62 - inset, fill=255)
                return m
            ring = (np.asarray(shape(0)) > 0) & (np.asarray(shape(30)) == 0)
            old = base[top:, left:right]
            best = None
            for dy in range(-REACH, REACH + 1):
                for dx in range(-REACH, REACH + 1):
                    ys = np.clip(np.arange(top, height) + dy, 0, new.shape[0] - 1)
                    xs = np.clip(np.arange(left, right) - x0 + dx, 0, width - 1)
                    miss = np.abs(new[ys[::3, None], xs[None, ::3]] - old[::3, ::3])[ring[::3, ::3]].mean()
                    if best is None or miss < best[0]:
                        best = (miss, dx, dy, ys, xs)
            miss, dx, dy, ys, xs = best
            print(name, (left, top), "moved", dx, dy, "difference", round(float(miss), 1))
            soft = np.asarray(shape(FRAME).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)[..., None] / 255
            out[top:, left:right] = old * (1 - soft) + new[ys[:, None], xs[None, :]] * soft
    done = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).convert("RGBA")
    done.putalpha(strip.getchannel("A"))
    done.save(SCENES / "train-u-big-2.webp", quality=80, alpha_quality=60, method=6)


main(sys.argv[1])
