#!/usr/bin/env python3
"""The causeway's running water as made files (the lead's words of Dec 12, 2026, 3:32 PM MT, the deputy's note
n4661: water over each riser, as the approved picture S04 has it).

Writes, with Python's standard library alone and no clock and no random source of the machine's:
  public/models/causeway/water-over-the-steps-left.glb    the wet treads and the sheets over the risers left of the middle, the fall
  public/models/causeway/water-over-the-steps-right.glb   beside the flight on that side with the foam at its foot
  src/scenes/causeway/falls.json                          the record the drawing reads (the files, their bytes and hashes)

Every point stands in the frame of world/layout.json (metres, +y up): a file is drawn with no pose. One surface,
the look's `causeway-running-water` (config/look.json, surfaces.byName: clear running water, a row of the causeway's
own by the deputy's note n4734 of Dec 12, 2026; `torrent-water` is opaque brown and read here as cream paper), with
the maker's marks that surface reads: `_TINT` (0 the water's own colour, 1 its foam) and `_FLOW` (metres across the
fall, metres down it along its own arc).

Run from the root of the repository:  python3 pipeline/blender/causeway/falls/make_falls.py
The same numbers give the same bytes: the places are drawn from one seed by the generator below.
"""
import hashlib
import json
import math
import os
import struct

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
SEED = 1304
MATERIAL = 'causeway-running-water'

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


def veil(mesh, draw, x0, x1, lip_z, top, foot, out_lo, out_hi, steps=8, lift=0.006, proud=0.014, run_lo=0.05, run_hi=0.16, pale=0.0):
    """A sheet of water over a lip from x0 to x1, as S04 has it at the ends of each riser: many fine runs side by side
    that fall as one veil, each with its own way out, its own paleness and its own length, so that the sheet ripples,
    is streaked along its fall and ends ragged at its sides and its foot. Returns where the middle of it lands."""
    lo, hi = min(x0, x1), max(x0, x1)
    cols = max(5, int(round((hi - lo) / 0.011)))
    # Two slow waves and a jitter across the sheet, for the way out and for the paleness.
    ph = [draw.between(0, 2 * math.pi) for _ in range(4)]
    fr = [draw.between(9, 16), draw.between(28, 45), draw.between(12, 22), draw.between(40, 70)]
    y0 = top + lift
    fall_s = math.sqrt(2 * (y0 - (foot + lift)) / G)
    grid, land = [], []
    for j in range(cols + 1):
        x = lo + (hi - lo) * j / cols
        edge = min(j, cols - j) / max(cols * 0.18, 1.0)
        wave = 0.5 + 0.3 * math.sin(fr[0] * x + ph[0]) + 0.2 * math.sin(fr[1] * x + ph[1])
        out = out_lo + (out_hi - out_lo) * min(1.0, max(0.0, wave + draw.between(-0.08, 0.08)))
        tint = min(1.0, max(0.55, 0.82 + pale + 0.2 * math.sin(fr[2] * x + ph[2]) + 0.12 * math.sin(fr[3] * x + ph[3]) + draw.between(-0.14, 0.14)))
        # Shorter toward the two sides, where a sheet thins to runs that break; whole in its body, but for a few.
        share = 1.0 if edge >= 1.0 and draw.one() < 0.93 else draw.between(0.35 + 0.5 * min(edge, 1.0), 1.0)
        run = draw.between(run_lo, run_hi) * (0.4 + 0.6 * min(edge, 1.0))
        sway = draw.between(-0.006, 0.006)
        col = [((x, y0, lip_z - run), tint * 0.55), ((x, y0, lip_z + proud * 0.4), tint * 0.8)]
        for k in range(1, steps + 1):
            t = fall_s * math.sqrt(share) * k / steps
            col.append(((x + sway * k / steps, y0 - 0.5 * G * t * t, lip_z + proud + out * t), min(1.0, tint + 0.25 * (k / steps) ** 2)))
        grid.append(col)
        if share >= 1.0:
            land.append(col[-1][0])
    rows = steps + 2
    ids = []
    for j, col in enumerate(grid):
        s, line = 0.0, []
        for k, (p, tint) in enumerate(col):
            if k > 0:
                q = col[k - 1][0]
                s += math.sqrt(sum((p[a] - q[a]) ** 2 for a in range(3)))
            up, dn = col[max(k - 1, 0)][0], col[min(k + 1, rows - 1)][0]
            le, ri = grid[max(j - 1, 0)][k][0], grid[min(j + 1, cols)][k][0]
            tangent = unit((dn[0] - up[0], dn[1] - up[1], dn[2] - up[2]))
            across = unit((ri[0] - le[0], ri[1] - le[1], ri[2] - le[2]))
            n = unit(cross(tangent, across))
            if n[2] < 0 or (abs(n[2]) < 1e-6 and n[1] < 0):
                n = (-n[0], -n[1], -n[2])
            line.append(mesh.point(p, n, tangent + (1.0,), (j / cols, s), tint, (p[0], s)))
        ids.append(line)
    # One film on the tread and over the lip; under the lip it parts into strands with the stone seen between them,
    # as S04 has every sheet: a strand one to three runs wide, then a gap of one to three that opens a little way down.
    part = []
    while len(part) < cols:
        part += [0] * int(draw.between(1, 3.999))
        for _ in range(int(draw.between(1, 3.999))):
            part.append(int(draw.between(2, 4.999)))
    for j in range(cols):
        for k in range(rows - 1):
            if part[j] and k >= part[j]:
                continue
            a, b, c, d = ids[j][k], ids[j + 1][k], ids[j][k + 1], ids[j + 1][k + 1]
            mesh.i += [a, c, b, b, c, d]
    return land


