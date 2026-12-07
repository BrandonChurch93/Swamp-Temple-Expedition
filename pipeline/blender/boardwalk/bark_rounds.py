"""The bark sheet of ONE trunk laid a named number of times round it (take 134): a trunk that stands close to the eye.

The lead's word of Dec 7, 2026, 10:44 AM MT, passed on by the deputy at 10:45 AM MT (it calls itself n3071): "the
boardwalk beside `LOOK`, of yours the bark's blotched plates on the right trunk (your worst place 2)". SEEN before
this was written, unmarked, beside `LOOK` (frames of `boardwalk.look` at the film tier with take 128 and with take
130): take 130 laid the sheet twice round each of the four near trunks instead of four times; on the trunk that
stands at the frame's right edge a strand of the sheet then draws as a broad, soft plate, a few of them across what
the frame shows of the trunk, where `LOOK`'s right trunk has many fine, long, upright ridges. MEASURED by code
(11:08 AM MT): that trunk is `near-trunk-right-of-the-break.glb`, 7.2 to 8.5 m from the view's camera, about 5.8 m
round at the water: twice round, one sheet covers about 2.9 m of it, nearly twice the sheet's own tile of 1.5 m.

The step takes a trunk's file as it lies and, with no Blender, multiplies the u of the trunk's own skin so that the
sheet lies `toRounds` times round it. The skin is found as widen_bark.py finds it: the points of the bark's list that
hang together (by the list's triangles) and whose v is their height over the list's lowest point by `trunk.uvTileM`,
each to 1 part in 10,000; a limb, a knee or a root has its v along its own line and stays as it is. It stops if the
skin's u does not run from 0 to the row's `fromRounds` (so it cannot be run on its own output, and not on a file
that take 130 has not widened), or if `toRounds` is no whole number of 1 or more (the sheet must close round the
trunk). No point moves; no other list of the file and no other number of the bark's list changes; the file keeps
its length. The rows stand in shapes.json beside this file (barkRounds). No bpy: binary glTF by hand.

  python3 pipeline/blender/boardwalk/bark_rounds.py --tree <worktree whose laid files are read> --out <folder>
"""
import json, os, struct, sys
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

HERE = os.path.dirname(os.path.abspath(__file__))
def flag(name):
    return sys.argv[sys.argv.index('--' + name) + 1] if '--' + name in sys.argv else None
TREE, OUT = flag('tree'), flag('out')
SH = json.load(open(os.path.join(HERE, 'shapes.json'), encoding='utf8')); W = SH['barkRounds']; TILE = SH['trunk']['uvTileM']
CFG = json.load(open(os.path.join(TREE, 'config', 'showcase.json'), encoding='utf8'))
UNIT = os.path.basename(HERE); FOLDER = os.path.dirname(CFG['units'][UNIT]['build']['models'])
os.makedirs(OUT, exist_ok=True)

def view(J, B, i, fmt, n):
    """An accessor of 32 bit numbers as an array, and where its bytes lie."""
    A = J['accessors'][i]; V = J['bufferViews'][A['bufferView']]
    assert V.get('byteStride') in (None, 4 * n) and 'sparse' not in A, A
    off = V.get('byteOffset', 0) + A.get('byteOffset', 0)
    return np.frombuffer(B, dtype=fmt, count=A['count'] * n, offset=off).reshape(-1, n), off

for row in W['rows']:
    name, was, to = row['file'], row['fromRounds'], row['toRounds']
    assert float(to) == int(to) and to >= 1, (name, to)
    d = open(os.path.join(TREE, FOLDER, name), 'rb').read()
    assert d[:4] == b'glTF' and struct.unpack_from('<I', d, 8)[0] == len(d)
    n = struct.unpack_from('<I', d, 12)[0]; J = json.loads(d[20:20 + n]); start = 20 + n + 8; B = d[start:]
    prims = [p for m in J['meshes'] for p in m['primitives'] if J['materials'][p['material']]['name'] == W['material']]
    assert len(prims) == 1, (name, len(prims))
    P = prims[0]; at = P['attributes']
    assert J['accessors'][at['POSITION']]['componentType'] == 5126 and J['accessors'][at['TEXCOORD_0']]['componentType'] == 5126
    pos, _ = view(J, B, at['POSITION'], '<f4', 3); uv, uv_off = view(J, B, at['TEXCOORD_0'], '<f4', 2)
    I = J['accessors'][P['indices']]; ifmt = {5123: '<u2', 5125: '<u4'}[I['componentType']]
    idx, _ = view(J, B, P['indices'], ifmt, 1); tri = idx.reshape(-1, 3).astype(np.int64)
    count = len(pos); rows = np.concatenate([tri[:, 0], tri[:, 1]]); cols = np.concatenate([tri[:, 1], tri[:, 2]])
    ncomp, lab = connected_components(coo_matrix((np.ones(len(rows)), (rows, cols)), shape=(count, count)), directed=False)
    # The trunk's own skin: v (the file's v runs down: 1 less the bake's) is the height over the lowest point by the tile.
    fits = np.abs(uv[:, 1] - (1 - (pos[:, 1] - pos[:, 1].min()) / TILE)) < 1e-4
    bad = np.bincount(lab, weights=~fits, minlength=ncomp)
    skin = (bad == 0)[lab]
    assert skin.sum() >= W['leastShareOfPoints'] * count, (name, int(skin.sum()), count)
    u = uv[skin, 0]; rounds = float(u.max())
    assert abs(u.min()) < 1e-6 and abs(rounds - was) < 1e-6, (name, float(u.min()), rounds, was)
    uv2 = uv.copy(); uv2[skin, 0] = (uv[skin, 0].astype(np.float64) * (to / rounds)).astype('<f4')
    out = bytearray(d); out[start + uv_off:start + uv_off + uv2.nbytes] = uv2.astype('<f4').tobytes()
    out = bytes(out); assert len(out) == len(d)
    diff = np.flatnonzero(np.frombuffer(out, dtype=np.uint8) != np.frombuffer(d, dtype=np.uint8))
    assert len(diff) and diff.min() >= start + uv_off and diff.max() < start + uv_off + uv2.nbytes
    open(os.path.join(OUT, name), 'wb').write(out)
    girth = pos[skin]; mid = girth[:, [0, 2]].mean(axis=0); far = np.hypot(girth[:, 0] - mid[0], girth[:, 2] - mid[1])
    print('ROUNDS', name, {'points': count, 'lists that hang together': int(ncomp), 'points of the skin': int(skin.sum()),
                           'rounds': [rounds, float(to)], 'the skin from its own middle line, m (least, middle, most)': [round(float(v), 3) for v in (far.min(), np.median(far), far.max())],
                           'bytes': len(out), 'bytes changed': int(len(diff))})
