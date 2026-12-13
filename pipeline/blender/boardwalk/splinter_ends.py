#!/usr/bin/env python3
"""
splinter_ends.py: a step on the laid file of the cut curtain, no bake run (no Blender, no bpy).

    python3 pipeline/blender/boardwalk/splinter_ends.py --from <folder of the laid file> --out <folder> [--table <models.json>]

The reader's line on `boardwalk.look` beside its picture (the deputy's note n4726, Dec 12, 2026): the cut ends are
"bright saturated orange spiky tufts". The bake closed every cut end of a thick strand with a low cap and stood
short pegs all over it. The approved picture's cut end is torn: the wood is hollowed and dark within, and its
fibres stand in a ragged ring at the rim, lit at their tips.

It reads `vine-curtain-across-the-boardwalk.cut.glb` out of `--from`, as the bake laid it (the file must have the
sha256 the numbers name), and writes it into `--out` with the bare wood (`cut-vine-wood`) of the cut ends drawn
anew, in the shapes that have a cap of `cap.leastM` across or more:

- the cap becomes a hollow: from the laid rim, point for point where the bark ends, down into the strand by
  `cup.deepOfR` of its radius, rough with the fibre, its tone falling from `cup.toneRim` to `cup.toneDeep`;
- where the bake stood pegs (`collar.leastM` of radius or more) the pegs go and a collar of torn fibres stands in
  their stead: thin, tapered, three-sided, most at the rim and some within, leaning out a little and curling,
  a few of them long; each has a tone of its own, darker at its foot, and some are dark as torn bark is.

Every node keeps its name, its place and its turn, so every move of the cut keeps its numbers. Every other
shape of the file (the bark, the leaves, the chips, the curtain that stays, and the bare wood of the thin
strands) keeps its bytes: the step prints how many stretches of the buffer it carried over with the same sha256
and stops if one of them differs. The new shapes carry a tone a point (`_TONE`, as the vines' step and the
fungi's step write it).

Nothing here is drawn from a clock or from a generator of the machine: every draw is a hash of whole numbers
with the seed of the numbers' file.
"""
import argparse
import hashlib
import json
import os
import struct
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
MARK = 'splinterEnds'
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1'}
WIDTH = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def read_glb(path):
    raw = open(path, 'rb').read()
    if raw[:4] != b'glTF' or struct.unpack('<I', raw[4:8])[0] != 2:
        raise SystemExit(f'{path}: no binary glTF 2')
    jl = struct.unpack('<I', raw[12:16])[0]
    doc = json.loads(raw[20:20 + jl])
    bl = struct.unpack('<I', raw[20 + jl:24 + jl])[0]
    return doc, raw[28 + jl:28 + jl + bl], hashlib.sha256(raw).hexdigest()


def stretch(doc, blob, i):
    a = doc['accessors'][i]
    v = doc['bufferViews'][a['bufferView']]
    return blob[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]


def read(doc, blob, i):
    a = doc['accessors'][i]
    return np.frombuffer(stretch(doc, blob, i), dtype=KIND[a['componentType']]).reshape(a['count'], WIDTH[a['type']])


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


def pieces(pos, idx, weld=True):
    """The pieces of a shape that hang together (with `weld`, places that are one place count as one): a label a point."""
    par = np.arange(len(pos))

    def find(x):
        while par[x] != x:
            par[x] = par[par[x]]
            x = par[x]
        return x

    seen = {}
    for i, q in enumerate(map(tuple, np.round(pos, 5)) if weld else ()):
        if q in seen:
            par[find(i)] = find(seen[q])
        else:
            seen[q] = i
    for t in idx.reshape(-1, 3):
        par[find(t[0])] = find(t[1])
        par[find(t[2])] = find(t[1])
    return np.array([find(i) for i in range(len(pos))])


