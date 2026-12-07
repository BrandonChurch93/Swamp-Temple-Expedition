"""The hanging moss of a trunk's file, thickened into beards where a named view's camera sees it (take 119).

SEEN before this was written (a frame of the crossing's test view at film beside the crossing's approved picture,
unmarked): the moss of the two trunks in that frame reads as a few thin straight strings, where the picture hangs
thick, feathery beards and curtains from its limbs. MEASURED by code (every tress of the six laid trunk files
through the layout's camera of that picture): 234 tresses have a point in the frame, 13.3 to 20.1 m from the
camera, 0.7 to 3.0 m long and 0.05 to 0.24 m wide in plan; each hangs from a point inside the frame.

Two notes of the lead speak of this moss. n2260, point 1 (the boardwalk's moss): "narrower, thinner strands, hung
where a limb is seen. The look picture's fine pale strands decide." n2490, point 3 (the crossing's limbs): "moss
tresses on the limbs, as the crossing's picture hangs them". So this step changes only the tresses a named view's
camera sees inside its frame, and prints how many of those another judged view has in its frame, and where.

The step takes a trunk's file as it lies and, with no Blender, for each tress (a card of rows of two points, each
row level) of which the camera of one of the named views sees a point inside its frame:
- leaves it as it is where that camera sees it before a solid of the layout of one of the kinds `leftAsItIsBeforeKinds`
  (the tress nearer than the solid's middle, their boxes in the frame meeting): the pictures have no moss before the
  faces of the great stone heads;
- else widens it about its own middle line to `widenTo` of its width;
- hangs `twins` more tresses from the same place: the tress again, turned about the upright line through the middle
  of its top by an angle drawn from `twinTurnDeg` (to either side), shortened to a share drawn from `twinLength` of
  its length, its width a share drawn from `twinWide` of the widened width, and its lower end drawn aside by a
  length drawn from `twinSplayM` in a direction of its own, so that the tresses of one place fan out below it. A
  twin's top is the tress's top, so it hangs from what the tress hangs from, and it ends higher than the tress, so
  none hangs lower than the bake let a tress hang.
No tress moves; every other list of the file (the bark, the lianas) stays byte for byte; nothing of
world/layout.json is changed. The draws come from a generator seeded with the config's seed and the file's name, so
two runs write the same bytes. The numbers stand in shapes.json beside this file (thickenMoss). No bpy: binary glTF
by hand.

Take 121 (Dec 6, 2026; the landing's moss beside the landing's picture): a named view thickens the moss of its own
unit's files alone, that is of the files that are rows of the table of the view's unit (the config's
units.<unit>.build.models, read in the tree named). Before it every named view was read for every file; the one
view named then was the crossing's, and the crossing's six files come out byte for byte as before.

Take 129 (Dec 7, 2026; the crossing's moss beside the crossing's picture again): a row of `views` may hold numbers of
its own (widenTo, twins, twinTurnDeg, twinLength, twinWide, twinSplayM); they stand over the step's for the files of
that view's unit. With no numbers of its own a row gives the bytes it gave before (the two files of take 119, run
again from the files as they lay before it: byte for byte the laid ones). The step is run on a file as the bake
wrote it, never on its own output: a tress it has widened would be widened again.

  python3 pipeline/blender/boardwalk/thicken_moss.py <trunk.glb in> <trunk.glb out> [<tree whose config and layout are read>]
"""
import json, math, os, random, struct, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SHAPES = json.load(open(os.path.join(HERE, 'shapes.json'), encoding='utf8'))
STEP = SHAPES['thickenMoss']; ROWS = SHAPES['moss']['tressRows'] + 1
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1'}
WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

def camera(cfg, lay, name):
    """The camera of a view of the config: the layout's camera of the picture that view is judged beside."""
    assert name in cfg['views'], name + ' is no view of the config'
    view = cfg['views'][name]; now = cfg['keys'][view['beside']]['now']
    area = [a for a in lay['areas'] if a['id'] == cfg['units'][view['unit']]['area']][0]
    c = [c for c in area['cameras'] if c['picture'] == now][0]
    p = np.array(c['p'], dtype=np.float64); ahead = np.array(c['look_at'], dtype=np.float64) - p; ahead /= np.linalg.norm(ahead)
    right = np.cross(ahead, [0.0, 1.0, 0.0]); right /= np.linalg.norm(right); up = np.cross(right, ahead)
    return p, ahead, right, up, math.tan(math.radians(c['vfov_deg']) / 2), c['picture_size'][0] / c['picture_size'][1]

