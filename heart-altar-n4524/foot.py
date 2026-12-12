# Scratch (note n4524): the dark places at the altar's foot in heart.test and which made file casts there. Numbers only.
import sys, glob, json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
exec(open('out/work/escape-edge/cast.py').read().split("BOX = {")[0].replace("J = json.load(open(sys.argv[1]))", "J = json.load(open(sys.argv[2]))"))
still = np.asarray(Image.open(sys.argv[1]).convert('RGB'), float); luma = still @ np.array([0.2126, 0.7152, 0.0722])
R0, R1, C0, C1 = 540, 610, 498, 796
masks = {}
for fn in sorted(glob.glob(sys.argv[3] + '/*.glb')):
    try: got = load(fn)
    except AssertionError: continue
    m = np.zeros((H, W), bool)
    for name, pos, tri, mat in got: m |= mask(pos, tri)
    if m[R0:R1, C0:C1].sum(): masks[fn.split('/')[-1][:-4]] = m
dark = np.zeros((H, W), bool); dark[R0:R1, C0:C1] = luma[R0:R1, C0:C1] < 25
lab, n = ndimage.label(dark); print('dark (luma under 25) in rows %d..%d, cols %d..%d: %d px in %d joined patches; those of 40 px or more:' % (R0, R1 - 1, C0, C1 - 1, dark.sum(), n))
for k in range(1, n + 1):
    s = lab == k
    if s.sum() < 40: continue
    ys, xs = np.nonzero(s)
    print('  %4d px, cols %d..%d, rows %d..%d, mean colour %s; cast there: %s' % (s.sum(), xs.min(), xs.max(), ys.min(), ys.max(), np.round(still[s].mean(0)).astype(int).tolist(), ', '.join('%s %.0f%%' % (name[:34], 100 * (m & s).sum() / s.sum()) for name, m in masks.items() if (m & s).sum() > 0.2 * s.sum())))
