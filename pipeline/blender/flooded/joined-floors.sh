#!/bin/bash
# A first take of the flooded room's three joined floors (the deputy's notes n4118 and n4126 of Dec 11, 2026). The
# flooded room's own script is walk's and stands on agent/walk-rooms-bake; this runs it, unchanged, at a named
# commit, with main's config and layout beside it and the shapes of joined-floors-shapes.py: the three floors alone.
# Blender headless, by script: no render, no picture written, drawn or opened.
#
#   pipeline/blender/flooded/joined-floors.sh <the repository> <a folder to work in> <the folder to write> [blender]
#
# Written: <out>/floor-joined-where-the-layout-lists-none-{1,2,3}.glb, the same under <out>/rough/, and the
# script's tables (of them only the three floors' rows are taken to main).
#
# Then floor 3 again, the stone under the far door (the lead's ruling FF-15 of Dec 14, 2026, point 2: its top is left
# out over the door's plan, and it runs under the walls at both sides), by the same script at the same commit, in a
# run of its own with the shapes that joined-floors-door-shapes.py writes from joined-floors-door.json. The first run
# is as it was, so floors 1 and 2 are the bytes they were; the file of floor 3 that the first run writes is the stone
# as it was before this ruling and is taken to main no longer. Written:
# <out>/door/floor-joined-where-the-layout-lists-none-3.glb, the same under <out>/door/rough/, and that run's tables.
set -eu
REPO=${1:?the repository}; WORK=${2:?a folder to work in}; OUT=${3:?the folder to write}; BL=${4:-blender}
HERE=$(cd "$(dirname "$0")" && pwd)
WALK=bed5407a89d37f2ca6f8b555931ab324b2c52251   # agent/walk-rooms-bake: the flooded room's script and shapes (take 56)
MAIN=ad22a5e4efe84fdc594cdce0f0360d6d970a34e8   # main: the config, the look, the layout and the inventory
mkdir -p "$WORK"
git -C "$REPO" archive $WALK pipeline/blender/roots pipeline/blender/sideroom pipeline/blender/flooded | tar -x -C "$WORK"
git -C "$REPO" archive $MAIN config/showcase.json config/look.json world/layout.json world/inventory.json | tar -x -C "$WORK"
python3 "$HERE/joined-floors-shapes.py" "$WORK/pipeline/blender/flooded/shapes.json" "$WORK/joined-floors-shapes.json"
cd "$WORK" && "$BL" -b --python pipeline/blender/flooded/build.py -- --out "$OUT" --shapes "$WORK/joined-floors-shapes.json"
python3 "$HERE/joined-floors-door-shapes.py" "$WORK/pipeline/blender/flooded/shapes.json" "$WORK/joined-floors-door-shapes.json" "$HERE/joined-floors-door.json" "$WORK/world/layout.json" "$WORK/config/showcase.json"
"$BL" -b --python pipeline/blender/flooded/build.py -- --out "$OUT/door" --shapes "$WORK/joined-floors-door-shapes.json"
