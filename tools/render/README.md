# Stations, trains and mosaics

The pictures in `assets/scenes/` start as renders of 3D models. The models are Python scripts for Blender; there are no `.blend` files. For trains and stations an image model then adds the glazed ceramic surface (see below).

| File | What it makes |
|---|---|
| `kit.py` | Shared parts: materials, tiles, boxes, lights, the camera |
| `station.py` | A word on the wall for reading German (`lesen`; `hallo` was on the welcome page until 29 December 2026), and three stations: `hall` (U1 to U4), `modern` (U5 to U9), `sbahn` (S1 to S3). Each in a wide view and a tall one for phones, with white and with black tiles |
| `people.py` | The passengers and the dog |
| `train.py` | The train as a transparent strip with open doorways (`strip`), and one pair of door leaves (`doors`), U-Bahn or S-Bahn. Prints the door and display positions for `DOORS` and `SIGNS` in `assets/ui.js` |
| `mosaics.js`, `stones.js`, `export.cjs` | The drawings, and the code that turns them into stones |
| `mosaic.py` | Lays the stones and renders each mosaic |
| `all.sh` | Renders everything; saves the mosaics as WebP |
| `mosaic_sheet.py`, `mosaic_cut.py` | Put four mosaics on one sheet for the image model, and cut the answer apart |
| `prompts/` | What the image model was asked for |
| `welcome.py` | The station on the welcome page: the generated hall in cream tiles, softly out of focus, with the middle pillar cut out so that one wide bay frames the headline |
| `ai_train_big.py`, `strip_big.py` | The front of the train for the welcome page, one and a half times as sharp |
| `ai_warp.py`, `ai_train.py`, `ai_station.py` | Put the edited pictures back on the exact geometry |

## Render

You need Blender 4.5, ffmpeg, Node with `playwright-core`, and a Chromium. On a GTX 1060 everything takes about 50 minutes.

```
BLENDER=/path/to/blender CH=/path/to/chromium ./all.sh /some/work/folder
```

For a quick look, render one picture small: `blender -b --python station.py -- hall wide white /tmp/out 40 40` (percent of full size, then samples).

The two word pictures need the fonts as TTF: `FONT_WIDE=FiraSans-Bold.ttf FONT_TALL=FiraSansCondensed-Bold.ttf blender -b --python station.py -- hallo wide "#30609f" /tmp/out 100 128`, and the same for `tall` and `lesen`. They go straight to WebP (quality 80) without the image model. The positions of the letters are in `assets/welcome.js`.

## The ceramic surface

1. Cut the train strip (on plain grey) into four pieces of 1392 × 464 px, starting at 0, 1136, 2272 and 3408. Give each to ChatGPT's image tool with the prompt from `prompts/`. Make one piece first and attach it as the second image for all the others, so they match. Save them as `c-uaa.png` to `c-uad.png` (`c-saa.png` … for the S-Bahn), next to the cut pieces without `c-`. Doors: `c-udoors.png`, `c-sdoors.png`.
2. `python ai_train.py <render folder>` moves every part back to its place in the render, matches the paint and joins the pieces. The doors in the page only fit because of this step.
3. Stations: edit only the white-tile render and save it as `c-st-<kind>-<form>.png`. `python ai_station.py <render folder> hall-wide …` splits it into the two pictures the site mixes: the wall in white, and only its shine.
4. Save as WebP: strips quality 82 with alpha 60, doors 86/80, stations 78.

The image model never returns the same picture twice. Always look at the joins and at the first and last door. Passengers stay stylised; never ask for realistic people.

## The welcome page

A tilt-shift picture that makes the station look like a toy set: a level band around the platform is sharp, and the blur grows above and below it.

- Train: `ai_train_big.py` in the folder with the edited pieces writes `hi.png`; `strip_big.py` cuts `train-u-big.webp` and `train-u-big-phone.webp` from it (quality 82). `crew.py` makes `train-u-big-2.webp`, the same train with other passengers (`prompts/crew.txt`): run it again after a change to the first one. `wave.py` then puts the waving man (`prompts/wave.txt`) into the first door of all four pictures of the U-Bahn; run it last. The doors where the ride stops are in `DOORS` in `assets/welcome.js`, in CSS pixels of the train at scale 1.
- Station: `python welcome.py hall-wide-white.png hall-wide-black.png "#fffdf8" 2400 out.png bay` with what `ai_station.py` wrote, and the same for `tall` with 640 and without `bay`. Quality 86. The blur is in the file, so the browser has nothing to compute.
- Street: `street-wide.webp` and `street-tall.webp` are not Blender renders. ChatGPT's image tool made them from `prompts/street-wide.txt` (3:2) and `prompts/street-tall.txt` (2:3), with the train and the hall as style references. Then Real-ESRGAN (`realesr-animevideov3`, twice the size) and `node street_cut.cjs in.png out.png 2880` (1240 for `tall`), which makes the sky transparent. Quality 80 and 78. The three floors (`floor-*.webp`, prompts of the same name) were made the same way with the street and the train as references, 2600 and 1500 px wide, not cut out: `--wall-c` continues the wall above them. A new picture has the kerb and the roofs at other heights: update `--under` and `--roof` in `assets/pages.css`.
- `--s` in `assets/pages.css` is the scale of the station, `--t` of the train. If the headline touches the lamps, `--t` is too large for `--s`.

