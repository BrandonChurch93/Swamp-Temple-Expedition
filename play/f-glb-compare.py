"""Compares two .glb files by code: every mesh primitive by its material, every accessor's bytes, every image's bytes."""
import json, struct, sys, hashlib
def read(path):
    b = open(path, 'rb').read()
    assert b[:4] == b'glTF'
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    o = 20 + n
    m = struct.unpack('<I', b[o:o + 4])[0]
    return j, b[o + 8:o + 8 + m], hashlib.sha256(b).hexdigest(), len(b)
def acc(j, bin_, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]
    comp = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}[a['componentType']]
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    assert 'byteStride' not in v or v['byteStride'] == comp * n
    return a['count'], bin_[o:o + a['count'] * comp * n]
A = read(sys.argv[1]); B = read(sys.argv[2])
print('file', sys.argv[1], A[3], A[2]); print('file', sys.argv[2], B[3], B[2]); print('whole files the same bytes:', A[2] == B[2])
same = True
def prims(j):
    out = []
    for mi, m in enumerate(j['meshes']):
        for p in m['primitives']:
            out.append((j['materials'][p['material']]['name'], p))
    return out
pa, pb = prims(A[0]), prims(B[0])
print('primitives', len(pa), len(pb))
for (na, a), (nb, b) in zip(pa, pb):
    rows = []
    for key in sorted(set(a['attributes']) | set(b['attributes'])):
        if key not in a['attributes'] or key not in b['attributes']:
            rows.append(key + ': in one file alone'); same = False; continue
        ca, da = acc(A[0], A[1], a['attributes'][key]); cb, db = acc(B[0], B[1], b['attributes'][key])
        ok = ca == cb and da == db; same = same and ok
        rows.append('%s %d/%d %s' % (key, ca, cb, 'same' if ok else 'DIFFERENT'))
    ca, da = acc(A[0], A[1], a['indices']); cb, db = acc(B[0], B[1], b['indices'])
    ok = ca == cb and da == db; same = same and ok and na == nb
    rows.append('indices %d/%d %s' % (ca, cb, 'same' if ok else 'DIFFERENT'))
    print(' ', na, '|', nb, ':', '; '.join(rows))
ia, ib = A[0].get('images', []), B[0].get('images', [])
for k, (x, y) in enumerate(zip(ia, ib)):
    va, vb = A[0]['bufferViews'][x['bufferView']], B[0]['bufferViews'][y['bufferView']]
    da = A[1][va.get('byteOffset', 0):va.get('byteOffset', 0) + va['byteLength']]; db = B[1][vb.get('byteOffset', 0):vb.get('byteOffset', 0) + vb['byteLength']]
    ok = da == db; same = same and ok
    print('  image', k, x.get('mimeType'), len(da), len(db), 'same' if ok else 'DIFFERENT')
same = same and len(pa) == len(pb) and len(ia) == len(ib)
print('EVERY DRAWN POINT, TRIANGLE AND MAP THE SAME:', same)
