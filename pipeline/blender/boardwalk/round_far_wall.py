"""The crowns of the canopy's far wall, rounded where the look picture's camera sees them (the lead's note n3010,
Dec 5, 2026, 9:06 AM MT, point 5: flat triangles against the sky in the look view at the film tier).

MEASURED before this was written (every triangle of the built files through the layout's camera of that view, by
code, and frames of the view at film): of the canopy's file the camera sees the far wall only, 48 m off and more:
crowns of 80 faces whose triangles each fill up to 0.069 % of the frame, what the window of open_far_end.py left of
the crowns it cut (a crown with a hole shows no inside: its faces are one-sided), and a sheet behind them.

This step takes a built canopy file and, of the pieces of which that camera sees a triangle inside its frame:
  - leaves out, whole, each piece with an open edge that holds fewer triangles than a whole crown: what a cut left;
  - cuts each closed crown finer: every triangle into four, `steps` times, the new points set at the mean distance
    of their two ends from the crown's middle and pushed in or out by a share `bump` of it, so the outline bends;
  - leaves the sheet as it is.
No point that was in the file moves, and nothing of world/layout.json. The view and its window stand in
config/showcase.json (units.<unit>.build.openFarEnd); the two numbers of this step stand in shapes.json beside this
file (roundFarWall). After the cut no triangle has its middle inside the window. No bpy: binary glTF by hand.

  python3 pipeline/blender/boardwalk/round_far_wall.py <canopy.glb in> <canopy.glb out>
"""
import json, math, os, struct, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
LAY = json.load(open(os.path.join(ROOT, 'world', 'layout.json'), encoding='utf8'))
UNIT = os.path.basename(HERE)
OPEN = CFG['units'][UNIT]['build']['openFarEnd']
STEP = json.load(open(os.path.join(HERE, 'shapes.json'), encoding='utf8'))['roundFarWall']
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1'}
WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

def camera():
    """The camera of the view the config names: the layout's camera of the picture that view is judged beside."""
    view = CFG['views'][OPEN['view']]; now = CFG['keys'][view['beside']]['now']
    area = [a for a in LAY['areas'] if a['id'] == CFG['units'][view['unit']]['area']][0]
    c = [c for c in area['cameras'] if c['picture'] == now][0]
    p = np.array(c['p'], dtype=np.float64); ahead = np.array(c['look_at'], dtype=np.float64) - p; ahead /= np.linalg.norm(ahead)
    right = np.cross(ahead, [0.0, 1.0, 0.0]); right /= np.linalg.norm(right); up = np.cross(right, ahead)
    return p, ahead, right, up, math.tan(math.radians(c['vfov_deg']) / 2), c['picture_size'][0] / c['picture_size'][1]

def seen(mid, cam):
    """Where the camera sees points of the world: across and down in parts of its frame, and whether before it."""
    p, ahead, right, up, tv, aspect = cam; v = mid - p; depth = v @ ahead; safe = np.where(depth > 0.1, depth, 1.0)
    return 0.5 + (v @ right) / (safe * tv * aspect) / 2, 0.5 - (v @ up) / (safe * tv) / 2, depth > 0.1

def in_window(mid, cam):
    fx, fy, before = seen(mid, cam); (a0, a1), (d0, d1) = OPEN['across01'], OPEN['down01']
    return before & (fx >= a0) & (fx <= a1) & (fy >= d0) & (fy <= d1)

def chance(points):
    """A number from 0 to 1 for a point of the world, the same on every machine: by the millimetre it lies in."""
    q = np.round(points * 1000).astype(np.int64); h = (q[:, 0] * 73856093) ^ (q[:, 1] * 19349663) ^ (q[:, 2] * 83492791)
    h = (h ^ (h >> 13)) * 1274126177
    return ((h ^ (h >> 16)) % 100003) / 100003.0

