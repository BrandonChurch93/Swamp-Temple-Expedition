# By code: which way the triangles of a canopy file face against the sun of its table (winding normal . direction to the sun), by place. No picture.
#   python3 wall_faces.py <canopy.glb> <canopy-gaps.json>
import json, struct, sys, numpy as np
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1'}; WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
G = json.load(open(sys.argv[2])); s = np.array(G['sun'], float); s /= np.linalg.norm(s)
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
def read(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; k = WIDE[a['type']]
    return np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
pr = g['meshes'][0]['primitives'][0]; P = read(pr['attributes']['POSITION']).astype(float); T = P[read(pr['indices']).reshape(-1, 3).astype(np.int64)]
N = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); L = np.maximum(np.linalg.norm(N, axis=1), 1e-12); nn = N / L[:, None]; ar = L / 2; mid = T.mean(1); d = nn @ s
print('materials (name, doubleSided, alphaMode):', [(m['name'], m.get('doubleSided', False), m.get('alphaMode')) for m in g['materials']])
sheet = (np.abs(T[:, :, 2] - G['bounds']['z'][0]) < 0.45).all(axis=1) & (np.abs(nn[:, 2]) > 0.7)
roof = (np.abs(nn[:, 1]) > 0.7) & (mid[:, 1] > G['bounds']['roofY'] - 1.5)
near = sheet & (np.abs(mid[:, 0] - 16) < 3) & (np.abs(mid[:, 1] - 10) < 3)
for name, m in [("the far wall's sheet (every corner within 0.45 m of the wall's z, upright)", sheet), ('of it, within 3 m of the gaps of crossing-right and look-high-left', near), ('the roof (level, within 1.5 m of its height)', roof), ('the rest (crowns)', ~sheet & ~roof)]:
    print('%-76s triangles %6d, %8.1f m2; facing the sun %6d, %8.1f m2; facing away %6d, %8.1f m2' % (name, m.sum(), ar[m].sum(), (m & (d > 0)).sum(), ar[m & (d > 0)].sum(), (m & (d < 0)).sum(), ar[m & (d < 0)].sum()))
