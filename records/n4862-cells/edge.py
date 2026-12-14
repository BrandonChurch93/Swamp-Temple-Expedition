# note n4871 (YY2 a), by code, no bake: the edge-only way against the 10 MB a file, in the repo (the check of src/scenes/roots/dressing.test.ts, fileFaults) and in the built site (packed as the build packs the stone today).
# python3 edge.py <folder> <bytes of dist> <bytes of the file in dist> <metres round the paint's edge> <packed share of the stone's rows> <packed bytes an index>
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
BAND = float(sys.argv[4]); ROWS = float(sys.argv[5]); IDX = float(sys.argv[6]); CELL = {'patches': 0.008, 'rings': 0.006, 'disc over crescent': 0.006}; tot = {'band': [0, 0, 0], 'edge': [0, 0, 0]}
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
                for oy in (-1, 0, 1): near.add((math.floor((x + ox * BAND) / c), math.floor((y + oy * BAND) / c)))
    def ring(cells): return len({(i + a, j + b) for i, j in cells for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))} - cells)
    print('\nstone %s: %.0f px across at 2720 wide (%.2f m), %.0f px a metre at its middle; cell now %.1f mm = %.1f px; cut in %d: %.2f mm = %.2f px' % (st['figure'], wide, 2 * ha, scale, c * 1000, c * scale, k, c * 1000 / k, c * scale / k))
    for nm, cs in (('band', under | near), ('edge', near)):
        M = len(cs); tris = M * (2 * k * k - 2) + ring(cs) * (k - 1); pts = M * (k * k - 1); tot[nm][0] += M; tot[nm][1] += tris; tot[nm][2] += pts
        print('  %s: %d cells of %d on the face (%.3f m2) -> +%d triangles (%.1f times the %d there now), +%d points' % ('the painted bands whole (under the paint and 6 mm round its edge)' if nm == 'band' else 'the paint\'s edge and 6 mm round it only', M, round(4 * ha * hb / c / c), M * c * c, tris, (tris + 2 * M) / (2 * M), 2 * M, pts))
MB = 1048576; LINE = 10 * MB; M, tris, pts = tot['edge']
print('\nTHE EDGE ONLY, %.1f mm round the paint\'s edge: %d cells made finer; stone points %d -> %d (+%d); triangles of the file %d -> %d (+%d)' % (BAND * 1000, M, stone_pts, stone_pts + pts, pts, stone_tris + len(pp), stone_tris + len(pp) + tris, tris))
for label, ix in (('the stone in pieces under 65,536 points each, index of 16 bits', 6), ('one piece of stone, index of 32 bits', 12)):
    f = len(raw) + pts * 60 + tris * ix + (stone_tris * 6 if ix == 12 else 0)
    print('  REPO FILE, %s: %d -> %d B = %.2f MB; the check reads "under %d B": %s by %d B' % (label, len(raw), f, f / MB, LINE, 'HOLDS' if f < LINE else 'FAILS', abs(LINE - f)))
packed = PACK + pts * 60 * ROWS + tris * 3 * IDX
print('  BUILT SITE, that file: %d -> about %d B = %.2f MB of 10 (%s by %d B); the built site about %.2f MB of 400. ESTIMATE: the stone\'s rows packed to %.4f of their bytes and an index to %.2f B, as the build packs this stone today' % (PACK, packed, packed / MB, 'holds' if packed < LINE else 'FAILS', abs(LINE - packed), (SITE + packed - PACK) / MB, ROWS, IDX))
print('  what the repo line leaves: %d B = about %d points more at 72 B a point with its two triangles (of the %d this way adds)' % (LINE - len(raw), (LINE - len(raw)) // 72, pts))
