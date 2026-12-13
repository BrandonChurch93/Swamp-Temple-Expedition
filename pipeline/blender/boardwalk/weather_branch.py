#!/usr/bin/env python3
"""
weather_branch.py: a step on the laid file of the boardwalk's fallen branch, no bake run (no Blender, no bpy).

    python3 pipeline/blender/boardwalk/weather_branch.py --from <folder of the laid file> --out <folder> [--sheet-only | --file-only] [--table <models.json>]

The lead's words (the deputy's note n4660, Dec 12, 2026): "the fallen branch reads as a wavy orange-striped
ribbon, like a model fault, where the picture has one pale fallen branch across a flat grey deck". The laid limb
is no round: its rings are dented and their middles go from side to side along its length.

It reads `fallen-branch-across-the-planks.glb` out of `--from`, as the bake laid it, and writes into `--out`:

- the same file with the limb drawn anew along the laid limb's own line:
  - the line: the middles of the laid limb's rings, eased along its length (`line.smoothM`), so that the limb
    lies where it lay (on the deck at the broken end, its foot down into the water at the deck's left edge:
    addendum 012, rule 1) and no longer goes from side to side; its underside is the laid underside, eased
    (`line.smoothBottomM`), so that it rests on the boards where it rested;
  - the body: round rings (`body.sides` corners, `body.rings` of them), as thick as `body.radiusM` says along
    its length, a little uneven (`body.swell`, `body.dent`);
  - its thin end torn (`end`): the last ring ragged, bare wood on the last `end.bareM`, a face of
    `broken-plank-wood` in it; a flat face of the same at the foot, under the water;
  - `stubs`: the stumps of limbs broken off short, each a short round with a bare torn end;
  - on the bark: `_TONE` (`src/world/surfaces.ts`, TONE_ATTRIBUTE), `_FIELD` (FIELD_ATTRIBUTE: 0 the bark, 1 the
    bare wood where the bark has come off: `strips`, each a stretch along the limb on one side of it, its
    border ragged), and the look's masks (COLOR_0): red (moss) nought, green (wet) `wet.deck` on the deck and
    1 from `wet.at` down, blue 1;
- one sheet, `fallen-branch-bare-wood.colour.png`, made out of `cut-vine-wood.colour.png` of the same folder:
  the same fibres, paler and greyer (`sheet.grey`, `sheet.cast`, `sheet.gain`): old wood that the sun has dried.

The twigs of the laid file (thin spikes that stood up from the limb) are not carried over; the stubs stand for
them.

Nothing here is drawn from a clock or from a generator of the machine: every draw is a hash of a whole number
with the seed of the numbers' file. A file that this step has written says so in `asset.extras`, and the step
will not read such a file again.

It prints the file's triangles, bytes and sha256, and the sheet's. With `--table <models.json>` it sets the
`triangles` and the `bytes` of the file's row and, under `mapsByFile`, the file's own row: the grey bark sheet
of the folder for `swamp-trunk-bark`, with the bare wood as its second set.
"""
import argparse
import hashlib
import json
import os
import struct
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
MARK = 'weatherBranch'

