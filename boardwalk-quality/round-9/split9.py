# Round 9: where the differing pixels of two stills of one view lie, by masks made from the scene's own shapes
# through the view's camera, into empty arrays (never onto a picture): the shelf fungi grown this round (the
# toned shape of bracket-fungus.glb) and their mirror image in the water (y -1.2).
import sys
sys.path.insert(0, '/tmp')
import numpy as np
import viewmask as V
R = '/home/user/workspace/ste/'; NEW = R + 'public/models/boardwalk/'
def box(m):
    b = V.box(m); return 'none' if b is None else 'x %d-%d, y %d-%d' % (b[0], b[2], b[1], b[3])
def split(view, a, b, record):
    cam = V.camera_of(record); sh = V.shapes(NEW + 'bracket-fungus.glb', toned=True)
    thing = V.mask_of(cam, sh); mirror = V.mask_of(cam, sh, -1.2)
    d = V.diff(a, b); left = d > 0
    print(view, 'differing', int(left.sum()), 'max', int(d.max()), box(left))
    print('  shelves: mask %d px %s; mirror %d px %s' % (int(thing.sum()), box(thing), int(mirror.sum()), box(mirror)))
    for name, m in (('THING the shelves (1 px grown)', V.grow(thing, 1)), ('MIRROR their image in the water (1 px grown)', V.grow(mirror, 1))):
        g = left & m; left &= ~m
        print('  %-46s %7d  >8: %6d  max %3d  %s' % (name, int(g.sum()), int((g & (d > 8)).sum()), int(d[g].max()) if g.any() else 0, box(g)))
    for r in (4, 12, 40, 120):
        near = left & V.grow(thing | mirror, r)
        print('  rest within %3d px of the shelves or their image: %7d  >8: %6d' % (r, int(near.sum()), int((near & (d > 8)).sum())))
    print('  REST all %7d  >8: %6d  max %3d  %s' % (int(left.sum()), int((left & (d > 8)).sum()), int(d[left].max()) if left.any() else 0, box(left)))
    return left, d, thing, mirror
if __name__ == '__main__':
    split(*sys.argv[1:5])