def finish(P, idx, toward, tan, uv, col, tone):
    """Faces turned to look toward `toward`, normals by the faces round each place, a tangent across each normal."""
    idx = np.array(idx, dtype=np.int64)
    cr = np.cross(P[idx[:, 1]] - P[idx[:, 0]], P[idx[:, 2]] - P[idx[:, 0]])
    keep = np.linalg.norm(cr, axis=1) > 1e-12
    idx, cr = idx[keep], cr[keep]
    if toward is not None:
        flip = (cr * (toward - P[idx].mean(1))).sum(1) < 0
        idx[flip] = idx[flip][:, [0, 2, 1]]
        cr[flip] *= -1
    _, place = np.unique(np.round(P, 6), axis=0, return_inverse=True)
    place = place.ravel()
    acc = np.zeros((place.max() + 1, 3))
    for c in range(3):
        np.add.at(acc, place[idx[:, c]], cr)
    nor = acc[place]
    ln = np.linalg.norm(nor, axis=1, keepdims=True)
    nor = np.where(ln > 1e-14, nor / np.maximum(ln, 1e-14), np.array([0.0, 1.0, 0.0]))
    t = tan - nor * (nor * tan).sum(1, keepdims=True)
    lt = np.linalg.norm(t, axis=1, keepdims=True)
    t = np.where(lt > 1e-6, t / np.maximum(lt, 1e-6), np.array([1.0, 0.0, 0.0]))
    return {'pos': P, 'nor': nor, 'uv': uv, 'tan': np.concatenate([t, np.ones((len(P), 1))], 1), 'col': col, 'tone': tone, 'idx': idx}


class Rim:
    """The laid rim of a cap: its middle, the way out of the strand, and how far and how high the rim lies at an angle."""

    def __init__(self, pts, out):
        self.out = out / np.linalg.norm(out)
        self.mid = pts.mean(0)
        h = np.array([1.0, 0.0, 0.0]) if abs(self.out[0]) < 0.9 else np.array([0.0, 1.0, 0.0])
        self.u = np.cross(self.out, h)
        self.u /= np.linalg.norm(self.u)
        self.v = np.cross(self.out, self.u)
        d = pts - self.mid
        ang = np.arctan2(d @ self.v, d @ self.u)
        order = np.argsort(ang)
        self.ang = ang[order]
        self.far = np.hypot(d @ self.u, d @ self.v)[order]
        self.high = (d @ self.out)[order]
        self.R = float(self.far.mean())

    def at(self, theta):
        t = (np.asarray(theta, dtype=np.float64) + np.pi) % (2 * np.pi) - np.pi
        return np.interp(t, self.ang, self.far, period=2 * np.pi), np.interp(t, self.ang, self.high, period=2 * np.pi)

    def across(self, theta):
        return np.cos(theta)[..., None] * self.u + np.sin(theta)[..., None] * self.v

    def round_(self, theta):
        return -np.sin(theta)[..., None] * self.u + np.cos(theta)[..., None] * self.v


