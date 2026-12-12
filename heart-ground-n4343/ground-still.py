# The leaves and the slabs of the heart's floor in the still of heart.test that stands (main 4bf39c647, preview,
# 1280 by 720), by code (note n4343, point 2). No build, no draw. The leaves' place in the frame is their own
# triangles cast through the layout's camera into a mask held in memory (a picture of its own, never laid on a
# still, never written). What stands in front of the floor (ferns, roots, fallen stones) is not taken off: read
# the colours as near, not exact.
import sys, json, numpy as np
from PIL import Image, ImageDraw
sys.argv = [sys.argv[0]] + sys.argv[1:]
exec(open('out/work/heart-pool/ground.py').read().split("print('the camera of heart.test")[0])
M = 'public/models/heart/stone/'
still = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
s12 = np.asarray(Image.open(sys.argv[2]).convert('RGB').resize((W, H), Image.LANCZOS)).astype(float)
lum = lambda p: 0.2126 * p[..., 0] + 0.7152 * p[..., 1] + 0.0722 * p[..., 2]
def mask_of(sets):
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
    for pos, tri in sets:
        c = cast(pos); ok = (c[tri][:, :, 2] > 0.2).all(1)
        for t in tri[ok]:
            q = c[t][:, :2]
            if q[:, 1].max() < 0 or q[:, 1].min() > H or q[:, 0].max() < 0 or q[:, 0].min() > W: continue
            d.polygon([tuple(v) for v in q], fill=255)
    return np.asarray(im) > 0
leaf, stone = [], []
for fn in ('chamber-paving.glb', 'stepping-slabs-in-front-of-the-altar.glb'):
    for name, pos, tri, mat in load(M + fn): (leaf if name.endswith('leaf-litter') else stone).append((pos, tri))
ml = mask_of(leaf); ms = mask_of(stone) & ~ml
print('cast into the frame (nothing that stands before the floor is taken off): the floors\' stone covers %d pixels, the leaves on it %d pixels (%.1f percent of the floor\'s pixels)' % ((ms | ml).sum(), ml.sum(), 100 * ml.sum() / (ms | ml).sum()))
for tag, y0, y1 in (('rows 480..599', 480, 600), ('rows 600..719', 600, 720)):
    a = ml.copy(); a[:y0] = False; a[y1:] = False; b = ms.copy(); b[:y0] = False; b[y1:] = False
    ca = still[a].mean(0); cb = still[b].mean(0)
    print('  %s: leaves %d px, mean colour %.0f %.0f %.0f (light %.1f); stone %d px, mean colour %.0f %.0f %.0f (light %.1f); leaves against stone %+.1f' % (tag, a.sum(), *ca, lum(still[a]).mean(), b.sum(), *cb, lum(still[b]).mean(), lum(still[a]).mean() - lum(still[b]).mean()))
# How warm the ground reads: the share of pixels redder than green by a quarter and not dark, in the floor's rows.
def warm(p): return ((p[..., 0] > 1.25 * p[..., 1]) & (lum(p) > 50)).mean() * 100
for tag, y0, y1 in (('rows 480..599', 480, 600), ('rows 600..719', 600, 720)):
    print('  %s, the whole width: pixels redder than green by a quarter and lighter than 50: the build %.1f percent, S12 %.1f percent' % (tag, warm(still[y0:y1]), warm(s12[y0:y1])))
# The slabs: how far each joined piece of the paving leans, by the mean of its faces that look up.
for fn in ('chamber-paving.glb', 'stepping-slabs-in-front-of-the-altar.glb'):
    for name, pos, tri, mat in load(M + fn):
        if name.endswith('leaf-litter'): continue
        k, lab = pieces(pos, tri); n = np.cross(pos[tri[:, 1]] - pos[tri[:, 0]], pos[tri[:, 2]] - pos[tri[:, 0]]); n[n[:, 1] < 0] *= -1
        ln = np.linalg.norm(n, axis=1); up = n[:, 1] / np.maximum(ln, 1e-12) > 0.7; c = cast(pos[tri].mean(1)); inn = inframe(c)
        lean = []; tops = []
        for i in np.unique(lab[inn]):
            q = (lab == i) & up
            if q.sum() == 0: continue
            v = n[q].sum(0); lean.append(np.degrees(np.arccos(v[1] / np.linalg.norm(v)))); tops.append(pos[np.unique(tri[q])][:, 1].mean())
        lean = np.array(lean); tops = np.array(tops)
        print('%s, stone: %d joined pieces in the frame; lean of their tops: median %.2f degrees, most %.2f; pieces that lean more than 2 degrees: %d, more than 5: %d; mean height of their tops y %.3f..%.3f' % (fn, len(lean), np.median(lean), lean.max(), (lean > 2).sum(), (lean > 5).sum(), tops.min(), tops.max()))
# Each leaf pixel against the stone close by it (the mean of the stone's pixels in the 15 by 15 round it).
from scipy.ndimage import uniform_filter
L_ = lum(still); w = uniform_filter(ms.astype(float), 15); near = uniform_filter(np.where(ms, L_, 0.0), 15) / np.maximum(w, 1e-9)
ok = ml & (w > 0.2); ok[:480] = False; dl = L_[ok] - near[ok]
ch = lambda k: (uniform_filter(np.where(ms, still[..., k], 0.0), 15) / np.maximum(w, 1e-9))
dr = (still[..., 0] - ch(0))[ok]; db = (still[..., 2] - ch(2))[ok]
print('each leaf pixel against the stone within 7 px of it (%d leaf pixels in rows 480..719): mean light %+.2f, median %+.2f; red %+.2f, blue %+.2f; leaf pixels darker than their stone by more than 8: %.1f percent, lighter by more than 8: %.1f percent' % (ok.sum(), dl.mean(), np.median(dl), dr.mean(), db.mean(), 100 * (dl < -8).mean(), 100 * (dl > 8).mean()))
ok2 = ms & (w > 0.2); ok2[:480] = False; d2 = L_[ok2] - near[ok2]
print('the same of the stone\'s own pixels, for the scale: darker by more than 8: %.1f percent, lighter by more than 8: %.1f percent' % (100 * (d2 < -8).mean(), 100 * (d2 > 8).mean()))
