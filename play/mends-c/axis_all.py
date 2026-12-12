# By code: which built model files of public/models a shaft's axis meets on its way from its landing on the water towards the sun. No picture.
#   python3 axis_all.py <worktree> <shaft> [<shaft> ...]
import json, struct, sys, os, glob
import numpy as np
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1', 5120: '<i1', 5122: '<i2'}; WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
tree = sys.argv[1]
G = json.load(open(os.path.join(tree, 'public/models/boardwalk/canopy-gaps.json'))); s = np.array(G['sun'], float); s /= np.linalg.norm(s)
def mat_of(nd):
    if 'matrix' in nd: return np.array(nd['matrix'], float).reshape(4, 4).T
    M = np.eye(4)
    if 'scale' in nd: M = np.diag(list(nd['scale']) + [1.0])
    if 'rotation' in nd:
        x, y, z, w = nd['rotation']; R = np.eye(4)
        R[:3, :3] = [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]
        M = R @ M
    if 'translation' in nd: T = np.eye(4); T[:3, 3] = nd['translation']; M = T @ M
    return M
def tris_of(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    if 'EXT_meshopt_compression' in g.get('extensionsUsed', []) or 'KHR_draco_mesh_compression' in g.get('extensionsUsed', []): return None
    def read(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; k = WIDE[a['type']]; st = v.get('byteStride'); dt = np.dtype(KIND[a['componentType']]); o = bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)
        if st and st != dt.itemsize * k:
            raw = np.frombuffer(b, dtype=np.uint8, count=st * (a['count'] - 1) + dt.itemsize * k, offset=o); idx = (np.arange(a['count'])[:, None] * st + np.arange(dt.itemsize * k)[None, :]); return raw[idx].copy().view(dt).reshape(-1, k)
        return np.frombuffer(b, dtype=dt, count=a['count'] * k, offset=o).reshape(-1, k)
    out = []
    def walk(i, M):
        nd = g['nodes'][i]; M = M @ mat_of(nd)
        if 'mesh' in nd:
            for pr in g['meshes'][nd['mesh']]['primitives']:
                if pr.get('mode', 4) != 4: continue
                P = read(pr['attributes']['POSITION']).astype(float); P = P @ M[:3, :3].T + M[:3, 3]
                I = read(pr['indices']).reshape(-1, 3).astype(np.int64) if 'indices' in pr else np.arange(len(P)).reshape(-1, 3)
                out.append(P[I])
        for c in nd.get('children', []): walk(c, M)
    for r in g['scenes'][g.get('scene', 0)]['nodes']: walk(r, np.eye(4))
    return np.concatenate(out) if out else np.zeros((0, 3, 3))
files = sorted(f for f in glob.glob(os.path.join(tree, 'public/models/**/*.glb'), recursive=True) if '/rough/' not in f and '.rough.' not in f and '.preview.' not in f)
rays = []
for name in sys.argv[2:]:
    sh = [x for x in G['shafts'] if x['name'] == name][0]; rays.append((name, np.array([sh['lands'][0], -1.2, sh['lands'][1]], float)))
hits = {name: [] for name, _ in rays}; read_n = 0; skipped = 0; total = 0
for f in files:
    try: T = tris_of(f)
    except Exception as e: skipped += 1; continue
    if T is None or not len(T): skipped += 1; continue
    read_n += 1; total += len(T); A = T[:, 0]; E1 = T[:, 1] - A; E2 = T[:, 2] - A; h = np.cross(s, E2); det = (E1 * h).sum(1); ok = np.abs(det) > 1e-12; inv = np.where(ok, 1 / np.where(ok, det, 1), 0)
    for name, o in rays:
        q = o - A; u = inv * (q * h).sum(1); qq = np.cross(q, E1); v = inv * (qq @ s); t = inv * (E2 * qq).sum(1); hit = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-6)
        if hit.any(): hits[name].append((float(t[hit].min()), int(hit.sum()), os.path.relpath(f, os.path.join(tree, 'public/models'))))
print('files read', read_n, 'skipped', skipped, 'triangles', total)
for name, o in rays:
    print(name, 'from', o.tolist(), ': files met', len(hits[name]))
    for t, n, f in sorted(hits[name])[:8]: p = o + s * t; print('   %.1f m along at %s: %s (%d triangles)' % (t, p.round(2).tolist(), f, n))
