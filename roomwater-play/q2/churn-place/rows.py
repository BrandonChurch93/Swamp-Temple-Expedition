# rows.py twin name...: by code, at 1280 across, WHERE the foam of the risen sheet lies in a still of escape.test.
# The foam's places are counted against a twin still of the same head with no foam (foamCover01 0, foamFoot01 0,
# foamSide01 0, foamSoft01 0.001): a place is foam where any channel differs from the twin's by more than T (8 of
# 255 unless told by T=). Stills of one head are the same to the bit, so what differs is the sheet's foam and
# nothing else. Water's area x 0.1-0.9; bands of rows 0.75-0.80 (1 m and farther: the falls' feet), 0.80-0.84,
# 0.84-0.91, 0.91-0.98 (nearest the eye). Pieces: foam places that touch, in rows 0.75-0.98: the middle one by area
# (half the foam lies in pieces of that size or larger) and the largest. 'S13' as a name: S13's own rows by its
# pale places (luma over 150; x 0.35-0.85), in four even bands of its water's area. Opens nothing, draws nothing.
import sys, os
from PIL import Image
import numpy as np
from scipy.ndimage import label
T = float(os.environ.get('T', 8))
def load(p): return np.asarray(Image.open(p).convert('RGB')).astype(float)
def pieces(m):
    lab, n = label(m, structure=np.ones((3, 3))); sizes = np.sort(np.bincount(lab.ravel())[1:])[::-1]
    if not n: return 0, 0, 0
    c = np.cumsum(sizes); return n, sizes[np.searchsorted(c, c[-1] / 2)], sizes[0]
def s13():
    a = load('/tmp/s13-1280.png'); h, w = a.shape[:2]; l = 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]; pale = l > 150
    xs = slice(round(0.35*w), round(0.85*w)); out = []
    for r0, r1 in ((0.84, 0.875), (0.875, 0.91), (0.91, 0.945), (0.945, 0.98)): out.append('%.3f-%.3f %4.1f%%' % (r0, r1, 100*pale[round(r0*h):round(r1*h), xs].mean()))
    m = pale[round(0.84*h):round(0.98*h), xs]; n, mid, big = pieces(m)
    print('S13     pale by rows: %s | whole %4.1f%%, %d pieces, middle %d places, largest %d (%.0f%% of the pale)' % ('  '.join(out), 100*m.mean(), n, mid, big, 100*big/max(m.sum(), 1)))
def one(twin, name):
    a, b = load('near/%s/escape.test.png' % name), load('near/%s/escape.test.png' % twin); h, w = a.shape[:2]; assert w == 1280
    foam = np.abs(a - b).max(-1) > T; xs = slice(round(0.1*w), round(0.9*w)); out = []
    for r0, r1 in ((0.75, 0.80), (0.80, 0.84), (0.84, 0.91), (0.91, 0.98)): out.append('%.2f-%.2f %4.1f%%' % (r0, r1, 100*foam[round(r0*h):round(r1*h), xs].mean()))
    m = foam[round(0.75*h):round(0.98*h), xs]; n, mid, big = pieces(m)
    up = foam[:round(0.75*h)].mean()
    print('%-7s foam by rows: %s | whole %4.1f%%, %d pieces, middle %d places, largest %d (%.0f%% of the foam) | differs over row 0.75: %.2f%%' % (name, '  '.join(out), 100*m.mean(), n, mid, big, 100*big/max(m.sum(), 1), 100*up))
twin = sys.argv[1]
for n in sys.argv[2:]: s13() if n == 'S13' else one(twin, n)
