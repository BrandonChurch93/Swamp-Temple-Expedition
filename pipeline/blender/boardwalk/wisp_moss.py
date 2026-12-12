"""A TRIAL (Dec 12, 2026; the deputy's note n4431, point 1, of the crossing beside S03: "the tresses are still denser
and straighter than its wisps"). No Blender, no bake run: a step on a laid trunk file, after uneven_feet.py.

MEASURED before it was written (scratch/wisp_measure.py, through S03's camera, take 176): 1,925 tresses in the frame,
each one flat ribbon of ten points, 0.15 m wide at the middle of them, and its middle line leaves the straight line
between its ends by 0.03 of its length.

The step moves the points of the hung moss sideways and nothing else (no height changes, so every foot ends where
uneven_feet.py ended it; no point is added or taken; the bytes of every other part stay):
- each place (`placeM`) where moss hangs in the view's frame draws one direction, one lean (`lean`, a share of the
  tress's length, growing with the square of the way down) and one bulge (`bulge`, a half wave, across the lean), so
  a bunch sways together; each tress turns its own direction by `ownTurn` at most;
- each tress narrows toward its foot to `footWidth` of its width, about its own middle line;
- a tress that would then stand before a stone head stays as it lay.

  python3 wisp_moss.py <trunk.glb in> <trunk.glb out> <tree whose config and layout are read> [<the row of shapes.json read, wispMoss if none>]
"""
import json, math, os, random, struct, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from thicken_moss import SHAPES, KIND, WIDE, camera, seen, boxes, pieces  # the same camera, frame and pieces as the step that thickened the moss

STEP = SHAPES['wispMoss']


