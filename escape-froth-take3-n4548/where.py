# Scratch (note n4548): where the heaps lie against the falls' sheets in plan, in the file as main has it. Numbers only.
import sys, numpy as np
src = open('out/work/escape-froth/foot-boil.py').read(); exec(src.split("s = np.clip((y - Y1)")[0].replace("sys.argv[1]", "'out/work/escape-froth/before-made.glb'"))
big = np.argsort(-np.bincount(comp))[:2]; sheet = np.isin(comp, big)
for side, sgn in (('left of the way (x < 0)', -1), ('right (x > 0)', 1)):
    sh = sheet & (np.sign(x) == sgn); hp = heap & (np.sign(x) == sgn)
    lo = sh & (y < 0.30)
    print(side + ': the sheet\'s points %d, x %.2f..%.2f, z %.2f..%.2f; its points under 0.30 m: %d, |x| %.2f..%.2f (middle %.2f), z %.2f..%.2f' % (sh.sum(), x[sh].min(), x[sh].max(), z[sh].min(), z[sh].max(), lo.sum(), np.abs(x[lo]).min(), np.abs(x[lo]).max(), np.median(np.abs(x[lo])), z[lo].min(), z[lo].max()))
    for a, b in ((0.45, 1.0), (1.0, 1.5), (1.5, 2.0), (2.0, 2.5), (2.5, 2.71)):
        s = hp & (np.abs(x) >= a) & (np.abs(x) < b); s2 = lo & (np.abs(x) >= a) & (np.abs(x) < b)
        print('  |x| %.2f..%.2f: heap points %6d, heights middle %.2f, nine tenths %.2f, highest %.2f m; z %.2f..%.2f; sheet points under 0.30 m there: %d' % (a, b, s.sum(), np.median(y[s]) if s.sum() else 0, np.percentile(y[s], 90) if s.sum() else 0, y[s].max() if s.sum() else 0, z[s].min() if s.sum() else 0, z[s].max() if s.sum() else 0, s2.sum()))
