# The share of plank pixels that read as moss, by code, in a still of boardwalk.test and in the approved picture S02.
# No mark is laid on either picture: the plank pixels of the build are a mask made from the scene's own plank shapes
# through the view's camera into an empty array (less the shapes that lie over them: the fallen branch, the vines,
# the fungi); the plank pixels of S02 are three polygons given below in the picture's own pixels (the deck below the
# fallen branch, the boards above it, the single board at the right), filled into an empty array.
# A pixel reads as moss when its excess of green, (2G - R - B) / (R + G + B), is EXG or more and it is not near black
# (its mean under DARK of 1): greener than the grey or brown of bare wood under the same light, warm or cool. A hue
# band was tried first and dropped: in S02's warm sun the moss is yellow-green and a band of hues cuts it in two.
import sys, glob
sys.path.insert(0, '/tmp'); sys.path.insert(0, __file__.rsplit('/', 1)[0])
import numpy as np
from PIL import Image, ImageDraw
import viewmask as V
EXG = 0.10; DARK = 0.06; WATER_Y = -1.2
R = '/home/user/workspace/ste/'; M = R + 'public/models/boardwalk/'
PLANKS = ['torn-planks-at-the-break.glb', 'loose-plank-standing-on-end-at-the-break.glb', 'boardwalk-last-run-to-the-break.glb', 'boardwalk-bend-2.glb', 'boardwalk-bend-1.glb']
OVER = ['fallen-branch-across-the-planks.glb', 'lianas.glb', 'bracket-fungus.glb', 'snapped-posts-at-the-break.glb']
S02 = R + 'references/approved/Swamp Temple Expedition - SR2 02 Break - 2720x1530.png'
# In S02's own pixels (2720 by 1530).
S02_POLYGONS = [
    [(177, 1530), (345, 1401), (539, 1294), (753, 1279), (906, 1259), (988, 1223), (1023, 1187), (1120, 1172), (1228, 1182), (1120, 1530)],   # the deck below the fallen branch
    [(631, 1208), (782, 1157), (967, 1153), (916, 1202), (712, 1218)],                                                                      # the boards above it
    [(1394, 1160), (1513, 1153), (1592, 1530), (1401, 1530)],                                                                               # the single board at the right
]
def moss(a, exg=EXG):
    a = a.astype(float); total = a.sum(2)
    green = np.where(total > 0, (2 * a[..., 1] - a[..., 0] - a[..., 2]) / np.maximum(total, 1), 0)
    return (green >= exg) & (total / 765 >= DARK)
def build_planks(record):
    cam = V.camera_of(record)
    # Only what stands over the water: a plank's sunk part is seen through the water, with the weed on it.
    dry = [(pos, idx[(pos[idx][:, :, 1] > WATER_Y + 0.03).all(1)]) for f in PLANKS for pos, idx in V.shapes(M + f)]
    on = V.mask_of(cam, dry)
    over = V.mask_of(cam, [s for f in OVER for s in V.shapes(M + f)])
    return on & ~V.grow(over, 1)
def s02_planks():
    w, h = Image.open(S02).size; img = Image.new('L', (w, h), 0); d = ImageDraw.Draw(img)
    for p in S02_POLYGONS: d.polygon(p, fill=255)
    return np.asarray(img) > 0
def share(picture, planks, **k):
    a = np.asarray(Image.open(picture).convert('RGB')); m = moss(a, **k) & planks
    return int(m.sum()), int(planks.sum()), m
if __name__ == '__main__':
    n, d, _ = share(S02, s02_planks()); print('S02: %d of %d plank pixels read as moss: %.1f%%' % (n, d, 100 * n / d))
    print('   at other bars of the excess:', ', '.join('%.2f: %.1f%%' % (t, 100 * share(S02, s02_planks(), exg=t)[0] / d) for t in (0.06, 0.08, 0.12, 0.15)))
    for still in sys.argv[1:]:
        pl = build_planks(still.rsplit('.', 1)[0] + '.json'); n, d, _ = share(still, pl)
        print('%s: %d of %d plank pixels read as moss: %.1f%%' % (still.replace(R, ''), n, d, 100 * n / d))
        print('   at other bars of the excess:', ', '.join('%.2f: %.1f%%' % (t, 100 * share(still, pl, exg=t)[0] / d) for t in (0.06, 0.08, 0.12, 0.15)))
