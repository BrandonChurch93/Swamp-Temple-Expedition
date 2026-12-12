# Note n4365 point 1 (the lead's ask 59): the colour of fallen leaves in S12 out of the sun, against the stone
# beside them, by code. Nothing is drawn on any picture and none is written.
# use: python3 s12-leaves.py <S12.png> [<still.png> ...]
import sys, numpy as np
from PIL import Image
from scipy.ndimage import uniform_filter
W, H = 1280, 720
lum = lambda p: 0.2126 * p[..., 0] + 0.7152 * p[..., 1] + 0.0722 * p[..., 2]
lin = lambda v: (np.asarray(v, float) / 255) ** 2.2
def read(path):
    p = np.asarray(Image.open(path).convert('RGB').resize((W, H), Image.LANCZOS)).astype(float)
    rows = p[600:720]; L = lum(rows)
    warm = (rows[..., 0] > 1.25 * rows[..., 1]) & (L > 20)
    near = uniform_filter(L, 41)                      # the light round a pixel, 41 px across
    shade = near < np.median(near)                   # the darker half of those rows: out of the sun
    out = {}
    for tag, m in (('all', np.ones_like(shade)), ('out of the sun', shade), ('in the lighter half', ~shade)):
        a = rows[warm & m]; b = rows[~warm & m]
        ca, cb = a.mean(0), b.mean(0)
        print('  %-20s warm (leaf) pixels %6d (%.1f%%), mean %5.1f %5.1f %5.1f; the rest %6d, mean %5.1f %5.1f %5.1f; leaf over rest, in linear light: %.2f %.2f %.2f' % (tag, len(a), 100 * len(a) / max(1, m.sum()), *ca, len(b), *cb, *(lin(ca) / lin(cb))))
        out[tag] = (ca, cb)
    return out
for path in sys.argv[1:]:
    print(path.split('/')[-1], '(made to 1280 by 720; rows 600..719; warm: red over 1.25 green and light over 20):'); read(path)
