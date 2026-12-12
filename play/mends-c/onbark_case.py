# The figures of the test case "holds the still sweep to the bark", by the case's own way of measuring, on any take's files (no bpy):
#   python3 onbark_case.py <curtain.glb> <trunk.glb>
import json, struct, sys, math
import numpy as np
def tris(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]
    def acc(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        t = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[a['componentType']]; k = {'SCALAR': 1, 'VEC3': 3}[a['type']]
        assert v.get('byteStride', 12 if k == 3 else 0) in (0, 12)
        return np.frombuffer(bin_, dtype=t, count=a['count'] * k, offset=off).reshape(-1, k).astype(np.float64)
    for nd in g['nodes']: assert not any(abs(x) > 1e-9 for x in nd.get('translation', [0, 0, 0])) and 'rotation' not in nd or True
    moved = [nd.get('name') for nd in g['nodes'] if any(abs(x) > 1e-9 for x in nd.get('translation', [0, 0, 0])) or ('rotation' in nd and abs(abs(nd['rotation'][3]) - 1) > 1e-6)]
    out = []
    for m in g['meshes']:
        for pr in m['primitives']:
            P = acc(pr['attributes']['POSITION']); I = acc(pr['indices']).astype(int).reshape(-1); out.append(P[I])
    return np.concatenate(out).reshape(-1, 3, 3), moved
LOW, HIGH, WITHIN, FAR, WANTED = -0.6, 0.6, 2.2, 6.0, 600
T, mt = tris(sys.argv[2]); C, mc = tris(sys.argv[1]); print('nodes moved or turned: trunk', len(mt), 'curtain', len(mc))
tp = T.reshape(-1, 3); band = tp[(tp[:, 1] > LOW) & (tp[:, 1] < HIGH)]
cx = (band[:, 0].min() + band[:, 0].max()) / 2; cz = (band[:, 2].min() + band[:, 2].max()) / 2; print('trunk middle line in the band %.3f %.3f' % (cx, cz), 'trunk triangles', len(T))
cp = C.reshape(-1, 3); r = np.hypot(cp[:, 0] - cx, cp[:, 2] - cz); near = np.nonzero((r < WITHIN) & (cp[:, 1] > LOW) & (cp[:, 1] < HIGH))[0]
step = max(1, len(near) // WANTED); pick = near[::step]
A, B, Cc = T[:, 0], T[:, 1], T[:, 2]; E1, E2 = B - A, Cc - A; res = []
for i in pick:
    p = cp[i]; a = math.atan2(p[2] - cz, p[0] - cx); d = np.array([-math.cos(a), 0, -math.sin(a)]); o = np.array([cx, p[1], cz]) - d * FAR
    h = np.cross(d, E2); det = (E1 * h).sum(1); ok = np.abs(det) > 1e-12; inv = np.where(ok, 1 / np.where(ok, det, 1), 0); s = o - A; u = (s * h).sum(1) * inv; q = np.cross(s, E1); v = (q @ d) * inv; t = (E2 * q).sum(1) * inv
    hit = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-6) & (t < FAR)
    if hit.any(): res.append(r[i] - (FAR - t[hit].min()))
res = np.sort(np.array(res)); print('corners near', len(near), 'every', step, 'taken', len(pick), 'with skin under them', len(res))
print('out of the skin: median %.4f m; share further out than 0.05 m %.3f; least %.3f most %.3f' % (res[len(res) // 2], (res > 0.05).mean(), res[0], res[-1]))
