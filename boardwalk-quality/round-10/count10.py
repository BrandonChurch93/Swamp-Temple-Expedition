import sys, json
sys.path.insert(0, '/tmp')
import numpy as np
from PIL import Image
import viewmask as V
import split10
d = '/home/user/workspace/ste/out/work/bw/'
views = ['boardwalk.test', 'landing.test', 'crossing.test', 'causeway.test', 'gate.test', 'logrun.test', 'roots.test', 'heart.test']
def L(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
print('ROUGH: against main | against round 9')
for v in views:
    out = []
    for base in ('r1/main-rough-%s.png', 'r9/mine-rough-%s.png'):
        a = L(d + base % v); b = L(d + 'r10/mine-rough-%s.png' % v)
        df = np.abs(a - b).max(2); n = int((df > 0).sum()); ys, xs = np.nonzero(df)
        out.append('%d (>8: %d)%s' % (n, int((df > 8).sum()), '' if not n else ' x %d-%d y %d-%d' % (xs.min(), xs.max(), ys.min(), ys.max())))
    print(v, ' | '.join(out))
for v in ('landing.test', 'crossing.test'):
    a = L(d + 'r9/mine-light-%s.png' % v); b = L(d + 'r10/mine-light-%s.png' % v); df = np.abs(a - b).max(2)
    print('light', v, int((df > 0).sum()), '>8', int((df > 8).sum()))
print('PREVIEW in parts, against round 9')
for v in ('boardwalk.test', 'boardwalk.look', 'crossing.test', 'landing.test'):
    left, dd, thing, mirror = split10.split(v, d + 'r9/mine-%s.png' % v, d + 'r10/mine-%s.png' % v, d + 'r10/mine-%s.json' % v)
    lo = left & (dd <= 2); print('  neither at 1 or 2 levels: %d' % int(lo.sum()))
    m8 = left & (dd > 8)
    if m8.any():
        cells = {}
        ys, xs = np.nonzero(m8)
        for x, y in zip(xs // 160, ys // 120): cells[(x, y)] = cells.get((x, y), 0) + 1
        print('  neither over 8 by cell of 160x120:', sorted(((n, 'x %d-%d y %d-%d' % (x*160, x*160+159, y*120, y*120+119)) for (x, y), n in cells.items()), reverse=True)[:6])
print('PREVIEW against main')
for v, base in (('boardwalk.test', 'base-test.png'), ('boardwalk.look', 'base-look.png')):
    a = L(d + base); b = L(d + 'r10/mine-%s.png' % v); df = np.abs(a - b).max(2); print(v, int((df > 0).sum()))
print('COST')
def cost(p):
    j = json.load(open(p)); return j['drawn']['drawCalls'], j['drawn']['triangles'], j['seconds']
for nm in ('mine-boardwalk.test', 'mine-boardwalk.look', 'mine-rough-boardwalk.test', 'mine-crossing.test', 'mine-landing.test'):
    print(nm, 'r9', cost(d + 'r9/%s.json' % nm), 'r10', cost(d + 'r10/%s.json' % nm))
