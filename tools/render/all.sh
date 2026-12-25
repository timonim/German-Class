#!/usr/bin/env bash
# Renders everything and writes the finished files to assets/scenes/. See README.md.
#   BLENDER=/path/to/blender CH=/path/to/chromium ./all.sh [work folder]
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); work=${1:-$here/work}; out=$here/../../assets/scenes; mkdir -p "$work" "$out/mosaic"
run() { "$BLENDER" -b --python-exit-code 1 --python "$here/$1" -- "${@:2}" > "$work/log.txt" 2>&1 || { tail -20 "$work/log.txt"; exit 1; }; grep '^DATA' "$work/log.txt" || true; }
webp() { ffmpeg -nostdin -loglevel error -y -i "$1" -c:v libwebp -quality "$3" -compression_level 6 "$2"; }
for d in closed open; do for k in u s; do run train.py $k $d "$work" 100 200; webp "$work/train-$k-$d.png" "$out/train-$k-$d.webp" 88; done; done
for k in hall modern sbahn; do for f in wide tall; do for t in white black; do run station.py $k $f $t "$work" 100 200; webp "$work/$k-$f-$t.png" "$out/$k-$f-$t.webp" 80; done; done; done
node "$here/export.cjs" "$here/mosaics.js" "$work/stones.json"; run mosaic.py "$work/stones.json" "$work/mosaic" 100 64
for m in "$work"/mosaic/*.png; do webp "$m" "$out/mosaic/$(basename "$m" .png).webp" 80; done
echo done
