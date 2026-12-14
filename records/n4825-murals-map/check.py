# note n4825 (T1): the new cases of dressing.test.ts, counted once by a second hand (python) on a bake folder before the test's own run:  python3 check.py <bake folder>
import sys, json, struct, math
import numpy as np
src = sys.argv[1]; T = json.load(open(src + '/models.json')); paint = T['stone']['murals']['paint']
raw = open(src + '/murals-on-the-right-wall.glb', 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); B = raw[20 + jl + 8:]
CT = {5126: ('f4', 4), 5125: ('u4', 4), 5123: ('u2', 2), 5121: ('u1', 1)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; dt, sz = CT[a['componentType']]; n = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); assert (v.get('byteStride') or sz * n) == sz * n
    return np.frombuffer(B, dtype='<' + dt, count=a['count'] * n, offset=o).reshape(a['count'], n).astype(np.float64)
stone_pts = []; pieces = []
for node in J['nodes']:
    if 'mesh' not in node: continue
    assert 'rotation' not in node; mv = np.array(node.get('translation', [0, 0, 0]))
    for pr in J['meshes'][node['mesh']]['primitives']:
        name = J['materials'][pr['material']]['name']; P = acc(pr['attributes']['POSITION']) + mv
        if name == 'wet-wall-block-stone': stone_pts.append(P)
        if name == paint['surface']:
            I = acc(pr['indices']).astype(int).reshape(-1, 3); t = acc(pr['attributes']['_TINT'])[:, 0]
            for a, b, c in I: pieces.append((P[[a, b, c]], bool(t[a] >= .5 and t[b] >= .5 and t[c] >= .5)))
stone_pts = np.vstack(stone_pts); UP = np.array([0, 1., 0])
def frame(st):
    r = np.array(st['right']); into = np.cross(UP, r); m = np.array(st['middle'])
    return lambda P: np.stack([(P - m) @ r, (P - m) @ UP, (P - m) @ into], axis=-1)
S = paint['stone']; on = frame(S); W = paint['water']; lines = W['linesUpM']; low, top = min(lines), max(lines); rnd = S['signM'] / 2; band = W['waveM'] / 2 + 0.03
white = [on(p) for p, pale in pieces if pale]; white = [w for w in white if all(abs(a) <= S['acrossM'] / 2 and low - band <= b <= top + band and all(math.hypot(a - s['rightM'], b - s['upM']) > rnd for s in paint['signs']) for a, b, _ in w)]
def runs_at(a):
    sp = []
    for w in white:
        h = []
        for k in range(3):
            p, q = w[k], w[(k + 1) % 3]
            if p[0] != q[0] and (p[0] - a) * (q[0] - a) <= 0: h.append(p[1] + (a - p[0]) / (q[0] - p[0]) * (q[1] - p[1]))
        if len(h) >= 2: sp.append([min(h), max(h)])
    sp.sort(); runs = []
    for s in sp:
        if runs and s[0] <= runs[-1][1] + 0.002: runs[-1][1] = max(runs[-1][1], s[1])
        else: runs.append(list(s))
    return runs
onw = [s for s in paint['signs'] if s['upM'] + rnd > low - band and s['upM'] - rnd < top + band]; places = []
k = 0
while -S['acrossM'] / 2 + 0.06 + 0.01 * k <= S['acrossM'] / 2 - 0.06 + 1e-9:
    a = -S['acrossM'] / 2 + 0.06 + 0.01 * k; k += 1
    if all(abs(a - s['rightM']) > rnd + 0.035 for s in onw): places.append(a)
laid = [runs_at(a) for a in places]
print('water: white pieces', len(white), 'places', len(places), [round(p, 2) for p in places[:2]], '…', [round(p, 2) for p in places[-4:]], 'runs', sorted(set(len(r) for r in laid)), 'short at', [round(a, 2) for a, r in zip(places, laid) if len(r) != len(lines)])
for i in range(len(lines)):
    mids = [(r[i][0] + r[i][1]) / 2 for r in laid if len(r) == len(lines)]; print(' line', i + 1, 'rise and fall', round(max(mids) - min(mids), 4), 'asked', 0.5 * W['waveM'])
pts = on(stone_pts); cut = pts[(pts[:, 2] >= S['cutM'] / 2) & (pts[:, 2] <= S['cutM'] * 1.25)]; red = [on(p) for p, pale in pieces if not pale]; wall = [on(p) for p, pale in pieces if pale]
for i, f in enumerate(paint['start']['feet']):
    for nm in ('heel', 'ball'):
        a, b, r = f[nm]; n = int((np.hypot(cut[:, 0] - a, cut[:, 1] - b) <= r).sum()); rd = any(any(math.hypot(x - a, y - b) <= r for x, y, _ in w) for w in red); wh = any(any(math.hypot(x - a, y - b) <= 2 * r for x, y, _ in w) for w in wall)
        near = min(paint['signs'], key=lambda s: math.hypot(a - s['rightM'], b - s['upM']))['turn']; ins = [s['turn'] for s in paint['signs'] if math.hypot(a - s['rightM'], b - s['upM']) < rnd + r]
        print(' foot', i + 1, nm, 'cut points', n, 'red', rd, 'white near', wh, 'nearest turn', near, 'in sign', ins)
Tg = paint['target']; st = [s for s in paint['stones'] if s['figure'] == 'rings'][0]; q = frame(st)(stone_pts); reach = min(st['acrossM'], st['highM']) / 2 - 0.02
mine = q[(np.hypot(q[:, 0], q[:, 1]) <= reach) & (q[:, 2] > -0.01) & (q[:, 2] <= Tg['cutM'] * 1.25)]; counts = []; inner = 9; bandw = 0
for k in range(16):
    ca, sa = math.cos(2 * math.pi * k / 16), math.sin(2 * math.pi * k / 16); r = mine[:, 0] * ca + mine[:, 1] * sa; off = np.abs(mine[:, 1] * ca - mine[:, 0] * sa); sel = (r >= 0) & (off <= 0.006); o = np.argsort(r[sel]); rr = r[sel][o]; dd = mine[sel][o][:, 2]; runs = []
    for x, d in zip(rr, dd):
        if d < Tg['cutM'] / 2: continue
        if runs and x - runs[-1][1] <= 0.012: runs[-1][1] = x
        else: runs.append([x, x])
    counts.append(len(runs)); inner = min(inner, runs[0][0]) if runs else inner
    for i in range(1, len(runs)): bandw = max(bandw, runs[i][0] - runs[i - 1][1])
print('target: points', len(mine), 'counts', counts, 'inner', round(inner, 4), 'widest band', round(bandw, 4), 'ok', inner >= 1.25 * bandw)
eye = np.array([0.8, 1.65, -16.0]); at = np.array([2.475, 1.7, -16.1]); fw = (at - eye) / np.linalg.norm(at - eye); rt = np.cross(fw, UP); rt /= np.linalg.norm(rt); upw = np.cross(rt, fw); foc = 320 / math.tan(math.radians(35)); high = 640 * 1530 / 2720
for st in paint['stones']:
    cs = [np.array(st['middle']) + x * (st['acrossM'] / 2 - 0.03) * np.array(st['right']) + y * (st['highM'] / 2 - 0.03) * UP for x, y in ((-1, -1), (1, -1), (-1, 1), (1, 1))]
    print(' stone', st['figure'], st['middle'], st['acrossM'], st['highM'], [(round(320 + foc * ((c - eye) @ rt) / ((c - eye) @ fw)), round(high / 2 - foc * ((c - eye) @ upw) / ((c - eye) @ fw))) for c in cs], 'frame 640 x', high)