def film(mesh, draw, x0, x1, a, b, cell=0.09, wet=0.035):
    """A film of water on a flat face from corner `a` to corner `b` (each y, z) between x0 and x1: the wet of a tread or
    of a riser's face, at the water's own colour (`_TINT` near 0), a little uneven. It flows from a to b."""
    lo, hi = min(x0, x1), max(x0, x1)
    nx = max(1, int(round((hi - lo) / cell)))
    length = math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2)
    ns = max(1, int(round(length / cell)))
    along = unit((0.0, b[0] - a[0], b[1] - a[1]))
    n = unit(cross(along, (1.0, 0.0, 0.0)))
    if n[1] < -1e-6 or (abs(n[1]) < 1e-6 and n[2] < 0):
        n = (-n[0], -n[1], -n[2])
    ids = []
    for j in range(nx + 1):
        x = lo + (hi - lo) * j / nx
        line = []
        for k in range(ns + 1):
            f = k / ns
            p = (x, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)
            line.append(mesh.point(p, n, along + (1.0,), (j / nx, f), draw.between(0.0, wet), (x, length * f)))
        ids.append(line)
    for j in range(nx):
        for k in range(ns):
            q, r, s, u = ids[j][k], ids[j + 1][k], ids[j][k + 1], ids[j + 1][k + 1]
            mesh.i += [q, s, r, r, s, u]


def churn(mesh, draw, land, foot_y, count, reach, r_lo, r_hi, keep=None):
    """The foam where a sheet lands: patches about the places its runs come down, more and larger close to them."""
    if not land:
        return
    for _ in range(count):
        at = land[int(draw.between(0, len(land) - 0.001))]
        far = draw.one() ** 1.8
        c = (at[0] + draw.between(-0.04, 0.04) * (1 + 3 * far), foot_y + draw.between(0.003, 0.007), at[2] + draw.between(-0.03, 0.03) + reach * far)
        if keep is not None and not keep(c):
            continue
        radius = draw.between(r_lo, r_hi) * (1.0 - 0.5 * far)
        blob(mesh, c, radius, draw, 7, 1.0 - 0.25 * far)
        if far < 0.4:
            # Thicker where the water comes down: a second, smaller patch on the first (the surface is see-through).
            blob(mesh, (c[0], c[1] + 0.002, c[2]), radius * 0.7, draw, 7, 1.0)


