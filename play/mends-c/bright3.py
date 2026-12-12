# By code: mean brightness (0..255, mean of R, G, B) of pictures of one view in named regions of the frame; every picture is fitted to 2720 by 1530 first. Nothing is drawn.
#   python3 bright3.py <name=path> ...
import sys, numpy as np
from PIL import Image
W, H = 2720, 1530
R = {'whole': (0, 0, W, H), 'top third': (0, 0, W, H // 3), 'right half': (W // 2, 0, W, H), "crossing-right's streak (x 2001..2720, y 1140..1523)": (2001, 1140, 2720, 1523), 'middle third': (0, H // 3, W, 2 * H // 3), 'bottom third': (0, 2 * H // 3, W, H), 'left half': (0, 0, W // 2, H), 'top third of the right half': (W // 2, 0, W, H // 3)}
pics = {}
for a in sys.argv[1:]:
    n, p = a.split('=', 1); im = Image.open(p).convert('RGB'); print('%s: %s, %dx%d%s' % (n, p.split('/')[-1], im.width, im.height, '' if im.size == (W, H) else ', fitted to %dx%d' % (W, H)))
    pics[n] = np.asarray(im if im.size == (W, H) else im.resize((W, H), Image.LANCZOS)).astype(float)
names = list(pics); first = names[0]
print('%-54s' % 'region' + ''.join('%22s' % n for n in names) + ''.join('%26s' % ('|%s - %s|' % (n, first)) for n in names[1:]))
for rn, (x0, y0, x1, y1) in R.items():
    m = {n: pics[n][y0:y1, x0:x1].mean() for n in names}; c = {n: pics[n][y0:y1, x0:x1].reshape(-1, 3).mean(axis=0) for n in names}
    print('%-54s' % rn + ''.join('%22s' % ('%.1f (%.0f,%.0f,%.0f)' % (m[n], *c[n])) for n in names) + ''.join('%26.1f' % abs(m[n] - m[first]) for n in names[1:]))
