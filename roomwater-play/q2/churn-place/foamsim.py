# foamsim.py: RECKONS (draws nothing, opens nothing) the foam of the risen sheet in the view escape.test from the
# shader's own sums (pool.ts, read only), for sets of numbers: the share of the lower picture that is foam, the share
# where the foam has gone over into its even share (finer than the picture holds), and the sizes of the patches in
# places of the picture. Feet and sides as on main. To choose trial numbers by; the still is the measure.
import sys, json
import numpy as np
from scipy.ndimage import label
h, w = 720, 1280
eye = np.array([0.075, 0.275, -15.086]); at = np.array([-0.107, 1.506, -19.928]); vfov = np.radians(58.84); waterY = 0.197
f = at - eye; f /= np.linalg.norm(f); rt = np.cross(f, [0, 1, 0]); rt /= np.linalg.norm(rt); up = np.cross(rt, f)
th = np.tan(vfov / 2); tw = th * w / h
ys, xs = np.mgrid[0:h, 0:w]
d = f[None, None, :] + rt[None, None, :] * (((xs + 0.5) / w * 2 - 1) * tw)[..., None] + up[None, None, :] * ((1 - (ys + 0.5) / h * 2) * th)[..., None]
t = (waterY - eye[1]) / np.minimum(d[..., 1], -1e-6); on = d[..., 1] < -1e-4
X = eye[0] + d[..., 0] * t; Z = eye[2] + d[..., 2] * t
on &= (Z > -18.0)                                      # nearer than the falls' feet
def ss(a, b, x): u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)
dxx = np.abs(np.gradient(X, axis=1)); dxz = np.abs(np.gradient(Z, axis=1)); dyx = np.abs(np.gradient(X, axis=0)); dyz = np.abs(np.gradient(Z, axis=0))
feet = [(-0.58, -18.30, 0.75), (0.58, -18.06, 0.51)]
def sim(cover=0.4, patch=0.15, stretch=2.5, soft=0.12, foot=0.6, footM=0.15, phase=(0.0, 0.0)):
    run = np.array([0.0, 1.0]); across = np.array([-run[1], run[0]])
    rx, rz = X - phase[0], Z - phase[1]
    fx = (rx * run[0] + rz * run[1]) / stretch * (2 * np.pi / patch); fy = (rx * across[0] + rz * across[1]) * (2 * np.pi / patch)
    f1 = np.cos(fx + 1.7 * np.sin(0.8 * fy + 0.6 * np.sin(0.5 * fx))) * np.cos(1.3 * fy + 1.3 * np.sin(0.7 * fx + 1.0))
    f2 = np.cos(2.3 * fx + 2.1 * np.sin(1.9 * fy + 0.4)) * np.cos(2.9 * fy + 1.6 * np.sin(1.7 * fx))
    f3 = np.cos(5.1 * fx + 2.0 * np.sin(4.3 * fy)) * np.cos(6.3 * fy + 1.4 * np.sin(3.7 * fx + 2.0))
    field = 0.5 + 0.5 * (0.55 * f1 + 0.3 * f2 + 0.15 * f3)
    more = np.zeros_like(X)
    for (x0, z0, half) in feet:
        down = (X - x0) * run[0] + (Z - z0) * run[1]; far = np.hypot(np.where(down > 0, down / stretch, down), (X - x0) * across[0] + (Z - z0) * across[1])
        more = np.maximum(more, foot * (1 - ss(half, half + footM, far)))
    cov = np.clip(cover + more, 0, 1)
    fine = (dxx + dxz + dyx + dyz) * 2 * np.pi / patch
    fade = ss(0.5, 1.9, fine)
    patchy = ss(1 - cov - soft, 1 - cov + soft, field)
    return patchy * (1 - fade) + cov * fade, fade, patchy
def tell(name, **k):
    foam, fade, patchy = sim(**k)
    out = [name]
    for tag, (x0, y0, x1, y1) in {'near': (0.1, 0.8, 0.9, 0.98), 'mid': (0.1, 0.76, 0.9, 0.8)}.items():
        s = (slice(round(y0 * h), round(y1 * h)), slice(round(x0 * w), round(x1 * w)))
        crisp = (patchy[s] > 0.5) & (fade[s] < 0.5)
        lab, n = label(crisp); sizes = np.bincount(lab.ravel())[1:]
        big = np.sort(sizes)[::-1]
        rim = ((patchy[s] > 0.05) & (patchy[s] < 0.95) & (fade[s] < 0.5)).mean()
        # the share of the foam's places that lies in patches over 2,000 places
        out.append('%s: foam %.1f%%, even share over half on %.0f%% of it, patches %d, median %d px, 90th %d, largest %d, in patches over 2000 px %.0f%% of the foam, rim %.1f%%' % (
            tag, 100 * foam[s].mean(), 100 * (fade[s] > 0.5).mean(), n, np.median(sizes) if n else 0, np.percentile(sizes, 90) if n else 0, big[0] if n else 0, 100 * sizes[sizes > 2000].sum() / max(sizes.sum(), 1), 100 * rim))
    print(' | '.join(out))
tell('main', )
for word in sys.argv[1:]:
    k = json.loads(word); tell(word, **k)
