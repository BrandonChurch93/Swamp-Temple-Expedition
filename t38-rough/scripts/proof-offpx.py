# Scratch (never in the repo): for the px that differ OFF the animal (proof-onanimal.py's measure), says by numbers
# alone what the ids stills hold there, how far each lies from the animal's id colour, and how much the px differ.
# usage: python3 proof-offpx.py <folder with before/ and after/> <row...>   No picture is marked or written.
import sys, os, numpy as np
from PIL import Image
from collections import Counter
root, rows = sys.argv[1], sys.argv[2:]
C = np.array([176, 218, 242])
def grow(m, k):
    out = m.copy()
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1):
            sh = np.zeros_like(m)
            ys = slice(max(dy, 0), m.shape[0] + min(dy, 0)); yd = slice(max(-dy, 0), m.shape[0] + min(-dy, 0))
            xs = slice(max(dx, 0), m.shape[1] + min(dx, 0)); xd = slice(max(-dx, 0), m.shape[1] + min(-dx, 0))
            sh[yd, xd] = m[ys, xs]; out |= sh
    return out
for r in rows:
    b, a = (os.path.join(root, s, r) for s in ('before', 'after'))
    ib, ia = (np.asarray(Image.open(p + '.png').convert('RGB')).astype(int) for p in (b, a))
    jb, ja = (np.asarray(Image.open(p + '.ids.png').convert('RGB')).astype(int) for p in (b, a))
    d = (ib != ia).any(axis=2)
    mb, ma = ((np.abs(j - C) <= 2).all(axis=2) for j in (jb, ja))
    animal = mb | ma; off = d & ~grow(animal, 2)
    ys, xs = np.nonzero(off)
    if not len(ys): print(r, 'no px off the animal'); continue
    ay, ax = np.nonzero(animal)
    dist = [float(np.sqrt(((ay - y) ** 2 + (ax - x) ** 2).min())) for y, x in zip(ys, xs)]
    dist8 = [int(np.maximum(np.abs(ay - y), np.abs(ax - x)).min()) for y, x in zip(ys, xs)]
    diff = np.abs(ib - ia).max(axis=2)[off]
    cb = Counter(tuple(int(v) for v in jb[y, x]) for y, x in zip(ys, xs)); ca = Counter(tuple(int(v) for v in ja[y, x]) for y, x in zip(ys, xs))
    same = int(sum((jb[y, x] == ja[y, x]).all() for y, x in zip(ys, xs)))
    print(r, 'off px', len(ys), '| distance to the animal px (straight) least %.1f most %.1f; (in px steps) least %d most %d; counts by steps %s' % (min(dist), max(dist), min(dist8), max(dist8), dict(sorted(Counter(dist8).items()))))
    print('   largest channel difference of those px: least %d most %d mean %.1f; of all differing px: most %d mean %.1f' % (diff.min(), diff.max(), diff.mean(), np.abs(ib - ia).max(axis=2)[d].max(), np.abs(ib - ia).max(axis=2)[d].mean()))
    print('   ids colours there before:', cb.most_common(4), '| after:', ca.most_common(4), '| same id colour before and after at', same, 'of', len(ys))
    print('   animal px: before %d, after %d; in both %d; only before %d; only after %d' % (mb.sum(), ma.sum(), (mb & ma).sum(), (mb & ~ma).sum(), (ma & ~mb).sum()))
    for k in (3, 4, 6, 8, 12): print('   with %d px of edge allowed: off %d' % (k, int((d & ~grow(animal, k)).sum())), end=';')
    print()
