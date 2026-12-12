# By code alone, no picture opened or drawn on: what a card sheet's cut-out keeps when it is seen small.
# The sheet's alpha is averaged over k by k texels (as a mip level is) and cut at the look's cut; the strand's share and level runs are measured.
# python3 far_model.py   (run from ste-pairs)
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage
CFG = json.load(open('config/showcase.json')); LOOK = json.load(open('config/look.json'))
CUT = int(np.ceil(LOOK['surfaces']['sheets']['alphaCut01'] * 255))
src = np.asarray(Image.open('public/models/boardwalk/hanging-moss.colour.png').convert('RGBA')); h, w = src.shape[:2]
now = np.asarray(Image.open('public/models/boardwalk/hanging-moss-thread.colour.png').convert('RGBA'))
strand = src[..., 3] >= CUT
def comb(P, name='hanging-moss-thread'):
    gen = np.random.default_rng([int(CFG['seed']), len(name), w, h])
    c = ndimage.gaussian_filter(gen.standard_normal((h, w)), (P['lenPx'], P['widePx']))
    aside = ndimage.gaussian_filter(gen.standard_normal((h, w)), P['wanderLenPx']); aside *= P['wanderPx'] / (2 * aside.std())
    yy, xx = np.mgrid[0:h, 0:w]
    c = ndimage.map_coordinates(c, [yy, xx + aside], order=1, mode='wrap')
    high = c >= np.quantile(c[strand], 1 - P['runTo'] / P['runFrom'])
    core = ndimage.distance_transform_edt(strand) >= P['thinPx'] + 1
    loose = strand & ~(ndimage.distance_transform_edt(~core) < P['thinPx'] + 1)
    keep = strand & (high | loose)
    a = np.where(keep, src[..., 3], 0).astype(float)
    if P.get('gapAlpha'): a = np.where(strand & ~keep, P['gapAlpha'] * 255, a)
    return a
def runs(m):
    L = []
    for row in m:
        d = np.diff(np.concatenate(([0], row.astype(np.int8), [0]))); L.extend((np.nonzero(d == -1)[0] - np.nonzero(d == 1)[0]).tolist())
    L = np.array(L) if L else np.array([0]); return float(np.median(L)), float(np.percentile(L, 75))
def far(a, k):
    H, W = (h // k) * k, (w // k) * k
    m = a[:H, :W].reshape(H // k, k, W // k, k).mean(axis=(1, 3)) >= CUT
    return float(m.mean()), runs(m)
base = dict(gain=1.6, runFrom=7, runTo=4, lenPx=40, widePx=1.2, wanderPx=6, wanderLenPx=30, thinPx=2)
rows = [('folder sheet (before)', src[..., 3].astype(float)), ('take 180 (file)', now[..., 3].astype(float))]
for label, ch in json.loads(sys.argv[1]) if len(sys.argv) > 1 else []:
    rows.append((label, comb({**base, **ch})))
ref = {k: far(rows[0][1], k)[0] for k in (1, 2, 4, 8)}
for label, a in rows:
    out = []
    for k in (1, 2, 4, 8):
        s, (rm, rq) = far(a, k); out.append(f'k{k}: share {s:.3f} ({s / ref[k]:.2f} of before) runs {rm:.0f}/{rq:.0f}')
    print(label.ljust(34), ' | '.join(out))
