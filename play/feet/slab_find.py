# By code, no picture: the tresses of the crossing's trunk files that a take drew out, as S03's camera sees them before and after: where in the frame, how wide, how far, how much longer.
#   python3 slab_find.py <tree> <folder before> <folder after> <x0 px> <x1 px> [<least stretch>]
import json, struct, sys, math, os
import numpy as np
W, A, B = sys.argv[1:4]; x0, x1 = float(sys.argv[4]), float(sys.argv[5]); least = float(sys.argv[6]) if len(sys.argv) > 6 else 1.2
cfg = json.load(open(W + '/config/showcase.json')); L = json.load(open(W + '/' + cfg['world']['layout']['path'])); v = cfg['views']['crossing.test']; now = cfg['keys'][v['beside']]['now']
tp = cfg['units'][v['unit']]['build']['models']; table = json.load(open(W + '/' + tp))
c = [c for a in L['areas'] for c in a['cameras'] if c['picture'] == now][0]; P0 = np.array(c['p'], float); f = np.array(c['look_at'], float) - P0; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
Wp, Hp = c['picture_size']; k = (Hp / 2) / math.tan(math.radians(c['vfov_deg']) / 2)
def tresses(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); o = 20 + n + 8; out = []
    def acc(i):
        a = g['accessors'][i]; bv = g['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5125: '<u4', 5123: '<u2', 5121: '<u1'}[a['componentType']]; kk = {'SCALAR': 1, 'VEC3': 3}[a['type']]
        return np.frombuffer(b, dtype=t, count=a['count'] * kk, offset=o + bv.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, kk)
    for m in g['meshes']:
        for pr in m['primitives']:
            if g['materials'][pr['material']]['name'] != 'hanging-moss': continue
            P = acc(pr['attributes']['POSITION']).astype(float); I = acc(pr['indices']).astype(np.int64).reshape(-1, 3); par = list(range(len(P)))
            def find(x):
                while par[x] != x: par[x] = par[par[x]]; x = par[x]
                return x
            for t in I: a_ = find(t[0]); par[find(t[1])] = a_; par[find(t[2])] = a_
            roots = np.array([find(i) for i in range(len(P))])
            for q in np.unique(roots): out.append((int(q), P[roots == q]))
    return out
def box(P):
    d = P - P0; z = d @ f; x = Wp / 2 + (d @ r) / z * k; y = Hp / 2 - (d @ u) / z * k; return x.min(), x.max(), y.min(), y.max(), z.min()
rows = []
for name in [r_['file'] for r_ in table['parts'] if 'hanging-moss' in r_.get('materials', [])]:
    ta = tresses(A + '/' + name); tb = tresses(B + '/' + name); assert len(ta) == len(tb), name
    for (qa, Pa), (qb, Pb) in zip(ta, tb):
        assert qa == qb and len(Pa) == len(Pb); la = Pa[:, 1].max() - Pa[:, 1].min(); lb = Pb[:, 1].max() - Pb[:, 1].min()
        if la < 1e-6 or Pb[:, 2].min() > P0[2] - 0.5: continue
        ba = box(Pa); bb = box(Pb)
        if lb / la >= least and bb[1] >= x0 and bb[0] <= x1 and bb[3] > 0 and bb[2] < Hp: rows.append((name, qa, la, lb, ba, bb, Pb))
rows.sort(key=lambda t: -(t[5][1] - t[5][0]) * (min(t[5][3], Hp) - max(t[5][2], 0)))
print('tresses drawn out by %.2f or more that S03\'s camera sees between x %d and %d px: %d' % (least, x0, x1, len(rows)))
for name, q, la, lb, ba, bb, Pb in rows[:int(os.environ.get("ROWS", "16"))]:
    print('  %s piece %d: length m %.2f -> %.2f (x%.2f); %.1f m from the camera; top at world %s; frame before x %.0f..%.0f y %.0f..%.0f; after x %.0f..%.0f y %.0f..%.0f; width px %.0f' % (name.replace('crossing-trunk-', ''), q, la, lb, lb / la, bb[4], np.round(Pb[Pb[:, 1].argmax()], 2).tolist(), ba[0], ba[1], ba[2], ba[3], bb[0], bb[1], bb[2], bb[3], bb[1] - bb[0]))
