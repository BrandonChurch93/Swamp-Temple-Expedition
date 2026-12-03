#!/bin/sh
# Working renders of the walker's hand: every view of every pose, then the views of a pose side by side (no mark drawn).
#   sh pipeline/blender/hands/render.sh <blender> <folder> [more flags for build.py]
set -e
BLENDER="$1"; OUT="$2"; shift 2
mkdir -p "$OUT"
"$BLENDER" -b --python "$(dirname "$0")/build.py" -- --render "$OUT" --out "$OUT/model" "$@" 2>&1 | grep -E "^(HAND|POSES|Error|Traceback|  File|[A-Za-z]*Error)" || true
for pose in open closed; do
  [ -f "$OUT/right-$pose-back.png" ] || continue
  ffmpeg -loglevel error -y -i "$OUT/right-$pose-back.png" -i "$OUT/right-$pose-palm.png" -i "$OUT/right-$pose-thumb.png" -filter_complex hstack=inputs=3 "$OUT/beside-$pose.png"
done
