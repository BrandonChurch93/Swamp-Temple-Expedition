#!/usr/bin/env python3
"""
weather_planks.py: a step on the laid plank files of the boardwalk, no bake run (no Blender, no bpy).

    python3 pipeline/blender/boardwalk/weather_planks.py --from <folder of the laid files> --out <folder> [--sheet-only | --files-only] [--table <models.json>]

Take 2 (take 1 was taken back out of the branch: its moss lay as an even film; the lead's ruling of 3:32 PM MT,
Dec 12, 2026: "moss on planks only in patches", "grey boards with the moss in patches as S02 has them, never an
even film"). It reads each plank file named in `weather_planks.json` (beside this script) out of `--from`, as the
bake laid it, and writes into `--out`:

- the same file, the same shape (where the file's row says `finer`, each triangle is cut in four at the middles
  of its sides, so many times: a new point lies on the old face; no point is moved), with
  - one more number a point, `_TONE` (`src/world/surfaces.ts`, TONE_ATTRIBUTE: laid onto the surface's own
    colour before lichen, moss and wet): each board its own lightness, darker toward its ends, in long streaks
    along its grain, with dark stains of rot, and darker beside its moss;
  - where the file's row has no `keep`: the look's moss mask (COLOR_0, red) at nought, and one more number a
    point, `_FIELD` (`src/world/surfaces.ts`, FIELD_ATTRIBUTE: 0 the first set of the surface's sheets, 1 the
    second): moss in patches and nought between them: in the gaps between boards (a narrow band along a long
    edge, broken along its length), at an end here and there, and in clumps, its border torn by tufts; one
    board has more than the next;
  - where the row says `keep` (the deck's top, whose masks a test of the unit holds): the masks as they lay,
    and no `_FIELD`. Green (wet) and blue (open) stay as laid in every file;
- three sheets:
  - `boardwalk-plank-wood.colour.png`, made out of `dock-and-boardwalk-wood.colour.png` of the same folder: the
    same grain, cooler, so that the boards read grey under the look's warm tint of the wood;
  - `boardwalk-plank-moss.colour.png` and `boardwalk-plank-moss.normal.png`: the second set, a mat of moss made
    of hashed numbers alone (no picture, no generated source).

The posts are not in this step: they stand as the bake laid them.

Nothing here is drawn from a clock or from a generator of the machine: every draw is a hash of a whole number
(a place on a grid, a board's middle in millimetres) with the seed of the numbers' file. A file that this step
has written says so in `asset.extras`, and the step will not read such a file again.

It prints, for each file it writes, its triangles (or its side in px), its bytes and its sha256. With
`--table <models.json>` it sets in that table the `triangles` and the `bytes` of each file's row, and under
`mapsByFile` a row for each file that names the planks' colour sheet for the planks' face (`sheet.materials`),
with the normal map and the height the unit's `maps` name, and, for a file with patches, the second set.
"""
import argparse
import hashlib
import json
import os
import struct
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
MARK = 'weatherPlanks'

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


def write_glb(path, doc, prims, take):
    """Writes the file anew: the document as it was but for its accessors, views and buffer, which are made from `prims`."""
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

    k = 0
    for mesh in doc['meshes']:
        for prim in mesh['primitives']:
            p = prims[k]
            k += 1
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


def fbm(p, cell_m, seed, octaves=3):
    """A field from 0 to 1 over the world's metres, its widest patch `cell_m` wide."""
    out = 0
    amp = 0.5
    total = 0
    q = p / cell_m
    for o in range(octaves):
        out = out + amp * value_noise(q * (2 ** o) + 17.3 * o, seed + 101 * o)
        total += amp
        amp *= 0.5
    return out / total


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- the boards

def boards_of(prims):
    """Which board each point of each primitive belongs to: the points of the file welded by place, joined by its triangles."""
    allp = np.concatenate([p['pos'] for p in prims])
    key = np.round(allp * 1e4).astype(np.int64)
    _, inv = np.unique(key, axis=0, return_inverse=True)
    inv = inv.reshape(-1)
    n = int(inv.max()) + 1
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    start = 0
    for p in prims:
        w = inv[start:start + len(p['pos'])][p['idx'].reshape(-1, 3)]
        for a, b, c in w.tolist():
            ra, rb, rc = find(a), find(b), find(c)
            if rb != ra:
                parent[rb] = ra
            rc = find(rc)
            if rc != ra:
                parent[rc] = ra
        start += len(p['pos'])
    root = np.array([find(i) for i in range(n)])[inv]
    return root, allp


