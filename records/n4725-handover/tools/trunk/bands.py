# The trunk above the hollow in a still of heart.test: mean light (as `npm run measure` gives it) and mean colour in bands, beside S12 at the same place. Nothing is drawn.
#   python3 bands.py name=<ABS png>...
import sys, numpy as np
from PIL import Image
W0, H0 = 2720, 1530
def load(p):
    im = Image.open(p).convert('RGB'); im = im if im.size == (W0, H0) else im.resize((W0, H0), Image.LANCZOS); a = np.asarray(im).astype('f8') / 255
    lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4); return lin @ np.array([0.2126, 0.7152, 0.0722]), a * 255
D = {}
for s in sys.argv[1:]:
    n, p = s.split('=', 1); D[n] = load(p)
for y0 in range(0, 520, 61):
    for x0 in (1116, 1238, 1360, 1482):
        row = [f'y {y0:4d} x {x0:4d}']
        for n, (L, C) in D.items():
            row.append(f'{n} {L[y0:y0+61, x0:x0+122].mean():.4f} {[round(float(v)) for v in C[y0:y0+61, x0:x0+122].reshape(-1, 3).mean(0)]}')
        print(' | '.join(row))
