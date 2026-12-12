# tools_builder, n4634/n4642 (4): each view drawn on main and on the mend: how many pixels differ. No picture is
# shown or changed; the two PNG files are read and their pixels counted.
import sys, json, glob, os
from PIL import Image
import numpy as np
Image.MAX_IMAGE_PIXELS = None
root = 'out/work/n4634-stills'
rows = []
for m in sorted(glob.glob(root + '/main/*.png')):
    name = os.path.basename(m); d = root + '/mend/' + name
    if not os.path.exists(d): rows.append((name, 'NOT DRAWN ON THE MEND YET')); continue
    a = np.asarray(Image.open(m).convert('RGBA')); b = np.asarray(Image.open(d).convert('RGBA'))
    ra = json.load(open(m[:-4] + '.json')); rb = json.load(open(d[:-4] + '.json'))
    if a.shape != b.shape: rows.append((name, 'SIZES DIFFER %r %r' % (a.shape, b.shape))); continue
    diff = (a != b).any(axis=2); n = int(diff.sum()); tot = diff.size
    most = int(np.abs(a.astype(int) - b.astype(int)).max())
    box = ''
    if n:
        ys, xs = np.where(diff); box = '; they lie from x %d to %d, y %d to %d' % (xs.min(), xs.max(), ys.min(), ys.max())
    same = ra.get('pixelSha256') == rb.get('pixelSha256')
    rows.append((name, '%dx%d: %d of %d pixels differ (%.3f%%), the largest step in a channel %d of 255%s; the records\' pixel sums %s' % (a.shape[1], a.shape[0], n, tot, 100.0 * n / tot, most, box, 'the same' if same else 'differ')))
for name, line in rows: print('%-40s %s' % (name, line))
print('%d view(s) compared' % len([r for r in rows if 'pixels differ' in r[1]]))
