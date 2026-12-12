# The heart's fallen leaves against S12 (note n4450, point 4), in words and numbers only. No build, no draw.
# The leaves' triangles are cast through the layout's camera into a mask held in memory (never laid on a still,
# never written). A plain pair of the lowest third (take above, S12 below, a plain gap, no line, no mark) is
# written for the eye.
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
exec(open('out/work/heart-pool/ground.py').read().split("print('the camera of heart.test")[0])
M = 'public/models/heart/stone/'
still = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
s12 = np.asarray(Image.open(sys.argv[2]).convert('RGB').resize((W, H), Image.LANCZOS)).astype(float)
def leaf_mask():
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); n = 0
    for fn in ('chamber-paving.glb', 'stepping-slabs-in-front-of-the-altar.glb'):
        for name, pos, tri, mat in load(M + fn):
            if not name.endswith('leaf-litter'): continue
            c = cast(pos); ok = (c[tri][:, :, 2] > 0.2).all(1)
            for t in tri[ok]:
                q = c[t][:, :2]
                if q[:, 1].max() < 0 or q[:, 1].min() > H or q[:, 0].max() < 0 or q[:, 0].min() > W: continue
                d.polygon([tuple(v) for v in q], fill=255); n += 1
    return np.asarray(im) > 0, n
Lf, n = leaf_mask()
box = np.zeros((H, W), bool); box[480:720, :] = True
def warm(p):
    r, g, b = p[..., 0], p[..., 1], p[..., 2]
    return (r > 90) & (r > 1.25 * g) & (g > 1.25 * b)
def blobs(m, tag):
    lab, k = ndimage.label(m & box)
    ar = np.bincount(lab.ravel())[1:]
    ar = ar[ar >= 4]
    big = ar[ar >= 400]
    print('%s: %.1f percent of rows 480..719; %d patches of 4 px or more; median %d px, largest %d px; patches of 400 px or more: %d, holding %.1f percent of the mask' % (tag, 100 * (m & box).sum() / box.sum(), len(ar), np.median(ar) if len(ar) else 0, ar.max() if len(ar) else 0, len(big), 100 * big.sum() / max(1, (m & box).sum())))
print('leaf triangles cast: %d' % n)
blobs(Lf, 'the take, the leaves by their triangles (cast)')
blobs(warm(still), 'the take, by colour (red over 90, red over 1.25 green, green over 1.25 blue)')
blobs(warm(s12), 'S12, by the same colour rule')
for tag, p_, m_ in (('the take, on its leaves (cast)', still, Lf & box), ('the take, by colour', still, warm(still) & box), ('S12, by colour', s12, warm(s12) & box)):
    print('%s: mean colour %.0f %.0f %.0f' % ((tag,) + tuple(p_[m_].mean(0))))
print('the take, the floor off its leaves (rows 480..719): mean colour %.0f %.0f %.0f' % tuple(still[box & ~Lf].mean(0)))
gp = 12; out = Image.new('RGB', (W, 240 * 2 + gp), (0, 0, 0))
out.paste(Image.fromarray(still[480:720].astype('uint8')), (0, 0)); out.paste(Image.fromarray(s12[480:720].astype('uint8')), (0, 240 + gp))
out.save('out/work/heart-next/floor.take-e24b7cc22-above-S12.jpg', quality=90)
