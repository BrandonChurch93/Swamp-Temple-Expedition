#!/usr/bin/env python3
"""
mend_deck.py: a step on two laid plank files of the boardwalk, before `weather_planks.py`; no bake run (no
Blender, no bpy).

    python3 pipeline/blender/boardwalk/mend_deck.py --from <folder of the laid files> --out <folder>

Why (the reader's words of Dec 12, 2026, passed in the deputy's note n4726, d: the approved picture of the break,
S02, has "a level mossy deck with a pale root"; kit/00-README.md: "the boardwalk holds what S02 shows, with its
broken end"): as laid, the deck has no board from z 40.45 to z 40.75, where the walker's stop at the broken end
is and the layout's floor still runs; its last boards are short and slope; and three torn boards lie stacked on
them, over the fallen branch. From the camera of S02 that reads as a heap, and the dark underside shows through
the hole.

What it does: it turns and moves whole boards, and nothing else. A board is the points of a file that its
triangles join (welded by place). No point moves against another point of its board: every board keeps its
shape, its faces, its masks and its place on the sheet. Each file's row in `mend_deck.json` (beside this script)
lists what is done, board by board; a board is named by the middle of its box as laid, in metres:

- `lay`: the board is laid level (its long side at `yawDeg` in plan, from +x toward +z; its face up) with its
  middle at `to`;
- `copy`: one more board, the named one again, laid as `lay` lays it; `turned` end for end; its place on the
  sheet moved by `uv`, so that it does not wear its twin's grain;
- `drop`: the board leaves the file.

It writes the files into `--out` as laid files: the same surfaces, the same numbers a point, no tone and no
patch (those are `weather_planks.py`'s, which reads these files next, as it stands). A file this step has
written says so in `asset.extras`, and the step will not read such a file again.

Nothing here is drawn from a clock or from a generator: every number is in `mend_deck.json`. It prints, for each
file it writes, its boards, its triangles, its bytes and its sha256.
"""
import argparse
import hashlib
import json
import os
import struct
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
MARK = 'mendDeck'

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


def raw_accessor(doc, blob, i):
    """The numbers of an accessor in the kind the file holds them (nothing scaled, nothing rounded)."""
    a = doc['accessors'][i]
    view = doc['bufferViews'][a['bufferView']]
    kind, size = CT[a['componentType']]
    n = NC[a['type']]
    off = view.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = view.get('byteStride', 0)
    if stride and stride != size * n:
        rows = np.frombuffer(blob, dtype='u1', count=stride * a['count'], offset=off).reshape(a['count'], stride)[:, :size * n].copy()
        return rows.view(kind).reshape(a['count'], n).copy()
    return np.frombuffer(blob, dtype=kind, count=a['count'] * n, offset=off).reshape(a['count'], n).copy()


def read_prims(doc, blob):
    prims = []
    for mesh in doc['meshes']:
        for prim in mesh['primitives']:
            if any(node.get('matrix') or node.get('rotation') or node.get('scale') or node.get('translation') for node in doc['nodes']):
                raise SystemExit('a node of the file is moved or turned: the step reads files whose points are the world\'s')
            p = {'attrs': {}, 'meta': {}}
            for name, i in prim['attributes'].items():
                a = doc['accessors'][i]
                p['attrs'][name] = raw_accessor(doc, blob, i)
                p['meta'][name] = {'componentType': a['componentType'], 'type': a['type'], 'normalized': bool(a.get('normalized'))}
            p['idx'] = raw_accessor(doc, blob, prim['indices']).reshape(-1).astype(np.int64)
            prims.append(p)
    return prims


