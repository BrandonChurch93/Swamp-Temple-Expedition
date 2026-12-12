# By code, no picture: how level the feet of the hung moss lie in the frame of a view's picture. The same reading as the case in src/scenes/crossing/models.test.ts:
# a tress is a piece of triangles of the surface hanging-moss joined by a shared point (by the file's index list); its foot is its lowest point; the feet are seen through
# the layout's camera of the picture the view is judged beside; of the feet in the left half and in the right half of the frame: how far the middle half spread.
#   python3 feet_spread.py <tree with config and layout> <view> <folder of the files, or - for the tree's own> [<file> ...]
import json, struct, sys, math, os
import numpy as np
W, view, folder = sys.argv[1:4]; cfg = json.load(open(W + '/config/showcase.json')); L = json.load(open(W + '/' + cfg['world']['layout']['path']))
v = cfg['views'][view]; now = cfg['keys'][v['beside']]['now']; tp = cfg['units'][v['unit']]['build']['models']; table = json.load(open(W + '/' + tp)); own = W + '/' + os.path.dirname(tp)
c = [c for a in L['areas'] for c in a['cameras'] if c['picture'] == now][0]; P0 = np.array(c['p'], float); f = np.array(c['look_at'], float) - P0; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
Wp, Hp = c['picture_size']; k = (Hp / 2) / math.tan(math.radians(c['vfov_deg']) / 2)
feet = []; files = sys.argv[4:] or [r_['file'] for r_ in table['parts'] if 'hanging-moss' in r_.get('materials', [])]
for name in files:
    p = (own if folder == '-' or not os.path.exists(folder + '/' + name) else folder) + '/' + name
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); o = 20 + n + 8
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
            low = {}
            for i in range(len(P)):
                r_ = find(i)
                if r_ not in low or P[i, 1] < P[low[r_], 1]: low[r_] = i
            feet += [P[i] for i in low.values()]
F = np.array(feet); d = F - P0; z = d @ f; x = Wp / 2 + (d @ r) / z * k; y = Hp / 2 - (d @ u) / z * k; ok = (z > 0.5) & (x >= 0) & (x < Wp) & (y >= 0) & (y < Hp)
print('%s beside %s, %d files, tresses %d, feet in the frame %d' % (view, v['beside'], len(files), len(F), int(ok.sum())))
for nm, sel in (('left half', ok & (x < Wp / 2)), ('right half', ok & (x >= Wp / 2))):
    ys = y[sel]; q = np.percentile(ys, [10, 25, 50, 75, 90])
    print('  %s: feet %d; the middle half spread over %.1f px = %.4f of the frame\'s height (%d); 10th %.0f, median %.0f, 90th %.0f px down; feet in the world m: 10th %.2f, median %.2f, 90th %.2f, lowest %.2f' % (nm, len(ys), q[3] - q[1], (q[3] - q[1]) / Hp, Hp, q[0], q[2], q[4], *np.percentile(F[sel][:, 1], [10, 50, 90]), F[sel][:, 1].min()))
