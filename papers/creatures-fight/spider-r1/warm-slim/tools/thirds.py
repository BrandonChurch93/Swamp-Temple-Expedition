# thirds.py <picture>...: the mean colour of each picture, whole and by thirds (rows top to bottom, columns left to right), read by code.
# Nothing is drawn. Each picture is first made 1360 wide by a plain downscale so that the pictures compare.
import sys
from PIL import Image
import numpy as np
for p in sys.argv[1:]:
    im = Image.open(p).convert('RGB'); w, h = im.size
    im = im.resize((1360, round(h * 1360 / w)), Image.LANCZOS); a = np.asarray(im).astype(float)
    H, Wd = a.shape[:2]; m = a.reshape(-1, 3).mean(0)
    print(f'{p.split("/")[-1]}: whole [{m[0]:.1f},{m[1]:.1f},{m[2]:.1f}] red/blue {m[0]/m[2]:.2f} light {m.mean():.1f}')
    for r in range(3):
        row = []
        for c in range(3):
            q = a[r*H//3:(r+1)*H//3, c*Wd//3:(c+1)*Wd//3].reshape(-1, 3).mean(0)
            row.append(f'[{q[0]:.0f} {q[1]:.0f} {q[2]:.0f} | {q[0]/max(q[2],1):.2f}]')
        print('   ' + ' '.join(row))
