#!/usr/bin/env python3
"""
weather_planks.py: a step on the laid plank files of the boardwalk, no bake run (no Blender, no bpy).

    python3 pipeline/blender/boardwalk/weather_planks.py --from <folder of the laid files> --out <folder> [--sheet-only | --files-only]

It reads each plank file named in `weather_planks.json` (beside this script) out of `--from`, as the bake
(`build.py`) or an earlier step laid it, and writes into `--out`:

- the same file with the look's masks laid anew on the wood (COLOR_0: red where moss gathers, green where wet
  gathers; blue, how open the skin is, is kept as it lay) and one more number a point, `_TONE`
  (`src/world/surfaces.ts`, TONE_ATTRIBUTE: laid onto the surface's own colour before lichen, moss and wet):
  each board its own lightness, dark toward its rotten ends and its edges, and dark in stains;
- where the file's row says `wear`, the ends of each board bitten ragged and its long edges nibbled, inward only
  (numbers under `wear`);
- where the file's row says `finer`, each triangle cut in four at the middles of its sides first (the shape is
  the same shape: a new point lies on the old face), so that a patch of moss or a stain is smaller than a board;
- one colour sheet, `boardwalk-plank-wood.colour.png`, made out of `dock-and-boardwalk-wood.colour.png` of the
  same folder: greyer, its cracks darker, dark stains and bleached stretches along the grain, small holes.
  It holds no moss, no light and no wet: those are the look's.

Nothing here is drawn from a clock or from a generator of the machine: every draw is a hash of a whole number
(a place on a grid, a board's middle in millimetres, a pixel) with the seed of the numbers' file. A file that
this step has written says so in `asset.extras`, and the step will not read such a file again.

It prints, for each file it writes, its triangles, its bytes and its sha256. With `--table <models.json>` it sets
in that table the `triangles` and the `bytes` of each file's row, and under `mapsByFile` a row for each file that
names the new colour sheet for the planks' two surfaces, with the normal map and the height the unit's `maps` name.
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


def weather(prims, row, N, water_y):
    """Lays the masks and the tone on every point of the file's primitives."""
    seed = int(N['seed'])
    root, allp = boards_of(prims)
    red_all = np.zeros(len(allp))
    green_all = np.zeros(len(allp))
    tone_all = np.ones(len(allp))
    moved_all = np.zeros((len(allp), 3))
    old = np.concatenate([p['col'] for p in prims])
    ends = np.concatenate([np.full(len(p['pos']), p['material'] == N['endsMaterial']) for p in prims])
    T = N['tone']
    M = N['moss']
    W = N['wet']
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
        patch = fbm(pts, M['patchM'], seed + 11)
        patch2 = fbm(pts, T['stainM'], seed + 23)
        patch3 = fbm(pts, W['patchM'], seed + 37)
        fine = fbm(pts, N['fineM'], seed + 53, 2)
        end_len = T['endM'][0] + (T['endM'][1] - T['endM'][0]) * draw[1]
        end_rot = 1 - smooth(0, 1, d_end / (end_len * (0.5 + fine)))
        edge = 1 - smooth(0, 1, d_side / (T['edgeM'] * (0.5 + patch)))
        over = pts[:, 1] - water_y
        low = 1 - smooth(0, M['lowM'], over)
        # Tone: the board's own, dark at its rotten ends, along its edges and in its stains.
        tone = T['board'][0] + (T['board'][1] - T['board'][0]) * draw[0]
        tone = tone * (1 - T['endDark'] * end_rot) * (1 - T['edgeDark'] * edge) * (1 - T['stainDark'] * smooth(T['stainAt'][0], T['stainAt'][1], patch2))
        tone = np.where(ends[sel], (T['board'][0] + (T['board'][1] - T['board'][0]) * draw[0]) * T['endsFace'], tone)
        # Moss: along the edges and the ends, in patches, more on one board than the next; a standing board has it at its foot.
        own = M['board'][0] + (M['board'][1] - M['board'][0]) * draw[2]
        grown = smooth(M['patchAt'][0], M['patchAt'][1], patch + M['patchOwn'] * (own - 0.5))
        if standing:
            red = M['standing'] * (M['base'] + M['patch'] * grown) + M['low'] * low
        else:
            red = M['base'] + M['edge'] * edge * (0.4 + 0.6 * own) + M['end'] * end_rot * draw[3] + M['patch'] * grown + M['low'] * low
        # Wet: at the water, in damp stretches, and in the rot of the ends; the rest of a board above the water is dry.
        damp = W['board'][0] + (W['board'][1] - W['board'][0]) * draw[4]
        green = W['base'] + damp * W['patch'] * smooth(W['patchAt'][0], W['patchAt'][1], patch3) + W['end'] * end_rot + W['low'] * (1 - smooth(0, W['lowM'], over)) + W['moss'] * np.clip(red, 0, 1)
        red_all[sel] = red
        green_all[sel] = green
        tone_all[sel] = tone
        # Wear of the shape, where the file's row asks for it: the ends bitten ragged across the board and the long
        # edges nibbled along it, inward only and by less than the reach, so that no face folds. What a point is moved
        # by hangs on its board and on where across (or along) the board it lies, never on its height in the board:
        # the top, the under side and the break face move as one.
        if row.get('wear'):
            B = N['wear']
            far = float(k[0] + 3 * k[1] + 7 * k[2])
            z = np.zeros(len(pts))
            across = value_noise(np.stack([w / B['endCellM'] + far, z, z], 1), seed + 71)
            bite = B['endM'] * across * across * (0.3 + 0.7 * draw[5]) * np.clip(1 - d_end / B['endReachM'], 0, 1)
            along = value_noise(np.stack([s / B['edgeCellM'] + far, z, z], 1), seed + 73)
            nib = B['edgeM'] * along * along * np.clip(1 - d_side / B['edgeReachM'], 0, 1)
            moved_all[sel] = -np.sign(s - (s0 + s1) / 2)[:, None] * bite[:, None] * long_axis[None, :] - np.sign(w - (w0 + w1) / 2)[:, None] * nib[:, None] * wide_axis[None, :]
    keep = row.get('keep', {})
    # A file whose masks a test of the unit holds (the deck's top) keeps a share of what lay there.
    kr = float(keep.get('red', 0))
    kg = float(keep.get('green', 0))
    red_all = kr * old[:, 0] + (1 - kr) * np.clip(red_all, 0, 1)
    green_all = kg * old[:, 1] + (1 - kg) * np.clip(green_all, 0, 1)
    tone_all = np.clip(tone_all, T['least'], T['most'])
    start = 0
    for p in prims:
        n = len(p['pos'])
        col = p['col'].copy()
        col[:, 0] = np.clip(red_all[start:start + n], 0, 1)
        col[:, 1] = np.clip(green_all[start:start + n], 0, 1)
        p['col'] = col
        p['tone'] = tone_all[start:start + n]
        p['pos'] = p['pos'] + moved_all[start:start + n]
        start += n


