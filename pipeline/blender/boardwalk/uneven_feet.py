"""The hanging moss of a trunk's file, its feet made uneven where a named view's camera sees it (take 174).

SEEN before this was written (a frame of the crossing's test view at film beside the crossing's approved picture S03,
unmarked, Dec 12, 2026): the moss left of the left head hangs from one level limb as a comb whose feet end on one
level line, where the picture's moss ends at many heights, some of it long. MEASURED by code (every tress of the
crossing's six trunk files through the layout's camera of that picture, 2720 by 1530): of the feet in the left half
of the frame the middle half lie within 108 px of each other (0.69 m in the world); no tress hangs from lower than
the top fifth of the frame.

The deputy's note n4375 (Dec 12, 2026, 12:12 AM MT), point 4, names the fault: "the crossing's level feet".

The step takes a trunk's file as it lies and, with no Blender, for each place where moss hangs (a tress and the
tresses hung from the same top, which thicken_moss.py's twins are) of which the named view's camera sees a point
inside its frame:
- draws one share for the place: a slow wave along the level line `wave.along` (its length `wave.everyM`, its
  strength `wave.ln`, in natural logs) and a draw of the place's own (`ownLn`, to either side), held inside `stretch`;
- holds the share so that no foot comes under `lowestYM` (a tress that already ends lower is never made longer);
- never makes a tress longer where the camera would then see it before a solid of the layout of one of the kinds
  `thickenMoss.leftAsItIsBeforeKinds` (the tress nearer than the solid's middle, their boxes in the frame meeting):
  the pictures have no moss before the faces of the great stone heads;
- (take 176, Dec 12, 2026; the deputy's note n4415, point 2: "that one tress no longer and no heavier than on main
  ... the other feet kept as they are") never makes a tress longer that hangs nearer the view's camera than
  `notLongerNearerM.m` in a file of `notLongerNearerM.files`: SEEN in take 174's frame beside S03, the bunches of the
  left trunk that hang 11 to 12.5 m before the camera from over the frame's top edge, drawn out, read as one dark
  slab; no draw changes for it, so every other tress is written as take 174 wrote it;
- stretches each tress of the place by that share down from its own top: a point keeps its place in plan and its
  share of the tress's length. A top never moves, so each tress hangs from what it hung from.
Only the heights of the moss's points change: no point, triangle or other list of the file is added or taken away, and
nothing of world/layout.json is changed. The draws come from a generator seeded with the config's seed and the file's
name, so two runs write the same bytes. The numbers stand in shapes.json beside this file (unevenFeet). No bpy: binary
glTF by hand. The step is run on a file as it lay before it, never on its own output: a stretched tress would be
stretched again.

  python3 pipeline/blender/boardwalk/uneven_feet.py <trunk.glb in> <trunk.glb out> [<tree whose config and layout are read>]
"""
import json, math, os, random, struct, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from thicken_moss import SHAPES, KIND, WIDE, camera, seen, boxes, pieces  # the same camera, frame and pieces as the step that thickened the moss

