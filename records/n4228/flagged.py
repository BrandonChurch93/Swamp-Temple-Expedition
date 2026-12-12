# Counts by code the flagged pixels of a `standins` still (no picture opened): python3 flagged.py <png> [<png> ...]
# A flagged pixel: a shade of MARK_STANDIN of src/core/standins.ts (the same reading as out/work/disc/measure-stills.py:
# colour = s * mark with the largest channel off by 3 of 255 at the most, 0.04 < s < 1.02). The size is read from the PNG header.
import json, re, hashlib, struct, sys
from PIL import Image
import numpy as np
T = '/home/user/workspace/ste/out/work/wt-far2'
src = open(T + '/src/core/standins.ts').read()
mark = [float(x) for x in re.search(r'const MARK_STANDIN: Vec3 = \[([^\]]+)\]', src).group(1).split(',')]
c = np.array(mark) * 255.0
out = {'markStandIn': mark, 'stills': []}
for f in sys.argv[1:]:
    raw = open(f, 'rb').read()
    w, h = struct.unpack('>II', raw[16:24])
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.float64)
    s = (a @ c) / (c @ c)
    res = np.abs(a - s[..., None] * c).max(axis=-1)
    m = (res <= 3.0) & (s > 0.04) & (s < 1.02)
    ys, xs = np.nonzero(m)
    row = {'file': f.replace(T + '/', ''), 'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest(), 'header': [w, h],
           'pixels': w * h, 'flagged': int(m.sum()), 'share': round(float(m.sum()) / (w * h), 6),
           'box': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None}
    # where the flagged pixels lie: thirds across, thirds down (counts)
    if len(xs):
        row['thirds'] = [[int(((xs * 3 // w) == i) & ((ys * 3 // h) == j)).sum() if False else int((((xs * 3 // w) == i) & ((ys * 3 // h) == j)).sum()) for i in range(3)] for j in range(3)]
    out['stills'].append(row)
print(json.dumps(out, indent=1))
