# By code, no picture: where the hung moss of a view's unit hangs in the frame of the picture the view is judged beside.
# A tress is a piece of triangles of the surface hanging-moss joined by a shared point; its top is its highest point, its foot its lowest.
# Says: tresses with the foot in the frame; of them, how many are hung (top) over the top edge, inside the top fifth, lower; how far down the feet reach
# (50th, 90th, 99th of a hundred, in parts of the frame's height); and, file by file, where the bark stands in the frame and how many tresses it carries there.
#   python3 hang_measure.py <tree with config and layout> <view> <folder of the files, or - for the tree's own>
import json, struct, sys, math, os
import numpy as np
W, view, folder = sys.argv[1:4]; cfg = json.load(open(W + '/config/showcase.json')); L = json.load(open(W + '/' + cfg['world']['layout']['path']))
v = cfg['views'][view]; now = cfg['keys'][v['beside']]['now']; tp = cfg['units'][v['unit']]['build']['models']; table = json.load(open(W + '/' + tp)); own = W + '/' + os.path.dirname(tp)
c = [c for a in L['areas'] for c in a['cameras'] if c['picture'] == now][0]; P0 = np.array(c['p'], float); f = np.array(c['look_at'], float) - P0; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
Wp, Hp = c['picture_size']; k = (Hp / 2) / math.tan(math.radians(c['vfov_deg']) / 2)
def proj(P):
    d = P - P0; z = d @ f; z = np.where(z > 0.05, z, np.nan); return (Wp / 2 + (d @ r) / z * k) / Wp, (Hp / 2 - (d @ u) / z * k) / Hp, z
tops = []; feet = []; whose = []
print('%s beside %s; camera at %s' % (view, v['beside'], np.round(P0, 2).tolist()))
for name in [r_['file'] for r_ in table['parts'] if 'hanging-moss' in r_.get('materials', [])]:
    p = (own if folder == '-' or not os.path.exists(folder + '/' + name) else folder) + '/' + name
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); o = 20 + n + 8
    def acc(i):
        a = g['accessors'][i]; bv = g['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5125: '<u4', 5123: '<u2', 5121: '<u1'}[a['componentType']]; kk = {'SCALAR': 1, 'VEC3': 3}[a['type']]
        return np.frombuffer(b, dtype=t, count=a['count'] * kk, offset=o + bv.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, kk)
    n0 = len(tops); bark = None
    for m in g['meshes']:
        for pr in m['primitives']:
            mn = g['materials'][pr['material']]['name']
            if mn == 'swamp-trunk-bark': bark = acc(pr['attributes']['POSITION']).astype(float)
            if mn != 'hanging-moss': continue
            P = acc(pr['attributes']['POSITION']).astype(float); I = acc(pr['indices']).astype(np.int64).reshape(-1, 3); par = list(range(len(P)))
            def find(x):
                while par[x] != x: par[x] = par[par[x]]; x = par[x]
                return x
            for t in I: a_ = find(t[0]); par[find(t[1])] = a_; par[find(t[2])] = a_
            low = {}; high = {}
            for i in range(len(P)):
                r_ = find(i)
                if r_ not in low or P[i, 1] < P[low[r_], 1]: low[r_] = i
                if r_ not in high or P[i, 1] > P[high[r_], 1]: high[r_] = i
            for r_ in low: feet.append(P[low[r_]]); tops.append(P[high[r_]])
    line = '  %s: tresses %d' % (name, len(tops) - n0)
    if bark is not None:
        x, y, z = proj(bark); ok = np.isfinite(z) & (x >= 0) & (x < 1) & (y >= 0) & (y < 1)
        low_pts = bark[bark[:, 1] < bark[:, 1].min() + 1.0]; stem = low_pts[:, [0, 2]].mean(axis=0)
        line += '; stem at x %.1f z %.1f, %.1f m from the camera; bark %.1f to %.1f m high; bark points in the frame %d of %d' % (stem[0], stem[1], float(np.hypot(stem[0] - P0[0], stem[1] - P0[2])), bark[:, 1].min(), bark[:, 1].max(), int(ok.sum()), len(bark))
        if ok.sum(): line += ', across %.2f to %.2f, down %.2f to %.2f' % (x[ok].min(), x[ok].max(), y[ok].min(), y[ok].max())
    print(line)
T = np.array(tops); F = np.array(feet); fx, fy, fz = proj(F); tx, ty, tz = proj(T); ok = np.isfinite(fz) & (fx >= 0) & (fx < 1) & (fy >= 0) & (fy < 1)
print('tresses %d; with the foot in the frame %d' % (len(F), int(ok.sum())))
t = ty[ok]; print('  of them hung (the top) over the top edge %d, inside the top fifth %d, lower than the top fifth %d (share %.4f)' % (int((t < 0).sum()), int(((t >= 0) & (t < 0.2)).sum()), int((t >= 0.2).sum()), float((t >= 0.2).mean())))
q = np.percentile(fy[ok], [50, 90, 99]); print('  the feet reach down the frame: 50th %.3f, 90th %.3f, 99th %.3f, lowest %.3f of its height' % (q[0], q[1], q[2], fy[ok].max()))
for nm, sel in (('left third', ok & (fx < 1 / 3)), ('middle third', ok & (fx >= 1 / 3) & (fx < 2 / 3)), ('right third', ok & (fx >= 2 / 3))):
    if sel.sum(): print('  %s: feet %d, hung lower than the top fifth %d, feet 90th %.3f' % (nm, int(sel.sum()), int((ty[sel] >= 0.2).sum()), float(np.percentile(fy[sel], 90))))
    else: print('  %s: feet 0' % nm)
