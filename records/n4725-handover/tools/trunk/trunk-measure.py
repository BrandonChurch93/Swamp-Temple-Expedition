# The trunk of the heart's tree in a still of heart.test and in S12, by code; nothing is drawn, no picture is changed.
#   python3 trunk-measure.py <ABS still png (2720x1530)> [ABS out json]
# The region: the trunk's own solid of world/layout.json, seen from the layout's camera of S12, between the heights
# y 0.7 and y 2.2 (over the idol, under the frame's top), the inner 0.9 m of its 1.5 m (so that the layout's fit of 55 px and the trunk's edges stay outside).
# Measures, of the still and of the picture alike: the mean light (linear, 0 to 1); the bark's relief as the eye reads it:
# the share by which the light of a pixel differs from the light round it, root mean square, in two bands:
#   fine  = the pixel against a blur of 6 px (of 2720): what is narrower than about 3 cm on the trunk
#   broad = a blur of 6 px against a blur of 40 px: ridges 3 to 20 cm wide
# how like itself the relief is a step lower (likenessLower, see likeness below: the trunk's one fault of take 72, note n4397 point 4);
# and how dark the furrows go: the light of the darkest tenth over the light of the middle (p10 / p50).
import sys, json, math
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
R = '/home/user/workspace/ste/out/work/'
L = json.load(open(R + 'wt-far2/world/layout.json'))
cam = [c for ar in L['areas'] for c in ar.get('cameras', []) if c.get('scene') == '12 The heart']; assert len(cam) == 1; cam = cam[0]
tr = [so for ar in L['areas'] for so in ar.get('solids', []) + ar.get('things', []) if so.get('name') == 'Giant tree of the heart, trunk']; assert len(tr) == 1; tr = tr[0]
P, A, fov = cam['p'], cam['look_at'], cam['vfov_deg']; W, H = cam['picture_size']
sub = lambda a, b: [a[i] - b[i] for i in range(3)]; dot = lambda a, b: sum(a[i] * b[i] for i in range(3)); cross = lambda a, b: [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
def unit(a): n = math.sqrt(dot(a, a)); return [v / n for v in a]
f = unit(sub(A, P)); r = unit(cross(f, [0, 1, 0])); u = cross(r, f); th = math.tan(math.radians(fov / 2))
def px(p):
    d = sub(p, P); z = dot(d, f); return ((dot(d, r) / (z * th * W / H) + 1) / 2 * W, (1 - dot(d, u) / (z * th)) / 2 * H)
cx, cz = tr['centre'][0], tr['centre'][2] + tr['size'][2] / 2  # the trunk's near face
Y0, Y1, HALF = 0.7, 2.2, 0.45
a = px([cx - HALF, Y1, cz]); b = px([cx + HALF, Y0, cz])
box = [round(a[0]), round(a[1]), round(b[0]), round(b[1])]
def lin(im):
    v = np.asarray(im.convert('RGB')).astype(np.float64) / 255; v = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    return 0.2126 * v[..., 0] + 0.7152 * v[..., 1] + 0.0722 * v[..., 2]
LAGS_PX = (10, 20, 40, 80, 160)   # of 2720: 2.9, 5.8, 11.5, 23 and 46 cm on the trunk (346.58 px a metre there)
def likeness(full, s, k):
    """How like itself the bark's relief is a step lower: the band (the light blurred over 3 px, over the same blurred over 20 px, less 1; its mean taken off)
    in the region, against the same band `lag` px lower; the correlation of the two. 1: a ridge runs on unbroken down the trunk; 0: what lies lower has nothing to do with it."""
    band = ndi.gaussian_filter(full, 3 * k) / np.maximum(ndi.gaussian_filter(full, 20 * k), 1e-4) - 1; v = band[s]; out = {}
    for lag in LAGS_PX:
        n = max(1, round(lag * k)); x, y = v[n:], v[:-n]; x = x - x.mean(); y = y - y.mean(); out['%d px' % lag] = round(float((x * y).sum() / math.sqrt((x * x).sum() * (y * y).sum())), 3)
    return out
def measure(path, size=None):
    im = Image.open(path)
    if size and im.size != size: im = im.convert('RGB').resize(size, Image.LANCZOS)   # the picture made as small as a smaller still, for a like reading
    k = im.size[0] / W; assert abs(im.size[1] / H - k) < 1e-3, im.size
    global box; box0 = box; box = [round(v * k) for v in box0]
    try: return measure_at(im, path, k)
    finally: box = box0
def measure_at(im, path, k):
    full = lin(im); g6 = ndi.gaussian_filter(full, 6 * k); g40 = ndi.gaussian_filter(full, 40 * k)
    s = np.s_[box[1]:box[3], box[0]:box[2]]; v = full[s]; rgb = np.asarray(im.convert('RGB'))[s].reshape(-1, 3).mean(0)
    fine = np.sqrt((((full - g6) / np.maximum(g6, 1e-4))[s] ** 2).mean()); broad = np.sqrt((((g6 - g40) / np.maximum(g40, 1e-4))[s] ** 2).mean())
    p10, p50, p90 = np.percentile(v, [10, 50, 90])
    return {'file': path.replace(R, 'out/work/'), 'meanLight': round(float(v.mean()), 4), 'meanColourBytes': [round(float(c), 1) for c in rgb], 'reliefFine': round(float(fine), 4), 'reliefBroad': round(float(broad), 4), 'p10OverP50': round(float(p10 / p50), 3), 'p90OverP50': round(float(p90 / p50), 3), 'likenessLower': likeness(full, s, k), 'sizePx': list(im.size)}
pic = R + 'wt-far2/references/approved/Swamp Temple Expedition - SR3 12 Heart Fix - 2720x1530.png'
out = {'region': {'boxPx': {'left': box[0], 'top': box[1], 'right': box[2], 'bottom': box[3]}, 'heightsM': [Y0, Y1], 'halfWidthM': HALF}, 'still': measure(sys.argv[1]), 'picture': measure(pic, Image.open(sys.argv[1]).size)}
if len(sys.argv) > 2: json.dump(out, open(sys.argv[2], 'w'), indent=1)
print(json.dumps(out, indent=1))
