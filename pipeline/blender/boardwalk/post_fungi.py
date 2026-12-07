"""Shelf fungi on the plank that stands on end at the deck's break (take 132).

The deputy's note n3057 of Dec 7, 2026, 7:33 AM MT: "`boardwalk.test` beside `S02` on `main`: the foreground is tilted
broken planks; `S02`'s is a whole deck end with a root lying over it, a gap, shelf fungi on the post." MEASURED by
code for the report of 8:08 AM MT (the layout's camera of that picture): the layout's plank on end at the break
stands where the picture has its post, and no shelf of ours grows there: the boardwalk's shelves grow on its trunks
alone.

The step takes the unit's file of shelves as it lies and, with no Blender, adds `count` shelves on the face of the
drawn thing of a solid of the layout (`solid`, its laid file `on`) that is turned toward the camera of a view of the
config (`view`). Each added shelf is one of the file's own shelves again (drawn from them), turned about the upright
line so that it grows out of that face, brought to a width drawn from `acrossM`, and set with its root `intoM` inside
the face, at a height over the thing's foot drawn from `overFootM`, one after another upward, no two at one height.
Where the face is found: a ray from before the face onto the triangles of the laid file, at the shelf's middle and at
both ends of its root; a place where one of the three misses the wood, or where the wood is not flat within `flatM`,
is drawn again. No shelf of the file moves; every list of the file is written again in its order; nothing of
world/layout.json is changed and no solid is added: the shelves are dressing. The draws come from a generator seeded
with the config's seed and the file's name, so two runs write the same bytes. The step is run on the file as it lay
before it, never on its own output: it stops where a shelf already grows at the thing. The numbers stand in
shapes.json beside this file (postFungi). No bpy: binary glTF by hand.

  python3 pipeline/blender/boardwalk/post_fungi.py --tree <worktree whose laid files, config and layout are read> --out <folder>
"""
import json, math, os, random, struct, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
def flag(name):
    return sys.argv[sys.argv.index('--' + name) + 1] if '--' + name in sys.argv else None
TREE, OUT = flag('tree'), flag('out')
K = json.load(open(os.path.join(HERE, 'shapes.json'), encoding='utf8'))['postFungi']
CFG = json.load(open(os.path.join(TREE, 'config', 'showcase.json'), encoding='utf8'))
LAY = json.load(open(os.path.join(TREE, CFG['world']['layout']['path']), encoding='utf8'))
UNIT = os.path.basename(HERE); FOLDER = os.path.join(TREE, os.path.dirname(CFG['units'][UNIT]['build']['models']))
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1'}
WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

