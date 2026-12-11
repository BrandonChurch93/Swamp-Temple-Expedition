#!/usr/bin/env python3
"""The shapes for a new take of the side passage's step up 3 (the deputy's notes n4053 and n4058 of Dec 11, 2026:
"each as a built piece, first pass, unjudged"; "Step up 3 with its hewn skin: yes").

Reads the side room's shapes as they stand on agent/walk-rooms-bake (pipeline/blender/sideroom/shapes.json) and
writes a copy with two differences: `only` names the one solid, so that the script builds no other; and a row of
its own stands before the steps' row in `stone.faces`, the same but for `of.near.withinM`. Step up 3 lies about
2.4 m from the eye of the area's view, past the 1.9 m within which a step is given its finer cells and its hewn,
pitted skin, so it was drawn as plain faces (356 triangles; step up 4, within 1.9 m, has 18,964). No other number
differs from the steps' row. A first pass, not judged.

    python3 step-up-3-shapes.py <the side room's shapes.json> <the file to write>
"""
import copy
import json
import sys

SOLID = 'Side passage step up 3'
STEPS = '^Side passage step up'
WITHIN_M = 3.0

src, out = sys.argv[1], sys.argv[2]
shapes = json.load(open(src, encoding='utf8'))
rows = shapes['stone']['faces']
steps = [r for r in rows if r['match'] == STEPS]
if len(steps) != 1:
    raise SystemExit(f'the shapes hold {len(steps)} rows that match `{STEPS}`: one is asked')
row = copy.deepcopy(steps[0])
row['match'] = f'^{SOLID}$'
row['of']['near']['withinM'] = WITHIN_M
row['note'] = ("Note n4053 (Dec 11, 2026; a first pass, not judged): step up 3 lies about 2.4 m from the eye of the area's view, "
               "past the 1.9 m within which a step is given its finer cells and its hewn, pitted skin, so it was drawn as plain faces. "
               "A row of its own, before the steps' row, gives it the same skin as step up 4 by `near.withinM` 3.0 alone; "
               "no other number differs from the steps' row.")
rows.insert(rows.index(steps[0]), row)
shapes['only'] = [SOLID]
json.dump(shapes, open(out, 'w', encoding='utf8'), indent=1)
