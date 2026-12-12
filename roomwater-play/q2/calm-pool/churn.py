# churn.py name...: by code, at 1280 across, the water's area of a still of escape.test (x 0.1-0.9, rows 0.80-0.98)
# or of S13 (x 0.35-0.85, rows 0.84-0.98; the floor water before the eye, between the falls' feet): the share of pale
# churn (places of luma over BOUND, 150 unless told by PALE=), the size of its patches (pieces of pale places that
# touch: how many, the size of the middle one by area (half the pale places lie in pieces of that size or larger), as
# places and as the side of a square in hundredths of the picture's width; the mean run of pale places along a row),
# the sheet's mean luma and the mean of its darkest tenth. Opens nothing, draws nothing.
import sys, os
from PIL import Image
import numpy as np
from scipy.ndimage import label
B = float(os.environ.get('PALE', 150))
def one(name):
    if name == 'S13': p, box = '/tmp/s13-1280.png', (0.35, 0.84, 0.85, 0.98)
    else: p, box = 'near/%s/escape.test.png' % name, (0.1, 0.80, 0.9, 0.98)
    a = np.asarray(Image.open(p).convert('RGB')).astype(float); h, w = a.shape[:2]; assert w == 1280
    a = a[round(box[1]*h):round(box[3]*h), round(box[0]*w):round(box[2]*w)]
    l = 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
    pale = l > B; lab, n = label(pale, structure=np.ones((3, 3))); sizes = np.sort(np.bincount(lab.ravel())[1:])[::-1]
    mid = 0
    if n: c = np.cumsum(sizes); mid = sizes[np.searchsorted(c, c[-1] / 2)]
    runs = []
    for r in pale:
        d = np.diff(np.concatenate([[0], r.astype(int), [0]])); runs += (np.nonzero(d == -1)[0] - np.nonzero(d == 1)[0]).tolist()
    q = np.percentile(l, 10); rgb = a[pale].mean(0).round(0).astype(int).tolist() if pale.any() else None
    print('%-7s pale (luma over %.0f) %4.1f%% of the area, rgb %s; %3d pieces, the middle one by area %5d places (a square %.1f hundredths of the width), largest %5d, mean run %4.1f places | sheet mean %5.1f | darkest tenth %5.1f | middle luma %5.1f, ninth tenth from %5.1f' % (
        name, B, 100*pale.mean(), rgb, n, mid, 100*np.sqrt(mid)/1280, sizes[0] if n else 0, np.mean(runs) if runs else 0, l.mean(), l[l <= q].mean(), np.median(l), np.percentile(l, 90)))
for n in sys.argv[1:]: one(n)
