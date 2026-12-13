# The heart's take 75: is a baked litter file main's file with strewn leaves taken away and nothing else changed? By code; nothing is drawn.
#   python3 subset-check.py <ABS folder of main's set> <ABS folder of the bake's set> <file>...
import sys, json, struct, hashlib
import numpy as np
def read(p):
    d = open(p, 'rb').read(); n = struct.unpack_from('<I', d, 12)[0]; J = json.loads(d[20:20 + n]); b0 = 20 + n; bl = struct.unpack_from('<I', d, b0)[0]; return J, d[b0 + 8:b0 + 8 + bl]
def acc(J, B, i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; t = {5126: '<f4', 5125: '<u4', 5123: '<u2', 5121: 'u1'}[a['componentType']]
    assert v.get('byteStride') in (None, n * np.dtype(t).itemsize)
    return np.frombuffer(B, t, a['count'] * n, o).reshape(a['count'], n)
def parts(p):
    J, B = read(p); other = hashlib.sha256(); pieces = []
    for nd in J.get('nodes', []):
        if 'mesh' not in nd: continue
        tr = np.array(nd.get('translation', [0, 0, 0]), 'f8')
        for pr in J['meshes'][nd['mesh']]['primitives']:
            P = acc(J, B, pr['attributes']['POSITION']).astype('f8') + tr; I = acc(J, B, pr['indices']).reshape(-1, 3)
            if J['materials'][pr['material']]['name'] != 'leaf-litter':
                other.update(J['materials'][pr['material']]['name'].encode())
                for k in sorted(pr['attributes']): other.update(k.encode()); other.update(acc(J, B, pr['attributes'][k]).tobytes())
                other.update(I.tobytes()); continue
            key = {}; ids = np.array([key.setdefault(tuple(np.round(q, 5)), len(key)) for q in P]); head = list(range(len(key)))
            def find(a):
                while head[a] != a: head[a] = head[head[a]]; a = head[a]
                return a
            for t in I: head[find(ids[t[1]])] = find(ids[t[0]]); head[find(ids[t[2]])] = find(ids[t[0]])
            by = {}; pts = sorted(key, key=key.get)
            for t in I: by.setdefault(find(ids[t[0]]), set()).update(pts[ids[i]] for i in t)
            ntri = {}
            for t in I: r = find(ids[t[0]]); ntri[r] = ntri.get(r, 0) + 1
            pieces += [(frozenset(v), ntri[r]) for r, v in by.items()]
    return other.hexdigest(), pieces
A, Bk = sys.argv[1], sys.argv[2]
for f in sys.argv[3:]:
    oa, pa = parts(A + '/' + f); ob, pb = parts(Bk + '/' + f); sa = {p for p, _ in pa}; sb = {p for p, _ in pb}; gone = [(p, n) for p, n in pa if p not in sb]
    print(f, '| every other surface byte for byte the same:', oa == ob, '| pieces', len(pa), '->', len(pb), '| new pieces that main lacks:', len(sb - sa), '| gone:', len(gone), 'of which leaves (4 triangles on 6 points):', sum(1 for p, n in gone if n == 4 and len(p) == 6))
