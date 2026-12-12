# n4260, second pass: every liana piece with 20 points or more in the upper right of alligator.test, measured whole against
# a dense sampling of the near right trunk's built surface; the alligator's own place in the frame.
import json, math, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, 'out/work/near/sight'); import who
exec(open('out/work/near/sight/pieces.py').read().split("out = open(")[0])
rng = np.random.default_rng(4260); pts = []
for p in mesh('boardwalk.near-trunk-right-of-the-break'):
    t = p['v'][p['idx']]; ar = 0.5 * np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1); n = np.maximum(1, (ar / 0.0004).astype(int)); rep = np.repeat(np.arange(len(t)), n)
    r1 = np.sqrt(rng.random(len(rep))); r2 = rng.random(len(rep)); w = np.stack([1 - r1, r1 * (1 - r2), r1 * r2], 1); pts.append((t[rep] * w[:, :, None]).sum(1))
pts = np.concatenate(pts); tree = cKDTree(pts)
out = open('out/work/near/sight/pieces2.txt', 'w'); print(f"the trunk's surface: {len(pts)} points, one in 4 cm2", file=out)
for name, prs in (('liana', mesh('boardwalk.lianas')), ('curtain still', mesh('boardwalk.vine-curtain-across-the-boardwalk', 'still', 'leafy-door-vines'))):
    for pr in prs:
        for P in pieces(pr):
            u, v, z = px(P); ok = (z > 0.1) & (u > 1900) & (u < who.W) & (v > 0) & (v < 800)
            if ok.sum() < 20: continue
            d = tree.query(P)[0]; Q = P[ok]; dq = d[ok]; c = Q - Q.mean(0); s = np.linalg.svd(c, compute_uv=False) / math.sqrt(len(Q))
            # the piece's girth: the middle distance of its points from its own centre line, by slices of height
            yb = np.round(P[:, 1] / 0.05); gir = np.median([np.linalg.norm(P[yb == k][:, [0, 2]] - P[yb == k][:, [0, 2]].mean(0), axis=1).mean() for k in np.unique(yb) if (yb == k).sum() >= 4] or [0])
            print(f"  {name}: {len(P)} points, whole: y {P[:,1].min():.2f}..{P[:,1].max():.2f}, x {P[:,0].min():.2f}..{P[:,0].max():.2f}, z {P[:,2].min():.2f}..{P[:,2].max():.2f}, slice radius {gir:.3f} m; from the bark, whole: least {d.min():.3f}, middle {np.median(d):.3f}, most {d.max():.3f} | in the box {int(ok.sum())} points: frame x {u[ok].min():.0f}..{u[ok].max():.0f}, y {v[ok].min():.0f}..{v[ok].max():.0f}, {z[ok].min():.1f}..{z[ok].max():.1f} m off, length {2*1.73*s[0]:.2f}, off its line {s[1]:.3f} rms; from the bark there: least {dq.min():.3f}, middle {np.median(dq):.3f}, most {dq.max():.3f}", file=out)
ga = by['alligator.big']; j, _ = who.glb(ga['file']); print('the alligator: nodes', len(j['nodes']), 'skins', len(j.get('skins', [])), 'bones in the list entry', len(ga.get('bones') or []), file=out)
for pr in who.prims(ga['file'], ga['pose']):
    u, v, z = px(pr['v']); print(f"  alligator {pr['node']} | {pr['mat']}: world x {pr['v'][:,0].min():.2f}..{pr['v'][:,0].max():.2f}, y {pr['v'][:,1].min():.2f}..{pr['v'][:,1].max():.2f}, z {pr['v'][:,2].min():.2f}..{pr['v'][:,2].max():.2f}; frame x {u.min():.0f}..{u.max():.0f}, y {v.min():.0f}..{v.max():.0f} (bind pose, as the file holds it)", file=out)
out.close()
