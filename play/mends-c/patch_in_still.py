# By code, no mark on any picture: does a still show the sun that a canopy file lets onto the water?
# A level net of points on the water; each is open to the sun or shaded by the canopy file alone; each is carried into the frame of a layout camera;
# the still's brightness is read at the open points and at the shaded ones, row of depth by row.
#   python3 patch_in_still.py <canopy.glb> <canopy-gaps.json> <layout.json> <area index> <camera index> <still.png> x0 x1 z0 z1 step
import json, struct, sys, math
import numpy as np
from PIL import Image
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1'}; WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
src, gp, lp, ai, ci, still = sys.argv[1:7]; x0, x1, z0, z1, step = map(float, sys.argv[7:12])
b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
def read(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; k = WIDE[a['type']]
    return np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
pr = g['meshes'][0]['primitives'][0]; P = read(pr['attributes']['POSITION']).astype(float); T = P[read(pr['indices']).reshape(-1, 3).astype(np.int64)]
G = json.load(open(gp)); s = np.array(G['sun'], float); s /= np.linalg.norm(s); lay = json.load(open(lp)); area = lay['areas'][int(ai)]; cam = area['cameras'][int(ci)]; wy = area['water_level_y']
e1 = np.cross(s, [0, 1, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(s, e1)
xs = np.arange(x0, x1 + 1e-9, step); zs = np.arange(z0, z1 + 1e-9, step); X, Z = np.meshgrid(xs, zs); W = np.stack([X.ravel(), np.full(X.size, wy), Z.ravel()], axis=1)
pu = W @ e1; pv = W @ e2; tu = T @ e1; tv = T @ e2
keep = (tu.max(1) >= pu.min()) & (tu.min(1) <= pu.max()) & (tv.max(1) >= pv.min()) & (tv.min(1) <= pv.max()); tu = tu[keep]; tv = tv[keep]
shaded = np.zeros(len(W), bool)
order = np.argsort(pu); pus = pu[order]
for a_, b_ in zip(tu, tv):
    lo = np.searchsorted(pus, a_.min()); hi = np.searchsorted(pus, a_.max(), side='right')
    if hi <= lo: continue
    idx = order[lo:hi]; idx = idx[(pv[idx] >= b_.min()) & (pv[idx] <= b_.max()) & ~shaded[idx]]
    if not len(idx): continue
    d = (b_[1] - b_[2]) * (a_[0] - a_[2]) + (a_[2] - a_[1]) * (b_[0] - b_[2])
    if abs(d) < 1e-14: continue
    l1 = ((b_[1] - b_[2]) * (pu[idx] - a_[2]) + (a_[2] - a_[1]) * (pv[idx] - b_[2])) / d; l2 = ((b_[2] - b_[0]) * (pu[idx] - a_[2]) + (a_[0] - a_[2]) * (pv[idx] - b_[2])) / d
    shaded[idx[(l1 >= 0) & (l2 >= 0) & (l1 + l2 <= 1)]] = True
p = np.array(cam['p'] if 'p' in cam else cam['position'], float); la = np.array(cam['look_at'], float); f = la - p; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
img = np.asarray(Image.open(still).convert('RGB')).astype(float); H, Wd = img.shape[:2]; th = math.tan(math.radians(cam['vfov'] if 'vfov' in cam else cam['vfov_deg']) / 2)
d = W - p; zc = d @ f; px = ((d @ r) / (zc * th * Wd / H) + 1) / 2 * Wd; py = (1 - (d @ u) / (zc * th)) / 2 * H
inside = (zc > 0.1) & (px >= 0) & (px < Wd - 1) & (py >= 0) & (py < H - 1)
lum = np.zeros(len(W)); ii = np.where(inside)[0]; pix = img[py[ii].astype(int), px[ii].astype(int)]; lum[ii] = pix @ np.array([0.2126, 0.7152, 0.0722])
print('points on the water', len(W), 'open to the sun through this file', int((~shaded).sum()), '; inside the frame', int(inside.sum()), 'of them open', int((inside & ~shaded).sum()))
o = inside & ~shaded; c = inside & shaded
if o.any() and c.any(): print('brightness of the still (0..255) at the open points: mean %.1f, median %.1f; at the shaded points: mean %.1f, median %.1f' % (lum[o].mean(), np.median(lum[o]), lum[c].mean(), np.median(lum[c])))
print('by depth (z, 1 m bands): open n, mean; shaded n, mean; open less shaded')
for zb in np.arange(z0, z1, 1.0):
    band = (W[:, 2] >= zb) & (W[:, 2] < zb + 1); oo = o & band; cc = c & band
    if oo.sum() >= 20 and cc.sum() >= 20: print('  z %5.1f: %5d %6.1f; %5d %6.1f; %+.1f' % (zb, oo.sum(), lum[oo].mean(), cc.sum(), lum[cc].mean(), lum[oo].mean() - lum[cc].mean()))
