# Round 10: where the differing pixels of two stills of one view lie, by masks made from the scene's own shapes
# through the view's camera, into empty arrays (never onto a picture): the bare ends of the cut curtain that the
# round drew anew (the toned shapes of bare wood in the written file) together with the same nodes' shapes as they
# were laid (the caps and pegs that went), at the rest the file holds; and their mirror image in the water (y -1.2).
import sys, json
sys.path.insert(0, '/tmp')
import numpy as np
import viewmask as V
from glbinfo import load, acc
R = '/home/user/workspace/ste/'; NEW = R + 'public/models/boardwalk/vine-curtain-across-the-boardwalk.cut.glb'; OLD = R + 'out/work/bw/laid/vine-curtain-across-the-boardwalk.cut.glb'
def redone():
    j, b = load(NEW)
    names = {n['name'] for n in j['nodes'] if 'mesh' in n and '_TONE' in j['meshes'][n['mesh']]['primitives'][0]['attributes']}
    out = []
    for path in (NEW, OLD):
        j, b = load(path)
        def walk(i, m):
            n = j['nodes'][i]; m = m @ V.local(n)
            if 'mesh' in n and n.get('name') in names:
                for pr in j['meshes'][n['mesh']]['primitives']:
                    pos = acc(j, b, pr['attributes']['POSITION'])[0].astype(float) @ m[:3, :3].T + m[:3, 3]
                    out.append((pos, acc(j, b, pr['indices'])[0].reshape(-1, 3)))
            for c in n.get('children', []): walk(c, m)
        for i in j['scenes'][j.get('scene', 0)]['nodes']: walk(i, np.eye(4))
    return out, len(names)
def box(m):
    b = V.box(m); return 'none' if b is None else 'x %d-%d, y %d-%d' % (b[0], b[2], b[1], b[3])
def split(view, a, b, record):
    cam = V.camera_of(record); sh, n = redone()
    thing = V.mask_of(cam, sh); mirror = V.mask_of(cam, sh, -1.2)
    d = V.diff(a, b); left = d > 0
    print(view, 'differing', int(left.sum()), 'max', int(d.max()), box(left))
    print('  bare ends (%d shapes, laid and anew): mask %d px %s; mirror %d px %s' % (n, int(thing.sum()), box(thing), int(mirror.sum()), box(mirror)))
    for name, m in (('THING the bare ends (2 px grown)', V.grow(thing, 2)), ('MIRROR their image in the water (2 px grown)', V.grow(mirror, 2))):
        g = left & m; left &= ~m
        print('  %-46s %7d  >8: %6d  max %3d  %s' % (name, int(g.sum()), int((g & (d > 8)).sum()), int(d[g].max()) if g.any() else 0, box(g)))
    for r in (4, 12, 40, 120):
        near = left & V.grow(thing | mirror, r)
        print('  rest within %3d px of the ends or their image: %7d  >8: %6d' % (r, int(near.sum()), int((near & (d > 8)).sum())))
    print('  REST all %7d  >8: %6d  max %3d  %s' % (int(left.sum()), int((left & (d > 8)).sum()), int(d[left].max()) if left.any() else 0, box(left)))
    return left, d, thing, mirror
if __name__ == '__main__':
    split(*sys.argv[1:5])
