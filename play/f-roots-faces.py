# The faces of the roots that differ between the shipped film file and the new bake, by code alone: which, where, how large,
# and how their corners' normals stand to each other. No picture is read, written or opened.
import json, struct, sys, collections
import numpy as np
def read(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 20 + n; m = struct.unpack('<I', b[o:o + 4])[0]
    return j, b[o + 8:o + 8 + m]
def arr(j, bin_, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a['componentType']]
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    return np.frombuffer(bin_, dtype=dt, count=a['count'] * n, offset=v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], n)
A = read(sys.argv[1]); B = read(sys.argv[2]); name = 'pale-root-bark-of-the-temple-tree'
def prim(j): return [p for m in j['meshes'] for p in m['primitives'] if j['materials'][p['material']]['name'] == name][0]
def rot(t):
    k = min(range(3), key=lambda i: t[i]); return (t[k], t[(k + 1) % 3], t[(k + 2) % 3])
def faces(j, bin_):
    p = prim(j); P = arr(j, bin_, p['attributes']['POSITION']); N = arr(j, bin_, p['attributes']['NORMAL']); I = arr(j, bin_, p['indices']).ravel()
    out = collections.defaultdict(list)
    for k in range(0, len(I), 3):
        out[rot(tuple(bytes(P[i]) for i in I[k:k + 3]))].append((k // 3, [N[i].astype(np.float64) for i in I[k:k + 3]], [P[i].astype(np.float64) for i in I[k:k + 3]]))
    return out
fa, fb = faces(*A), faces(*B)
ca = collections.Counter({k: len(v) for k, v in fa.items()}); cb = collections.Counter({k: len(v) for k, v in fb.items()})
only_a, only_b = list((ca - cb).elements()), list((cb - ca).elements())
print('faces of the roots', sum(ca.values()), sum(cb.values()), '| in the shipped file alone', len(only_a), '| in the new bake alone', len(only_b))
print('faces written more than once in a file: shipped', sum(1 for v in ca.values() if v > 1), 'new', sum(1 for v in cb.values() if v > 1))
turned = lambda t: rot((t[0], t[2], t[1]))
print('of the shipped file\'s own, the same three corners wound the other way stand in the new bake alone:', sum(1 for t in only_a if turned(t) in only_b), 'of', len(only_a))
lo, hi = np.full(3, 1e9), np.full(3, -1e9)
for t in only_a:
    n, Na, Pa = fa[t][0]
    area = 0.5 * np.linalg.norm(np.cross(Pa[1] - Pa[0], Pa[2] - Pa[0])); face_n = np.cross(Pa[1] - Pa[0], Pa[2] - Pa[0]); face_n = face_n / (np.linalg.norm(face_n) or 1)
    edges = sorted(np.linalg.norm(Pa[i] - Pa[(i + 1) % 3]) for i in range(3))
    lo, hi = np.minimum(lo, np.min(Pa, 0)), np.maximum(hi, np.max(Pa, 0))
    line = f'  shipped face {n}: area {area * 1e6:.3f} mm2, edges {edges[0] * 1000:.2f} {edges[1] * 1000:.2f} {edges[2] * 1000:.2f} mm, centre {np.mean(Pa, 0).round(3).tolist()}, its corners\' normals against its own winding (cosine) {[round(float(x @ face_n), 3) for x in Na]}'
    if turned(t) in fb:
        m, Nb, Pb = fb[turned(t)][0]
        # the same corners: match by place
        ang = []
        for pa_, na_ in zip(Pa, Na):
            for pb_, nb_ in zip(Pb, Nb):
                if (pa_ == pb_).all(): ang.append(float(np.degrees(np.arccos(np.clip(na_ @ nb_ / (np.linalg.norm(na_) * np.linalg.norm(nb_)), -1, 1)))))
        line += f' | new face {m}, wound the other way; angle between the two files\' normals at each corner (deg) {[round(a, 3) for a in ang]}'
    print(line)
print('the faces that differ lie in the box', lo.round(3).tolist(), hi.round(3).tolist())
allP = arr(*A, prim(A[0])['attributes']['POSITION']); print('the roots lie in the box', allP.min(0).round(3).tolist(), allP.max(0).round(3).tolist())
areas = []
p = prim(A[0]); P = arr(*A, p['attributes']['POSITION']).astype(np.float64); I = arr(*A, p['indices']).reshape(-1, 3)
ar = 0.5 * np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1)
print(f'areas of all the roots\' faces in the shipped file: least {ar.min() * 1e6:.4f} mm2, middle {np.median(ar) * 1e6:.2f} mm2, greatest {ar.max() * 1e6:.1f} mm2, sum {ar.sum():.4f} m2; faces under 0.01 mm2: {(ar < 1e-8).sum()}')
