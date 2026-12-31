"""Puts a redrawn first door into every picture of the U-Bahn: python wave.py <door.png> <door-2.png>   (needs numpy and Pillow)

Each file is the section 1370,0 (1536 x 1024) of train-u-big.webp or train-u-big-2.webp on plain grey, redrawn with prompts/wave.txt.
Only what is inside the black door frame is taken. The same man then goes into train-u-big-phone.webp and train-u.webp."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

SCENES = Path(__file__).resolve().parents[2] / "assets" / "scenes"
BOX = (1862, 277, 2361, 1060)  # the middle of the black frame; the bottom runs out of the picture

mask = Image.new("L", (7768, 1024))
ImageDraw.Draw(mask).rounded_rectangle(BOX, 48, fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(3))


def put(name, door, size, width):
    """size: this picture's scale of the big strip as (width, height); width: how much of it the file holds."""
    old = Image.open(SCENES / name).convert("RGBA")
    whole = Image.new("RGB", mask.size)
    whole.paste(Image.open(door).convert("RGB"), (1370, 0))
    new = whole.resize(size, Image.LANCZOS).crop((0, 0, width, size[1]))
    soft = mask.resize(size, Image.LANCZOS).crop((0, 0, width, size[1]))
    done = Image.composite(new, old.convert("RGB"), soft).convert("RGBA")
    done.putalpha(old.getchannel("A"))
    done.save(SCENES / name, quality=82, alpha_quality=60, method=6)


first, second = sys.argv[1:]
put("train-u-big.webp", first, (7768, 1024), 7768)
put("train-u-big-2.webp", second, (7768, 1024), 7768)
put("train-u-big-phone.webp", first, (5280, 696), 1920)
put("train-u.webp", first, (3520, 464), 4800)
