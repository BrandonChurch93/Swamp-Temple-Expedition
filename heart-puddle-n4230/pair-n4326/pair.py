# Scratch for note n4326: the heart's pool, the build without the rim, the build with it, and S12.
# No line, no mark and no text is put on any picture: each is made smaller whole and laid beside another with a plain gap.
# The two stills of the build are of one size (1280 by 720 at the preview tier, by the deputy's note n4330); S12 (2720 by
# 1530) is made to that size and then to phone size by the same call. Places are named in S12's own pixels.
# use: python3 pair.py <without.png> <with.png> <S12.png> <out-folder>
import sys, os
import numpy as np
from PIL import Image
without, with_, s12, out = sys.argv[1:5]
ims = {'without': Image.open(without).convert('RGB'), 'with': Image.open(with_).convert('RGB'), 'S12': Image.open(s12).convert('RGB')}
assert ims['without'].size == ims['with'].size and ims['S12'].size == (2720, 1530), {k: i.size for k, i in ims.items()}
DW, DH = ims['with'].size; UP = 2720 / DW
ims['S12'] = ims['S12'].resize((DW, DH), Image.LANCZOS)
W, H, GAP = 640, 360, 12
small = {k: i.resize((W, H), Image.LANCZOS) for k, i in ims.items()}
def beside(a, b, name):
    wide = Image.new('RGB', (2 * W + GAP, H), (0, 0, 0)); wide.paste(small[a], (0, 0)); wide.paste(small[b], (W + GAP, 0))
    p = os.path.join(out, name); wide.save(p, quality=92)
    back = Image.open(p); print('%s  %d x %d px, %d bytes  (left: %s; right: %s)' % (p, back.size[0], back.size[1], os.path.getsize(p), a, b))
beside('without', 'with', 'heart-test.without-beside-with.640.jpg')
beside('without', 'S12', 'heart-test.without-beside-S12.640.jpg')
beside('with', 'S12', 'heart-test.with-beside-S12.640.jpg')
full = {k: np.asarray(i).astype(np.int32) for k, i in ims.items()}; ph = {k: np.asarray(i).astype(np.float64) for k, i in small.items()}
d = np.abs(full['with'] - full['without']).max(axis=2); ys, xs = np.nonzero(d)
print('with against without, at the size drawn: %d of %d pixels differ at all; %d by more than 8 of 255 in a channel' % (len(ys), d.size, int((d > 8).sum())))
if len(ys): print('  all inside x %d..%d, y %d..%d of the size drawn (%d by %d)' % (xs.min(), xs.max(), ys.min(), ys.max(), DW, DH))
luma = lambda a: a[..., 0] * 0.2126 + a[..., 1] * 0.7152 + a[..., 2] * 0.0722
def measure(tag, x0, y0, x1, y1, arrs, scale):
    box = tuple(int(round(v * scale)) for v in (x0, y0, x1, y1)); cut = {k: a[box[1]:box[3], box[0]:box[2]] for k, a in arrs.items()}
    print('%s (x %d..%d, y %d..%d in S12\'s own pixels):' % (tag, x0, x1, y0, y1))
    for k in ('without', 'with', 'S12'):
        c = cut[k].astype(np.float64); m = c.reshape(-1, 3).mean(0)
        line = '  %-8s mean colour %.1f %.1f %.1f; mean light %.2f; spread of light %.2f' % (k, m[0], m[1], m[2], luma(c).mean(), luma(c).std())
        if k != 'S12':
            s = cut['S12'].astype(np.float64); line += '; from S12: mean difference per channel %.3f, of the mean colour %.2f, of the mean light %+.2f' % (np.abs(c - s).mean(), np.abs(m - s.reshape(-1, 3).mean(0)).mean(), luma(c).mean() - luma(s).mean())
        print(line)
measure('the pool at phone size', 560, 1230, 2240, 1530, ph, W / 2720)
measure('the pool at the size drawn', 560, 1230, 2240, 1530, full, 1 / UP)
if len(ys): measure('the part that changed, at the size drawn', int(xs.min() * UP), int(ys.min() * UP), int((xs.max() + 1) * UP), int((ys.max() + 1) * UP), full, 1 / UP)
measure('the whole picture at phone size', 0, 0, 2720, 1530, ph, W / 2720)
# Whether anything reads lower: the picture in 16 by 9 parts at phone size; a part where the build with the rim stands further from S12.
gx, gy = 16, 9; lower = []; nearer = []; same = 0
for j in range(gy):
    for i in range(gx):
        sl = (slice(j * H // gy, (j + 1) * H // gy), slice(i * W // gx, (i + 1) * W // gx))
        a = np.abs(ph['without'][sl] - ph['S12'][sl]).mean(); b = np.abs(ph['with'][sl] - ph['S12'][sl]).mean()
        if abs(a - b) < 1e-9: same += 1
        elif b > a: lower.append((j, i, a, b))
        else: nearer.append((j, i, a, b))
print('in %d parts (16 across, 9 down, counted in memory, nothing drawn): %d the same, %d nearer S12 with the rim, %d further' % (gx * gy, same, len(nearer), len(lower)))
for tag, rows in (('nearer', nearer), ('further', lower)):
    for j, i, a, b in rows: print('  %s: part row %d of 9, column %d of 16: without %.3f, with %.3f (change %+.3f)' % (tag, j + 1, i + 1, a, b, b - a))
