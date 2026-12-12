# The heart's fallen leaves: the row heart-leaf-litter of config/look.json set from S12's leaf pixels, by code (the deputy's note n4518, point 2,
# the lead's ruling of Dec 12, 7:21 AM: "a row of its own for the heart's leaves in look.json, set from S12's leaf pixels by code").
# Nothing is drawn, no picture is changed.   python3 leaf-colour.py <ABS out json> <ABS S12> <ABS still, the row as it is> <ABS still, the row black> <row colour r,g,b> [name=<ABS trial still>...]
# THE FLOOR and LEAF (hue 10 to 33, fullness >= 0.50, light >= 0.15): as leaves/orange-measure.py has them (its lines, copied).
# S12'S LEAF PIXELS: the floor's pixels in the leaf band. THE PAGE'S LEAF PIXELS: the floor's pixels of heart.test that change by 8 of 255 or more in
# some channel between a still drawn with the row as it is and one drawn with the row's colour and darkColour black (the leaves and twigs wear the
# row; nothing else does). THE STONE BESIDE: the floor's pixels that are neither, within a ring round the leaf pixels (2 to 10 px of 1280 wide,
# scaled with the picture), the gold of the light (hue over 33 to 50, fullness >= 0.45) left out in S12.
# LIGHT: sRGB bytes to linear, as `npm run measure` has it. THE ROW: per channel c1 = c0 * (T - K) / (A - K), where A the page's leaf pixels' mean
# with the row at c0, K with the row black (what a leaf sends back that is not its colour), T the mean S12's leaf pixels have.
import sys, json, math
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
R = '/home/user/workspace/ste/out/work/'
L = json.load(open(R + 'wt-far2/world/layout.json'))
AR = [a for a in L['areas'] if any(c.get('scene') == '12 The heart' for c in a.get('cameras', []))][0]
cam = [c for c in AR['cameras'] if c.get('scene') == '12 The heart'][0]
P, A, fov = np.array(cam['p']), np.array(cam['look_at']), cam['vfov_deg']
f = (A - P) / np.linalg.norm(A - P); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); th = math.tan(math.radians(fov / 2))
S = {s['name']: s for s in AR['solids']}
pav = S['Chamber paving']; topY = pav['centre'][1] + pav['size'][1] / 2; C = (pav['centre'][0], pav['centre'][2])
inner = min(math.hypot(s['centre'][0] - C[0], s['centre'][2] - C[1]) for s in AR['solids'] if s['name'].startswith('Chamber wall')) - 0.3
def corners(s):
    c, z, t = s['centre'], s['size'], math.radians(s.get('turn_y_deg', 0) or 0); out = []
    for dx in (-0.5, 0.5):
        for dy in (-0.5, 0.5):
            for dz in (-0.5, 0.5):
                x, zz = dx * z[0], dz * z[2]; out.append([c[0] + x * math.cos(t) + zz * math.sin(t), c[1] + dy * z[1], c[2] - x * math.sin(t) + zz * math.cos(t)])
    return np.array(out)
def flat_d(x, z, s, pad=0.0):   # distance, seen from above, of floor points to a solid's box
    c, zs, t = s['centre'], s['size'], math.radians(s.get('turn_y_deg', 0) or 0); dx, dz = x - c[0], z - c[2]
    lx = dx * math.cos(t) - dz * math.sin(t); lz = dx * math.sin(t) + dz * math.cos(t)
    return np.hypot(np.maximum(np.abs(lx) - zs[0] / 2, 0), np.maximum(np.abs(lz) - zs[2] / 2, 0))
ROOTS = ['Giant tree of the heart, root flare', 'Altar under the tree', 'Thick root across the altar front']
BLOCK = ['Fallen slab carved with ripple rings, near left', 'Fallen fragment carved with ripple rings, near right', 'Fluted pier, near left', 'Pier with roots, near right']
def floor_of(W, H):
    ys, xs = np.mgrid[0:H, 0:W]; nx = ((xs + 0.5) / W * 2 - 1) * th * W / H; ny = (1 - (ys + 0.5) / H * 2) * th
    d = f[None, None, :] + nx[..., None] * r[None, None, :] + ny[..., None] * u[None, None, :]
    with np.errstate(divide='ignore', invalid='ignore'): t = (topY - P[1]) / d[..., 1]
    ok = (d[..., 1] < 0) & (t > 0); gx = P[0] + t * d[..., 0]; gz = P[2] + t * d[..., 2]
    floor = ok & (np.hypot(gx - C[0], gz - C[1]) < inner)
    # outside the outline of every other solid: the hull of its eight corners in the picture
    from scipy.spatial import ConvexHull
    from matplotlib.path import Path
    pts = np.stack([xs.ravel() + 0.5, ys.ravel() + 0.5], 1); hid = np.zeros(H * W, bool)
    for s in AR['solids']:
        if s['kind'] in ('floor', 'water') or 'size' not in s: continue
        c8 = corners(s) - P; z = c8 @ f
        if (z <= 0.05).any():   # a solid that passes the eye: its part before the eye only, by its corners pushed to the near plane
            c8 = c8[z > 0.05]; z = z[z > 0.05]
            if len(c8) < 3: continue
        px = np.stack([((c8 @ r) / (z * th * W / H) + 1) / 2 * W, (1 - (c8 @ u) / (z * th)) / 2 * H], 1)
        try: hull = px[ConvexHull(px).vertices]
        except Exception: continue
        lo = np.floor(hull.min(0)).astype(int); hi = np.ceil(hull.max(0)).astype(int)
        box = (pts[:, 0] >= lo[0]) & (pts[:, 0] <= hi[0]) & (pts[:, 1] >= lo[1]) & (pts[:, 1] <= hi[1]); idx = np.nonzero(box)[0]
        if len(idx): hid[idx[Path(hull).contains_points(pts[idx])]] = True
    floor &= ~hid.reshape(H, W)
    return floor
