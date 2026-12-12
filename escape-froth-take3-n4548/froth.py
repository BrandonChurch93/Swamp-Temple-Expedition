# Scratch (note n4506, point 3): the froth at the falls' feet read by code. Numbers only: nothing is laid on a picture.
# use: froth.py <still.png> <still.json> <made file .glb> <S13 at 1280x720 .png> [the file before the mend]
import sys, json, numpy as np
from PIL import Image
exec(open('out/work/escape-edge/cast.py').read().split("BOX = {")[0].replace("J = json.load(open(sys.argv[1]))", "J = json.load(open(sys.argv[2]))"))
name, pos, tri, mat = load(sys.argv[3])[0]
WATER, TOP, PALE = 0.1972, 0.7, 150
still = np.asarray(Image.open(sys.argv[1]).convert('RGB'), float); ref = np.asarray(Image.open(sys.argv[4]).convert('RGB'), float)
luma = lambda a: a @ np.array([0.2126, 0.7152, 0.0722])
first = load(sys.argv[5])[0][1] if len(sys.argv) > 5 else pos   # the file whose heights choose the foot's triangles (the same points, in the same order)
c = first[tri]; low = (c[:, :, 1].max(1) < TOP) & (c[:, :, 1].max(1) > WATER)
m = mask(pos, tri[low]); N = W * H
print('the file\'s foot: %d triangles (of the first file: wholly under %.1f m with a corner over the water at %.3f m); its cast place %d px, %.2f percent of the frame (nothing nearer reckoned)' % (low.sum(), TOP, WATER, m.sum(), 100 * m.sum() / N))
def say(what, a, sel):
    if sel.sum() == 0: print('  %s: no pixel' % what); return
    l = luma(a)[sel]; print('  %s: %d px, %.2f percent of the frame; mean colour %s; luma mean %.0f; pale (luma over %d) %.1f percent of them' % (what, sel.sum(), 100 * sel.sum() / N, np.round(a[sel].mean(0)).astype(int).tolist(), l.mean(), PALE, 100 * (l > PALE).mean()))
cols = np.arange(W)[None, :] * np.ones((H, 1)); rows = np.arange(H)[:, None] * np.ones((1, W))
for label, a in (('the still', still), ('S13', ref)):
    print(label)
    say('in the foot\'s cast place, left', a, m & (cols < 640)); say('in the foot\'s cast place, right', a, m & (cols >= 640))
    pale = (luma(a) > PALE) & (rows >= 480)
    say('pale in rows 480..719, whole width', a, pale); say('pale, columns 0..479', a, pale & (cols < 480)); say('pale, columns 480..799', a, pale & (cols >= 480) & (cols < 800)); say('pale, columns 800..1279', a, pale & (cols >= 800))
    if pale.sum():
        ys, xs = np.nonzero(pale); print('  pale lies in rows %d..%d; half of it between rows %d and %d' % (ys.min(), ys.max(), np.percentile(ys, 25), np.percentile(ys, 75)))