def finer(p):
    """Each triangle in four, at the middles of its sides: the same shape, more points."""
    idx = p['idx'].reshape(-1, 3)
    edges = np.concatenate([idx[:, [0, 1]], idx[:, [1, 2]], idx[:, [2, 0]]])
    lo = edges.min(1)
    hi = edges.max(1)
    code = lo * (len(p['pos']) + 1) + hi
    uniq, first, inv = np.unique(code, return_index=True, return_inverse=True)
    inv = inv.reshape(-1)
    a = lo[first]
    b = hi[first]
    n0 = len(p['pos'])
    out = {}
    for name in ('pos', 'uv', 'col'):
        out[name] = np.concatenate([p[name], (p[name][a] + p[name][b]) / 2])
    nor = p['nor'][a] + p['nor'][b]
    length = np.linalg.norm(nor, axis=1, keepdims=True)
    nor = np.where(length > 1e-9, nor / np.maximum(length, 1e-9), p['nor'][a])
    out['nor'] = np.concatenate([p['nor'], nor])
    tan = p['tan'][a, :3] + p['tan'][b, :3]
    length = np.linalg.norm(tan, axis=1, keepdims=True)
    tan = np.where(length > 1e-9, tan / np.maximum(length, 1e-9), p['tan'][a, :3])
    out['tan'] = np.concatenate([p['tan'], np.concatenate([tan, p['tan'][a, 3:4]], axis=1)])
    t = len(idx)
    m01 = n0 + inv[:t]
    m12 = n0 + inv[t:2 * t]
    m20 = n0 + inv[2 * t:]
    out['idx'] = np.concatenate([
        np.stack([idx[:, 0], m01, m20], 1), np.stack([m01, idx[:, 1], m12], 1),
        np.stack([m20, m12, idx[:, 2]], 1), np.stack([m01, m12, m20], 1)]).reshape(-1)
    out['material'] = p['material']
    return out


