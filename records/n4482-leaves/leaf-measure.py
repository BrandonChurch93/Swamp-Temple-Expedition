# The heart's fallen leaves (the deputy's notes n4473, point 3, and n4482, point 1), read by code from made files; no picture.
# A leaf is a piece of the surface leaf-litter of four triangles on six points (a twig is a tube and has more). A leaf lies FLAT
# (strewn on the paving) when its two rim points at each side stand at one height and its tip stands half as high over its stalk
# end as its rim; a leaf of a heap is tilted. Two leaves TOUCH when their outlines, seen from above, cross or one lies in the other.
#   python3 leaf-measure.py <ABS out json> <ABS glb> [<ABS glb> ...]
import json, struct, sys, math
def read(path):
    b = open(path, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; J = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    def acc(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; off = bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)
        k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; f = {5126: 'f', 5123: 'H', 5125: 'I', 5121: 'B'}[a['componentType']]; size = struct.calcsize(f) * k; st = v.get('byteStride', size)
        return [struct.unpack_from('<' + f * k, b, off + i * st) for i in range(a['count'])]
    out = []
    for node in J.get('nodes', []):
        if 'mesh' not in node: continue
        t = node.get('translation', [0, 0, 0])
        assert not node.get('rotation') and not node.get('scale'), 'a node is turned or scaled: not read here'
        for pr in J['meshes'][node['mesh']]['primitives']:
            if J['materials'][pr['material']]['name'] != 'leaf-litter': continue
            P = [(p[0] + t[0], p[1] + t[1], p[2] + t[2]) for p in acc(pr['attributes']['POSITION'])]; I = [i[0] for i in acc(pr['indices'])]
            out.append((P, [I[k:k + 3] for k in range(0, len(I), 3)]))
    return out
def leaves_of(P, T):
    key = {}; ids = [key.setdefault((round(p[0], 5), round(p[1], 5), round(p[2], 5)), len(key)) for p in P]; par = list(range(len(key)))
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for t in T:
        r = find(ids[t[0]])
        for i in t[1:]: par[find(ids[i])] = r
    comp = {}
    for t in T: comp.setdefault(find(ids[t[0]]), []).append(t)
    leaves, other = [], 0
    for ts in comp.values():
        pts = {}
        for t in ts:
            for i in t: pts[ids[i]] = P[i]
        if len(ts) != 4 or len(pts) != 6: other += 1; continue
        count = {}
        for t in ts:
            for i in t: count[ids[i]] = count.get(ids[i], 0) + 1
        stalk = [k for k, c in count.items() if c == 4]; assert len(stalk) == 1
        ring = [k for k in pts if k != stalk[0]]; s = pts[stalk[0]]
        tip = max(ring, key=lambda k: math.hypot(pts[k][0] - s[0], pts[k][2] - s[2])); t_ = pts[tip]; L = math.hypot(t_[0] - s[0], t_[2] - s[2]); ux, uz = (t_[0] - s[0]) / L, (t_[2] - s[2]) / L
        rim = sorted((k for k in ring if k != tip), key=lambda k: (pts[k][0] - s[0]) * ux + (pts[k][2] - s[2]) * uz)   # the two near the stalk, then the two near the tip
        side = lambda k: (pts[k][0] - s[0]) * -uz + (pts[k][2] - s[2]) * ux
        a, b_ = sorted(rim[:2], key=side); c, d = sorted(rim[2:], key=side)
        flat = abs(pts[a][1] - pts[b_][1]) < 2e-5 and abs(pts[c][1] - pts[d][1]) < 2e-5 and abs((pts[a][1] - s[1]) - 2 * (t_[1] - s[1])) < 4e-5
        poly = [(s[0], s[2]), (pts[a][0], pts[a][2]), (pts[c][0], pts[c][2]), (t_[0], t_[2]), (pts[d][0], pts[d][2]), (pts[b_][0], pts[b_][2])]
        leaves.append({'flat': flat, 'poly': poly, 'L': L, 'mid': ((s[0] + t_[0]) / 2, (s[2] + t_[2]) / 2), 'y': s[1]})
    return leaves, other
def touch(p, q):
    for poly in (p, q):
        for i in range(len(poly)):
            ex, ez = poly[(i + 1) % len(poly)][0] - poly[i][0], poly[(i + 1) % len(poly)][1] - poly[i][1]; nx, nz = -ez, ex
            a = [x * nx + z * nz for x, z in p]; b = [x * nx + z * nz for x, z in q]
            if max(a) < min(b) or max(b) < min(a): return False
    return True
res = {}
for path in sys.argv[2:]:
    leaves, other = [], 0
    for P, T in read(path):
        l, o = leaves_of(P, T); leaves += l; other += o
    flat = [l for l in leaves if l['flat']]; cell = {}
    for i, l in enumerate(leaves): cell.setdefault((math.floor(l['mid'][0] / 0.3), math.floor(l['mid'][1] / 0.3)), []).append(i)
    def near(i):
        cx, cz = math.floor(leaves[i]['mid'][0] / 0.3), math.floor(leaves[i]['mid'][1] / 0.3)
        return [j for dx in (-1, 0, 1) for dz in (-1, 0, 1) for j in cell.get((cx + dx, cz + dz), []) if j != i]
    flat_i = [i for i, l in enumerate(leaves) if l['flat']]
    t_flat = sum(1 for i in flat_i if any(leaves[j]['flat'] and touch(leaves[i]['poly'], leaves[j]['poly']) for j in near(i)))
    t_any = sum(1 for i in flat_i if any(touch(leaves[i]['poly'], leaves[j]['poly']) for j in near(i)))
    res[path] = {'leaves': len(leaves), 'otherPieces': other, 'flat': len(flat), 'tilted': len(leaves) - len(flat), 'flatThatTouchAFlatLeaf': t_flat, 'flatThatTouchAnyLeaf': t_any,
                 'lengthM': [round(min(l['L'] for l in leaves), 4), round(max(l['L'] for l in leaves), 4)] if leaves else None}
    print(path.split('/')[-1], res[path])
json.dump(res, open(sys.argv[1], 'w'), indent=1)
