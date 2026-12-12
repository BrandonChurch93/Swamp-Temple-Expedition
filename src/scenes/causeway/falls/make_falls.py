#!/usr/bin/env python3
"""The causeway's running water as made files (the lead's words of Dec 12, 2026, 3:32 PM MT, the deputy's note
n4661: water over each riser, as the approved picture S04 has it).

Writes, with Python's standard library alone and no clock and no random source of the machine's:
  public/models/causeway/water-over-the-steps-left.glb    the threads over the risers left of the middle, and the fall
  public/models/causeway/water-over-the-steps-right.glb   beside the flight on that side with the foam at its foot
  src/scenes/causeway/falls.json                          the record the drawing reads (the files, their bytes and hashes)

Every point stands in the frame of world/layout.json (metres, +y up): a file is drawn with no pose. One surface,
the look's `torrent-water` (config/look.json, surfaces.byName: "any other falling or running water built as made
files"), with the maker's marks that surface reads: `_TINT` (0 the water's own colour, 1 its foam) and `_FLOW`
(metres across the fall, metres down it along its own arc).

Run from the root of the repository:  python3 src/scenes/causeway/falls/make_falls.py
The same numbers give the same bytes: the places are drawn from one seed by the generator below.
"""
import hashlib
import json
import math
import os
import struct

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
SEED = 1304
MATERIAL = 'torrent-water'

# The flight as world/layout.json has it (area 3; read for the hand-in of round 2 and written out here): six risers,
# each 0.2 m tall, the first under the front of the paving at z 20.0, a tread of 0.35 m between two, between the
# flight's side walls (inner faces at x -2.0 and 2.0). The last falls into the site's water, whose top is -1.2.
RISER_Z0, TREAD_M, RISER_M, RISERS = 20.0, 0.35, 0.2, 6
HALF_FLIGHT = 2.0
LOWER_WATER = -1.2
# The wings of the head platform end at z 20.0 with their top at 0.0; the flight's walls are 0.4 m thick (outer
# faces at x -2.4 and 2.4).
WING_FRONT, WING_TOP, WALL_OUT = 20.0, 0.0, 2.4
# The front of the causeway's own area (world/layout.json, area 3): beyond it the water is the crossing's.
AREA_FRONT = 21.75
G = 9.81


class Draw:
    """A generator of numbers from 0 up to 1 from one seed (a linear congruence; Numerical Recipes' constants)."""

    def __init__(self, seed):
        self.s = seed & 0xFFFFFFFF

    def one(self):
        self.s = (1664525 * self.s + 1013904223) & 0xFFFFFFFF
        return self.s / 4294967296.0

    def between(self, a, b):
        return a + (b - a) * self.one()


class Mesh:
    def __init__(self):
        self.p, self.n, self.t, self.uv, self.tint, self.flow, self.i = [], [], [], [], [], [], []

    def point(self, p, n, t, uv, tint, flow):
        self.p.append(p); self.n.append(n); self.t.append(t); self.uv.append(uv); self.tint.append(tint); self.flow.append(flow)
        return len(self.p) - 1


def unit(v):
    l = math.sqrt(sum(c * c for c in v)) or 1.0
    return tuple(c / l for c in v)


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def ribbon(mesh, path, widths, tints, bulge=0.3):
    """A thread of water along a path that runs in a plane of constant x: three points across, the middle proud."""
    across = (1.0, 0.0, 0.0)
    s = 0.0
    rows = []
    for j, at in enumerate(path):
        a, b = path[max(j - 1, 0)], path[min(j + 1, len(path) - 1)]
        tangent = unit((b[0] - a[0], b[1] - a[1], b[2] - a[2]))
        out = unit(cross(tangent, across))
        if j > 0:
            q = path[j - 1]
            s += math.sqrt(sum((at[k] - q[k]) ** 2 for k in range(3)))
        w = widths[j]
        row = []
        for side in (-1, 0, 1):
            proud = bulge * w if side == 0 else 0.0
            p = (at[0] + side * w / 2 + out[0] * proud, at[1] + out[1] * proud, at[2] + out[2] * proud)
            n = unit((out[0] + 0.6 * side, out[1], out[2]))
            # Paler along its two edges than in its middle, as thin falling water is.
            tint = min(1.0, tints[j] + (0.0 if side == 0 else 0.12))
            row.append(mesh.point(p, n, tangent + (1.0,), ((side + 1) / 2, s), tint, (at[0] + side * w / 2, s)))
        rows.append(row)
    for j in range(len(rows) - 1):
        for k in range(2):
            a, b, c, d = rows[j][k], rows[j][k + 1], rows[j + 1][k], rows[j + 1][k + 1]
            mesh.i += [a, c, b, b, c, d]


