"""The roof tree thinned to a bare fork before the look picture (the lead's note n2340, Dec 4, 2026, 3:55 AM MT, point 4:
"thin its limbs and leaves to a bare fork, then the thin limbs with moss at the top edge ... toward the look picture's
one clear tree with a pale trunk against open bright fog").

This step takes the built file of the roof tree and leaves out, where the camera of the view the config names sees
them inside a window of its frame: the leaf pieces (all but a share, kept by the metre they lie in), and the small
pieces of bark that carried them (every piece of the bark that hangs together and has no more triangles than the
config says: the twigs of the sprays). The trunk, its foot, the fork and the limbs stay as they were built. The
window, the shares and the names are not numbers of this file: they stand in config/showcase.json
(units.<unit>.build.bareFork); the camera is the layout's. No point of the file moves, and nothing of
world/layout.json. No bpy: the file is read and written as binary glTF by hand.

  python3 pipeline/blender/gate/bare_fork.py <tree.glb in> <tree.glb out>
"""
import json, math, os, struct, sys
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
LAY = json.load(open(os.path.join(ROOT, 'world', 'layout.json'), encoding='utf8'))
UNIT = os.path.basename(os.path.dirname(os.path.abspath(__file__)))
BARE = CFG['units'][UNIT]['build']['bareFork']

def camera():
    """The camera of the view the config names: the layout's camera of the picture that view is judged beside."""
    view = CFG['views'][BARE['view']]; now = CFG['keys'][view['beside']]['now']
    area = [a for a in LAY['areas'] if a['id'] == CFG['units'][view['unit']]['area']][0]
    c = [c for c in area['cameras'] if c['picture'] == now][0]
    p = np.array(c['p'], dtype=np.float64); ahead = np.array(c['look_at'], dtype=np.float64) - p; ahead /= np.linalg.norm(ahead)
    right = np.cross(ahead, [0.0, 1.0, 0.0]); right /= np.linalg.norm(right); up = np.cross(right, ahead)
    return p, ahead, right, up, math.tan(math.radians(c['vfov_deg']) / 2), c['picture_size'][0] / c['picture_size'][1]

def inside(mid, cam):
    """Whether the camera sees a point of the world inside the window of its frame."""
    p, ahead, right, up, tv, aspect = cam; v = mid - p; depth = v @ ahead
    safe = np.where(depth > 0.1, depth, 1.0)
    fx = 0.5 + (v @ right) / (safe * tv * aspect) / 2; fy = 0.5 - (v @ up) / (safe * tv) / 2
    (a0, a1), (d0, d1) = BARE['across01'], BARE['down01']
    return (depth > 0.1) & (fx >= a0) & (fx <= a1) & (fy >= d0) & (fy <= d1)

def chance(mid):
    """A number from 0 to 1 for a place of the world, the same on every machine: by the metre the place lies in."""
    q = np.floor(mid).astype(np.int64); h = (q[:, 0] * 73856093) ^ (q[:, 1] * 19349663) ^ (q[:, 2] * 83492791)
    return (h % 1000) / 1000.0

def pieces(P, I):
    """For every triangle, the number of the piece it hangs together with: points at one place are one point."""
    _, weld = np.unique(np.round(P, 4), axis=0, return_inverse=True); weld = weld.reshape(-1); T = weld[I]; label = np.arange(weld.max() + 1)
    while True:
        low = label[T].min(axis=1); new = label.copy()
        for k in range(3): np.minimum.at(new, T[:, k], low)
        new = new[new]
        if np.array_equal(new, label): break
        label = new
    return label[T[:, 0]]

def main(src, out):
    b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    views = g['bufferViews']; parts = [bytearray(b[bin0 + v.get('byteOffset', 0): bin0 + v.get('byteOffset', 0) + v['byteLength']]) for v in views]
    cam = camera(); told = {}
    own = [pr['indices'] for m in g['meshes'] for pr in m['primitives']]; assert len({g['accessors'][i]['bufferView'] for i in own}) == len(own), 'two lists of triangles share one view of the buffer'
    for m in g['meshes']:
        for pr in m['primitives']:
            name = g['materials'][pr['material']]['name']
            acc = g['accessors'][pr['attributes']['POSITION']]; assert acc['componentType'] == 5126 and acc['type'] == 'VEC3' and views[acc['bufferView']].get('byteStride', 12) == 12
            P = np.frombuffer(bytes(parts[acc['bufferView']]), dtype='<f4', count=acc['count'] * 3, offset=acc.get('byteOffset', 0)).reshape(-1, 3).astype(np.float64)
            ia = g['accessors'][pr['indices']]; dt = {5123: '<u2', 5125: '<u4'}[ia['componentType']]; assert ia.get('byteOffset', 0) == 0
            I = np.frombuffer(bytes(parts[ia['bufferView']]), dtype=dt, count=ia['count']).reshape(-1, 3)
            mid = P[I].mean(axis=1); seen = inside(mid, cam)
            if name == BARE['leaves']:
                gone = seen & (chance(mid) >= BARE['leavesKept01'])
            else:
                piece = pieces(P, I.astype(np.int64)); ids, back, size = np.unique(piece, return_inverse=True, return_counts=True)
                small = size[back] <= BARE['twigsOfAtMostTriangles']
                # A twig goes whole or stays whole: it goes when the middle of the piece is seen inside the window.
                mids = np.zeros((len(ids), 3)); np.add.at(mids, back, mid); mids /= size[:, None]
                gone = small & inside(mids, cam)[back]
                sizes, many = np.unique(size, return_counts=True); told['piecesByTriangles'] = {int(s): int(c) for s, c in zip(sizes, many)}
            told[name] = {'trianglesBefore': int(len(I)), 'leftOut': int(gone.sum()), 'seenInTheWindow': int(seen.sum())}
            kept = I[~gone].astype(dt); parts[ia['bufferView']] = bytearray(kept.tobytes()); ia['count'] = int(kept.size)
    # The file again: every view of the buffer in its order, each at a place that four divides.
    blob = bytearray()
    for v, part in zip(views, parts):
        while len(blob) % 4: blob.append(0)
        v['byteOffset'] = len(blob); v['byteLength'] = len(part); blob += part
    while len(blob) % 4: blob.append(0)
    g['buffers'][0]['byteLength'] = len(blob)
    js = json.dumps(g, separators=(',', ':')).encode('utf8'); js += b' ' * (-len(js) % 4)
    whole = 12 + 8 + len(js) + 8 + len(blob)
    open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, whole) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(blob)) + b'BIN\0' + bytes(blob))
    print('BARE FORK', json.dumps({'view': BARE['view'], 'across01': BARE['across01'], 'down01': BARE['down01'], 'leavesKept01': BARE['leavesKept01'], 'twigsOfAtMostTriangles': BARE['twigsOfAtMostTriangles'],
                                   'bytes': whole, 'triangles': sum(g['accessors'][i]['count'] for i in own) // 3, **told}))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
