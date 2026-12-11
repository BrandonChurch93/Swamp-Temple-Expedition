#!/bin/bash
# A new take of the gate's round stone door (the deputy's notes n4118 and n4126 of Dec 11, 2026). Runs the gate's
# stone script of this branch (pipeline/blender/gate/stone.py, which is the hall's pipeline/blender/roots/build.py)
# at a named commit, with main's config and layout beside it and the shapes of round-door-shapes.py: the door alone.
# Blender headless, by script: no render, no picture written, drawn or opened.
#
#   pipeline/blender/gate/round-door.sh <the repository> <a folder to work in> <the folder to write> [blender]
#
# Written: <out>/round-stone-door.glb, <out>/rough/round-stone-door.glb and the script's tables (of them only the
# door's row is taken to main).
set -eu
REPO=${1:?the repository}; WORK=${2:?a folder to work in}; OUT=${3:?the folder to write}; BL=${4:-blender}
HERE=$(cd "$(dirname "$0")" && pwd)
BAKE=7dda55c2d6d695f2921540906d74cd5665386f16   # agent/scenes-far-bake: the hall's script and the gate's stone shapes (the door: take 60)
MAIN=ad22a5e4efe84fdc594cdce0f0360d6d970a34e8   # main: the config, the look, the layout and the inventory
mkdir -p "$WORK"
git -C "$REPO" archive $BAKE pipeline/blender/roots pipeline/blender/gate | tar -x -C "$WORK"
git -C "$REPO" archive $MAIN config/showcase.json config/look.json world/layout.json world/inventory.json | tar -x -C "$WORK"
python3 "$HERE/round-door-shapes.py" "$WORK/pipeline/blender/gate/stone-shapes.json" "$WORK/round-door-shapes.json"
cd "$WORK" && "$BL" -b --python pipeline/blender/gate/stone.py -- --out "$OUT" --shapes "$WORK/round-door-shapes.json"
