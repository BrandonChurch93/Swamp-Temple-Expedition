# n4263, point 5: by code, no draw. Rays from the camera of alligator.test (state of boardwalk.test, tick 479) through
# places of the frame (2720 x 1530): what each ray meets first, and, where that is the water's sheet, what lies first
# under it and how deep. Skinned models stand in the pose their file holds (the list hands no bones for them).
import json, math, sys, collections
import numpy as np
sys.path.insert(0, 'out/work/near/sight'); import who
from skin import skinned
cam = who.cam_alligator(); ahead = cam['at'] - cam['p']; ahead /= np.linalg.norm(ahead); right = np.cross(ahead, [0, 1, 0]); right /= np.linalg.norm(right); up = np.cross(right, ahead)
th = math.tan(math.radians(cam['vfov']) / 2); tw = th * who.W / who.H; WATER = -1.2
SHEETS = {'boardwalk.swamp-water-boardwalk': (-12, 14, 38, 56), 'crossing.swamp-water-crossing': (-10, 10, 21.75, 40)}
b = json.load(open('out/work/near/sight/flagged.json'))['boardwalk.test']['all']
X0, X1, Y0, Y1, STEP = 600, 2320, 380, 1530, 20
T = []; names = []; tid = []
for t in b:
    if t['is'] != 'model': continue
    j, _ = who.glb(t['file']); prs = skinned(t['file'], t['pose']) if j.get('skins') else who.prims(t['file'], t['pose'])
    for pr in prs:
        tri = pr['v'][pr['idx']]; d = tri - cam['p']; z = d @ ahead
        if (z < 0.02).all(): continue
        zz = np.maximum(z, 0.02); u = ((d @ right) / zz / tw + 1) / 2 * who.W; v = (1 - (d @ up) / zz / th) / 2 * who.H; cross = (z < 0.02).any(1)
        keep = cross | ((u.max(1) > X0 - STEP) & (u.min(1) < X1 + STEP) & (v.max(1) > Y0 - STEP) & (v.min(1) < Y1 + STEP))
        if keep.any(): names.append(f"{t['part']} | {pr['mat']}"); T.append(tri[keep]); tid.append(np.full(int(keep.sum()), len(names) - 1))
T = np.concatenate(T); tid = np.concatenate(tid); A = T[:, 0]; E1 = T[:, 1] - A; E2 = T[:, 2] - A
d = T - cam['p']; z = np.maximum(d @ ahead, 0.02); U = ((d @ right) / z / tw + 1) / 2 * who.W; V = (1 - (d @ up) / z / th) / 2 * who.H
near = ((T - cam['p']) @ ahead < 0.02).any(1); umin, umax, vmin, vmax = U.min(1) - 1, U.max(1) + 1, V.min(1) - 1, V.max(1) + 1
def cast(px, py):
    dirn = ahead + right * ((px / who.W) * 2 - 1) * tw + up * (1 - (py / who.H) * 2) * th; dirn /= np.linalg.norm(dirn)
    c = np.nonzero(near | ((umin <= px) & (umax >= px) & (vmin <= py) & (vmax >= py)))[0]; hits = []
    if len(c):
        e1, e2 = E1[c], E2[c]; p = np.cross(dirn, e2); det = (e1 * p).sum(1); ok = np.abs(det) > 1e-12; inv = np.where(ok, 1 / np.where(ok, det, 1), 0)
        s = cam['p'] - A[c]; uu = (s * p).sum(1) * inv; q = np.cross(s, e1); vv = (q @ dirn) * inv; tt = (e2 * q).sum(1) * inv
        hit = ok & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 0.02)
        hits = sorted((float(tt[k]), names[tid[c[k]]]) for k in np.nonzero(hit)[0])
    tw_ = (WATER - cam['p'][1]) / dirn[1] if dirn[1] < 0 else None; sheets = []
    if tw_:
        P = cam['p'] + dirn * tw_; sheets = [n for n, (a, b_, c_, d_) in SHEETS.items() if a <= P[0] <= b_ and c_ <= P[2] <= d_]
    return dirn, hits, (tw_ if sheets else None), sheets
rows = []
for py in range(Y0, Y1, STEP):
    for px in range(X0, X1, STEP):
        dirn, hits, tw_, sheets = cast(px + 0.5, py + 0.5)
        first = hits[0] if hits else None
        if tw_ is not None and (first is None or first[0] > tw_):
            under = first; depth = None if under is None else WATER - (cam['p'] + dirn * under[0])[1]
            rows.append((px, py, 'WATER', len(sheets), under[1] if under else 'nothing', depth, tw_))
        else: rows.append((px, py, first[1] if first else 'nothing', 0, None, None, first[0] if first else None))
json.dump(rows, open('out/work/near/sight/rays.json', 'w'))
ZONES = {'the animal\'s box as creatures gave it (1375..1785 x 429..702)': (1375, 1785, 429, 702), 'right of that box (1785..2300 x 429..702)': (1785, 2300, 429, 702), 'below that box (1375..1785 x 702..1000)': (1375, 1785, 702, 1000), 'left and below, where the body lies under the water (700..1375 x 600..1000)': (700, 1375, 600, 1000), 'low in the middle (1000..1800 x 1000..1530)': (1000, 1800, 1000, 1530)}
out = open('out/work/near/sight/rays.txt', 'w'); print(f"{len(rows)} rays, one every {STEP} px, over x {X0}..{X1}, y {Y0}..{Y1}; {len(T)} triangles of {len(names)} surfaces in reach", file=out)
for zn, (a, b_, c_, d_) in ZONES.items():
    R = [r for r in rows if a <= r[0] < b_ and c_ <= r[1] < d_]; n = len(R); print(f"\n{zn}: {n} rays", file=out)
    top = collections.Counter(r[2] for r in R)
    for k, v in top.most_common(8): print(f"  met first: {k}: {v / n:.0%}", file=out)
    W = [r for r in R if r[2] == 'WATER']; two = sum(1 for r in W if r[3] == 2)
    if W: print(f"  of the {len(W)} rays that meet the water first ({two} where the two sheets overlap), first under it:", file=out)
    und = collections.defaultdict(list)
    for r in W: und[r[4]].append(r)
    for k, v in sorted(und.items(), key=lambda kv: -len(kv[1]))[:9]:
        dep = [r[5] for r in v if r[5] is not None]
        print(f"    {k}: {len(v) / len(W):.0%}; frame x {min(r[0] for r in v)}..{max(r[0] for r in v)}, y {min(r[1] for r in v)}..{max(r[1] for r in v)}" + (f"; {min(dep):.2f} to {max(dep):.2f} m under the surface (middle {np.median(dep):.2f})" if dep else ''), file=out)
out.close()
