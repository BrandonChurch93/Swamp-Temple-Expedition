# casesim.py: RECKONS (draws nothing, opens nothing), for sets of the risen water's foam numbers, the foam's share by
# the four bands of rows of rows.py (x 0.1-0.9) from the sheet's own sums (foamsim.py), and whether the standing
# case 'keep their foam round themselves ...' of tests/world/risen-water.test.ts would hold (its sums, re-made here
# with the feet and camera as foamsim.py has them; the test itself is the judge).
import sys, json, io, contextlib, itertools
import numpy as np
sys.argv, keep = sys.argv[:1], sys.argv[1:]
with contextlib.redirect_stdout(io.StringIO()): exec(open('foamsim.py').read())
on2 = (d[..., 1] < -1e-4)
cam = (0.075, -15.086); to = (-0.107 - 0.075, -19.928 + 15.086); long = np.hypot(*to)
def sst(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def case(cover, foot, footM, stretch):
    def add(x, z):
        m = 0
        for (x0, z0, half) in feet:
            down = z - z0; far = np.hypot(down / stretch if down > 0 else down, x - x0); m = max(m, foot * (1 - sst(half, half + footM, far)))
        return m
    wide = max(add(cam[0] + (to[0] * a - to[1] * s) / long, cam[1] + (to[1] * a + to[0] * s) / long) for a in [0.75 * i / 12 for i in range(13)] for s in [0.5 * (j / 8 - 1) for j in range(17)])
    ends = min((cam[1] - z0) - (half + footM) * stretch for (x0, z0, half) in feet)
    return wide < foot / 10 and ends > 0.75, wide, ends
def tell(k):
    foam, fade, patchy = sim(**k); xs_ = slice(round(0.1 * w), round(0.9 * w)); out = []
    for a, b in ((0.75, 0.80), (0.80, 0.84), (0.84, 0.91), (0.91, 0.98)):
        s = (slice(round(a * h), round(b * h)), xs_); out.append('%4.1f' % (100 * foam[s][on2[s]].mean()))
    ok, wide, ends = case(k.get('cover', 0.4), k.get('foot', 0.6), k.get('footM', 0.15), k.get('stretch', 2.5))
    print('%-70s %s | case %s (wide add %.3f, ends %.2f m before the camera)' % (json.dumps(k), ' / '.join(out), 'HOLDS' if ok else 'BREAKS', wide, ends))
for word in keep: tell(json.loads(word))
