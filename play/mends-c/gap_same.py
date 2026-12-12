# By code: which triangles of a canopy file are not in another, with every value a point bears (place, normal, uv, tangent, colour). No picture.
#   python3 gap_same.py <before.glb> <after.glb>
import json, struct, sys
import numpy as np
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1'}; WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def tris(src):
    b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    def read(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; k = WIDE[a['type']]
        return np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    pr = g['meshes'][0]['primitives'][0]; names = sorted(pr['attributes']); A = [read(pr['attributes'][nm]) for nm in names]; I = read(pr['indices']).reshape(-1, 3).astype(np.int64)
    rows = [a.tobytes() for a in np.ascontiguousarray(np.concatenate([a.astype('<f8') for a in A], axis=1))]
    P = read(pr['attributes']['POSITION']).astype(float)
    return {(rows[t[0]], rows[t[1]], rows[t[2]]): P[t].mean(axis=0) for t in I}, names, {k: v for k, v in g.items() if k not in ('accessors', 'bufferViews', 'buffers')}
a, na, ga = tris(sys.argv[1]); b, nb, gb = tris(sys.argv[2])
gone = [a[k] for k in a if k not in b]; new = [b[k] for k in b if k not in a]
print('what a point bears', na, 'the same names' if na == nb else nb); print('the rest of the file\'s table (nodes, meshes, materials, scene) the same:', ga == gb)
print('triangles before', len(a), 'after', len(b)); print('of before, not in after:', len(gone), 'box', np.array(gone).min(axis=0).round(2).tolist(), np.array(gone).max(axis=0).round(2).tolist())
print('of after, not in before:', len(new), 'box of their middles', np.array(new).min(axis=0).round(2).tolist(), np.array(new).max(axis=0).round(2).tolist())
