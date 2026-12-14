#!/usr/bin/env python3
"""The shapes for floor 3 of the flooded room's joined floors, the stone under the far door, made again (the lead's
ruling FF-15 of Dec 14, 2026, point 2: "Its top is left out over the door's plan ... so that the door's top is the
floor there when the door is down; and it is wider ... so that no strip lies bare").

This reads the room's shapes as joined-floors-shapes.py does, and writes a copy that holds floor 3 alone, laid as
three rows of its one name (joined-floors-door.json says why): a sill over the floor's whole box and a little under
the walls, its top `sunkM` under the floor (more than the config's `proudM`, so that no measure reads it as floor); and two cheeks at the floor's height, each from one joint outside the
door's side to `underWallM` under the wall, as long as the door's plan less one joint at each end. The floor's box
is the row of `things.joins`; the door's box and travel are read from the layout; nothing of a place is typed.
The copy of the three floors (joined-floors-shapes.py) is not touched: floors 1 and 2 are the bytes they were.

    python3 joined-floors-door-shapes.py <the room's shapes.json> <the file to write> <joined-floors-door.json> <world/layout.json> <config/showcase.json>
"""
import json
import sys

src, out, door_file, layout_file, config_file = sys.argv[1:6]
load = lambda path: json.load(open(path, encoding='utf8'))
shapes, door, layout, config = load(src), load(door_file), load(layout_file), load(config_file)
rows = [r for r in shapes['things']['joins']['rows'] if r['name'] == door['floor']]
if len(rows) != 1: raise SystemExit(f"the shapes hold {len(rows)} floors named {door['floor']}: one is asked")
solids = [s for a in layout['areas'] for s in a.get('solids', []) if s['name'] == door['door']]
if len(solids) != 1: raise SystemExit(f"the layout holds {len(solids)} solids named {door['door']}: one is asked")
row, block = rows[0], solids[0]
lo = [row['centre'][i] - row['size'][i] / 2 for i in range(3)]; hi = [row['centre'][i] + row['size'][i] / 2 for i in range(3)]
dlo = [block['centre'][i] - block['size'][i] / 2 for i in range(3)]; dhi = [block['centre'][i] + block['size'][i] / 2 for i in range(3)]
top = hi[1]
if block['shape'] != 'box' or block.get('turn_y_deg', 0) != 0: raise SystemExit('the door is no box that stands square')
# The door stands on this floor and sinks its own height: down, its top lies in the plane of this floor's top.
if abs(dlo[1] - top) > 1e-9 or [abs(v) for v in block['travel']] != [0, block['size'][1], 0] or block['travel'][1] >= 0:
    raise SystemExit("the door does not stand on the floor's top, or does not sink its own height")
# The door's plan lies within the floor's length and is wider than the floor's box.
if not (lo[2] <= dlo[2] and dhi[2] <= hi[2] and dlo[0] <= lo[0] and hi[0] <= dhi[0]):
    raise SystemExit("the door's plan does not lie over the floor's box as the rows below take it to")
joint = shapes['stone']['floor']['jointM'][0]
proud = config['units'][door['unit']]['build']['proudM']
out_of = max(lo[0] - (dlo[0] - door['underWallM']), (dhi[0] + door['underWallM']) - hi[0])
if not out_of < proud: raise SystemExit(f"a cheek would stand {out_of} m out of the floor's box: the config holds a made file to less than {proud}")
if not proud < door['sunkM'] < top - lo[1]: raise SystemExit(f"the sill's top must lie more than {proud} m under the floor (nearer, main's measure reads it as the floor's stone) and over the floor's foot")
if not joint < door['sillUnderWallM'] < door['underWallM']: raise SystemExit('the sill must run under the wall past the joint and less far than a cheek')
box = lambda a, b: {'name': row['name'], 'centre': [(a[i] + b[i]) / 2 for i in range(3)], 'size': [b[i] - a[i] for i in range(3)]}
made = [box([dlo[0] - door['sillUnderWallM'], lo[1], lo[2]], [dhi[0] + door['sillUnderWallM'], top - door['sunkM'], hi[2]])]
foot = top - door['sunkM'] - door['cheekIntoM']
made.append(box([dlo[0] - door['underWallM'], foot, dlo[2] + joint], [dlo[0] - joint, top, dhi[2] - joint]))
made.append(box([dhi[0] + joint, foot, dlo[2] + joint], [dhi[0] + door['underWallM'], top, dhi[2] - joint]))
shapes['things'] = {'joins': {'note': door['note'], 'of': door.get('of', {}), 'rows': made}}
shapes['only'] = []
json.dump(shapes, open(out, 'w', encoding='utf8'), indent=1)
