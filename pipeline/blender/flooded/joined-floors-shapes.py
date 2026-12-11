#!/usr/bin/env python3
"""The shapes for a first take of the flooded room's three joined floors (the deputy's notes n4118 and n4126 of
Dec 11, 2026: "after them the three floors, one first pass each"; "A floor is held to its own box or area of the
layout, never left out of a check").

Where the layout lists no floor under the room's way, the walk joins the floors on both sides with a box
(src/scenes/logrun/blockout.ts, `joinsOf`). The flooded room's script on agent/walk-rooms-bake builds each as one
worn stone of the room's floor since its take 55 (`things.joins`); main has drawn them as grey boxes with no made
file. This reads the room's shapes as they stand there and writes a copy with two differences: `only` is empty, so
that no solid of the layout is built; and of `things` only `joins` is kept, so that nothing but the three floors
is written. No number of `things.joins` differs: the three boxes are the rows walk's take 56 holds, which are
`joinsOf`'s own numbers (the unit's test on main, src/scenes/flooded/made.test.ts, holds each made file to the
box `joinsOf` gives that day). What the run gives is MEASURED in JOINED-FLOORS.md. A first pass, not judged.

    python3 joined-floors-shapes.py <the flooded room's shapes.json> <the file to write>
"""
import json
import sys

src, out = sys.argv[1], sys.argv[2]
shapes = json.load(open(src, encoding='utf8'))
joins = shapes['things']['joins']
if len(joins['rows']) != 3:
    raise SystemExit(f"the shapes hold {len(joins['rows'])} joined floors: three are asked")
shapes['things'] = {'joins': joins}
shapes['only'] = []
json.dump(shapes, open(out, 'w', encoding='utf8'), indent=1)