### The look of real pottery

On 31 December 2026 every picture of the welcome page was redone to look like a photograph of real, hand-made ceramic dolls and sets: the street, the three floors, both big trains, the bubbles, the sign, the buttons and the doors (`train-u-doors-big.webp`). The trains and stations in the lessons followed the same day.

- Prompt: `prompts/real-ceramic.txt`. The second attached picture is always a finished one (the café), so light and colours match. ChatGPT's image tool gives 1536 x 1024, so big pictures were made in overlapping sections; each later section already holds the finished edge of its neighbour. Then the tone was evened out on both sides of every join.
- Lessons: `real/stations.py` holds the prompts, the sections, the joins and the split into the white-tile and black-tile picture (it replaces `ai_station.py` and needs no OpenCV). `real/trains.py` makes both small trains from the big U-Bahn; the S-Bahn is the same picture with new colours, so a new passenger appears on both. They need a work folder with the older pictures in `oldl/` (take them from git, commit `f347442`) and the ChatGPT pictures in `s/<name>/out.png`. Both are a record of how it was done more than ready-made commands.
- `lesen-wide.webp` and `lesen-tall.webp` (the blue wall with ÄÖÜß) are in the same look and stand at the top of “Read German aloud”.
- Station signs: `real/sign.py` cuts `plate.webp` (cream plate) and `glaze.webp` (only light and shade, laid over the line colour in CSS) from two blank plates by the image tool.
- Street: `real/street.py` puts the two greeting people into it, joins the evening pictures (`street-*-evening.webp`, prompt `prompts/evening.txt`) and cuts out clouds and moon. The evening one shows in dark mode, the day one in light mode; the sun or moon button in the top bar switches. The words on the signs are text in `welcome.html`.
- Platform: `real/platform.py` makes `platform.webp` from the image tool’s answer to `prompts/platform.txt` (first picture: a flat sketch of the bands, second: the kerb and beam of `floor-lessons.webp`). It repeats sideways and lies under the train on the platform, on the ride and at the last stop. The floor has no mirror image of the train: it looked like ice, and showed open doors while they were closed.
- `floor_patch.py` still works for a small repair. `crew.py` and `wave.py` belong to the older look: running them again would bring old parts back.
- Faces: not everybody smiles. People smile when they have a reason (they greet, talk, laugh); the others read, doze, listen to music, look at a phone or wait. No eyebrows, and no ruler-straight mouths: at small size they look angry or sad.
- Clothes need a colour well away from the wall behind them. Cream or yellow clothes in the yellow ticket hall got lost, and `wall-masks.cjs` took them for wall and drew tile lines across them.
- `wall-masks.cjs` makes the tiles thinner in a shadow, so the real shadows beside the kiosks stay visible.

## The hand-laid mosaics

`mosaic.py` lays every stone on a square grid. Nano Banana (Google's image model) then redraws the picture with tiles that follow the shapes. `all.sh` overwrites `assets/scenes/mosaic/` with the square versions, so repeat this step after it.

1. Put the renders in `in/` and join four: `python mosaic_sheet.py sheets/A.in.png 2 5 38 4`. Write the four names under `A` in `plan.json`. With more than four on a sheet the tiles get soft.
2. Give the sheet to Nano Banana with `prompts/mosaic.txt`. The second image is a finished mosaic, the phone (`31.webp`). Save the answer as `sheets/A.jpg`.
3. Compare every picture with its render: faces, letters, numbers and clock hands can change. Describe what went wrong in one extra line and ask again.
4. `python mosaic_cut.py A` writes `cut/<name>.png` at 920 × 673 px. Save as WebP, quality 80.

## Add a mosaic

Add a drawing to `mosaics.js` under the lesson number or story id. Then export the stones and render only that one:

```
node export.cjs mosaics.js stones.json
blender -b --python mosaic.py -- stones.json out 100 64 49
```

Then turn `out/49.png` into the hand-laid version as described above.

A lesson without a picture shows a plain wall.

## How the site uses the pictures

- `UI.wall()` mixes the white-tile and the black-tile picture to get any tile colour. The lamp reflections stay right, and one pair of pictures serves every colour.
- The camera looks straight at the wall, so the train can slide past it. 80 CSS pixels are one metre on the side of the train.
- If you move the camera, the platform edge or the wall height, update `VIEW`, `EDGE` and `TRAIN_TOP` in `assets/ui.js` and the `70px` in `.train-run`.
