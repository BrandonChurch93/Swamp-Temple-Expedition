# holes.py: by code, the dark places of the lowest rows of stills of escape.test (rows 0.88 to 1, x 0.35 to 1): how
# many, how large, how they hang together; and for each still's dark places what main's trial stills say stands
# there (the silt's light alone raised; the foam's colour alone raised). Opens nothing, draws nothing.
import sys
from PIL import Image
import numpy as np
from scipy.ndimage import label
def L(n):
    a = np.asarray(Image.open('near/%s/escape.test.png' % n).convert('RGB')).astype(float); return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2], a
h, w = 720, 1280; s = (slice(round(0.88*h), h), slice(round(0.35*w), w))
m, ma = L('main3'); o2, _ = L('o2'); pc, _ = L('pc'); t, ta = L('torn2')
foam_main = (pc - m) > 25
def tell(name, l, a, bound=30):
    d = (l < bound)[s]; lab, n = label(d); sizes = np.bincount(lab.ravel())[1:]
    big = np.sort(sizes)[::-1][:5].tolist()
    ys, xs = np.nonzero(d)
    print('%s: dark<%d %.2f%% of the box (%d places) in %d pieces, largest %s; in pieces over 200 places: %d places; black<8: %d places; mean rgb of the dark %s; columns %.2f-%.2f (middle %.2f)' % (
        name, bound, 100*d.mean(), d.sum(), n, big, sizes[sizes > 200].sum(), (l[s] < 8).sum(), a[s][d].mean(axis=0).round(1).tolist(), (xs.min()+s[1].start)/w, (xs.max()+s[1].start)/w, (np.median(xs)+s[1].start)/w))
    return d
dm = tell('main fb5b11846', m, ma); dt = tell('take 58c7a9b1a', t, ta)
tell('silt 1 (o2)', o2, ma); tell('main <15', m, ma, 15); tell('take <15', t, ta, 15)
print('main\'s dark places: the silt\'s light 0.35->1 raises them by %.1f luma (to %.1f from %.1f); the foam\'s colour x3 by %.1f' % ((o2-m)[s][dm].mean(), o2[s][dm].mean(), m[s][dm].mean(), (pc-m)[s][dm].mean()))
print('the take\'s dark places: in main %.0f%% of them were dark too, %.0f%% lay under foam (luma there in main %.0f), the rest luma %.0f' % (100*(dm & dt).sum()/dt.sum(), 100*(foam_main[s] & dt).sum()/dt.sum(), m[s][dt & foam_main[s]].mean() if (dt & foam_main[s]).any() else 0, m[s][dt & ~foam_main[s] & ~dm].mean() if (dt & ~foam_main[s] & ~dm).any() else 0))
print('main\'s dark places: in the take %.0f%% are dark too' % (100*(dm & dt).sum()/dm.sum()))
# where: by columns of a tenth
for x0 in np.arange(0.35, 1.0, 0.1):
    c = slice(round(x0*w)-s[1].start, round(min(x0+0.1,1)*w)-s[1].start)
    print('  x %.2f-%.2f: main %.1f%%, take %.1f%%' % (x0, min(x0+0.1,1), 100*dm[:, c].mean(), 100*dt[:, c].mean()), end=';')
print()
