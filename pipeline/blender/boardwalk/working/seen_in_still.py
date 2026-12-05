# Reads only; draws on no picture. Where a part of a baked file falls in a still, by the layout's own camera of the view, and what the still shows there.
#   python3 seen_in_still.py <repo> <view> <still.png> <glb under public/models/boardwalk> <material or -> [under]
import json, struct, sys, math
import numpy as np
from PIL import Image
R, VIEW, STILL, GLB, MAT = sys.argv[1:6]; UNDER = len(sys.argv) > 6
cfg = json.load(open(f'{R}/config/showcase.json')); lay = json.load(open(f'{R}/world/layout.json'))
pic = cfg['keys'][cfg['views'][VIEW]['beside']]['now']  # a path as a word only, to find the camera's row in the layout; the picture that is opened is the key's `file` under references/approved/
cam = [c for a in lay['areas'] for c in a.get('cameras', []) if c.get('picture') == pic][0]
eye = np.array(cam['p'], float); at = np.array(cam['look_at'], float); f = at - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
t = math.tan(math.radians(cam['vfov_deg']) / 2); asp = cam['picture_size'][0] / cam['picture_size'][1]
def project(P):
    d = P - eye; z = d @ f; x = (d @ r) / (z * t * asp); y = (d @ u) / (z * t); return (x + 1) / 2, (1 - y) / 2, z
def glb(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]; out = []
    for mesh in j['meshes']:
        for pr in mesh['primitives']:
            def acc(i):
                a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
                comp = {5126: 'f4', 5123: 'u2', 5125: 'u4', 5121: 'u1'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
                st = bv.get('byteStride', 0)
                if st and st != np.dtype(comp).itemsize * k: return np.array([np.frombuffer(bin_, comp, k, off + q * st) for q in range(a['count'])])
                return np.frombuffer(bin_, comp, a['count'] * k, off).reshape(-1, k)
            P = acc(pr['attributes']['POSITION']).astype(float); I = acc(pr['indices']).reshape(-1, 3); out.append((j['materials'][pr['material']]['name'], P, I))
    return out
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
im = np.asarray(Image.open(STILL).convert('RGB')).astype(float); H, W = im.shape[:2]; L = lin(im)
target = np.asarray(Image.open(f'{R}/{cfg["keys"][cfg["views"][VIEW]["beside"]]["file"]}').convert('RGB').resize((W, H), Image.LANCZOS)).astype(float); LT = lin(target)
water = lay['water_level_y']
mask = np.zeros((H, W), bool); pts = []
for name, P, I in glb(f'{R}/public/models/boardwalk/{GLB}'):
    if MAT != '-' and name != MAT: continue
    a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]
    for w in ((1, 0, 0), (0, 1, 0), (0, 0, 1), (1 / 3, 1 / 3, 1 / 3), (.5, .5, 0), (0, .5, .5), (.5, 0, .5)):
        M = a * w[0] + b * w[1] + c * w[2]
        if UNDER: M = M[M[:, 1] < water]
        x, y, z = project(M); print('   all points of', name, ': x', round(x.min(), 3), round(x.max(), 3), 'y', round(y.min(), 3), round(y.max(), 3), 'ahead m', round(z.min(), 2), round(z.max(), 2)) if w == (1, 0, 0) else None; ok = (z > 0.1) & (x >= 0) & (x < 1) & (y >= 0) & (y < 1); pts.append(np.stack([np.floor(x[ok] * W), np.floor(y[ok] * H)], 1).astype(int))
pts = np.unique(np.concatenate(pts), axis=0); mask[pts[:, 1], pts[:, 0]] = True
x0, x1, y0, y1 = pts[:, 0].min(), pts[:, 0].max(), pts[:, 1].min(), pts[:, 1].max()
lum = lambda A: A @ np.array([0.2126, 0.7152, 0.0722])
print(VIEW, GLB, MAT, 'under the water only' if UNDER else '', '| still', W, 'x', H, '| box of the part, parts of the frame: x', round(x0 / W, 3), round(x1 / W, 3), 'y', round(y0 / H, 3), round(y1 / H, 3), '| pixels on the part', int(mask.sum()))
on = L[mask]; print('  on the part, the still: mean linear r g b', np.round(on.mean(axis=0), 4), '| median', np.round(np.median(on, axis=0), 4), '| as 8-bit sRGB mean', np.round(im[mask].mean(axis=0), 0))
# beside the part: the pixels of its box that lie at least 6 px from it
near = mask.copy()
for dy in range(-6, 7):
    for dx in range(-6, 7): near |= np.roll(np.roll(mask, dy, 0), dx, 1)
box = np.zeros((H, W), bool); box[y0:y1 + 1, x0:x1 + 1] = True; beside = box & ~near
if beside.sum() > 50:
    print('  beside it in its box, the still: mean linear r g b', np.round(L[beside].mean(axis=0), 4), '| light of the part over light beside it', round(lum(on).mean() / max(lum(L[beside]).mean(), 1e-9), 2))
for nm, A in (('the still', L), ('the picture', LT)):
    q = lum(A[y0:y1 + 1, x0:x1 + 1]).ravel(); print('  the whole box in', nm, ': light at the 10th, 50th, 90th, 98th hundredth', np.round(np.percentile(q, [10, 50, 90, 98]), 4), '| 90th over 50th', round(np.percentile(q, 90) / max(np.percentile(q, 50), 1e-9), 2), '| mean linear r g b', np.round(A[y0:y1 + 1, x0:x1 + 1].reshape(-1, 3).mean(axis=0), 4))
