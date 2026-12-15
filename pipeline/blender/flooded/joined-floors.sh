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
# Then the floors beside them (the lead's ruling FF-4 of Dec 14, 2026: the walk lays a joined floor out to the walls
# on both sides), by the same script at the same commit, in a second run of its own with the shapes that
# joined-floors-shapes.py writes from joined-floors-beside.json. The first run is as it was, so the three floors'
# files are the bytes they were. Written: <out>/beside/floor-joined-where-the-layout-lists-none-{4,5,6,7}.glb, the
# same under <out>/beside/rough/, and that run's tables.
#
# Floors 6 and 7 run under the entry walls (the lead's ruling FF-19 of Dec 14, 2026, point 5: no face of them stands
# in the room in front of the made walls): joined-floors-shapes.py reads those walls from the layout of MAIN, by the
# names `underWall` of joined-floors-beside.json gives, and lays each of the two as four rows. Floors 1 to 5 are the
# bytes they were.
#
# Since the lead's ruling FF-26 of Dec 14, 2026, point 4 (the low row before the walls must not lie in the plane of
# the landing's worn top where the two overlap in plan), that row is cut back by `underWall.cutBackM` and a fifth
# row, the lip, lies `underWall.lipLowM` under the landing's top where it was: five rows each. Floors 1 to 5 are
# the bytes they were.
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
python3 "$HERE/joined-floors-shapes.py" "$WORK/pipeline/blender/flooded/shapes.json" "$WORK/joined-floors-beside-shapes.json" "$HERE/joined-floors-beside.json" "$WORK/world/layout.json"
"$BL" -b --python pipeline/blender/flooded/build.py -- --out "$OUT/beside" --shapes "$WORK/joined-floors-beside-shapes.json"
