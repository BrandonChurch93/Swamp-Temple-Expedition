import json, struct, sys
import numpy as np
def read(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 20 + n; m = struct.unpack('<I', b[o:o + 4])[0]
    return j, b[o + 8:o + 8 + m]
def arr(j, bin_, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a['componentType']]
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(bin_, dtype=dt, count=a['count'] * n, offset=o).reshape(a['count'], n)
A = read(sys.argv[1]); B = read(sys.argv[2])
def prim(j, name):
    for m in j['meshes']:
        for p in m['primitives']:
            if j['materials'][p['material']]['name'] == name: return p
name = 'pale-root-bark-of-the-temple-tree'
pa, pb = prim(A[0], name), prim(B[0], name)
Pa, Pb = arr(*A, pa['attributes']['POSITION']), arr(*B, pb['attributes']['POSITION'])
Ia, Ib = arr(*A, pa['indices']).ravel(), arr(*B, pb['indices']).ravel()
sa = set(map(bytes, Pa)); sb = set(map(bytes, Pb))
print('root points', len(Pa), len(Pb), 'distinct places', len(sa), len(sb), 'places in main\'s file alone', len(sa - sb), 'in the new bake alone', len(sb - sa))
ta = set(tuple(sorted(bytes(Pa[i]) for i in Ia[k:k + 3])) for k in range(0, len(Ia), 3)); tb = set(tuple(sorted(bytes(Pb[i]) for i in Ib[k:k + 3])) for k in range(0, len(Ib), 3))
print('root triangles by the places of their corners', len(Ia) // 3, len(Ib) // 3, 'in main\'s file alone', len(ta - tb), 'in the new bake alone', len(tb - ta))
only = np.array([np.frombuffer(x, dtype=np.float32) for x in (sa ^ sb)]) if sa ^ sb else np.zeros((0, 3))
if len(only): print('the places that differ lie in the box', only.min(0), only.max(0))
# points that carry the same place but another unwrap, normal or colour
def rows(j, bin_, p):
    keys = sorted(p['attributes']); return keys, np.hstack([arr(j, bin_, p['attributes'][k]).astype(np.float64) for k in keys])
ka, Ra = rows(*A, pa); kb, Rb = rows(*B, pb)
ra = set(map(bytes, np.ascontiguousarray(Ra))); rb = set(map(bytes, np.ascontiguousarray(Rb)))
print('whole points (place, normal, unwrap, colours, rows) in main\'s file alone', len(ra - rb), 'in the new bake alone', len(rb - ra))
for k in ka:
    xa = set(map(bytes, np.ascontiguousarray(arr(*A, pa['attributes'][k])))); xb = set(map(bytes, np.ascontiguousarray(arr(*B, pb['attributes'][k]))))
    print('  ', k, 'values in main\'s alone', len(xa - xb), 'new alone', len(xb - xa))
