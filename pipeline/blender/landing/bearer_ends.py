"""The bearers under the planks of the landing's dock platform, their front ends drawn back from the dock's front
edge (the row `bearerEnds` of shapes.json beside this file).

The fault it takes (the deputy's note n4722 of Dec 12, 2026, 5:21 PM MT, item f, in a reader's words): "a square beam
stub under the dock's front edge (x 735-785, y 560-620) 'looks stuck on'."
MEASURED before it was written (the file's triangles laid on the frame of the landing's judged view, 1280 by 720): the
stub is the front end of one bearer under the planks, 9 cm wide and 17 cm deep, that ends 3.6 cm past the front
plank's face; the second bearer ends the same way right of the frame.

The step takes the file as it lies and, with no Blender, for each piece of the material `material` that is a bearer
(a piece no wider than `widestM` across the dock that reaches past `pastZM`, the front plank's face) and for each end
board of the material `endMaterial` that closes one (a piece that lies wholly past `pastZM`, inside a bearer's box):
- a bearer is drawn in along its length about its rear end, so that its front end lies at `frontZM`;
- its end board is moved back with that end.
Only z of those points changes: no point, triangle or other list of the file is added or taken away, no plank and no
post moves, and nothing of world/layout.json is changed. Nothing is drawn by chance, so two runs write the same bytes.
The step is run on the file as it lay before it, never on its own output.

  python3 pipeline/blender/landing/bearer_ends.py <platform.glb in> <platform.glb out> <tree whose config and layout are read>
"""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from laid import SHAPES, Laid, sources, of_the_unit, pieces

STEP = SHAPES['bearerEnds']


def joined(I, P):
    """The pieces of a list, counting points at one place as one point (a board's faces share places, not points)."""
    first = {}; same = np.arange(len(P))
    for i, v in enumerate(np.round(P, 4)): same[i] = first.setdefault(tuple(v), i)
    root = pieces(same[I], len(P))
    return root[same]


def main(src, out, root):
    name = os.path.basename(src); assert name == STEP['file'], name + ' is not the file the row names'
    cfg, lay = sources(root); of_the_unit(cfg, root, STEP['unit'], name)
    f = Laid(src); pa, I, P, move = f.wearing(STEP['material']); of_point = joined(I, P)
    bearers = []; out_P = P.copy()
    for r in np.unique(of_point):
        s = of_point == r; lo = P[s].min(axis=0); hi = P[s].max(axis=0)
        if hi[2] > STEP['pastZM'] and hi[0] - lo[0] <= STEP['widestM'] and hi[2] - lo[2] > 1.0:
            share = (STEP['frontZM'] - lo[2]) / (hi[2] - lo[2]); assert 0 < share < 1
            out_P[s, 2] = lo[2] + (P[s, 2] - lo[2]) * share; bearers.append((lo, hi))
    assert len(bearers) == STEP['bearers'], f"{len(bearers)} bearers found, {STEP['bearers']} named"
    f.put(pa, out_P, move)
    pe, Ie, Pe, move_e = f.wearing(STEP['endMaterial']); of_end = joined(Ie, Pe); out_E = Pe.copy(); ends = 0
    for r in np.unique(of_end):
        s = of_end == r; lo = Pe[s].min(axis=0); hi = Pe[s].max(axis=0)
        if lo[2] <= STEP['pastZM']: continue
        if any(lo[0] >= a[0] - 0.01 and hi[0] <= b[0] + 0.01 and lo[1] >= a[1] - 0.01 and hi[1] <= b[1] + 0.01 for a, b in bearers):
            out_E[s, 2] = STEP['frontZM'] + (Pe[s, 2] - hi[2]); ends += 1
    assert ends == STEP['bearers'], f"{ends} end boards found, {STEP['bearers']} named"
    f.put(pe, out_E, move_e); total = f.write(out)
    print('BEARER ENDS', json.dumps({'file': name, 'bearers': [[[round(float(v), 3) for v in a], [round(float(v), 3) for v in b]] for a, b in bearers], 'endBoards': ends,
                                    'frontZNow': STEP['frontZM'], 'points': [int(len(P)), int(len(Pe))], 'triangles': [int(len(I)), int(len(Ie))], 'bytes': total}))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3])
