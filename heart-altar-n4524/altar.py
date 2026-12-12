# Scratch (note n4524): the altar's front in heart.test, by code. Numbers only: masks are held in memory, never laid on a picture.
# use: altar.py <still.png> <still.json> <folder of the heart's stone files> [altar file to cast in the place of the folder's]
import sys, glob, json, numpy as np
from PIL import Image, ImageDraw
exec(open('out/work/escape-edge/cast.py').read().split("BOX = {")[0].replace("J = json.load(open(sys.argv[1]))", "J = json.load(open(sys.argv[2]))"))
print('camera p %s lookAt %s vfov %.2f' % (np.round(P, 3).tolist(), np.round(T, 3).tolist(), vf))
still = np.asarray(Image.open(sys.argv[1]).convert('RGB'), float); luma = still @ np.array([0.2126, 0.7152, 0.0722])
LAY = json.load(open('world/layout.json')); A8 = [x for x in LAY['areas'] if str(x['id']) == '8'][0]
def find(o):
    if isinstance(o, dict):
        if o.get('name') == 'Altar under the tree' and 'centre' in o: return o
        for v in o.values():
            r_ = find(v)
            if r_: return r_
    elif isinstance(o, list):
        for v in o:
            r_ = find(v)
            if r_: return r_
box = find(A8); c0 = np.array(box['centre'], float); s0 = np.array(box['size'], float); lo, hi = c0 - s0 / 2, c0 + s0 / 2
zf = hi[2] if abs(hi[2] - P[2]) < abs(lo[2] - P[2]) else lo[2]
corners = np.array([[lo[0], lo[1], zf], [hi[0], lo[1], zf], [hi[0], hi[1], zf], [lo[0], hi[1], zf]]); cc = cast(corners)
im = Image.new('L', (W, H), 0); ImageDraw.Draw(im).polygon([tuple(v[:2]) for v in cc], fill=255); F = np.asarray(im) > 0
ys, xs = np.nonzero(F)
print('the layout\'s box of the altar: x %.3f..%.3f, y %.3f..%.3f, z %.3f..%.3f; its front (z %.3f), %.2f m before the eye, casts to %d px: cols %d..%d, rows %d..%d' % (lo[0], hi[0], lo[1], hi[1], lo[2], hi[2], zf, np.linalg.norm(corners.mean(0) - P), F.sum(), xs.min(), xs.max(), ys.min(), ys.max()))
masks = {}
for fn in sorted(glob.glob(sys.argv[3] + '/*.glb')):
    short = fn.split('/')[-1][:-4]
    if short == 'altar-under-the-tree' and len(sys.argv) > 4: fn = sys.argv[4]
    m = np.zeros((H, W), bool); near = 1e9
    try: got = load(fn)
    except AssertionError as e: print('not read (%s): %s' % (e, short)); continue
    for name, pos, tri, mat in got:
        m |= mask(pos, tri); near = min(near, float(cast(pos)[:, 2].min()))
    if (m & F).sum(): masks[short] = (m, near)
alt = masks['altar-under-the-tree'][0]
print('the altar\'s file covers %.1f percent of that front (%d px); the front\'s rows the file leaves bare, from the top: %s' % (100 * (alt & F).sum() / F.sum(), (alt & F).sum(), [int(100 * (~alt & F)[r0].sum() / max(1, F[r0].sum())) for r0 in range(ys.min(), ys.max() + 1, max(1, (ys.max() - ys.min()) // 8))]))
print('other files of the stone folder cast into the front (share of the front; nearest point of the file to the eye in m; nothing reckoned for what hides what):')
for k, (m, near) in sorted(masks.items(), key=lambda kv: -(kv[1][0] & F).sum()):
    if k != 'altar-under-the-tree': print('  %-62s %5.1f %%   %.2f m' % (k, 100 * (m & F).sum() / F.sum(), near))
def say(what, sel):
    if sel.sum(): print('  %s: %d px; mean colour %s; luma mean %.0f; under 20: %.1f %%, under 40: %.1f %%, over 100: %.1f %%' % (what, sel.sum(), np.round(still[sel].mean(0)).astype(int).tolist(), luma[sel].mean(), 100 * (luma[sel] < 20).mean(), 100 * (luma[sel] < 40).mean(), 100 * (luma[sel] > 100).mean()))
print('the still in the front:'); say('the whole front', F)
n = 4; rr = np.linspace(ys.min(), ys.max() + 1, n + 1).astype(int)
for a, b in zip(rr[:-1], rr[1:]):
    band = F & (np.arange(H)[:, None] >= a) & (np.arange(H)[:, None] < b); say('rows %d..%d' % (a, b - 1), band)
top = np.array([[lo[0], hi[1], lo[2]], [hi[0], hi[1], lo[2]], [hi[0], hi[1], hi[2]], [lo[0], hi[1], hi[2]]]); ct = cast(top)
im = Image.new('L', (W, H), 0); ImageDraw.Draw(im).polygon([tuple(v[:2]) for v in ct], fill=255); Tm = np.asarray(im) > 0
ty, tx = np.nonzero(Tm); print('the box\'s top casts to %d px, rows %d..%d' % (Tm.sum(), ty.min(), ty.max())); say('the top', Tm & ~F)
under = np.zeros((H, W), bool); under[ys.max() + 1:ys.max() + 13, xs.min():xs.max() + 1] = True; say('the 12 rows under the front', under)
