"""The bark sheet of a trunk laid fewer times round it, so that its furrows come out broader (take 130).

The deputy's note of Dec 7, 2026, that reached the builder at 5:19 AM MT (it calls itself n3049): "near: boardwalk:
trunks dark and flat where `LOOK` has deep furrowed bark lit warm". MEASURED before this was written (the four
trunks of the view `boardwalk.look` as they lie): the bark's sheet lies 4 times round each trunk (u from 0 to 4) and
once every `trunk.uvTileM` up it; in the frame its strands draw as thin upright lines, where `LOOK`'s furrows are
about a hand wide. The masks of those trunks darken almost nothing above 1 m (wet 0, open 0.95 in the mean), and in
shade the frame's bark is as dark as `LOOK`'s: so the step changes the breadth of the furrows and nothing else.

The step takes a trunk's file as it lies and, with no Blender, multiplies the u of the trunk's own skin by
`roundTimes`: the points of the bark's list that hang together (by the list's triangles) and whose v is their height
over the list's lowest point by `trunk.uvTileM`, each to 1 part in 10,000: that is the skin the bake lays ring by
ring; a limb, a knee or a root has its v along its own line and stays as it is. It stops if the skin's u does not run
from 0 to `fromRounds` (so it cannot be run on its own output), or if the new number of rounds is no whole number
(the sheet must close round the trunk). No point moves; no other list of the file and no other number of the bark's
list changes; the file keeps its length. The numbers stand in shapes.json beside this file (widenBark). No bpy:
binary glTF by hand.

  python3 pipeline/blender/boardwalk/widen_bark.py --tree <worktree whose laid files are read> --out <folder>
"""
import json, os, struct, sys
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

HERE = os.path.dirname(os.path.abspath(__file__))
def flag(name):
    return sys.argv[sys.argv.index('--' + name) + 1] if '--' + name in sys.argv else None
TREE, OUT = flag('tree'), flag('out')
SH = json.load(open(os.path.join(HERE, 'shapes.json'), encoding='utf8')); W = SH['widenBark']; TILE = SH['trunk']['uvTileM']
CFG = json.load(open(os.path.join(TREE, 'config', 'showcase.json'), encoding='utf8'))
UNIT = os.path.basename(HERE); FOLDER = os.path.dirname(CFG['units'][UNIT]['build']['models'])
os.makedirs(OUT, exist_ok=True)

def view(J, B, i, fmt, n):
    """An accessor of 32 bit numbers as an array, and where its bytes lie."""
    A = J['accessors'][i]; V = J['bufferViews'][A['bufferView']]
    assert V.get('byteStride') in (None, 4 * n) and 'sparse' not in A, A
    off = V.get('byteOffset', 0) + A.get('byteOffset', 0)
    return np.frombuffer(B, dtype=fmt, count=A['count'] * n, offset=off).reshape(-1, n), off

for name in W['files']:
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
    bad = np.bincount(lab, weights=~fits, minlength=ncomp); size = np.bincount(lab, minlength=ncomp)
    skin = (bad == 0)[lab]
    assert skin.sum() >= W['leastShareOfPoints'] * count, (name, int(skin.sum()), count)
    u = uv[skin, 0]; rounds = float(u.max())
    assert abs(u.min()) < 1e-6 and abs(rounds - W['fromRounds']) < 1e-6, (name, float(u.min()), rounds)
    new_rounds = rounds * W['roundTimes']; assert abs(new_rounds - round(new_rounds)) < 1e-9 and new_rounds >= 1, new_rounds
    uv2 = uv.copy(); uv2[skin, 0] = (uv[skin, 0].astype(np.float64) * W['roundTimes']).astype('<f4')
    out = bytearray(d); out[start + uv_off:start + uv_off + uv2.nbytes] = uv2.astype('<f4').tobytes()
    out = bytes(out); assert len(out) == len(d)
    diff = np.flatnonzero(np.frombuffer(out, dtype=np.uint8) != np.frombuffer(d, dtype=np.uint8))
    assert len(diff) and diff.min() >= start + uv_off and diff.max() < start + uv_off + uv2.nbytes
    open(os.path.join(OUT, name), 'wb').write(out)
    print('WIDENED', name, {'points': count, 'lists that hang together': int(ncomp), 'of the skin': int((bad == 0).sum()), 'points of the skin': int(skin.sum()),
                            'rounds': [rounds, new_rounds], 'bytes': len(out), 'bytes changed': int(len(diff))})