def weather(prims, row, N):
    """Lays the moss mask and the tone on every point of the file's primitives; the wet and the open masks stay as laid."""
    seed = int(N['seed'])
    root, allp = boards_of(prims)
    field_all = np.zeros(len(allp))
    tone_all = np.ones(len(allp))
    ends = np.concatenate([np.full(len(p['pos']), p['material'] == N['endsMaterial']) for p in prims])
    T = N['tone']
    M = N['moss']
    for r in np.unique(root):
        sel = root == r
        pts = allp[sel]
        uniq = np.unique(np.round(pts * 1e4).astype(np.int64), axis=0) / 1e4
        mid = (uniq.max(0) + uniq.min(0)) / 2
        cov = np.cov((uniq - uniq.mean(0)).T)
        vals, vecs = np.linalg.eigh(cov)
        long_axis = vecs[:, 2]
        wide_axis = vecs[:, 1]
        # A sign of its own for each axis, so that a board reads the same whichever way the solver hands it over.
        long_axis = long_axis * (1 if long_axis[np.argmax(np.abs(long_axis))] > 0 else -1)
        wide_axis = wide_axis * (1 if wide_axis[np.argmax(np.abs(wide_axis))] > 0 else -1)
        s_all = (uniq - mid) @ long_axis
        w_all = (uniq - mid) @ wide_axis
        s0, s1 = s_all.min(), s_all.max()
        w0, w1 = w_all.min(), w_all.max()
        s = (pts - mid) @ long_axis
        w = (pts - mid) @ wide_axis
        d_end = np.minimum(s - s0, s1 - s)
        d_side = np.minimum(w - w0, w1 - w)
        standing = abs(long_axis[1]) > 0.5
        # The board's own draws, from its middle in millimetres.
        k = np.round(mid * 1000).astype(np.int64)
        draw = [float(hash01(k[0], k[1], k[2], seed + 7 * j)) for j in range(8)]
        far = float(k[0] + 3 * k[1] + 7 * k[2])
        z = np.zeros(len(pts))
        # Tone: the board's own lightness, a little darker toward its rotten ends, in long streaks along its grain.
        end_len = T['endM'][0] + (T['endM'][1] - T['endM'][0]) * draw[1]
        end_rot = 1 - smooth(0, 1, d_end / end_len)
        streak = value_noise(np.stack([s / T['streakAlongM'] + far, w / T['streakAcrossM'], z], 1), seed + 23)
        board = T['board'][0] + (T['board'][1] - T['board'][0]) * draw[0]
        tone = board * (1 - T['endDark'] * end_rot) * (1 + T['streak'] * (streak - 0.5) * 2)
        # Rot: dark stains, long along the grain, on some boards more than on others.
        stain = smooth(T['stainAt'][0], T['stainAt'][1], value_noise(np.stack([s / T['stainAlongM'] + far + 9.0, w / T['stainAcrossM'], z], 1), seed + 29) + T['stainOwn'] * (draw[4] - 0.5))
        tone = tone * (1 - T['stainDark'] * stain)
        # Moss, in patches only and nought between them: in the gaps (a band along a long edge, broken along its
        # length, each edge by itself), at an end here and there, and in clumps; more on one board than the next.
        own = M['board'][0] + (M['board'][1] - M['board'][0]) * draw[2]
        side = (w > (w0 + w1) / 2).astype(np.float64)
        run = value_noise(np.stack([s / M['edgeEveryM'] + far + 31.0 * side, z, z], 1), seed + 71)
        edge = (1 - smooth(0, 1, d_side / M['edgeM'])) * smooth(M['edgeAt'][0], M['edgeAt'][1], run + M['edgeOwn'] * (own - 0.5))
        end = (1 - smooth(0, 1, d_end / M['endM'])) * (1.0 if draw[3] < M['endShare'] else 0.0)
        clump = smooth(M['clumpAt'][0], M['clumpAt'][1], fbm(pts, M['clumpM'], seed + 11) + M['clumpOwn'] * (own - 0.5))
        patch = np.maximum(np.maximum(M['edge'] * edge, M['end'] * end), M['clump'] * clump)
        if standing:
            patch = patch * M['standing']
        # Its border is torn: a small field moves it in and out by the width of a tuft.
        tuft = value_noise(pts / M['tuftM'] + 5.0, seed + 131)
        field = smooth(M['at'][0], M['at'][1], patch + M['tuft'] * (tuft - 0.5))
        field_all[sel] = field
        # The wood beside the moss is damp, and darker for it; the moss itself has one lightness on every board.
        tone = tone * (1 - T['dampDark'] * smooth(0, M['at'][0], patch))
        tone = tone + (M['tone'] - tone) * field
        tone_all[sel] = np.where(ends[sel], T['endsFace'], tone)
    # A file whose row says `keep` keeps the look's moss mask as it lay (the deck's top, whose masks a test of the
    # unit holds) and gets no patch of the second set; every other file has the mask at nought and the patches.
    keep = bool(row.get('keep', {}).get('red', 0))
    tone_all = np.clip(tone_all, T['least'], T['most'])
    start = 0
    for p in prims:
        n = len(p['pos'])
        col = p['col'].copy()
        if not keep:
            col[:, 0] = 0.0
            p['field'] = np.clip(field_all[start:start + n], 0, 1)
        p['col'] = col
        p['tone'] = tone_all[start:start + n]
        start += n


