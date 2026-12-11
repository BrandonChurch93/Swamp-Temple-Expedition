#!/usr/bin/env python3
"""The shapes for a new take of the gate's round stone door (the deputy's notes n4118 and n4126 of Dec 11, 2026:
"One first-pass take of each of the four, each by its script"; "a take is a real change of shape").

Reads the gate's stone shapes as they stand on this branch (pipeline/blender/gate/stone-shapes.json) and writes a
copy with two differences: nothing but the door is built (`only` is empty, and the keys of the front's dressing
are left out: DROPPED below); and the keys of OF below are laid over `roundDoor.rimChips`. No other number of the
door differs. A first pass, not judged.

    python3 round-door-shapes.py <the gate's stone-shapes.json> <the file to write>
"""
import json
import sys

DROPPED = ('trees', 'wallGrowth', 'stepFerns', 'litter', 'hungVines', 'cutVines', 'topRoots', 'doorCorners')
OF = {'from01': 0.1, 'inM': 0.1, 'deepM': 0.12}   # take 60 has 0.25, 0.07, 0.09: more of the rim's front edge is knocked off, further in and further down the side

src, out = sys.argv[1], sys.argv[2]
shapes = json.load(open(src, encoding='utf8'))
for key in DROPPED:
    shapes.pop(key, None)
shapes['only'] = []
door = shapes['roundDoor']
door['rimChips'].update(OF)
door['n4118Note'] = ('Note n4118 (Dec 11, 2026; a first pass, not judged): the numbers of `rimChips` that differ from '
                     'take 60: ' + json.dumps(OF, sort_keys=True) + '. No other number of the door differs.')
json.dump(shapes, open(out, 'w', encoding='utf8'), indent=1)
