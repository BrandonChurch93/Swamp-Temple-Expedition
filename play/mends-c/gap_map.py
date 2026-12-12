# A map in letters of the far wall's sheet round a place, by code on a canopy file: '#' where a triangle of the wall covers the sample, '.' where none does. No picture.
#   python3 gap_map.py <canopy.glb> <x0> <x1> <y0> <y1> <step>
import json, struct, sys
import numpy as np
src = sys.argv[1]; x0, x1, y0, y1, st = map(float, sys.argv[2:7])
b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1'}; WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def read(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; k = WIDE[a['type']]
    return np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
pr = g['meshes'][0]['primitives'][0]; P = read(pr['attributes']['POSITION']).astype(float); I = read(pr['indices']).reshape(-1, 3).astype(np.int64)
T = P[I]; m = T.mean(axis=1); nrm = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0])
keep = (np.abs(m[:, 2] + 8.2) < 1.2) & (m[:, 0] > x0 - 2) & (m[:, 0] < x1 + 2) & (m[:, 1] > y0 - 2) & (m[:, 1] < y1 + 2) & (np.abs(nrm[:, 2]) > 0.7 * np.linalg.norm(nrm, axis=1))
T = T[keep][:, :, :2]; A, B, C = T[:, 0], T[:, 1], T[:, 2]
def covered(x, y):
    p = np.array([x, y]); c2 = lambda u, v: u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]; d1 = c2(B - A, p - A); d2 = c2(C - B, p - B); d3 = c2(A - C, p - C)
    return bool((((d1 >= 0) & (d2 >= 0) & (d3 >= 0)) | ((d1 <= 0) & (d2 <= 0) & (d3 <= 0))).any())
y = y1; openc = 0; tot = 0
while y >= y0:
    row = ''; x = x0
    while x <= x1: c = covered(x, y); row += '#' if c else '.'; openc += 0 if c else 1; tot += 1; x += st
    print(f'{y:6.2f} {row}'); y -= st * 1.3
print('open samples', openc, 'of', tot)
