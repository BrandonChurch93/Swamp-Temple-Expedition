# Where a shaft's sun patch on the water falls in the frame of a layout camera, by code (no mark on any picture):
#   python3 gap_frame.py <canopy.glb> <canopy-gaps.json> <shaft> <water y> <half m> <step m> <area index> <camera index> <layout.json>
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
cam = json.load(open(sys.argv[9]))['areas'][int(sys.argv[7])]['cameras'][int(sys.argv[8])]
sun = np.array(G['sun'], float); sun /= np.linalg.norm(sun); gap = np.array(sh['gap'], float)
mid = T.mean(1); T = T[np.linalg.norm(mid - gap, axis=1) < half * 3 + 3]; A = T[:, 0]; E1 = T[:, 1] - A; E2 = T[:, 2] - A; h = np.cross(sun, E2); det = (E1 * h).sum(1); ok = np.abs(det) > 1e-12; inv = np.where(ok, 1 / np.where(ok, det, 1), 0)
n = int(round(half / step)); open_ = np.zeros((2 * n + 1, 2 * n + 1), bool)
for i in range(-n, n + 1):
    for j in range(-n, n + 1):
        o = np.array([sh['lands'][0] + i * step, wy, sh['lands'][1] + j * step]); s = o - A; u = (s * h).sum(1) * inv; q = np.cross(s, E1); v = (q @ sun) * inv; t = (E2 * q).sum(1) * inv
        open_[i + n, j + n] = not (ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-6)).any()
# The patch: the open points joined to the landing.
seen = np.zeros_like(open_); todo = [(n, n)] if open_[n, n] else []
while todo:
    i, j = todo.pop()
    if i < 0 or j < 0 or i > 2 * n or j > 2 * n or seen[i, j] or not open_[i, j]: continue
    seen[i, j] = True; todo += [(i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)]
P = np.array(cam['p'], float); f = np.array(cam['look_at'], float) - P; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); up = np.cross(r, f)
W_, H_ = cam['picture_size']; k = (H_ / 2) / math.tan(math.radians(cam['vfov_deg']) / 2); px = []
for i, j in zip(*np.nonzero(seen)):
    d = np.array([sh['lands'][0] + (i - n) * step, wy, sh['lands'][1] + (j - n) * step]) - P; z = d @ f
    if z > 0.1: px.append((W_ / 2 + (d @ r) / z * k, H_ / 2 - (d @ up) / z * k, z))
px = np.array(px); inside = (px[:, 0] >= 0) & (px[:, 0] < W_) & (px[:, 1] >= 0) & (px[:, 1] < H_)
print('camera', cam['scene'], 'patch points', int(seen.sum()), 'in front', len(px), 'inside the frame', int(inside.sum()))
if inside.any():
    q = px[inside]; print('in the frame: x %.0f..%.0f, y %.0f..%.0f px of %d x %d; metres from the camera %.1f..%.1f' % (q[:, 0].min(), q[:, 0].max(), q[:, 1].min(), q[:, 1].max(), W_, H_, q[:, 2].min(), q[:, 2].max()))
d = np.array([sh['lands'][0], wy, sh['lands'][1]]) - P; z = d @ f; print('the landing itself: x %.0f, y %.0f px, %.1f m' % (W_ / 2 + (d @ r) / z * k, H_ / 2 - (d @ up) / z * k, z))
