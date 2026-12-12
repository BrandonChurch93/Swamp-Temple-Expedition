# card.py: by code, the luma of the local card probe (a matte card of 0.9 at each fall's foot, 5 mm over the water,
# as wide as the foot) in the still of escape.test: the card's places are those where the still with the cards
# differs from main's own still (m6) in any channel by more than 2 of 255; split at x 0.525 into the left foot's
# and the right foot's. For each: how many places, rows and columns they span, the luma's mean, middle, the mean of
# the brightest and the darkest tenth, the mean colour; and, at the same places, main's own luma (its foam there)
# and the luma of the twin without foam. Opens nothing, draws nothing.
import sys
from PIL import Image
import numpy as np
def load(n): return np.asarray(Image.open('near/%s/escape.test.png' % n).convert('RGB')).astype(float)
def luma(a): return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
c, m = load('card'), load('m6'); h, w = c.shape[:2]
nf = load('nf6') if len(sys.argv) > 1 else None
d = np.abs(c - m).max(-1) > 2; ys, xs = np.nonzero(d)
print('places that differ: %d of %d; rows %.3f-%.3f, columns %.3f-%.3f' % (d.sum(), d.size, ys.min()/h, ys.max()/h, xs.min()/w, xs.max()/w))
for tag, sel in (('left foot', xs < 0.525*w), ('right foot', xs >= 0.525*w), ('both', xs >= 0)):
    y, x = ys[sel], xs[sel]
    if not len(y): print(tag, 'none'); continue
    l = np.sort(luma(c)[y, x]); k = max(1, len(l)//10)
    line = '%-10s %5d places, rows %.3f-%.3f, columns %.3f-%.3f | card luma mean %5.1f, middle %5.1f, brightest tenth %5.1f, darkest tenth %5.1f, rgb %s, over 150: %4.1f%% | main there %5.1f' % (
        tag, len(y), y.min()/h, y.max()/h, x.min()/w, x.max()/w, l.mean(), np.median(l), l[-k:].mean(), l[:k].mean(), c[y, x].mean(0).round(0).astype(int).tolist(), 100*(l > 150).mean(), luma(m)[y, x].mean())
    if nf is not None: line += ' | no foam there %5.1f' % luma(nf)[y, x].mean()
    print(line)
