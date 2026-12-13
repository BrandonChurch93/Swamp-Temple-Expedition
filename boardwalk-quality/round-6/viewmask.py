# Masks drawn from the scene's own shapes through a view's camera (never onto a picture).
import sys, json
sys.path.insert(0, '/tmp')
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from glbinfo import load, acc
W, H = 1280, 720
def camera_of(record):
    c = json.load(open(record))['drawn']['camera']
    return np.array(c['p'], float), np.array(c['lookAt'], float), float(c['vfovDeg'])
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
def shapes(path, want=None, toned=None):
    """The shapes of a file: all, those of the named surfaces, or (toned True/False) those with or without _TONE."""
    j, b = load(path); out = []
    def walk(i, m):
        n = j['nodes'][i]; m = m @ local(n)
        if 'mesh' in n:
            for pr in j['meshes'][n['mesh']]['primitives']:
                name = j['materials'][pr['material']]['name']
                if want is not None and name not in want: continue
                if toned is not None and ('_TONE' in pr['attributes']) != toned: continue
                pos = acc(j, b, pr['attributes']['POSITION'])[0].astype(float) @ m[:3, :3].T + m[:3, 3]
                out.append((pos, acc(j, b, pr['indices'])[0].reshape(-1, 3)))
        for c in n.get('children', []): walk(c, m)
    for i in j['scenes'][j.get('scene', 0)]['nodes']: walk(i, np.eye(4))
    return out
def mask_of(cam, shape_list, mirror_y=None):
    P, L, vfov = cam
    f = (L - P) / np.linalg.norm(L - P); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(vfov / 2))
    img = Image.new('L', (W, H), 0); d = ImageDraw.Draw(img)
    for pos, idx in shape_list:
        if mirror_y is not None:
            pos = pos.copy(); pos[:, 1] = 2 * mirror_y - pos[:, 1]
        q = pos - P; z = q @ f
        x = W / 2 + W / 2 * (q @ r) / (np.maximum(z, 1e-6) * t * W / H); y = H / 2 - H / 2 * (q @ u) / (np.maximum(z, 1e-6) * t)
        tri = idx[(z[idx] > 0.05).all(1)]; X = x[tri]; Y = y[tri]
        keep = (X.max(1) >= 0) & (X.min(1) < W) & (Y.max(1) >= 0) & (Y.min(1) < H)
        for a, c in zip(X[keep], Y[keep]): d.polygon([(a[0], c[0]), (a[1], c[1]), (a[2], c[2])], fill=255, outline=255)
    return np.asarray(img) > 0
def grow(m, px):
    return m if px <= 0 else np.asarray(Image.fromarray((m * 255).astype('u1')).filter(ImageFilter.MaxFilter(2 * px + 1))) > 0
def box(m):
    ys, xs = np.nonzero(m)
    return None if len(xs) == 0 else (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()))
def diff(a, b):
    A = np.asarray(Image.open(a).convert('RGB')).astype(int); B = np.asarray(Image.open(b).convert('RGB')).astype(int)
    return np.abs(A - B).max(2)
def groups(d, named):
    """Each differing pixel once, in the first named mask that holds it; the rest as 'elsewhere'."""
    left = d > 0; rows = []
    for name, m in named:
        g = left & m; left = left & ~m
        rows.append((name, int(g.sum()), int((g & (d > 8)).sum()), int(d[g].max()) if g.any() else 0, box(g)))
    rows.append(('elsewhere', int(left.sum()), int((left & (d > 8)).sum()), int(d[left].max()) if left.any() else 0, box(left)))
    return rows
