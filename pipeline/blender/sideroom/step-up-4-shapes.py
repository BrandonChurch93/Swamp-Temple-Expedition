#!/usr/bin/env python3
"""The shapes for a new take of the side passage's step up 4 (the deputy's notes n4118, n4126 and n4130 of Dec 11,
2026: "One first-pass take of each of the four, each by its script"; "a take is a real change of shape"; "then step
up 4").

Reads the side room's shapes as they stand on agent/walk-rooms-bake (pipeline/blender/sideroom/shapes.json) and
writes a copy with two differences: `only` names the one solid, so that the script builds no other; and a row of
its own stands before the steps' row in `stone.faces`, the same but for one key of `of`: `brokenShare01` 1.0. In
the set, about one block in eight has an edge broken away (`stone.brokenShare01` 0.12: two corners that share an
edge, knocked off as deep as `stone.brokenM`, 0.07 m, at most); with the share 1 each stone of this step has one.
The step is two stones (MEASURED: `blocks` 2). MEASURED from the written file against the step's box of
world/layout.json: the corner of the tread at the back of the step by the passage's south wall (x -4.1, y -1.4,
z -37.2) is knocked off, the nearest point of the file 0.072 m from it where it stood at 0.016 m; the other seven
corners of the box stand as before, within 0.005 m. With no key changed the script writes main's bytes again
(MEASURED), as it would with step up 3's change, `near.withinM`: step up 4 has the hewn skin already (it lies
within the 1.9 m of the area's eye). No other number differs from the steps' row. A first pass, not judged.

    python3 step-up-4-shapes.py <the side room's shapes.json> <the file to write>
"""
import copy
import json
import sys

SOLID = 'Side passage step up 4'
STEPS = '^Side passage step up'
OF = {'brokenShare01': 1.0}

src, out = sys.argv[1], sys.argv[2]
shapes = json.load(open(src, encoding='utf8'))
rows = shapes['stone']['faces']
steps = [r for r in rows if r['match'] == STEPS]
if len(steps) != 1:
    raise SystemExit(f'the shapes hold {len(steps)} rows that match `{STEPS}`: one is asked')
row = copy.deepcopy(steps[0])
row['match'] = f'^{SOLID}$'
row['of'].update(OF)
row['note'] = ('Note n4118 (Dec 11, 2026; a first pass, not judged): a row of its own for step up 4, before the '
               "steps' row; the numbers of `of` that differ from the steps' row: " + json.dumps(OF, sort_keys=True)
               + '. No other number differs.')
rows.insert(rows.index(steps[0]), row)
shapes['only'] = [SOLID]
json.dump(shapes, open(out, 'w', encoding='utf8'), indent=1)