STEP = SHAPES['unevenFeet']; NEAR = STEP.get('notLongerNearerM')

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
    cam = camera(cfg, lay, STEP['view']); Wp, Hp = STEP['framePx']; shields = boxes(lay, SHAPES['thickenMoss'].get('leftAsItIsBeforeKinds', []), cam)
    rng = random.Random(f"{cfg['seed']}:boardwalk:uneven-feet:{os.path.basename(src)}"); phase = rng.uniform(0, 2 * math.pi)
    Wv = STEP['wave']; al = np.array(Wv['along'], dtype=np.float64); al /= np.linalg.norm(al); lo, hi = STEP['stretch']
    def box_of(pts):
        fx, fy, depth = seen(pts, cam); ok = (depth > 0.1) & (fx >= 0) & (fx <= 1) & (fy >= 0) & (fy <= 1)
        return ok.any(), fx, fy, depth
    def before_a_solid(pts):
        any_, fx, fy, depth = box_of(pts)
        return any(depth.mean() < d and fx.min() <= x1 and fx.max() >= x0 and fy.min() <= y1 and fy.max() >= y0 for _, x0, x1, y0, y1, d in shields)
    def foot_px(pts):
        q = pts[pts[:, 1].argmin()][None, :]; ok, fx, fy, depth = box_of(q)
        return (float(fx[0] * Wp), float(fy[0] * Hp)) if ok else None
    tresses = {}
    for i, p_ in enumerate(of_point): tresses.setdefault(int(p_), []).append(i)
    tresses = [np.array(v) for _, v in sorted(tresses.items()) if len(v) >= 3]
    places = {}
    for t in tresses:
        top = P[t][P[t][:, 1] >= P[t][:, 1].max() - 1e-4].mean(axis=0); places.setdefault(tuple(int(round(v / STEP['placeM'])) for v in top), []).append(t)
    out_P = P.copy(); told = {'tresses': len(tresses), 'places': len(places), 'placesInTheFrame': 0, 'tressesInTheFrame': 0, 'longer': 0, 'shorter': 0, 'heldByTheLowest': 0, 'notLongerBeforeASolid': 0, 'notLongerNear': 0}; feet0 = []; feet1 = []; shares = []
    for key in sorted(places):
        ts = places[key]
        if not any(box_of(P[t])[0] for t in ts): continue
        told['placesInTheFrame'] += 1; top0 = P[ts[0]][:, 1].max(); mid = P[ts[0]].mean(axis=0)
        f = math.exp(Wv['ln'] * math.sin(2 * math.pi * float(mid @ al) / Wv['everyM'] + phase) + rng.uniform(-STEP['ownLn'], STEP['ownLn'])); f = max(lo, min(hi, f))
        for t in ts:
            pts = P[t]; top = pts[:, 1].max(); foot = pts[:, 1].min(); ft = f; told['tressesInTheFrame'] += 1
            # (take 176) A tress of a file named in `notLongerNearerM` that hangs nearer the view's camera than its number is never made longer: no draw changes for it.
            if ft > 1 and NEAR and os.path.basename(src) in NEAR['files'] and float(seen(pts, cam)[2].min()) < NEAR['m']: ft = 1.0; told['notLongerNear'] += 1
            if ft > 1:
                most = (top - STEP['lowestYM']) / max(top - foot, 1e-6)
                if most < ft: ft = max(1.0, most); told['heldByTheLowest'] += 1
            new = pts.copy(); new[:, 1] = top - (top - pts[:, 1]) * ft
            if ft > 1 and shields and before_a_solid(new) : new = pts.copy(); ft = 1.0; told['notLongerBeforeASolid'] += 1
            out_P[t] = new; told['longer'] += ft > 1 + 1e-9; told['shorter'] += ft < 1 - 1e-9; shares.append(ft)
            a_ = foot_px(pts); b_ = foot_px(new)
            if a_: feet0.append(a_)
            if b_: feet1.append(b_)
    def spread(feet):
        r = {}
        for nm, sel in (('left', lambda x: x < Wp / 2), ('right', lambda x: x >= Wp / 2)):
            ys = np.array([y for x, y in feet if sel(x)])
            r[nm] = {'feet': int(len(ys)), 'middleHalfWithinPx': round(float(np.percentile(ys, 75) - np.percentile(ys, 25)), 1) if len(ys) > 3 else None, 'tenthToNinetiethPx': [round(float(v)) for v in np.percentile(ys, [10, 90])] if len(ys) > 3 else None}
        return r
    a, off = where(pa); assert a['componentType'] == 5126 and a['type'] == 'VEC3'
    local = (out_P - move).astype('<f4'); b[off:off + local.nbytes] = local.tobytes()
    a['min'] = [float(v) for v in local.min(axis=0)]; a['max'] = [float(v) for v in local.max(axis=0)]
    js = json.dumps(g, separators=(',', ':')).encode('utf8'); js += b' ' * (-len(js) % 4); body = bytes(b[bin0 - 8:]); total = 12 + 8 + len(js) + len(body)
    open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, total) + struct.pack('<I', len(js)) + b'JSON' + js + body)
    print('UNEVEN FEET', json.dumps({'file': os.path.basename(src), 'view': STEP['view'], **{k: int(v) for k, v in told.items()}, 'share': [round(float(v), 2) for v in np.percentile(shares, [10, 50, 90])] if shares else None,
                                    'lowestFootY': [round(float(P[:, 1].min()), 3), round(float(out_P[:, 1].min()), 3)], 'feetInTheFrameBefore': spread(feet0), 'feetInTheFrameNow': spread(feet1), 'bytes': total}))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
