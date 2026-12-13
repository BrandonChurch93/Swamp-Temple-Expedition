"""The hanging moss of one trunk's file of the landing, where the camera of the landing's judged view sees it: each
tress gets a length of its own and narrows to a point (the row `mossFeet` of shapes.json beside this file).

The fault it takes (the deputy's note n4722 of Dec 12, 2026, 5:21 PM MT, item e, in a reader's words): "Hanging moss at
the top left: flat dark strips, one hard rectangular block (x 55-90, y 0-75) that 'shows as a card'."
MEASURED before it was written (each file's triangles laid on the view's frame, 1280 by 720): the block is one bunch
of tresses of `landing-trunk-left-far.glb`, 8.7 m before the camera; every tress of the bunch ends at one height
(1.6 m) and is 3 to 9 cm wide there, so the feet make one level edge.

The step takes the file as it lies and, with no Blender, for each tress of the material (a piece of its triangles) of
which the view's camera sees a point inside its frame:
- draws a share of its own from `lengthLn` (natural logs, to either side) and stretches the tress by it down from its
  own top; no foot comes under `lowestYM` (a tress that already ends lower is never made longer);
- narrows it about its own middle line, from its full width at the top to `footWidth` of its width at the foot, by the
  way down to the power `narrowPow`.
A top never moves, so each tress hangs from what it hung from. Only the places of the moss's points change: no point,
triangle or other list of the file is added or taken away, and nothing of world/layout.json is changed. The draws come
from a generator seeded with the config's seed and the file's name, so two runs write the same bytes. The step is run
on the file as it lay before it, never on its own output.

  python3 pipeline/blender/landing/moss_feet.py <trunk.glb in> <trunk.glb out> <tree whose config and layout are read>
"""
import json, math, os, random, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from laid import SHAPES, Laid, sources, of_the_unit, camera, seen, pieces

STEP = SHAPES['mossFeet']


def main(src, out, root):
    name = os.path.basename(src); assert name == STEP['file'], name + ' is not the file the row names'
    cfg, lay = sources(root); of_the_unit(cfg, root, cfg['views'][STEP['view']]['unit'], name)
    f = Laid(src); pa, I, P, move = f.wearing(STEP['material']); of_point = pieces(I, len(P)); cam = camera(cfg, lay, STEP['view'])
    rng = random.Random(f"{cfg['seed']}:landing:moss-feet:{name}")
    def in_frame(pts):
        fx, fy, depth = seen(pts, cam)
        return bool(((depth > 0.1) & (fx >= 0) & (fx <= 1) & (fy >= 0) & (fy <= 1)).any())
    tresses = {}
    for i, p_ in enumerate(of_point): tresses.setdefault(int(p_), []).append(i)
    tresses = [np.array(v) for _, v in sorted(tresses.items()) if len(v) >= 3]
    lo, hi = STEP['lengthLn']; out_P = P.copy(); told = {'tresses': len(tresses), 'inTheFrame': 0, 'longer': 0, 'shorter': 0, 'heldByTheLowest': 0}; feet0 = []; feet1 = []
    for t in tresses:
        pts = P[t]
        if not in_frame(pts): continue
        told['inTheFrame'] += 1; top = pts[:, 1].max(); foot = pts[:, 1].min(); share = math.exp(rng.uniform(lo, hi))
        if share > 1:
            most = (top - STEP['lowestYM']) / max(top - foot, 1e-6)
            if most < share: share = max(1.0, most); told['heldByTheLowest'] += 1
        down = (top - pts[:, 1]) / max(top - foot, 1e-6)  # 0 at the top, 1 at the foot
        new = pts.copy()
        # The middle line: at each height the middle of the points that lie there (a tress is a ribbon of rows of points).
        for h in np.unique(np.round(pts[:, 1], 5)):
            row = np.abs(pts[:, 1] - h) < 1e-5; mid = pts[row].mean(axis=0); d = float(down[row].mean())
            wide = 1 - (1 - STEP['footWidth']) * d ** STEP['narrowPow']
            new[row, 0] = mid[0] + (pts[row, 0] - mid[0]) * wide; new[row, 2] = mid[2] + (pts[row, 2] - mid[2]) * wide
        new[:, 1] = top - (top - pts[:, 1]) * share
        out_P[t] = new; told['longer'] += share > 1 + 1e-9; told['shorter'] += share < 1 - 1e-9
        feet0.append(float(foot)); feet1.append(float(new[:, 1].min()))
    f.put(pa, out_P, move); total = f.write(out)
    def spread(v): return [round(float(x), 2) for x in np.percentile(v, [0, 25, 50, 75, 100])] if v else None
    print('MOSS FEET', json.dumps({'file': name, 'view': STEP['view'], **{k: int(v) for k, v in told.items()}, 'points': int(len(P)), 'triangles': int(len(I)),
                                  'feetYBefore': spread(feet0), 'feetYNow': spread(feet1), 'bytes': total}))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3])
