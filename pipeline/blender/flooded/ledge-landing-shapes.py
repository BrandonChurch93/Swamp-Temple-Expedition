#!/usr/bin/env python3
"""The shapes for a new take of the flooded room's wading ledge at the foot of the stair (the deputy's notes n4118
and n4126 of Dec 11, 2026: "One first-pass take of each of the four, each by its script"; "a take is a real change
of shape").

Reads the flooded room's shapes as they stand on agent/walk-rooms-bake (pipeline/blender/flooded/shapes.json) and
writes a copy with two differences: `only` names the one solid, so that the script builds no other; and a row of
its own stands before the ledges' row in `stone.faces`, the same but for `of`, which holds the two keys of OF
below: two in five of the landing's flags lie cracked in two, off their middle, across their longer way
(`crackShare01` 0.4, `crackAt01` 0.3 to 0.7: the numbers of the side room's cell floor, take 27 of walk's recipe;
the flooded room's paving has had no cracked flag). With no key given the script writes main's bytes again
(MEASURED). No other number differs from the ledges' row. What the run gives is MEASURED in LEDGE-LANDING.md. A
first pass, not judged.

    python3 ledge-landing-shapes.py <the flooded room's shapes.json> <the file to write>
"""
import copy
import json
import sys

SOLID = 'Wading ledge: landing at the foot of the stair'
LEDGES = '^Wading ledge'
OF = {'crackShare01': 0.4, 'crackAt01': [0.3, 0.7]}

src, out = sys.argv[1], sys.argv[2]
shapes = json.load(open(src, encoding='utf8'))
rows = shapes['stone']['faces']
ledges = [r for r in rows if r['match'] == LEDGES]
if len(ledges) != 1:
    raise SystemExit(f'the shapes hold {len(ledges)} rows that match `{LEDGES}`: one is asked')
row = copy.deepcopy(ledges[0])
row['match'] = '^' + SOLID + '$'
row.setdefault('of', {}).update(OF)
row['note'] = ('Note n4118 (Dec 11, 2026; a first pass, not judged): a row of its own for the landing at the foot of '
               "the stair, before the ledges' row; the numbers of `of` that differ from the ledges' row: "
               + json.dumps(OF, sort_keys=True) + '. No other number differs.')
rows.insert(rows.index(ledges[0]), row)
shapes['only'] = [SOLID]
json.dump(shapes, open(out, 'w', encoding='utf8'), indent=1)
