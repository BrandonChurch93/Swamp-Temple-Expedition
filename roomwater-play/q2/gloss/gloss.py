# gloss.py name...: by code, the near water of stills of escape.test (box x 0.1-0.9, y 0.80-0.98; S13: x 0.35-0.85,
# y 0.84-0.98): mean luma, its spread, the colour of the middle half, brightest and darkest quarter by luma, how
# strong the colour is (sat = (max-min)/max of the mean rgb), share over 130 and under 40, and how broad the bright
# bands are (mean run length along a row of places brighter than the box's mean + half a spread). Opens nothing.
import sys
from PIL import Image
import numpy as np
def one(name):
    if name == 'S13': p, box = '/tmp/s13-1280.png', (0.35, 0.84, 0.85, 0.98)
    else: p, box = 'near/%s/escape.test.png' % name, (0.1, 0.80, 0.9, 0.98)
    a = np.asarray(Image.open(p).convert('RGB')).astype(float); h, w = a.shape[:2]
    a = a[round(box[1]*h):round(box[3]*h), round(box[0]*w):round(box[2]*w)]
    l = 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
    q1, q3 = np.percentile(l, [25, 75])
    sat = lambda c: (c.max()-c.min())/c.max()
    mid, hi, lo = a[(l >= q1) & (l <= q3)].mean(0), a[l > q3].mean(0), a[l < q1].mean(0)
    b = l > l.mean() + 0.5*l.std(); runs = []
    for r in b:
        d = np.diff(np.concatenate([[0], r.astype(int), [0]])); runs += (np.nonzero(d == -1)[0] - np.nonzero(d == 1)[0]).tolist()
    runs = np.array(runs)
    # the mirror against the matte: how far the brightest quarter stands over the darkest
    print('%-6s luma %5.1f spread %4.1f | middle %s sat %.2f | bright quarter %s | dark quarter %s | bright/dark %.1f | >130 %4.1f%% <40 %4.1f%% | bright runs: mean %.0f places, share in runs over 60: %.0f%%' % (
        name, l.mean(), l.std(), mid.round(0).astype(int).tolist(), sat(mid), hi.round(0).astype(int).tolist(), lo.round(0).astype(int).tolist(),
        (0.2126*hi[0]+0.7152*hi[1]+0.0722*hi[2])/(0.2126*lo[0]+0.7152*lo[1]+0.0722*lo[2]), 100*(l > 130).mean(), 100*(l < 40).mean(), runs.mean() * (1280 / w if name == 'S13' else 1), 100*runs[runs > 60].sum()/max(runs.sum(), 1)))
for n in sys.argv[1:]: one(n)
