# Scratch measure for note n4308, point 2. Reads only; writes two black-and-white masks under out/work/causeway-bed/px/.
# (a) the build: every pixel of a 640x360 frame of the camera of S04 is cast at the layout's things (boxes, turned boxes,
#     round trunks as cylinders); counted where the first thing met is a sheet of water.
# (b) S04: the two sheets beside the way, outlined by eye on the picture at four times 640 wide (corner lists below, in
#     pixels of the 640-wide frame), filled and counted by code; the fallen heads' stone is left out of the outlines.
import json, math, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
L = json.load(open('world/layout.json'))
a3 = [x for x in L['areas'] if str(x.get('id')) == '3'][0]
cam = a3['cameras'][0]
W, H = 640, 360
print('S04 by code: picture_size', cam['picture_size'], '-> counted at', (W, H), '(x %.4f)' % (W / cam['picture_size'][0]))
p = np.array(cam['p'], float); la = np.array(cam['look_at'], float); t = math.tan(math.radians(cam['vfov_deg']) / 2)
f = la - p; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
px, py = np.meshgrid(np.arange(W) + 0.5, np.arange(H) + 0.5)
D = f[None, None, :] + r[None, None, :] * ((px - W / 2) / (H / 2) * t)[..., None] + u[None, None, :] * ((H / 2 - py) / (H / 2) * t)[..., None]
D /= np.linalg.norm(D, axis=2, keepdims=True); D = D.reshape(-1, 3)
import os
RISE = float(os.environ.get('RISE', '0')); NOWINGS = os.environ.get('NOWINGS') == '1'  # what-if sums in memory only: the outside's sheets lifted by RISE metres; the two wings of the head platform left out
if RISE or NOWINGS: print('WHAT-IF, in memory only, nothing written to the layout: sheets of water of the outside lifted by %.2f m; wings %s' % (RISE, 'left out' if NOWINGS else 'kept'))
best = np.full(len(D), 1e9); who = np.full(len(D), -1); things = []
for ar in L['areas']:
    if str(ar.get('id')) == '9': continue  # the escape's things: not in the world on the way in (the view's state is the preset "causeway" at tick 0)
    for s in ar.get('solids', []):
        c = np.array(s['centre'], float); h = np.array(s['size'], float) / 2
        if NOWINGS and s['name'].startswith('Head platform'): continue
        if RISE and s.get('kind') == 'water' and str(ar.get('id')) in ('1', '2', '2a', '3', '4'): c = c + [0, RISE, 0]
        a = math.radians(s.get('turn_y_deg', 0) or 0); ca, sa = math.cos(a), math.sin(a)
        # into the thing's own frame: a turn about y by -a
        o = p - c; o2 = np.array([o[0] * ca - o[2] * sa, o[1], o[0] * sa + o[2] * ca])
        d2 = np.stack([D[:, 0] * ca - D[:, 2] * sa, D[:, 1], D[:, 0] * sa + D[:, 2] * ca], 1)
        d2 = np.where(np.abs(d2) < 1e-12, 1e-12, d2)
        if s.get('shape') == 'cylinder':
            rad = h[0]; A = d2[:, 0] ** 2 + d2[:, 2] ** 2; B = 2 * (o2[0] * d2[:, 0] + o2[2] * d2[:, 2]); C = o2[0] ** 2 + o2[2] ** 2 - rad * rad
            disc = B * B - 4 * A * C; ok = disc > 0; sq = np.sqrt(np.where(ok, disc, 0)); tn = (-B - sq) / (2 * A); tf = (-B + sq) / (2 * A)
            ty1 = (-h[1] - o2[1]) / d2[:, 1]; ty2 = (h[1] - o2[1]) / d2[:, 1]
            tn = np.maximum(tn, np.minimum(ty1, ty2)); tf = np.minimum(tf, np.maximum(ty1, ty2)); hit = ok & (tf >= tn) & (tn > 1e-6)
        else:
            t1 = (-h - o2) / d2; t2 = (h - o2) / d2
            tn = np.max(np.minimum(t1, t2), 1); tf = np.min(np.maximum(t1, t2), 1); hit = (tf >= tn) & (tn > 1e-6)
        nearer = hit & (tn < best); best[nearer] = tn[nearer]; who[nearer] = len(things); things.append((s['name'], s.get('kind'), str(ar.get('id'))))
kinds = np.array([k for _, k, _ in things] + ['nothing']); areas = np.array([x for _, _, x in things] + ['-'])
water = (kinds[who] == 'water').reshape(H, W)
print('(a) the build, by the layout cast at 640x360: first met a sheet of water: %d pixels of %d (%.2f percent); by area: %s' % (water.sum(), W * H, 100 * water.mean(), {x: int(((kinds[who] == 'water') & (areas[who] == x)).sum()) for x in sorted(set(areas[who][kinds[who] == 'water']))}))
ys, xs = np.nonzero(water)
if len(ys): print('    rows %d..%d, columns %d..%d; left of the middle %d, right of it %d' % (ys.min(), ys.max(), xs.min(), xs.max(), (xs < W / 2).sum(), (xs >= W / 2).sum()))
if not (RISE or NOWINGS): Image.fromarray((water * 255).astype(np.uint8)).save('out/work/causeway-bed/px/build.cast-water.mask.png')
if RISE or NOWINGS: sys.exit(0)
# (b) S04's two sheets: corners read by eye on crops at 4x (crop px), each crop's corner in the 640 frame given.
LEFT = (100, 180, [(55, 105), (165, 105), (165, 160), (455, 165), (520, 165), (520, 105), (720, 100), (660, 150), (600, 185), (560, 215), (500, 245), (445, 270), (400, 300), (360, 335), (355, 375), (200, 378), (120, 350), (60, 330)])
RIGHT = (330, 180, [(30, 80), (205, 95), (375, 100), (375, 160), (715, 165), (715, 95), (815, 95), (830, 250), (850, 345), (640, 375), (485, 378), (480, 335), (400, 300), (325, 255), (260, 215), (215, 180), (165, 150), (95, 115)])
m = Image.new('L', (W * 4, H * 4), 0); dr = ImageDraw.Draw(m); each = []
for x0, y0, pts in (LEFT, RIGHT):
    one = Image.new('L', (W * 4, H * 4), 0); ImageDraw.Draw(one).polygon([(x0 * 4 + x, y0 * 4 + y) for x, y in pts], fill=255)
    each.append(np.asarray(one).astype(float).sum() / 255 / 16); dr.polygon([(x0 * 4 + x, y0 * 4 + y) for x, y in pts], fill=255)
full = np.asarray(m) > 0; n = full.sum() / 16
small = nd.binary_erosion(full, iterations=8).sum() / 16; big = nd.binary_dilation(full, iterations=8).sum() / 16
print('(b) S04, the two sheets beside the way at 640x360: %.0f pixels (left %.0f, right %.0f), %.2f percent of the frame; with every edge 2 pixels in: %.0f; 2 pixels out: %.0f' % (n, each[0], each[1], 100 * n / (W * H), small, big))
m.resize((W, H), Image.LANCZOS).save('out/work/causeway-bed/px/S04.sheets-by-eye.mask.png')