def write_glb(path, doc, prims, take):
    doc = json.loads(json.dumps(doc))
    views, accs, chunks = [], [], []
    at = 0

    def put(data, meta, target, bounds=False):
        nonlocal at
        b = np.ascontiguousarray(data.astype(CT[meta['componentType']][0])).tobytes()
        pad = (-len(b)) % 4
        views.append({'buffer': 0, 'byteLength': len(b), 'byteOffset': at, 'target': target})
        acc = {'bufferView': len(views) - 1, 'componentType': meta['componentType'], 'count': int(data.shape[0]), 'type': meta['type']}
        if meta.get('normalized'):
            acc['normalized'] = True
        if bounds:
            acc['max'] = [float(v) for v in data.astype('<f4').max(0)]
            acc['min'] = [float(v) for v in data.astype('<f4').min(0)]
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
            for name in prim['attributes']:
                attrs[name] = put(p['attrs'][name], p['meta'][name], 34962, bounds=name == 'POSITION')
            wide = len(p['attrs']['POSITION']) > 65535
            prim['indices'] = put(p['idx'].reshape(-1, 1), {'componentType': 5125 if wide else 5123, 'type': 'SCALAR'}, 34963)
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


def boards_of(prims):
    """Which board each point of each primitive belongs to: the points of the file welded by place, joined by its triangles."""
    allp = np.concatenate([p['attrs']['POSITION'].astype(np.float64) for p in prims])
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
        w = inv[start:start + len(p['attrs']['POSITION'])][p['idx'].reshape(-1, 3)]
        for a, b, c in w.tolist():
            ra, rb = find(a), find(b)
            if rb != ra:
                parent[rb] = ra
            rc = find(c)
            if rc != ra:
                parent[rc] = ra
        start += len(p['attrs']['POSITION'])
    root = np.array([find(i) for i in range(n)])[inv]
    return root, allp


def frame_of(pts):
    """A board's own middle and sides: its long side, its face (the thin side, turned up) and the side across."""
    uniq = np.unique(np.round(pts * 1e4).astype(np.int64), axis=0) / 1e4
    cov = np.cov((uniq - uniq.mean(0)).T)
    _, vecs = np.linalg.eigh(cov)
    long_axis = vecs[:, 2]
    face = vecs[:, 0]
    if face[1] < 0:
        face = -face
    long_axis = long_axis - face * float(long_axis @ face)
    long_axis = long_axis / np.linalg.norm(long_axis)
    across = np.cross(face, long_axis)
    rel = uniq - uniq.mean(0)
    mid = uniq.mean(0)
    for axis in (long_axis, across, face):
        s = rel @ axis
        mid = mid + axis * (s.max() + s.min()) / 2
    return mid, long_axis, across, face


def turn_for(pts, yaw_deg, turned):
    """The turn and the middle that lay a board level: its long side at `yaw_deg` in plan, its face up."""
    mid, long_axis, across, face = frame_of(pts)
    yaw = np.radians(float(yaw_deg))
    L = np.array([np.cos(yaw), 0.0, np.sin(yaw)])
    N = np.array([0.0, 1.0, 0.0])
    if (long_axis @ L < 0) != bool(turned):
        long_axis = -long_axis
        across = -across
    W = np.cross(N, L)
    R = np.outer(L, long_axis) + np.outer(W, across) + np.outer(N, face)
    return R, mid


