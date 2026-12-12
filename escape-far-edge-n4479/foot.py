# The foot of the torrents' made file against the water at tick 900 (0.197 m) and the eye (0.275 m). Numbers only.
import sys, numpy as np
exec(open('out/work/escape-edge/cast.py').read().split("BOX = {")[0].replace("J = json.load(open(sys.argv[1]))", "J = json.load(open('out/work/escape-boil/main-fb5b11846.escape.test.preview.json'))"))
name, pos, tri, mat = load('/home/user/workspace/hero-work/public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb')[0]
WATER = 0.1972
print('eye %.3f m; flat things at the height of the eye meet the row %.1f' % (P[1], cast(np.array([[P[0] + f[0] * 1e6, P[1], P[2] + f[2] * 1e6]]))[0, 1]))
for side, sel in (('left', pos[:, 0] < 0), ('right', pos[:, 0] > 0)):
    p = pos[sel]
    for lo, hi in ((0, 0.1), (0.1, WATER), (WATER, 0.3), (0.3, 0.45), (0.45, 0.7), (0.7, 1.2), (1.2, 3.0)):
        q = p[(p[:, 1] >= lo) & (p[:, 1] < hi)]
        if len(q): print('%s, y %.2f..%.2f: %6d points, |x| %.2f..%.2f (the wall at 2.70), z %.2f..%.2f' % (side, lo, hi, len(q), np.abs(q[:, 0]).min(), np.abs(q[:, 0]).max(), q[:, 2].min(), q[:, 2].max()))
# the part of the made file over the water and under 0.6 m: where it shows, uncovered by anything nearer of the same file is not reckoned
c = pos[tri]; low = (c[:, :, 1].max(1) < 0.6) & (c[:, :, 1].max(1) > WATER)
m = mask(pos, tri[low]); ys, xs = np.nonzero(m)
print('triangles wholly under 0.6 m with a corner over the water: %d; cast: %d px, rows %d..%d, cols %d..%d' % (low.sum(), m.sum(), ys.min(), ys.max(), xs.min(), xs.max()))
for k, (x0, x1) in (('cols 0..429', (0, 430)), ('cols 430..849', (430, 850)), ('cols 850..1279', (850, 1280))):
    mm = m[:, x0:x1]; yy = np.nonzero(mm.any(1))[0]
    print('  %s: %d px, rows %s' % (k, mm.sum(), '%d..%d' % (yy.min(), yy.max()) if len(yy) else 'none'))
# the highest point of the foot's swell: the made file's top height by distance from the wall, in the lowest metre
for side, sg in (('left', -1), ('right', 1)):
    p = pos[(pos[:, 0] * sg > 0) & (pos[:, 1] < 1.0)]
    for a, b in ((0.0, 0.5), (0.5, 1.0), (1.0, 1.5), (1.5, 2.0), (2.0, 2.7)):
        q = p[(2.7 - np.abs(p[:, 0]) >= a) & (2.7 - np.abs(p[:, 0]) < b)]
        if len(q): print('%s, %.1f..%.1f m from the wall: %6d points under 1 m, y %.2f..%.2f, nine tenths under %.2f' % (side, a, b, len(q), q[:, 1].min(), q[:, 1].max(), np.percentile(q[:, 1], 90)))
