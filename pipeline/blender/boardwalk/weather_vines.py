#!/usr/bin/env python3
"""
weather_vines.py: a step on the laid file of the boardwalk's hanging vines (`lianas.glb`), no bake run (no Blender, no bpy).

    python3 pipeline/blender/boardwalk/weather_vines.py --from <folder of the laid file> --out <folder> [--table <models.json>]

The bake laid each hanging vine as three even tubes wound nine times round one line, which a reader of
`boardwalk.test` took for a rope ("yellow patterned cords like rope or snakes"). This step reads the file as it
was laid and writes it again, the same vines at the same places, each as wood (kit/04-LOOK.md, point 6: "Woody
stems with bark ... in many thicknesses"):

- of each three, one becomes the stem: it follows the middle line of the three, thicker, its girth uneven along
  its length, knotted here and there; one becomes a thinner vine that climbs round the stem in a few slow turns
  and leaves it for a stretch; one becomes a thin creeper that hangs free beside them. Thickness, turns, the
  side-to-side wander of each and where the knots sit are drawn for each three by itself: no two are alike.
  Both ends of every vine stay where the bake put them (the wander is nought at the ends).
- the single thick vines that climb the trunks keep their lines; their normals are made round the tube.
- every tube is one skin (the bake's were cut ring by ring), with normals round it and a tangent round it;
- the look's masks are laid anew (COLOR_0: red where moss gathers, in patches on the side that looks up and near
  the water; green, wet, near the water; blue, open, 1) and each vine carries a tone of its own (`_TONE`,
  src/world/surfaces.ts, TONE_ATTRIBUTE), darker where it is old and in bands along it.

The written file names for its one surface the trunks' bark (`wears` of the numbers' file), as the thick vines of
the curtain do: the look gives bark no bright rim against the sun, and the laid vines' gold edge was half of
what read as rope. No row of the look is changed.

With `--table <models.json>` it sets the file's row (`triangles`, `bytes`, `materials`) and, under `mapsByFile`,
names for the file's one surface the sheets the numbers' file names: sheets that lie in the folder already. It
makes no sheet.

The numbers' `among` names files in which the vines are one shape among others (a trunk with its moss, its vines
and its fungi; the deputy's note n4637). Of such a file only the vines' shape is written anew: every other shape
keeps its bytes. Its vines are single stems that climb the bark or hang from a limb; each keeps its line and its
girth along the length, made uneven and knotted as a stem's is, and wears the bark of its own trunk (the same
surface and so the same sheets as the trunk beside it). With `--table` the row of each such file is set in the
table its own row of `among` names, beside the first table.

The numbers' `each` gives one vine of the file, by its number in the laid order, numbers of its own in the place
of the file's (the lead's ruling of 3:32 PM MT, Dec 12, 2026, on the vine that hangs before the trunk right of the
middle of `boardwalk.test`: "mend the right vine's blurred see-through band"). Every other vine is made as before.

Take 3 (the reader's lines in the deputy's note n4726: the vines "lost" their "twist"; one read "as a hose or
pipe", one as "a flat pale featureless ribbon"; the aim "round 4's weight and dark woody tone with main's twist
and crisp edge"). With the numbers' `twine`, of each three the stem and a second strand nearly as thick wind
round each other, a turn every `turnEveryM`, lying against each other and parting here and there so that what is
behind shows between them; there is no climber; the creeper hangs by them as before. With `twine` among the
numbers of `amongStem`, each stem of a trunk's vines is such a pair too, at the laid girth shared between the
two. The numbers' `hang` lets one vine (by `each`) hang aside of its laid line from a share of its length on:
its hung end stays where the bake put it, its lower end comes down to the water `driftM` aside.

Nothing here is drawn from a clock or from a generator of the machine: every draw is a hash of whole numbers
with the seed of the numbers' file. A file that this step has written says so in `asset.extras`, and the step
will not read such a file again. It prints the file's triangles, bytes and sha256.
"""
import argparse
import hashlib
import json
import os
import struct
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))

MARK = 'weatherVines'


# ---------------------------------------------------------------- the file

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
    out = out.astype(np.float64) if a['componentType'] == 5126 else out.astype(np.int64)
    if a.get('normalized'):
        out = out / {5123: 65535.0, 5121: 255.0}[a['componentType']]
    return out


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


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- draws without a generator

def draw(seed, *whole):
    """One number from 0 to under 1 for a row of whole numbers."""
    w = list(whole) + [0, 0, 0]
    return float(hash01(np.array([w[0]]), np.array([w[1]]), np.array([w[2]]), seed)[0])


