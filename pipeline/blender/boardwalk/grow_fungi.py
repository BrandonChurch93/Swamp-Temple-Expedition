#!/usr/bin/env python3
"""
grow_fungi.py: a step on the laid file of the boardwalk's bracket fungus, no bake run (no Blender, no bpy).

    python3 pipeline/blender/boardwalk/grow_fungi.py --from <folder of the laid file> --out <folder> [--table <models.json>]

The deputy's note n4657 (Dec 12, 2026), on what counts from the judged view beside its picture: "grey weathered
planks with moss in patches, the fallen branch and shelf fungi, the mossy trunk at the left, woody brown vines,
brown water that reflects". The laid file has its shelves on the trunks alone, the nearest of them more than
nine metres from the camera of the break; the picture has them on the wood of the deck, at its edge.

It reads `bracket-fungus.glb` out of `--from`, as the bake laid it, and writes into `--out` the same file with
one shape more, of the same surface (`bracket-fungus`):

- the laid shape stays as it is: its bytes are carried over whole and at the same places of the buffer (the new
  shape's are laid after them), and the step says so with the sha256 of that stretch before and after;
- the new shape, a node of its own (`node`): the shelves of `shelves`, each a bracket that grows out of an edge
  of the deck's wood. A row gives `at` (the middle of the line along which it is grown onto the wood: on the
  wood's face, half the board's depth under its top), `outDeg` (the way it grows, in plan, from +x toward +z),
  `wideM` (its width along the wood), `why`, and where it is said `droopDeg`. Its outline is a half round, `deepOfWide` as deep as it is
  wide, with a wavy rim (`lobe`); it is thickest at the wood (`thickOfDeep` of its depth) and thins to a lip
  (`lip` of that) at its rim; its top carries low rings (`ridge`, `ridges`); it hangs or lifts a little
  (`droopDeg`) and its line is sunk `sinkM` into the wood, so that no gap shows behind it. Each of these that
  is a pair is a least and a most, drawn for each shelf;
- on that shape `_TONE` (`src/world/surfaces.ts`, TONE_ATTRIBUTE; the surface's own colour times it): rings of
  growth on the top, darkest at the wood (`tone.heart`), then zones outward by turns pale and dark (`tone.pale`,
  `tone.dark`; `tone.zones` of them) and palest at the rim (`tone.margin`, from `tone.marginFrom` of the way out); the underside pale
  (`tone.under`); and the look's masks (COLOR_0): red (moss) `masks.moss`, green (wet) `masks.wet`, blue 1.

Nothing here is drawn from a clock or from a generator of the machine: every draw is a hash of whole numbers
with the seed of the numbers' file. A file that this step has written says so in `asset.extras`, and the step
will not read such a file again.

It prints the file's triangles, bytes and sha256. With `--table <models.json>` it sets the `triangles` and the
`bytes` of the file's row.
"""
import argparse
import hashlib
import json
import os
import struct
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
MARK = 'growFungi'


def read_glb(path):
    raw = open(path, 'rb').read()
    if raw[:4] != b'glTF' or struct.unpack('<I', raw[4:8])[0] != 2:
        raise SystemExit(f'{path}: no binary glTF 2')
    jl = struct.unpack('<I', raw[12:16])[0]
    doc = json.loads(raw[20:20 + jl])
    bl = struct.unpack('<I', raw[20 + jl:24 + jl])[0]
    return doc, raw[28 + jl:28 + jl + bl]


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


def between(pair, k, what, seed):
    """A number between the least and the most of `pair`, drawn for shelf k."""
    return pair[0] + (pair[1] - pair[0]) * float(hash01(k, what, 0, seed))


def wave(theta, k, what, seed, knots=7):
    """A slow wave along the rim, -1 to 1: drawn numbers at `knots` places from one end to the other, eased between; nought at both ends."""
    x = theta / np.pi * (knots - 1)
    i = np.clip(np.floor(x).astype(np.int64), 0, knots - 2)
    t = x - i
    t = t * t * (3 - 2 * t)
    v = hash01(np.arange(knots), k, what, seed) * 2 - 1
    v[0] = 0
    v[-1] = 0
    return v[i] * (1 - t) + v[i + 1] * t


