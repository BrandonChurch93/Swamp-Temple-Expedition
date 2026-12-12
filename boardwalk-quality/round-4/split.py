# Splits the differing pixels of two stills of one view by masks made from the scene's own shapes (through the
# view's camera, into empty arrays; never onto a picture) and by the still tool's own `light` view (the sun alone
# on white surfaces: where it differs between two builds, the sun's light on that pixel changed).
import sys, glob, os, json
sys.path.insert(0, '/tmp')
import numpy as np
from PIL import Image
import viewmask as V
R = '/home/user/workspace/ste/'; M = R + 'public/models/boardwalk/'; LAID = R + 'out/work/bw/laid/'; O = R + 'out/work/bw/'
def cached(name, make):
    p = O + 'mask' + os.environ.get('SPLIT_TAG', '') + '/' + name + '.npy'
    os.makedirs(os.path.dirname(p), exist_ok=True)
    if os.path.exists(p): return np.load(p)
    m = make(); np.save(p, m); return m
def masks(view, cam, with_trunk_vines):
    WATER = -1.2
    vines = [LAID + 'lianas.glb', M + 'lianas.glb']
    sh = [s for f in vines for s in V.shapes(f)]
    if with_trunk_vines:
        for f in ('crossing-trunk-crossing-right-1.glb', 'crossing-trunk-crossing-right-2.glb'):
            sh += V.shapes(LAID + f, want={'leafy-door-vines'})
            sh += vine_shapes_of_mine(M + f)
    tag = view + ('-r3' if with_trunk_vines else '-r2')
    out = {}
    out['vines'] = cached(tag + '-vines', lambda: V.grow(V.mask_of(cam, sh), 2))
    out['mirror'] = cached(tag + '-mirror', lambda: V.grow(V.mask_of(cam, sh, WATER), 2))
    planks = ['torn-planks-at-the-break.glb', 'loose-plank-standing-on-end-at-the-break.glb', 'snapped-posts-at-the-break.glb', 'boardwalk-last-run-to-the-break.glb', 'boardwalk-bend-2.glb', 'boardwalk-bend-1.glb']
    out['planks'] = cached(view + '-planks', lambda: V.mask_of(cam, [s for f in planks for s in V.shapes(M + f)]))
    lw = [f for f in sorted(glob.glob(M + 'landing-*.glb')) if 'trunk' not in f and 'bed' not in f and 'roots' not in f]
    out['landing wood'] = cached(view + '-landingwood', lambda: V.mask_of(cam, [s for f in lw for s in V.shapes(f)]))
    lt = [f for f in sorted(glob.glob(M + 'landing-*.glb')) if 'trunk' in f]
    out['landing bark'] = cached(view + '-landingbark', lambda: V.mask_of(cam, [s for f in lt for s in V.shapes(f)]))
    bt = [M + f for f in ('trunk-boardwalk-left.glb', 'trunk-boardwalk-right.glb', 'near-trunk-left-of-the-break.glb', 'near-trunk-right-of-the-break.glb')]
    out['boardwalk bark'] = cached(view + '-boardwalkbark', lambda: V.mask_of(cam, [s for f in bt for s in V.shapes(f)]))
    return out
def vine_shapes_of_mine(path):
    from glbinfo import load, acc
    j, b = load(path); out = []
    for n in j['nodes']:
        if 'mesh' in n and '.vines' in n.get('name', ''):
            for pr in j['meshes'][n['mesh']]['primitives']:
                out.append((acc(j, b, pr['attributes']['POSITION'])[0].astype(float), acc(j, b, pr['indices'])[0].reshape(-1, 3)))
    return out
def box(m):
    b = V.box(m); return 'none' if b is None else 'x %d-%d, y %d-%d' % (b[0], b[2], b[1], b[3])
def row(name, g, d):
    print('%-44s %7d  >8: %6d  max %3d  %s' % (name, int(g.sum()), int((g & (d > 8)).sum()), int(d[g].max()) if g.any() else 0, box(g)))
def split(view, a, b, la, lb, record, with_trunk_vines):
    cam = V.camera_of(record); m = masks(view, cam, with_trunk_vines)
    d = V.diff(a, b); L = V.diff(la, lb) > 0
    left = d > 0; print(view, 'differing', int(left.sum()), 'light view differing', int(L.sum()))
    own = np.zeros_like(left)
    for k in ('vines', 'mirror', 'planks'):
        g = left & m[k]; left &= ~m[k]; own |= g; row('THING ' + k, g, d)
    row('THING sum', own, d)
    shade = left & V.grow(L, 1); neither = left & ~V.grow(L, 1)
    row('SHADE sum (sun changed there)', shade, d)
    rest = shade.copy()
    for k in ('landing wood', 'landing bark', 'boardwalk bark'):
        g = rest & m[k]; rest &= ~m[k]; row('  shade on ' + k, g, d)
    row('  shade on water, air, the rest', rest, d)
    row('NEITHER', neither, d)
    if neither.any():
        rest = neither.copy()
        for k in ('landing wood', 'landing bark', 'boardwalk bark'):
            g = rest & m[k]; rest &= ~m[k]; row('  neither on ' + k, g, d)
        row('  neither elsewhere', rest, d)
        ys, xs = np.nonzero(neither); print('  neither by x quarter', np.bincount(xs * 4 // 1280, minlength=4), 'by y third', np.bincount(ys * 3 // 720, minlength=3))
    return d, L, m, neither
def old_split(view, a, b, record):
    cam = V.camera_of(record); m = masks(view, cam, False)
    d = V.diff(a, b); left = d > 0; print(view, 'differing', int(left.sum()))
    for k in ('vines', 'planks', 'landing wood', 'mirror', 'landing bark', 'boardwalk bark'):
        g = left & m[k]; left &= ~m[k]; row(k, g, d)
    row('elsewhere', left, d); print('  right of x 960:', int(left[:, 960:].sum()))
    return left
