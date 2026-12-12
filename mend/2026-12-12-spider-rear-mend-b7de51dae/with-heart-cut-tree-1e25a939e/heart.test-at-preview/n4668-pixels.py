# tools_builder, n4668 point 2: heart.test at preview, 1280x720, main 8f77a8ff6 against the joined tree (the mend with
# the cut c82a2f2f2 merged, tree 1e25a939e): how many pixels differ. The counting is that of n4634-pixels.py.
import json
from PIL import Image
import numpy as np
m = 'out/work/n4668-stills/main-heart.test-preview-1280x720.png'; d = 'out/work/n4668-stills/joined-heart.test-preview-1280x720.png'
a = np.asarray(Image.open(m).convert('RGBA')); b = np.asarray(Image.open(d).convert('RGBA'))
ra = json.load(open(m[:-4] + '.json')); rb = json.load(open(d[:-4] + '.json'))
assert a.shape == b.shape, 'SIZES DIFFER %r %r' % (a.shape, b.shape)
diff = (a != b).any(axis=2); n = int(diff.sum()); tot = diff.size
most = int(np.abs(a.astype(int) - b.astype(int)).max()); box = ''
if n:
    ys, xs = np.where(diff); box = '; they lie from x %d to %d, y %d to %d' % (xs.min(), xs.max(), ys.min(), ys.max())
same = ra.get('pixelSha256') == rb.get('pixelSha256')
print('heart.test-preview-1280x720, main against the joined tree: %dx%d: %d of %d pixels differ (%.3f%%), the largest step in a channel %d of 255%s; the records\' pixel sums %s' % (a.shape[1], a.shape[0], n, tot, 100.0 * n / tot, most, box, 'the same' if same else 'differ'))
print('main record: commit %s dirty %s tier %s; joined record: commit %s dirty %s tier %s' % (ra['code']['commit'][:9], ra['code'].get('commitDirty'), ra.get('tier'), rb['code']['commit'][:9], rb['code'].get('commitDirty'), rb.get('tier')))
