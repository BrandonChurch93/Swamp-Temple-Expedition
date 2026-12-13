# Round 7: where the differing pixels of two stills of one view lie, by masks made from the scene's own shapes
# through the view's camera, into empty arrays (never onto a picture): the boards that were moved, laid a second
# time or taken out (as they lay before and as they lie now), and their mirror image in the water (y -1.2).
import sys
sys.path.insert(0, '/tmp')
import numpy as np
import viewmask as V
from comps import comps
R = '/home/user/workspace/ste/'; NEW = R + 'public/models/boardwalk/'; OLD = '/tmp/md/r6/'
FILES = ['boardwalk-last-run-to-the-break.glb', 'torn-planks-at-the-break.glb']
def boards(path):
    sh = V.shapes(path); pos = np.concatenate([s[0] for s in sh]); off = np.cumsum([0] + [len(s[0]) for s in sh])
    idx = np.concatenate([s[1] + o for s, o in zip(sh, off)]); out = {}
    for r, vi in comps(pos, idx).items():
        p = pos[vi]; key = (len(vi),) + tuple(np.round(p.mean(0), 3)) + tuple(np.round(p.min(0), 3)) + tuple(np.round(p.max(0), 3))
        sel = np.zeros(len(pos), bool); sel[vi] = True
        tri = idx[sel[idx].all(1)]; out[key] = (pos, tri)
    return out
def changed():
    sh = []; n = [0, 0]
    for f in FILES:
        a, b = boards(OLD + f), boards(NEW + f)
        for k in a:
            if k not in b: sh.append(a[k]); n[0] += 1
        for k in b:
            if k not in a: sh.append(b[k]); n[1] += 1
    return sh, n
def box(m):
    b = V.box(m); return 'none' if b is None else 'x %d-%d, y %d-%d' % (b[0], b[2], b[1], b[3])
def split(view, a, b, record):
    cam = V.camera_of(record); sh, n = changed()
    thing = V.mask_of(cam, sh); mirror = V.mask_of(cam, sh, -1.2)
    d = V.diff(a, b); left = d > 0
    print(view, 'differing', int(left.sum()), 'max', int(d.max()), box(left))
    print('  boards changed: %d as they lay, %d as they lie; mask %d px %s; mirror %d px' % (n[0], n[1], int(thing.sum()), box(thing), int(mirror.sum())))
    for name, m in (('THING the boards (1 px grown)', V.grow(thing, 1)), ('MIRROR their image in the water (1 px grown)', V.grow(mirror, 1))):
        g = left & m; left &= ~m
        print('  %-46s %7d  >8: %6d  max %3d  %s' % (name, int(g.sum()), int((g & (d > 8)).sum()), int(d[g].max()) if g.any() else 0, box(g)))
    for r in (4, 12, 40, 120):
        near = left & V.grow(thing | mirror, r)
        print('  rest within %3d px of the boards or their image: %7d  >8: %6d' % (r, int(near.sum()), int((near & (d > 8)).sum())))
    print('  REST all %7d  >8: %6d  max %3d  %s' % (int(left.sum()), int((left & (d > 8)).sum()), int(d[left].max()) if left.any() else 0, box(left)))
    return left, d, thing, mirror
if __name__ == '__main__':
    split(*sys.argv[1:5])
