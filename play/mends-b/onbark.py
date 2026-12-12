# How the curtain's still sweep lies on its trunk, by code on the laid files (no bpy): for corners of the curtain's file near the trunk, the trunk's skin is met by a ray
# toward the trunk's upright middle line at the corner's own height and way round; printed: how far the corners stand out of (+) or in (-) that skin, by parts of the way round.
#   python3 onbark.py <curtain.glb> <trunk.glb> <cx> <cz> <yLow> <yHigh> <within m>
import json, struct, sys, math
import numpy as np
def read(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]
    def acc(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        t = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[a['componentType']]; k = {'SCALAR': 1, 'VEC3': 3, 'VEC2': 2, 'VEC4': 4}[a['type']]
        return np.frombuffer(bin_, dtype=t, count=a['count'] * k, offset=off).reshape(-1, k).astype(np.float64)
    out = []
    def walk(ni, T):
        nd = g['nodes'][ni]; t = np.array(nd.get('translation', [0, 0, 0]), float)
        assert 'rotation' not in nd or abs(abs(nd['rotation'][3]) - 1) < 1e-6, 'a turned node: not handled here'
        T2 = T + t
        if 'mesh' in nd:
            for pr in g['meshes'][nd['mesh']]['primitives']:
                P = acc(pr['attributes']['POSITION']) + T2; I = acc(pr['indices']).astype(int).reshape(-1, 3); out.append((nd.get('name'), g['materials'][pr['material']]['name'], P, I))
        for c in nd.get('children', []): walk(c, T2)
    for r in g['scenes'][0]['nodes']: walk(r, np.zeros(3))
    return out
cur, trk = sys.argv[1], sys.argv[2]; cx, cz, y0, y1, within = map(float, sys.argv[3:8])
T = read(trk); tri = np.concatenate([P[I] for _, _, P, I in T]); A, B, C = tri[:, 0], tri[:, 1], tri[:, 2]; E1, E2 = B - A, C - A
pts = np.concatenate([P for nm, m, P, I in read(cur) if 'still' in (nm or '') or True])
r = np.hypot(pts[:, 0] - cx, pts[:, 2] - cz); keep = (r < within) & (pts[:, 1] > y0) & (pts[:, 1] < y1); pts = pts[keep]; r = r[keep]
rng = np.random.default_rng(7); pick = rng.choice(len(pts), size=min(1500, len(pts)), replace=False); far = 6.0; res = []
for i in pick:
    p = pts[i]; a = math.atan2(p[2] - cz, p[0] - cx); d = np.array([-math.cos(a), 0, -math.sin(a)]); o = np.array([cx, p[1], cz]) - d * far
    h = np.cross(d, E2); det = (E1 * h).sum(1); ok = np.abs(det) > 1e-12; inv = np.where(ok, 1 / np.where(ok, det, 1), 0); s = o - A; u = (s * h).sum(1) * inv; q = np.cross(s, E1); v = (q @ d) * inv; t = (E2 * q).sum(1) * inv
    hit = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-6) & (t < far)
    if hit.any(): res.append((a, p[1], r[i] - (far - t[hit].min())))
res = np.array(res); print('corners near the trunk', len(pts), 'sampled', len(pick), 'with skin under them', len(res))
print('out of the skin (m): least %.3f, median %.3f, most %.3f; share under the skin by more than 0.01 m: %.2f; share out of it by more than 0.05 m: %.2f' % (res[:, 2].min(), np.median(res[:, 2]), res[:, 2].max(), (res[:, 2] < -0.01).mean(), (res[:, 2] > 0.05).mean()))
for k in range(12):
    m = (np.floor(((res[:, 0] % (2 * math.pi)) / (2 * math.pi)) * 12) == k)
    if m.any(): print('  way round %3d..%3d deg: %4d corners, out of the skin least %.3f most %.3f m' % (k * 30, k * 30 + 30, m.sum(), res[m, 2].min(), res[m, 2].max()))
