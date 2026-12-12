# How ragged the rim of a shaft's gap is, by rays along the sun on a level net round the shaft's axis (no bpy):
#   python3 gap_rim.py <canopy.glb> <canopy-gaps.json> <shaft> <water y> <half m> <step m>
import json, struct, sys, math
import numpy as np
def tris(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]
    def acc(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        t = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[a['componentType']]; k = {'SCALAR': 1, 'VEC3': 3}[a['type']]
        return np.frombuffer(bin_, dtype=t, count=a['count'] * k, offset=off).reshape(-1, k).astype(np.float64)
    return np.concatenate([acc(pr['attributes']['POSITION'])[acc(pr['indices']).astype(int).reshape(-1)] for m in g['meshes'] for pr in m['primitives']]).reshape(-1, 3, 3)
T = tris(sys.argv[1]); G = json.load(open(sys.argv[2])); sh = [s for s in G['shafts'] if s['name'] == sys.argv[3]][0]; wy, half, step = map(float, sys.argv[4:7])
sun = np.array(G['sun'], float); sun /= np.linalg.norm(sun); gap = np.array(sh['gap'], float)
mid = T.mean(1); T = T[np.linalg.norm(mid - gap, axis=1) < half * 3 + 3]; A = T[:, 0]; E1 = T[:, 1] - A; E2 = T[:, 2] - A; h = np.cross(sun, E2); det = (E1 * h).sum(1); ok = np.abs(det) > 1e-12; inv = np.where(ok, 1 / np.where(ok, det, 1), 0)
n = int(round(half / step)); open_ = np.zeros((2 * n + 1, 2 * n + 1), bool)
for i in range(-n, n + 1):
    for j in range(-n, n + 1):
        o = np.array([sh['lands'][0] + i * step, wy, sh['lands'][1] + j * step]); s = o - A; u = (s * h).sum(1) * inv; q = np.cross(s, E1); v = (q @ sun) * inv; t = (E2 * q).sum(1) * inv
        open_[i + n, j + n] = not (ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-6)).any()
rim = int((open_[1:, :] != open_[:-1, :]).sum() + (open_[:, 1:] != open_[:, :-1]).sum()); k = int(open_.sum())
print('triangles near', len(T), 'net', 2 * n + 1, 'by', 2 * n + 1, 'step', step, 'open', k, 'rim edges', rim, 'rim edges for each open point %.3f' % (rim / max(1, k)), 'rim2/open %.1f' % (rim * rim / max(1, k)))
for row in open_.T[::-1]: print(''.join('.' if c else '#' for c in row))
