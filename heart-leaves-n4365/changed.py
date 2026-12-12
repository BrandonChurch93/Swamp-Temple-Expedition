# The leaf pixels by what the row changed: pixels of the lower rows where the take differs from main, their mean
# in each still, and the mean of the rest of those rows (stone and plants). Nothing is drawn on any picture.
# use: python3 changed.py <main.png> <take.png>
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); b = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float)
lin = lambda v: (np.asarray(v, float) / 255) ** 2.2
ra, rb = a[430:720], b[430:720]; m = np.abs(rb - ra).max(-1) > 6
print('rows 430..719 of 720: changed pixels %d (%.1f%%); above them changed %d' % (m.sum(), 100 * m.mean(), (np.abs(b[:430] - a[:430]).max(-1) > 6).sum()))
for tag, p in (('main', ra), ('take', rb)):
    c, r = p[m].mean(0), p[~m].mean(0)
    print('  %s: changed (leaf) mean %5.1f %5.1f %5.1f; the rest %5.1f %5.1f %5.1f; leaf over rest in linear light %.2f %.2f %.2f' % (tag, *c, *r, *(lin(c) / lin(r))))
