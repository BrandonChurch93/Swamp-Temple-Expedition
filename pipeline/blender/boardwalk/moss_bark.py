"""Moss in streaks up the flanks of a trunk, by the file's own mask (take 131).

The deputy's note of Dec 7, 2026, that reached the builder at 5:19 AM MT: "near: boardwalk: trunks dark and flat
where `LOOK` has deep furrowed bark lit warm". Seen in take 130's frame beside `LOOK`, unmarked: `LOOK`'s trunks carry
moss and lichen in streaks up their flanks; ours carry moss at the foot alone (the bake's `rootMoss`: the red of the
points' colour on skin that looks up, at the foot).

The step takes a trunk's file as it lies and, with no Blender, raises the red of the colour of the points of the
trunk's own skin (found as widen_bark.py finds it: the points of the bark's list that hang together and whose v is
their height by `trunk.uvTileM`) in `streaks` streaks: each stands at a place round the trunk drawn for it, is
`widthOfRound` of the round wide, starts at `fromM` (a height in the layout's frame) and fades out toward a top drawn
from `topM`; it wanders a little with the height. The page grows moss where the red says so, broken by its own grain
(src/world/surfaces.ts). A point's red is never lowered: the foot's moss stays, and a second run on the step's own
output writes the same bytes. No point moves; nothing but the bytes of the bark's colours changes; the file keeps its
length. The numbers stand in shapes.json beside this file (mossBark). No bpy: binary glTF by hand.

  python3 pipeline/blender/boardwalk/moss_bark.py --tree <worktree whose laid files are read> --out <folder>
"""
import json, os, struct, sys, zlib
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

HERE = os.path.dirname(os.path.abspath(__file__))
def flag(name):
    return sys.argv[sys.argv.index('--' + name) + 1] if '--' + name in sys.argv else None
TREE, OUT = flag('tree'), flag('out')
SH = json.load(open(os.path.join(HERE, 'shapes.json'), encoding='utf8')); M = SH['mossBark']; TILE = SH['trunk']['uvTileM']
CFG = json.load(open(os.path.join(TREE, 'config', 'showcase.json'), encoding='utf8'))
UNIT = os.path.basename(HERE); FOLDER = os.path.dirname(CFG['units'][UNIT]['build']['models'])
os.makedirs(OUT, exist_ok=True)

def view(J, B, i, fmt, n):
    """An accessor as an array, and where its bytes lie."""
    A = J['accessors'][i]; V = J['bufferViews'][A['bufferView']]
    assert V.get('byteStride') in (None, np.dtype(fmt).itemsize * n) and 'sparse' not in A, A
    off = V.get('byteOffset', 0) + A.get('byteOffset', 0)
    return np.frombuffer(B, dtype=fmt, count=A['count'] * n, offset=off).reshape(-1, n), off

for name in M['files']:
    d = open(os.path.join(TREE, FOLDER, name), 'rb').read()
    assert d[:4] == b'glTF' and struct.unpack_from('<I', d, 8)[0] == len(d)
    n = struct.unpack_from('<I', d, 12)[0]; J = json.loads(d[20:20 + n]); start = 20 + n + 8; B = d[start:]
    prims = [p for m in J['meshes'] for p in m['primitives'] if J['materials'][p['material']]['name'] == M['material']]
    assert len(prims) == 1, (name, len(prims))
    P = prims[0]; at = P['attributes']
    assert J['accessors'][at['POSITION']]['componentType'] == 5126 and J['accessors'][at['TEXCOORD_0']]['componentType'] == 5126
    pos, _ = view(J, B, at['POSITION'], '<f4', 3); uv, _ = view(J, B, at['TEXCOORD_0'], '<f4', 2)
    C = J['accessors'][at['COLOR_0']]; ncol = {'VEC3': 3, 'VEC4': 4}[C['type']]
    cfmt, cmax = {5126: ('<f4', 1.0), 5123: ('<u2', 65535.0), 5121: ('u1', 255.0)}[C['componentType']]
    col, col_off = view(J, B, at['COLOR_0'], cfmt, ncol)
    I = J['accessors'][P['indices']]; ifmt = {5123: '<u2', 5125: '<u4'}[I['componentType']]
    idx, _ = view(J, B, P['indices'], ifmt, 1); tri = idx.reshape(-1, 3).astype(np.int64)
    count = len(pos); rows = np.concatenate([tri[:, 0], tri[:, 1]]); cols = np.concatenate([tri[:, 1], tri[:, 2]])
    ncomp, lab = connected_components(coo_matrix((np.ones(len(rows)), (rows, cols)), shape=(count, count)), directed=False)
    fits = np.abs(uv[:, 1] - (1 - (pos[:, 1] - pos[:, 1].min()) / TILE)) < 1e-4
    bad = np.bincount(lab, weights=~fits, minlength=ncomp)
    skin = (bad == 0)[lab]
    assert skin.sum() >= M['leastShareOfPoints'] * count, (name, int(skin.sum()), count)
    u = uv[:, 0].astype(np.float64); rounds = float(u[skin].max())
    assert abs(u[skin].min()) < 1e-6 and abs(rounds - round(rounds)) < 1e-6 and rounds >= 1, (name, rounds)
    frac = (u / rounds) % 1.0; y = pos[:, 1].astype(np.float64)
    rng = np.random.default_rng(zlib.crc32(name.encode('utf8')) + int(M['seed']))
    red = np.zeros(count); tops = []
    for k in range(int(M['streaks'])):
        a = rng.uniform(0.0, 1.0); w = rng.uniform(*M['widthOfRound']); top = rng.uniform(*M['topM']); s = rng.uniform(*M['strength'])
        ph = rng.uniform(0.0, 2 * np.pi); tops.append(round(float(top), 2))
        centre = a + M['wanderOfRound'] * np.sin(y * M['wanderPerM'] + ph)
        across = np.exp(-(np.abs(((frac - centre + 0.5) % 1.0) - 0.5) / w) ** 2)
        up = np.clip((top - y) / (top - M['fromM']), 0.0, 1.0) ** M['fadePow']
        red = np.maximum(red, s * across * up)
    red[~skin] = 0.0; red[y < M['fromM']] = 0.0
    old = col[:, 0].astype(np.float64) / cmax
    new = np.maximum(old, red)
    col2 = col.copy()
    col2[:, 0] = new.astype(cfmt) if cmax == 1.0 else np.round(new * cmax).astype(cfmt)
    out = bytearray(d); out[start + col_off:start + col_off + col2.nbytes] = col2.tobytes()
    out = bytes(out); assert len(out) == len(d)
    diff = np.flatnonzero(np.frombuffer(out, dtype=np.uint8) != np.frombuffer(d, dtype=np.uint8))
    assert len(diff) and diff.min() >= start + col_off and diff.max() < start + col_off + col2.nbytes
    above = skin & (y >= M['fromM'])
    open(os.path.join(OUT, name), 'wb').write(out)
    print('MOSSED', name, {'points': count, 'points of the skin': int(skin.sum()), 'rounds': rounds, 'colour': [C['type'], C['componentType']],
                           'points raised': int((new > old + 1e-6).sum()), 'mean red of the skin above fromM': [round(float(old[above].mean()), 4), round(float(new[above].mean()), 4)],
                           'tops m': tops, 'y of the skin': [round(float(y[skin].min()), 2), round(float(y[skin].max()), 2)], 'bytes': len(out), 'bytes changed': int(len(diff))})
