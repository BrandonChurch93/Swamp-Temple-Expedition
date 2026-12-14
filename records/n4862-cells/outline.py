# note n4871 (YY2 a), by code, no bake: the paint's outline on each stone (its length and its points), for the way that lays the outline itself into the stone's net.   python3 outline.py <folder> 0 1
import sys, json, struct, math, collections
import numpy as np
src = sys.argv[1]; SITE = int(sys.argv[2]); PACK = int(sys.argv[3]); T = json.load(open(src + '/models.json')); paint = T['stone']['murals']['paint']
raw = open(src + '/murals-on-the-right-wall.glb', 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); B = raw[20 + jl + 8:]; share = PACK / len(raw)
CT = {5126: ('f4', 4), 5125: ('u4', 4), 5123: ('u2', 2), 5121: ('u1', 1)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; dt, sz = CT[a['componentType']]; n = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(B, dtype='<' + dt, count=a['count'] * n, offset=o).reshape(a['count'], n).astype(np.float64)
UP = np.array([0, 1., 0]); pp = []; prims = []; stone_pts = 0; stone_tris = 0
for node in J['nodes']:
    if 'mesh' not in node: continue
    mv = np.array(node.get('translation', [0, 0, 0]))
    for pr in J['meshes'][node['mesh']]['primitives']:
        name = J['materials'][pr['material']]['name']; P = acc(pr['attributes']['POSITION']) + mv; I = acc(pr['indices']).astype(int).reshape(-1, 3); prims.append((node.get('name'), name, len(P), len(I)))
        if name == 'wet-wall-block-stone': stone_pts += len(P); stone_tris += len(I)
        if name == paint['surface']:
            for a, b, c in I: pp.append(P[[a, b, c]])
print('pieces of the file (thing, surface, points, triangles):', prims)
E = np.array([np.linalg.norm(p[i] - p[(i + 1) % 3]) for p in pp for i in range(3)]); print('the paint: %d triangles; side of a triangle: middle %.1f mm, 10th and 90th of 100: %.1f, %.1f mm' % (len(pp), 1000 * np.median(E), 1000 * np.percentile(E, 10), 1000 * np.percentile(E, 90)))
def frame(st):
    r = np.array(st['right']); into = np.cross(UP, r); m = np.array(st['middle'])
    return lambda P: np.stack([(P - m) @ r, (P - m) @ UP, (P - m) @ into], axis=-1)
eye = np.array([0.8, 1.65, -16.0]); at = np.array([2.475, 1.7, -16.1]); fw = (at - eye) / np.linalg.norm(at - eye); rt = np.cross(fw, UP); rt /= np.linalg.norm(rt); upw = np.cross(rt, fw); foc = 1360 / math.tan(math.radians(35))
def px(p): d = p - eye; return np.array([foc * (d @ rt) / (d @ fw), foc * (d @ upw) / (d @ fw)])
TOT = [0.0, 0, 0.0]; CELL = {'patches': 0.008, 'rings': 0.006, 'disc over crescent': 0.006}; tot = {'band': [0, 0, 0], 'edge': [0, 0, 0]}
for st in paint['stones']:
    fr = frame(st); ha, hb = st['acrossM'] / 2, st['highM'] / 2; c = CELL[st['figure']]; m = np.array(st['middle']); r = np.array(st['right'])
    scale = max(np.linalg.norm(px(m + 0.1 * r * s + 0.0 * UP) - px(m)) / 0.1 for s in (-1, 1)); scale = max(scale, max(np.linalg.norm(px(m + 0.1 * UP * s) - px(m)) / 0.1 for s in (-1, 1)))
    wide = np.linalg.norm(px(m + ha * r) - px(m - ha * r)); k = math.ceil(c * scale / 2 - 1e-9)
    mine = [fr(p) for p in pp]; mine = [q for q in mine if np.all(np.abs(q[:, 0]) <= ha) and np.all(np.abs(q[:, 1]) <= hb)]
    under = set(); edges = collections.Counter()
    for q in mine:
        kq = [tuple(np.round(v, 4)) for v in q]
        for i in range(3): edges[tuple(sorted((kq[i], kq[(i + 1) % 3])))] += 1
        (x0, y0, _), (x1, y1, _), (x2, y2, _) = q; d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
        if abs(d) < 1e-14: continue
        for i in range(math.floor(min(x0, x1, x2) / c), math.floor(max(x0, x1, x2) / c) + 1):
            for j in range(math.floor(min(y0, y1, y2) / c), math.floor(max(y0, y1, y2) / c) + 1):
                x, y = (i + 0.5) * c, (j + 0.5) * c; u = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / d; v = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / d
                if u >= 0 and v >= 0 and u + v <= 1: under.add((i, j))
    near = set()
    for e, n in edges.items():
        if n != 1: continue
        (x0, y0, _), (x1, y1, _) = e; n_ = max(1, int(math.hypot(x1 - x0, y1 - y0) / 0.0005))
        for i in range(n_ + 1):
            x, y = x0 + (x1 - x0) * i / n_, y0 + (y1 - y0) * i / n_
            for ox in (-1, 0, 1):
                for oy in (-1, 0, 1): near.add((math.floor((x + ox * 0.006) / c), math.floor((y + oy * 0.006) / c)))
    L = 0.0; ends = set()
    for e, n in edges.items():
        if n != 1: continue
        (x0, y0, _), (x1, y1, _) = e; L += math.hypot(x1 - x0, y1 - y0); ends.add((x0, y0)); ends.add((x1, y1))
    cross = L / c * 4 / math.pi; add = 2 * (len(ends) + cross); TOT[0] += L; TOT[1] += len(ends); TOT[2] += add
    print('stone %s: outline of the paint %.2f m in %d points; the net\'s lines cross it about %.0f times; about +%d stone points (rim and floor of the cut)' % (st['figure'], L, len(ends), cross, add))
print('ALL: outline %.2f m, %d points; about +%d stone points, +%d triangles; repo file %d -> about %d B (%.2f MB); ESTIMATE, the way is untried' % (TOT[0], TOT[1], TOT[2], 2 * TOT[2], len(raw), len(raw) + TOT[2] * 72, (len(raw) + TOT[2] * 72) / 1048576))
