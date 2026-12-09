# Scratch measure for why.txt (never in the repo's tree): numbers alone, read by code from the saved rough stills and
# their ids stills. No picture is opened by eye, marked or written. No draw, no test run.
# usage: python3 proof-why.py <folder with before/ and after/> <row...>
import sys, os, numpy as np
from PIL import Image
root, rows = sys.argv[1], sys.argv[2:]
ANIMAL = np.array([176, 218, 242]); VEIL = np.array([169, 242, 247])
def grow(m, k):
    out = m.copy()
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1):
            sh = np.zeros_like(m)
            ys = slice(max(dy, 0), m.shape[0] + min(dy, 0)); yd = slice(max(-dy, 0), m.shape[0] + min(-dy, 0))
            xs = slice(max(dx, 0), m.shape[1] + min(dx, 0)); xd = slice(max(-dx, 0), m.shape[1] + min(-dx, 0))
            sh[yd, xd] = m[ys, xs]; out |= sh
    return out
def groups(mask):
    todo = set(zip(*np.nonzero(mask))); out = []
    while todo:
        seed = todo.pop(); one = [seed]; stack = [seed]
        while stack:
            y, x = stack.pop()
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    q = (y + dy, x + dx)
                    if q in todo: todo.remove(q); one.append(q); stack.append(q)
        out.append(one)
    return out
m3 = lambda a: ', '.join('%.1f' % v for v in a)
for r in rows:
    b, a = (os.path.join(root, s, r) for s in ('before', 'after'))
    ib, ia = (np.asarray(Image.open(p + '.png').convert('RGB')).astype(int) for p in (b, a))
    jb, ja = (np.asarray(Image.open(p + '.ids.png').convert('RGB')).astype(int) for p in (b, a))
    d = (ib != ia).any(axis=2)
    animal = (np.abs(jb - ANIMAL) <= 2).all(axis=2) | (np.abs(ja - ANIMAL) <= 2).all(axis=2)
    veil = (np.abs(jb - VEIL) <= 1).all(axis=2)
    ring = grow(animal, 2); off = d & ~ring
    print('%s: size %d by %d; differing px %d; on the animal id %d; in its 2 px ring %d; off %d' % (r, ib.shape[1], ib.shape[0], d.sum(), (d & animal).sum(), (d & ring & ~animal).sum(), off.sum()))
    print('   px of the veil id colour in the ids still: %d, box x %d..%d y %d..%d; of them differing %d; differing veil px in the 2 px ring %d' % ((veil.sum(),) + (lambda ys, xs: (xs.min(), xs.max(), ys.min(), ys.max()))(*np.nonzero(veil)) + ((d & veil).sum(), (d & veil & ring).sum())))
    ay, ax = np.nonzero(animal); print('   px of the animal id colour: %d, box x %d..%d y %d..%d' % (animal.sum(), ax.min(), ax.max(), ay.min(), ay.max()))
    gs = groups(d); offset = set(zip(*np.nonzero(off)))
    with_off = [g for g in gs if any(p in offset for p in g)]
    joined = sum(1 for g in with_off if any(animal[p] for p in g))
    print('   groups of differing px that touch (8 ways): %d; groups holding off px: %d; of those, groups that also hold px ON the animal id: %d; off px in such groups: %d of %d' % (len(gs), len(with_off), joined, sum(sum(1 for p in g if p in offset) for g in with_off if any(animal[p] for p in g)), len(offset)))
    for g in with_off: print('      group of %d px: on the animal id %d, ring %d, off %d' % (len(g), sum(1 for p in g if animal[p]), sum(1 for p in g if ring[p] and not animal[p]), sum(1 for p in g if p in offset)))
    s = (ia - ib).sum(axis=2)
    oy, ox = np.nonzero(off); near = np.zeros_like(off); near[max(oy.min() - 12, 0):oy.max() + 13, max(ox.min() - 12, 0):ox.max() + 13] = True
    print('   change (sum of the three channels, after less before): off px mean %.1f; differing px on the animal id within 12 px of the off box mean %.1f (%d px); all differing px on the animal id mean %.1f' % (s[off].mean(), s[d & animal & near].mean() if (d & animal & near).any() else float('nan'), (d & animal & near).sum(), s[d & animal].mean()))
    dist = np.zeros(off.shape, int); cur = animal.copy()
    for k in range(1, 13):
        nxt = grow(cur, 1); dist[nxt & ~cur] = k; cur = nxt
    print('   mean change of differing px by steps from the animal id px:', '; '.join('%d: %.1f (%d px)' % (k, s[d & (dist == k)].mean(), (d & (dist == k)).sum()) for k in range(1, 13) if (d & (dist == k)).any()))
    print('   veil px that do NOT differ, by steps from the animal id px:', '; '.join('%d: %d' % (k, (veil & ~d & (dist == k)).sum()) for k in range(1, 10)))
    beside = grow(off, 4) & veil & ~d; leg = grow(off, 6) & animal
    cb = lambda m: ib[m].mean(axis=0)
    print('   before still, mean colour: off px %s; veil px within 4 px of them that do not differ %s (%d px); animal id px within 6 px %s (%d px)' % (m3(cb(off)), m3(cb(beside)) if beside.any() else 'none', beside.sum(), m3(cb(leg)) if leg.any() else 'none', leg.sum()))
    if beside.any() and leg.any():
        o, v, l = cb(off).mean(), cb(beside).mean(), cb(leg).mean()
        print('   grey of the off px %.1f lies between the animal beside %.1f and the veil beside %.1f: share of the animal %.2f' % (o, l, v, (v - o) / (v - l) if v != l else float('nan')))