def between(lo_hi, x):
    return lo_hi[0] + (lo_hi[1] - lo_hi[0]) * x


def wave(s, cell_m, seed, lane):
    """A smooth line from 0 to 1 along a length in metres, its bends `cell_m` apart."""
    q = np.asarray(s, dtype=np.float64) / cell_m
    f = np.floor(q)
    t = q - f
    t = t * t * (3 - 2 * t)
    i = f.astype(np.int64)
    a = hash01(i, np.full_like(i, lane), np.zeros_like(i), seed)
    b = hash01(i + 1, np.full_like(i, lane), np.zeros_like(i), seed)
    return a + (b - a) * t


# ---------------------------------------------------------------- reading the laid tubes

def strands_of(pos, idx):
    """The tubes of the laid file: each a run of pieces of two rings, the end ring of one lying on the start ring of the next."""
    n = len(pos)
    parent = np.arange(n)

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    tri = idx.reshape(-1, 3)
    for a, b in np.concatenate([tri[:, [0, 1]], tri[:, [1, 2]]]):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[max(ra, rb)] = min(ra, rb)
    root = np.array([find(i) for i in range(n)])
    cuts = np.flatnonzero(np.diff(root) != 0) + 1
    starts = np.concatenate([[0], cuts])
    ends = np.concatenate([cuts, [n]])
    pieces = []
    for s, e in zip(starts, ends):
        k = (e - s) // 2
        if (e - s) != 2 * k or not np.all(root[s:e] == root[s]):
            raise SystemExit('the laid file is not made of pieces of two rings: this step does not know it')
        a, b = pos[s:s + k], pos[s + k:e]
        ca, cb = a[:k - 1].mean(0), b[:k - 1].mean(0)
        pieces.append((s, e, k, ca, cb, np.linalg.norm(a[:k - 1] - ca, axis=1).mean(), np.linalg.norm(b[:k - 1] - cb, axis=1).mean()))
    out, cur = [], [pieces[0]]
    for a, b in zip(pieces[:-1], pieces[1:]):
        if a[2] == b[2] and np.linalg.norm(a[4] - b[3]) < 2e-3:
            cur.append(b)
        else:
            out.append(cur)
            cur = [b]
    out.append(cur)
    strands = []
    for c in out:
        centres = np.array([p[3] for p in c] + [c[-1][4]])
        radii = np.array([p[5] for p in c] + [c[-1][6]])
        strands.append({'k': c[0][2], 'centres': centres, 'radii': radii})
    return strands


# ---------------------------------------------------------------- making a tube

def frames_of(line):
    """A frame carried along a line without a twist of its own: for each point the way along and two ways across."""
    t = np.gradient(line, axis=0)
    t /= np.maximum(np.linalg.norm(t, axis=1), 1e-9)[:, None]
    first = np.array([1.0, 0.0, 0.0]) if abs(t[0][0]) < 0.9 else np.array([0.0, 0.0, 1.0])
    n1 = np.cross(t[0], first)
    n1 /= np.linalg.norm(n1)
    a = [n1]
    for i in range(1, len(line)):
        v = a[-1] - t[i] * np.dot(a[-1], t[i])
        a.append(v / max(np.linalg.norm(v), 1e-9))
    a = np.array(a)
    return t, a, np.cross(t, a)


def finer_line(line, times):
    """The line with `times` points for each stretch, rounded through its points (Catmull and Rom's curve)."""
    if times <= 1:
        return line.copy()
    p = np.concatenate([[2 * line[0] - line[1]], line, [2 * line[-1] - line[-2]]])
    out = []
    for i in range(len(line) - 1):
        p0, p1, p2, p3 = p[i], p[i + 1], p[i + 2], p[i + 3]
        for j in range(times):
            u = j / times
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u ** 3))
    out.append(line[-1])
    return np.array(out)


def lengths_of(line):
    return np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))])


