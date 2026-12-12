# By code: what the left half's spread of feet would be if tresses nearer than N m to S03's camera were never made longer (the take's other tresses as they are).
#   python3 slab_cap.py <tree> <folder before> <folder after> <N> [<N> ...]
import json, struct, sys, math
import numpy as np
W, A, B = sys.argv[1:4]
cfg = json.load(open(W + '/config/showcase.json')); L = json.load(open(W + '/' + cfg['world']['layout']['path'])); v = cfg['views']['crossing.test']; now = cfg['keys'][v['beside']]['now']
table = json.load(open(W + '/' + cfg['units'][v['unit']]['build']['models']))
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
            for q in np.unique(roots): out.append(P[roots == q])
    return out
pairs = []
for name in [r_['file'] for r_ in table['parts'] if 'hanging-moss' in r_.get('materials', [])]:
    ta = tresses(A + '/' + name); tb = tresses(B + '/' + name); assert len(ta) == len(tb); pairs += list(zip(ta, tb))
def foot(P):
    q = P[P[:, 1].argmin()]; d = q - P0; z = d @ f; return (Wp / 2 + (d @ r) / z * k, Hp / 2 - (d @ u) / z * k, z)
def near(P): return float(((P - P0) @ f).min())
def spread(feet):
    out = []
    for sel in (lambda x: x < Wp / 2, lambda x: x >= Wp / 2):
        ys = np.array([y for x, y, z in feet if z > 0.5 and 0 <= x < Wp and 0 <= y < Hp and sel(x)]); q = np.percentile(ys, [25, 75]); out.append('%d feet, middle half %.1f px = %.4f' % (len(ys), q[1] - q[0], (q[1] - q[0]) / Hp))
    return '; '.join(out)
print('before:', spread([foot(a) for a, b in pairs])); print('take 174:', spread([foot(b) for a, b in pairs]))
d = np.array([near(b) for a, b in pairs]); longer = np.array([(b[:, 1].max() - b[:, 1].min()) > (a[:, 1].max() - a[:, 1].min()) + 1e-6 for a, b in pairs])
print('tresses made longer by the take, by how near the camera (m):', {('%d..%d' % (lo, lo + 2)): int((longer & (d >= lo) & (d < lo + 2)).sum()) for lo in range(2, 30, 2) if (longer & (d >= lo) & (d < lo + 2)).sum()})
for N in map(float, sys.argv[4:]):
    feet = [foot(a if (lg and dd < N) else b) for (a, b), lg, dd in zip(pairs, longer, d)]
    print('never longer nearer than %.1f m (%d tresses kept as before):' % (N, int((longer & (d < N)).sum())), spread(feet))