def shelf(k, row, N):
    """One bracket: its points, normals, sheet places, tangents, masks, tones and triangles."""
    S, T = N['shelf'], N['tone']
    seed = int(N['seed'])
    wide = float(row['wideM'])
    deep = wide * between(S['deepOfWide'], k, 1, seed)
    thick = deep * between(S['thickOfDeep'], k, 2, seed)
    droop = np.radians(float(row['droopDeg']) if 'droopDeg' in row else between(S['droopDeg'], k, 3, seed))
    rings_n = int(round(between(S['ridges'], k, 4, seed)))
    phase = 2 * np.pi * float(hash01(k, 5, 0, seed))
    around, top_n, under_n = int(S['around']), int(S['ringsTop']), int(S['ringsUnder'])
    theta = np.pi * np.arange(around + 1) / around
    rim_out = np.sin(theta) ** 0.75 * (1 + S['lobe'] * wave(theta, k, 6, seed))
    rim_along = np.cos(theta) * 0.5
    # The rows of the sheet: the top from the middle of the grown line out to the rim, then the underside from the rim back.
    rho = np.concatenate([(np.arange(top_n + 1) / top_n) ** 0.8, 1 - (np.arange(under_n + 1) / under_n)])
    is_top = np.concatenate([np.ones(top_n + 1, bool), np.zeros(under_n + 1, bool)])
    R, TH = np.meshgrid(rho, np.arange(around + 1), indexing='ij')
    top = np.repeat(is_top[:, None], around + 1, 1)
    along = R * rim_along[None, :] * wide
    out = R * rim_out[None, :] * deep
    f = np.clip(R * rim_out[None, :], 0, 1.3)
    ridge = S['ridge'] * thick * np.sin(2 * np.pi * rings_n * R + phase) * R * np.minimum(1, (1 - R) * 6 + 0.3)
    lip = float(S['lip'])
    up = np.where(top, thick * (0.5 - (0.5 - lip / 2) * np.minimum(f, 1) ** 1.5) + ridge, -thick * (0.5 - (0.5 - lip / 2) * np.minimum(f, 1) ** 0.7))
    # Hung or lifted about the grown line, and sunk into the wood.
    out2 = out * np.cos(droop) + up * np.sin(droop) - S['sinkM']
    up2 = up * np.cos(droop) - out * np.sin(droop)
    a = np.radians(float(row['outDeg']))
    o = np.array([np.cos(a), 0.0, np.sin(a)])
    al = np.array([-np.sin(a), 0.0, np.cos(a)])
    y = np.array([0.0, 1.0, 0.0])
    pos = np.array(row['at'], dtype=np.float64)[None, None, :] + along[..., None] * al + out2[..., None] * o + up2[..., None] * y
    rows, cols = R.shape
    uv = np.stack([0.5 + R * rim_along[None, :], np.clip(f, 0, 1)], -1)
    # Tones: the zones of growth on the top, the pale rim, the pale underside.
    zones = int(T['zones'])
    edges = np.linspace(0, T['marginFrom'], zones + 1)
    zone_tone = np.array([between(T['heart'], k, 10, seed)] + [between(T['pale'] if z % 2 else T['dark'], k, 11 + z, seed) for z in range(1, zones)])
    centre = (edges[:-1] + edges[1:]) / 2
    band = np.interp(R, np.concatenate([[0], centre, [T['marginFrom']]]), np.concatenate([[zone_tone[0]], zone_tone, [zone_tone[-1]]]))
    margin = between(T['margin'], k, 9, seed)
    t = np.clip((R - T['marginFrom']) / max(1e-6, 1 - T['marginFrom']), 0, 1)
    tone_top = band * (1 - t) + margin * t
    tone_top = tone_top * (1 + T['along'] * wave(theta, k, 8, seed)[None, :])
    tone = np.clip(np.where(top, tone_top, T['under']) * between(T['each'], k, 7, seed), T['least'], T['most'])
    # Triangles: between every two rows; the back, where the top and the underside stand apart at the wood, is closed.
    idx = []
    g = lambda i, j: i * cols + j
    for i in range(rows - 1):
        for j in range(cols - 1):
            idx += [[g(i, j), g(i + 1, j), g(i + 1, j + 1)], [g(i, j), g(i + 1, j + 1), g(i, j + 1)]]
    for j in (0, cols - 1):
        for i in range(top_n):
            m = rows - 1 - int(round(i * under_n / top_n))
            m1 = rows - 1 - int(round((i + 1) * under_n / top_n))
            idx += [[g(i, j), g(m, j), g(i + 1, j)]] if m == m1 else [[g(i, j), g(m, j), g(m1, j)], [g(i, j), g(m1, j), g(i + 1, j)]]
    P = pos.reshape(-1, 3)
    idx = np.array(idx, dtype=np.int64)
    # Out with the triangles that have no area (the middle of the grown line is one place for every row of the fan).
    cr = np.cross(P[idx[:, 1]] - P[idx[:, 0]], P[idx[:, 2]] - P[idx[:, 0]])
    keep = np.linalg.norm(cr, axis=1) > 1e-10
    idx, cr = idx[keep], cr[keep]
    # Every face looks away from the inside of the bracket.
    mid = np.array(row['at'], dtype=np.float64) + o * (deep * 0.35 * np.cos(droop) - S['sinkM']) - y * deep * 0.35 * np.sin(droop)
    away = (P[idx].mean(1) - mid)
    flip = (cr * away).sum(1) < 0
    idx[flip] = idx[flip][:, [0, 2, 1]]
    cr[flip] *= -1
    # Normals: the faces round each place, by their areas; places that are one place share one.
    key = np.round(P, 6)
    _, place = np.unique(key, axis=0, return_inverse=True)
    place = place.ravel()
    acc = np.zeros((place.max() + 1, 3))
    for c in range(3):
        np.add.at(acc, place[idx[:, c]], cr)
    nor = acc[place]
    ln = np.linalg.norm(nor, axis=1, keepdims=True)
    nor = np.where(ln > 1e-12, nor / np.maximum(ln, 1e-12), np.array([0.0, 1.0, 0.0]))
    tan = al[None, :] - nor * (nor @ al)[:, None]
    lt = np.linalg.norm(tan, axis=1, keepdims=True)
    tan = np.where(lt > 1e-6, tan / np.maximum(lt, 1e-6), o[None, :])
    M = N['masks']
    col = np.tile(np.array([M['moss'], M['wet'], 1.0, 1.0]), (len(P), 1))
    return {'pos': P, 'nor': nor, 'uv': uv.reshape(-1, 2), 'tan': np.concatenate([tan, np.ones((len(P), 1))], 1), 'col': col, 'tone': tone.reshape(-1), 'idx': idx}