def main(src, out, root):
    cfg = json.load(open(os.path.join(root, 'config', 'showcase.json'), encoding='utf8'))
    lay = json.load(open(os.path.join(root, cfg['world']['layout']['path']), encoding='utf8'))
    table = json.load(open(os.path.join(root, cfg['units'][cfg['views'][STEP['view']]['unit']]['build']['models']), encoding='utf8'))
    assert any(r['file'] == os.path.basename(src) for r in table['parts']), os.path.basename(src) + ' is no file of the unit of ' + STEP['view']
    b = bytearray(open(src, 'rb').read()); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(bytes(b[20:20 + n])); bin0 = 20 + n + 8
    views = g['bufferViews']
    def where(i):
        a = g['accessors'][i]; v = views[a['bufferView']]; assert v.get('byteStride') in (None, 0)
        return a, bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)
    def read(i):
        a, off = where(i); k = WIDE[a['type']]
        return np.frombuffer(bytes(b), dtype=KIND[a['componentType']], count=a['count'] * k, offset=off).reshape(-1, k)
    every = [(mi, pr) for mi, mesh in enumerate(g['meshes']) for pr in mesh['primitives']]
    mossy = [(mi, pr) for mi, pr in every if g['materials'][pr['material']]['name'] == STEP['material']]
    assert len(mossy) == 1, 'one list of triangles wears ' + STEP['material']
    mi, pr = mossy[0]; pa = pr['attributes']['POSITION']
    for _, other in every:
        if other is not pr: assert other['attributes']['POSITION'] != pa, 'the points of the moss are shared with another part of the file'
    parent = {c: i for i, nd in enumerate(g['nodes']) for c in nd.get('children', [])}; holders = [i for i, nd in enumerate(g['nodes']) if nd.get('mesh') == mi]
    assert len(holders) == 1, 'the moss hangs in the file once'
    move = np.zeros(3); k = holders[0]
    while k is not None:
        nd = g['nodes'][k]; assert 'rotation' not in nd and 'scale' not in nd and 'matrix' not in nd, 'a node of the moss is turned or scaled'
        move += np.array(nd.get('translation', [0, 0, 0]), dtype=np.float64); k = parent.get(k)
    I = read(pr['indices']).reshape(-1, 3).astype(np.int64); P = read(pa).astype(np.float64) + move; of_point = pieces(I, len(P))
    cam = camera(cfg, lay, STEP['view']); shields = boxes(lay, SHAPES['thickenMoss'].get('leftAsItIsBeforeKinds', []), cam)
    rng = random.Random(f"{cfg['seed']}:boardwalk:wisp-moss:{os.path.basename(src)}")
    def box_of(pts):
        fx, fy, depth = seen(pts, cam); ok = (depth > 0.1) & (fx >= 0) & (fx <= 1) & (fy >= 0) & (fy <= 1)
        return ok.any(), fx, fy, depth
    def before_a_solid(pts):
        any_, fx, fy, depth = box_of(pts)
        return any(depth.mean() < d and fx.min() <= x1 and fx.max() >= x0 and fy.min() <= y1 and fy.max() >= y0 for _, x0, x1, y0, y1, d in shields)
    tresses = {}
    for i, p_ in enumerate(of_point): tresses.setdefault(int(p_), []).append(i)
    tresses = [np.array(v) for _, v in sorted(tresses.items()) if len(v) >= 3]
    places = {}
    for t in tresses:
        top = P[t][P[t][:, 1] >= P[t][:, 1].max() - 1e-4].mean(axis=0); places.setdefault(tuple(int(round(v / STEP['placeM'])) for v in top), []).append(t)
    out_P = P.copy(); told = {'tresses': len(tresses), 'places': len(places), 'placesInTheFrame': 0, 'tressesInTheFrame': 0, 'swayed': 0, 'leftBeforeASolid': 0}; aside = []
    for key in sorted(places):
        ts = places[key]
        if not any(box_of(P[t])[0] for t in ts): continue
        told['placesInTheFrame'] += 1
        turn = rng.uniform(0, 2 * math.pi); lean = rng.uniform(*STEP['lean']); bulge = rng.uniform(*STEP['bulge']) * rng.choice([-1, 1])
        for t in ts:
            pts = P[t]; top = pts[:, 1].max(); foot = pts[:, 1].min(); long_ = max(top - foot, 1e-6); told['tressesInTheFrame'] += 1
            own = turn + rng.uniform(-STEP['ownTurn'], STEP['ownTurn']); d1 = np.array([math.cos(own), 0.0, math.sin(own)]); d2 = np.array([-d1[2], 0.0, d1[0]])
            way = (top - pts[:, 1]) / long_; mid = pts.mean(axis=0); new = pts.copy()
            new[:, [0, 2]] = mid[[0, 2]] + (pts[:, [0, 2]] - mid[[0, 2]]) * (1 - (1 - STEP['footWidth']) * way)[:, None]
            new += (d1[None, :] * (lean * way ** 2)[:, None] + d2[None, :] * (bulge * np.sin(math.pi * way))[:, None]) * long_
            if shields and before_a_solid(new) and not before_a_solid(pts): told['leftBeforeASolid'] += 1; continue
            out_P[t] = new; told['swayed'] += 1; aside.append(float(np.linalg.norm((new - pts)[:, [0, 2]], axis=1).max()))
    assert np.allclose(out_P[:, 1], P[:, 1]), 'a height changed'
    a, off = where(pa); assert a['componentType'] == 5126 and a['type'] == 'VEC3'
    local = (out_P - move).astype('<f4'); b[off:off + local.nbytes] = local.tobytes()
    a['min'] = [float(v) for v in local.min(axis=0)]; a['max'] = [float(v) for v in local.max(axis=0)]
    js = json.dumps(g, separators=(',', ':')).encode('utf8'); js += b' ' * (-len(js) % 4); body = bytes(b[bin0 - 8:]); total = 12 + 8 + len(js) + len(body)
    open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, total) + struct.pack('<I', len(js)) + b'JSON' + js + body)
    print('WISP MOSS', json.dumps({'file': os.path.basename(src), 'view': STEP['view'], **{k: int(v) for k, v in told.items()}, 'farthestStepAsideM': [round(float(v), 2) for v in np.percentile(aside, [10, 50, 90, 100])] if aside else None, 'bytes': total}))


if __name__ == '__main__':
    if len(sys.argv) > 4: STEP = SHAPES[sys.argv[4]]
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
