# A reader: geometry measures of .glb files as a git ref holds them. Writes nothing.   python3 geom.py <ref> <path> ...
import sys, json, struct, subprocess, math
R = '/home/user/workspace/ste'; ref = sys.argv[1]
CT = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def pct(a, q): a = sorted(a); return a[min(len(a) - 1, int(q * len(a)))] if a else float('nan')
print('file | box m (x y z) | pieces | triangles | area m2 | tris per m2 | edge m p05 / median / p95 | share of area more than 5 deg off every axis | _TONE min..max (distinct) | COLOR_0 r g b a ranges')
for p in sys.argv[2:]:
    b = subprocess.run(['git', 'show', f'{ref}:{p}'], cwd=R, capture_output=True).stdout
    n0 = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n0]); bin0 = b[20 + n0 + 8:]
    def acc(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; n = NC[a['type']]; f = CT[a['componentType']]; sz = struct.calcsize(f) * n
        st = v.get('byteStride') or sz; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        out = [struct.unpack_from('<' + f * n, bin0, o + k * st) for k in range(a['count'])]
        if a.get('normalized'): d = {5121: 255.0, 5123: 65535.0}[a['componentType']]; out = [tuple(c / d for c in q) for q in out]
        return out
    assert all('matrix' not in n and 'rotation' not in n and 'scale' not in n and 'translation' not in n for n in J['nodes']), 'a node has a pose'
    P = []; T = []; tone = []; col = []
    for m in J['meshes']:
        for pr in m['primitives']:
            base = len(P); q = acc(pr['attributes']['POSITION']); P += q
            idx = [i[0] for i in acc(pr['indices'])] if 'indices' in pr else list(range(len(q)))
            T += [(base + idx[k], base + idx[k + 1], base + idx[k + 2]) for k in range(0, len(idx), 3)]
            if '_TONE' in pr['attributes']: tone += [t[0] for t in acc(pr['attributes']['_TONE'])]
            if 'COLOR_0' in pr['attributes']: col += acc(pr['attributes']['COLOR_0'])
    key = {}; w = [key.setdefault(tuple(round(c, 5) for c in q), len(key)) for q in P]
    par = list(range(len(key)))
    def find(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    area = 0.0; off = 0.0; edges = []
    for a, b_, c in T:
        ra, rb, rc = find(w[a]), find(w[b_]), find(w[c]); par[rb] = ra; par[find(rc)] = ra
        A, B, C = P[a], P[b_], P[c]; u = [B[k] - A[k] for k in range(3)]; v = [C[k] - A[k] for k in range(3)]
        n = (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); L = math.sqrt(sum(x * x for x in n)); ar = L / 2; area += ar
        if L > 1e-12 and max(abs(x) / L for x in n) < math.cos(math.radians(5)): off += ar
        for X, Y in ((A, B), (B, C), (C, A)): edges.append(math.dist(X, Y))
    pieces = len({find(k) for k in range(len(key))})
    lo = [min(q[k] for q in P) for k in range(3)]; hi = [max(q[k] for q in P) for k in range(3)]
    tn = f"{min(tone):.3f}..{max(tone):.3f} ({len(set(round(t, 3) for t in tone))})" if tone else 'none'
    cr = ' '.join(f"{min(c[k] for c in col):.2f}..{max(c[k] for c in col):.2f}" for k in range(len(col[0]))) if col else 'none'
    print(f"{p.split('/')[-1][:-4]} | {hi[0]-lo[0]:.3f} {hi[1]-lo[1]:.3f} {hi[2]-lo[2]:.3f} | {pieces} | {len(T)} | {area:.2f} | {len(T)/area:.0f} | {pct(edges,0.05):.4f} / {pct(edges,0.5):.4f} / {pct(edges,0.95):.4f} | {100*off/area:.1f}% | {tn} | {cr}")
