# The orange of the heart's floor in S12 and in a still of heart.test, by code (the deputy's note n4494: the lead's word of Dec 12, 6:23 AM:
# "Far first measures S12 by code: the share of the floor that is orange, and where it lies (wall's foot, roots, block)").
# Nothing is drawn, no picture is changed or written.     python3 orange-measure.py <ABS out json> name=<ABS picture>...
# THE FLOOR: every pixel whose ray from the layout's camera of S12 meets the top of the chamber's paving (y of its box's top) inside the ring of the
# chamber's walls, and that lies in the picture outside the outline of every other solid of the heart as the layout has it (walls, piers, the tree's
# flare and trunk, the altar, the idol, the roots, the two fallen stones, the passage). The layout fits S12 to 55 px in the mean (its own figure),
# so a solid's edge may be off by that much: said, not mended.
# ORANGE: by hue, fullness and light of the pixel (sRGB bytes to HSV). Read off S12 at fourteen places named by eye (leaves, the lit water, lit
# slabs, dark litter, moss): its fallen leaves stand at hue 28 to 34 degrees with fullness 0.57 to 0.74; the gold of the light on the water and on
# the slabs at hue 37 to 46. So 'leaf' = hue 10 to 33, fullness >= 0.50, light >= 0.15; told beside it a narrower band (hue to 30, fullness >= 0.55,
# light >= 0.20), a wider (hue to 36, fullness >= 0.45, light >= 0.12) and 'gold' (hue over 33 to 50, fullness >= 0.45: the light's, not leaves).
# A leaf in deep shade or a pale dry one (fullness under 0.5) is not counted; a lit warm stone under hue 33 is. Said, not mended.
# WHERE: the floor point of each pixel, seen from above: 'wall' within 0.8 m of the inner face of the walls; 'roots' within 0.8 m of the flare's box,
# the altar or the thick root; 'block' within 0.8 m of a fallen stone or a pier; 'open' the rest (first that holds, in this order: roots, block, wall).
# DRIFTS: the floor laid out from above in cells of 5 cm; a cell is orange when half of its pixels or more are ('leaf'); cells that touch
# (after one closing step) are one patch; a patch of 0.15 m2 or more is told as a drift with its middle, its area, its length and width (the two
# spreads of its cells, 4 sigma each) and where it lies; the orange cells of smaller patches are the scatter.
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
def measure(path):
    im = Image.open(path).convert('RGB'); W, H = im.size; a = np.asarray(im).astype('f8') / 255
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
    mx = a.max(2); mn = a.min(2); v = mx; sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-9), 0); dl = np.maximum(mx - mn, 1e-9)
    hue = np.where(mx == a[..., 0], ((a[..., 1] - a[..., 2]) / dl) % 6, np.where(mx == a[..., 1], (a[..., 2] - a[..., 0]) / dl + 2, (a[..., 0] - a[..., 1]) / dl + 4)) * 60
    band = lambda lo, hi, S_, V_: (hue >= lo) & (hue <= hi) & (sat >= S_) & (v >= V_)
    O = {'leaf': band(10, 33, 0.50, 0.15), 'leafNarrow': band(10, 30, 0.55, 0.20), 'leafWide': band(10, 36, 0.45, 0.12), 'gold': (hue > 33) & (hue <= 50) & (sat >= 0.45) & (v >= 0.15)}
    dr = np.minimum.reduce([flat_d(gx, gz, S[n]) for n in ROOTS]); db = np.minimum.reduce([flat_d(gx, gz, S[n]) for n in BLOCK]); dw = inner - np.hypot(gx - C[0], gz - C[1])
    zone = np.where(dr < 0.8, 0, np.where(db < 0.8, 1, np.where(dw < 0.8, 2, 3))); ZN = ['roots', 'block', 'wall', 'open']
    n = int(floor.sum()); out = {'file': path.replace(R, 'out/work/'), 'sizePx': [W, H], 'floorPixels': n, 'floorShareOfPicture': round(n / (W * H), 4)}
    out['orangeShareOfFloor'] = {k: round(float((m & floor).sum()) / n, 4) for k, m in O.items()}
    out['floorMeanColourBytes'] = [round(float(a[..., i][floor].mean() * 255), 1) for i in range(3)]
    om = O['leaf'] & floor; out['orangeMeanColourBytes'] = [round(float(a[..., i][om].mean() * 255), 1) for i in range(3)] if om.any() else None
    out['byPlace'] = {ZN[k]: {'shareOfFloorPixels': round(float((floor & (zone == k)).sum()) / n, 4), 'orangeShareThere': round(float((om & (zone == k)).sum()) / max(1, int((floor & (zone == k)).sum())), 4), 'shareOfAllOrange': round(float((om & (zone == k)).sum()) / max(1, int(om.sum())), 4)} for k in range(4)}
    # from above: cells of 5 cm
    cell = 0.05; N = int(math.ceil(2 * inner / cell)) + 2; ix = np.floor((gx - (C[0] - inner)) / cell).astype(int); iz = np.floor((gz - (C[1] - inner)) / cell).astype(int)
    sel = floor; seen = np.zeros((N, N)); org = np.zeros((N, N)); np.add.at(seen, (iz[sel], ix[sel]), 1); np.add.at(org, (iz[sel], ix[sel]), om[sel].astype('f8'))
    have = seen > 0; oc = have & (org >= 0.5 * seen); out['fromAbove'] = {'cellM': cell, 'floorSeenM2': round(float(have.sum()) * cell * cell, 2), 'orangeM2': round(float(oc.sum()) * cell * cell, 2), 'orangeShareOfSeenFloor': round(float(oc.sum()) / max(1, int(have.sum())), 4)}
    # the fullest square metres: windows of 1 m by 1 m of which half or more is seen, by their orange share; the three fullest that do not overlap
    k20 = 20; so = ndi.uniform_filter(oc.astype('f8'), k20, mode='constant') * k20 * k20; sh = ndi.uniform_filter(have.astype('f8'), k20, mode='constant') * k20 * k20
    share = np.where(sh >= 200, so / np.maximum(sh, 1), -1); full = []
    for _ in range(3):
        j = np.unravel_index(np.argmax(share), share.shape)
        if share[j] <= 0: break
        cx, cz = C[0] - inner + (j[1] + 0.5) * cell, C[1] - inner + (j[0] + 0.5) * cell
        full.append({'middleXZ': [round(float(cx), 2), round(float(cz), 2)], 'fromTheEyeM': round(math.hypot(cx - P[0], cz - P[2]), 2), 'orangeShare': round(float(share[j]), 3), 'seenM2': round(float(sh[j]) * cell * cell, 2)})
        share[max(0, j[0] - k20):j[0] + k20, max(0, j[1] - k20):j[1] + k20] = -1
    out['fullestSquareMetres'] = full
    lab, k = ndi.label(ndi.binary_closing(oc, structure=np.ones((3, 3))) | oc, structure=np.ones((3, 3))); drifts = []; inDrift = 0
    for i in range(1, k + 1):
        m = (lab == i) & oc; ar = float(m.sum()) * cell * cell
        if ar < 0.15: continue
        zz, xx = np.nonzero(m); x = C[0] - inner + (xx + 0.5) * cell; z = C[1] - inner + (zz + 0.5) * cell; cx, cz = float(x.mean()), float(z.mean())
        ev, evec = np.linalg.eigh(np.cov(np.stack([x, z]))); ln, wd = 4 * math.sqrt(max(ev[1], 0)), 4 * math.sqrt(max(ev[0], 0)); box = (ndi.binary_fill_holes(lab == i)).sum() * cell * cell
        dR = min(float(flat_d(np.array([cx]), np.array([cz]), S[nm])[0]) for nm in ROOTS); dB = min(float(flat_d(np.array([cx]), np.array([cz]), S[nm])[0]) for nm in BLOCK); dW = inner - math.hypot(cx - C[0], cz - C[1])
        drifts.append({'middleXZ': [round(cx, 2), round(cz, 2)], 'fromTheEyeM': round(math.hypot(cx - P[0], cz - P[2]), 2), 'areaM2': round(ar, 2), 'lengthM': round(ln, 2), 'widthM': round(wd, 2), 'longOverWide': round(ln / max(wd, 1e-6), 2), 'longAxisDegFromX': round(math.degrees(math.atan2(evec[1, 1], evec[0, 1])) % 180, 0), 'orangeShareInside': round(ar / max(box, 1e-9), 2), 'toRootsM': round(dR, 2), 'toBlockOrPierM': round(dB, 2), 'toWallM': round(dW, 2), 'place': 'roots' if dR < 0.8 else 'block' if dB < 0.8 else 'wall' if dW < 0.8 else 'open'}); inDrift += ar
    drifts.sort(key=lambda q: -q['areaM2']); out['drifts'] = drifts; out['fromAbove']['inDriftsM2'] = round(inDrift, 2); out['fromAbove']['scatterM2'] = round(float(oc.sum()) * cell * cell - inDrift, 2); out['fromAbove']['drifts'] = len(drifts)
    return out
res = {'camera': {'p': cam['p'], 'lookAt': cam['look_at'], 'vfovDeg': fov}, 'floorTopY': topY, 'innerRingM': round(inner, 3), 'pictures': {}}
for arg in sys.argv[2:]:
    name, path = arg.split('=', 1); o = measure(path); res['pictures'][name] = o
    print(name, '| floor', o['floorShareOfPicture'], 'of the picture | orange share of the floor', o['orangeShareOfFloor'], '| floor mean', o['floorMeanColourBytes'], '| orange mean', o['orangeMeanColourBytes'])
    print('   by place', json.dumps(o['byPlace'])); print('   from above', json.dumps(o['fromAbove']))
    print('   fullest square metres', json.dumps(o['fullestSquareMetres']))
    for q in o['drifts'][:14]: print('   drift', json.dumps(q))
json.dump(res, open(sys.argv[1], 'w'), indent=1)
