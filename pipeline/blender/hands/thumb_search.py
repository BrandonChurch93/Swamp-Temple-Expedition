"""The search that found the shut thumb's three angles and two bends (poses.closed.thumb of proportions.json, hand take 28).
Run from the root of the bake's tree: blender -b --python pipeline/blender/hands/thumb_search.py -- 0.3
(the number: how far from the index toward the middle finger the thumb's end is drawn, a share). It reads build.py
without its last line, so nothing is built; it prints the best five and where the thumb's bones then lie, in hands.
Run it with poses.closed.thumbStated off to search from the fingers as the bake shuts them."""
import sys, re, math, random, json
src = open('pipeline/blender/hands/build.py').read()
assert src.rstrip().endswith('main()'); src = src.rstrip()[:-len('main()')]
import os; __file__ = os.path.abspath('pipeline/blender/hands/build.py'); exec(compile(src, __file__, 'exec'))
CH = chains(); C = P['poses']['closed']; centre, axis, radius = rod(CH)
def fk(c, rest, splay, flex, base=None):
    M = rest; head = c.base; pts = []
    for i in range(3):
        M = M @ turn(splay if i == 0 else 0.0, flex[i]).to_matrix()
        tail = head + M @ Vector((0, c.bones[i], 0)); pts.append((head.copy(), tail.copy())); head = tail
    return pts
def dist(p):
    rel = p - centre; return (rel - axis * rel.dot(axis)).length
A = pose_angles(CH, 'closed'); tg = []
for k in ('index', 'middle'):
    c = CH[k]; f = A['fingers'][k]; pts = fk(c, Matrix((c.side, c.dir, c.up)).transposed(), f['splayDeg'], f['flexDeg'])
    mid = pts[1][0].lerp(pts[1][1], 0.5); rel = mid - centre; out = (rel - axis * rel.dot(axis)).normalized()
    tg.append((mid, out, float(c.half_thick(c.joints[1] + c.bones[1] * 0.5)))); print(k, [tuple(round(x / L, 3) for x in p) for p in (pts[0][0], pts[1][0], pts[2][0], pts[2][1])], round(dist(mid) / L, 3))
t = CH['thumb']; share = float(sys.argv[sys.argv.index('--') + 1]) if '--' in sys.argv else 0.3
tip_thick = float(t.half_thick(t.joints[2] + t.bones[2]))
target = tg[0][0].lerp(tg[1][0], share) + tg[0][1].lerp(tg[1][1], share).normalized() * (tg[0][2] + tip_thick)
print('rod', tuple(round(x / L, 3) for x in centre), tuple(round(x, 3) for x in axis), round(radius / L, 3), 'target', tuple(round(x / L, 3) for x in target), 'base', tuple(round(x / L, 3) for x in t.base))
def cost(v):
    yaw, pitch, roll, f1, f2 = v
    d, up = thumb_frame({'yawDeg': yaw, 'pitchDeg': pitch, 'rollDeg': roll})
    pts = fk(t, Matrix((d.cross(up), d, up)).transposed(), 0.0, [0.0, f1, f2]); pen = 0.0; hug = 0.0
    for i, (h, tl) in enumerate(pts):
        for k in (0.5, 0.75, 1.0) if i == 0 else (0.25, 0.5, 0.75, 1.0):
            over = m(C['thumbOverFingers']) if i > 0 else 0.0
            need = radius + over + float(t.half_thick(t.joints[i] + t.bones[i] * k)) - m(C['press'])
            gap = (dist(h.lerp(tl, k)) - need) / L
            pen += min(0.0, gap) ** 2
            if i > 0 and k >= 0.5: hug += max(0.0, gap) ** 2
    return hug + 60 * pen + 0.3 * ((pts[2][1].x - target.x) / L) ** 2 + 2e-5 * ((pitch - 45) ** 2 + (yaw - 20) ** 2) / 100 + 1e-5 * (f1 - f2) ** 2 / 100, pts
lo = [-45, 15, 40, 0, 0]; hi = [45, 95, 200, C['thumbLimitsDeg'][0], C['thumbLimitsDeg'][1]]
random.seed(7); best = None
for n in range(40000):
    v = [random.uniform(a, b) for a, b in zip(lo, hi)]; c0 = cost(v)[0]
    if best is None or c0 < best[0]: best = (c0, v)
c0, v = best; step = 8.0
while step > 0.2:
    moved = False
    for i in range(5):
        for s in (-step, step):
            w = list(v); w[i] = min(hi[i], max(lo[i], w[i] + s)); c1 = cost(w)[0]
            if c1 < c0: c0, v, moved = c1, w, True
    if not moved: step /= 2
c0, pts = cost(v)
print('BEST', [round(x, 1) for x in v], 'cost', c0, 'tip from target (hands)', round((pts[2][1] - target).length / L, 4))
for i, (h, tl) in enumerate(pts): print(' bone', i, tuple(round(x / L, 3) for x in h), tuple(round(x / L, 3) for x in tl), 'dist', round(dist(h) / L, 3), round(dist(tl) / L, 3))
