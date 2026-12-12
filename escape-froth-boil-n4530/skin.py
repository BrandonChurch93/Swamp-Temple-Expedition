# Scratch (note n4546): are the foot and the fall one skin in the torrents' file, and what did the take move above the foot? Numbers only.
# use: skin.py <the file as main has it> <the take's file>
import sys, numpy as np
exec(open(__file__.rsplit('/', 1)[0] + '/glb.py').read())
def pts(p):
    j, blob = read(p); pr = j['meshes'][0]['primitives'][0]
    pos, _ = get(j, blob, pr['attributes']['POSITION']); idx, _ = get(j, blob, pr['indices']); return pos.astype(np.float64), idx.reshape(-1, 3).astype(np.int64), len(j['meshes']), len(j['meshes'][0]['primitives'])
a, tri, nm, npr = pts(sys.argv[1]); b, _, _, _ = pts(sys.argv[2]); y = a[:, 1]
key = np.unique(np.round(a, 5), axis=0, return_inverse=True)[1].ravel(); t = key[tri]
par = np.arange(key.max() + 1)
def find(v):
    while True:
        nv = par[v]
        if (nv == v).all(): return v
        par[v] = par[nv]; v = par[v]
for _ in range(200):
    r = find(t); m = r.min(1); ch = False
    for k in range(3):
        sel = r[:, k] != m
        if sel.any(): np.minimum.at(par, r[sel, k], m[sel]); ch = True
    if not ch: break
root = find(np.arange(key.max() + 1)); comp = root[key]
ty = y[tri]; cross = (ty.min(1) < 0.70) & (ty.max(1) > 0.70); foot = ty.max(1) <= 0.70; fall = ty.min(1) >= 0.70
print('meshes %d, primitives %d; points %d (%d places), triangles %d; pieces joined by shared places: %d' % (nm, npr, len(a), key.max() + 1, len(tri), len(np.unique(root))))
print('triangles wholly under 0.70 m: %d; wholly over: %d; across 0.70 m (one skin there): %d' % (foot.sum(), fall.sum(), cross.sum()))
cf = set(np.unique(comp[tri[foot]].ravel())); cl = set(np.unique(comp[tri[fall]].ravel()))
print('pieces holding a triangle under 0.70: %d; holding one over: %d; holding both: %d' % (len(cf), len(cl), len(cf & cl)))
d = b - a
for lo, hi in ((0.18, 0.70), (0.70, 0.95), (0.95, 1.20), (1.20, 9)):
    s = (y > lo) & (y <= hi); dy = d[s, 1]
    print('points first at %.2f..%.2f m: %d; lifted by mean %.3f, tenth %.3f, nine tenths %.3f, most %.3f m; along z most %.3f m' % (lo, hi, s.sum(), dy.mean(), np.percentile(dy, 10), np.percentile(dy, 90), np.abs(dy).max(), np.abs(d[s, 2]).max()))
# by piece: its own top and bottom in the first file
top = np.full(key.max() + 1, -1e9); bot = np.full(key.max() + 1, 1e9); np.maximum.at(top, comp, y); np.minimum.at(bot, comp, y)
tc = comp[tri[:, 0]]; ntri = np.bincount(tc, minlength=key.max() + 1); moved = np.abs(d).max(1) > 1e-6
for label, sel in (('wholly under 0.70 m (heaps, crumbs)', top <= 0.70), ('reaching from under 0.70 m to over it (sheets of the fall)', (bot < 0.70) & (top > 0.70)), ('wholly over 0.70 m', bot >= 0.70)):
    ps = sel[comp]; ids = np.nonzero(sel & (ntri > 0))[0]
    print('pieces %s: %d, triangles %d, points %d (moved by the take %d); the largest holds %d triangles; tops %.2f..%.2f m; x %.2f..%.2f, z %.2f..%.2f' % (label, len(ids), ntri[ids].sum(), ps.sum(), (ps & moved).sum(), ntri[ids].max() if len(ids) else 0, top[ids].min(), top[ids].max(), a[ps, 0].min(), a[ps, 0].max(), a[ps, 2].min(), a[ps, 2].max()))
sh = ((bot < 0.70) & (top > 0.70))[comp]; lowpart = sh & (y > 0.18) & (y <= 1.20)
print('of the sheets, points first at 0.18..1.20 m: %d; lifted by tenth %.3f, nine tenths %.3f, most %.3f m' % (lowpart.sum(), np.percentile(d[lowpart, 1], 10), np.percentile(d[lowpart, 1], 90), np.abs(d[lowpart, 1]).max()))
big = np.argsort(-ntri)[:6]; print('six largest pieces: ' + '; '.join('%d triangles, y %.2f..%.2f' % (ntri[i], bot[i], top[i]) for i in big))
