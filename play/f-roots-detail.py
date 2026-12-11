# The new bake's film file against the shipped one, by code alone: every mesh, by its places, its faces (with their winding),
# and what each corner of each face carries. No picture is read, written or opened (the images are compared by their bytes).
import json, struct, sys, hashlib, collections
import numpy as np
def read(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 20 + n; m = struct.unpack('<I', b[o:o + 4])[0]
    return j, b[o + 8:o + 8 + m], b
def arr(j, bin_, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a['componentType']]
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    st = v.get('byteStride')
    assert not st or st == np.dtype(dt).itemsize * n, 'interleaved view'
    return np.frombuffer(bin_, dtype=dt, count=a['count'] * n, offset=o).reshape(a['count'], n)
A = read(sys.argv[1]); B = read(sys.argv[2])
print('shipped file', sys.argv[1], len(A[2]), hashlib.sha256(A[2]).hexdigest())
print('new bake    ', sys.argv[2], len(B[2]), hashlib.sha256(B[2]).hexdigest())
def prims(j): return {j['materials'][p['material']]['name']: p for m in j['meshes'] for p in m['primitives']}
pa, pb = prims(A[0]), prims(B[0])
print('meshes by surface', sorted(pa), sorted(pb))
def rot(t):  # a face with its winding kept: turned so that its least corner stands first
    k = min(range(3), key=lambda i: t[i]); return (t[k], t[(k + 1) % 3], t[(k + 2) % 3])
for name in sorted(pa):
    a, b = pa[name], pb[name]
    Pa, Pb = arr(A[0], A[1], a['attributes']['POSITION']), arr(B[0], B[1], b['attributes']['POSITION'])
    Ia, Ib = arr(A[0], A[1], a['indices']).ravel(), arr(B[0], B[1], b['indices']).ravel()
    print(); print('MESH', name)
    print('  rows of points (a place is written once for each unwrap or normal it carries)', len(Pa), len(Pb))
    sa, sb = set(map(bytes, Pa)), set(map(bytes, Pb))
    print('  distinct places', len(sa), len(sb), '| in the shipped file alone', len(sa - sb), '| in the new bake alone', len(sb - sa))
    fa = collections.Counter(rot(tuple(bytes(Pa[i]) for i in Ia[k:k + 3])) for k in range(0, len(Ia), 3))
    fb = collections.Counter(rot(tuple(bytes(Pb[i]) for i in Ib[k:k + 3])) for k in range(0, len(Ib), 3))
    print('  faces, each by the places of its three corners in its winding', sum(fa.values()), sum(fb.values()), '| in the shipped file alone', sum((fa - fb).values()), '| in the new bake alone', sum((fb - fa).values()))
    print('  same faces in the same order', len(Ia) == len(Ib) and all(bytes(Pa[i]) == bytes(Pb[j]) for i, j in zip(Ia, Ib)))
    for key in sorted(a['attributes']):
        if key == 'POSITION': continue
        Xa, Xb = arr(A[0], A[1], a['attributes'][key]), arr(B[0], B[1], b['attributes'][key])
        ca = collections.Counter((bytes(Pa[i]), bytes(Xa[i])) for i in Ia); cb = collections.Counter((bytes(Pb[i]), bytes(Xb[i])) for i in Ib)
        da, db = sum((ca - cb).values()), sum((cb - ca).values())
        line = f'  {key}: corners of faces {len(Ia)} {len(Ib)} | carrying another value at the same place: shipped alone {da}, new alone {db}'
        if len(Ia) == len(Ib) and all(bytes(Pa[i]) == bytes(Pb[j]) for i, j in zip(Ia, Ib)):
            d = Xa[Ia].astype(np.float64) - Xb[Ib].astype(np.float64); n = np.abs(d).max(axis=1); at = np.nonzero(n > 0)[0]
            line += f' | corner by corner in order: {len(at)} differ, greatest difference of a number {n.max():.9g}'
            if key == 'NORMAL' and len(at):
                va, vb = Xa[Ia][at].astype(np.float64), Xb[Ib][at].astype(np.float64)
                cos = (va * vb).sum(1) / (np.linalg.norm(va, axis=1) * np.linalg.norm(vb, axis=1)); ang = np.degrees(np.arccos(np.clip(cos, -1, 1)))
                line += f' | the angle between the two normals: greatest {ang.max():.6f} deg, least {ang.min():.6f} deg, at {len(set(bytes(Pa[Ia[i]]) for i in at))} place(s)'
        print(line)
ia, ib = A[0].get('images', []), B[0].get('images', [])
print()
for k, (x, y) in enumerate(zip(ia, ib)):
    va, vb = A[0]['bufferViews'][x['bufferView']], B[0]['bufferViews'][y['bufferView']]
    xa, xb = A[1][va.get('byteOffset', 0):va.get('byteOffset', 0) + va['byteLength']], B[1][vb.get('byteOffset', 0):vb.get('byteOffset', 0) + vb['byteLength']]
    print('IMAGE', k, x.get('name', ''), x.get('mimeType', ''), 'bytes', len(xa), len(xb), 'the same bytes' if xa == xb else 'OTHER BYTES')
