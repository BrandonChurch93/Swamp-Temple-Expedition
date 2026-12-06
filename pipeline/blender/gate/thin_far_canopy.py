"""The far canopy's leaf pieces, left out where a judged camera sees them from near (take 7 of the far canopy).

MEASURED before this was written (every triangle of the laid file through the layout's camera of the gate's test
view, by code, and a frame of that view at film beside its approved picture): in the upper left of the gate's
frame the camera sees leaf pieces of the far canopy 27 to 39 m off, each a flat four-cornered piece about 0.9 m
along its edge, where they draw as flat grey shards on the sky. The gate's approved picture has fog, trunks and
hanging moss there, and no leaf.

This step takes the far canopy's file and leaves out each leaf piece (the points one triangle joins to another are
of one piece) of which the camera of one of the named views sees a corner inside its frame nearer than that view's
distance. The boughs and every other leaf piece stay; no point that stays moves, and nothing of world/layout.json.
The views and their distances stand in shapes.json beside this file (thinFarCanopy); each view's name must be one
of the config's views, and its camera is the layout's camera of the picture that view is judged beside. The far
canopy is also judged at the far end of another view (thinFarCanopy.judgedAlsoIn): the step prints how many of the
pieces it leaves out that view's camera had in its frame, and where. No bpy: binary glTF by hand.

  python3 pipeline/blender/gate/thin_far_canopy.py <far-canopy.glb in> <far-canopy.glb out> [<tree whose config and layout are read>]
"""
import json, math, os, struct, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SHAPES = json.load(open(os.path.join(HERE, 'shapes.json'), encoding='utf8'))
STEP = SHAPES['thinFarCanopy']; LEAF = SHAPES['farCanopy']['material']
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
    assert len(g['buffers']) == 1 and 'images' not in g, 'one buffer and no picture inside is read'
    views = g['bufferViews']
    def read(i):
        a = g['accessors'][i]; v = views[a['bufferView']]; k = WIDE[a['type']]; assert v.get('byteStride') in (None, 0)
        return np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    data = [read(i) for i in range(len(g['accessors']))]; target = [views[a['bufferView']].get('target') for a in g['accessors']]
    leafy = [pr for mesh in g['meshes'] for pr in mesh['primitives'] if g['materials'][pr['material']]['name'] == LEAF]
    assert len(leafy) == 1, 'one list of triangles wears ' + LEAF
    pr = leafy[0]; names = list(pr['attributes']); assert set(names) <= {'POSITION', 'NORMAL', 'TEXCOORD_0', 'TANGENT', 'COLOR_0'}, names
    I = data[pr['indices']].reshape(-1, 3).astype(np.int64); P = data[pr['attributes']['POSITION']].astype(np.float64)
    key = np.round(P * 1000).astype(np.int64); _, weld = np.unique(key, axis=0, return_inverse=True); weld = weld.ravel(); W = weld[I]; count = int(weld.max()) + 1
    of_welded = pieces(W, count); of_point = of_welded[weld]; of_tri = of_welded[W[:, 0]]; all_pieces = int(len(np.unique(of_tri)))
    gone = set(); by_view = {}
    for row in STEP['views']:
        fx, fy, depth = seen(P, camera(cfg, lay, row['view'])); inside = (depth > 0.1) & (fx >= 0) & (fx <= 1) & (fy >= 0) & (fy <= 1)
        near = inside & (depth < float(row['nearerThanM'])); mine = set(int(i) for i in np.unique(of_point[near]))
        bands = {}
        for d in depth[inside]: bands[int(d // 10) * 10] = bands.get(int(d // 10) * 10, 0) + 1
        by_view[row['view']] = {'piecesInFrame': int(len(np.unique(of_point[inside]))), 'piecesNear': len(mine), 'nearestM': round(float(depth[inside].min()), 1) if inside.any() else None,
                                'cornersInFrameByTenM': {str(k): bands[k] for k in sorted(bands)}}
        gone |= mine
    gone_list = sorted(gone); out_point = np.isin(of_point, gone_list); out_tri = np.isin(of_tri, gone_list)
    also = {}
    for name in STEP.get('judgedAlsoIn', []):
        fx, fy, depth = seen(P, camera(cfg, lay, name)); inside = (depth > 0.1) & (fx >= 0) & (fx <= 1) & (fy >= 0) & (fy <= 1); lost = inside & out_point
        also[name] = {'piecesInFrame': int(len(np.unique(of_point[inside]))), 'ofThemLeftOut': int(len(np.unique(of_point[lost]))),
                      'leftOutAcross': [round(float(fx[lost].min()), 3), round(float(fx[lost].max()), 3)] if lost.any() else None,
                      'leftOutDown': [round(float(fy[lost].min()), 3), round(float(fy[lost].max()), 3)] if lost.any() else None,
                      'leftOutOffM': [round(float(depth[lost].min()), 1), round(float(depth[lost].max()), 1)] if lost.any() else None}
    lo = P[out_point].min(axis=0) if out_point.any() else np.zeros(3); hi = P[out_point].max(axis=0) if out_point.any() else np.zeros(3)
    # The leaf's list again: the points in use only, in their order; no value of a point that stays is changed.
    I2 = I[~out_tri]; used = np.unique(I2); order = np.full(len(P), -1, dtype=np.int64); order[used] = np.arange(len(used)); I2 = order[I2]
    for name in names:
        i = pr['attributes'][name]; data[i] = np.ascontiguousarray(data[i][used]); g['accessors'][i]['count'] = int(len(used))
        if name == 'POSITION': g['accessors'][i]['min'] = [float(v) for v in data[i].min(axis=0)]; g['accessors'][i]['max'] = [float(v) for v in data[i].max(axis=0)]
    ia = g['accessors'][pr['indices']]; ia['componentType'] = 5123 if len(used) <= 65535 else 5125
    data[pr['indices']] = I2.astype(KIND[ia['componentType']]).reshape(-1, 1); ia['count'] = int(I2.size)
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
    every = sum(int(g['accessors'][p_['indices']]['count']) // 3 for mesh in g['meshes'] for p_ in mesh['primitives'])
    print('THIN', json.dumps({'views': STEP['views'], 'byView': by_view, 'judgedAlsoIn': also, 'leafPiecesBefore': all_pieces, 'leafPiecesLeftOut': len(gone), 'theirTriangles': int(out_tri.sum()),
                              'leafTrianglesBefore': int(len(I)), 'leafTrianglesNow': int(len(I2)), 'leafPoints': int(len(used)), 'trianglesOfTheFile': every, 'bytes': total,
                              'leftOutFrom': [round(float(v), 2) for v in lo], 'leftOutTo': [round(float(v), 2) for v in hi]}))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else os.path.abspath(os.path.join(HERE, '..', '..', '..')))
