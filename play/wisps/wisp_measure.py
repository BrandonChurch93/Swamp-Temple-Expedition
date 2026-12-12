# By code, no picture: how wide, how long and how straight the hung tresses of a view's trunk files are, as the view's camera sees them.
#   python3 wisp_measure.py <tree> <view, e.g. crossing.test> [<folder of the trunk files, else the tree's>]
import json, struct, sys, math
import numpy as np
W, V = sys.argv[1:3]
cfg = json.load(open(W + '/config/showcase.json')); L = json.load(open(W + '/' + cfg['world']['layout']['path'])); v = cfg['views'][V]; now = cfg['keys'][v['beside']]['now']
tp = cfg['units'][v['unit']]['build']['models']; table = json.load(open(W + '/' + tp)); folder = sys.argv[3] if len(sys.argv) > 3 else W + '/' + tp.rsplit('/', 1)[0]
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
rows = []
for name in [r_['file'] for r_ in table['parts'] if 'hanging-moss' in r_.get('materials', [])]:
    for P in tresses(folder + '/' + name):
        d = P - P0; z = d @ f
        if z.min() < 0.5: continue
        x = Wp / 2 + (d @ r) / z * k; y = Hp / 2 - (d @ u) / z * k
        if x.max() < 0 or x.min() > Wp or y.max() < 0 or y.min() > Hp: continue
        long_m = P[:, 1].max() - P[:, 1].min()
        if long_m < 0.05: continue
        # the tress's middle line: the mean of x and z at each height, in ten slices; how far it wanders sideways from the straight line between its ends
        hs = np.linspace(P[:, 1].min(), P[:, 1].max(), 11); mid = []; wide = []
        for a, b_ in zip(hs[:-1], hs[1:]):
            s = P[(P[:, 1] >= a) & (P[:, 1] <= b_)]
            if len(s): mid.append(s.mean(axis=0)); wide.append(np.linalg.norm(s[:, [0, 2]].max(axis=0) - s[:, [0, 2]].min(axis=0)))
        mid = np.array(mid); line = mid[0] + np.outer(np.linspace(0, 1, len(mid)), mid[-1] - mid[0]); wander = np.linalg.norm((mid - line)[:, [0, 2]], axis=1).max() if len(mid) > 2 else 0.0
        rows.append((name, float(z.mean()), long_m, float(np.mean(wide)), wander, len(P), x.max() - x.min(), y.max() - y.min()))
R = np.array([t[1:] for t in rows], float)
print('%s beside %s: tresses seen %d' % (V, v['beside'], len(R)))
def q(a): return 'quarter %.2f, middle %.2f, three quarters %.2f, ninth of ten %.2f' % tuple(np.percentile(a, [25, 50, 75, 90]))
print('  length m: ' + q(R[:, 1])); print('  width m (the mean over its height): ' + q(R[:, 2])); print('  width over length: ' + q(R[:, 2] / R[:, 1]))
print('  wander m (the middle line\'s farthest step aside from the straight line between its ends): ' + q(R[:, 3])); print('  wander over length: ' + q(R[:, 3] / R[:, 1]))
print('  points a tress: ' + q(R[:, 4])); print('  in the frame, px: width ' + q(R[:, 5]) + '; height ' + q(R[:, 6]))
for lo, hi in [(0, 8), (8, 14), (14, 22), (22, 99)]:
    s = R[(R[:, 0] >= lo) & (R[:, 0] < hi)]
    if len(s): print('  %d to %d m from the camera: %d tresses; width px middle %.0f; height px middle %.0f; wander over length middle %.3f' % (lo, hi, len(s), np.median(s[:, 5]), np.median(s[:, 6]), np.median(s[:, 3] / s[:, 1])))
