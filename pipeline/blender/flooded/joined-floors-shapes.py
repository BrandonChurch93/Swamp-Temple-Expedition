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

With a third word, the file of the floors beside them (joined-floors-beside.json: the walk's side floors, which
`joinsOf` lays beside a joined floor out to the walls since the lead's ruling FF-4 of Dec 14, 2026), the copy holds
those floors alone and none of the three. Each is laid as two rows of one name, so that the script writes them as one
part and one file: a slab, the floor's own box cut back across the way to the face of the stone beside it (that
stone's box and its `sidesOutM`) less one joint of the room's paving (`stone.floor.jointM`, its narrowest); and a bed
that lies under that joint, its top `bed.underM` under the floor, running `bed.intoM` under the stone beside it and
`bed.underSlabM` under the slab. No `sidesOutM` is written: the slab's far side lies in the wall. The three floors'
copy, and so their files, are not touched by it: with two words the script does what it did.

    python3 joined-floors-shapes.py <the flooded room's shapes.json> <the file to write> <joined-floors-beside.json>
"""
import json
import sys

src, out = sys.argv[1], sys.argv[2]
shapes = json.load(open(src, encoding='utf8'))
joins = shapes['things']['joins']
if len(joins['rows']) != 3:
    raise SystemExit(f"the shapes hold {len(joins['rows'])} joined floors: three are asked")
if len(sys.argv) > 3:
    beside = json.load(open(sys.argv[3], encoding='utf8'))
    out_m, joint = joins.get('sidesOutM', 0.0), shapes['stone']['floor']['jointM'][0]
    bed, rows = beside['bed'], []
    for row in beside['rows']:
        mid = [r for r in joins['rows'] if r['name'] == row['beside']]
        if len(mid) != 1: raise SystemExit(f"{row['name']}: the shapes hold no one floor named {row['beside']}")
        mid = mid[0]; side = 1 if row['centre'][0] > mid['centre'][0] else -1
        if any(abs(row['centre'][a] - mid['centre'][a]) > 1e-9 or abs(row['size'][a] - mid['size'][a]) > 1e-9 for a in (1, 2)) or abs(abs(row['centre'][0] - mid['centre'][0]) - (row['size'][0] + mid['size'][0]) / 2) > 1e-9:
            raise SystemExit(f"{row['name']}: its box does not lie beside {row['beside']}, face to face, at its height and length")
        face = mid['centre'][0] + side * (mid['size'][0] / 2 + out_m)        # the face of the stone beside it, as the script lays that stone
        near, far = face + side * joint, row['centre'][0] + side * row['size'][0] / 2
        top = row['centre'][1] + row['size'][1] / 2 - bed['underM']
        b0, b1 = face - side * bed['intoM'], near + side * bed['underSlabM']
        rows.append({'name': row['name'], 'centre': [(near + far) / 2, row['centre'][1], row['centre'][2]], 'size': [abs(far - near), row['size'][1], row['size'][2]]})
        rows.append({'name': row['name'], 'centre': [(b0 + b1) / 2, top - bed['deepM'] / 2, row['centre'][2]], 'size': [abs(b1 - b0), bed['deepM'], row['size'][2]]})
    joins = {'note': beside['note'], 'of': beside.get('of', {}), 'rows': rows}
shapes['things'] = {'joins': joins}
shapes['only'] = []
json.dump(shapes, open(out, 'w', encoding='utf8'), indent=1)