def do_file(src, dst, row, take):
    doc, blob = read_glb(src)
    if MARK in doc.get('asset', {}).get('extras', {}):
        raise SystemExit(f'{src}: this step has written the file already; give it the file as the bake laid it')
    prims = read_prims(doc, blob)
    root, allp = boards_of(prims)
    roots = np.unique(root)
    mids = {int(r): (allp[root == r].max(0) + allp[root == r].min(0)) / 2 for r in roots}
    starts = np.cumsum([0] + [len(p['attrs']['POSITION']) for p in prims])

    def board(at):
        at = np.array(at, dtype=np.float64)
        best = min(mids, key=lambda r: float(np.linalg.norm(mids[r] - at)))
        if np.linalg.norm(mids[best] - at) > 0.02:
            raise SystemExit(f'{src}: no board has its middle at {at.tolist()} (the nearest is at {mids[best].round(3).tolist()})')
        return best

    used = set()
    keep = np.ones(len(allp), dtype=bool)
    moved = {name: [p['attrs'][name].astype(np.float64) for p in prims] for name in ('POSITION', 'NORMAL', 'TANGENT')}
    more = [[] for _ in prims]          # for each primitive: (points of the copied board in it, turn, middle, to, uv)
    for op in row['boards']:
        r = board(op['board'])
        kind = op['do']
        if kind != 'copy':
            if r in used:
                raise SystemExit(f'{src}: the board at {op["board"]} is named twice')
            used.add(r)
        sel = root == r
        if kind == 'drop':
            keep &= ~sel
            continue
        if kind not in ('lay', 'copy'):
            raise SystemExit(f'{src}: {kind} is no deed of this step')
        R, mid = turn_for(allp[sel], op['yawDeg'], op.get('turned', False))
        to = np.array(op['to'], dtype=np.float64)
        for k, p in enumerate(prims):
            mine = sel[starts[k]:starts[k + 1]]
            if not mine.any():
                continue
            if kind == 'lay':
                moved['POSITION'][k][mine] = (moved['POSITION'][k][mine] - mid) @ R.T + to
                moved['NORMAL'][k][mine] = moved['NORMAL'][k][mine] @ R.T
                moved['TANGENT'][k][mine, :3] = moved['TANGENT'][k][mine, :3] @ R.T
            else:
                more[k].append((np.nonzero(mine)[0], R, mid, to, op.get('uv', [0.0, 0.0])))
    out = []
    boards = len(roots) - sum(1 for op in row['boards'] if op['do'] == 'drop') + sum(1 for op in row['boards'] if op['do'] == 'copy')
    for k, p in enumerate(prims):
        n = len(p['attrs']['POSITION'])
        mine = keep[starts[k]:starts[k + 1]]
        attrs = {name: data.copy() for name, data in p['attrs'].items()}
        for name in ('POSITION', 'NORMAL', 'TANGENT'):
            attrs[name] = moved[name][k]
        tri = p['idx'].reshape(-1, 3)
        tri = tri[mine[tri].all(1)]
        new_index = np.cumsum(mine) - 1
        parts = {name: [data[mine]] for name, data in attrs.items()}
        tris = [new_index[tri]]
        count = int(mine.sum())
        # The copies read the board as laid, never as an earlier line of the list has moved it.
        src_tri = p['idx'].reshape(-1, 3)
        for ids, R, mid, to, uv in more[k]:
            lookup = np.full(n, -1, dtype=np.int64)
            lookup[ids] = np.arange(len(ids)) + count
            for name, data in p['attrs'].items():
                d = data[ids].astype(np.float64) if name in ('POSITION', 'NORMAL', 'TANGENT', 'TEXCOORD_0') else data[ids]
                if name == 'POSITION':
                    d = (d - mid) @ R.T + to
                elif name == 'NORMAL':
                    d = d @ R.T
                elif name == 'TANGENT':
                    d = np.concatenate([d[:, :3] @ R.T, d[:, 3:4]], axis=1)
                elif name == 'TEXCOORD_0':
                    d = d + np.array(uv, dtype=np.float64)
                parts[name].append(d)
            t = src_tri[(lookup[src_tri] >= 0).all(1)]
            tris.append(lookup[t])
            count += len(ids)
        out.append({'attrs': {name: np.concatenate(chunks) for name, chunks in parts.items()}, 'meta': p['meta'], 'idx': np.concatenate(tris).reshape(-1)})
    raw = write_glb(dst, doc, out, take)
    return boards, sum(len(p['idx']) // 3 for p in out), len(raw), hashlib.sha256(raw).hexdigest()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--from', dest='src', required=True, help='the folder of the laid files, as the bake wrote them')
    ap.add_argument('--out', required=True, help='the folder to write the mended laid files into (weather_planks.py reads them next)')
    ap.add_argument('--numbers', default=os.path.join(HERE, 'mend_deck.json'))
    args = ap.parse_args()
    N = json.load(open(args.numbers))
    if os.path.abspath(args.src) == os.path.abspath(args.out):
        raise SystemExit('--from and --out are one folder: the step reads the files as they were laid and writes beside them, never over them')
    os.makedirs(args.out, exist_ok=True)
    for row in N['files']:
        boards, tris, size, sha = do_file(os.path.join(args.src, row['file']), os.path.join(args.out, row['file']), row, N['take'])
        print(f"{row['file']}: {boards} boards, {tris} triangles, {size} bytes, sha256 {sha}")


if __name__ == '__main__':
    sys.exit(main())
