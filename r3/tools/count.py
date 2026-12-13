#!/usr/bin/env python3
# usage: count.py <basedir> <newdir> <tier> view...   -> pixels differing (any channel) of each view
import sys
import numpy as np
from PIL import Image
base, new, tier = sys.argv[1:4]
for v in sys.argv[4:]:
    try:
        a = np.asarray(Image.open(f'{base}/{v}.{tier}.png').convert('RGBA')); b = np.asarray(Image.open(f'{new}/{v}.{tier}.png').convert('RGBA'))
    except FileNotFoundError as e:
        print(v, 'MISSING'); continue
    if a.shape != b.shape: print(v, 'sizes differ', a.shape, b.shape); continue
    d = (a != b).any(axis=2); n = int(d.sum())
    ys, xs = np.nonzero(d)
    print(f'{v}: {n} of {d.size} differ', (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())) if n else '')
