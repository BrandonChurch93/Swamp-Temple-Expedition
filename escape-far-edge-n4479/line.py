# The straight line and the white bar at the far edge, by numbers (note n4479, point 2). No build, no draw.
import sys, json, numpy as np
from PIL import Image
exec(open('out/work/escape-edge/cast.py').read().split("BOX = {")[0].replace("J = json.load(open(sys.argv[1]))", "J = json.load(open('out/work/escape-boil/main-fb5b11846.escape.test.preview.json'))"))
im = np.asarray(Image.open('out/work/escape-boil/main-fb5b11846.escape.test.preview.png').convert('RGB')).astype(float)
light = im.mean(-1); WATER = 0.1972
print('the sheet at %.3f m under an eye at %.3f m: the row of its place by its distance along z (x 0):' % (WATER, P[1]))
print('  ' + ', '.join('z %.0f (%.1f m): row %.1f' % (z, P[2] - z, cast(np.array([[0.0, WATER, z]]))[0, 1]) for z in (-15.6, -16.1, -17.1, -18.1, -19.1, -20.1, -22.1, -25.1, -35.1, -65.1)))
# the white bar: pixels lighter than 215 in rows 500..545
m = light[500:546] > 215; ys, xs = np.nonzero(m)
print('lighter than 215 in rows 500..545: %d px' % m.sum())
for x0, x1 in ((0, 430), (430, 850), (850, 1280)):
    s = (xs >= x0) & (xs < x1)
    if s.any(): print('  cols %d..%d: %d px, rows %d..%d, cols %d..%d' % (x0, x1 - 1, s.sum(), ys[s].min() + 500, ys[s].max() + 500, xs[s].min(), xs[s].max()))
# column by column in the centre: the row where the picture turns from the band to what is over it (largest step of light between rows 515 and 545)
for x in (100, 250, 400, 500, 560, 640, 700, 800, 950, 1100, 1250):
    col = light[505:550, x]; k = np.abs(np.diff(col)).argmax(); print('  col %4d: largest step of light between rows %d and %d (%.0f to %.0f); rows 524..540 mean colour %s' % (x, 505 + k, 506 + k, col[k], col[k + 1], np.round(im[524:541, x].mean(0)).astype(int)))
# the flat band: how even it is
for x0, x1 in ((40, 400), (440, 840)):
    b = im[532:540, x0:x1]; print('  band rows 532..539, cols %d..%d: mean %s, spread (standard deviation of light) %.1f' % (x0, x1 - 1, np.round(b.reshape(-1, 3).mean(0)).astype(int), b.mean(-1).std()))
L = json.load(open('world/layout.json')); A = [a for a in L['areas'] if str(a['id']) == '9'][0]
print('area 9 keys:', [k for k in A.keys()][:30])
for k in ('min', 'max', 'box', 'bounds', 'extent', 'size', 'origin'):
    if k in A: print(' ', k, json.dumps(A[k])[:200])
