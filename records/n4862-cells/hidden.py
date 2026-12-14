# note n4862 (QQ5), by code, no bake: of the places along the edge of each kind of paint, the share at which the stone's own face stands before the paint (the paint's edge is then not its own line
# but the line where the stone's net of cells crosses it: the steps), and the mean height of the stone over the paint there.   python3 hidden.py <folder>
import sys, json, struct, math, collections
import numpy as np
src = sys.argv[1]; T = json.load(open(src + '/models.json')); paint = T['stone']['murals']['paint']
raw = open(src + '/murals-on-the-right-wall.glb', 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); B = raw[20 + jl + 8:]
CT = {5126: ('f4', 4), 5125: ('u4', 4), 5123: ('u2', 2), 5121: ('u1', 1)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; dt, sz = CT[a['componentType']]; n = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(B, dtype='<' + dt, count=a['count'] * n, offset=o).reshape(a['count'], n).astype(np.float64)
UP = np.array([0, 1., 0]); stone = []; pp = []
for node in J['nodes']:
    if 'mesh' not in node: continue
    mv = np.array(node.get('translation', [0, 0, 0]))
    for pr in J['meshes'][node['mesh']]['primitives']:
        name = J['materials'][pr['material']]['name']; P = acc(pr['attributes']['POSITION']) + mv; I = acc(pr['indices']).astype(int).reshape(-1, 3)
        if name == 'wet-wall-block-stone': stone.append(P[I])
        if name == paint['surface']:
            tn = acc(pr['attributes']['_TINT'])[:, 0]
            for a, b, c in I: pp.append((P[[a, b, c]], bool(tn[a] >= .5)))
stone = np.vstack(stone)
def frame(st):
    r = np.array(st['right']); into = np.cross(UP, r); m = np.array(st['middle'])
    return lambda P: np.stack([(P - m) @ r, (P - m) @ UP, (P - m) @ into], axis=-1)
signs = paint['signs']; rnd = paint['stone']['signM'] / 2; c = 0.008
for st in paint['stones']:
    fr = frame(st); ha, hb = st['acrossM'] / 2, st['highM'] / 2
    Q = fr(stone.reshape(-1, 3)).reshape(-1, 3, 3); cen = Q.mean(axis=1); Q = Q[(np.abs(cen[:, 0]) <= ha) & (np.abs(cen[:, 1]) <= hb) & (cen[:, 2] > -0.02) & (cen[:, 2] < 0.06)]; grid = collections.defaultdict(list)
    for t in Q:
        for i in range(math.floor(t[:, 0].min() / c), math.floor(t[:, 0].max() / c) + 1):
            for j in range(math.floor(t[:, 1].min() / c), math.floor(t[:, 1].max() / c) + 1): grid[(i, j)].append(t)
    def face_at(x, y):
        best = None
        for t in grid.get((math.floor(x / c), math.floor(y / c)), ()):
            (x0, y0, z0), (x1, y1, z1), (x2, y2, z2) = t; d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
            if abs(d) < 1e-12: continue
            u = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / d; v = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / d; w = 1 - u - v
            if u >= -1e-9 and v >= -1e-9 and w >= -1e-9:
                z = u * z0 + v * z1 + w * z2; best = z if best is None or z < best else best
        return best
    mine = [(fr(p), pale) for p, pale in pp]; mine = [(q, pale) for q, pale in mine if np.all(np.abs(q[:, 0]) <= ha) and np.all(np.abs(q[:, 1]) <= hb)]
    def kind(q, pale):
        x, y = q[:, 0].mean(), q[:, 1].mean()
        if st['figure'] == 'rings': return 'the red in the relief\'s rings'
        if st['figure'] == 'disc over crescent': return 'the white crescent' if pale else 'the red disc'
        if pale: return 'the white dots' if any(math.hypot(x - s['rightM'], y - s['upM']) < rnd for s in signs) else 'the white water lines'
        return 'the red rings of the signs' if any(math.hypot(x - s['rightM'], y - s['upM']) < rnd + 0.01 for s in signs) else 'the red feet'
    groups = collections.defaultdict(list)
    for q, pale in mine: groups[kind(q, pale)].append(q)
    for nm, qs in groups.items():
        edges = collections.Counter()
        for q in qs:
            k = [tuple(np.round(v, 4)) for v in q]
            for i in range(3): edges[tuple(sorted((k[i], k[(i + 1) % 3])))] += 1
        rim = [e for e, n in edges.items() if n == 1]; n_all = 0; hid = 0; over = []; none = 0; gap = []
        for (x0, y0, z0), (x1, y1, z1) in rim:
            n = max(1, int(math.hypot(x1 - x0, y1 - y0) / 0.002))
            for i in range(n + 1):
                x, y, z = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, z0 + (z1 - z0) * i / n; f = face_at(x, y)
                if f is None: none += 1; continue
                n_all += 1
                if f < z: hid += 1; over.append(z - f)
                else: gap.append(f - z)
        print(st['figure'], '|', nm, ':', len(qs), 'triangles;', n_all, 'places along its edge (', none, 'with no stone found ); the stone stands before the paint at', round(hid / max(1, n_all), 3), 'of them, by', round(1000 * float(np.mean(over)), 1) if over else 0, 'mm in the mean; elsewhere the paint lies', round(1000 * float(np.mean(gap)), 1) if gap else 0, 'mm before the stone')