def pieces(W, count):
    """The piece each welded point belongs to: points joined by a triangle are of one piece."""
    par = np.arange(count)
    def find(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for t in W:
        a, b, c = find(t[0]), find(t[1]), find(t[2]); par[b] = a; par[c] = a
    return np.array([find(x) for x in range(count)])

def main(src, out):
    b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    assert len(g['meshes']) == 1 and len(g['meshes'][0]['primitives']) == 1, 'one mesh of one list of triangles is read'
    pr = g['meshes'][0]['primitives'][0]; views = g['bufferViews']
    def read(i):
        a = g['accessors'][i]; v = views[a['bufferView']]; k = WIDE[a['type']]; assert v.get('byteStride') in (None, 0)
        return np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    names = list(pr['attributes']); assert set(names) <= {'POSITION', 'NORMAL', 'TEXCOORD_0', 'TANGENT', 'COLOR_0'}, names
    A = {name: read(pr['attributes'][name]).astype(np.float64) for name in names}
    I = read(pr['indices']).reshape(-1, 3).astype(np.int64); P = A['POSITION']; cam = camera()
    key = np.round(P * 1000).astype(np.int64); _, weld = np.unique(key, axis=0, return_inverse=True); weld = weld.ravel(); W = weld[I]
    piece = pieces(W, int(weld.max()) + 1)[W[:, 0]]
    # Open edges: an edge of welded points that one triangle alone holds.
    e = np.sort(np.concatenate([W[:, [0, 1]], W[:, [1, 2]], W[:, [2, 0]]]), axis=1); ek = e[:, 0] * (int(weld.max()) + 2) + e[:, 1]
    _, einv, ecount = np.unique(ek, return_inverse=True, return_counts=True); open_tri = (ecount[einv.ravel()] == 1).reshape(3, -1).any(axis=0)
    fx, fy, before = seen(P[I].mean(axis=1), cam); in_frame = before & (fx >= 0) & (fx <= 1) & (fy >= 0) & (fy <= 1)
    ids, first = np.unique(piece, return_index=True)
    size = {int(i): int((piece == i).sum()) for i in ids}; is_open = {int(i): bool(open_tri[piece == i].any()) for i in ids}
    whole = max(s for i, s in size.items() if not is_open[i])
    shown = sorted({int(i) for i in piece[in_frame]})
    cut = [i for i in shown if is_open[i] and size[i] < whole]; crowns = [i for i in shown if not is_open[i]]; sheets = [i for i in shown if is_open[i] and size[i] >= whole]
    keep = ~np.isin(piece, cut + crowns); tris = [I[keep]]; add = {name: [] for name in names}; base = len(P); made = 0
    for i in crowns:
        T = I[piece == i]; pts = np.unique(weld[T.ravel()]); mid = np.array([P[weld == w][0] for w in pts]).mean(axis=0)
        for _ in range(int(STEP['steps'])):
            pairs = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), axis=1); uniq, inv = np.unique(pairs, axis=0, return_inverse=True); inv = inv.ravel()
            def at(name, idx):
                return np.where(idx[:, None] < base, A[name][np.minimum(idx, base - 1)], np.concatenate(add[name] + [np.zeros((1, A[name].shape[1]))])[np.maximum(idx - base, 0)])
            new = {name: (at(name, uniq[:, 0]) + at(name, uniq[:, 1])) / 2 for name in names}
            pa, pb = at('POSITION', uniq[:, 0]) - mid, at('POSITION', uniq[:, 1]) - mid
            way = new['POSITION'] - mid; way /= np.linalg.norm(way, axis=1)[:, None]
            far = (np.linalg.norm(pa, axis=1) + np.linalg.norm(pb, axis=1)) / 2
            far = far * (1 + float(STEP['bump']) * (2 * chance(np.round(new['POSITION'], 3)) - 1))
            new['POSITION'] = mid + way * far[:, None]
            if 'TANGENT' in new: new['TANGENT'][:, 3] = at('TANGENT', uniq[:, 0])[:, 3]
            start = base + sum(len(x) for x in add['POSITION'])
            for name in names: add[name].append(new[name])
            m = start + inv.reshape(3, -1)  # the middles of the edges 0-1, 1-2, 2-0 of each triangle
            T = np.concatenate([np.stack([T[:, 0], m[0], m[2]], 1), np.stack([m[0], T[:, 1], m[1]], 1), np.stack([m[2], m[1], T[:, 2]], 1), np.stack([m[0], m[1], m[2]], 1)])
        tris.append(T); made += len(T)
    full = {name: np.concatenate([A[name]] + add[name]) for name in names}; I2 = np.concatenate(tris)
    # No triangle with its middle inside the window, as before.
    inside = in_window(full['POSITION'][I2].mean(axis=1), cam); I2 = I2[~inside]
    # Normals of the rounded crowns: each point looks the way the faces round it look, weighed by their size.
    used = np.unique(I2); again = np.zeros(len(full['POSITION']), dtype=bool); again[np.unique(np.concatenate(tris[1:]))] = True if len(tris) > 1 else False
    if 'NORMAL' in full and again.any():
        Pf = full['POSITION']; k2 = np.round(Pf * 1000).astype(np.int64); _, w2 = np.unique(k2, axis=0, return_inverse=True); w2 = w2.ravel()
        Tc = np.concatenate(tris[1:]); fn = np.cross(Pf[Tc[:, 1]] - Pf[Tc[:, 0]], Pf[Tc[:, 2]] - Pf[Tc[:, 0]]); acc = np.zeros((int(w2.max()) + 1, 3))
        for c in range(3): np.add.at(acc, w2[Tc[:, c]], fn)
        nn = acc[w2]; ln = np.linalg.norm(nn, axis=1); ok = again & (ln > 1e-12); full['NORMAL'][ok] = nn[ok] / ln[ok][:, None]
        if 'TANGENT' in full:
            t = full['TANGENT'][ok, :3]; nrm = full['NORMAL'][ok]; t = t - nrm * (t * nrm).sum(axis=1)[:, None]; lt = np.linalg.norm(t, axis=1); lt[lt < 1e-9] = 1.0; full['TANGENT'][ok, :3] = t / lt[:, None]
    # The file again: the points in use only, in their order.
    order = np.full(len(full['POSITION']), -1, dtype=np.int64); order[used] = np.arange(len(used)); I2 = order[I2]
    blob = bytearray(); new_views = []
    def put(data, target):
        while len(blob) % 4: blob.append(0)
        new_views.append({'buffer': 0, 'byteLength': len(data), 'byteOffset': len(blob), 'target': target}); blob.extend(data); return len(new_views) - 1
    for name in names:
        a = g['accessors'][pr['attributes'][name]]; kind = KIND[a['componentType']]; data = full[name][used]
        if a['componentType'] != 5126: data = np.clip(np.round(data), 0, np.iinfo(np.dtype(kind)).max)
        arr = data.astype(kind); a['bufferView'] = put(arr.tobytes(), 34962); a.pop('byteOffset', None); a['count'] = int(len(arr))
        if name == 'POSITION': a['min'] = [float(v) for v in arr.min(axis=0)]; a['max'] = [float(v) for v in arr.max(axis=0)]
    ia = g['accessors'][pr['indices']]; ia['componentType'] = 5123 if len(used) <= 65535 else 5125
    ia['bufferView'] = put(I2.astype(KIND[ia['componentType']]).tobytes(), 34963); ia.pop('byteOffset', None); ia['count'] = int(I2.size)
    assert sorted(x['bufferView'] for x in g['accessors']) == list(range(len(new_views))), 'an accessor of the file is not written again'
    while len(blob) % 4: blob.append(0)
    g['bufferViews'] = new_views; g['buffers'][0]['byteLength'] = len(blob)
    js = json.dumps(g, separators=(',', ':')).encode('utf8'); js += b' ' * (-len(js) % 4)
    total = 12 + 8 + len(js) + 8 + len(blob)
    open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, total) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(blob)) + b'BIN\0' + bytes(blob))
    print('ROUND', json.dumps({'view': OPEN['view'], 'steps': STEP['steps'], 'bump': STEP['bump'], 'piecesSeen': len(shown), 'aWholeCrownHolds': whole,
                               'cutPiecesLeftOut': len(cut), 'theirTriangles': int(sum(size[i] for i in cut)), 'crownsRounded': len(crowns), 'theirTrianglesBefore': int(sum(size[i] for i in crowns)),
                               'theirTrianglesNow': made, 'sheetsLeft': len(sheets), 'insideTheWindowLeftOut': int(inside.sum()), 'trianglesBefore': int(len(I)), 'trianglesNow': int(len(I2)),
                               'points': int(len(used)), 'bytes': total}))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