def seen(at, cam):
    """Where the camera sees points of the world: across and down in parts of its frame, and how far before it."""
    p, ahead, right, up, tv, aspect = cam; v = at - p; depth = v @ ahead; safe = np.where(depth > 0.1, depth, 1.0)
    return 0.5 + (v @ right) / (safe * tv * aspect) / 2, 0.5 - (v @ up) / (safe * tv) / 2, depth

def in_frame(at, cam):
    fx, fy, depth = seen(at, cam)
    return (depth > 0.1) & (fx >= 0) & (fx <= 1) & (fy >= 0) & (fy <= 1), fx, fy, depth

def boxes(lay, kinds, cam):
    """Where the camera sees each solid of the layout of one of the kinds: its box in the frame and how far its middle is."""
    out = []
    for area in lay['areas']:
        for s in area.get('solids', []):
            if s.get('kind') not in kinds or s.get('shape') != 'box': continue
            c = np.array(s['centre'], dtype=np.float64); h = np.array(s['size'], dtype=np.float64) / 2; t = math.radians(s.get('turn_y_deg', 0))
            corners = np.array([[x * h[0], y * h[1], z * h[2]] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)])
            corners = np.stack([corners[:, 0] * math.cos(t) + corners[:, 2] * math.sin(t), corners[:, 1], -corners[:, 0] * math.sin(t) + corners[:, 2] * math.cos(t)], axis=1) + c
            fx, fy, depth = seen(corners, cam)
            if depth.min() <= 0.1: continue
            out.append((s['name'], float(fx.min()), float(fx.max()), float(fy.min()), float(fy.max()), float(seen(c[None, :], cam)[2][0])))
    return out

