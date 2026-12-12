# How the figure reads by value against what lies round it, in a still of heart.test (the camera of S12), by code; no line is drawn on a picture, none is opened.
# The figure's box: the layout's Idol, its eight corners through the camera, the box of them in the picture. The band round it: that box grown by GROW of its own
# width and height to every side, less the box itself. Value: 0.299 R + 0.587 G + 0.114 B of the bytes.
#   python3 idol-value.py <ABS out json> <name>=<ABS png> [<name>=<ABS png> ...]
import json, math, sys
import numpy as np
from PIL import Image
T = '/home/user/workspace/ste/out/work/wt-far2'; GROW = 1.0
L = json.load(open(T + '/world/layout.json')); A = [a for a in L['areas'] if a.get('unit') == 'heart'][0]
cam = [c for c in A['cameras'] if c['scene'].startswith('12 ')][0]; fig = [s for s in A['solids'] + A.get('things', []) if s['name'] == 'Idol'][0]
P = np.array(cam['p'], dtype=float); At = np.array(cam['look_at'], dtype=float); W0, H0 = cam['picture_size']
f = (At - P) / np.linalg.norm(At - P); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); th = math.tan(math.radians(cam['vfov_deg'] / 2))
def px(p):
    d = np.array(p) - P; z = d @ f; return ((d @ r / z / th / (W0 / H0) + 1) / 2, (1 - d @ u / z / th) / 2)
C = [px([fig['centre'][0] + sx * fig['size'][0] / 2, fig['centre'][1] + sy * fig['size'][1] / 2, fig['centre'][2] + sz * fig['size'][2] / 2]) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
x0, x1 = min(c[0] for c in C), max(c[0] for c in C); y0, y1 = min(c[1] for c in C), max(c[1] for c in C)
out = {'box01': [round(v, 5) for v in (x0, y0, x1, y1)], 'grow': GROW}
for a in sys.argv[2:]:
    n, p = a.split('=', 1); im = np.asarray(Image.open(p).convert('RGB'), dtype=float); H, W = im.shape[:2]; Y = im @ np.array([0.299, 0.587, 0.114])
    bx = [round(x0 * W), round(y0 * H), round(x1 * W), round(y1 * H)]; w, h = bx[2] - bx[0], bx[3] - bx[1]
    gx = [max(0, round(bx[0] - GROW * w)), max(0, round(bx[1] - GROW * h)), min(W, round(bx[2] + GROW * w)), min(H, round(bx[3] + GROW * h))]
    box = Y[bx[1]:bx[3], bx[0]:bx[2]]; m = np.ones((gx[3] - gx[1], gx[2] - gx[0]), bool); m[bx[1] - gx[1]:bx[3] - gx[1], bx[0] - gx[0]:bx[2] - gx[0]] = False; band = Y[gx[1]:gx[3], gx[0]:gx[2]][m]
    over = Y[gx[1]:bx[1], bx[0]:bx[2]]   # the part of the band straight over the figure's head
    out[n] = {'sizePx': [W, H], 'boxPx': bx, 'figureMean': round(float(box.mean()), 1), 'bandMean': round(float(band.mean()), 1), 'figureOverBand': round(float(box.mean() - band.mean()), 1),
              'bandP10_50_90': [round(float(v), 1) for v in np.percentile(band, [10, 50, 90])], 'overTheHeadMean': round(float(over.mean()), 1), 'figureOverWhatIsOverItsHead': round(float(box.mean() - over.mean()), 1)}
    print(n, out[n])
json.dump(out, open(sys.argv[1], 'w'), indent=1)