def side_of(sign, draw):
    mesh = Mesh()
    # The water over each riser, as S04 has it: a sheet where the tread meets the flight's wall, broad on some steps
    # and narrower on others, and one or two narrow ones apart from it on the way to the middle, at other places on
    # each riser. Between them the riser is bare wet stone.
    # First the wet: a film on each tread, from the middle to the flight's wall, as S04 has the treads shining under
    # their sheets; the risers' faces stay bare stone (a film on them hid the stone: seen at causeway.test, Dec 12).
    # It stands first in the file, so the sheets are drawn over it.
    for r in range(1, RISERS):
        lip_z = RISER_Z0 + TREAD_M * r
        top = -RISER_M * r
        film(mesh, draw, sign * 0.0005, sign * (HALF_FLIGHT - 0.01), (top + 0.004, lip_z - TREAD_M + 0.006), (top + 0.004, lip_z + 0.004))
    for r in range(RISERS):
        lip_z = RISER_Z0 + TREAD_M * r
        top, foot = -RISER_M * r, -RISER_M * (r + 1)
        on_step = lambda c, lip=lip_z: abs(c[0]) < HALF_FLIGHT - 0.02 and c[2] < lip + TREAD_M - 0.015
        on_water = lambda c: abs(c[0]) < HALF_FLIGHT - 0.02 and c[2] < AREA_FRONT - 0.1
        keep = on_water if r == RISERS - 1 else on_step
        off = draw.between(0.02, 0.3)
        wide = draw.between(0.28, 0.6)
        land = veil(mesh, draw, sign * (HALF_FLIGHT - off), sign * (HALF_FLIGHT - off - wide), lip_z, top, foot, 0.1, 0.34)
        churn(mesh, draw, land, foot, int(wide * 110), 0.16, 0.012, 0.04, keep)
        at = HALF_FLIGHT - off - wide
        for k in range(1 + (r + (sign < 0)) % 2):
            at = draw.between(0.12, max(0.2, at - 0.25))
            w = draw.between(0.05, 0.16)
            land = veil(mesh, draw, sign * at, sign * (at + w), lip_z, top, foot, 0.08, 0.24, run_lo=0.03, run_hi=0.1)
            churn(mesh, draw, land, foot, int(w * 120), 0.1, 0.01, 0.028, keep)
    # The fall beside the flight: over the wing's lip in front of the near plinth, down to the site's water: one
    # sheet by the flight's wall, where S04 has the body of the fall, and thinner ones beyond it with gaps between.
    foot_y = LOWER_WATER
    beside = lambda c: abs(c[0]) > WALL_OUT + 0.06 and c[2] < AREA_FRONT - 0.1 and c[2] > WING_FRONT + 0.03
    land = veil(mesh, draw, sign * (WALL_OUT + 0.03), sign * (WALL_OUT + draw.between(0.5, 0.62)), WING_FRONT, WING_TOP, LOWER_WATER, 0.45, 0.95, steps=16, proud=0.02, run_lo=0.06, run_hi=0.14, pale=0.05)
    churn(mesh, draw, land, foot_y, 110, 0.55, 0.025, 0.075, beside)
    x = WALL_OUT + 0.68
    while x < WALL_OUT + 1.15:
        w = draw.between(0.04, 0.12)
        land = veil(mesh, draw, sign * x, sign * (x + w), WING_FRONT, WING_TOP, LOWER_WATER, 0.35, 0.8, steps=16, proud=0.02, run_lo=0.04, run_hi=0.1)
        churn(mesh, draw, land, foot_y, int(w * 160), 0.4, 0.02, 0.05, beside)
        x += w + draw.between(0.04, 0.14)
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
        'asset': {'version': '2.0', 'generator': 'pipeline/blender/causeway/falls/make_falls.py'},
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
        'note': 'Written by pipeline/blender/causeway/falls/make_falls.py; not edited by hand. The causeway\'s running water as made files: the threads over each riser of the flight and the fall beside it on each side, in the frame of world/layout.json, drawn with no pose (./draw.ts, falls). `of` is the thing of the layout whose part a file is drawn as a piece of: the flight\'s wall on its side, since src/scenes/causeway/causeway.test.ts holds the parts of the causeway\'s models to the vines\' and the built stone\'s; the lead\'s ruling MM2, 2.3, as the deputy\'s note n4852 of Dec 13, 2026 has it: yes, with the line in the parts list that names each file under its wall (src/scenes/causeway/parts.json).',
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