def blob(mesh, centre, radius, draw, spokes=9, tint=1.0):
    """A flat patch of foam, its rim uneven, lying face up."""
    up = (0.0, 1.0, 0.0)
    c = mesh.point(centre, up, (1.0, 0.0, 0.0, 1.0), (0.5, 0.5), tint, (centre[0], 0.0))
    turn = draw.between(0, 2 * math.pi)
    stretch = draw.between(0.7, 1.5)
    rim = []
    for k in range(spokes):
        a = turn + 2 * math.pi * k / spokes
        r = radius * draw.between(0.55, 1.0)
        p = (centre[0] + math.cos(a) * r * stretch, centre[1], centre[2] + math.sin(a) * r)
        rim.append(mesh.point(p, up, (1.0, 0.0, 0.0, 1.0), (0.5 + 0.5 * math.cos(a), 0.5 + 0.5 * math.sin(a)), max(0.0, tint - 0.25), (p[0], r)))
    for k in range(spokes):
        # Counter-clockwise seen from above, so the face looks up.
        mesh.i += [c, rim[(k + 1) % spokes], rim[k]]


def thread(mesh, draw, x, lip_z, top, foot, wide, out_mps, run_m, tint0, tint1, steps=10, lift=0.008, proud=0.012, share=1.0, sway_m=0.012):
    """Water that runs `run_m` over a flat top to its lip, leaves it at `out_mps` and falls toward `foot`: the whole way
    down where `share` is 1, else that share of the way, thinning to nothing as a thread that breaks into drops does."""
    path, widths, tints = [], [], []
    y0 = top + lift
    for k in range(3):
        path.append((x, y0, lip_z - run_m + (run_m + proud) * k / 2.0))
        widths.append(wide * (0.55 + 0.225 * k)); tints.append(tint0 * 0.5)
    fall_s = math.sqrt(2 * (y0 - (foot + lift)) / G) * math.sqrt(share)
    sway = draw.between(-sway_m, sway_m)
    thin = 0.45 if share >= 1.0 else 0.92
    for k in range(1, steps + 1):
        t = fall_s * k / steps
        path.append((x + sway * (k / steps) ** 2, y0 - 0.5 * G * t * t, lip_z + proud + out_mps * t))
        widths.append(wide * (1.0 - thin * k / steps))
        tints.append(tint0 + (tint1 - tint0) * k / steps)
    ribbon(mesh, path, widths, tints)
    return path[-1]


def stream(mesh, draw, x, lip_z, top, foot, strong):
    """One place where water comes over a riser: a few thin threads side by side, of their own widths and ways out,
    some of them breaking before the tread; where they land, small foam."""
    threads = 2 + int(draw.between(0, 3.999 if strong else 2.0))
    spread = draw.between(0.03, 0.1 if strong else 0.06)
    for k in range(threads):
        at = x + spread * (k / max(threads - 1, 1) - 0.5) + draw.between(-0.006, 0.006)
        whole = draw.one() < (0.8 if strong else 0.6)
        wide = draw.between(0.006, 0.018 if strong else 0.012)
        end = thread(mesh, draw, at, lip_z, top, foot, wide, draw.between(0.08, 0.24), draw.between(0.03, 0.14), draw.between(0.82, 1.0), 1.0, share=1.0 if whole else draw.between(0.45, 0.85), sway_m=0.02)
        if whole:
            for _ in range(2):
                blob(mesh, (end[0] + draw.between(-0.025, 0.025), foot + 0.005 + draw.between(0, 0.002), end[2] + draw.between(-0.005, 0.04)), draw.between(0.008, 0.022), draw, 6)


