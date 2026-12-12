# By code: for each shaft of canopy-gaps.json, where the axis from its landing along the sun meets a canopy file. No picture.
#   python3 axis_meets.py <canopy.glb> <canopy-gaps.json> <world/layout.json>
import json, struct, sys
import numpy as np
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1'}; WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
def read(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; k = WIDE[a['type']]
    return np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
T = []
for m in g['meshes']:
    for pr in m['primitives']:
        P = read(pr['attributes']['POSITION']).astype(float); I = read(pr['indices']).reshape(-1, 3).astype(np.int64); T.append(P[I])
T = np.concatenate(T); print('triangles', len(T), 'nodes with a transform:', sum(1 for nd in g['nodes'] if any(k in nd for k in ('matrix', 'translation', 'rotation', 'scale'))))
gaps = json.load(open(sys.argv[2])); lay = json.load(open(sys.argv[3]))
wy = None
for a in lay['areas']:
    if a.get('name', '').lower().startswith('boardwalk') or a.get('unit') == 'boardwalk' or a.get('id') == 'boardwalk': wy = a['water_level_y']
if wy is None: wy = float(sys.argv[4])
s = np.array(gaps['sun'], float); s /= np.linalg.norm(s); print('water y', wy)
A = T[:, 0]; E1 = T[:, 1] - A; E2 = T[:, 2] - A
for sh in gaps['shafts']:
    o = np.array([sh['lands'][0], wy, sh['lands'][1]], float)
    h = np.cross(s, E2); det = (E1 * h).sum(1); ok = np.abs(det) > 1e-12; f = np.where(ok, 1 / np.where(ok, det, 1), 0)
    q = o - A; u = f * (q * h).sum(1); qq = np.cross(q, E1); v = f * (qq @ s); t = f * (E2 * qq).sum(1)
    hit = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-6)
    line = '%-18s lands %s radius %.2f: meets %d' % (sh['name'], sh['lands'], sh['radiusM'], hit.sum())
    for k in np.nonzero(hit)[0][:4]:
        p = o + s * t[k]; ar = 0.5 * np.linalg.norm(np.cross(E1[k], E2[k])); line += ' | at %s, %.1f m along, triangle %d of %.4f m2, middle %s' % (p.round(2).tolist(), t[k], k, ar, T[k].mean(0).round(2).tolist())
    print(line)
