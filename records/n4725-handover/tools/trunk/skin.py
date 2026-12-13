# The heart's take 72 (the trunk): what the trunk's made file says of its skin, by code alone, no picture.
#   python3 skin.py <ABS glb> [<ABS out json>]
# The skin's points lie in rings; each point's distance from the trunk's middle line (the mean of its ring) is read on the side the camera of S12 sees
# (the points whose z is nearer the camera than the ring's middle), between 0.7 and 2.2 m over the floor. The relief is that distance blurred over 0.87 cm less
# the same blurred over 5.8 cm, up and around (the band the picture's measure keeps: 3 px over 20 px at 346.58 px a metre); the likeness is the correlation of the relief with itself a step lower, along the lines
# of points that stand over one another. 1: a ridge runs on unbroken; 0: what lies a step lower has nothing to do with it.
import json, struct, sys
import numpy as np
def read(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bin0 = b[20 + n + 8:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; k = {'VEC3': 3, 'VEC2': 2, 'SCALAR': 1, 'VEC4': 4}[a['type']]
        t = {5126: 'f4', 5123: 'u2', 5125: 'u4', 5121: 'u1'}[a['componentType']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride')
        if st: return np.array([np.frombuffer(bin0, t, k, o + st * q) for q in range(a['count'])])
        return np.frombuffer(bin0, t, a['count'] * k, o).reshape(a['count'], k)
    out = []
    for nd in j['nodes']:
        if 'mesh' not in nd: continue
        tr = np.array(nd.get('translation', [0, 0, 0]), 'f8'); assert 'rotation' not in nd and 'scale' not in nd, nd
        for pr in j['meshes'][nd['mesh']]['primitives']: out.append(acc(pr['attributes']['POSITION']).astype('f8') + tr)
    return np.concatenate(out), j
def skin(p, y0=0.7, y1=2.2, floor=None, lags=(0.029, 0.058, 0.115, 0.23, 0.46), wide=0.3, step=0.005, fine=0.0087, broad=0.058):
    P, j = read(p); ys = np.round(P[:, 1], 4); rings = {}
    for y in np.unique(ys):
        m = ys == y
        if m.sum() >= 64: rings[float(y)] = P[m]
    fl = min(rings) if floor is None else floor; hs = sorted(h for h in rings if y0 - wide <= h - fl <= y1 + wide)
    # each ring's seen half, by the angle about its middle: read on one set of angles for every ring
    ang = np.linspace(-np.pi, 0, 361)[1:-1]   # the half whose z is the greater... set below by the camera's side
    rows = []
    for h in hs:
        R = rings[h]; c = R[:, [0, 2]].mean(0); d = R[:, [0, 2]] - c; a = np.arctan2(d[:, 1], d[:, 0]); r = np.hypot(d[:, 0], d[:, 1]); o = np.argsort(a)
        rows.append(np.interp(CAM * ang, a[o], r[o], period=2 * np.pi))
    rows = np.array(rows); hh = np.array(hs) - fl; grid = np.arange(y0 - wide, y1 + wide + 1e-9, step)
    G = np.array([np.interp(grid, hh, rows[:, k]) for k in range(rows.shape[1])]).T   # up by step, around by angle
    from scipy.ndimage import gaussian_filter
    rad = float(G.mean()); arc = rad * np.pi / 360   # metres between two angles read, at the trunk's mean distance there
    def blur(m): return gaussian_filter(G, (m / step, m / arc), mode='nearest')
    n = int(round(wide / step)); rel = (blur(fine) - blur(broad))[n:-n]   # the same band the picture's measure keeps: 3 px over 20 px of 346.58 px a metre
    out = {'file': p.split('/')[-1], 'bytes': len(open(p, 'rb').read()), 'points': int(len(P)), 'rings': len(rings), 'ringsRead': len(hs), 'floorY': fl, 'meanDistanceM': round(rad, 3),
           'ringStepM': round(float(np.median(np.diff(hs))), 4), 'reliefMM': round(float(1000 * rel.std()), 2), 'likeness': {}}
    for L in lags:
        k = int(round(L / step)); a, b = rel[k:] - rel[k:].mean(), rel[:-k] - rel[:-k].mean(); out['likeness']['%g m' % L] = round(float((a * b).sum() / np.sqrt((a * a).sum() * (b * b).sum())), 4)
    return out
CAM = 1.0
if __name__ == '__main__':
    P, j = read(sys.argv[1]); c = P[:, [0, 2]].mean(0)
    CAM = -1.0 if -39.8 > c[1] else 1.0   # the camera of S12 stands at z -39.8: the seen half is the one toward it (angles with sin > 0 when the camera's z is the greater)
    o = skin(sys.argv[1]); o['middleXZ'] = [round(float(x), 3) for x in c]; o['seenHalfSign'] = CAM
    print(json.dumps(o)); 
    if len(sys.argv) > 2: json.dump(o, open(sys.argv[2], 'w'), indent=1)
