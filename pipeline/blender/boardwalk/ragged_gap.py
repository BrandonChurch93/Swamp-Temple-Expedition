"""The rim of one shaft's gap in the canopy's far wall, made ragged (take 172; the deputy's note n4263, point 4c).

MEASURED before this was written (the laid canopy file by code, no picture): the bake leaves out of the wall's sheet
each whole cell (1 m wide, about 1.3 m high) whose middle stands inside a shaft. At the shaft `crossing-right` two
such cells meet at one corner, so the sun falls through two straight-edged windows and the patch on the water at the
crossing has straight edges (the reviewers of `crossing.test`). MEASURED on take 173's day (Dec 12): one of the two
is the cell of `crossing-right`, the other is the cell of the shaft `look-high-left`, whose axis stands 1.21 m from
the first. Take 172 read both as the first shaft's and laid a piece across the second's axis
(`models.test.ts`, the case of the open axes, red). From take 173 the step is told both shafts (`with`), draws
its outline round each axis, and proves before it writes that no axis of the table meets the file.

This step takes a canopy file as it lies, with no Blender and no `bpy`. Round the axis of the named shaft it lays
the cells of the wall's sheet again in small pieces (each cell `cut` by `cut`, in the cell's own surface: no point of
a cell's rim moves, so the sheet stays shut against the cells beside it) and leaves out the pieces inside a ragged
outline round the axis, with small flecks beyond it. The cells the bake left out for this shaft are laid again too,
outside that outline. The outline's size is solved so that the open area stays what it was (`areaOf` of it). The
gaps of the other shafts, the roof, the other wall and every crown stay as they are, point for point.

    python3 pipeline/blender/boardwalk/ragged_gap.py <canopy.glb in> <canopy.glb out> [<tree whose config is read>] [<canopy-gaps.json>]

The numbers are `raggedGap` of `shapes.json` beside this file; the seed is the config's. It prints one line, RAGGED.
"""
import hashlib, json, math, os, struct, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SHAPES = json.load(open(os.path.join(HERE, 'shapes.json'), encoding='utf8'))
STEP = SHAPES['raggedGap']
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1'}
WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

def hash01(ix, iy, seed):
    h = (ix * 374761393 + iy * 668265263 + seed * 362437) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((h ^ (h >> 16)) & 0xFFFFFF) / float(0xFFFFFF)

