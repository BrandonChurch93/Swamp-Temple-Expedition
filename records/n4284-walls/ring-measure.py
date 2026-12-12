# The wall's carved rings, measured the same way in a take's still and in S12.
# usage: ring-measure.py <ABS out json> name=<ABS png>:l,t,r,b ...
# For each picture and box: the centre in the box about which the light, read by distance from it
# (the median round the turn, so a vine across it does not count), swings the most; then
#   swing01     : the half height of that swing at the rings' own spacing, over the mean light (how dark the rings are drawn)
#   turnShare01 : the share of sixteen parts of the turn in which the same rings can be read
#                 (their own swing follows the whole turn's by 0.5 or more) -- "half lost" is a low share
#   pitchPx     : the rings' spacing in the picture
# Reads only; writes one json. No mark is put on any picture.
import sys, json, numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
R0, R1, DR, NA, WIN = 12, 190, 2, 96, 21
def lum(p):
    im = Image.open(p).convert('RGB')
    if im.width != 2720: im = im.resize((2720, round(im.height * 2720 / im.width)), Image.LANCZOS)   # a smaller trial draw is read at S12's size, so that one box and one spacing serve both
    a = np.asarray(im, dtype=np.float32) / 255.0
    a = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
rs = np.arange(R0, R1, DR, dtype=np.float32); th = np.linspace(0, 2 * np.pi, NA, endpoint=False, dtype=np.float32)
ox = np.outer(rs, np.cos(th)); oy = np.outer(rs, np.sin(th))
def polar(L, cx, cy):
    x = np.clip(np.rint(cx + ox).astype(int), 0, L.shape[1] - 1); y = np.clip(np.rint(cy + oy).astype(int), 0, L.shape[0] - 1)
    return L[y, x]
def detrend(v):
    k = np.ones(WIN) / WIN; pad = np.pad(v, WIN // 2, mode='edge'); return v - np.convolve(pad, k, mode='valid')
PITCHES = np.arange(18.0, 50.5, 1.0, dtype=np.float32); BASIS = np.exp(-2j * np.pi * rs[None, :] / PITCHES[:, None])
def score(P):
    # the swing counted is only the part that repeats at one spacing (18 to 50 px): an edge or a slope is not a ring
    m = np.median(P, axis=1); d = detrend(m); a = 2 * np.abs(BASIS @ d) / len(d); k = int(np.argmax(a))
    return float(a[k] / max(1e-6, m.mean())), m, d, float(PITCHES[k]), float(a[k] ** 2 / 2 / max(1e-12, np.mean(d ** 2)))
out = {}
for arg in sys.argv[2:]:
    name, rest = arg.split('=', 1); path, box = rest.rsplit(':', 1); l, t, r, b = map(int, box.split(','))
    L = lum(path); best = (-1, 0, 0)
    for step in (12, 3):
        xs = range(l, r, step) if step == 12 else range(best[1] - 12, best[1] + 13, step)
        ys = range(t, b, step) if step == 12 else range(best[2] - 12, best[2] + 13, step)
        for cy in ys:
            for cx in xs:
                s = score(polar(L, cx, cy))[0]
                if s > best[0]: best = (s, cx, cy)
    s, cx, cy = best; P = polar(L, cx, cy); _, m, d, pitch, pure = score(P)
    parts = np.array_split(np.arange(NA), 16); ok = 0; cors = []
    for ix in parts:
        dp = detrend(np.median(P[:, ix], axis=1)); c = float(np.corrcoef(dp, d)[0, 1]) if dp.std() > 1e-9 else 0.0
        cors.append(round(c, 3)); ok += c >= 0.5
    out[name] = {'png': path, 'box': [l, t, r, b], 'centrePx': [cx, cy], 'swing01': round(s, 4), 'turnShare01': round(ok / 16, 4), 'pitchPx': round(pitch, 1), 'ringShareOfSwing01': round(pure, 3), 'meanLight': round(float(m.mean()), 4), 'followByPart': cors}
    print(name, {k2: v for k2, v in out[name].items() if k2 not in ('png', 'followByPart')}, flush=True)
json.dump(out, open(sys.argv[1], 'w'), indent=1)