CT = {5126: ('<f4', 4), 5123: ('<u2', 2), 5125: ('<u4', 4), 5121: ('u1', 1), 5120: ('i1', 1), 5122: ('<i2', 2)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def read_glb(path):
    raw = open(path, 'rb').read()
    if raw[:4] != b'glTF' or struct.unpack('<I', raw[4:8])[0] != 2:
        raise SystemExit(f'{path}: no binary glTF 2')
    jl = struct.unpack('<I', raw[12:16])[0]
    doc = json.loads(raw[20:20 + jl])
    bl = struct.unpack('<I', raw[20 + jl:24 + jl])[0]
    return doc, raw[28 + jl:28 + jl + bl]


def accessor(doc, blob, i):
    a = doc['accessors'][i]
    view = doc['bufferViews'][a['bufferView']]
    kind, size = CT[a['componentType']]
    n = NC[a['type']]
    off = view.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = view.get('byteStride', 0)
    if stride and stride != size * n:
        rows = np.frombuffer(blob, dtype='u1', count=stride * a['count'], offset=off).reshape(a['count'], stride)[:, :size * n].copy()
        out = rows.view(kind).reshape(a['count'], n)
    else:
        out = np.frombuffer(blob, dtype=kind, count=a['count'] * n, offset=off).reshape(a['count'], n)
    return out.astype(np.float64) if a['componentType'] == 5126 else out.astype(np.int64)


def write_glb(path, doc, prims, take):
    """Writes the file anew: the document as it was but for its accessors, views and buffer, which are made from `prims` (one a mesh, by its material's name)."""
    doc = json.loads(json.dumps(doc))
    views, accs, chunks = [], [], []
    at = 0

    def put(data, kind, count_type, target, normalized=False, bounds=False):
        nonlocal at
        b = np.ascontiguousarray(data).tobytes()
        pad = (-len(b)) % 4
        views.append({'buffer': 0, 'byteLength': len(b), 'byteOffset': at, 'target': target})
        acc = {'bufferView': len(views) - 1, 'componentType': kind, 'count': int(data.shape[0]), 'type': count_type}
        if normalized:
            acc['normalized'] = True
        if bounds:
            acc['max'] = [float(v) for v in data.max(0)]
            acc['min'] = [float(v) for v in data.min(0)]
        accs.append(acc)
        chunks.append(b + b'\0' * pad)
        at += len(b) + pad
        return len(accs) - 1

    for mesh in doc['meshes']:
        if len(mesh['primitives']) != 1:
            raise SystemExit('a mesh of the laid file has more than one primitive: this step knows the file as the bake laid it')
        prim = mesh['primitives'][0]
        p = prims[doc['materials'][prim['material']]['name']]
        attrs = {}
        attrs['POSITION'] = put(p['pos'].astype('<f4'), 5126, 'VEC3', 34962, bounds=True)
        attrs['NORMAL'] = put(p['nor'].astype('<f4'), 5126, 'VEC3', 34962)
        attrs['TEXCOORD_0'] = put(p['uv'].astype('<f4'), 5126, 'VEC2', 34962)
        attrs['TANGENT'] = put(p['tan'].astype('<f4'), 5126, 'VEC4', 34962)
        attrs['COLOR_0'] = put(np.round(np.clip(p['col'], 0, 1) * 65535).astype('<u2'), 5123, 'VEC4', 34962, normalized=True)
        attrs['_TONE'] = put(p['tone'].astype('<f4').reshape(-1), 5126, 'SCALAR', 34962)
        if 'field' in p:
            attrs['_FIELD'] = put(p['field'].astype('<f4').reshape(-1), 5126, 'SCALAR', 34962)
        wide = len(p['pos']) > 65535
        prim['indices'] = put(p['idx'].astype('<u4' if wide else '<u2').reshape(-1), 5125 if wide else 5123, 'SCALAR', 34963)
        prim['attributes'] = attrs
    doc['accessors'] = accs
    doc['bufferViews'] = views
    doc['buffers'] = [{'byteLength': at}]
    doc.setdefault('asset', {}).setdefault('extras', {})[MARK] = take
    text = json.dumps(doc, separators=(',', ':')).encode('utf-8')
    text += b' ' * ((-len(text)) % 4)
    body = b''.join(chunks)
    out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(text) + 8 + len(body)) + struct.pack('<I', len(text)) + b'JSON' + text + struct.pack('<I', len(body)) + b'BIN\0' + body
    with open(path, 'wb') as f:
        f.write(out)
    return out


# ---------------------------------------------------------------- draws without a generator

def hash01(ix, iy, iz, seed):
    """A number from 0 to under 1 for a place on a grid of whole numbers: the same on every machine."""
    m = np.uint64(0xFFFFFFFF)
    h = (np.asarray(ix).astype(np.int64).astype(np.uint64) * np.uint64(0x9E3779B1)) & m
    h ^= (np.asarray(iy).astype(np.int64).astype(np.uint64) * np.uint64(0x85EBCA77)) & m
    h ^= (np.asarray(iz).astype(np.int64).astype(np.uint64) * np.uint64(0xC2B2AE3D)) & m
    h ^= np.uint64((int(seed) * 0x27D4EB2F) & 0xFFFFFFFF)
    h ^= h >> np.uint64(15)
    h = (h * np.uint64(0x2C1B3C6D)) & m
    h ^= h >> np.uint64(12)
    h = (h * np.uint64(0x297A2D39)) & m
    h ^= h >> np.uint64(15)
    return h.astype(np.float64) / 4294967296.0