def side_of(sign, draw):
    mesh = Mesh()
    # The water over each riser: a strong place where the tread meets the flight's wall, as S04 has at both corners of
    # every step, and two or three weaker ones apart from it on the way to the middle, at other places on each riser.
    for r in range(RISERS):
        lip_z = RISER_Z0 + TREAD_M * r
        top, foot = -RISER_M * r, -RISER_M * (r + 1)
        stream(mesh, draw, sign * (HALF_FLIGHT - draw.between(0.1, 0.2)), lip_z, top, foot, True)
        stream(mesh, draw, sign * (HALF_FLIGHT - draw.between(0.28, 0.5)), lip_z, top, foot, False)
        for k in range(2 + (r + (sign < 0)) % 2):
            stream(mesh, draw, sign * draw.between(0.1, 1.4), lip_z, top, foot, draw.one() < 0.35)
    # The fall beside the flight: over the wing's lip in front of the near plinth, down to the site's water:
    # many threads of their own widths, a few broad, with gaps between them.
    foot_y = LOWER_WATER + 0.008
    x = WALL_OUT + 0.05
    k = 0
    while x < WALL_OUT + 1.0:
        # More of the broad ones near the flight's wall, where S04 has the body of the fall.
        broad = draw.one() < (0.5 if x < WALL_OUT + 0.55 else 0.15)
        wide = draw.between(0.035, 0.07) if broad else draw.between(0.008, 0.028)
        whole = broad or draw.one() < 0.8
        end = thread(mesh, draw, sign * (x + wide / 2), WING_FRONT, WING_TOP, LOWER_WATER, wide, draw.between(0.4, 0.9), draw.between(0.05, 0.12), draw.between(0.8, 0.95) if broad else draw.between(0.85, 1.0), 1.0,
                     steps=18, lift=0.006 + 0.0004 * (k % 9), proud=0.02, share=1.0 if whole else draw.between(0.5, 0.9), sway_m=0.03)
        if whole:
            for _ in range(3):
                blob(mesh, (end[0] + draw.between(-0.08, 0.08), foot_y + draw.between(0, 0.004), end[2] + draw.between(-0.08, 0.14)), draw.between(0.02, 0.06), draw, 7)
        x += wide + (draw.between(0.002, 0.02) if x < WALL_OUT + 0.55 else draw.between(0.01, 0.07))
        k += 1
    # The foam it throws out over the water at its foot, smaller and thinner the further from it; none past the
    # front of the causeway's own area (z 21.75) and none in the flight's wall.
    for _ in range(90):
        far = draw.between(0.0, 1.0) ** 1.6
        a = draw.between(-0.15 * math.pi, 1.15 * math.pi)
        radius = draw.between(0.015, 0.06) * (1.0 - 0.6 * far)
        c = (sign * (WALL_OUT + 0.5 + math.cos(a) * (0.3 + 0.9 * far)), foot_y + draw.between(0.004, 0.008), WING_FRONT + 0.3 + abs(math.sin(a)) * (0.2 + 1.0 * far))
        if abs(c[0]) < WALL_OUT + 0.12 or c[2] > AREA_FRONT - 0.1:
            continue
        blob(mesh, c, radius, draw, 7, 1.0 - 0.3 * far)
    return mesh