def noise(x, y, seed):
    """A smooth number from -1 to 1 for a place: the corners of a square net hold numbers of the seed, eased between."""
    ix, iy = math.floor(x), math.floor(y); fx, fy = x - ix, y - iy; u, v = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a, b, c, d = hash01(ix, iy, seed), hash01(ix + 1, iy, seed), hash01(ix, iy + 1, seed), hash01(ix + 1, iy + 1, seed)
    return 2 * ((a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v) - 1

def main(src, out, root, gaps_path):
    cfg = json.load(open(os.path.join(root, 'config', 'showcase.json'), encoding='utf8'))
    seed = int(hashlib.sha256(f"{cfg['seed']}:raggedGap:{STEP['shaft']}".encode()).hexdigest()[:7], 16)
    G = json.load(open(gaps_path, encoding='utf8')); sf = [x for x in G['shafts'] if x['name'] == STEP['shaft']]
    assert len(sf) == 1 and sf[0]['in'] == 'far wall', 'the shaft is read where its gap lies in the far wall'
    sf = sf[0]; H = np.array(sf['gap'], dtype=np.float64); s = np.array(G['sun'], dtype=np.float64); s /= np.linalg.norm(s)
    # The shafts whose cells stand inside this one's reach are named with it: the outline is drawn round each axis, each by its own radius.
    more_sf = [[x for x in G['shafts'] if x['name'] == name] for name in STEP.get('with', [])]
    assert all(len(m) == 1 and m[0]['in'] == 'far wall' for m in more_sf), 'a shaft named with it is read where its gap lies in the far wall'
    SF = [sf] + [m[0] for m in more_sf]; HS = [np.array(x['gap'], dtype=np.float64) for x in SF]; WT = [float(x['radiusM']) / float(sf['radiusM']) for x in SF]
    b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    assert len(g['meshes']) == 1 and len(g['meshes'][0]['primitives']) == 1, 'one mesh of one list of triangles is read'
    pr = g['meshes'][0]['primitives'][0]; views = g['bufferViews']
    def read(i):
        a = g['accessors'][i]; v = views[a['bufferView']]; k = WIDE[a['type']]; assert v.get('byteStride') in (None, 0)
        return np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    names = list(pr['attributes']); assert set(names) <= {'POSITION', 'NORMAL', 'TEXCOORD_0', 'TANGENT', 'COLOR_0'}, names
    A = {name: read(pr['attributes'][name]) for name in names}
    I = read(pr['indices']).reshape(-1, 3).astype(np.int64); P = A['POSITION'].astype(np.float64)
    def offs(c):
        out_ = []
        for Hk in HS:
            d = np.asarray(c, dtype=np.float64) - Hk; d = d - s * (d @ s); out_.append(float(np.linalg.norm(d)))
        return out_
    def off(c): return min(offs(c))
    key = np.round(P * 1000).astype(np.int64); _, weld = np.unique(key, axis=0, return_inverse=True); weld = weld.ravel(); W = weld[I]; count = int(weld.max()) + 1
    e = np.sort(np.concatenate([W[:, [0, 1]], W[:, [1, 2]], W[:, [2, 0]]]), axis=1); ek = e[:, 0] * (count + 2) + e[:, 1]
    _, einv, ecount = np.unique(ek, return_inverse=True, return_counts=True); open_edge = (ecount[einv.ravel()] == 1).reshape(3, -1)
    mid = P[I].mean(axis=1); dm = mid - H; dm = dm - np.outer(dm @ s, s)
    reach = float(STEP['workM']) + 2.5
    near = (np.abs(mid[:, 0] - H[0]) < reach) & (np.abs(mid[:, 2] - H[2]) < 1.5)
    # The cells of the wall's sheet in the columns near the axis: two triangles that share their longest edge, on two uprights of the sheet.
    by_long = {}
    for t in np.where(near)[0]:
        p = P[I[t]]; L = [np.linalg.norm(p[(k + 1) % 3] - p[k]) for k in range(3)]; k = int(np.argmax(L))
        by_long.setdefault(tuple(sorted((int(W[t, k]), int(W[t, (k + 1) % 3])))), []).append((int(t), k))
    cells = []
    for pair in by_long.values():
        if len(pair) != 2: continue
        (ta, ka), (tb, kb) = pair
        r_, p_, q_ = I[ta, (ka + 2) % 3], I[ta, ka], I[ta, (ka + 1) % 3]; t_ = I[tb, (kb + 2) % 3]
        if weld[I[tb, kb]] != weld[q_]: continue        # the second triangle is wound the other way: no cell of the sheet
        v = [int(r_), int(p_), int(t_), int(q_)]; xs = sorted(set(round(float(P[x][0]), 3) for x in v))
        if len(xs) != 2 or len(set(int(weld[x]) for x in v)) != 4: continue   # a cell stands on two uprights; a crown's pair does not
        nq = np.cross(P[v[1]] - P[v[0]], P[v[3]] - P[v[0]])
        if abs(nq[2]) < 0.7 * np.linalg.norm(nq): continue                     # a cell of the roof, not of the wall
        cells.append({'tris': (ta, tb), 'v': v, 'w': frozenset(int(weld[x]) for x in v), 'xs': xs})
    assert cells, 'no cell of the sheet is found near the axis'
    a_point = {}
    for c in cells:
        for x in c['v']: a_point.setdefault(int(weld[x]), x)
    # The sheet's net: each upright's points counted up from its lowest, by the upright's own step. A place of the net with its four points and no cell is a cell the bake left out.
    ups = {}
    for w, x in a_point.items(): ups.setdefault(round(float(P[x][0]), 3), []).append((float(P[x][1]), w))
    cols = sorted(ups); net = {}; at = {}
    for ci, xk in enumerate(cols):
        ys = sorted(ups[xk]); steps = [b2[0] - b1[0] for b1, b2 in zip(ys, ys[1:])]; step = float(np.median(steps)) if steps else 1.0
        for y, w in ys:
            row = int(round((y - ys[0][0]) / step)); assert (ci, row) not in net, 'two points of the sheet at one place of its net'
            net[(ci, row)] = w; at[w] = (ci, row)
    have = set()
    for c in cells:
        places = [at[int(weld[x])] for x in c['v']]; lo_ = (min(a for a, _ in places), min(b_ for _, b_ in places))
        assert sorted(places) == sorted([(lo_[0], lo_[1]), (lo_[0] + 1, lo_[1]), (lo_[0] + 1, lo_[1] + 1), (lo_[0], lo_[1] + 1)]), 'a cell that is no square of the net'
        have.add(lo_)
    rings = []
    for (ci, row) in sorted(net):
        four = [(ci, row), (ci + 1, row), (ci + 1, row + 1), (ci, row + 1)]
        if (ci, row) not in have and all(f in net for f in four): rings.append(tuple(net[f] for f in four))
    ref = cells[0]; rp = P[ref['v']]; ref_n = np.cross(rp[1] - rp[0], rp[3] - rp[0]); rc = rp.mean(axis=0)
    uv_at = {(bool(P[x][0] > rc[0]), bool(P[x][1] > rc[1])): A['TEXCOORD_0'][x].astype(np.float64) for x in ref['v']} if 'TEXCOORD_0' in A else {}
    assert not uv_at or len(uv_at) == 4
    own_rs = [float(x['radiusM']) * (1 + float(SHAPES['canopy']['ragged'])) + 0.05 for x in SF]
    named = set(x['name'] for x in SF)
    def holds_other(q):
        """Does this left-out cell hold the axis of a shaft that is not named to this step? Then it is that shaft's and stays as it is."""
        for x in G['shafts']:
            if x['name'] in named or x['in'] != 'far wall': continue
            gp = np.array(x['gap'], dtype=np.float64)
            if q[:, 0].min() - 1e-6 <= gp[0] <= q[:, 0].max() + 1e-6 and q[:, 1].min() - 1e-6 <= gp[1] <= q[:, 1].max() + 1e-6: return True
        return False
    work = []                                         # each: the four corners in the order of the winding, with what a point bears
    def corner(x): return {name: A[name][x].astype(np.float64) for name in names}
    for c in cells:
        if off(P[c['v']].mean(axis=0)) < float(STEP['workM']): work.append({'q': [corner(x) for x in c['v']], 'was': 'sheet', 'tris': c['tris']})
    own = 0
    for ring in sorted(rings):
        x = [a_point[w] for w in ring]; q = P[x]; mid_q = q.mean(axis=0)
        if all(d_ >= r_ for d_, r_ in zip(offs(mid_q), own_rs)) or holds_other(q): continue   # the gap of another shaft: it stays as it is
        if np.cross(q[1] - q[0], q[3] - q[0]) @ ref_n < 0: x = [x[0], x[3], x[2], x[1]]; q = P[x]
        cs = [corner(v) for v in x]
        for cdict, pt in zip(cs, q):
            if uv_at: cdict['TEXCOORD_0'] = uv_at[(bool(pt[0] > mid_q[0]), bool(pt[1] > mid_q[1]))]
        work.append({'q': cs, 'was': 'gap', 'tris': ()}); own += 1
    assert own >= len(SF), 'fewer cells left out than shafts named: is this file ragged already?'
    # Each cell in small pieces, in its own surface.
    k = int(STEP['cut']); e1, e2 = STEP['everyM']; m1, m2 = STEP['mix']; fl = STEP['flecks']; pieces = []
    def lerp4(q, name, u, v): return q[0][name] * (1 - u) * (1 - v) + q[1][name] * u * (1 - v) + q[2][name] * u * v + q[3][name] * (1 - u) * v
    old_area = 0.0
    for cell in work:
        q = cell['q']
        for i in range(k):
            for j in range(k):
                uvs = ((i / k, j / k), ((i + 1) / k, j / k), ((i + 1) / k, (j + 1) / k), (i / k, (j + 1) / k))
                pts = [lerp4(q, 'POSITION', u, v) for u, v in uvs]; c = (pts[0] + pts[1] + pts[2] + pts[3]) / 4
                area = 0.5 * (np.linalg.norm(np.cross(pts[1] - pts[0], pts[2] - pts[0])) + np.linalg.norm(np.cross(pts[2] - pts[0], pts[3] - pts[0])))
                if cell['was'] == 'gap': old_area += area
                rim = m1 * noise(c[0] / e1, c[1] / e1, seed) + m2 * noise(c[0] / e2 + 9.1, c[1] / e2 + 3.7, seed + 1)
                pieces.append({'cell': cell, 'uvs': uvs, 'd': off(c), 'ds': offs(c), 'rim': rim, 'fleck': noise(c[0] / fl['everyM'] + 31.7, c[1] / fl['everyM'] + 11.3, seed + 2), 'area': area})
    def is_open(pc, r0):
        over = min((d_ - max(float(STEP['coreM']), r0 * w_ * (1 + float(STEP['ragged']) * pc['rim']))) / float(fl['reachM']) for d_, w_ in zip(pc['ds'], WT))
        if over < 0: return True
        return over < 1 and pc['fleck'] > float(fl['from']) + (1 - float(fl['from'])) * over
    want = old_area * float(STEP['areaOf']); lo, hi = 0.05, float(STEP['workM']) - float(fl['reachM']) - 0.3
    for _ in range(40):
        r0 = (lo + hi) / 2; got = sum(pc['area'] for pc in pieces if is_open(pc, r0))
        if got < want: lo = r0
        else: hi = r0
    r0 = (lo + hi) / 2; open_now = [is_open(pc, r0) for pc in pieces]; new_area = sum(pc['area'] for pc, o in zip(pieces, open_now) if o)
    furthest = max(pc['d'] for pc, o in zip(pieces, open_now) if o)
    assert furthest < float(STEP['workM']) - 0.25, 'the outline reaches the rim of the cells laid again'
    assert all(o for pc, o in zip(pieces, open_now) if pc['d'] < float(STEP['coreM'])), 'the axis is not open'
    # The file again: the cells laid again leave it, their pieces that stay come after the points that stay.
    gone = np.zeros(len(I), dtype=bool)
    for cell in work:
        for t in cell['tris']: gone[t] = True
    I2 = I[~gone]; used = np.unique(I2); order = np.full(len(P), -1, dtype=np.int64); order[used] = np.arange(len(used)); I2 = order[I2]
    add = {name: [] for name in names}; tri = []; base = len(used)
    for pc, o in zip(pieces, open_now):
        if o: continue
        q = pc['cell']['q']; at = base + len(add['POSITION'])
        for u, v in pc['uvs']:
            for name in names:
                val = lerp4(q, name, u, v)
                if name == 'NORMAL': val = val / max(1e-12, np.linalg.norm(val))
                if name == 'TANGENT': val = np.concatenate([val[:3] / max(1e-12, np.linalg.norm(val[:3])), [q[0][name][3]]])
                add[name].append(val)
        tri += [[at, at + 1, at + 2], [at, at + 2, at + 3]]
    I2 = np.concatenate([I2, np.array(tri, dtype=np.int64).reshape(-1, 3)]); points = base + len(add['POSITION'])
    blob = bytearray(); new_views = []
    def put(data, target):
        while len(blob) % 4: blob.append(0)
        new_views.append({'buffer': 0, 'byteLength': len(data), 'byteOffset': len(blob), 'target': target}); blob.extend(data); return len(new_views) - 1
    for name in names:
        a = g['accessors'][pr['attributes'][name]]; kind = A[name].dtype
        more = np.array(add[name], dtype=np.float64).reshape(-1, A[name].shape[1])
        if kind.kind == 'u': more = np.clip(np.rint(more), 0, np.iinfo(kind).max)
        arr = np.ascontiguousarray(np.concatenate([A[name][used], more.astype(kind)]))
        a['bufferView'] = put(arr.tobytes(), 34962); a.pop('byteOffset', None); a['count'] = int(len(arr))
        if name == 'POSITION': a['min'] = [float(v) for v in arr.min(axis=0)]; a['max'] = [float(v) for v in arr.max(axis=0)]
    ia = g['accessors'][pr['indices']]; ia['componentType'] = 5123 if points <= 65535 else 5125
    ia['bufferView'] = put(I2.astype(KIND[ia['componentType']]).tobytes(), 34963); ia.pop('byteOffset', None); ia['count'] = int(I2.size)
    assert sorted(x['bufferView'] for x in g['accessors']) == list(range(len(new_views))), 'an accessor of the file is not written again'
    # Proof before the file is written: no axis of the table, followed from the water towards the sun, meets a triangle of the file as it will lie.
    lay = json.load(open(os.path.join(root, 'world', 'layout.json'), encoding='utf8')); water_y = float([a_ for a_ in lay['areas'] if a_.get('unit') == G['unit']][0]['water_level_y'])
    PN = np.concatenate([P[used], np.array(add['POSITION'], dtype=np.float64).reshape(-1, 3)]).astype(np.float32).astype(np.float64); TR = PN[I2]
    A0 = TR[:, 0]; E1 = TR[:, 1] - A0; E2 = TR[:, 2] - A0; hh = np.cross(s, E2); det = (E1 * hh).sum(axis=1); good = np.abs(det) > 1e-12; inv = np.where(good, 1 / np.where(good, det, 1), 0)
    shut = []
    for x in G['shafts']:
        o_ = np.array([x['lands'][0], water_y, x['lands'][1]], dtype=np.float64); q_ = o_ - A0; uu = inv * (q_ * hh).sum(axis=1); qq = np.cross(q_, E1); vv = inv * (qq @ s); tt = inv * (E2 * qq).sum(axis=1)
        if bool((good & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 1e-6)).any()): shut.append(x['name'])
    assert not shut, 'an axis of the table meets the file: %s' % shut
    while len(blob) % 4: blob.append(0)
    g['bufferViews'] = new_views; g['buffers'][0]['byteLength'] = len(blob)
    js = json.dumps(g, separators=(',', ':')).encode('utf8'); js += b' ' * (-len(js) % 4)
    total = 12 + 8 + len(js) + 8 + len(blob)
    open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, total) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(blob)) + b'BIN\0' + bytes(blob))
    print('RAGGED', json.dumps({'shaft': sf['name'], 'gap': sf['gap'], 'with': [x['name'] for x in SF[1:]], 'axesOfTheTableOpen': len(G['shafts']), 'cellsLaidAgain': len(work), 'ofThemLeftOutByTheBake': own, 'otherGapsNearLeftAsTheyAre': len(rings) - own,
                                'piecesACell': k * k, 'pieces': len(pieces), 'piecesOpen': int(sum(open_now)), 'openAreaBeforeM2': round(old_area, 3), 'openAreaNowM2': round(new_area, 3),
                                'outlineM': round(r0, 3), 'openFurthestFromTheAxisM': round(furthest, 3), 'trianglesBefore': int(len(I)), 'trianglesNow': int(len(I2)),
                                'pointsBefore': int(len(P)), 'points': int(points), 'bytes': total, 'seed': seed}))

if __name__ == '__main__':
    root_ = sys.argv[3] if len(sys.argv) > 3 else os.path.abspath(os.path.join(HERE, '..', '..', '..'))
    main(sys.argv[1], sys.argv[2], root_, sys.argv[4] if len(sys.argv) > 4 else os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), 'canopy-gaps.json'))