def load(path):
    b = open(path, 'rb').read(); assert b[:4] == b'glTF' and struct.unpack('<I', b[8:12])[0] == len(b), path
    n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    assert len(g['buffers']) == 1 and 'images' not in g, 'one buffer and no picture inside is read'
    def read(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; k = WIDE[a['type']]; assert v.get('byteStride') in (None, 0) and 'sparse' not in a
        return np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    return g, read

def move_of(g, mesh):
    """Where a mesh stands: the moves of its node and of the nodes over it (no turn and no scale is read)."""
    parent = {c: i for i, nd in enumerate(g['nodes']) for c in nd.get('children', [])}; holders = [i for i, nd in enumerate(g['nodes']) if nd.get('mesh') == mesh]
    assert len(holders) == 1, 'a mesh hangs in the file once'
    move = np.zeros(3); k = holders[0]
    while k is not None:
        nd = g['nodes'][k]; assert 'rotation' not in nd and 'scale' not in nd and 'matrix' not in nd, 'a node is turned or scaled'
        move += np.array(nd.get('translation', [0, 0, 0]), dtype=np.float64); k = parent.get(k)
    return move

def pieces(I, count):
    """The piece each point belongs to: points joined by a triangle are of one piece."""
    par = np.arange(count)
    def find(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for t in I:
        a = find(t[0]); par[find(t[1])] = a; par[find(t[2])] = a
    return np.array([find(x) for x in range(count)])

def hit(T, o, d):
    """How far along the ray from o toward d the nearest triangle of T lies, or None."""
    e1 = T[:, 1] - T[:, 0]; e2 = T[:, 2] - T[:, 0]; h = np.cross(d, e2); a = (e1 * h).sum(1)
    ok = np.abs(a) > 1e-12; f = np.where(ok, 1.0 / np.where(ok, a, 1.0), 0.0); s = o - T[:, 0]; u = f * (s * h).sum(1)
    q = np.cross(s, e1); v = f * (q * d).sum(1); t = f * (e2 * q).sum(1)
    m = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-9)
    return float(t[m].min()) if m.any() else None

# The camera of the view, and the thing the shelves grow on: the layout's solid and its laid file.
view = CFG['views'][K['view']]; area = [a for a in LAY['areas'] if a['id'] == CFG['units'][view['unit']]['area']][0]
assert view['unit'] == UNIT, 'the view is of another unit'
cam = np.array([c for c in area['cameras'] if c['picture'] == CFG['keys'][view['beside']]['now']][0]['p'], dtype=np.float64)
solid = [s for s in area['solids'] if s['name'] == K['solid']]; assert len(solid) == 1, K['solid']
g2, read2 = load(os.path.join(FOLDER, K['on'])); T = []
for mi, mesh in enumerate(g2['meshes']):
    mv = move_of(g2, mi)
    for pr in mesh['primitives']:
        P2 = read2(pr['attributes']['POSITION']).astype(np.float64) + mv; T.append(P2[read2(pr['indices']).reshape(-1, 3).astype(np.int64)])
T = np.concatenate(T, axis=0); Q = T.reshape(-1, 3); lo, hi = Q.min(axis=0), Q.max(axis=0); mid = (lo + hi) / 2
sc = np.array(solid[0]['centre'], dtype=np.float64)
assert np.all(np.abs(mid - sc) < np.array(solid[0]['size'], dtype=np.float64)), ('the laid file does not stand at its solid', mid.tolist(), sc.tolist())
to = cam - mid; to[1] = 0.0; to /= np.linalg.norm(to)
axes = [np.array(a, dtype=np.float64) for a in ((1, 0, 0), (-1, 0, 0), (0, 0, 1), (0, 0, -1))]
d = max(axes, key=lambda a: float(a @ to)); tan = np.array([d[2], 0.0, -d[0]])                 # out of the face, and along it
t0, t1 = float((Q @ tan).min()), float((Q @ tan).max()); before = float((Q @ d).max()) + 0.5; foot = float(lo[1])

# The file of shelves: one list of triangles; a shelf is two pieces (its top and its under side) over one root.
src = os.path.join(FOLDER, K['file']); g, read = load(src); views = g['bufferViews']
data = [np.array(read(i)) for i in range(len(g['accessors']))]; target = [views[a['bufferView']].get('target') for a in g['accessors']]
every = [(mi, pr) for mi, mesh in enumerate(g['meshes']) for pr in mesh['primitives']]
assert len(every) == 1 and g['materials'][every[0][1]['material']]['name'] == K['material'], 'one list of triangles, of ' + K['material']
mi, pr = every[0]; names = list(pr['attributes']); assert set(names) <= {'POSITION', 'NORMAL', 'TEXCOORD_0', 'TANGENT', 'COLOR_0'}, names
move = move_of(g, mi)
I = data[pr['indices']].reshape(-1, 3).astype(np.int64); P = data[pr['attributes']['POSITION']].astype(np.float64) + move; count = len(P)
of_point = pieces(I, count); ids = sorted(set(of_point.tolist())); roots = {}
for k in ids:
    pts = np.flatnonzero(of_point == k); xz = np.round(P[pts][:, [0, 2]], 4)
    vals, n = np.unique(xz, axis=0, return_counts=True); j = int(n.argmax()); assert n[j] >= 3, ('a piece without a root', k, int(n.max()))
    roots.setdefault((float(vals[j][0]), float(vals[j][1])), []).append(pts)
shelves = [roots[key] for key in sorted(roots)]
assert all(len(s) == 2 for s in shelves), ('a shelf is two pieces over one root', sorted(set(len(s) for s in shelves)))
near = [key for key in roots if np.all(np.array([key[0], key[1]]) > lo[[0, 2]] - 0.3) and np.all(np.array([key[0], key[1]]) < hi[[0, 2]] + 0.3)]
assert not near, 'a shelf grows at the thing already: the step is run on the file as it lay before it, never on its own output'

rng = random.Random(f"{CFG['seed']}:{UNIT}:post-fungi:{K['file']}:{K['draw']}")
lists = {name: [data[pr['attributes'][name]]] for name in names}; more_tris = []; base = count; made = []; n = K['count']
for i in range(n):
    for _ in range(K['tries']):
        across = rng.uniform(*K['acrossM']); y = foot + K['overFootM'][0] + (i + rng.uniform(0.15, 0.85)) / n * (K['overFootM'][1] - K['overFootM'][0])
        if t1 - t0 < across: continue
        at = rng.uniform(t0 + across / 2, t1 - across / 2)
        hs = [hit(T, tan * (at + e) + np.array([0.0, y, 0.0]) + d * before, -d) for e in (0.0, -across / 2 * K['rootShare'], across / 2 * K['rootShare'])]
        if any(h is None for h in hs) or max(hs) - min(hs) > K['flatM']: continue
        if any(abs(y - m['y']) < K['leastStepM'] and abs(at - m['at']) < (across + m['across']) / 2 for m in made): continue
        break
    else: raise SystemExit(f'shelf {i}: no place on the face in {K["tries"]} draws')
    S = tan * at + np.array([0.0, y, 0.0]) + d * (before - hs[0] - K['intoM'])
    top_under = shelves[rng.randrange(len(shelves))]; pts = np.concatenate(top_under); pts.sort(); A = P[pts]
    under = min(top_under, key=lambda q: float(P[q][:, 1].min())); xz = np.round(A[:, [0, 2]], 4); vals, cnt = np.unique(xz, axis=0, return_counts=True); r = vals[int(cnt.argmax())]
    B = np.array([r[0], float(P[under][:, 1].max()), r[1]])                                             # the root, at the height of the under side's rim
    o = A.mean(axis=0) - B; o[1] = 0.0; o /= np.linalg.norm(o); side = np.array([o[2], 0.0, -o[0]]); wide = float((A @ side).max() - (A @ side).min())
    co = o[0] * d[0] + o[2] * d[2]; si = o[0] * d[2] - o[2] * d[0]; s = across / wide
    def turned(a):
        return np.stack([a[..., 0] * co - a[..., 2] * si, a[..., 1], a[..., 0] * si + a[..., 2] * co], axis=-1)
    lists['POSITION'].append((S + s * turned(A - B) - move).astype(np.float32))
    for name in names:
        if name == 'POSITION': continue
        a = data[pr['attributes'][name]][pts]
        if name == 'NORMAL': a = turned(a.astype(np.float64)).astype(np.float32)
        if name == 'TANGENT': a = np.concatenate([turned(a[:, :3].astype(np.float64)), a[:, 3:]], axis=-1).astype(np.float32)
        lists[name].append(a)
    place = {int(p): j for j, p in enumerate(pts)}; tris = I[np.isin(I[:, 0], pts)]
    more_tris.append(np.vectorize(place.get)(tris) + base); base += len(pts)
    made.append({'y': y, 'at': at, 'across': across, 'overFootM': round(y - foot, 3), 'root': [round(float(x), 3) for x in S], 'acrossM': round(across, 3), 'outOfFaceM': round(float(s * ((A - B) @ o).max()), 3), 'triangles': int(len(tris))})

for name in names:
    i = pr['attributes'][name]; old = data[i]; new = np.concatenate(lists[name], axis=0).reshape(-1, old.shape[1]).astype(old.dtype)
    data[i] = np.ascontiguousarray(new); g['accessors'][i]['count'] = int(len(new))
    if name == 'POSITION': g['accessors'][i]['min'] = [float(x) for x in new.min(axis=0)]; g['accessors'][i]['max'] = [float(x) for x in new.max(axis=0)]
points = int(len(data[pr['attributes']['POSITION']])); assert points == base
I2 = np.concatenate([I] + more_tris, axis=0)
ia = g['accessors'][pr['indices']]; ia['componentType'] = 5123 if points <= 65535 else 5125
data[pr['indices']] = I2.astype(KIND[ia['componentType']]).reshape(-1, 1); ia['count'] = int(I2.size)
# The file again: every list of the file in its order, each in a stretch of its own.
blob = bytearray(); new_views = []
for i, a in enumerate(g['accessors']):
    while len(blob) % 4: blob.append(0)
    raw = np.ascontiguousarray(data[i]).tobytes(); v = {'buffer': 0, 'byteLength': len(raw), 'byteOffset': len(blob)}
    if target[i] is not None: v['target'] = target[i]
    new_views.append(v); blob.extend(raw); a['bufferView'] = i; a.pop('byteOffset', None)
while len(blob) % 4: blob.append(0)
g['bufferViews'] = new_views; g['buffers'][0]['byteLength'] = len(blob)
js = json.dumps(g, separators=(',', ':')).encode('utf8'); js += b' ' * (-len(js) % 4)
total = 12 + 8 + len(js) + 8 + len(blob)
os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, K['file']), 'wb').write(b'glTF' + struct.pack('<II', 2, total) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(blob)) + b'BIN\0' + bytes(blob))
print(json.dumps({'file': K['file'], 'on': K['on'], 'face': [float(x) for x in d], 'faceAlongM': [round(t0, 3), round(t1, 3)], 'footY': round(foot, 3), 'boxOfTheThing': [[round(float(x), 3) for x in lo], [round(float(x), 3) for x in hi]],
                  'shelvesBefore': len(shelves), 'trianglesBefore': int(len(I)), 'triangles': int(len(I2)), 'bytes': total,
                  'made': [{k: v for k, v in m.items() if k not in ('y', 'at', 'across')} for m in made]}, indent=1))
