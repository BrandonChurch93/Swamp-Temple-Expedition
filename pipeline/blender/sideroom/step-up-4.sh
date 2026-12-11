#!/bin/bash
# A new take of the side passage's step up 4 (the deputy's notes n4118 and n4130 of Dec 11, 2026). The side room's own script is
# walk's and stands on agent/walk-rooms-bake; this runs it, unchanged, at a named commit, with main's config and
# layout beside it and the shapes of step-up-4-shapes.py.
# Blender headless, by script: no render, no picture written, drawn or opened.
#
#   pipeline/blender/sideroom/step-up-4.sh <the repository> <a folder to work in> <the folder to write> [blender]
#
# Written: <out>/side-passage-step-up-4.glb, <out>/rough/side-passage-step-up-4.glb and the script's tables (a table
# lists that one solid and the room's things; of it only the step's row is taken to main).
set -eu
REPO=${1:?the repository}; WORK=${2:?a folder to work in}; OUT=${3:?the folder to write}; BL=${4:-blender}
HERE=$(cd "$(dirname "$0")" && pwd)
WALK=bed5407a89d37f2ca6f8b555931ab324b2c52251   # agent/walk-rooms-bake: the side room's script and shapes (take 63)
MAIN=ad22a5e4efe84fdc594cdce0f0360d6d970a34e8   # main: the config, the look, the layout and the inventory
mkdir -p "$WORK"
git -C "$REPO" archive $WALK pipeline/blender/roots pipeline/blender/sideroom pipeline/blender/flooded | tar -x -C "$WORK"
git -C "$REPO" archive $MAIN config/showcase.json config/look.json world/layout.json world/inventory.json | tar -x -C "$WORK"
python3 "$HERE/step-up-4-shapes.py" "$WORK/pipeline/blender/sideroom/shapes.json" "$WORK/step-up-4-shapes.json"
cd "$WORK" && "$BL" -b --python pipeline/blender/sideroom/build.py -- --out "$OUT" --shapes "$WORK/step-up-4-shapes.json"
