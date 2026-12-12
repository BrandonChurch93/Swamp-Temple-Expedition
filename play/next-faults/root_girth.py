# By code, no picture: the girth of each pale root across its own run, cut by cut (how tall against how wide), apart from how the run bows.
# A piece is cut in short lengths along its run (by the order of its points along its longest own axis); in each cut the points' spread upward (y) and
# level across the cut's own way is read. Also: where the roots lie against the water's height of the layout's area.
#   python3 root_girth.py <file.glb> [<water y>]
import json, struct, sys, numpy as np
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]; water = float(sys.argv[2]) if len(sys.argv) > 2 else None
def acc(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    t = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[a['componentType']]; k = {'SCALAR': 1, 'VEC3': 3}[a['type']]
    return np.frombuffer(bin_, dtype=t, count=a['count'] * k, offset=off).reshape(-1, k).astype(np.float64)
def pieces(P, I):
    key = {}; ids = np.empty(len(P), int)
    for i, p in enumerate(np.round(P, 4)): ids[i] = key.setdefault(tuple(p), len(key))
    par = list(range(len(key)))
    def f(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for a, b_, c in ids[I]: ra = f(a); par[f(b_)] = ra; par[f(c)] = ra
    out = {}
    for i in range(len(P)): out.setdefault(f(ids[i]), []).append(i)
    return [P[v] for v in out.values()]
rows = []; allp = []
for m in g['meshes']:
    for pr in m['primitives']:
        P = acc(pr['attributes']['POSITION']); I = acc(pr['indices']).astype(int).reshape(-1, 3)
        for pc in pieces(P, I):
            if len(pc) < 8: continue
            allp.append(pc); c = pc - pc.mean(0); w, v = np.linalg.eigh(c.T @ c); ax = v[:, 2]; t = c @ ax; order = np.argsort(t); span = t.max() - t.min(); cuts = max(4, int(span / 0.06)); tall = []; wide = []
            edges = np.linspace(t.min(), t.max(), cuts + 1); mids = np.array([pc[(t >= edges[k]) & (t <= edges[k + 1])].mean(0) if ((t >= edges[k]) & (t <= edges[k + 1])).any() else [np.nan] * 3 for k in range(cuts)])
            for k in range(1, cuts - 1):
                q = pc[(t >= edges[k]) & (t <= edges[k + 1])]
                if len(q) < 6 or np.isnan(mids[k - 1]).any() or np.isnan(mids[k + 1]).any(): continue
                way = mids[k + 1] - mids[k - 1]; way[1] = 0; nrm = np.linalg.norm(way)
                if nrm < 1e-6: continue
                way /= nrm; side = np.array([-way[2], 0, way[0]]); s = (q - q.mean(0)) @ side
                tall.append(q[:, 1].max() - q[:, 1].min()); wide.append(s.max() - s.min())
            if tall: rows.append((span, np.median(tall), np.median(wide), np.median(np.array(tall) / np.maximum(wide, 1e-9)), pc[:, 1].min(), pc[:, 1].max(), np.ptp(c @ v[:, 1]), np.ptp(c @ v[:, 0])))
r = np.array(rows); A = np.concatenate(allp)
print('%s: roots %d; run m median %.2f; girth, cut by cut: tall m median %.3f, wide m median %.3f, tall over wide: median %.2f, least %.2f, most %.2f; roots under 0.7: %d' % (sys.argv[1].split('/')[-1], len(r), np.median(r[:, 0]), np.median(r[:, 1]), np.median(r[:, 2]), np.median(r[:, 3]), r[:, 3].min(), r[:, 3].max(), int((r[:, 3] < 0.7).sum())))
print('  the whole root as a body (what the first measure read): second span m median %.3f, third span m median %.3f, third over second median %.2f' % (np.median(r[:, 6]), np.median(r[:, 7]), np.median(r[:, 7] / r[:, 6])))
print('  heights: all roots lie between y %.3f and %.3f (a layer %.3f m deep); each root spans in height median %.3f m, most %.3f m' % (A[:, 1].min(), A[:, 1].max(), np.ptp(A[:, 1]), np.median(r[:, 5] - r[:, 4]), (r[:, 5] - r[:, 4]).max()))
if water is not None: print('  against the water at y %.3f: points over it %d of %d (%.1f%%); roots whose top is over it %d of %d; highest point %.3f m over it' % (water, int((A[:, 1] > water).sum()), len(A), 100 * (A[:, 1] > water).mean(), int((r[:, 5] > water).sum()), len(r), A[:, 1].max() - water))
