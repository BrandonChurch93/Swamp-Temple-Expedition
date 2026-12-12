# By code alone, no picture opened or drawn on: what each moss sheet's cut-out keeps when a pixel covers
# kx texels across by ky texels down (the figures view_measure.py measured from the scene). The sheet's alpha is
# averaged over kx by ky texels and cut at the look's cut; the strand's share and its level runs (middle / three
# quarters) are in pixels of that view. python3 far_view.py  (run from ste-pairs)
import json, sys
import numpy as np
from PIL import Image
LOOK = json.load(open('config/look.json'))
CUT = int(np.ceil(LOOK['surfaces']['sheets']['alphaCut01'] * 255))
V = 'out/work/near/mends/strand-view/'
sheets = [("folder's sheet (main)", 'public/models/boardwalk/hanging-moss.colour.png'), ('take 180', V + 'take-180-hanging-moss-thread.colour.png'), ('take 181', 'public/models/boardwalk/hanging-moss-thread.colour.png')]
def runs(m):
    L = []
    for row in m:
        d = np.diff(np.concatenate(([0], row.astype(np.int8), [0]))); L.extend((np.nonzero(d == -1)[0] - np.nonzero(d == 1)[0]).tolist())
    L = np.array(L) if L else np.array([0]); return float(np.median(L)), float(np.percentile(L, 75)), len(L)
def far(a, kx, ky):
    h, w = a.shape; H, W = (h // ky) * ky, (w // kx) * kx
    m = a[:H, :W].reshape(H // ky, ky, W // kx, kx).mean(axis=(1, 3)) >= CUT
    return float(m.mean()), runs(m)
views = [(1, 1, 'the sheet itself'), (4, 4, 'the view I had PICKED'), (7, 3, 'crossing-right-1, whole picture: 6.98 x 3.03'), (8, 3, "crossing-right-1, my stills' box: 8.47 x 2.51"), (11, 1, "crossing-right-2, my stills' box: 10.90 x 1.40"), (11, 7, "crossing-right-1, S03's moss box: 10.90 x 7.48"), (10, 4, 'crossing-behind-the-platform-left: 9.72 x 3.55'), (7, 4, 'landing-right-of-the-boardwalk, the landing box: 6.82 x 3.95'), (9, 3, 'landing-giant-trunk, the landing box: 8.56 x 3.35')]
print(f"the look's cut: alpha {CUT} of 255")
for kx, ky, why in views:
    out = []
    for label, path in sheets:
        a = np.asarray(Image.open(path).convert('RGBA'))[..., 3].astype(float)
        s, (rm, rq, n) = far(a, kx, ky); out.append(f'{label}: share {s:.3f}, runs {rm:.0f}/{rq:.0f} px ({n})')
    print(f'{kx} across by {ky} down ({why}) | ' + ' | '.join(out))
