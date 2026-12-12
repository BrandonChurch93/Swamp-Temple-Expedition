# Masks drawn from the scene's own shapes through landing.test's camera (never onto a picture), and the count of
# differing pixels of two stills inside each.
import sys, json, glob, os
sys.path.insert(0, '/tmp')
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from glbinfo import load, acc
W, H = 1280, 720
P = np.array([2.575, 0.488, 67.611]); L = np.array([2.951, -0.291, 62.686]); VFOV = 39.72
f = (L - P) / np.linalg.norm(L - P); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
t = np.tan(np.radians(VFOV / 2))
def quat(q):
    x, y, z, w = q
    return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
def local(n):
    m = np.eye(4)
    if 'matrix' in n: return np.array(n['matrix']).reshape(4, 4).T
    if 'scale' in n: m[:3, :3] = np.diag(n['scale'])
    if 'rotation' in n: m[:3, :3] = quat(n['rotation']) @ m[:3, :3]
    if 'translation' in n: m[:3, 3] = n['translation']
    return m
def shapes(path, want):
    j, b = load(path)
    out = []
    def walk(i, m):
        n = j['nodes'][i]; m = m @ local(n)
        if 'mesh' in n:
            for pr in j['meshes'][n['mesh']]['primitives']:
                name = j['materials'][pr['material']]['name']
                if want is None or name in want:
                    pos = acc(j, b, pr['attributes']['POSITION'])[0].astype(float)
                    pos = pos @ m[:3, :3].T + m[:3, 3]
                    idx = acc(j, b, pr['indices'])[0].reshape(-1, 3)
                    out.append((pos, idx))
        for c in n.get('children', []): walk(c, m)
    for i in j['scenes'][j.get('scene', 0)]['nodes']: walk(i, np.eye(4))
    return out
def mask_of(files, want=None):
    img = Image.new('L', (W, H), 0); d = ImageDraw.Draw(img)
    for path in files:
        for pos, idx in shapes(path, want):
            q = pos - P; z = q @ f
            x = W / 2 + W / 2 * (q @ r) / (np.maximum(z, 1e-6) * t * W / H); y = H / 2 - H / 2 * (q @ u) / (np.maximum(z, 1e-6) * t)
            tri = idx[(z[idx] > 0.05).all(1)]
            X = x[tri]; Y = y[tri]
            keep = (X.max(1) >= 0) & (X.min(1) < W) & (Y.max(1) >= 0) & (Y.min(1) < H)
            for a, c in zip(X[keep], Y[keep]):
                d.polygon([(a[0], c[0]), (a[1], c[1]), (a[2], c[2])], fill=255, outline=255)
    return np.asarray(img) > 0
def grow(m, px):
    if px <= 0: return m
    return np.asarray(Image.fromarray((m * 255).astype('u1')).filter(ImageFilter.MaxFilter(2 * px + 1))) > 0
def box(m):
    ys, xs = np.nonzero(m)
    return None if len(xs) == 0 else (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()))
def diff(a, b):
    A = np.asarray(Image.open(a).convert('RGB')).astype(int); B = np.asarray(Image.open(b).convert('RGB')).astype(int)
    return np.abs(A - B).max(2)