def do_file(src, dst, row, N, water_y):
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
    weather(prims, row, N, water_y)
    out = write_glb(dst, doc, prims, N['take'])
    tris = sum(len(p['idx']) // 3 for p in prims)
    return tris, len(out), hashlib.sha256(out).hexdigest()


# ---------------------------------------------------------------- the sheet

def periodic(size, cell_px, stretch, seed):
    """A field from 0 to 1 that repeats over the sheet: hashed white noise, kept below one width, longer along the grain (x)."""
    from numpy.fft import fft2, ifft2, fftfreq
    y, x = np.mgrid[0:size, 0:size]
    white = hash01(x, y, 0, seed) - 0.5
    fx = fftfreq(size)[None, :] * cell_px * stretch
    fy = fftfreq(size)[:, None] * cell_px
    keep = np.exp(-(fx * fx + fy * fy) * 4.0)
    field = np.real(ifft2(fft2(white) * keep))
    # To ranks of a hundredth of a per cent, so that the last bits of the transform do not reach the sheet.
    field = np.round(field / np.abs(field).max(), 5)
    lo, hi = np.percentile(field, [1, 99])
    return np.clip((field - lo) / (hi - lo), 0, 1)


def make_sheet(src, dst, N):
    from PIL import Image
    S = N['sheet']
    seed = int(N['seed'])
    rgb = np.asarray(Image.open(src).convert('RGB')).astype(np.float64) / 255.0
    size = rgb.shape[0]
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722])
    # Greyer, and a little cool: the look's own tint of the wood is warm.
    grey = lum[:, :, None] * np.array(S['cast'])[None, None, :]
    out = S['grey'] * grey + (1 - S['grey']) * rgb
    # The cracks: what is darker than its surroundings is made darker still.
    from numpy.fft import fft2, ifft2, fftfreq
    f = fftfreq(size)
    blur = np.real(ifft2(fft2(lum) * np.exp(-((f[None, :] * S['crackPx']) ** 2 + (f[:, None] * S['crackPx']) ** 2) * 4.0)))
    crack = np.clip((blur - lum) / S['crackDepth'], 0, 1)
    out = out * (1 - S['crackDark'] * crack[:, :, None])
    # Dark stains and bleached stretches, long along the grain; a rust-brown cast in places; small holes.
    # A stain's edge follows the grain: the ridges of the wood hold out of it and the furrows draw it on.
    grain = np.clip((blur - lum) / S['crackDepth'], -1, 1)
    stain = smooth(S['stainAt'][0], S['stainAt'][1], periodic(size, S['stainPx'], S['along'], seed + 301) + S['stainGrain'] * grain)
    out = out * (1 - stain[:, :, None] * (1 - np.array(S['stainColour'])[None, None, :]))
    bleach = smooth(S['bleachAt'][0], S['bleachAt'][1], periodic(size, S['bleachPx'], S['along'], seed + 302))
    out = out * (1 + S['bleach'] * bleach[:, :, None])
    cast = smooth(0.55, 0.9, periodic(size, S['castPx'], S['along'], seed + 303))
    out = out * (1 + cast[:, :, None] * (np.array(S['rust'])[None, None, :] - 1))
    hole = smooth(S['holeAt'][0], S['holeAt'][1], periodic(size, S['holePx'], S['holeAlong'], seed + 304))
    out = out * (1 - S['holeDark'] * hole[:, :, None])
    # Long splits along the grain: a few to the metre, dark, and wider in their middles.
    split = smooth(S['splitAt'][0], S['splitAt'][1], periodic(size, S['splitPx'], S['splitAlong'], seed + 305))
    out = out * (1 - S['splitDark'] * split[:, :, None])
    out = out * S['gain']
    # In `levels` steps a channel, so that the file stays under the size a hosted file may have.
    step = 255.0 / (int(S['levels']) - 1)
    img = Image.fromarray(np.round(np.round(np.clip(out, 0, 1) * 255 / step) * step).astype(np.uint8), 'RGB')
    img.save(dst, format='PNG', optimize=False, compress_level=9)
    raw = open(dst, 'rb').read()
    return size, len(raw), hashlib.sha256(raw).hexdigest()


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
            tris, size, sha = do_file(os.path.join(args.src, row['file']), os.path.join(args.out, row['file']), row, N, float(N['waterY']))
            wrote[row['file']] = (tris, size)
            print(f"{row['file']}: {tris} triangles, {size} bytes, sha256 {sha}")
    if not args.files_only:
        S = N['sheet']
        side, size, sha = make_sheet(os.path.join(args.src, S['from']), os.path.join(args.out, S['file']), N)
        print(f"{S['file']}: {side} x {side} px, {size} bytes, sha256 {sha}")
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
        with open(args.table, 'w') as f:
            f.write(json.dumps(table, indent=1))
        print(f'{args.table}: rows set')


if __name__ == '__main__':
    sys.exit(main())