def build(N):
    parts, at = [], 0
    for k, row in enumerate(N['shelves']):
        p = shelf(k, row, N)
        p['idx'] = p['idx'] + at
        at += len(p['pos'])
        parts.append(p)
    return {key: np.concatenate([p[key] for p in parts]) for key in parts[0]}


def write_glb(path, doc, blob, p, N):
    """The laid file with one shape more: the laid buffer whole and first, the new shape's bytes after it."""
    doc = json.loads(json.dumps(doc))
    laid = len(blob)
    body = [bytes(blob) + b'\0' * ((-laid) % 4)]
    at = laid + ((-laid) % 4)

    def put(data, kind, count_type, target, normalized=False, bounds=False):
        nonlocal at
        b = np.ascontiguousarray(data).tobytes()
        pad = (-len(b)) % 4
        doc['bufferViews'].append({'buffer': 0, 'byteLength': len(b), 'byteOffset': at, 'target': target})
        acc = {'bufferView': len(doc['bufferViews']) - 1, 'componentType': kind, 'count': int(data.shape[0]), 'type': count_type}
        if normalized:
            acc['normalized'] = True
        if bounds:
            acc['max'] = [float(v) for v in data.max(0)]
            acc['min'] = [float(v) for v in data.min(0)]
        doc['accessors'].append(acc)
        body.append(b + b'\0' * pad)
        at += len(b) + pad
        return len(doc['accessors']) - 1

    names = [m['name'] for m in doc['materials']]
    attrs = {}
    attrs['POSITION'] = put(p['pos'].astype('<f4'), 5126, 'VEC3', 34962, bounds=True)
    attrs['NORMAL'] = put(p['nor'].astype('<f4'), 5126, 'VEC3', 34962)
    attrs['TEXCOORD_0'] = put(p['uv'].astype('<f4'), 5126, 'VEC2', 34962)
    attrs['TANGENT'] = put(p['tan'].astype('<f4'), 5126, 'VEC4', 34962)
    attrs['COLOR_0'] = put(np.round(np.clip(p['col'], 0, 1) * 65535).astype('<u2'), 5123, 'VEC4', 34962, normalized=True)
    attrs['_TONE'] = put(p['tone'].astype('<f4').reshape(-1), 5126, 'SCALAR', 34962)
    wide = len(p['pos']) > 65535
    indices = put(p['idx'].astype('<u4' if wide else '<u2').reshape(-1), 5125 if wide else 5123, 'SCALAR', 34963)
    doc['meshes'].append({'name': N['node'], 'primitives': [{'attributes': attrs, 'indices': indices, 'material': names.index(N['material'])}]})
    doc['nodes'].append({'mesh': len(doc['meshes']) - 1, 'name': N['node']})
    doc['scenes'][doc.get('scene', 0)]['nodes'].append(len(doc['nodes']) - 1)
    doc['buffers'] = [{'byteLength': at}]
    doc.setdefault('asset', {}).setdefault('extras', {})[MARK] = N['take']
    text = json.dumps(doc, separators=(',', ':')).encode('utf-8')
    text += b' ' * ((-len(text)) % 4)
    bin_ = b''.join(body)
    out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(text) + 8 + len(bin_)) + struct.pack('<I', len(text)) + b'JSON' + text + struct.pack('<I', len(bin_)) + b'BIN\0' + bin_
    with open(path, 'wb') as f:
        f.write(out)
    return out


