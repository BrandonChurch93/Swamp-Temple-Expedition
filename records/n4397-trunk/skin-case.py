# The measure of the new case of src/scenes/heart/stone.test.ts, line for line in python (the heart's take 72): read before the case is written.
#   python3 skin-case.py <ABS glb> ...
import sys, json, math, importlib.util
spec = importlib.util.spec_from_file_location('skin', '/home/user/workspace/ste/out/work/trunk/skin.py'); S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
L = json.load(open('/home/user/workspace/ste/out/work/wt-far2/world/layout.json'))
heart = [a for a in L['areas'] if a.get('unit') == 'heart'][0]; eye = [c for c in heart['cameras'] if c['scene'].startswith('12 ')][0]['p']
trunk = [s for s in heart['solids'] if s['name'] == 'Giant tree of the heart, trunk'][0]; cx, cz = trunk['centre'][0], trunk['centre'][2]
def rings_of(P):
    by = {}
    for p in P: by.setdefault(round(float(p[1]) * 1e4) / 1e4, []).append(p)
    out = []
    for y in sorted(by):
        ps = by[y]
        if len(ps) < 64: continue
        at = sorted((math.atan2(p[2] - cz, p[0] - cx), math.hypot(p[0] - cx, p[2] - cz)) for p in ps); at = [q for i, q in enumerate(at) if i == 0 or q[0] - at[i - 1][0] > 1e-9]
        n = len(at); mean = sum(q[1] for q in at) / n; w = max(1, round(0.06 / (2 * math.pi * mean / n)))
        out.append((y, [q[0] for q in at], [at[i][1] - sum(at[(i + k) % n][1] for k in range(-w, w + 1)) / (2 * w + 1) for i in range(n)]))
    return out
def relief_at(ring, a):
    ang, rel = ring[1], ring[2]; n = len(ang); hi = next((i for i, v in enumerate(ang) if v >= a), -1); i1 = 0 if hi == -1 else hi; i0 = (i1 - 1 + n) % n; a0, a1 = ang[i0], ang[i1]
    if i1 == 0:
        if a >= a0: a1 += 2 * math.pi
        else: a0 -= 2 * math.pi
    t = 0 if a1 == a0 else (a - a0) / (a1 - a0); return rel[i0] + (rel[i1] - rel[i0]) * t
def likeness(rings, lower=0.12):
    xs, ys = [], []
    for ring in rings:
        if not (0.7 <= ring[0] <= 2.2): continue
        lo = min(rings, key=lambda r: abs(r[0] - (ring[0] - lower)))
        if abs(lo[0] - (ring[0] - lower)) > 0.03: continue
        for i, a in enumerate(ring[1]):
            if math.sin(a) * (eye[2] - cz) > 0: xs.append(ring[2][i]); ys.append(relief_at(lo, a))
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys); sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys)); return round(sxy / math.sqrt(sum((x - mx) ** 2 for x in xs) * sum((y - my) ** 2 for y in ys)), 4), len(xs)
for p in sys.argv[1:]:
    P, j = S.read(p); R = rings_of(P); same = [(r[0], R[len(R) // 2][1], R[len(R) // 2][2]) for r in R]
    print(p.split('/')[-2], 'rings', len(R), 'likeness', likeness(R), 'one ring repeated', likeness(same))
