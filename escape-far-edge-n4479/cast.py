# The far edge of the escape's floor in escape.test, by code (note n4479). No build, no draw. Made files are cast
# through the still's own camera into masks held in memory (never laid on a still, never written).
import json, struct, sys, numpy as np
from PIL import Image, ImageDraw
src = open('out/work/heart-pool/ground.py').read().split("print('the camera of heart.test")[0]
load_src = src[src.index('def load(path):'):src.index('def pieces(')]
exec(load_src)
J = json.load(open(sys.argv[1])); C = J['drawn']['camera']
P = np.array(C['p'], float); T = np.array(C['lookAt'], float); vf = float(C['vfovDeg']); W, H = 1280, 720
f = T - P; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(vf) / 2)
def cast(p):
    d = p - P; z = d @ f; x = (d @ r) / (z * t * W / H); y = (d @ u) / (z * t)
    return np.stack([(x + 1) / 2 * W, (1 - y) / 2 * H, z], -1)
def mask(pos, tri):
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im); c = cast(pos); ok = (c[tri][:, :, 2] > 0.2).all(1)
    for q in c[tri[ok]][:, :, :2]:
        if q[:, 1].max() < 0 or q[:, 1].min() > H or q[:, 0].max() < 0 or q[:, 0].min() > W: continue
        d.polygon([tuple(v) for v in q], fill=255)
    return np.asarray(im) > 0
BOX = {'left end': (0, 430, 495, 560), 'centre': (430, 850, 495, 560), 'right end': (850, 1280, 495, 560)}
ROOT = sys.argv[2]
for fn in sys.argv[3:]:
    for name, pos, tri, mat in load(ROOT + fn):
        m = mask(pos, tri); lo, hi = pos.min(0), pos.max(0)
        line = '%s | %s | %s | %d triangles | x %.2f..%.2f y %.2f..%.2f z %.2f..%.2f | px %d' % (fn.split('/')[-1][:44], (name or '')[:40], mat.get('name', '')[:24], len(tri), lo[0], hi[0], lo[1], hi[1], lo[2], hi[2], m.sum())
        if m.sum():
            ys, xs = np.nonzero(m); line += ' rows %d..%d cols %d..%d' % (ys.min(), ys.max(), xs.min(), xs.max())
            line += ' | ' + ', '.join('%s %.0f%%' % (k, 100 * m[b[2]:b[3], b[0]:b[1]].mean()) for k, b in BOX.items())
        print(line)
