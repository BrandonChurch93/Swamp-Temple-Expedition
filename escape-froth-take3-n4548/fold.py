# Scratch (note n4548): how hard the heaps fold, by code: the angle between two triangles that share an edge, over the
# triangles that lie wholly under 0.70 m in the first file, weighed by the edge's length. Numbers only.
# use: fold.py <the file as main has it> <a file> [<a file> ...]
import sys, numpy as np
exec(open(__file__.rsplit('/', 1)[0] + '/glb.py').read())
def pts(p):
    j, blob = read(p); pr = j['meshes'][0]['primitives'][0]
    pos, _ = get(j, blob, pr['attributes']['POSITION']); idx, _ = get(j, blob, pr['indices']); return pos.astype(np.float64), idx.reshape(-1, 3).astype(np.int64)
a, tri = pts(sys.argv[1]); key = np.unique(np.round(a, 5), axis=0, return_inverse=True)[1].ravel()
low = a[tri][:, :, 1].max(1) <= 0.70; t = tri[low]; tk = key[t]
e = np.concatenate([np.stack([tk[:, k], tk[:, (k + 1) % 3]], 1) for k in range(3)]); f = np.tile(np.arange(len(t)), 3); c = np.concatenate([t[:, [k, (k + 1) % 3]] for k in range(3)])
es = np.sort(e, 1); o = np.lexsort((es[:, 1], es[:, 0])); es, f, c = es[o], f[o], c[o]
same = (es[1:] == es[:-1]).all(1); i = np.nonzero(same)[0]
for p in sys.argv[1:]:
    b, _ = pts(p); v = b[t]; n = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0]); ln = np.linalg.norm(n, axis=1); ok = ln > 1e-12; n[ok] /= ln[ok, None]
    f0, f1 = f[i], f[i + 1]; g = ok[f0] & ok[f1]; ang = np.degrees(np.arccos(np.clip(np.abs((n[f0[g]] * n[f1[g]]).sum(1)), 0, 1)))
    L = np.linalg.norm(b[c[i][g][:, 0]] - b[c[i][g][:, 1]], axis=1); W = L.sum(); so = np.argsort(ang); cum = np.cumsum(L[so]) / W
    print('%s: shared edges %d, %.1f m; fold middle %.1f deg, nine tenths %.1f deg (by length); of the length folded over 30 deg %.1f %%, over 60 deg %.1f %%; of edges longer than 0.10 m folded over 30 deg %.1f %%' % (p.split('/')[-1] if 'take3' not in p else 'take3/' + p.split('/')[-1], g.sum(), W, ang[so][np.searchsorted(cum, 0.5)], ang[so][np.searchsorted(cum, 0.9)], 100 * L[ang > 30].sum() / W, 100 * L[ang > 60].sum() / W, 100 * L[(ang > 30) & (L > 0.10)].sum() / max(L[L > 0.10].sum(), 1e-9)))
