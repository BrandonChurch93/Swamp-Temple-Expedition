"""The crowns of the canopy's walls, left out where a judged camera of the way in sees them from near (take 116).

MEASURED before this was written (every triangle of the laid canopy file through the layout's cameras of the views,
by code, and frames of those views at film beside their approved pictures): the camera of the gate's test view sees
four crowns of the far wall 17.5 to 20.2 m off, at its right edge, where they draw as smooth dark lumps floating
beside the temple front; the camera of the crossing's test view sees 22 of them 41 to 45 m off, left and right of
the temple, where they draw as pale slabs in rows. The approved pictures have fog, trunks and hanging moss there,
and no leaf mass. The sheet behind the crowns is drawn from outside only (the cameras see none of its faces), so
what closes the canopy against the sun stays as it is.

This step takes a canopy file and leaves out, whole, each closed piece (a crown) of which the camera of one of the
named views sees a triangle inside its frame nearer than that view's distance. The sheets and every other crown
stay; no point that stays moves, and nothing of world/layout.json. The views and their distances stand in
shapes.json beside this file (thinFarWall); each view's name must be one of the config's views, and its camera is
the layout's camera of the picture that view is judged beside. No bpy: binary glTF by hand.

  python3 pipeline/blender/boardwalk/thin_far_wall.py <canopy.glb in> <canopy.glb out> [<tree whose config and layout are read>]
"""
import json, math, os, struct, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
STEP = json.load(open(os.path.join(HERE, 'shapes.json'), encoding='utf8'))['thinFarWall']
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

def seen(mid, cam):
    """Where the camera sees points of the world: across and down in parts of its frame, and how far before it."""
    p, ahead, right, up, tv, aspect = cam; v = mid - p; depth = v @ ahead; safe = np.where(depth > 0.1, depth, 1.0)
    return 0.5 + (v @ right) / (safe * tv * aspect) / 2, 0.5 - (v @ up) / (safe * tv) / 2, depth

def pieces(W, count):
    """The piece each welded point belongs to: points joined by a triangle are of one piece."""
    par = np.arange(count)
    def find(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for t in W:
        a = find(t[0]); par[find(t[1])] = a; par[find(t[2])] = a
    return np.array([find(x) for x in range(count)])

def main(src, out, root):
    cfg = json.load(open(os.path.join(root, 'config', 'showcase.json'), encoding='utf8'))
    lay = json.load(open(os.path.join(root, cfg['world']['layout']['path']), encoding='utf8'))
    b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    assert len(g['meshes']) == 1 and len(g['meshes'][0]['primitives']) == 1, 'one mesh of one list of triangles is read'
    pr = g['meshes'][0]['primitives'][0]; views = g['bufferViews']
    def read(i):
        a = g['accessors'][i]; v = views[a['bufferView']]; k = WIDE[a['type']]; assert v.get('byteStride') in (None, 0)
        return np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    names = list(pr['attributes']); assert set(names) <= {'POSITION', 'NORMAL', 'TEXCOORD_0', 'TANGENT', 'COLOR_0'}, names
    A = {name: read(pr['attributes'][name]) for name in names}
    I = read(pr['indices']).reshape(-1, 3).astype(np.int64); P = A['POSITION'].astype(np.float64)
    key = np.round(P * 1000).astype(np.int64); _, weld = np.unique(key, axis=0, return_inverse=True); weld = weld.ravel(); W = weld[I]; count = int(weld.max()) + 1
    piece = pieces(W, count)[W[:, 0]]
    # Open edges: an edge of welded points that one triangle alone holds. A piece without one is a closed crown.
    e = np.sort(np.concatenate([W[:, [0, 1]], W[:, [1, 2]], W[:, [2, 0]]]), axis=1); ek = e[:, 0] * (count + 2) + e[:, 1]
    _, einv, ecount = np.unique(ek, return_inverse=True, return_counts=True); open_tri = (ecount[einv.ravel()] == 1).reshape(3, -1).any(axis=0)
    open_pieces = set(int(i) for i in np.unique(piece[open_tri])); mid = P[I].mean(axis=1)
    gone = set(); by_view = {}
    for row in STEP['views']:
        fx, fy, depth = seen(mid, camera(cfg, lay, row['view']))
        near = (depth > 0.1) & (depth < float(row['nearerThanM'])) & (fx >= 0) & (fx <= 1) & (fy >= 0) & (fy <= 1)
        mine = sorted(set(int(i) for i in np.unique(piece[near])) - open_pieces); by_view[row['view']] = len(mine); gone |= set(mine)
    out_tri = np.isin(piece, sorted(gone)); I2 = I[~out_tri]
    lo = P[I[out_tri]].reshape(-1, 3).min(axis=0) if out_tri.any() else np.zeros(3); hi = P[I[out_tri]].reshape(-1, 3).max(axis=0) if out_tri.any() else np.zeros(3)
    # The file again: the points in use only, in their order; no value of a point that stays is changed.
    used = np.unique(I2); order = np.full(len(P), -1, dtype=np.int64); order[used] = np.arange(len(used)); I2 = order[I2]
    blob = bytearray(); new_views = []
    def put(data, target):
        while len(blob) % 4: blob.append(0)
        new_views.append({'buffer': 0, 'byteLength': len(data), 'byteOffset': len(blob), 'target': target}); blob.extend(data); return len(new_views) - 1
    for name in names:
        a = g['accessors'][pr['attributes'][name]]; arr = np.ascontiguousarray(A[name][used])
        a['bufferView'] = put(arr.tobytes(), 34962); a.pop('byteOffset', None); a['count'] = int(len(arr))
        if name == 'POSITION': a['min'] = [float(v) for v in arr.min(axis=0)]; a['max'] = [float(v) for v in arr.max(axis=0)]
    ia = g['accessors'][pr['indices']]; ia['componentType'] = 5123 if len(used) <= 65535 else 5125
    ia['bufferView'] = put(I2.astype(KIND[ia['componentType']]).tobytes(), 34963); ia.pop('byteOffset', None); ia['count'] = int(I2.size)
    assert sorted(x['bufferView'] for x in g['accessors']) == list(range(len(new_views))), 'an accessor of the file is not written again'
    while len(blob) % 4: blob.append(0)
    g['bufferViews'] = new_views; g['buffers'][0]['byteLength'] = len(blob)
    js = json.dumps(g, separators=(',', ':')).encode('utf8'); js += b' ' * (-len(js) % 4)
    total = 12 + 8 + len(js) + 8 + len(blob)
    open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, total) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(blob)) + b'BIN\0' + bytes(blob))
    print('THIN', json.dumps({'views': STEP['views'], 'crownsSeenNearByView': by_view, 'crownsLeftOut': len(gone), 'theirTriangles': int(out_tri.sum()),
                              'piecesBefore': int(len(np.unique(piece))), 'openPiecesLeft': len(open_pieces), 'trianglesBefore': int(len(I)), 'trianglesNow': int(len(I2)),
                              'points': int(len(used)), 'bytes': total, 'leftOutFrom': [round(float(v), 2) for v in lo], 'leftOutTo': [round(float(v), 2) for v in hi]}))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else os.path.abspath(os.path.join(HERE, '..', '..', '..')))