def glb_of(mesh, name):
    def pack(rows, fmt):
        return b''.join(struct.pack('<' + fmt, *((round(v, 5) for v in row) if isinstance(row, tuple) else (round(row, 5),))) for row in rows)
    parts = [(pack(mesh.tint, 'f'), 'SCALAR', 5126), (pack(mesh.flow, '2f'), 'VEC2', 5126), (pack(mesh.p, '3f'), 'VEC3', 5126), (pack(mesh.n, '3f'), 'VEC3', 5126),
             (pack(mesh.uv, '2f'), 'VEC2', 5126), (pack(mesh.t, '4f'), 'VEC4', 5126), (struct.pack('<%dI' % len(mesh.i), *mesh.i), 'SCALAR', 5125)]
    blob_bytes, views, accessors = b'', [], []
    for k, (data, kind, comp) in enumerate(parts):
        views.append({'buffer': 0, 'byteOffset': len(blob_bytes), 'byteLength': len(data), 'target': 34963 if comp == 5125 else 34962})
        acc = {'bufferView': k, 'componentType': comp, 'count': len(mesh.i) if comp == 5125 else len(mesh.p), 'type': kind}
        if k == 2:
            lo = [round(min(p[a] for p in mesh.p), 5) for a in range(3)]
            hi = [round(max(p[a] for p in mesh.p), 5) for a in range(3)]
            # The least and the greatest as the file's own 32-bit numbers hold them.
            acc['min'] = [struct.unpack('<f', struct.pack('<f', v))[0] for v in lo]
            acc['max'] = [struct.unpack('<f', struct.pack('<f', v))[0] for v in hi]
        accessors.append(acc)
        blob_bytes += data + b'\0' * (-len(data) % 4)
    doc = {
        'asset': {'version': '2.0', 'generator': 'src/scenes/causeway/falls/make_falls.py'},
        'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0, 'name': name}],
        'materials': [{'name': MATERIAL, 'doubleSided': True, 'pbrMetallicRoughness': {'baseColorFactor': [0.8, 0.8, 0.8, 1], 'metallicFactor': 0, 'roughnessFactor': 0.4}}],
        'meshes': [{'name': name, 'primitives': [{'attributes': {'_TINT': 0, '_FLOW': 1, 'POSITION': 2, 'NORMAL': 3, 'TEXCOORD_0': 4, 'TANGENT': 5}, 'indices': 6, 'material': 0}]}],
        'accessors': accessors, 'bufferViews': views, 'buffers': [{'byteLength': len(blob_bytes)}],
    }
    text = json.dumps(doc, separators=(',', ':')).encode('utf8')
    text += b' ' * (-len(text) % 4)
    body = struct.pack('<II', len(text), 0x4E4F534A) + text + struct.pack('<II', len(blob_bytes), 0x004E4942) + blob_bytes
    return struct.pack('<III', 0x46546C67, 2, 12 + len(body)) + body


def main():
    # The surface's name stands in the made files alone, as the name of their material: a surface of the look is found
    # by that name and by no other way (tests/world/surfaces.test.ts), so the record does not repeat it.
    record = {
        'note': 'Written by src/scenes/causeway/falls/make_falls.py; not edited by hand. The causeway\'s running water as made files: the threads over each riser of the flight and the fall beside it on each side, in the frame of world/layout.json, drawn with no pose (./draw.ts, falls). `of` is the thing of the layout whose part a file is drawn as a piece of: the flight\'s wall on its side, since src/scenes/causeway/causeway.test.ts holds the parts of the causeway\'s models to the vines\' and the built stone\'s; a part of the water\'s own is the lead\'s to rule.',
        'seed': SEED, 'piece': 'falls', 'files': [],
    }
    for side, sign, of in (('left', -1, 'Flight side wall, left'), ('right', 1, 'Flight side wall, right')):
        mesh = side_of(sign, Draw(SEED + (0 if sign < 0 else 7919)))
        data = glb_of(mesh, 'causeway.water-over-the-steps-' + side)
        path = 'public/models/causeway/water-over-the-steps-%s.glb' % side
        with open(os.path.join(ROOT, path), 'wb') as f:
            f.write(data)
        record['files'].append({
            'side': side, 'of': of, 'file': path, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(),
            'triangles': len(mesh.i) // 3, 'points': len(mesh.p),
            'min': [round(min(p[a] for p in mesh.p), 4) for a in range(3)], 'max': [round(max(p[a] for p in mesh.p), 4) for a in range(3)],
        })
    with open(os.path.join(ROOT, 'src/scenes/causeway/falls.json'), 'w') as f:
        f.write(json.dumps(record, indent=2) + '\n')
    for row in record['files']:
        print(row)


if __name__ == '__main__':
    main()
