# The gaps between the stones of the heart's floor at the pedestal's foot, by code (note n4450, point 4). No build,
# no draw. The stones' tops, their sides and the leaves are cast through the layout's camera into masks held in
# memory (pictures of their own, never laid on a still, never written); the same tops are laid in plan at 1 cm.
import sys, json, numpy as np
from PIL import Image, ImageDraw
exec(open('out/work/heart-pool/ground.py').read().split("print('the camera of heart.test")[0])
M = 'public/models/heart/stone/'
still = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
s12 = np.asarray(Image.open(sys.argv[2]).convert('RGB').resize((W, H), Image.LANCZOS)).astype(float)
light = lambda p: p.mean(axis=-1)
def mask_of(sets):
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
    for pos, tri in sets:
        c = cast(pos); ok = (c[tri][:, :, 2] > 0.2).all(1)
        for t in tri[ok]:
            q = c[t][:, :2]
            if q[:, 1].max() < 0 or q[:, 1].min() > H or q[:, 0].max() < 0 or q[:, 0].min() > W: continue
            d.polygon([tuple(v) for v in q], fill=255)
    return np.asarray(im) > 0
tops, sides, leaf, step = [], [], [], []
for fn in ('chamber-paving.glb', 'stepping-slabs-in-front-of-the-altar.glb'):
    for name, pos, tri, mat in load(M + fn):
        if name.endswith('leaf-litter'): leaf.append((pos, tri)); continue
        a, b, c = pos[tri[:, 0]], pos[tri[:, 1]], pos[tri[:, 2]]
        n = np.cross(b - a, c - a); ln = np.linalg.norm(n, axis=1); up = np.abs(n[:, 1]) > 0.7 * np.maximum(ln, 1e-12)
        tops.append((pos, tri[up])); sides.append((pos, tri[~up]))
        if fn.startswith('stepping'): step.append(pos)
T = mask_of(tops); S = mask_of(sides); Lf = mask_of(leaf)
for name, im in (('the take', still), ('S12', s12)):
    for tag, x0, x1 in (('the whole width', 0, W), ('columns 480..959', 480, 960)):
        box = np.zeros((H, W), bool); box[480:720, x0:x1] = True
        D = (light(im) < 20) & box
        line = '%s, rows 480..719, %s: light under 20 on %.1f percent (%d px)' % (name, tag, 100 * D.sum() / box.sum(), D.sum())
        if name == 'the take':
            on_leaf = (D & Lf).sum(); on_top = (D & T & ~Lf).sum(); on_side = (D & S & ~T & ~Lf).sum(); none = (D & ~S & ~T & ~Lf).sum()
            line += '; of those: on a stone\'s top %.1f percent, on a leaf %.1f, on a stone\'s side and no top %.1f, on none of the floor\'s triangles %.1f' % tuple(100 * v / max(1, D.sum()) for v in (on_top, on_leaf, on_side, none))
            cover = box & ~(T | Lf)
            line += '; pixels of the box under no top and no leaf: %.1f percent, their mean light %.1f (the tops\' %.1f)' % (100 * cover.sum() / box.sum(), light(im)[cover].mean(), light(im)[box & T & ~Lf].mean())
        print(line)
# In plan: the stones' tops at 1 cm, round the stepping slabs (their box, 1.5 m more on each side).
sp = np.concatenate(step); x0, x1 = sp[:, 0].min() - 1.5, sp[:, 0].max() + 1.5; z0, z1 = sp[:, 2].min() - 1.5, sp[:, 2].max() + 1.5
cm = 100; PW, PH = int((x1 - x0) * cm), int((z1 - z0) * cm)
im = Image.new('L', (PW, PH), 0); d = ImageDraw.Draw(im)
for pos, tri in tops:
    for t in tri:
        q = [((pos[v][0] - x0) * cm, (pos[v][2] - z0) * cm) for v in t]
        d.polygon(q, fill=255)
plan = np.asarray(im) > 0
print('in plan, x %.2f..%.2f, z %.2f..%.2f (the stepping slabs and 1.5 m round them, %.1f square m): under no stone\'s top %.1f percent' % (x0, x1, z0, z1, PW * PH / cm / cm, 100 * (~plan).mean()))
# The width of the gaps: runs of cells under no top along x, in each line of z, that end on a stone at both ends.
runs = []
for row in ~plan:
    e = np.flatnonzero(np.diff(np.concatenate([[0], row.astype(int), [0]])))
    for a, b in zip(e[::2], e[1::2]):
        if a > 0 and b < PW: runs.append(b - a)
runs = np.array(runs)
print('gaps between two stones along x: %d runs; width in cm: median %.0f, three quarters under %.0f, nine tenths under %.0f, widest %d' % (len(runs), np.median(runs), np.percentile(runs, 75), np.percentile(runs, 90), runs.max()))
ys = np.concatenate([p[:, 1] for p, t in tops]); print('the stones: y %.3f..%.3f' % (ys.min(), ys.max()))
