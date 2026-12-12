# n4260: by code, no draw. Where the sun of the arrival (world/layout.json, sun.on_arrival.direction_to_sun) reaches the water
# plane of the crossing, with every model of the outside units in its way: each triangle over the plane is sampled by
# points, each point is carried down the sun's line to the plane, and the cell (0.1 m) it lands in is in shade. What is
# left is in the sun. Then the sunlit cells are placed in the frame of crossing.test (the camera of S03).
import json, math, sys
import numpy as np
from scipy import ndimage
sys.path.insert(0, 'out/work/near/sight'); import who
Y = -1.2; X0, X1, Z0, Z1 = -10.0, 10.0, 20.0, 37.0; CELL = 0.1
sun = np.array(who.L['sun']['on_arrival']['direction_to_sun'], float); sun /= np.linalg.norm(sun)
nx, nz = int((X1 - X0) / CELL), int((Z1 - Z0) / CELL); shade = np.zeros((nz, nx), bool); by = {}
rng = np.random.default_rng(1936)
a = json.load(open('out/work/near/sight/crossing.json'))['all']
for t in a:
    if t['is'] != 'model' or t.get('unit') not in ('landing', 'boardwalk', 'crossing', 'causeway', 'gate'): continue
    for pr in who.prims(t['file'], t['pose']):
        tri = pr['v'][pr['idx']]
        if not (tri[:, :, 1] > Y + 0.02).any(): continue
        tri = tri[(tri[:, :, 1] > Y + 0.02).any(1)]
        k = (tri[:, :, 1] - Y) / sun[1]; fx = tri[:, :, 0] - k * sun[0]; fz = tri[:, :, 2] - k * sun[2]      # where each corner's shadow falls
        keep = (fx.max(1) > X0) & (fx.min(1) < X1) & (fz.max(1) > Z0) & (fz.min(1) < Z1)
        if not keep.any(): continue
        tri = tri[keep]; fx = fx[keep]; fz = fz[keep]
        area = 0.5 * np.abs((fx[:, 1] - fx[:, 0]) * (fz[:, 2] - fz[:, 0]) - (fx[:, 2] - fx[:, 0]) * (fz[:, 1] - fz[:, 0])) / CELL ** 2
        n = np.clip(np.ceil(area * 4), 1, 60000).astype(np.int64); rep = np.repeat(np.arange(len(tri)), n)
        r1 = np.sqrt(rng.random(len(rep))); r2 = rng.random(len(rep)); w = np.stack([1 - r1, r1 * (1 - r2), r1 * r2], 1)
        p = (tri[rep] * w[:, :, None]).sum(1); p = p[p[:, 1] > Y]
        kk = (p[:, 1] - Y) / sun[1]; gx = np.floor((p[:, 0] - kk * sun[0] - X0) / CELL).astype(np.int64); gz = np.floor((p[:, 2] - kk * sun[2] - Z0) / CELL).astype(np.int64)
        ok = (gx >= 0) & (gx < nx) & (gz >= 0) & (gz < nz)
        if ok.any():
            first = ~shade[gz[ok], gx[ok]]; shade[gz[ok], gx[ok]] = True
            key = f"{t['part']} | {pr['mat']}"; by[key] = by.get(key, 0) + int(ok.sum())
lit = ~shade
cam = who.cam_of_layout('crossing.test'); ahead = cam['at'] - cam['p']; ahead /= np.linalg.norm(ahead); right = np.cross(ahead, [0, 1, 0]); right /= np.linalg.norm(right); up = np.cross(right, ahead)
th = math.tan(math.radians(cam['vfov']) / 2); tw = th * who.W / who.H
def px(x, z):
    d = np.stack([x, np.full_like(x, Y), z], 1) - cam['p']; zz = d @ ahead
    return ((d @ right) / zz / tw + 1) / 2 * who.W, (1 - (d @ up) / zz / th) / 2 * who.H
out = open('out/work/near/sight/sun.txt', 'w')
print(f"the sun {sun.round(3).tolist()}, {math.degrees(math.asin(sun[1])):.1f} deg high; the plane y {Y}, x {X0} to {X1}, z {Z0} to {Z1}, cells of {CELL} m; in the sun {lit.mean():.3%} of the cells", file=out)
lab, n = ndimage.label(lit); rows = []
for i in range(1, n + 1):
    zs, xs = np.nonzero(lab == i)
    if len(zs) < 12: continue
    x = X0 + (xs + 0.5) * CELL; z = Z0 + (zs + 0.5) * CELL; u, v = px(x, z)
    rows.append((len(zs), x.min(), x.max(), z.min(), z.max(), u.min(), u.max(), v.min(), v.max()))
for r in sorted(rows, reverse=True)[:40]:
    inframe = r[6] > 0 and r[5] < who.W and r[8] > 0 and r[7] < who.H
    print(f"  a patch in the sun of {r[0] * CELL * CELL:6.2f} m2: x {r[1]:.1f} to {r[2]:.1f}, z {r[3]:.1f} to {r[4]:.1f} | in the frame of crossing.test: x {r[5]:.0f} to {r[6]:.0f}, y {r[7]:.0f} to {r[8]:.0f}{'' if inframe else ' (out of the frame)'}", file=out)
print('what shades the plane, by landed points:', sorted(by.items(), key=lambda kv: -kv[1])[:10], file=out)
np.save('out/work/near/sight/sun-lit.npy', lit); out.close()