def tube(line, radius, sides, v_per_m, u_turns=1.0):
    """One skin round a line: rings of `sides` + 1 points (the first and the last of a ring at one place, for the sheet's seam)."""
    t, a, b = frames_of(line)
    s = lengths_of(line)
    ang = np.arange(sides + 1) / sides * 2 * np.pi
    ring = np.cos(ang)[None, :, None] * a[:, None, :] + np.sin(ang)[None, :, None] * b[:, None, :]
    pos = line[:, None, :] + radius[:, None, None] * ring
    # The skin's normal: round the tube, leaned by the tube's taper.
    step = np.maximum(np.gradient(s), 1e-6)
    slope = np.gradient(radius) / step
    nor = ring - slope[:, None, None] * t[:, None, :]
    nor /= np.maximum(np.linalg.norm(nor, axis=2), 1e-9)[:, :, None]
    tan_dir = -np.sin(ang)[None, :, None] * a[:, None, :] + np.cos(ang)[None, :, None] * b[:, None, :]
    # v falls along the tube, so the sheet's other way runs against the line: the hand of the frame follows.
    hand = np.sign(np.einsum('rsk,rk->rs', np.cross(nor, tan_dir), -t))
    hand[hand == 0] = 1.0
    tan = np.concatenate([tan_dir, hand[:, :, None]], axis=2)
    uv = np.stack([np.broadcast_to(np.arange(sides + 1) / sides * u_turns, (len(line), sides + 1)), np.broadcast_to((1 - s * v_per_m)[:, None], (len(line), sides + 1))], axis=2)
    rings, k = len(line), sides + 1
    i = np.arange(rings - 1)[:, None] * k + np.arange(sides)[None, :]
    idx = np.stack([i, i + 1, i + k + 1, i, i + k + 1, i + k], axis=2).reshape(-1)
    along = np.broadcast_to(s[:, None], (rings, k)).reshape(-1)
    return {'pos': pos.reshape(-1, 3), 'nor': nor.reshape(-1, 3), 'tan': tan.reshape(-1, 4), 'uv': uv.reshape(-1, 2), 'idx': idx, 'along': along}


# ---------------------------------------------------------------- the vines

def girth(s, base, N, seed, lane):
    """A stem's radius along its length: uneven, with knots, closed at both ends."""
    G = N['girth']
    r = base * (1 + G['swell'] * (wave(s, G['swellM'], seed, lane) - 0.5) * 2 + G['ripple'] * (wave(s, G['rippleM'], seed, lane + 1) - 0.5) * 2)
    # Knots: one place in each stretch of `knotEveryM`, where a draw says so.
    cell = np.floor(s / G['knotEveryM']).astype(np.int64)
    has = hash01(cell, np.full_like(cell, lane + 2), np.zeros_like(cell), seed) < G['knotShare']
    where = (cell + 0.25 + 0.5 * hash01(cell, np.full_like(cell, lane + 3), np.zeros_like(cell), seed)) * G['knotEveryM']
    r = r * (1 + has * G['knot'] * np.exp(-((s - where) / G['knotM']) ** 2))
    close = smooth(0, G['closeM'], s) * smooth(0, G['closeM'], s[-1] - s)
    return r * np.maximum(close, 0.0)


def side_wander(s, amp, cell_m, seed, lane):
    """Two numbers a point, metres to each side of a line: nought at both ends."""
    env = np.clip(np.sin(np.pi * s / s[-1]), 0, 1) ** 0.7
    return np.stack([(wave(s, cell_m, seed, lane) - 0.5) * 2 * amp * env, (wave(s, cell_m, seed, lane + 1) - 0.5) * 2 * amp * env], axis=1)


def pair(mid, r_first, r_second, W, seed, lane):
    """Two woody strands wound round one middle line and round each other (the numbers' `twine`): a turn every
    `turnEveryM`, the two lying against each other (`sink` of the sum of their radii between their middles) and
    parting here and there by up to `partM`, so that light shows between them. The thicker one moves the less
    from the middle line. At both ends the two meet the middle line."""
    ss = lengths_of(mid)
    _, sa, sb = frames_of(mid)
    turns = ss[-1] / between(W['turnEveryM'], draw(seed, lane, 6)) * (1 if draw(seed, lane, 7) < 0.5 else -1)
    phase = 2 * np.pi * (draw(seed, lane, 8) + turns * ss / ss[-1] + W['turnWander'] * (wave(ss, W['turnWanderM'], seed, lane + 31) - 0.5))
    part = between(W['partM'], draw(seed, lane, 10)) * smooth(W['partAt'][0], W['partAt'][1], wave(ss, W['partEveryM'], seed, lane + 32))
    apart = ((r_first + r_second) * W['sink'] + part) * smooth(0, W['endM'], ss) * smooth(0, W['endM'], ss[-1] - ss)
    way = np.cos(phase)[:, None] * sa + np.sin(phase)[:, None] * sb
    share = r_second / np.maximum(r_first + r_second, 1e-9)
    return mid - (apart * share)[:, None] * way, mid + (apart * (1 - share))[:, None] * way


