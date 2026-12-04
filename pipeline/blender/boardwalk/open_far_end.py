"""The canopy opened to the far end of the look picture (the lead's note n2260, Dec 4, 2026, 2:11 AM MT, point 3).

MEASURED before this was written (frames of the view at film, each part hidden in turn, compared by code): the dark
pixels in the upper left of the far end are the far wall of the boardwalk's canopy, the upright sheet behind the
temple, seen through the fog; not the gate's far canopy, its moss or the roof tree's leaves.

This step takes a built canopy file and leaves out every triangle whose middle the camera of that view sees inside a
window of its frame, where the picture is pale fog. The window, its ragged rim and the view are not numbers of this
file: they stand in config/showcase.json (units.<unit>.build.openFarEnd); the camera is the layout's. No point of
the file moves, and nothing of world/layout.json. No bpy: the file is read and written as binary glTF by hand.

  python3 pipeline/blender/boardwalk/open_far_end.py <canopy.glb in> <canopy.glb out>
"""
import json, math, os, struct, sys
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
LAY = json.load(open(os.path.join(ROOT, 'world', 'layout.json'), encoding='utf8'))
UNIT = os.path.basename(os.path.dirname(os.path.abspath(__file__)))
OPEN = CFG['units'][UNIT]['build']['openFarEnd']

def camera():
    """The camera of the view the config names: the layout's camera of the picture that view is judged beside."""
    view = CFG['views'][OPEN['view']]; now = CFG['keys'][view['beside']]['now']
    area = [a for a in LAY['areas'] if a['id'] == CFG['units'][view['unit']]['area']][0]
    c = [c for c in area['cameras'] if c['picture'] == now][0]
    p = np.array(c['p'], dtype=np.float64); ahead = np.array(c['look_at'], dtype=np.float64) - p; ahead /= np.linalg.norm(ahead)
    right = np.cross(ahead, [0.0, 1.0, 0.0]); right /= np.linalg.norm(right); up = np.cross(right, ahead)
    return p, ahead, right, up, math.tan(math.radians(c['vfov_deg']) / 2), c['picture_size'][0] / c['picture_size'][1]

def outside(mid, cam):
    """How far outside the window a point of the world is seen, in parts of the frame (0 and less: inside it); far outside where it is behind the camera."""
    p, ahead, right, up, tv, aspect = cam; v = mid - p; depth = v @ ahead
    safe = np.where(depth > 0.1, depth, 1.0)
    fx = 0.5 + (v @ right) / (safe * tv * aspect) / 2; fy = 0.5 - (v @ up) / (safe * tv) / 2
    (a0, a1), (d0, d1) = OPEN['across01'], OPEN['down01']
    e = np.maximum(np.maximum(a0 - fx, fx - a1), np.maximum(d0 - fy, fy - d1))
    return np.where(depth > 0.1, e, 9.0)

def chance(mid):
    """A number from 0 to 1 for a place of the world, the same on every machine: by the metre the place lies in."""
    q = np.floor(mid).astype(np.int64); h = (q[:, 0] * 73856093) ^ (q[:, 1] * 19349663) ^ (q[:, 2] * 83492791)
    return (h % 1000) / 1000.0

def main(src, out):
    b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    views = g['bufferViews']; parts = [bytearray(b[bin0 + v.get('byteOffset', 0): bin0 + v.get('byteOffset', 0) + v['byteLength']]) for v in views]
    cam = camera(); left = 0; total = 0; lo = np.full(3, 1e9); hi = np.full(3, -1e9)
    own = [pr['indices'] for m in g['meshes'] for pr in m['primitives']]; assert len({g['accessors'][i]['bufferView'] for i in own}) == len(own), 'two lists of triangles share one view of the buffer'
    for m in g['meshes']:
        for pr in m['primitives']:
            acc = g['accessors'][pr['attributes']['POSITION']]; assert acc['componentType'] == 5126 and acc['type'] == 'VEC3' and views[acc['bufferView']].get('byteStride', 12) == 12
            P = np.frombuffer(bytes(parts[acc['bufferView']]), dtype='<f4', count=acc['count'] * 3, offset=acc.get('byteOffset', 0)).reshape(-1, 3).astype(np.float64)
            ia = g['accessors'][pr['indices']]; dt = {5123: '<u2', 5125: '<u4'}[ia['componentType']]; assert ia.get('byteOffset', 0) == 0
            I = np.frombuffer(bytes(parts[ia['bufferView']]), dtype=dt, count=ia['count']).reshape(-1, 3)
            mid = P[I].mean(axis=1); e = outside(mid, cam); rim = OPEN['ragged01']
            gone = (e <= 0) | ((e < rim) & (chance(mid) > e / rim))
            total += len(I); left += int(gone.sum())
            if gone.any(): lo = np.minimum(lo, mid[gone].min(axis=0)); hi = np.maximum(hi, mid[gone].max(axis=0))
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
    print('OPEN', json.dumps({'view': OPEN['view'], 'across01': OPEN['across01'], 'down01': OPEN['down01'], 'ragged01': OPEN['ragged01'], 'trianglesLeftOut': left, 'trianglesBefore': total,
                              'trianglesNow': total - left, 'bytes': whole, 'leftOutFrom': [round(float(v), 2) for v in lo], 'leftOutTo': [round(float(v), 2) for v in hi]}))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