def value_noise(p, seed):
    p = np.asarray(p, dtype=np.float64).reshape(-1, 3)
    f = np.floor(p)
    t = p - f
    t = t * t * (3 - 2 * t)
    i = f.astype(np.int64)
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (t[:, 0] if dx else 1 - t[:, 0]) * (t[:, 1] if dy else 1 - t[:, 1]) * (t[:, 2] if dz else 1 - t[:, 2])
                out = out + w * hash01(i[:, 0] + dx, i[:, 1] + dy, i[:, 2] + dz, seed)
    return out


def smooth(a, b, x):
    t = np.clip((np.asarray(x, dtype=np.float64) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def unit(v):
    v = np.asarray(v, dtype=np.float64)
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


# ---------------------------------------------------------------- the laid limb's line

def laid_line(doc, blob, material):
    """The middles and the mean radii of the rings of the laid limb, from its thin end to its foot: the limb is the
    largest piece of the bark's mesh, a ring the points of it that share one `v` of the sheet."""
    prim = [m['primitives'][0] for m in doc['meshes'] if doc['materials'][m['primitives'][0]['material']]['name'] == material][0]
    pos = accessor(doc, blob, prim['attributes']['POSITION'])
    uv = accessor(doc, blob, prim['attributes']['TEXCOORD_0'])
    idx = accessor(doc, blob, prim['indices']).reshape(-1, 3)
    # Pieces: points joined by a triangle, or lying at one place.
    parent = np.arange(len(pos))

    def root(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a
    first = {}
    for i, p in enumerate(np.round(pos * 1e5).astype(np.int64)):
        k = (int(p[0]), int(p[1]), int(p[2]))
        if k in first:
            parent[root(i)] = root(first[k])
        else:
            first[k] = i
    for t in idx:
        parent[root(int(t[0]))] = root(int(t[1]))
        parent[root(int(t[1]))] = root(int(t[2]))
    roots = np.array([root(i) for i in range(len(pos))])
    names, counts = np.unique(roots, return_counts=True)
    limb = roots == names[np.argmax(counts)]
    v = np.round(uv[limb, 1] * 1e4).astype(np.int64)
    q = pos[limb]
    rings = []
    for val in np.unique(v):
        r = q[v == val]
        c = r.mean(0)
        rings.append((c, float(np.linalg.norm(r - c, axis=1).mean())))
    centres = np.array([c for c, _ in rings])
    radii = np.array([r for _, r in rings])
    if radii[0] > radii[-1]:
        centres, radii = centres[::-1], radii[::-1]
    return centres, radii


def eased(values, sigma_steps):
    """A row of numbers eased along its length by a bell `sigma_steps` wide; past each end the row goes on as its
    own mirror through the end point, so that the ends stay where they are."""
    if sigma_steps <= 0:
        return values.copy()
    half = int(np.ceil(3 * sigma_steps))
    k = np.arange(-half, half + 1)
    w = np.exp(-0.5 * (k / sigma_steps) ** 2)
    w /= w.sum()
    head = 2 * values[0] - values[half:0:-1]
    tail = 2 * values[-1] - values[-2:-half - 2:-1]
    wide = np.concatenate([head, values, tail])
    return np.convolve(wide, w, mode='valid')


def line_of(centres, radii, N):
    """The limb's new line: `rings` middles at even steps along the eased line, the laid underside's height at each, and the way along (0 at the thin end, in metres)."""
    L = N['line']
    step = float(L['stepM'])
    seg = np.linalg.norm(np.diff(centres, axis=0), axis=1)
    s = np.concatenate([[0], np.cumsum(seg)])
    fine = np.arange(0, s[-1] + 1e-9, step)
    fine[-1] = min(fine[-1], s[-1])
    x = np.interp(fine, s, centres[:, 0])
    z = np.interp(fine, s, centres[:, 2])
    bottom = np.interp(fine, s, centres[:, 1] - radii)
    x = eased(x, L['smoothM'] / step)
    z = eased(z, L['smoothM'] / step)
    bottom = eased(bottom, L['smoothBottomM'] / step)
    return x, bottom, z


def radius_at(t, s, N):
    B = N['body']
    pts = np.array(B['radiusM'], dtype=np.float64)
    r = np.interp(t, pts[:, 0], pts[:, 1])
    swell = value_noise(np.stack([s / B['swellM'], np.zeros_like(s), np.zeros_like(s)], 1), N['seed'] + 5)
    return r * (1 + B['swell'] * 2 * (swell - 0.5))


def frames(P):
    """Along a line of points: the way it runs, and two ways across it, carried from point to point without a twist; the first across is down at the start."""
    T = np.zeros_like(P)
    T[1:-1] = P[2:] - P[:-2]
    T[0] = P[1] - P[0]
    T[-1] = P[-1] - P[-2]
    T = unit(T)
    D = np.zeros_like(P)
    d = np.array([0.0, -1.0, 0.0])
    d = unit(d - np.dot(d, T[0]) * T[0])
    for i in range(len(P)):
        d = unit(d - np.dot(d, T[i]) * T[i])
        D[i] = d
    B = np.cross(T, D)
    return T, D, B


def tube(P, R, s, N, sides, dent_seed, v0, v_per_m, jag=None):
    """A round along the points `P`, `R` thick: (sides + 1) points a ring, the seam on its underside."""
    T, D, B = frames(P)
    n = len(P)
    j = np.arange(sides + 1)
    phi = 2 * np.pi * j / sides
    cos, sin = np.cos(phi), np.sin(phi)
    dent_k = N['body']['dentAround']
    pos = np.zeros((n, sides + 1, 3))
    nor = np.zeros((n, sides + 1, 3))
    for i in range(n):
        q = np.stack([dent_k * cos, dent_k * sin, np.full(sides + 1, s[i] / N['body']['dentAlongM'])], 1)
        dent = 1 + N['body']['dent'] * 2 * (value_noise(q, dent_seed) - 0.5)
        across = cos[:, None] * D[i][None, :] + sin[:, None] * B[i][None, :]
        pos[i] = P[i][None, :] + across * (R[i] * dent)[:, None]
        nor[i] = across
    if jag is not None:
        pos[0] += T[0][None, :] * jag[:, None]
    uv = np.zeros((n, sides + 1, 2))
    uv[:, :, 0] = (j / sides)[None, :]
    uv[:, :, 1] = (v0 - s * v_per_m)[:, None]
    # Normals from the faces the points lie in (the round is uneven and tapers), tangents the way `u` grows.
    du = np.roll(pos[:, :-1], -1, axis=1) - np.roll(pos[:, :-1], 1, axis=1)
    du = np.concatenate([du, du[:, :1]], axis=1)
    dv = np.zeros_like(pos)
    dv[1:-1] = pos[2:] - pos[:-2]
    dv[0] = pos[1] - pos[0]
    dv[-1] = pos[-1] - pos[-2]
    face = unit(np.cross(du, dv))
    flip = np.sign(np.sum(face * nor, axis=2, keepdims=True))
    nor = face * np.where(flip == 0, 1, flip)
    tan3 = unit(du - nor * np.sum(du * nor, axis=2, keepdims=True))
    # The fourth number as the bake's files have it: the cross of normal and tangent, times it, runs against the way `v` grows (`v` falls along the line).
    w = np.sign(np.sum(np.cross(nor, tan3) * dv, axis=2, keepdims=True))
    tan = np.concatenate([tan3, np.where(w == 0, 1, w)], axis=2)
    a = (np.arange(n - 1)[:, None] * (sides + 1) + np.arange(sides)[None, :]).reshape(-1)
    quad = np.stack([a, a + 1, a + sides + 1, a + 1, a + sides + 2, a + sides + 1], 1).reshape(-1, 3)
    p = pos.reshape(-1, 3)
    c = np.cross(p[quad[:, 1]] - p[quad[:, 0]], p[quad[:, 2]] - p[quad[:, 0]])
    out = np.sum(c * nor.reshape(-1, 3)[quad[:, 0]], axis=1) < 0
    quad[out] = quad[out][:, [0, 2, 1]]
    return {'pos': p, 'nor': nor.reshape(-1, 3), 'uv': uv.reshape(-1, 2), 'tan': tan.reshape(-1, 4), 'idx': quad.reshape(-1),
            'ring': np.repeat(np.arange(n), sides + 1), 'phi': np.tile(phi, n), 's': np.repeat(s, sides + 1), 'T': T, 'D': D, 'B': B}


def face_of(rim, out, tile_m, bulge_m):
    """A torn face in a ring: the ring's points again, and a middle pushed `bulge_m` out along `out`."""
    c = rim.mean(0) + out * bulge_m
    k = len(rim)
    side = unit(rim[0] - rim.mean(0))
    other = np.cross(out, side)
    pos = np.concatenate([rim, c[None, :]])
    rel = pos - rim.mean(0)
    uv = np.stack([rel @ side, rel @ other], 1) / tile_m + 0.5
    idx = []
    for a in range(k):
        b = (a + 1) % k
        tri = [a, b, k]
        n = np.cross(pos[b] - pos[a], pos[k] - pos[a])
        if np.dot(n, out) < 0:
            tri = [a, k, b]
        idx.append(tri)
    nor = unit(np.tile(out, (k + 1, 1)) + 0.6 * np.concatenate([unit(rim - rim.mean(0)), np.zeros((1, 3))]))
    tan3 = unit(np.tile(side, (k + 1, 1)) - nor * (nor @ side)[:, None])
    w = -np.sign(np.sum(np.cross(nor, tan3) * other[None, :], axis=1))
    tan = np.concatenate([tan3, np.where(w == 0, 1, w)[:, None]], 1)
    return {'pos': pos, 'nor': nor, 'uv': uv, 'tan': tan, 'idx': np.array(idx).reshape(-1)}


def join(parts):
    out = {}
    at = 0
    idx = []
    for p in parts:
        idx.append(p['idx'] + at)
        at += len(p['pos'])
    for key in ('pos', 'nor', 'uv', 'tan', 'col', 'tone', 'field'):
        if all(key in p for p in parts):
            out[key] = np.concatenate([p[key] for p in parts])
    out['idx'] = np.concatenate(idx)
    return out


def build(centres, radii, N):
    seed = int(N['seed'])
    B = N['body']
    sides = int(B['sides'])
    x, bottom, z = line_of(centres, radii, N)
    step = float(N['line']['stepM'])
    s_fine = np.arange(len(x)) * step
    total = s_fine[-1]
    r_fine = radius_at(s_fine / total, s_fine, N)
    P_fine = np.stack([x, bottom + r_fine, z], 1)
    # Even steps along the new line.
    seg = np.linalg.norm(np.diff(P_fine, axis=0), axis=1)
    run = np.concatenate([[0], np.cumsum(seg)])
    s = np.linspace(0, run[-1], int(B['rings']))
    P = np.stack([np.interp(s, run, P_fine[:, k]) for k in range(3)], 1)
    R = np.interp(s, run, r_fine)
    t = s / s[-1]
    E = N['end']
    jag = E['jagM'] * (hash01(np.arange(sides + 1) % sides, 0, 0, seed + 11) - 0.5) * 2
    limb = tube(P, R, s, N, sides, seed + 7, 1.0, B['vPerM'], jag)
    wet = N['wet']

    def masks(p, tone, field=None):
        n = len(p['pos'])
        g = wet['deck'] + (1 - wet['deck']) * (1 - smooth(wet['at'][1], wet['at'][0], p['pos'][:, 1]))
        p['col'] = np.stack([np.zeros(n), g, np.ones(n), np.ones(n)], 1)
        p['tone'] = np.broadcast_to(np.asarray(tone, dtype=np.float64), (n,)).copy()
        if field is not None:
            p['field'] = np.broadcast_to(np.asarray(field, dtype=np.float64), (n,)).copy()
        return p

    # Bare wood: the torn end, and the strips where the bark has come off.
    Tn = N['tone']
    ls, lphi = limb['s'], limb['phi']
    around = np.stack([np.cos(lphi), np.sin(lphi)], 1)
    rag = value_noise(np.stack([around[:, 0] * 1.3, around[:, 1] * 1.3, ls / E['ragM']], 1), seed + 13) - 0.5
    field = 1 - smooth(E['bareM'] * 0.75, E['bareM'] * 1.25, ls + E['bareM'] * rag)
    for k, strip in enumerate(N['strips']):
        a, b = strip['at'][0] * s[-1], strip['at'][1] * s[-1]
        ragk = value_noise(np.stack([around[:, 0] * 1.7, around[:, 1] * 1.7, ls / strip['ragM']], 1), seed + 17 + k) - 0.5
        edge = strip['edgeM']
        along = smooth(a - edge, a + edge, ls + 2 * strip['rag'] * ragk * (b - a)) * (1 - smooth(b - edge, b + edge, ls + 2 * strip['rag'] * ragk * (b - a)))
        d = np.abs((np.degrees(lphi) - strip['side'] + 180) % 360 - 180)
        half = strip['wide'] / 2 * (1 + 2 * strip['rag'] * 2 * ragk)
        across = 1 - smooth(half - strip['edgeDeg'], half + strip['edgeDeg'], d)
        field = np.maximum(field, along * across)
    grain = value_noise(np.stack([around[:, 0] * 2.5, around[:, 1] * 2.5, ls / Tn['streakM']], 1), seed + 23) - 0.5
    patch = value_noise(np.stack([around[:, 0] * 0.9, around[:, 1] * 0.9, ls / Tn['patchM']], 1), seed + 29) - 0.5
    bark = Tn['bark'] * (1 + 2 * Tn['streak'] * grain) * (1 + 2 * Tn['patch'] * patch)
    # The bark's lip round a strip is a little darker; the bare wood is lighter and more even.
    lip = 4 * field * (1 - field)
    tone = (bark * (1 - Tn['lipDark'] * lip)) * (1 - field) + Tn['bare'] * (1 + Tn['streak'] * grain) * field
    masks(limb, np.clip(tone, Tn['least'], Tn['most']), field)
    bark_parts = [limb]
    ends = []
    k = sides + 1
    first = limb['pos'][:sides]
    ends.append(masks(face_of(first, -limb['T'][0], N['faceTileM'], -E['hollowM']), Tn['endFace']))
    last = limb['pos'][-k:-1]
    ends.append(masks(face_of(last, limb['T'][-1], N['faceTileM'], 0.0), Tn['endFace']))
    # The stubs.
    for q, stub in enumerate(N['stubs']):
        at = stub['at'] * s[-1]
        i = int(np.argmin(np.abs(s - at)))
        phi = np.radians(stub['side'])
        out = np.cos(phi) * limb['D'][i] + np.sin(phi) * limb['B'][i]
        along = limb['T'][i] * (1 if stub.get('toFoot', False) else -1)
        lean = np.radians(stub['lean'])
        axis = unit(np.cos(lean) * along + np.sin(lean) * out)
        m = int(stub['rings'])
        u = np.linspace(0, 1, m)
        base = P[i] + out * R[i] * stub['sunk']
        # It bends a little toward level as it goes.
        bend = stub.get('bendM', 0.0)
        side_way = unit(np.cross(axis, np.array([0.0, 1.0, 0.0])))
        up_way = np.cross(side_way, axis)
        Q = base[None, :] + axis[None, :] * (u * stub['lengthM'])[:, None] + up_way[None, :] * (bend * u * u)[:, None]
        Rq = stub['radiusM'][0] + (stub['radiusM'][1] - stub['radiusM'][0]) * u
        sq = u * stub['lengthM']
        st_sides = int(stub['sides'])
        jagq = stub['jagM'] * (hash01(np.arange(st_sides + 1) % st_sides, q + 1, 0, seed + 31) - 0.5) * 2
        # A tube is drawn from its torn end: turn the line round, so that the ragged ring is the first.
        tb = tube(Q[::-1], Rq[::-1], sq, N, st_sides, seed + 37 + q, 1.0, B['vPerM'], jagq)
        f = 1 - smooth(stub['bareM'] * 0.7, stub['bareM'] * 1.3, tb['s'])
        g = value_noise(np.stack([np.cos(tb['phi']) * 2.5, np.sin(tb['phi']) * 2.5, tb['s'] / Tn['streakM']], 1), seed + 41 + q) - 0.5
        masks(tb, np.clip(Tn['bark'] * (1 + 2 * Tn['streak'] * g) * (1 - f) + Tn['bare'] * f, Tn['least'], Tn['most']), f)
        bark_parts.append(tb)
        ends.append(masks(face_of(tb['pos'][:st_sides], -tb['T'][0], N['faceTileM'], -stub['hollowM']), Tn['endFace']))
    return {N['bark']: join(bark_parts), N['endsMaterial']: join(ends)}


def do_file(src, dst, N):
    doc, blob = read_glb(src)
    if MARK in doc.get('asset', {}).get('extras', {}):
        raise SystemExit(f'{src}: this step has written the file already; give it the file as the bake laid it')
    centres, radii = laid_line(doc, blob, N['bark'])
    prims = build(centres, radii, N)
    out = write_glb(dst, doc, prims, N['take'])
    tris = sum(len(p['idx']) // 3 for p in prims.values())
    return tris, len(out), hashlib.sha256(out).hexdigest()


def make_sheet(src, dst, N):
    """The bare wood's colour sheet out of the folder's sheet of torn vine wood: the same fibres, greyer by `grey`
    (toward each point's own lightness), each channel times `cast` and `gain`, at `sizePx`."""
    from PIL import Image
    S = N['sheet']
    img = Image.open(src).convert('RGB')
    if img.size[0] != int(S['sizePx']):
        img = img.resize((int(S['sizePx']), int(S['sizePx'])), Image.LANCZOS)
    rgb = np.asarray(img).astype(np.float64) / 255.0
    light = rgb @ np.array([0.2126, 0.7152, 0.0722])
    out = (rgb + (light[:, :, None] - rgb) * S['grey']) * np.array(S['cast'])[None, None, :] * S['gain']
    step = 255.0 / (int(S['levels']) - 1)
    img = Image.fromarray(np.round(np.round(np.clip(out, 0, 1) * 255 / step) * step).astype(np.uint8), 'RGB')
    img.save(dst, format='PNG', optimize=False, compress_level=9)
    raw = open(dst, 'rb').read()
    return int(S['sizePx']), len(raw), hashlib.sha256(raw).hexdigest()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--from', dest='src', required=True, help='the folder of the laid file, as the bake wrote it')
    ap.add_argument('--out', required=True, help='the folder to write into (public/models/boardwalk of the tree)')
    ap.add_argument('--numbers', default=os.path.join(HERE, 'weather_branch.json'))
    ap.add_argument('--sheet-only', action='store_true')
    ap.add_argument('--file-only', action='store_true')
    ap.add_argument('--table', help='the table of the folder (models.json): its row for the written file is set')
    args = ap.parse_args()
    N = json.load(open(args.numbers))
    os.makedirs(args.out, exist_ok=True)
    if os.path.abspath(args.src) == os.path.abspath(args.out) and not args.sheet_only:
        raise SystemExit('--from and --out are one folder: the step reads the file as it was laid and writes beside it, never over it')
    wrote = None
    if not args.sheet_only:
        tris, size, sha = do_file(os.path.join(args.src, N['file']), os.path.join(args.out, N['file']), N)
        wrote = (tris, size)
        print(f"{N['file']}: {tris} triangles, {size} bytes, sha256 {sha}")
    if not args.file_only:
        S = N['sheet']
        folder = args.out if os.path.exists(os.path.join(args.out, S['from'])) else args.src
        side, size, sha = make_sheet(os.path.join(folder, S['from']), os.path.join(args.out, S['file']), N)
        print(f"{S['file']}: {side} x {side} px, {size} bytes, sha256 {sha}")
    if args.table:
        table = json.load(open(args.table))
        if wrote:
            for part in table['parts']:
                if part['file'] == N['file']:
                    part['triangles'], part['bytes'] = wrote
        M = N['maps']
        of = table['maps'][N['bark']]
        table.setdefault('mapsByFile', {})[N['file']] = {N['bark']: {
            'colour': M['colour'], 'normal': of['normal'], 'height': of['height'],
            'second': {'colour': N['sheet']['file'], 'normal': M['secondNormal']}}}
        with open(args.table, 'w') as f:
            f.write(json.dumps(table, indent=1))
        print(f'{args.table}: row set')


if __name__ == '__main__':
    sys.exit(main())
