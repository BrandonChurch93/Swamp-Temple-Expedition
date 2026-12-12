# Where the sun reaches the water through one file's triangles, on a level net (no bpy): '.' open to the sun, '#' shaded by the file.
#   python3 sun_map.py <file.glb> <canopy-gaps.json> <water y> x0 x1 z0 z1 step      (rows: z from z0 at the top; columns: x from x0 at the left)
import json, struct, sys
import numpy as np
def tris(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]
    def acc(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        t = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[a['componentType']]; k = {'SCALAR': 1, 'VEC3': 3}[a['type']]
        return np.frombuffer(bin_, dtype=t, count=a['count'] * k, offset=off).reshape(-1, k).astype(np.float64)
    return np.concatenate([acc(pr['attributes']['POSITION'])[acc(pr['indices']).astype(int).reshape(-1)] for m in g['meshes'] for pr in m['primitives']]).reshape(-1, 3, 3)
T = tris(sys.argv[1]); G = json.load(open(sys.argv[2])); wy, x0, x1, z0, z1, step = map(float, sys.argv[3:9]); sun = np.array(G['sun'], float); sun /= np.linalg.norm(sun)
A = T[:, 0]; E1 = T[:, 1] - A; E2 = T[:, 2] - A; h = np.cross(sun, E2); det = (E1 * h).sum(1); ok = np.abs(det) > 1e-12; inv = np.where(ok, 1 / np.where(ok, det, 1), 0)
A, E1, E2, h, inv = A[ok], E1[ok], E2[ok], h[ok], inv[ok]; k = 0
print('bounds of the file', T.reshape(-1, 3).min(0).round(2), T.reshape(-1, 3).max(0).round(2), 'shafts', [(s['name'], s['lands']) for s in G['shafts']])
for z in np.arange(z0, z1 + 1e-9, step):
    row = ''
    for x in np.arange(x0, x1 + 1e-9, step):
        s = np.array([x, wy, z]) - A; u = (s * h).sum(1) * inv; q = np.cross(s, E1); v = (q @ sun) * inv; t = (E2 * q).sum(1) * inv
        o = not ((u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-6)).any(); k += o; row += '.' if o else '#'
    print('%6.2f %s' % (z, row))
print('open points', k)
