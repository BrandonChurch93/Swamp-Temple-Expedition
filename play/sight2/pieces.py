# n4260: by code, no draw. The pieces of the lianas, the curtain's still sweep and the torn planks, as they stand in the
# frame of alligator.test: where, how straight, how far off the near right trunk's built bark.
import json, math, sys
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
sys.path.insert(0, 'out/work/near/sight'); import who
cam = who.cam_alligator(); ahead = cam['at'] - cam['p']; ahead /= np.linalg.norm(ahead); right = np.cross(ahead, [0, 1, 0]); right /= np.linalg.norm(right); up = np.cross(right, ahead)
th = math.tan(math.radians(cam['vfov']) / 2); tw = th * who.W / who.H
def px(v):
    d = v - cam['p']; z = d @ ahead; return ((d @ right) / z / tw + 1) / 2 * who.W, (1 - (d @ up) / z / th) / 2 * who.H, z
b = json.load(open('out/work/near/sight/flagged.json'))['boardwalk.test']['all']; by = {t['part']: t for t in b}
def mesh(part, node=None, mat=None):
    t = by[part]; out = []
    for pr in who.prims(t['file'], t['pose']):
        if (node is None or pr['node'].startswith(node)) and (mat is None or pr['mat'] == mat): out.append(pr)
    return out
def pieces(pr):
    v = pr['v']; idx = pr['idx']; key = np.round(v, 4); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); f = inv[idx]
    n = inv.max() + 1; e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]]]); g = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n))
    k, lab = connected_components(g, directed=False); return [v[lab[inv] == i] for i in range(k)]
trunk = np.concatenate([p['v'][p['idx']].mean(1) for p in mesh('boardwalk.near-trunk-right-of-the-break')] + [p['v'] for p in mesh('boardwalk.near-trunk-right-of-the-break')]); tree = cKDTree(trunk)
out = open('out/work/near/sight/pieces.txt', 'w')
print(f"camera keys {list(cam.keys())}, frame {who.W} x {who.H}; the near right trunk: {len(trunk)} points, x {trunk[:,0].min():.2f}..{trunk[:,0].max():.2f}, z {trunk[:,2].min():.2f}..{trunk[:,2].max():.2f}", file=out)
def tell(name, prs, box, least=30):
    rows = []
    for pr in prs:
        for P in pieces(pr):
            if len(P) < least: continue
            u, v, z = px(P); ok = (z > 0.1) & (u > box[0]) & (u < box[1]) & (v > box[2]) & (v < box[3])
            if ok.mean() < 0.15: continue
            Q = P[ok]; c = Q - Q.mean(0); s = np.linalg.svd(c, compute_uv=False) / math.sqrt(len(Q)); d = tree.query(Q)[0]
            rows.append((int(ok.sum()), f"  {name}: {len(P)} points, {int(ok.sum())} in the box; frame x {u[ok].min():.0f}..{u[ok].max():.0f}, y {v[ok].min():.0f}..{v[ok].max():.0f}; {z[ok].min():.1f}..{z[ok].max():.1f} m off; world y {Q[:,1].min():.2f}..{Q[:,1].max():.2f}; length {2*1.73*s[0]:.2f} m, off its straight line {s[1]:.3f} m (rms), thick {s[2]:.3f}; from the trunk's points: least {d.min():.3f}, middle {np.median(d):.3f}, most {d.max():.3f} m"))
    for r in sorted(rows, reverse=True)[:14]: print(r[1], file=out)
    print(f"  ({name}: {len(rows)} pieces in the box)", file=out)
UR = (1900, who.W, 0, 800)
print('UPPER RIGHT of the frame (x over 1900, y under 800):', file=out)
tell('liana', mesh('boardwalk.lianas'), UR)
tell('curtain still, vines', mesh('boardwalk.vine-curtain-across-the-boardwalk', 'still', 'leafy-door-vines'), UR)
tell('hanging moss', mesh('boardwalk.hanging-moss'), UR)
tell('reeds', mesh('boardwalk.reeds'), UR, least=200)
ga = by.get('alligator.big'); print('the alligator:', ga['pose']['p'] if ga else None, ga.get('file') if ga else None, file=out)
print('TORN PLANKS, each piece in the whole frame:', file=out)
tell('plank', mesh('boardwalk.torn-planks-at-the-break'), (0, who.W, 0, who.H), least=4)
tell('snapped post', mesh('boardwalk.snapped-posts-at-the-break'), (0, who.W, 0, who.H), least=4)
out.close()
