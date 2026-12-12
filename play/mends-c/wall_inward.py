# TRIAL (no bpy): the far wall's sheet of a canopy file, each triangle that faces the sun turned to face into the scene.
# Why: the canopy's surface is one-sided in the file, and the page's shadow map draws of a one-sided surface only the faces turned away from the sun
# (three.js, the shadow side of a front-sided material is its back). A wall cell that faces the sun cuts no light in the page and is not seen from inside.
# A turned triangle gets points of its own (what a point bears copied, its normal turned round, the sign of its tangent turned).
#   python3 wall_inward.py <canopy.glb in> <canopy.glb out> <canopy-gaps.json> <wall z> <half thickness m> [<least y> <sheath m>]
import json, struct, sys
import numpy as np
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1'}; WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
src, out, gp = sys.argv[1:4]; wz, half = float(sys.argv[4]), float(sys.argv[5])
G = json.load(open(gp)); s = np.array(G['sun'], float); s /= np.linalg.norm(s)
b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
assert len(g['meshes']) == 1 and len(g['meshes'][0]['primitives']) == 1
pr = g['meshes'][0]['primitives'][0]
def read(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; k = WIDE[a['type']]; assert v.get('byteStride') in (None, 0)
    return np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
names = list(pr['attributes']); A = {nm: read(pr['attributes'][nm]) for nm in names}; I = read(pr['indices']).reshape(-1, 3).astype(np.int64); P = A['POSITION'].astype(float); T = P[I]
N = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); L = np.maximum(np.linalg.norm(N, axis=1), 1e-12); nn = N / L[:, None]; area = L / 2
wall = (np.abs(T[:, :, 2] - wz) < half).all(axis=1) & (np.abs(nn[:, 2]) > 0.7); turn = wall & (nn @ s > 0)
# The second take (the deputy's note n4396, point 3): with two more numbers, <least y> and <sheath m>, only a sheath round each gap of the wall is turned: the triangles
# whose every corner lies at <least y> or higher and whose middle lies within the gap's radius plus <sheath m> of a gap's middle in the wall's plane. The rest of the wall stays as it lies.
if len(sys.argv) > 7:
    least, sheath = float(sys.argv[6]), float(sys.argv[7]); mid = T.mean(axis=1); gaps_ = [sh for sh in G['shafts'] if abs(sh['gap'][2] - wz) < half]
    close = np.zeros(len(T), bool)
    for sh in gaps_: close |= np.hypot(mid[:, 0] - sh['gap'][0], mid[:, 1] - sh['gap'][1]) <= sh['radiusM'] + sheath
    turn &= close & (T[:, :, 1].min(axis=1) >= least)
    print('SHEATH', json.dumps({'gapsInTheWall': [sh['name'] for sh in gaps_], 'leastY': least, 'sheathM': sheath, 'lowestTurnedY': round(float(T[turn][:, :, 1].min()), 3) if turn.any() else None, 'turnedX': [round(float(T[turn][:, :, 0].min()), 2), round(float(T[turn][:, :, 0].max()), 2)] if turn.any() else None}))
print('TURNED', json.dumps({'trianglesOfTheWall': int(wall.sum()), 'areaM2': round(float(area[wall].sum()), 1), 'facedTheSun': int((wall & (nn @ s > 0)).sum()), 'facedTheSunM2': round(float(area[wall & (nn @ s > 0)].sum()), 1), 'turned': int(turn.sum()), 'turnedM2': round(float(area[turn].sum()), 1), 'facedAwayBefore': int((wall & (nn @ s < 0)).sum())}))
ti = np.where(turn)[0]; old = I[ti]; base = len(P); new_idx = base + np.arange(len(ti) * 3).reshape(-1, 3); flat = old.ravel()
add = {}
for nm in names:
    arr = A[nm][flat].copy()
    if nm == 'NORMAL': arr = (-arr.astype(np.float64)).astype(A[nm].dtype)
    if nm == 'TANGENT': arr = arr.copy(); arr[:, 3] = -arr[:, 3]
    add[nm] = arr
I2 = I.copy(); I2[ti] = new_idx[:, [0, 2, 1]]
used = np.unique(I2); order = np.full(base + len(flat), -1, dtype=np.int64); order[used] = np.arange(len(used)); I2 = order[I2]
blob = bytearray(); views = []
def put(data, target):
    while len(blob) % 4: blob.append(0)
    views.append({'buffer': 0, 'byteLength': len(data), 'byteOffset': len(blob), 'target': target}); blob.extend(data); return len(views) - 1
for nm in names:
    a = g['accessors'][pr['attributes'][nm]]; arr = np.ascontiguousarray(np.concatenate([A[nm], add[nm]])[used]); a['bufferView'] = put(arr.tobytes(), 34962); a.pop('byteOffset', None); a['count'] = int(len(arr))
    if nm == 'POSITION': a['min'] = [float(v) for v in arr.min(axis=0)]; a['max'] = [float(v) for v in arr.max(axis=0)]
ia = g['accessors'][pr['indices']]; ia['componentType'] = 5123 if len(used) <= 65535 else 5125; ia['bufferView'] = put(I2.astype(KIND[ia['componentType']]).tobytes(), 34963); ia.pop('byteOffset', None); ia['count'] = int(I2.size)
assert sorted(x['bufferView'] for x in g['accessors']) == list(range(len(views)))
while len(blob) % 4: blob.append(0)
g['bufferViews'] = views; g['buffers'][0]['byteLength'] = len(blob); js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); total = 12 + 8 + len(js) + 8 + len(blob)
open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, total) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(blob)) + b'BIN\0' + bytes(blob))
print('WRITTEN', json.dumps({'triangles': int(len(I2)), 'points': int(len(used)), 'bytes': total}))
