#!/usr/bin/env python3
"""
moss_trunk.py: a step on the laid file of the trunk left of the break, no bake run (no Blender, no bpy).

    python3 pipeline/blender/boardwalk/moss_trunk.py --from <folder of the laid file> --out <folder>

The deputy's note n4657 (Dec 12, 2026), on what counts from the judged view beside its picture: "the mossy trunk
at the left". The deputy's yes of n4794: "COLOR_0 only on that one shape, every other shape's bytes kept and
shown kept". The laid trunk carries little of the look's moss mask on the side the walker sees from the break.

It reads `crossing-trunk-crossing-left.glb` out of `--from`, as the bake laid it (the file must have the sha256
the numbers name: the step reads no other), and writes into `--out` the same file with other numbers at one
place alone: the red of COLOR_0 (the look's mask of where moss gathers, `src/world/surfaces.ts`) on the points
of the shape that wears `swamp-trunk-bark`. Green, blue and the fourth stay; so does every point, normal,
triangle and sheet place; so does every byte of the three other shapes of the file (its hanging moss, its
leaves, its fungus), of the file's text and of its length. The step proves it: it prints, for every stretch of
the buffer, the sha256 before and after, and stops if any but the one differs.

The red of a point becomes the more of what was laid and of this:

    most x side x height x (between + (1 - between) x run)

- side: how far the bark there faces the way `side.towardDeg` in plan (from +x toward +z: the way from the
  trunk to the walker at the break), by its own normal: nought from `side.cos[0]` of the cosine down, whole
  from `side.cos[1]` up. Where the bark looks up (a buttress's back) the side counts as whole from
  `side.up[1]` of the normal's height and not at all under `side.up[0]`, whichever is more;
- height: whole from the water (`height.from`) to `height.whole`, and less from there to nought at
  `height.to`; nought under the water;
- run: moss runs down a trunk in streaks: a slow noise of the place round the trunk (`run.acrossM`) and of its
  height (`run.downM`, much the longer), nought under `run.edge[0]` and whole over `run.edge[1]`;
  `between` is what lies between the runs.

Nothing here is drawn from a clock or from a generator of the machine: every draw is a hash of whole numbers
with the seed of the numbers' file.

It prints the red's mean on the shape before and after, and the file's bytes and sha256.
"""
import argparse
import hashlib
import json
import os
import struct
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
CT = {5126: ('<f4', 4), 5123: ('<u2', 2), 5125: ('<u4', 4), 5121: ('u1', 1)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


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


def stretch(doc, i):
    """Where an accessor's numbers lie in the buffer: its first byte, its length; it must lie tight (no stride of its own)."""
    a = doc['accessors'][i]
    view = doc['bufferViews'][a['bufferView']]
    kind, size = CT[a['componentType']]
    n = NC[a['type']]
    if view.get('byteStride', 0) not in (0, size * n):
        raise SystemExit('a stretch of the laid file is laid with a stride: this step knows the file as the bake laid it')
    return view.get('byteOffset', 0) + a.get('byteOffset', 0), a['count'] * n * size, kind, n


def read(doc, blob, i):
    off, length, kind, n = stretch(doc, i)
    return np.frombuffer(blob, dtype=kind, count=length // np.dtype(kind).itemsize, offset=off).reshape(-1, n)


def moss(pos, nor, N):
    S, H, R = N['side'], N['height'], N['run']
    a = np.radians(S['towardDeg'])
    plan = nor[:, [0, 2]] / np.maximum(np.linalg.norm(nor[:, [0, 2]], axis=1, keepdims=True), 1e-9)
    side = np.maximum(smooth(S['cos'][0], S['cos'][1], plan @ np.array([np.cos(a), np.sin(a)])), smooth(S['up'][0], S['up'][1], nor[:, 1]))
    y = pos[:, 1]
    height = np.where(y < H['from'], 0.0, 1 - smooth(H['whole'], H['to'], y))
    # Round the trunk by the place in plan, down it by the height: runs much longer than they are wide.
    run = smooth(R['edge'][0], R['edge'][1], value_noise(np.stack([pos[:, 0] / R['acrossM'], y / R['downM'], pos[:, 2] / R['acrossM']], 1), int(N['seed'])))
    return N['most'] * side * height * (N['between'] + (1 - N['between']) * run)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--from', dest='src', required=True, help='the folder of the laid file, as the bake wrote it')
    ap.add_argument('--out', required=True, help='the folder to write into (public/models/boardwalk of the tree)')
    ap.add_argument('--numbers', default=os.path.join(HERE, 'moss_trunk.json'))
    args = ap.parse_args()
    N = json.load(open(args.numbers))
    if os.path.abspath(args.src) == os.path.abspath(args.out):
        raise SystemExit('--from and --out are one folder: the step reads the file as it was laid and writes beside it, never over it')
    raw = open(os.path.join(args.src, N['file']), 'rb').read()
    if hashlib.sha256(raw).hexdigest() != N['laidSha256']:
        raise SystemExit(f"{N['file']}: not the file as the bake laid it (sha256 {hashlib.sha256(raw).hexdigest()}); the step reads no other")
    jl = struct.unpack('<I', raw[12:16])[0]
    doc = json.loads(raw[20:20 + jl])
    start = 28 + jl
    blob = raw[start:start + struct.unpack('<I', raw[20 + jl:24 + jl])[0]]
    prims = [(doc['materials'][prim['material']]['name'], prim) for mesh in doc['meshes'] for prim in mesh['primitives']]
    mine = [prim for name, prim in prims if name == N['material']]
    if len(mine) != 1:
        raise SystemExit(f"{N['file']}: {len(mine)} shapes wear {N['material']}; the step knows one")
    prim = mine[0]
    off, length, kind, n = stretch(doc, prim['attributes']['COLOR_0'])
    if kind != '<u2' or n != 4:
        raise SystemExit('COLOR_0 of the bark is not four 16-bit numbers a point: this step knows the file as the bake laid it')
    pos = read(doc, blob, prim['attributes']['POSITION']).astype(np.float64)
    nor = read(doc, blob, prim['attributes']['NORMAL']).astype(np.float64)
    col = read(doc, blob, prim['attributes']['COLOR_0']).copy()
    was = col[:, 0].astype(np.float64) / 65535
    now = np.maximum(was, moss(pos, nor, N))
    col[:, 0] = np.round(np.clip(now, 0, 1) * 65535).astype('<u2')
    out = bytearray(raw)
    out[start + off:start + off + length] = col.astype('<u2').tobytes()
    out = bytes(out)
    # Proof: every stretch of the buffer but the one is as it was; so are the text and all that lies round the buffer.
    blob2 = out[start:start + len(blob)]
    differ = []
    for name, p in prims:
        for key, i in sorted(list(p['attributes'].items()) + [('indices', p['indices'])]):
            o, ln, _, _ = stretch(doc, i)
            a, b = hashlib.sha256(blob[o:o + ln]).hexdigest(), hashlib.sha256(blob2[o:o + ln]).hexdigest()
            print(f"{name:18s} {key:10s} {ln:8d} bytes  {a[:16]} -> {b[:16]}  {'same' if a == b else 'CHANGED'}")
            if a != b:
                differ.append((name, key))
    if differ != [(N['material'], 'COLOR_0')] or out[:start] != raw[:start] or out[start + len(blob):] != raw[start + len(blob):] or len(out) != len(raw):
        raise SystemExit(f'more than the one stretch differs: {differ}')
    keep = col[:, 1:] == read(doc, blob, prim['attributes']['COLOR_0'])[:, 1:]
    if not keep.all():
        raise SystemExit('green, blue or the fourth of COLOR_0 differs')
    os.makedirs(args.out, exist_ok=True)
    with open(os.path.join(args.out, N['file']), 'wb') as f:
        f.write(out)
    changed = int((col[:, 0] != read(doc, blob, prim['attributes']['COLOR_0'])[:, 0]).sum())
    print(f"the red of {N['material']}: mean {was.mean():.3f} -> {now.mean():.3f}; {changed} of {len(was)} points changed; none lower")
    print(f"{N['file']}: {len(out)} bytes (as laid: {len(raw)}), sha256 {hashlib.sha256(out).hexdigest()}")


if __name__ == '__main__':
    sys.exit(main())
