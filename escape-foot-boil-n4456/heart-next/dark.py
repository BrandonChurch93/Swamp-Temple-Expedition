# The near-black pixels of the lowest third of a still and of S12 at 1280 x 720 (light = mean of the three numbers of a pixel). Draws nothing, writes no picture.
import sys
from PIL import Image
import numpy as np
from scipy import ndimage
for name, path in (('take e24b7cc22', sys.argv[1]), ('S12', sys.argv[2])):
    im = np.asarray(Image.open(path).convert('RGB').resize((1280, 720), Image.LANCZOS)).astype(float)
    low = im[480:720].mean(axis=2)
    print(f'{name}: rows 480..719, mean light {low.mean():.1f}')
    for under in (12, 20, 30):
        m = low < under
        lab, k = ndimage.label(m)
        sizes = ndimage.sum(m, lab, range(1, k + 1)) if k else np.array([])
        big = int((sizes >= 200).sum())
        print(f'  light under {under}: {int(m.sum())} px ({100 * m.mean():.1f} percent); joined patches of 200 px or more: {big}, holding {int(sizes[sizes >= 200].sum()) if k else 0} px; the largest {int(sizes.max()) if k else 0} px')
    # by band
    for a, b in ((480, 600), (600, 720)):
        band = im[a:b].mean(axis=2)
        print(f'  rows {a}..{b - 1}: light under 20: {100 * (band < 20).mean():.1f} percent; mean colour of those {im[a:b][band < 20].mean(axis=0).round(0).tolist() if (band < 20).any() else None}')
    # where across the width (columns 0..1279 in eighths), light under 20
    m = low < 20
    print('  across the width in eighths, percent under 20:', [round(100 * m[:, i * 160:(i + 1) * 160].mean(), 1) for i in range(8)])
