# tenths.py name...: by code, the near box (x 0.1-0.9, rows 0.80-0.98) of stills of escape.test split by main's own
# foam (foam = the places the foam's colour times 3 lifts by over 25 in main; plain water = lifted by under 3): the
# plain water's mean, brightest and darkest tenth, their colours; and the dark places of the lowest rows
# (x 0.35-1, rows 0.88-1). Opens nothing, draws nothing.
import sys
from PIL import Image
import numpy as np
from scipy.ndimage import label
def A(n):
    a = np.asarray(Image.open('near/%s/escape.test.png' % n).convert('RGB')).astype(float); return a, 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
h, w = 720, 1280
s = (slice(round(0.80*h), round(0.98*h)), slice(round(0.1*w), round(0.9*w))); s2 = (slice(round(0.88*h), h), slice(round(0.35*w), w))
(_, m), (_, pc) = A('main3'), A('pc')
foam = ((pc - m) > 25)[s]; water = ((pc - m) < 3)[s]
sat = lambda c: (c.max()-c.min())/c.max()
for n in sys.argv[1:]:
    a0, l0 = A(n); a, l = a0[s], l0[s]
    wl, wa = l[water], a[water]; q1, q9 = np.percentile(wl, [10, 90]); lo, hi = wa[wl <= q1].mean(0), wa[wl >= q9].mean(0)
    print('%-6s foam luma %5.1f | plain water luma %5.1f rgb %s sat %.2f; darkest tenth %5.1f rgb %s; brightest tenth %5.1f rgb %s sat %.2f; bright to dark %.1f' % (
        n, l[foam].mean(), wl.mean(), wa.mean(0).round(0).astype(int).tolist(), sat(wa.mean(0)), wl[wl <= q1].mean(), lo.round(0).astype(int).tolist(), wl[wl >= q9].mean(), hi.round(0).astype(int).tolist(), sat(hi), wl[wl >= q9].mean()/wl[wl <= q1].mean()))
    d = l0[s2] < 30; lab, k = label(d); sizes = np.bincount(lab.ravel())[1:]
    print('       lowest rows: dark<30 %d places, black<8 %d, brown 8-30 %d, largest pieces %s; darkest place luma %.1f' % (d.sum(), (l0[s2] < 8).sum(), ((l0[s2] >= 8) & d).sum(), np.sort(sizes)[::-1][:3].tolist(), l0[s2].min()))
    hole = (slice(round(0.950*h), h), slice(round(0.60*w), round(0.63*w))); mh = A('main4')[1][hole] < 8
    print('       main\'s black hole (x 0.60-0.63, rows 0.95-1, %d black places): luma there %.1f rgb %s' % (mh.sum(), l0[hole][mh].mean(), a0[hole][mh].mean(0).round(1).tolist()))
    for name, box in (('the oval (x 0.56-0.70, rows 0.82-0.87)', (0.82, 0.87, 0.56, 0.70)), ('the mirrored falls, far water (x 0.1-0.9, rows 0.76-0.80)', (0.76, 0.80, 0.1, 0.9)), ('the falls themselves (x 0.1-0.9, rows 0.35-0.70)', (0.35, 0.70, 0.1, 0.9))):
        b = (slice(round(box[0]*h), round(box[1]*h)), slice(round(box[2]*w), round(box[3]*w)))
        print('       %s: luma %.1f, under 8: %d, under 30: %d places' % (name, l0[b].mean(), (l0[b] < 8).sum(), (l0[b] < 30).sum()))