def cup(rim, key, N):
    """The hollow of a cut end: rows from the laid rim down to its deepest place."""
    C, seed, tile = N['cup'], int(N['seed']), float(N['tileM'])
    around = max(int(C['aroundLeast']), int(round(2 * np.pi * rim.R / C['aroundM'])))
    rows = np.array(C['rows'], dtype=np.float64)
    deep = rim.R * (C['deepOfR'][0] + (C['deepOfR'][1] - C['deepOfR'][0]) * float(hash01(key, 1, 0, seed)))
    a = np.arange(around + 1)
    theta = 2 * np.pi * (a % around) / around
    far, high = rim.at(theta)
    S, A = np.meshgrid(rows, a % around, indexing='ij')
    inner = (S > 0) & (S < 1)
    rough = (hash01(A, np.round(S * 100), key + 11, seed) - 0.5) * inner
    streak = hash01(A // 2, 7, key + 13, seed) - 0.5
    r = far[None, :] * (1 - S) * (1 + C['roughAcross'] * rough)
    h = high[None, :] * (1 - S) - deep * (1 - (1 - S) ** C['bowl']) * (1 + C['streak'] * streak * inner) + C['roughDeepOfR'] * rim.R * rough
    P = rim.mid + r[..., None] * rim.across(theta)[None, :, :] + h[..., None] * rim.out
    tone = (C['toneRim'] + (C['toneDeep'] - C['toneRim']) * S ** C['toneBow']) * (1 + C['toneStreak'] * 2 * streak)
    open_ = 1 + (C['openDeep'] - 1) * S
    uv = np.stack([np.broadcast_to(a[None, :] / around * (2 * np.pi * rim.R / tile), S.shape), S * (rim.R / tile)], -1)
    cols = around + 1
    idx = []
    for i in range(len(rows) - 1):
        for j in range(around):
            g = lambda x, y: x * cols + y
            idx += [[g(i, j), g(i + 1, j), g(i + 1, j + 1)], [g(i, j), g(i + 1, j + 1), g(i, j + 1)]]
    n = P.reshape(-1, 3).shape[0]
    col = np.stack([np.zeros(n), np.zeros(n), open_.reshape(-1), np.ones(n)], 1)
    tan = np.broadcast_to(rim.across(theta)[None, :, :], P.shape).reshape(-1, 3)
    return finish(P.reshape(-1, 3), idx, rim.mid + rim.out * rim.R, tan, uv.reshape(-1, 2), col, tone.reshape(-1)), deep


def collar(rim, key, deep, N):
    """The torn fibres that stand at the rim of a cut end and within it."""
    L, C, seed, tile = N['collar'], N['cup'], int(N['seed']), float(N['tileM'])
    n = int(round(2 * np.pi * rim.R / L['everyM']))
    k = np.arange(n)
    u = lambda what: hash01(k, what, key + 17, seed)
    span = lambda pair, what: pair[0] + (pair[1] - pair[0]) * u(what)
    theta = 2 * np.pi * (k + L['jitter'] * (u(1) - 0.5)) / n
    far, high = rim.at(theta)
    within = u(2) < L['withinShare']
    long_ = (u(3) < L['longShare']) & ~within
    dark = (u(4) < L['darkShare']) & ~within
    f = np.where(within, span(L['withinAt'], 5), span(L['rimAt'], 5))
    foot = high * (1 - (1 - f)) - deep * (1 - f ** C['bowl']) - L['sinkOfR'] * rim.R
    length = rim.R * np.where(long_, span(L['longOfR'], 6), L['lengthOfR'][0] + (L['lengthOfR'][1] - L['lengthOfR'][0]) * u(6) ** 2)
    length = np.where(within, length * L['withinLength'], length) + (high - foot)
    wide = np.where(long_, span(L['wideM'], 7) * L['longWide'], span(L['wideM'], 7))
    lean = np.radians(np.where(within, span(L['withinLeanDeg'], 8), span(L['leanDeg'], 8)))
    side = np.radians(span(L['sideDeg'], 9))
    curl = span(L['curl'], 10)
    each = np.where(dark, span(L['toneDark'], 11), np.where(within, span(L['toneWithin'], 11), span(L['tone'], 11)))
    ac, ro = rim.across(theta), rim.round_(theta)
    way = np.cos(lean)[:, None] * rim.out + np.sin(lean)[:, None] * (np.cos(side)[:, None] * ac + np.sin(side)[:, None] * ro)
    way /= np.linalg.norm(way, axis=1, keepdims=True)
    base = rim.mid + (far * f)[:, None] * ac + foot[:, None] * rim.out
    along = np.array(L['stations'], dtype=np.float64)
    taper = np.array(L['taper'], dtype=np.float64)
    m = len(along)
    # Three corners at every station: two on the outer face, one inward.
    P = np.zeros((n, m, 3, 3))
    for s in range(m):
        q = base + (along[s] * length)[:, None] * way + (curl * length * along[s] ** 2)[:, None] * ac
        w = (wide * taper[s])[:, None]
        P[:, s, 0] = q + ro * w / 2
        P[:, s, 1] = q - ro * w / 2
        P[:, s, 2] = q - ac * w * L['thickOfWide']
    tone = np.broadcast_to((each[:, None] * (L['toneFoot'] + (L['toneTip'] - L['toneFoot']) * along[None, :]))[:, :, None], (n, m, 3))
    uv = np.zeros((n, m, 3, 2))
    uv[..., 0] = (u(12)[:, None, None] + np.array([0.0, 1.0, 0.5])[None, None, :] * (wide[:, None, None] / tile))
    uv[..., 1] = u(13)[:, None, None] + along[None, :, None] * (length[:, None, None] / tile)
    idx = []
    g = lambda i, s, c: (i * m + s) * 3 + c
    for i in range(n):
        for s in range(m - 1):
            for c in range(3):
                d = (c + 1) % 3
                idx += [[g(i, s, c), g(i, s + 1, c), g(i, s + 1, d)], [g(i, s, c), g(i, s + 1, d), g(i, s, d)]]
    P2 = P.reshape(-1, 3)
    idx = np.array(idx, dtype=np.int64)
    # Each fibre's faces look away from its own middle line.
    mid = np.repeat(P.mean(2), 3, axis=1).reshape(-1, 3)
    cr = np.cross(P2[idx[:, 1]] - P2[idx[:, 0]], P2[idx[:, 2]] - P2[idx[:, 0]])
    flip = (cr * (P2[idx].mean(1) - mid[idx].mean(1))).sum(1) < 0
    idx[flip] = idx[flip][:, [0, 2, 1]]
    col = np.zeros((len(P2), 4))
    col[:, 2] = np.repeat(np.where(within, L['openWithin'], 1.0), m * 3)
    col[:, 3] = 1
    tan = np.repeat(way, m * 3, axis=0)
    out = finish(P2, idx, None, tan, uv.reshape(-1, 2), col, tone.reshape(-1))
    return out, n


def redo(name, laid, bark, N):
    """One shape of bare wood anew: its caps as hollows, its pegs as collars; whatever else it holds is carried."""
    pos, idx = laid['POSITION'].astype(np.float64), laid['indices'].reshape(-1).astype(np.int64)
    lab = pieces(pos, idx)
    loose = pieces(pos, idx, weld=False)
    tri = idx.reshape(-1, 3)
    roots, counts = np.unique(lab, return_counts=True)
    pegs = {int(r) for r, c in zip(roots, counts) if c == N['pegPoints']}
    parts, caps, fibres, carried = [], 0, 0, 0
    key = int(hashlib.sha256(name.encode()).hexdigest()[:6], 16)
    rims = []
    for r in roots:
        if int(r) in pegs:
            continue
        own = lab == r
        t = tri[own[tri[:, 0]]]
        # A piece may be caps one within another, joined at their middles alone: each cap by its own triangles.
        best = None
        for sub in np.unique(loose[own]):
            mine = loose == sub
            ts = tri[mine[tri[:, 0]]]
            q = pos[mine]
            out = np.cross(pos[ts[:, 1]] - pos[ts[:, 0]], pos[ts[:, 2]] - pos[ts[:, 0]]).sum(0)
            if np.linalg.norm(out) < 1e-12:
                continue
            out /= np.linalg.norm(out)
            d = q - q.mean(0)
            far = np.linalg.norm(d - np.outer(d @ out, out), axis=1)
            ring = q[far > 0.5 * far.max()]
            if len(ring) < 6:
                continue
            rim = Rim(ring, out)
            # Which way is out of the strand: away from the bark that lies beyond the rim's own ring (the nearest of it).
            away = np.linalg.norm(bark - rim.mid, axis=1) if len(bark) else np.zeros(0)
            beyond = bark[away > 1.5 * rim.R]
            if len(beyond):
                near = beyond[np.argsort(away[away > 1.5 * rim.R], kind='stable')[:N['cap']['barkNear']]]
                if float(((near - rim.mid) @ rim.out).mean()) > 0:
                    rim = Rim(ring, -out)
            if best is None or rim.R > best.R:
                best = rim
        if best is None or 2 * best.R < N['cap']['leastM']:
            # A thin strand's cap, or a piece that is no cap: carried as it was laid, at a tone of one.
            q = pos[own]
            remap = -np.ones(len(pos), dtype=np.int64)
            remap[own] = np.arange(int(own.sum()))
            parts.append({'pos': q, 'nor': laid['NORMAL'][own].astype(np.float64), 'uv': laid['TEXCOORD_0'][own].astype(np.float64), 'tan': laid['TANGENT'][own].astype(np.float64),
                          'col': laid['COLOR_0'][own].astype(np.float64) / 65535.0, 'tone': np.ones(int(own.sum())), 'idx': remap[t]})
            carried += 1
            continue
        rims.append(best)
    for n_, rim in enumerate(rims):
        c, deep = cup(rim, key + 101 * n_, N)
        parts.append(c)
        caps += 1
        if rim.R >= N['collar']['leastM'] and pegs:
            f, count = collar(rim, key + 101 * n_, deep, N)
            parts.append(f)
            fibres += count
    at = 0
    for p in parts:
        p['idx'] = p['idx'] + at
        at += len(p['pos'])
    made = {k: np.concatenate([p[k] for p in parts]) for k in parts[0]}
    return made, caps, fibres, len(pegs), carried


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--from', dest='src', required=True, help='the folder of the laid file, as the bake wrote it')
    ap.add_argument('--out', required=True, help='the folder to write into (public/models/boardwalk of the tree)')
    ap.add_argument('--numbers', default=os.path.join(HERE, 'splinter_ends.json'))
    ap.add_argument('--table', help='the table of the folder (models.json): its row for the written file is set')
    args = ap.parse_args()
    N = json.load(open(args.numbers))
    os.makedirs(args.out, exist_ok=True)
    if os.path.abspath(args.src) == os.path.abspath(args.out):
        raise SystemExit('--from and --out are one folder: the step reads the file as it was laid and writes beside it, never over it')
    doc, blob, sha = read_glb(os.path.join(args.src, N['file']))
    if MARK in doc.get('asset', {}).get('extras', {}):
        raise SystemExit('this step has written the file already; give it the file as the bake laid it')
    if sha != N['laidSha256']:
        raise SystemExit(f"{N['file']}: sha256 {sha} is not the laid file's ({N['laidSha256']})")
    if any(v.get('byteStride') for v in doc['bufferViews']) or len({a['bufferView'] for a in doc['accessors']}) != len(doc['accessors']):
        raise SystemExit('the laid file does not keep one stretch of the buffer to each list of numbers')
    surface = [m['name'] for m in doc['materials']].index(N['material'])
    drawn = {}        # (mesh, primitive) -> its new numbers
    lines = []
    for node in doc['nodes']:
        name = node.get('name', '')
        if 'mesh' not in node or not name.endswith(':' + N['material']) or any(name.startswith(s) for s in N['leave']):
            continue
        prims = doc['meshes'][node['mesh']]['primitives']
        if len(prims) != 1 or prims[0]['material'] != surface:
            raise SystemExit(f'{name}: not one shape of {N["material"]}')
        prim = prims[0]
        laid = {k: read(doc, blob, i) for k, i in prim['attributes'].items()}
        laid['indices'] = read(doc, blob, prim['indices'])
        mate = name[:-len(N['material'])] + N['bark']
        bark = next((read(doc, blob, doc['meshes'][n['mesh']]['primitives'][0]['attributes']['POSITION']).astype(np.float64) for n in doc['nodes'] if n.get('name') == mate), np.zeros((0, 3)))
        made, caps, fibres, pegs, carried = redo(name, laid, bark, N)
        if caps == 0:
            continue
        if (node['mesh'], 0) in drawn:
            raise SystemExit(f'{name}: its shape is another node\'s too')
        drawn[(node['mesh'], 0)] = made
        lines.append(f"{name}: {caps} end(s) hollowed, {pegs} pegs out, {fibres} fibres in, {carried} piece(s) carried; {len(laid['indices']) // 3} -> {len(made['idx'])} triangles")
    # The lists anew: every stretch a shape still reads, in the laid order, then the new shapes' stretches.
    out = json.loads(json.dumps(doc))
    read_still = set()
    for mi, mesh in enumerate(doc['meshes']):
        for pi, p in enumerate(mesh['primitives']):
            if (mi, pi) not in drawn:
                read_still |= set(p['attributes'].values()) | {p['indices']}
    kept = sorted(read_still)
    place = {old: k for k, old in enumerate(kept)}
    out['accessors'], out['bufferViews'] = [], []
    body, at = [], 0

    def put(b, acc, target):
        nonlocal at
        view = {'buffer': 0, 'byteLength': len(b), 'byteOffset': at}
        if target is not None:
            view['target'] = target
        out['bufferViews'].append(view)
        acc = dict(acc)
        acc['bufferView'] = len(out['bufferViews']) - 1
        out['accessors'].append(acc)
        body.append(b + b'\0' * ((-len(b)) % 4))
        at += len(b) + ((-len(b)) % 4)
        return len(out['accessors']) - 1

    for old in kept:
        a = doc['accessors'][old]
        put(stretch(doc, blob, old), a, doc['bufferViews'][a['bufferView']].get('target'))

    def fresh(data, kind, type_, target, normalized=False, bounds=False):
        acc = {'componentType': kind, 'count': int(data.shape[0]), 'type': type_}
        if normalized:
            acc['normalized'] = True
        if bounds:
            acc['max'] = [float(x) for x in data.max(0)]
            acc['min'] = [float(x) for x in data.min(0)]
        return put(np.ascontiguousarray(data).tobytes(), acc, target)

    for mi, mesh in enumerate(out['meshes']):
        for pi, p in enumerate(mesh['primitives']):
            if (mi, pi) in drawn:
                made = drawn[(mi, pi)]
                wide = len(made['pos']) > 65535
                p['attributes'] = {
                    'POSITION': fresh(made['pos'].astype('<f4'), 5126, 'VEC3', 34962, bounds=True),
                    'NORMAL': fresh(made['nor'].astype('<f4'), 5126, 'VEC3', 34962),
                    'TEXCOORD_0': fresh(made['uv'].astype('<f4'), 5126, 'VEC2', 34962),
                    'TANGENT': fresh(made['tan'].astype('<f4'), 5126, 'VEC4', 34962),
                    'COLOR_0': fresh(np.round(np.clip(made['col'], 0, 1) * 65535).astype('<u2'), 5123, 'VEC4', 34962, normalized=True),
                    '_TONE': fresh(made['tone'].astype('<f4').reshape(-1), 5126, 'SCALAR', 34962),
                }
                p['indices'] = fresh(made['idx'].astype('<u4' if wide else '<u2').reshape(-1), 5125 if wide else 5123, 'SCALAR', 34963)
            else:
                p['attributes'] = {k: place[v] for k, v in p['attributes'].items()}
                p['indices'] = place[p['indices']]
    out['buffers'] = [{'byteLength': at}]
    out.setdefault('asset', {}).setdefault('extras', {})[MARK] = N['take']
    text = json.dumps(out, separators=(',', ':')).encode('utf-8')
    text += b' ' * ((-len(text)) % 4)
    bin_ = b''.join(body)
    whole = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(text) + 8 + len(bin_)) + struct.pack('<I', len(text)) + b'JSON' + text + struct.pack('<I', len(bin_)) + b'BIN\0' + bin_
    dst = os.path.join(args.out, N['file'])
    with open(dst, 'wb') as f:
        f.write(whole)
    # The proof: every shape that was not drawn anew reads the bytes it read, and every node is as laid.
    doc2, blob2, sha2 = read_glb(dst)
    digest = hashlib.sha256()
    same = 0
    for mi, mesh in enumerate(doc['meshes']):
        for pi, p in enumerate(mesh['primitives']):
            if (mi, pi) in drawn:
                continue
            p2 = doc2['meshes'][mi]['primitives'][pi]
            if set(p['attributes']) != set(p2['attributes']) or p.get('material') != p2.get('material'):
                raise SystemExit(f'shape {mi}.{pi} was not carried over whole')
            for k, i in list(p['attributes'].items()) + [('indices', p['indices'])]:
                i2 = p2['indices'] if k == 'indices' else p2['attributes'][k]
                before, after = stretch(doc, blob, i), stretch(doc2, blob2, i2)
                if before != after or {x: v for x, v in doc['accessors'][i].items() if x != 'bufferView'} != {x: v for x, v in doc2['accessors'][i2].items() if x != 'bufferView'}:
                    raise SystemExit(f'shape {mi}.{pi}, {k}: not the bytes it had')
                digest.update(hashlib.sha256(after).digest())
            same += 1
    if doc['nodes'] != doc2['nodes'] or doc['materials'] != doc2['materials'] or doc['scenes'] != doc2['scenes'] or [m['name'] for m in doc['meshes']] != [m['name'] for m in doc2['meshes']]:
        raise SystemExit('a node, a surface or a name changed')
    for line in lines:
        print(line)
    tris = sum(doc2['accessors'][p['indices']]['count'] // 3 for mesh in doc2['meshes'] for p in mesh['primitives'])
    laid_tris = sum(doc['accessors'][p['indices']]['count'] // 3 for mesh in doc['meshes'] for p in mesh['primitives'])
    shapes = sum(len(m['primitives']) for m in doc['meshes'])
    print(f"shapes: {shapes} laid; {len(drawn)} drawn anew; {same} carried over, every list of each with the bytes it had (sha256 of their sums in order {digest.hexdigest()}); stretches of the buffer {len(doc['accessors'])} laid, {len(kept)} kept, {len(doc2['accessors'])} now")
    print(f"nodes: {len(doc2['nodes'])}, every one as laid (name, place, turn, children)")
    print(f"{N['file']}: {tris} triangles (as laid {laid_tris}), {len(whole)} bytes (as laid {os.path.getsize(os.path.join(args.src, N['file']))}), sha256 {sha2}")
    if args.table:
        table = json.load(open(args.table))
        for part in table['parts']:
            if part['file'] == N['file']:
                part['triangles'], part['bytes'] = tris, len(whole)
        with open(args.table, 'w') as f:
            f.write(json.dumps(table, indent=1))
        print(f'{args.table}: row set')


if __name__ == '__main__':
    sys.exit(main())