def pieces(I, count):
    """The piece each point belongs to: points joined by a triangle are of one piece."""
    par = np.arange(count)
    def find(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for t in I:
        a = find(t[0]); par[find(t[1])] = a; par[find(t[2])] = a
    return np.array([find(x) for x in range(count)])

def main(src, out, root):
    cfg = json.load(open(os.path.join(root, 'config', 'showcase.json'), encoding='utf8'))
    lay = json.load(open(os.path.join(root, cfg['world']['layout']['path']), encoding='utf8'))
    b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    assert len(g['buffers']) == 1 and 'images' not in g, 'one buffer and no picture inside is read'
    views = g['bufferViews']
    def read(i):
        a = g['accessors'][i]; v = views[a['bufferView']]; k = WIDE[a['type']]; assert v.get('byteStride') in (None, 0)
        return np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    data = [np.array(read(i)) for i in range(len(g['accessors']))]; target = [views[a['bufferView']].get('target') for a in g['accessors']]
    every = [(mi, pr) for mi, mesh in enumerate(g['meshes']) for pr in mesh['primitives']]
    mossy = [(mi, pr) for mi, pr in every if g['materials'][pr['material']]['name'] == STEP['material']]
    assert len(mossy) == 1, 'one list of triangles wears ' + STEP['material']
    mi, pr = mossy[0]; names = list(pr['attributes']); assert set(names) <= {'POSITION', 'NORMAL', 'TEXCOORD_0', 'TANGENT', 'COLOR_0'}, names
    mine = set([pr['indices']] + [pr['attributes'][k] for k in names])
    for _, other in every:
        if other is not pr: assert not (mine & set([other['indices']] + list(other['attributes'].values()))), 'a list of the moss is shared with another part of the file'
    # Where the mesh stands: the moves of its node and of the nodes over it (no turn and no scale is read).
    parent = {c: i for i, nd in enumerate(g['nodes']) for c in nd.get('children', [])}; holders = [i for i, nd in enumerate(g['nodes']) if nd.get('mesh') == mi]
    assert len(holders) == 1, 'the moss hangs in the file once'
    move = np.zeros(3); k = holders[0]
    while k is not None:
        nd = g['nodes'][k]; assert 'rotation' not in nd and 'scale' not in nd and 'matrix' not in nd, 'a node of the moss is turned or scaled'
        move += np.array(nd.get('translation', [0, 0, 0]), dtype=np.float64); k = parent.get(k)
    I = data[pr['indices']].reshape(-1, 3).astype(np.int64); P = data[pr['attributes']['POSITION']].astype(np.float64); count = len(P)
    of_point = pieces(I, count); of_tri = of_point[I[:, 0]]
    def of_its_unit(name):
        """Whether the file is a row of the table of a view's unit: a view thickens the moss of its own unit's files alone (take 121)."""
        table = json.load(open(os.path.join(root, cfg['units'][cfg['views'][name]['unit']]['build']['models']), encoding='utf8'))
        return any(r['file'] == os.path.basename(src) for r in table['parts'])
    rows_of_views = [row for row in STEP['views'] if of_its_unit(row['view'])]
    assert rows_of_views, os.path.basename(src) + ' is a file of no unit whose view the table names'
    # Take 129: a row of `views` may hold numbers of its own (widenTo, twins, twinTurnDeg, twinLength, twinWide, twinSplayM); they stand over the step's for the files of that view's unit.
    NUM = {**STEP, **{k: v for row in rows_of_views for k, v in row.items() if k != 'view'}}
    cams = [(row['view'], camera(cfg, lay, row['view'])) for row in rows_of_views]
    also = [(name, camera(cfg, lay, name)) for name in STEP.get('judgedAlsoIn', [])]
    kinds = STEP.get('leftAsItIsBeforeKinds', []); shields = [(cam, boxes(lay, kinds, cam)) for _, cam in cams] if kinds else []; before = {}
    rng = np.random.default_rng(random.Random(f"{cfg['seed']}:boardwalk:thicken-moss:{os.path.basename(src)}").getrandbits(32))
    widen = float(NUM['widenTo']); twins = int(NUM['twins']); gs = np.arange(ROWS) / (ROWS - 1)
    lists = {name: [data[pr['attributes'][name]]] for name in names}; P_new = P.copy(); more_tris = []; base = count
    done = 0; not_read = 0; all_tresses = 0; by_view = {name: 0 for name, _ in cams}; also_seen = {name: [] for name, _ in also}; wide_before = []; long_ = []
    for c in np.unique(of_point):
        v = np.nonzero(of_point == c)[0]; all_tresses += 1
        if len(v) != 2 * ROWS: not_read += 1; continue
        # A tress is read as ROWS rows of two points, each row level and lower than the last; one that is not is left as it is.
        order = v[np.lexsort((v, -P[v][:, 1]))].reshape(ROWS, 2); R = P[order]
        if np.abs(R[:, 0, 1] - R[:, 1, 1]).max() > 1e-3 or not (np.diff(R[:, 0, 1]) < 0).all(): not_read += 1; continue
        Q = P[v] + move; hits = [name for name, cam in cams if in_frame(Q, cam)[0].any()]
        for name in hits: by_view[name] += 1
        if not hits: continue
        # A tress that a named view's camera sees before a solid of one of the named kinds (nearer than the solid's middle, their boxes in the frame meeting) is left as it is.
        stands = None
        for cam, rows in shields:
            ok, fx, fy, depth = in_frame(Q, cam)
            if not ok.any(): continue
            for name, x0, x1, y0, y1, far in rows:
                if depth[ok].min() < far and fx[ok].max() >= x0 and fx[ok].min() <= x1 and fy[ok].max() >= y0 and fy[ok].min() <= y1: stands = name; break
            if stands: break
        if stands: before[stands] = before.get(stands, 0) + 1; continue
        d0 = R[0, 1] - R[0, 0]
        for r in range(ROWS):
            if (R[r, 1] - R[r, 0]) @ d0 < 0: order[r] = order[r][::-1]
        R = P[order]; mid = R.mean(axis=1); half = (R[:, 1] - R[:, 0]) / 2; top = mid[0]
        wide_before.append(float(np.linalg.norm(half[0]) * 2)); long_.append(float(mid[0, 1] - mid[-1, 1])); done += 1
        for name, cam in also:
            ok, fx, fy, depth = in_frame(Q, cam)
            if ok.any(): also_seen[name].append((float(fx[ok].min()), float(fx[ok].max()), float(fy[ok].min()), float(fy[ok].max()), float(depth[ok].min())))
        P_new[order[:, 0]] = mid - half * widen; P_new[order[:, 1]] = mid + half * widen
        flat = order.reshape(-1); place = {int(p_): j for j, p_ in enumerate(flat)}; tris = I[of_tri == c]
        for _ in range(twins):
            deg = rng.uniform(*NUM['twinTurnDeg']) * rng.choice([-1.0, 1.0]); share = rng.uniform(*NUM['twinLength']); wide = rng.uniform(*NUM['twinWide'])
            splay = rng.uniform(*NUM['twinSplayM']); way = rng.uniform(0, 2 * math.pi); co = math.cos(math.radians(deg)); si = math.sin(math.radians(deg))
            def turned(a):
                """Vectors turned about the upright line by this twin's angle."""
                return np.stack([a[..., 0] * co + a[..., 2] * si, a[..., 1], -a[..., 0] * si + a[..., 2] * co], axis=-1)
            rel = mid - top; rel = turned(rel * np.array([1.0, 0.0, 1.0])) + rel * np.array([0.0, share, 0.0])
            rel = rel + np.outer(gs ** 1.5, [math.cos(way) * splay, 0.0, math.sin(way) * splay])
            h2 = turned(half) * (widen * wide); m2 = top + rel
            lists['POSITION'].append(np.stack([m2 - h2, m2 + h2], axis=1).reshape(-1, 3).astype(np.float32))
            for name in names:
                if name == 'POSITION': continue
                a = data[pr['attributes'][name]][flat]
                if name == 'NORMAL': a = turned(a.astype(np.float64)).astype(np.float32)
                if name == 'TANGENT': a = np.concatenate([turned(a[:, :3].astype(np.float64)), a[:, 3:]], axis=-1).astype(np.float32)
                lists[name].append(a)
            more_tris.append(np.vectorize(place.get)(tris) + base); base += len(flat)
    lists['POSITION'][0] = P_new.astype(np.float32)
    for name in names:
        i = pr['attributes'][name]; old = data[i]; new = np.concatenate(lists[name], axis=0).reshape(-1, old.shape[1]).astype(old.dtype)
        data[i] = np.ascontiguousarray(new); g['accessors'][i]['count'] = int(len(new))
        if name == 'POSITION': g['accessors'][i]['min'] = [float(x) for x in new.min(axis=0)]; g['accessors'][i]['max'] = [float(x) for x in new.max(axis=0)]
    points = int(len(data[pr['attributes']['POSITION']])); assert points == base
    I2 = np.concatenate([I] + more_tris, axis=0) if more_tris else I
    ia = g['accessors'][pr['indices']]; ia['componentType'] = 5123 if points <= 65535 else 5125
    data[pr['indices']] = I2.astype(KIND[ia['componentType']]).reshape(-1, 1); ia['count'] = int(I2.size)
    now = data[pr['attributes']['POSITION']].astype(np.float64); assert now[:, 1].min() >= P[:, 1].min() - 1e-5, 'a tress hangs lower than before'
    # The file again: every list of the file in its order, each in a stretch of its own.
    blob = bytearray(); new_views = []
    for i, a in enumerate(g['accessors']):
        while len(blob) % 4: blob.append(0)
        raw = np.ascontiguousarray(data[i]).tobytes(); view = {'buffer': 0, 'byteLength': len(raw), 'byteOffset': len(blob)}
        if target[i] is not None: view['target'] = target[i]
        new_views.append(view); blob.extend(raw); a['bufferView'] = i; a.pop('byteOffset', None)
    while len(blob) % 4: blob.append(0)
    g['bufferViews'] = new_views; g['buffers'][0]['byteLength'] = len(blob)
    js = json.dumps(g, separators=(',', ':')).encode('utf8'); js += b' ' * (-len(js) % 4)
    total = 12 + 8 + len(js) + 8 + len(blob)
    open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, total) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(blob)) + b'BIN\0' + bytes(blob))
    whole = sum(int(g['accessors'][p_['indices']]['count']) // 3 for _, p_ in every)
    def r3(x): return round(float(x), 3)
    def three(a): return [r3(min(a)), r3(float(np.median(a))), r3(max(a))] if a else None
    also_out = {}
    for name, rows in also_seen.items():
        also_out[name] = {'thickenedInItsFrame': len(rows), 'across': [r3(min(q[0] for q in rows)), r3(max(q[1] for q in rows))] if rows else None,
                          'down': [r3(min(q[2] for q in rows)), r3(max(q[3] for q in rows))] if rows else None, 'nearestM': round(min(q[4] for q in rows), 1) if rows else None}
    print('THICKEN', json.dumps({'file': os.path.basename(src), 'views': rows_of_views, 'widenTo': widen, 'twins': twins, 'twinTurnDeg': NUM['twinTurnDeg'], 'twinLength': NUM['twinLength'],
                                 'twinWide': NUM['twinWide'], 'twinSplayM': NUM['twinSplayM'], 'seed': cfg['seed'], 'tressesOfTheFile': all_tresses, 'inFrameByView': by_view,
                                 'thickened': done, 'leftAsItIsBeforeKinds': kinds, 'leftAsItIsBefore': before, 'notRead': not_read, 'tressesNow': all_tresses + done * twins, 'mossTrianglesBefore': int(len(I)), 'mossTrianglesNow': int(len(I2)),
                                 'mossPoints': points, 'trianglesOfTheFile': whole, 'bytes': total, 'wideAtTopBeforeM': three(wide_before),
                                 'wideAtTopNowM': three([w * widen for w in wide_before]), 'longM': three(long_), 'lowestBeforeM': r3(P[:, 1].min() + move[1]),
                                 'lowestNowM': r3(now[:, 1].min() + move[1]), 'judgedAlsoIn': also_out}))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else os.path.abspath(os.path.join(HERE, '..', '..', '..')))
