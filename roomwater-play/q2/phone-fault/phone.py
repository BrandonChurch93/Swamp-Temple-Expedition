# phone.py: by code, at phone size (390 across), what a box of a picture holds: luma mean and spread, the mean
# step of luma down the picture against the mean step across it (rows of bands give a large share), and the
# share of pale places (luma over a bound) and their mean colour. Opens nothing, draws nothing.
import sys
from PIL import Image
import numpy as np
p, x0, y0, x1, y1 = sys.argv[1], *map(float, sys.argv[2:6])
im = Image.open(p).convert('RGB'); im = im.resize((390, round(390 * im.height / im.width)), Image.LANCZOS)
a = np.asarray(im).astype(float); h, w = a.shape[:2]
b = a[round(y0 * h):round(y1 * h), round(x0 * w):round(x1 * w)]
l = 0.2126 * b[..., 0] + 0.7152 * b[..., 1] + 0.0722 * b[..., 2]
down = np.abs(np.diff(l, axis=0)).mean(); across = np.abs(np.diff(l, axis=1)).mean()
sat = (b.max(axis=2) - b.min(axis=2)) / np.maximum(b.max(axis=2), 1)
out = [f"size {b.shape[1]}x{b.shape[0]}", f"luma {l.mean():.1f} spread {l.std():.1f}", f"step down {down:.2f} across {across:.2f} ratio {down / across:.2f}", f"rgb {b.reshape(-1, 3).mean(axis=0).round().astype(int).tolist()}", f"sat {sat.mean():.2f}"]
for bound in (140, 170): out.append(f"pale>{bound} {100 * (l > bound).mean():.1f}%")
print('; '.join(out))