def do_file(src, dst, row, N):
    doc, blob = read_glb(src)
    if MARK in doc.get('asset', {}).get('extras', {}):
        raise SystemExit(f'{src}: this step has written the file already; give it the file as the bake laid it')
    prims = []
    for mesh in doc['meshes']:
        for prim in mesh['primitives']:
            at = prim['attributes']
            col = accessor(doc, blob, at['COLOR_0'])
            ca = doc['accessors'][at['COLOR_0']]
            if ca['componentType'] != 5126 and not ca.get('normalized'):
                col = col / {5123: 65535.0, 5121: 255.0}[ca['componentType']]
            prims.append({
                'pos': accessor(doc, blob, at['POSITION']), 'nor': accessor(doc, blob, at['NORMAL']),
                'uv': accessor(doc, blob, at['TEXCOORD_0']), 'tan': accessor(doc, blob, at['TANGENT']),
                'col': col, 'idx': accessor(doc, blob, prim['indices']).reshape(-1),
                'material': doc['materials'][prim['material']]['name']})
    for _ in range(int(row.get('finer', 0))):
        prims = [finer(p) for p in prims]
    weather(prims, row, N)
    out = write_glb(dst, doc, prims, N['take'])
    tris = sum(len(p['idx']) // 3 for p in prims)
    return tris, len(out), hashlib.sha256(out).hexdigest()


# ---------------------------------------------------------------- the sheet

def make_sheet(src, dst, N):
    """The planks' own colour sheet out of the unit's wood sheet: the same grain at `sizePx`, each channel times
    `cast` and `gain`. The look lays a warm tint on a wood sheet (surfaces.byName, sheetTint: red over blue by a
    quarter), and the sheet's grey comes out brown; this sheet is cooler by as much, so that the boards read grey."""
    from PIL import Image
    S = N['sheet']
    img = Image.open(src).convert('RGB')
    if img.size[0] != int(S['sizePx']):
        img = img.resize((int(S['sizePx']), int(S['sizePx'])), Image.LANCZOS)
    rgb = np.asarray(img).astype(np.float64) / 255.0
    out = rgb * np.array(S['cast'])[None, None, :] * S['gain']
    # In `levels` steps a channel, so that the file stays small among the hosted files.
    step = 255.0 / (int(S['levels']) - 1)
    img = Image.fromarray(np.round(np.round(np.clip(out, 0, 1) * 255 / step) * step).astype(np.uint8), 'RGB')
    img.save(dst, format='PNG', optimize=False, compress_level=9)
    raw = open(dst, 'rb').read()
    return int(S['sizePx']), len(raw), hashlib.sha256(raw).hexdigest()


def lattice(size, cells, seed):
    """A field from 0 to 1 over a square sheet of `size` px that repeats: hashed numbers on a grid of `cells` by
    `cells`, eased between; plain sums and products, the same on every machine."""
    y, x = np.mgrid[0:size, 0:size].astype(np.float64)
    gx = x * cells / size
    gy = y * cells / size
    ix = np.floor(gx).astype(np.int64)
    iy = np.floor(gy).astype(np.int64)
    tx = gx - ix
    ty = gy - iy
    tx = tx * tx * (3 - 2 * tx)
    ty = ty * ty * (3 - 2 * ty)
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            w = (tx if dx else 1 - tx) * (ty if dy else 1 - ty)
            out = out + w * hash01((ix + dx) % cells, (iy + dy) % cells, cells, seed)
    return out


def srgb8(lin):
    lin = np.clip(lin, 0, 1)
    s = np.where(lin <= 0.0031308, lin * 12.92, 1.055 * np.power(lin, 1 / 2.4) - 0.055)
    return np.round(s * 255).astype(np.uint8)


def make_moss(dst_colour, dst_normal, N):
    """The second set of the planks' sheets: a mat of moss, laid where the mesh's own field says so. Made of hashed
    numbers alone, no picture: cushions a few centimetres wide, tufts on them, dark in the hollows between and
    yellow-green on the tips; a few dead brown tufts. The normal map is cut from the same heights."""
    from PIL import Image
    S = N['mossSheet']
    seed = int(N['seed'])
    size = int(S['sizePx'])
    h = 0
    total = 0
    for j, (cells, amp) in enumerate(S['cushions']):
        h = h + amp * lattice(size, int(cells), seed + 401 + j)
        total += amp
    h = h / total
    lo, hi = float(h.min()), float(h.max())
    h = (h - lo) / (hi - lo)
    up = smooth(S['hollowAt'][0], S['hollowAt'][1], h)
    lin = np.array(S['hollow'])[None, None, :] + (np.array(S['top']) - np.array(S['hollow']))[None, None, :] * up[:, :, None]
    tip = smooth(S['tipAt'][0], S['tipAt'][1], lattice(size, int(S['tipCells']), seed + 421)) * up
    lin = lin + (np.array(S['tip']) - lin) * (S['tipShare'] * tip)[:, :, None]
    dead = smooth(S['deadAt'][0], S['deadAt'][1], lattice(size, int(S['deadCells']), seed + 431))
    lin = lin + (np.array(S['dead']) - lin) * (S['deadShare'] * dead)[:, :, None]
    Image.fromarray(srgb8(lin), 'RGB').save(dst_colour, format='PNG', optimize=False, compress_level=9)
    # The normal map as the unit's other sheets have it: +y up in the map, row 0 of the file is v = 1.
    hv = h[::-1]
    du = (np.roll(hv, -1, 1) - np.roll(hv, 1, 1)) / 2 * size / S['tileM'][0] * S['reliefM']
    dv = (np.roll(hv, -1, 0) - np.roll(hv, 1, 0)) / 2 * size / S['tileM'][1] * S['reliefM']
    ln = np.sqrt(du * du + dv * dv + 1)
    nrm = np.stack([-du / ln, -dv / ln, 1 / ln], axis=2)[::-1]
    Image.fromarray(np.round(127.5 + 127.5 * nrm).astype(np.uint8), 'RGB').save(dst_normal, format='PNG', optimize=False, compress_level=9)
    out = []
    for path in (dst_colour, dst_normal):
        raw = open(path, 'rb').read()
        out.append((size, len(raw), hashlib.sha256(raw).hexdigest()))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--from', dest='src', required=True, help='the folder of the laid files, as the bake or an earlier step wrote them')
    ap.add_argument('--out', required=True, help='the folder to write into (public/models/boardwalk of the tree)')
    ap.add_argument('--numbers', default=os.path.join(HERE, 'weather_planks.json'))
    ap.add_argument('--sheet-only', action='store_true')
    ap.add_argument('--files-only', action='store_true')
    ap.add_argument('--table', help='the table of the folder (models.json): its rows for the written files are set')
    args = ap.parse_args()
    N = json.load(open(args.numbers))
    os.makedirs(args.out, exist_ok=True)
    if os.path.abspath(args.src) == os.path.abspath(args.out) and not args.sheet_only:
        raise SystemExit('--from and --out are one folder: the step reads the files as they were laid and writes beside them, never over them')
    wrote = {}
    if not args.sheet_only:
        for row in N['files']:
            tris, size, sha = do_file(os.path.join(args.src, row['file']), os.path.join(args.out, row['file']), row, N)
            wrote[row['file']] = (tris, size)
            print(f"{row['file']}: {tris} triangles, {size} bytes, sha256 {sha}")
    if not args.files_only:
        S = N['sheet']
        side, size, sha = make_sheet(os.path.join(args.src, S['from']), os.path.join(args.out, S['file']), N)
        print(f"{S['file']}: {side} x {side} px, {size} bytes, sha256 {sha}")
        Q = N['mossSheet']
        for name, (side, size, sha) in zip((Q['colour'], Q['normal']), make_moss(os.path.join(args.out, Q['colour']), os.path.join(args.out, Q['normal']), N)):
            print(f"{name}: {side} x {side} px, {size} bytes, sha256 {sha}")
    if args.table:
        table = json.load(open(args.table))
        for part in table['parts']:
            if part['file'] in wrote:
                part['triangles'], part['bytes'] = wrote[part['file']]
        by_file = table.setdefault('mapsByFile', {})
        for row in N['files']:
            rows = by_file.setdefault(row['file'], {})
            for material in N['sheet']['materials']:
                of = table['maps'][material]
                rows[material] = {'colour': N['sheet']['file'], 'normal': of['normal'], 'height': of['height']}
                if not row.get('keep', {}).get('red', 0):
                    rows[material]['second'] = {'colour': N['mossSheet']['colour'], 'normal': N['mossSheet']['normal']}
        with open(args.table, 'w') as f:
            f.write(json.dumps(table, indent=1))
        print(f'{args.table}: rows set')


if __name__ == '__main__':
    sys.exit(main())
