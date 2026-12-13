# The measure the new case of src/scenes/heart/stone.test.ts takes, in python, to read numbers before the case is written (the heart's take 72).
#   python3 skin-simple.py <ABS glb> ...
import sys, json, math, importlib.util
import numpy as np
spec = importlib.util.spec_from_file_location('skin', '/home/user/workspace/ste/out/work/trunk/skin.py'); S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
def like(p, lag=0.12, y0=0.7, y1=2.2, halfM=0.06, camZ=-39.8):
    P, j = S.read(p); ys = np.round(P[:, 1], 4); rings = {}
    for y in np.unique(ys):
        m = ys == y
        if m.sum() >= 64: rings[float(y)] = P[m]
    hs = sorted(rings); rel = {}; seen = {}
    for h in hs:
        R = rings[h][:-1]   # the ring's last point is its first again
        c = R[:, [0, 2]].mean(0); d = R[:, [0, 2]] - c; r = np.hypot(d[:, 0], d[:, 1]); n = len(r); w = max(1, round(halfM / (2 * math.pi * r.mean() / n)))
        ext = np.concatenate([r[-w:], r, r[:w]]); mean = np.convolve(ext, np.ones(2 * w + 1) / (2 * w + 1), mode='valid'); rel[h] = r - mean; seen[h] = d[:, 1] * (camZ - c[1]) > 0
    A, B = [], []
    for h in hs:
        if not (y0 <= h <= y1): continue
        g = min(hs, key=lambda q: abs(q - (h - lag)))
        if abs(g - (h - lag)) > 0.03 or len(rel[g]) != len(rel[h]): continue
        m = seen[h]; A += list(rel[h][m]); B += list(rel[g][m])
    A, B = np.array(A), np.array(B); A -= A.mean(); B -= B.mean()
    return round(float((A * B).sum() / math.sqrt((A * A).sum() * (B * B).sum())), 4), len(A)
for p in sys.argv[1:]:
    print(p.split('/')[-2], {L: like(p, L) for L in (0.06, 0.12, 0.24)})
