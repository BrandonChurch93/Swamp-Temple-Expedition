#!/bin/bash
# A new take of the side passage's step up 3 with the hewn skin of the steps near the eye (the deputy's notes n4053
# and n4058 of Dec 11, 2026). The side room's own script is walk's and stands on agent/walk-rooms-bake; this runs it,
# unchanged, at a named commit, with main's config and layout beside it and the shapes of step-up-3-shapes.py.
# Blender headless, by script: no render, no picture written, drawn or opened.
#
#   pipeline/blender/sideroom/step-up-3.sh <the repository> <a folder to work in> <the folder to write> [blender]
#
# Written: <out>/side-passage-step-up-3.glb, <out>/rough/side-passage-step-up-3.glb and the script's tables (a table
# lists that one solid and the room's things; of it only the step's row is taken to main).
set -eu
REPO=${1:?the repository}; WORK=${2:?a folder to work in}; OUT=${3:?the folder to write}; BL=${4:-blender}
HERE=$(cd "$(dirname "$0")" && pwd)
WALK=bed5407a89d37f2ca6f8b555931ab324b2c52251   # agent/walk-rooms-bake: the side room's script and shapes (take 63)
MAIN=3be963e789e60591a30eec339371a38d32f0c140   # main: the config, the look, the layout and the inventory
mkdir -p "$WORK"
git -C "$REPO" archive $WALK pipeline/blender/roots pipeline/blender/sideroom pipeline/blender/flooded | tar -x -C "$WORK"
git -C "$REPO" archive $MAIN config/showcase.json config/look.json world/layout.json world/inventory.json | tar -x -C "$WORK"
python3 "$HERE/step-up-3-shapes.py" "$WORK/pipeline/blender/sideroom/shapes.json" "$WORK/step-up-3-shapes.json"
cd "$WORK" && "$BL" -b --python pipeline/blender/sideroom/build.py -- --out "$OUT" --shapes "$WORK/step-up-3-shapes.json"
