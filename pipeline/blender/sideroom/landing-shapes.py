#!/usr/bin/env python3
"""The shapes for a new take of the side passage's landing (the deputy's notes n4118 and n4124 of Dec 11, 2026:
"One first-pass take of each of the four, each by its script, as you did for step up 3"; "a first-pass take with a
real change of its shapes, by its script").

Reads the side room's shapes as they stand on agent/walk-rooms-bake (pipeline/blender/sideroom/shapes.json) and
writes a copy with two differences: `only` names the one solid, so that the script builds no other; and the
landing's row in `stone.faces` is given two keys the cell's floor beside it has, `crackShare01` and `crackAt01`.
The landing is one flag (MEASURED: `blocks` 1). The cell's floor, which it meets at the cell's mouth, has two in
five of its flags cracked in two (`crackShare01` 0.4, `crackAt01` 0.3 to 0.7; take 27 of walk's recipe, S11: "the
cell's floor is of broken flags"). Here the share is 1, so that the one flag does lie cracked in two, off its
middle, across its longer way; `crackAt01` is the cell floor's. The share is this take's own number. With the
cell floor's 0.4 the flag stays whole and only the seed's draws shift (MEASURED: `blocks` 1, 3,948 triangles),
which is no change of shape, and with `near.withinM` 3.0, step up 3's change, the script writes main's bytes
again (MEASURED), since the landing has the hewn skin already. No other number differs. A first pass, not judged.

    python3 landing-shapes.py <the side room's shapes.json> <the file to write>
"""
import json
import sys

SOLID = 'Side passage landing'
ROW = '^Side passage landing'
OF = {'crackShare01': 1.0, 'crackAt01': [0.3, 0.7]}

src, out = sys.argv[1], sys.argv[2]
shapes = json.load(open(src, encoding='utf8'))
rows = [r for r in shapes['stone']['faces'] if r['match'] == ROW]
if len(rows) != 1:
    raise SystemExit(f'the shapes hold {len(rows)} rows that match `{ROW}`: one is asked')
rows[0]['of'].update(OF)
rows[0]['n4118Note'] = ('Note n4118 (Dec 11, 2026; a first pass, not judged): the numbers of `of` that differ from '
                        "walk's take: " + json.dumps(OF, sort_keys=True) + '. No other number differs.')
shapes['only'] = [SOLID]
json.dump(shapes, open(out, 'w', encoding='utf8'), indent=1)