def do_file(src, dst, N):
    doc, blob = read_glb(src)
    if MARK in doc.get('asset', {}).get('extras', {}):
        raise SystemExit(f'{src}: this step has written the file already; give it the file as the bake laid it')
    if N['material'] not in [m['name'] for m in doc['materials']]:
        raise SystemExit(f"{src}: no surface {N['material']} in the laid file")
    laid_tris = sum(doc['accessors'][prim['indices']]['count'] // 3 for mesh in doc['meshes'] for prim in mesh['primitives'])
    p = build(N)
    out = write_glb(dst, doc, blob, p, N)
    doc2, blob2 = read_glb(dst)
    before, after = hashlib.sha256(blob).hexdigest(), hashlib.sha256(blob2[:len(blob)]).hexdigest()
    if before != after or doc2['accessors'][:len(doc['accessors'])] != doc['accessors'] or doc2['bufferViews'][:len(doc['bufferViews'])] != doc['bufferViews']:
        raise SystemExit('the laid shape was not carried over whole')
    print(f'the laid shape: {len(blob)} bytes of the buffer, sha256 {before} before and {after} after')
    return laid_tris + len(p['idx']), len(out), hashlib.sha256(out).hexdigest(), len(p['idx'])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--from', dest='src', required=True, help='the folder of the laid file, as the bake wrote it')
    ap.add_argument('--out', required=True, help='the folder to write into (public/models/boardwalk of the tree)')
    ap.add_argument('--numbers', default=os.path.join(HERE, 'grow_fungi.json'))
    ap.add_argument('--table', help='the table of the folder (models.json): its row for the written file is set')
    args = ap.parse_args()
    N = json.load(open(args.numbers))
    os.makedirs(args.out, exist_ok=True)
    if os.path.abspath(args.src) == os.path.abspath(args.out):
        raise SystemExit('--from and --out are one folder: the step reads the file as it was laid and writes beside it, never over it')
    tris, size, sha, new = do_file(os.path.join(args.src, N['file']), os.path.join(args.out, N['file']), N)
    print(f"{N['file']}: {len(N['shelves'])} shelves grown ({new} triangles), {tris} triangles in all, {size} bytes, sha256 {sha}")
    if args.table:
        table = json.load(open(args.table))
        for part in table['parts']:
            if part['file'] == N['file']:
                part['triangles'], part['bytes'] = tris, size
        with open(args.table, 'w') as f:
            f.write(json.dumps(table, indent=1))
        print(f'{args.table}: row set')


if __name__ == '__main__':
    sys.exit(main())
