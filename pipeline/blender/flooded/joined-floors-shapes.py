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

With a fourth word, world/layout.json, a floor beside that `underWall` of joined-floors-beside.json names is laid so
that no face of it stands in the room before the wall it runs under (the lead's ruling FF-19 of Dec 14, 2026, point
5). The wall is a solid of the layout, read there by its name; nothing of its place is typed. The slab is cut back
across the way to that wall's face toward the way and `mouthM` past it (the made wall's worn face stands back from
the layout's by its own roughness: the made mouth is wider than the layout's), and keeps its whole length: it is
the floor of the mouth. Past it a third row of the same name runs under the wall as a bed does: its top `bed.underM`
under the floor, from `bed.intoM` inside the slab out to the floor's own far side, and along the way from `shortM`
behind the floor's end that stands out of the wall to the floor's other end. Before that row, where the floor's box
stands out of the wall and the row is cut short, a fourth row of the same name closes the ground at the wall's foot:
from the floor's end to `bed.intoM` inside the third row, across the same width, its top `lowM` under the top of the
floor one stands on before the wall (`floorBefore`, a solid of the layout, read there by its name), so that nothing
of it stands over that floor and no look down at the wall's worn foot ends on nothing. With `cutBackM` (the lead's
ruling FF-26 of Dec 14, 2026, point 4: that row's top must not lie in the plane of the lower floor's worn top where
the two overlap in plan) the fourth row begins `cutBackM` behind the floor's end, clear of the lower floor in plan,
and a fifth row of the same name, the lip, closes the ground it leaves: from the floor's end to `bed.intoM` inside
the fourth row, across the same width, its top `lipLowM` under the top of the floor before the wall. Without
`cutBackM` the four rows are laid as they were. The script stops where the floor does not stand out of the wall at
one end alone, where `shortM` does not reach behind the wall's face, where the floor before the wall does not lie
under the floor's end with its top between the floor's foot and the third row's top, or where the lip does not lie
between the floor's foot and the fourth row's top with some of the fourth row left behind it.

    python3 joined-floors-shapes.py <the flooded room's shapes.json> <the file to write> <joined-floors-beside.json> <world/layout.json>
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
    under = beside.get('underWall', {}) if len(sys.argv) > 4 else {}
    solids = [s for area in json.load(open(sys.argv[4], encoding='utf8'))['areas'] for s in area.get('solids', [])] if under else []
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
        wall = under.get('rows', {}).get(row['name'])
        if wall is None:
            rows.append({'name': row['name'], 'centre': [(near + far) / 2, row['centre'][1], row['centre'][2]], 'size': [abs(far - near), row['size'][1], row['size'][2]]})
            rows.append({'name': row['name'], 'centre': [(b0 + b1) / 2, top - bed['deepM'] / 2, row['centre'][2]], 'size': [abs(b1 - b0), bed['deepM'], row['size'][2]]})
            continue
        found = [s for s in solids if s['name'] == wall['wall']]
        if len(found) != 1: raise SystemExit(f"{row['name']}: the layout holds {len(found)} solids named {wall['wall']}: one is asked")
        w = found[0]
        if w['shape'] != 'box' or w.get('turn_y_deg', 0) != 0: raise SystemExit(f"{wall['wall']} is no box that stands square")
        wface = w['centre'][0] - side * w['size'][0] / 2                     # the wall's face toward the way
        cut = wface + side * wall['mouthM']                                  # where the slab ends: the made wall's worn face
        if not (side * near < side * wface <= side * cut < side * far): raise SystemExit(f"{row['name']}: the face of {wall['wall']} does not lie in the floor's width, with the slab's end past it")
        z0, z1 = row['centre'][2] - row['size'][2] / 2, row['centre'][2] + row['size'][2] / 2
        w0, w1 = w['centre'][2] - w['size'][2] / 2, w['centre'][2] + w['size'][2] / 2
        out_low, out_high = z0 < w0 < z1, z0 < w1 < z1                       # the end of the floor that stands out of the wall, toward the room
        if out_low == out_high: raise SystemExit(f"{row['name']}: the floor does not stand out of {wall['wall']} at one end alone")
        stands_out = w0 - z0 if out_low else z1 - w1
        if not stands_out < under['shortM'] < row['size'][2]: raise SystemExit(f"{row['name']}: `shortM` must reach behind the wall's face ({stands_out} m from the floor's end) and leave some of the floor")
        if not w['centre'][1] - w['size'][1] / 2 < top < w['centre'][1] + w['size'][1] / 2: raise SystemExit(f"{row['name']}: the bed's top does not lie inside {wall['wall']}")
        u0, u1 = (z0 + under['shortM'], z1) if out_low else (z0, z1 - under['shortM'])
        foot, inner = row['centre'][1] - row['size'][1] / 2, cut - side * bed['intoM']
        found = [s for s in solids if s['name'] == under['floorBefore']]
        if len(found) != 1: raise SystemExit(f"{row['name']}: the layout holds {len(found)} solids named {under['floorBefore']}: one is asked")
        f = found[0]; end = z0 if out_low else z1
        if f['shape'] != 'box' or f.get('turn_y_deg', 0) != 0: raise SystemExit(f"{under['floorBefore']} is no box that stands square")
        low = f['centre'][1] + f['size'][1] / 2 - under['lowM']
        if not (f['centre'][2] - f['size'][2] / 2 < end <= f['centre'][2] + f['size'][2] / 2 and all(abs(x - f['centre'][0]) <= f['size'][0] / 2 for x in (inner, far)) and foot < low < top):
            raise SystemExit(f"{row['name']}: {under['floorBefore']} does not lie under the floor's end, across its width under the wall, with its top between the floor's foot and the bed's top")
        d0, d1 = (z0, u0 + bed['intoM']) if out_low else (u1 - bed['intoM'], z1)
        back = under.get('cutBackM', 0.0)                                    # the fourth row cut back from the floor's end, and the lip that closes the ground it leaves
        if back:
            lip = f['centre'][1] + f['size'][1] / 2 - under['lipLowM']
            if not (0 < back and back + bed['intoM'] < d1 - d0 and foot < lip < low): raise SystemExit(f"{row['name']}: the lip must lie between the floor's foot and the fourth row's top, and `cutBackM` with `bed.intoM` must leave some of the fourth row behind it")
            l0, l1 = (d0, d0 + back + bed['intoM']) if out_low else (d1 - back - bed['intoM'], d1)
            d0, d1 = (d0 + back, d1) if out_low else (d0, d1 - back)
        rows.append({'name': row['name'], 'centre': [(near + cut) / 2, row['centre'][1], row['centre'][2]], 'size': [abs(cut - near), row['size'][1], row['size'][2]]})
        rows.append({'name': row['name'], 'centre': [(b0 + b1) / 2, top - bed['deepM'] / 2, row['centre'][2]], 'size': [abs(b1 - b0), bed['deepM'], row['size'][2]]})
        rows.append({'name': row['name'], 'centre': [(inner + far) / 2, (foot + top) / 2, (u0 + u1) / 2], 'size': [abs(far - inner), top - foot, u1 - u0]})
        rows.append({'name': row['name'], 'centre': [(inner + far) / 2, (foot + low) / 2, (d0 + d1) / 2], 'size': [abs(far - inner), low - foot, d1 - d0]})
        if back: rows.append({'name': row['name'], 'centre': [(inner + far) / 2, (foot + lip) / 2, (l0 + l1) / 2], 'size': [abs(far - inner), lip - foot, l1 - l0]})
    joins = {'note': beside['note'], 'of': beside.get('of', {}), 'rows': rows}
shapes['things'] = {'joins': joins}
shapes['only'] = []
json.dump(shapes, open(out, 'w', encoding='utf8'), indent=1)