def lin(a): return np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
def srgb(l): l = np.clip(l, 0, 1); return np.where(l <= 0.0031308, l * 12.92, 1.055 * l ** (1 / 2.4) - 0.055)
def hsv(a):
    mx = a.max(-1); mn = a.min(-1); dl = np.maximum(mx - mn, 1e-9); sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-9), 0)
    hue = np.where(mx == a[..., 0], ((a[..., 1] - a[..., 2]) / dl) % 6, np.where(mx == a[..., 1], (a[..., 2] - a[..., 0]) / dl + 2, (a[..., 0] - a[..., 1]) / dl + 4)) * 60
    return hue, sat, mx
def load(p): return np.asarray(Image.open(p).convert('RGB')).astype('f8') / 255
def band(a):
    h, s, v = hsv(a); return (h >= 10) & (h <= 33) & (s >= 0.5) & (v >= 0.15), (h > 33) & (h <= 50) & (s >= 0.45) & (v >= 0.15)
def ring(mask, W): k = W / 1280; near = ndi.binary_dilation(mask, iterations=max(1, round(2 * k))); return ndi.binary_dilation(mask, iterations=max(2, round(10 * k))) & ~near
def tell(a, m):
    h, s, v = hsv(a[m]); L = lin(a[m]); return {'pixels': int(m.sum()), 'meanLinear': [round(float(x), 5) for x in L.mean(0)], 'meanBytes': [round(float(x) * 255, 1) for x in a[m].mean(0)], 'bytesOfMeanLinear': [round(float(x) * 255, 1) for x in srgb(L.mean(0))],
            'hueDeg': [round(float(x), 1) for x in np.percentile(h, [25, 50, 75])], 'fullness': [round(float(x), 3) for x in np.percentile(s, [25, 50, 75])], 'light': [round(float(x), 3) for x in np.percentile(v, [25, 50, 75])]}
out = {}
s12 = load(sys.argv[2]); H, W = s12.shape[:2]; fl = floor_of(W, H); leaf, gold = band(s12); m = leaf & fl
out['S12'] = {'floorPixels': int(fl.sum()), 'leafShareOfFloor': round(float(m.sum()) / fl.sum(), 4), 'leaf': tell(s12, m), 'stoneBeside': tell(s12, ring(m, W) & fl & ~leaf & ~gold)}
A = load(sys.argv[3]); K = load(sys.argv[4]); c0 = np.array([float(x) for x in sys.argv[5].split(',')]); H, W = A.shape[:2]; fl = floor_of(W, H)
pm = fl & ((np.abs(A - K).max(-1)) >= 8 / 255); leafA, _ = band(A)
out['page'] = {'row': list(c0), 'floorPixels': int(fl.sum()), 'leafPixelsShareOfFloor': round(float(pm.sum()) / fl.sum(), 4), 'inTheLeafBandShareOfFloor': round(float((leafA & fl).sum()) / fl.sum(), 4), 'leafPixelsInTheBand01': round(float((leafA & pm).sum()) / max(1, pm.sum()), 4),
               'leaf': tell(A, pm), 'leafWithTheRowBlack': tell(K, pm), 'stoneBeside': tell(A, ring(pm, W) & fl & ~pm)}
T = np.array(out['S12']['leaf']['meanLinear']); a_ = np.array(out['page']['leaf']['meanLinear']); k_ = np.array(out['page']['leafWithTheRowBlack']['meanLinear'])
sS = np.array(out['S12']['stoneBeside']['meanLinear']); sP = np.array(out['page']['stoneBeside']['meanLinear'])
out['row'] = {'toS12sLeafPixels': [round(float(x), 4) for x in c0 * (T - k_) / (a_ - k_)], 'toS12sLeafOverItsStoneBeside': [round(float(x), 4) for x in c0 * (T / sS * sP - k_) / (a_ - k_)],
              'S12LeafOverStone': [round(float(x), 3) for x in T / sS], 'pageLeafOverStone': [round(float(x), 3) for x in a_ / sP]}
for arg in sys.argv[6:]:
    n, p = arg.split('=', 1); B = load(p); lb, _ = band(B); out[n] = {'leaf': tell(B, pm), 'inTheLeafBandShareOfFloor': round(float((lb & fl).sum()) / fl.sum(), 4), 'leafPixelsInTheBand01': round(float((lb & pm).sum()) / max(1, pm.sum()), 4)}
json.dump(out, open(sys.argv[1], 'w'), indent=1)
for k, v in out.items(): print(k, json.dumps(v))
