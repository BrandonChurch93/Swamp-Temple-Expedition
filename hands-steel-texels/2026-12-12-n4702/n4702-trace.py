# n4702, second measure: does each differing texel lead back to a drawn steel texel over which a copper or brass face of the
# same mesh lay in one round and not in the other? And the control: fill texels whose steel rim has no such face over it.
import numpy as np
exec(open('../play/n4702-measure.py').read().split("ga, gb = glb")[0])
from PIL import Image
ga, gb = glb(f'{A}/machete.glb'), glb(f'{B}/machete.glb'); px = 1024
ia = np.asarray(Image.open(f'{A}/machete-steel.colour.png').convert('RGB')).astype(int); ib = np.asarray(Image.open(f'{B}/machete-steel.colour.png').convert('RGB')).astype(int)
D = (ia != ib).any(axis=2); Sc = cover(ga['machete-steel'], px); drawn = ia.sum(axis=2) > 0
Xc = np.zeros((px, px), bool); foot = {}
for k in ('tool-brass', 'tool-copper'):
    a = cover(ga[k], px); b = cover(gb[k], px); foot[k] = (a, b); Xc |= a ^ b
same = np.zeros((px, px), bool)
for k in ('tool-grip-wood', 'sheath-leather'): same |= cover(ga[k], px)
print(f'drawn steel texels (centre in a steel face): {int(Sc.sum())}; of them under a wood or leather face of the mesh (same place both rounds): {int((Sc & same).sum())}; under a copper or brass face in one round and not the other: {int((Sc & Xc).sum())}')
fill = drawn & ~Sc; print(f'fill texels (drawn in round 1, centre in no steel face): {int(fill.sum())}; in round 2: {int(((ib.sum(axis=2) > 0) & ~Sc).sum())}; differing: {int((D & ~Sc).sum())}; differing on drawn steel: {int((D & Sc).sum())}')
src = Sc & Xc
for r in (8, 9, 10):
    g = grow(src, r); print(f'  differing texels within {r} of a drawn steel texel with such a changed face over it: {int((D & g).sum())} of {int(D.sum())}; fill texels NOT within {r} of one: {int((fill & ~g).sum())}, differing among them: {int((D & fill & ~g).sum())}')
lum = lambda im: (im[:, :, 0] * 0.2126 + im[:, :, 1] * 0.7152 + im[:, :, 2] * 0.0722)
from collections import deque
seen = np.zeros_like(D); n = 0
for y, x in zip(*np.nonzero(D)):
    if seen[y, x]: continue
    q = deque([(y, x)]); seen[y, x] = True; ys = []; xs = []
    while q:
        a, b = q.popleft(); ys.append(a); xs.append(b)
        for da in (-1, 0, 1):
            for db in (-1, 0, 1):
                c, e = a + da, b + db
                if 0 <= c < px and 0 <= e < px and D[c, e] and not seen[c, e]: seen[c, e] = True; q.append((c, e))
    ys = np.array(ys); xs = np.array(xs); n += 1; m = np.zeros_like(D); m[ys, xs] = True
    ring = grow(m, 3) & Sc       # the drawn steel beside the cluster
    pos, uv, idx = ga['machete-steel'][0]; t = uv[idx] * px; t[:, :, 1] = px - t[:, :, 1]; mid = t.mean(axis=1)
    nearT = np.nonzero((mid[:, 0] > xs.min() - 12) & (mid[:, 0] < xs.max() + 12) & (mid[:, 1] > ys.min() - 4) & (mid[:, 1] < ys.max() + 4))[0]
    box3 = pos[idx[nearT]].reshape(-1, 3); b3 = (box3.min(axis=0).round(3).tolist(), box3.max(axis=0).round(3).tolist()) if len(nearT) else None
    print(f'CLUSTER {n}: {len(xs)} texels, x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}; touched by a steel face {int(cover(ga["machete-steel"], px, 8)[ys, xs].sum())}; mean light of them round 1 {lum(ia)[ys, xs].mean():.0f}, round 2 {lum(ib)[ys, xs].mean():.0f}; of the drawn steel within 3 of them {lum(ia)[ring].mean():.0f}; black in round 1 {int((ia[ys, xs].sum(axis=1) == 0).sum())}, in round 2 {int((ib[ys, xs].sum(axis=1) == 0).sum())}; greatest difference {int(np.abs(ia[ys, xs] - ib[ys, xs]).max())}')
    print(f'   steel faces beside it, in metres (the model\'s own axes): from {b3[0]} to {b3[1]}' if b3 else '   no steel face beside it')
    for k in foot: print(f'   {k} faces over the drawn steel within 3 of it: round 1 {int((ring & foot[k][0]).sum())} texels, round 2 {int((ring & foot[k][1]).sum())}')
