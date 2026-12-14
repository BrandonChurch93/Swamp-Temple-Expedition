# note n4862 (QQ5), by code, no bake: the net of the carved stones under the murals' paint in the made file, the length of the paint's edges, and what finer cells along those edges would add.
#   python3 cells.py <folder with models.json and murals-on-the-right-wall.glb>
import sys, json, struct, math, collections
import numpy as np
src = sys.argv[1]; T = json.load(open(src + '/models.json')); paint = T['stone']['murals']['paint']
raw = open(src + '/murals-on-the-right-wall.glb', 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); B = raw[20 + jl + 8:]
CT = {5126: ('f4', 4), 5125: ('u4', 4), 5123: ('u2', 2), 5121: ('u1', 1)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def size(i): a = J['accessors'][i]; return a['count'] * CT[a['componentType']][1] * NC[a['type']]
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; dt, sz = CT[a['componentType']]; n = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(B, dtype='<' + dt, count=a['count'] * n, offset=o).reshape(a['count'], n).astype(np.float64)
print('file', len(raw), 'B; json', jl, 'B; binary', len(B), 'B')
UP = np.array([0, 1., 0]); stone_P = []; stone_I = []; pp = []; per = {}
for node in J['nodes']:
    if 'mesh' not in node: continue
    mv = np.array(node.get('translation', [0, 0, 0]))
    for pr in J['meshes'][node['mesh']]['primitives']:
        name = J['materials'][pr['material']]['name']; n = J['accessors'][pr['attributes']['POSITION']]['count']; t = J['accessors'][pr['indices']]['count'] // 3
        ab = sum(size(i) for i in pr['attributes'].values()); ib = size(pr['indices']); d = per.setdefault(name, [0, 0, 0, 0, None]); d[0] += n; d[1] += t; d[2] += ab; d[3] += ib
        d[4] = {k: (J['accessors'][i]['type'], CT[J['accessors'][i]['componentType']][0]) for k, i in pr['attributes'].items()}, CT[J['accessors'][pr['indices']]['componentType']][0]
        P = acc(pr['attributes']['POSITION']) + mv; I = acc(pr['indices']).astype(int).reshape(-1, 3)
        if name == 'wet-wall-block-stone': stone_P.append(P); stone_I.append(I)
        if name == paint['surface']:
            tn = acc(pr['attributes']['_TINT'])[:, 0]
            for a, b, c in I: pp.append((P[[a, b, c]], bool(tn[a] >= .5)))
for name, d in per.items(): print(' surface', name, ':', d[0], 'points,', d[1], 'triangles,', d[2], 'B of points (', round(d[2] / d[0], 1), 'B a point ),', d[3], 'B of index (', round(d[3] / d[1], 1), 'B a triangle );', d[4])
SB = per['wet-wall-block-stone']; b_point = SB[2] / SB[0]; b_tri = SB[3] / SB[1]
def frame(st):
    r = np.array(st['right']); into = np.cross(UP, r); m = np.array(st['middle'])
    return lambda P: np.stack([(P - m) @ r, (P - m) @ UP, (P - m) @ into], axis=-1)
eye = np.array([0.8, 1.65, -16.0]); total_fine = 0; rows = []
for st in paint['stones']:
    fr = frame(st); ha, hb = st['acrossM'] / 2, st['highM'] / 2
    S = np.vstack([fr(P) for P in stone_P]); face = S[(np.abs(S[:, 0]) <= ha - 0.03) & (np.abs(S[:, 1]) <= hb - 0.03) & (S[:, 2] > -0.02) & (S[:, 2] < 0.06)]
    legs = []
    for P, I in zip(stone_P, stone_I):
        Q = fr(P); tq = Q[I]; cen = tq.mean(axis=1); ok = (np.abs(cen[:, 0]) <= ha - 0.03) & (np.abs(cen[:, 1]) <= hb - 0.03) & (cen[:, 2] > -0.02) & (cen[:, 2] < 0.06); tq = tq[ok]
        if len(tq): legs.append(np.stack([tq[:, :, 0].max(axis=1) - tq[:, :, 0].min(axis=1), tq[:, :, 1].max(axis=1) - tq[:, :, 1].min(axis=1)], axis=1))
    legs = np.vstack(legs); cell = float(np.median(legs)); print('\n  legs of the stone\'s triangles on this face (mm): across, 10th/50th/90th of 100:', [round(float(v) * 1000, 2) for v in np.percentile(legs[:, 0], [10, 50, 90])], 'up:', [round(float(v) * 1000, 2) for v in np.percentile(legs[:, 1], [10, 50, 90])], 'triangles', len(legs))
    px = (2720 / 2) / math.tan(math.radians(35)) / abs(st['middle'][0] - eye[0])
    mine = [(fr(p), pale) for p, pale in pp]; mine = [(q, pale) for q, pale in mine if np.all(np.abs(q[:, 0]) <= ha) and np.all(np.abs(q[:, 1]) <= hb)]
    edges = collections.Counter(); area = 0.0
    for q, pale in mine:
        k = [tuple(np.round(v, 4)) for v in q]; area += abs((q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1])) / 2
        for i in range(3): edges[tuple(sorted((k[i], k[(i + 1) % 3])))] += 1
    rim = [e for e, n in edges.items() if n == 1]; L = sum(math.hypot(e[0][0] - e[1][0], e[0][1] - e[1][1]) for e in rim)
    touched = set(); near = set()
    for e in rim:
        (x0, y0, _), (x1, y1, _) = e; n = max(1, int(math.hypot(x1 - x0, y1 - y0) / 0.0005))
        for i in range(n + 1):
            x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n; touched.add((math.floor(x / cell), math.floor(y / cell)))
            for ox in (-1, 0, 1):
                for oy in (-1, 0, 1): near.add((math.floor((x + ox * 0.006) / cell), math.floor((y + oy * 0.006) / cell)))
    def ring(cells): return len({(i + a, j + b) for i, j in cells for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))} - cells)
    out = []
    for k in (2, 4):
        for nm, cs in (('the cells the edge runs through', touched), ('those and the cells within 6 mm (a flank)', near)):
            M = len(cs); tris = M * (2 * k * k - 2) + ring(cs) * (k - 1); pts = M * (k * k - 1); out.append((k, nm, M, tris, pts, round(tris * b_tri + pts * b_point)))
    under = sum(1 for i in range(int(-ha / cell), int(ha / cell) + 1) for j in range(int(-hb / cell), int(hb / cell) + 1) if False)
    print('\nstone', st['figure'], ': net', round(cell * 1000, 2), 'mm (the median leg of its triangles on the face);', round(px), 'px a metre at 2720 wide there, so a cell is', round(cell * px, 1), 'px at 2720 and', round(cell * px * 640 / 2720, 1), 'px at 640')
    print('  paint on it:', len(mine), 'triangles,', round(area, 4), 'm2; its edge (sides no second piece shares):', round(L, 2), 'm in', len(rim), 'sides')
    for k, nm, M, tris, pts, by in out: print('  cells of 1/%d (%.1f mm) in %s: %d cells -> +%d triangles, +%d points, +%d B' % (k, cell * 1000 / k, nm, M, tris, pts, by))
    rows.append((st['figure'], cell, area, L, out))
for pick in range(4): print('\nall three stones,', rows[0][4][pick][1], ', 1/%d:' % rows[0][4][pick][0], '+%d triangles, +%d B' % (sum(r[4][pick][3] for r in rows), sum(r[4][pick][5] for r in rows)))
# the other road: the paint laid on the stone's own net (one piece of paint a cell under the figure and one cell round it), its edge drawn by the surface from one more number a point
pb = per[paint['surface']]; tot = 0
for fig, cell, area, L, out in rows:
    cells_ = area / cell ** 2 + L / cell; tot += cells_
bp = pb[2] / pb[0] + 4
print('\nthe paint now:', pb[0], 'points,', pb[1], 'triangles,', pb[2] + pb[3], 'B')
print('the paint on the stones\' own nets, with one more number a point (4 B): about', round(tot), 'cells ->', round(tot * 2), 'triangles,', round(tot * 1.1), 'points shared,', round(tot * 1.1 * bp + tot * 2 * 3 * 4), 'B; against now:', round(tot * 1.1 * bp + tot * 2 * 3 * 4) - (pb[2] + pb[3]), 'B')
