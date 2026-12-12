# Figures for the next named faults at the crossing, the boardwalk and the landing, by code on the laid files and the layout's cameras (no bpy, no build, no picture).
#   python3 next_faults.py <worktree>
import json, struct, sys, math
import numpy as np
W = sys.argv[1]
def read(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]
    def acc(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        t = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[a['componentType']]; k = {'SCALAR': 1, 'VEC3': 3}[a['type']]
        st = v.get('byteStride', 0); assert st in (0, 12) or k == 1
        return np.frombuffer(bin_, dtype=t, count=a['count'] * k, offset=off).reshape(-1, k).astype(np.float64)
    moved = sum(1 for nd in g['nodes'] if any(abs(x) > 1e-9 for x in nd.get('translation', [0, 0, 0])) or ('rotation' in nd and abs(abs(nd['rotation'][3]) - 1) > 1e-6))
    out = []
    for m in g['meshes']:
        for pr in m['primitives']: out.append((g['materials'][pr['material']]['name'] if 'material' in pr else '', acc(pr['attributes']['POSITION']), acc(pr['indices']).astype(int).reshape(-1, 3)))
    return out, moved
def pieces(P, I):
    # joined triangles, by points at the same place
    key = {}; ids = np.empty(len(P), int)
    for i, p in enumerate(np.round(P, 4)): ids[i] = key.setdefault(tuple(p), len(key))
    par = list(range(len(key)))
    def f(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for a, b, c in ids[I]:
        ra, rb, rc = f(a), f(b), f(c); par[rb] = ra; par[f(rc)] = ra
    root = np.array([f(x) for x in ids]); out = {}
    for i, r in enumerate(root): out.setdefault(r, []).append(i)
    return [P[v] for v in out.values()]
L = json.load(open(W + '/world/layout.json'))
def cam(area, k=0):
    c = L['areas'][area]['cameras'][k]; P = np.array(c['p'], float); f = np.array(c['look_at'], float) - P; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    Wp, Hp = c['picture_size']; kk = (Hp / 2) / math.tan(math.radians(c['vfov_deg']) / 2)
    def px(q):
        d = np.asarray(q, float) - P; z = d @ f
        return (Wp / 2 + (d @ r) / z * kk, Hp / 2 - (d @ u) / z * kk, z)
    return c['scene'], Wp, Hp, px
B = W + '/public/models/boardwalk/'
# 1. The pale roots under the surface: how flat each lies (its thickness against its width, across its own run).
for name in ('crossing-pale-roots-under-the-surface-on-the-path.glb', 'landing-pale-roots-under-the-surface-beside-the-dock.glb'):
    prims, moved = read(B + name); rows = []
    for mat, P, I in prims:
        for pc in pieces(P, I):
            if len(pc) < 8: continue
            c = pc - pc.mean(0); w, v = np.linalg.eigh(c.T @ c / len(c)); e = 2 * np.sqrt(np.maximum(w, 0)) * 1.732  # rough full extents along the three own axes
            rows.append((e[2], e[1], e[0], abs(v[1, 0])))
    rows = np.array(rows)
    print('%s: nodes moved %d; pieces %d; length m median %.2f; width m median %.3f; thickness m median %.3f; thickness over width: median %.2f, least %.2f, most %.2f; pieces thinner than a quarter of their width: %d' % (name, moved, len(rows), np.median(rows[:, 0]), np.median(rows[:, 1]), np.median(rows[:, 2]), np.median(rows[:, 2] / rows[:, 1]), (rows[:, 2] / rows[:, 1]).min(), (rows[:, 2] / rows[:, 1]).max(), int((rows[:, 2] / rows[:, 1] < 0.25).sum())))
# 2. The hung moss (the surface hanging-moss in each unit's trunk files, and the boardwalk's own file) in the frames of S03 and S01: where each piece is hung and where its foot ends.
def moss(unit):
    t = json.load(open(B + ('models.json' if unit == 'boardwalk' else unit + '.models.json'))); out = []
    for r in t['parts']:
        if 'hanging-moss' not in r.get('materials', []): continue
        prims, moved = read(B + r['file']); assert moved == 0, r['file']
        for mat, P, I in prims:
            if mat == 'hanging-moss': out += [pc for pc in pieces(P, I) if len(pc) >= 3]
    return out
for area, key, units in ((2, 'S03', ('crossing',)), (0, 'S01', ('landing',))):
    tr = []
    for u in units: tr += moss(u)
    scene, Wp, Hp, px = cam(area); rows = []
    for pc in tr:
        top = pc[pc[:, 1].argmax()]; foot = pc[pc[:, 1].argmin()]; a = px(top); b = px(foot)
        if a[2] > 0.5 and b[2] > 0.5 and 0 <= b[0] < Wp and 0 <= b[1] < Hp: rows.append((a[0], a[1], b[0], b[1], top[1], foot[1], b[2], top[1] - foot[1]))
    rows = np.array(rows); print('%s (%s), units %s: pieces of hung moss %d; with the foot inside the frame %d' % (key, scene, units, len(tr), len(rows)))
    if len(rows) < 3: continue
    print('   hung over the frame\'s top edge %d (%.2f); hung inside the top fifth %d (%.2f); hung lower than the top fifth %d (%.2f); length m: 10th %.2f median %.2f 90th %.2f' % (int((rows[:, 1] < 0).sum()), (rows[:, 1] < 0).mean(), int(((rows[:, 1] >= 0) & (rows[:, 1] < Hp / 5)).sum()), ((rows[:, 1] >= 0) & (rows[:, 1] < Hp / 5)).mean(), int((rows[:, 1] >= Hp / 5).sum()), (rows[:, 1] >= Hp / 5).mean(), np.percentile(rows[:, 7], 10), np.median(rows[:, 7]), np.percentile(rows[:, 7], 90)))
    for nm, g in (('left half', rows[rows[:, 2] < Wp / 2]), ('right half', rows[rows[:, 2] >= Wp / 2])):
        if len(g) < 3: print('   %s: %d' % (nm, len(g))); continue
        q = np.percentile(g[:, 3], [10, 50, 90]); w = np.percentile(g[:, 5], [10, 50, 90])
        print('   %s: %d pieces; feet at y px: 10th %.0f, median %.0f, 90th %.0f of %d; the middle half of the feet lie within %.0f px (%.3f of the height); feet in the world m: 10th %.2f median %.2f 90th %.2f, the middle half within %.2f m; heights of hanging (0.5 m bins) %d; metres from the camera median %.1f' % (nm, len(g), q[0], q[1], q[2], Hp, np.percentile(g[:, 3], 75) - np.percentile(g[:, 3], 25), (np.percentile(g[:, 3], 75) - np.percentile(g[:, 3], 25)) / Hp, w[0], w[1], w[2], np.percentile(g[:, 5], 75) - np.percentile(g[:, 5], 25), len(set(np.floor(g[:, 4] / 0.5))), np.median(g[:, 6])))
