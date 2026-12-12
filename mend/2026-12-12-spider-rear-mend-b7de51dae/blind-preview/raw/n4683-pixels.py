# tools_builder, n4683: the spider's two judged views at preview, 1280x720, main 8f77a8ff6 against the mend b7de51dae:
# how many pixels differ and where they lie. The counting is that of n4634-pixels.py; no picture is shown or changed.
import json
from PIL import Image
import numpy as np
root = 'out/work/n4683-stills'
for v in ('spider.test', 'spider.walker'):
    m = '%s/main/%s-preview-1280x720.png' % (root, v); d = '%s/mend/%s-preview-1280x720.png' % (root, v)
    a = np.asarray(Image.open(m).convert('RGBA')); b = np.asarray(Image.open(d).convert('RGBA'))
    ra = json.load(open(m[:-4] + '.json')); rb = json.load(open(d[:-4] + '.json'))
    assert a.shape == b.shape
    diff = (a != b).any(axis=2); n = int(diff.sum()); tot = diff.size
    most = int(np.abs(a.astype(int) - b.astype(int)).max()); box = ''
    if n:
        ys, xs = np.where(diff); box = '; they lie from x %d to %d, y %d to %d' % (xs.min(), xs.max(), ys.min(), ys.max())
    same = ra.get('pixelSha256') == rb.get('pixelSha256')
    print('%-16s %dx%d: %d of %d pixels differ (%.3f%%), the largest step in a channel %d of 255%s; the records\' pixel sums %s' % (v, a.shape[1], a.shape[0], n, tot, 100.0 * n / tot, most, box, 'the same' if same else 'differ'))
    for side, r in (('main', ra), ('mend', rb)):
        print('    %s record: commit %s dirty %s tier %s %sx%s state %s ofState %s seed %s' % (side, r['code']['commit'][:9], r['code'].get('commitDirty'), r.get('tier'), r.get('width'), r.get('height'), json.dumps(r.get('drawn', {}).get('state')), r.get('drawn', {}).get('ofState'), r.get('seed')))