def three(group, g, N, seed, water_y):
    """Three laid tubes round one line, made a stem, a climber and a creeper."""
    m0 = (group[0]['centres'] + group[1]['centres'] + group[2]['centres']) / 3
    laid_r = float(np.median(np.concatenate([x['radii'] for x in group])))
    lane = 100 * (g + 1)
    S, C, K = N['stem'], N['climber'], N['creeper']
    out = []
    H = N.get('hang')
    if H and any(H['driftM']):
        # Take 3: a vine may hang aside of its laid line (`hang`: driftM the way its lower end goes, x and z, and
        # `from` the share of its length, from the end it hangs by, where the drift begins). Its hung end stays.
        share = lengths_of(m0) / lengths_of(m0)[-1]
        if m0[0][1] < m0[-1][1]:
            share = 1 - share
        m0 = m0 + smooth(H['from'], 1, share)[:, None] * np.array([H['driftM'][0], 0, H['driftM'][1]])

    # The stem.
    line = finer_line(m0, S['finer'])
    s = lengths_of(line)
    _, a, b = frames_of(line)
    w = side_wander(s, between(S['wanderM'], draw(seed, lane, 1)), between(S['wanderEveryM'], draw(seed, lane, 2)), seed, lane + 10)
    stem_line = line + w[:, :1] * a + w[:, 1:] * b
    stem_base = max(laid_r * between(S['thick'], draw(seed, lane, 3)), S['thinnestM'])
    stem_r = girth(lengths_of(stem_line), stem_base, N, seed, lane + 20)
    W = N.get('twine')
    if W:
        # Take 3: the stem and the second strand wind round each other; no climber.
        second_r = girth(lengths_of(stem_line), stem_base * between(W['second'], draw(seed, lane, 5)), N, seed, lane + 30)
        first_line, second_line = pair(stem_line, stem_r, second_r, W, seed, lane)
        out.append((tube(first_line, stem_r, S['sides'], N['vPerM']), draw(seed, lane, 4)))
        out.append((tube(second_line, second_r, S['sides'], N['vPerM']), draw(seed, lane, 12)))
    else:
        out.append((tube(stem_line, stem_r, S['sides'], N['vPerM']), draw(seed, lane, 4)))

    # The climber: round the stem in a few slow turns, off it for a stretch.
    ss = lengths_of(stem_line)
    _, sa, sb = frames_of(stem_line)
    climb_base = stem_base * between(C['thick'], draw(seed, lane, 5))
    climb_r = girth(ss, climb_base, N, seed, lane + 30)
    turns = between(C['turns'], draw(seed, lane, 6)) * (1 if draw(seed, lane, 7) < 0.5 else -1)
    phase = 2 * np.pi * (draw(seed, lane, 8) + turns * ss / ss[-1] + C['turnWander'] * (wave(ss, C['turnWanderM'], seed, lane + 31) - 0.5))
    lift_at = between([0.2, 0.8], draw(seed, lane, 9)) * ss[-1]
    lift = between(C['liftM'], draw(seed, lane, 10)) * np.exp(-((ss - lift_at) / between(C['liftLongM'], draw(seed, lane, 11))) ** 2)
    hug = stem_r + climb_r * C['sink'] + lift
    hug = hug * smooth(0, 0.3, ss) * smooth(0, 0.3, ss[-1] - ss)  # the ends meet the stem's
    climb_line = stem_line + hug[:, None] * (np.cos(phase)[:, None] * sa + np.sin(phase)[:, None] * sb)
    if not W:
        out.append((tube(climb_line, climb_r, C['sides'], N['vPerM']), draw(seed, lane, 12)))

    # The creeper: thin, free beside them.
    line = finer_line(m0, K['finer'])
    s = lengths_of(line)
    _, a, b = frames_of(line)
    w = side_wander(s, between(K['wanderM'], draw(seed, lane, 13)), between(K['wanderEveryM'], draw(seed, lane, 14)), seed, lane + 40)
    lean = between(K['leanM'], draw(seed, lane, 15)) * np.clip(np.sin(np.pi * s / s[-1]), 0, 1)
    turn = 2 * np.pi * draw(seed, lane, 16)
    creep_line = line + (w[:, :1] + lean[:, None] * np.cos(turn)) * a + (w[:, 1:] + lean[:, None] * np.sin(turn)) * b
    creep_r = girth(lengths_of(creep_line), max(stem_base * between(K['thick'], draw(seed, lane, 17)), K['thinnestM']), N, seed, lane + 50)
    out.append((tube(creep_line, creep_r, K['sides'], N['vPerM']), draw(seed, lane, 18) * N['tone']['creeper']))
    return out


