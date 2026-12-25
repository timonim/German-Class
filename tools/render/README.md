# Stations, trains and mosaics

The pictures in `assets/scenes/` are renders of 3D models. The models are Python scripts for Blender; there are no `.blend` files.

| File | What it makes |
|---|---|
| `kit.py` | Shared parts: materials, tiles, boxes, lights, the camera |
| `station.py` | Three stations: `hall` (U1 to U4), `modern` (U5 to U9), `sbahn` (S1 to S3). Each in a wide view and a tall one for phones, with white and with black tiles |
| `train.py` | The train as a transparent strip, U-Bahn or S-Bahn, doors closed or open. Prints the door and display positions for `DOORS` and `SIGNS` in `assets/ui.js` |
| `mosaics.js`, `stones.js`, `export.cjs` | The drawings, and the code that turns them into stones |
| `mosaic.py` | Lays the stones and renders each mosaic |
| `all.sh` | Renders everything and saves it as WebP |

## Render

You need Blender 4.5, ffmpeg, Node with `playwright-core`, and a Chromium. On a GTX 1060 everything takes about 50 minutes.

```
BLENDER=/path/to/blender CH=/path/to/chromium ./all.sh /some/work/folder
```

For a quick look, render one picture small: `blender -b --python station.py -- hall wide white /tmp/out 40 40` (percent of full size, then samples).

## Add a mosaic

Add a drawing to `mosaics.js` under the lesson number or story id. Then export the stones and render only that one:

```
node export.cjs mosaics.js stones.json
blender -b --python mosaic.py -- stones.json out 100 64 49
ffmpeg -i out/49.png -c:v libwebp -quality 80 ../../assets/scenes/mosaic/49.webp
```

A lesson without a picture shows a plain wall.

## How the site uses the pictures

- `UI.wall()` mixes the white-tile and the black-tile picture to get any tile colour. The lamp reflections stay right, and one pair of pictures serves every colour.
- The camera looks straight at the wall, so the train can slide past it. 80 CSS pixels are one metre on the side of the train.
- If you move the camera, the platform edge or the wall height, update `VIEW`, `EDGE` and `TRAIN_TOP` in `assets/ui.js` and the `70px` in `.train-run`.
