# Scratch for note n4352, point f: the escape's test view before the further falls, after them, and S13.
# No line, no mark and no text is put on any picture: each is made smaller whole and laid beside another with a plain gap.
# use: python3 pair.py <before.png> <after.png> <S13.png> <out-folder> <tag>
import sys, os
import numpy as np
from PIL import Image
before, after, s13, out, tag = sys.argv[1:6]
ims = {'before': Image.open(before).convert('RGB'), 'after': Image.open(after).convert('RGB'), 'S13': Image.open(s13).convert('RGB')}
assert ims['before'].size == ims['after'].size and ims['S13'].size == (2720, 1530), {k: i.size for k, i in ims.items()}
DW, DH = ims['after'].size
ims['S13'] = ims['S13'].resize((DW, DH), Image.LANCZOS)
W, H, GAP = 640, 360, 12
small = {k: i.resize((W, H), Image.LANCZOS) for k, i in ims.items()}
def beside(a, b, name):
    wide = Image.new('RGB', (2 * W + GAP, H), (0, 0, 0)); wide.paste(small[a], (0, 0)); wide.paste(small[b], (W + GAP, 0))
    p = os.path.join(out, name); wide.save(p, quality=92)
    back = Image.open(p); print('%s  %d x %d px, %d bytes  (left: %s; right: %s)' % (p, back.size[0], back.size[1], os.path.getsize(p), a, b))
beside('before', 'after', 'escape-test.before-beside-after.%s.jpg' % tag)
beside('after', 'S13', 'escape-test.after-beside-S13.%s.jpg' % tag)
full = {k: np.asarray(i).astype(np.int32) for k, i in ims.items()}
d = np.abs(full['after'] - full['before']).max(axis=2); ys, xs = np.nonzero(d > 8)
print('after against before, at the size drawn (%d by %d): %d of %d pixels differ by more than 8 of 255 in a channel (%.2f%%)' % (DW, DH, len(ys), d.size, 100 * len(ys) / d.size))
if len(ys):
    print('  all inside x %d..%d, y %d..%d' % (xs.min(), xs.max(), ys.min(), ys.max()))
    m = d > 8
    for k in ('before', 'after', 'S13'):
        c = full[k][m].astype(np.float64).mean(0); print('  %-6s mean colour over those pixels %.1f %.1f %.1f' % (k, c[0], c[1], c[2]))