def single(strand, N, uneven=None, seed=0, lane=0):
    """A single thick vine keeps its line and its girth: one skin, normals round it. Where `uneven` is given
    (the numbers of a file under `among`), the line is drawn finer and the girth swells, ripples and knots."""
    line = strand['centres']
    r = strand['radii'].copy()
    if uneven is None:
        return tube(line, r, strand['k'] - 1, N['vPerM'])
    s0 = lengths_of(line)
    fine = finer_line(line, uneven['finer'])
    s = lengths_of(fine)
    laid = np.interp(s / s[-1], s0 / s0[-1], r)
    G = dict(N['girth'], closeM=1e-9)  # the laid girth closes its own ends
    W = uneven.get('twine')
    if not W:
        return tube(fine, np.maximum(laid, 0.0) * girth(s, uneven['thick'], dict(N, girth=G), seed, lane), uneven['sides'], N['vPerM'])
    # Take 3: the one stem as two strands wound round each other along the laid line.
    r_first = np.maximum(laid, 0.0) * girth(s, uneven['thick'], dict(N, girth=G), seed, lane)
    r_second = np.maximum(laid, 0.0) * girth(s, uneven['thick'] * between(W['second'], draw(seed, lane, 5)), dict(N, girth=G), seed, lane + 7)
    first_line, second_line = pair(fine, r_first, r_second, W, seed, lane)
    return [tube(first_line, r_first, uneven['sides'], N['vPerM']), tube(second_line, r_second, uneven['sides'], N['vPerM'])]


def dress(t, own, lane, N, seed, water_y):
    """The masks and the tone of one tube."""
    M, T = N['masks'], N['tone']
    pos, nor, along = t['pos'], t['nor'], t['along']
    over = pos[:, 1] - water_y
    patch = wave(along, M['mossPatchM'], seed, lane + 60)
    up = np.clip(nor[:, 1], 0, 1)
    near = 1 - smooth(M['mossNearWaterM'][0], M['mossNearWaterM'][1], over)
    moss = smooth(M['mossFrom'], M['mossFrom'] + 0.15, patch * (0.55 + 0.45 * up) + M['mossNearWater'] * near)
    wet = np.clip(M['wet'] + (1 - M['wet']) * (1 - smooth(M['wetNearWaterM'][0], M['wetNearWaterM'][1], over)), 0, 1)
    t['col'] = np.stack([moss, wet, np.ones_like(moss), np.ones_like(moss)], axis=1)
    base = between(T['own'], own)
    band = 1 + T['band'] * (wave(along, T['bandM'], seed, lane + 61) - 0.5) * 2
    fine = 1 + T['fine'] * (wave(along + 3.0 * t['uv'][:, 0], T['fineM'], seed, lane + 62) - 0.5) * 2
    t['tone'] = np.clip(base * band * fine, T['clamp'][0], T['clamp'][1])
    return t


def write_glb(path, doc, p, take, wears=None):
    doc = json.loads(json.dumps(doc))
    views, accs, chunks = [], [], []
    at = 0

    def put(data, kind, count_type, target, normalized=False, bounds=False):
        nonlocal at
        raw = np.ascontiguousarray(data).tobytes()
        pad = (-len(raw)) % 4
        views.append({'buffer': 0, 'byteLength': len(raw), 'byteOffset': at, 'target': target})
        acc = {'bufferView': len(views) - 1, 'componentType': kind, 'count': int(data.shape[0]), 'type': count_type}
        if normalized:
            acc['normalized'] = True
        if bounds:
            acc['max'] = [float(v) for v in data.max(0)]
            acc['min'] = [float(v) for v in data.min(0)]
        accs.append(acc)
        chunks.append(raw + b'\0' * pad)
        at += len(raw) + pad
        return len(accs) - 1

    prim = doc['meshes'][0]['primitives'][0]
    prim['attributes'] = {
        'POSITION': put(p['pos'].astype('<f4'), 5126, 'VEC3', 34962, bounds=True),
        'NORMAL': put(p['nor'].astype('<f4'), 5126, 'VEC3', 34962),
        'TEXCOORD_0': put(p['uv'].astype('<f4'), 5126, 'VEC2', 34962),
        'TANGENT': put(p['tan'].astype('<f4'), 5126, 'VEC4', 34962),
        'COLOR_0': put(np.round(np.clip(p['col'], 0, 1) * 65535).astype('<u2'), 5123, 'VEC4', 34962, normalized=True),
        '_TONE': put(p['tone'].astype('<f4').reshape(-1), 5126, 'SCALAR', 34962),
    }
    prim['indices'] = put(p['idx'].astype('<u4').reshape(-1), 5125, 'SCALAR', 34963)
    doc['accessors'] = accs
    doc['bufferViews'] = views
    doc['buffers'] = [{'byteLength': at}]
    doc.setdefault('asset', {}).setdefault('extras', {})[MARK] = take
    if wears:
        # The surface's name, and the names that carry it after a colon.
        was = doc['materials'][prim['material']]['name']
        doc['materials'][prim['material']]['name'] = wears
        for thing in doc['meshes'] + doc['nodes']:
            if thing.get('name', '').endswith(':' + was):
                thing['name'] = thing['name'][:-len(was)] + wears
    text = json.dumps(doc, separators=(',', ':')).encode('utf-8')
    text += b' ' * ((-len(text)) % 4)
    body = b''.join(chunks)
    out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(text) + 8 + len(body)) + struct.pack('<I', len(text)) + b'JSON' + text + struct.pack('<I', len(body)) + b'BIN\0' + body
    with open(path, 'wb') as f:
        f.write(out)
    return out


