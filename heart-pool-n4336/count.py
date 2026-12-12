# Scratch for note n4336: how much of the heart's puddle stands in the frame of heart.test at 1280 by 720.
# Two stills of one head, drawn the same way (preview tier): as main has it, and with the puddle's sheet hidden by a scratch
# line that is never committed (scratch-hide-puddle.diff). A pixel that differs is a pixel the sheet changes. Nothing is
# drawn on any picture; nothing is written but this text. The sheet's place in the frame is the layout's box cast through
# the layout's camera, held as a mask in memory (a picture of its own, never laid on a still).
# use: python3 count.py <as-main.png> <sheet-hidden.png>
import sys, json, math
import numpy as np
from PIL import Image
from scipy import ndimage
from PIL import ImageDraw
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float64); b = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(np.float64)
H, W = a.shape[:2]; d = np.abs(a - b).max(axis=2); luma = lambda c: c[..., 0] * 0.2126 + c[..., 1] * 0.7152 + c[..., 2] * 0.0722
print('frame %d by %d, %d pixels' % (W, H, W * H))
for name, m in (('at all', d > 0), ('by more than 2 of 255 in a channel', d > 2), ('by more than 8', d > 8), ('by more than 16', d > 16)):
    ys, xs = np.nonzero(m)
    print('pixels the sheet changes %s: %d (%.2f percent of the frame)%s' % (name, m.sum(), 100 * m.sum() / m.size, '' if not len(ys) else '; inside x %d..%d, y %d..%d' % (xs.min(), xs.max(), ys.min(), ys.max())))
# Where the layout puts the puddle against where the camera of heart.test (the layout's camera of S12, area 8) looks.
L = json.load(open('world/layout.json')); ar = [x for x in L['areas'] if str(x['id']) == '8'][0]
cam = [c for c in ar['cameras'] if c['scene'].startswith('12 ')][0]; s = [x for x in ar['solids'] if x['name'] == 'Puddle in front of the altar'][0]
p = np.array(cam['p'], float); la = np.array(cam['look_at'], float); t = math.tan(math.radians(cam['vfov_deg']) / 2)
f = la - p; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
def px(q):
    v = np.array(q, float) - p; z = v @ f; return (W / 2 + (v @ r) / z / t * (H / 2), H / 2 - (v @ u) / z / t * (H / 2))
c = s['centre']; z = s['size']; top = c[1] + z[1] / 2
print('the layout\'s camera of S12: at %s, looks at %s, %s degrees high; it stands %.3f m over the sheet\'s top (y %.2f)' % (cam['p'], cam['look_at'], cam['vfov_deg'], p[1] - top, top))
print('the layout\'s puddle: x %.2f..%.2f, z %.2f..%.2f (%s); the camera stands at z %.2f, so the puddle lies %.2f to %.2f m before it' % (c[0] - z[0] / 2, c[0] + z[0] / 2, c[2] - z[2] / 2, c[2] + z[2] / 2, s.get('basis'), p[2], p[2] - (c[2] + z[2] / 2), p[2] - (c[2] - z[2] / 2)))
QUAD = []
for tag, q in (('far left', (c[0] - z[0] / 2, top, c[2] - z[2] / 2)), ('far right', (c[0] + z[0] / 2, top, c[2] - z[2] / 2)), ('near left', (c[0] - z[0] / 2, top, c[2] + z[2] / 2)), ('near right', (c[0] + z[0] / 2, top, c[2] + z[2] / 2))):
    x, y = px(q); QUAD.append((x, y)); print('  its %s corner falls at x %.1f, y %.1f%s' % (tag, x, y, '' if 0 <= y < H else ' (under the frame)'))
down = math.degrees(math.atan2(-f[1], math.hypot(f[0], f[2]))) + cam['vfov_deg'] / 2
print('the lowest row of the frame looks down %.2f degrees and meets the sheet\'s height %.3f m before the camera, at z %.3f' % (down, (p[1] - top) / math.tan(math.radians(down)), p[2] - (p[1] - top) / math.tan(math.radians(down))))

print('  (the sheet is the highest water of the room, so with it hidden the look takes the room\'s other sheet for the room\'s water and the whole frame shifts a little: the count of the sheet itself is taken inside its own cast place, below)')
mask_im = Image.new('L', (W, H), 0); ImageDraw.Draw(mask_im).polygon([QUAD[0], QUAD[1], QUAD[3], QUAD[2]], fill=255); m = np.asarray(mask_im) > 0
ys, xs = np.nonzero(m)
print('the sheet\'s place in the frame, by the layout\'s box cast through the layout\'s camera: %d pixels (%.2f percent of the frame), inside x %d..%d, y %d..%d; the lowest row is y %d' % (m.sum(), 100 * m.sum() / m.size, xs.min(), xs.max(), ys.min(), ys.max(), H - 1))
print('  rows it lies in: %d of %d (the lowest %.1f percent of the frame\'s height); its middle x %.0f, the frame\'s middle x %d' % (ys.max() - ys.min() + 1, H, 100 * (H - ys.min()) / H, xs.mean(), W // 2))
for name, lim in (('at all', 0), ('by more than 2 of 255 in a channel', 2), ('by more than 8', 8), ('by more than 16', 16)):
    print('  of them the sheet changes %s: %d (%.1f percent of its place)' % (name, int((d[m] > lim).sum()), 100 * (d[m] > lim).sum() / m.sum()))
def says(tag, px):
    c = px.mean(0); print('  %-62s mean colour %.1f %.1f %.1f; mean light %.2f; spread of light %.2f' % (tag, c[0], c[1], c[2], luma(px).mean(), luma(px).std()))
print('mean colour, of 255:')
says('the sheet\'s place, as main draws it', a[m]); says('the same pixels with the sheet hidden (the ground under it)', b[m])
ring = ndimage.binary_dilation(m, iterations=24) & ~m
says('the ground round it (24 px round its place, %d px), as main draws it' % ring.sum(), a[ring])
print('  the sheet against the ground under it: mean change of a pixel %.2f of 255; mean light %+.2f' % (np.abs(a[m] - b[m]).mean(), luma(a[m]).mean() - luma(b[m]).mean()))
print('  the sheet against the ground round it: mean light %+.2f' % (luma(a[m]).mean() - luma(a[ring]).mean()))
if len(sys.argv) > 3:
    s12 = np.asarray(Image.open(sys.argv[3]).convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.float64)
    says('S12 on the same pixels (made to this size)', s12[m]); says('S12 round them (the same ring)', s12[ring])
    print('  S12, the same pixels against the ring: mean light %+.2f' % (luma(s12[m]).mean() - luma(s12[ring]).mean()))