def write_among(path, doc, blob, mesh_i, p, take, wears):
    """Writes the file again with one shape made anew: every other shape keeps its bytes."""
    doc = json.loads(json.dumps(doc))
    prim = doc['meshes'][mesh_i]['primitives'][0]
    gone = set(prim['attributes'].values()) | {prim['indices']}
    for mi, mesh in enumerate(doc['meshes']):
        for pr in mesh['primitives']:
            if pr is prim:
                continue
            if gone & (set(pr['attributes'].values()) | {pr.get('indices')}):
                raise SystemExit(f'{path}: another shape shares the numbers of the vines')
    old_acc, old_views = doc['accessors'], doc['bufferViews']
    keep_acc = [i for i in range(len(old_acc)) if i not in gone]
    keep_views = sorted({old_acc[i]['bufferView'] for i in keep_acc})
    if {old_acc[i]['bufferView'] for i in gone} & set(keep_views):
        raise SystemExit(f'{path}: the vines share a run of bytes with another shape')
    views, accs, chunks = [], [], []
    at = 0
    view_at = {}
    for vi in keep_views:
        v = old_views[vi]
        raw = blob[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
        pad = (-len(raw)) % 4
        view_at[vi] = len(views)
        views.append(dict(v, byteOffset=at))
        chunks.append(raw + b'\0' * pad)
        at += len(raw) + pad
    acc_at = {}
    for i in keep_acc:
        acc_at[i] = len(accs)
        accs.append(dict(old_acc[i], bufferView=view_at[old_acc[i]['bufferView']]))
    for mesh in doc['meshes']:
        for pr in mesh['primitives']:
            if pr is prim:
                continue
            pr['attributes'] = {k: acc_at[v] for k, v in pr['attributes'].items()}
            if 'indices' in pr:
                pr['indices'] = acc_at[pr['indices']]

    def put(data, kind, count_type, target, normalized=False, bounds=False):
        nonlocal at
        raw = np.ascontiguousarray(data).tobytes()
        pad = (-len(raw)) % 4
        views.append({'buffer': 0, 'byteLength': len(raw), 'byteOffset': at, 'target': target})
        acc = {'bufferView': len(views) - 1, 'componentType': kind, 'count': int(data.shape[0]), 'type': count_type}
        if normalized:
            acc['normalized'] = True
        if bounds:
            acc['max'] = [float(v) for v in data.max(0)]
            acc['min'] = [float(v) for v in data.min(0)]
        accs.append(acc)
        chunks.append(raw + b'\0' * pad)
        at += len(raw) + pad
        return len(accs) - 1

    prim['attributes'] = {
        'POSITION': put(p['pos'].astype('<f4'), 5126, 'VEC3', 34962, bounds=True),
        'NORMAL': put(p['nor'].astype('<f4'), 5126, 'VEC3', 34962),
        'TEXCOORD_0': put(p['uv'].astype('<f4'), 5126, 'VEC2', 34962),
        'TANGENT': put(p['tan'].astype('<f4'), 5126, 'VEC4', 34962),
        'COLOR_0': put(np.round(np.clip(p['col'], 0, 1) * 65535).astype('<u2'), 5123, 'VEC4', 34962, normalized=True),
        '_TONE': put(p['tone'].astype('<f4').reshape(-1), 5126, 'SCALAR', 34962),
    }
    prim['indices'] = put(p['idx'].astype('<u4').reshape(-1), 5125, 'SCALAR', 34963)
    doc['accessors'] = accs
    doc['bufferViews'] = views
    doc['buffers'] = [{'byteLength': at}]
    doc.setdefault('asset', {}).setdefault('extras', {})[MARK] = take
    if wears:
        # The vines take the surface of that name where the file has one (the trunk's own bark); their old
        # surface, worn by nothing now, leaves the file.
        was_i = prim['material']
        was = doc['materials'][was_i]['name']
        has = [i for i, m in enumerate(doc['materials']) if m['name'] == wears]
        others = [pr for mesh in doc['meshes'] for pr in mesh['primitives'] if pr is not prim and pr.get('material') == was_i]
        if has and not others:
            prim['material'] = has[0]
            del doc['materials'][was_i]
            for mesh in doc['meshes']:
                for pr in mesh['primitives']:
                    if pr.get('material', -1) > was_i:
                        pr['material'] -= 1
            label = '.vines:' + wears
        elif has:
            prim['material'] = has[0]
            label = '.vines:' + wears
        else:
            doc['materials'][was_i]['name'] = wears
            label = ':' + wears
        for thing in [doc['meshes'][mesh_i]] + [n for n in doc['nodes'] if n.get('mesh') == mesh_i]:
            if thing.get('name', '').endswith(':' + was):
                thing['name'] = thing['name'][:-len(was) - 1] + label
    text = json.dumps(doc, separators=(',', ':')).encode('utf-8')
    text += b' ' * ((-len(text)) % 4)
    body = b''.join(chunks)
    out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(text) + 8 + len(body)) + struct.pack('<I', len(text)) + b'JSON' + text + struct.pack('<I', len(body)) + b'BIN\0' + body
    with open(path, 'wb') as f:
        f.write(out)
    return out, sorted({m['name'] for m in doc['materials']}), sum(doc['accessors'][pr['indices']]['count'] // 3 for mesh in doc['meshes'] for pr in mesh['primitives'])


def do_among(src, dst, N, row, nth):
    """A file in which the vines are one shape among others: that shape anew, the others as they lay."""
    doc, blob = read_glb(src)
    if MARK in doc.get('asset', {}).get('extras', {}):
        raise SystemExit(f'{src}: this step has written the file already; give it the file as the bake laid it')
    found = [mi for mi, mesh in enumerate(doc['meshes']) if any(doc['materials'][pr['material']]['name'] == N['material'] for pr in mesh['primitives'])]
    if len(found) != 1 or len(doc['meshes'][found[0]]['primitives']) != 1:
        raise SystemExit(f"{src}: the step knows the file's vines as one mesh of one surface, {N['material']}")
    prim = doc['meshes'][found[0]]['primitives'][0]
    pos = accessor(doc, blob, prim['attributes']['POSITION'])
    idx = accessor(doc, blob, prim['indices']).reshape(-1)
    strands = strands_of(pos, idx)
    seed, water_y = int(N['seed']), float(N['waterY'])
    U = N['amongStem']
    tubes = []
    for g, st in enumerate(strands):
        lane = 100000 * (nth + 1) + 100 * (g + 1)
        made = single(st, N, U, seed, lane + 20)
        for j, t in enumerate(made if isinstance(made, list) else [made]):
            tubes.append(dress(t, draw(seed, lane, 19 + j), lane + 90 + 3 * j, dict(N, tone=dict(N['tone'], own=U['tone'], clamp=U.get('clamp', N['tone']['clamp']))), seed, water_y))
    p = {}
    base = 0
    parts = {k: [] for k in ('pos', 'nor', 'tan', 'uv', 'col', 'tone', 'idx')}
    for t in tubes:
        for k in ('pos', 'nor', 'tan', 'uv', 'col', 'tone'):
            parts[k].append(t[k])
        parts['idx'].append(t['idx'] + base)
        base += len(t['pos'])
    for k, v in parts.items():
        p[k] = np.concatenate(v)
    out, materials, tris = write_among(dst, doc, blob, found[0], p, N['take'], N.get('wears'))
    return tris, len(out), hashlib.sha256(out).hexdigest(), len(strands), materials


def own_numbers(N, g):
    """The numbers for the vine with the number `g` of the file (its place in the laid order, from 0): the file's
    numbers, with the rows that `each` gives that one vine laid over them, name by name. A vine without a row of
    `each` has the file's numbers as they stand."""
    row = N.get('each', {}).get(str(g))
    if row is None:
        return N
    out = dict(N)
    for name, value in row.items():
        if name == 'note':
            continue
        out[name] = dict(N[name], **value) if isinstance(value, dict) else value
    return out


def do_file(src, dst, N):
    doc, blob = read_glb(src)
    if MARK in doc.get('asset', {}).get('extras', {}):
        raise SystemExit(f'{src}: this step has written the file already; give it the file as the bake laid it')
    if len(doc['meshes']) != 1 or len(doc['meshes'][0]['primitives']) != 1:
        raise SystemExit(f'{src}: the step knows the file as one mesh of one surface')
    prim = doc['meshes'][0]['primitives'][0]
    if doc['materials'][prim['material']]['name'] != N['material']:
        raise SystemExit(f"{src}: its surface is not {N['material']}")
    pos = accessor(doc, blob, prim['attributes']['POSITION'])
    idx = accessor(doc, blob, prim['indices']).reshape(-1)
    strands = strands_of(pos, idx)
    seed, water_y = int(N['seed']), float(N['waterY'])
    tubes = []
    g = 0
    i = 0
    while i < len(strands):
        st = strands[i]
        same = i + 2 < len(strands) and all(strands[i + j]['k'] == st['k'] and len(strands[i + j]['centres']) == len(st['centres']) for j in (1, 2))
        near = same and all(np.linalg.norm(strands[i + j]['centres'][len(st['centres']) // 2] - st['centres'][len(st['centres']) // 2]) < N['threeWithinM'] for j in (1, 2))
        if near:
            Ng = own_numbers(N, g)
            for j, (t, own) in enumerate(three(strands[i:i + 3], g, Ng, seed, water_y)):
                tubes.append(dress(t, own, 100 * (g + 1) + 70 + 5 * j, Ng, seed, water_y))
            i += 3
        else:
            tubes.append(dress(single(st, N), draw(seed, 100 * (g + 1), 19), 100 * (g + 1) + 90, N, seed, water_y))
            i += 1
        g += 1
    p = {}
    base = 0
    parts = {k: [] for k in ('pos', 'nor', 'tan', 'uv', 'col', 'tone', 'idx')}
    for t in tubes:
        for k in ('pos', 'nor', 'tan', 'uv', 'col', 'tone'):
            parts[k].append(t[k])
        parts['idx'].append(t['idx'] + base)
        base += len(t['pos'])
    for k, v in parts.items():
        p[k] = np.concatenate(v)
    out = write_glb(dst, doc, p, N['take'], N.get('wears'))
    return len(p['idx']) // 3, len(out), hashlib.sha256(out).hexdigest(), g


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--from', dest='src', required=True, help='the folder of the laid file, as the bake wrote it')
    ap.add_argument('--out', required=True, help='the folder to write into (public/models/boardwalk of the tree)')
    ap.add_argument('--numbers', default=os.path.join(HERE, 'weather_vines.json'))
    ap.add_argument('--table', help='the table of the folder (models.json): its row for the written file is set')
    args = ap.parse_args()
    N = json.load(open(args.numbers))
    os.makedirs(args.out, exist_ok=True)
    if os.path.abspath(args.src) == os.path.abspath(args.out):
        raise SystemExit('--from and --out are one folder: the step reads the file as it was laid and writes beside it, never over it')
    tris, size, sha, groups = do_file(os.path.join(args.src, N['file']), os.path.join(args.out, N['file']), N)
    print(f"{N['file']}: {groups} vines, {tris} triangles, {size} bytes, sha256 {sha}")
    if args.table:
        table = json.load(open(args.table))
        for part in table['parts']:
            if part['file'] == N['file']:
                part['triangles'], part['bytes'] = tris, size
                if N.get('wears'):
                    part['materials'] = [N['wears']]
        if N.get('sheets'):
            table.setdefault('mapsByFile', {})[N['file']] = {N.get('wears', N['material']): dict(N['sheets'])}
        with open(args.table, 'w') as f:
            f.write(json.dumps(table, indent=1))
        print(f'{args.table}: rows set')
    for nth, row in enumerate(N.get('among', [])):
        tris, size, sha, groups, materials = do_among(os.path.join(args.src, row['file']), os.path.join(args.out, row['file']), N, row, nth)
        print(f"{row['file']}: {groups} vines, {tris} triangles, {size} bytes, sha256 {sha}")
        if args.table:
            path = os.path.join(os.path.dirname(os.path.abspath(args.table)), row['table'])
            table = json.load(open(path))
            for part in table['parts']:
                if part['file'] == row['file']:
                    part['triangles'], part['bytes'], part['materials'] = tris, size, materials
            with open(path, 'w') as f:
                f.write(json.dumps(table, indent=1))
            print(f"{row['table']}: row set")


if __name__ == '__main__':
    sys.exit(main())
