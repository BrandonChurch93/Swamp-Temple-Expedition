# By code: where the far wall's sheet of a canopy file stands in the frame of the crossing's picture, and what the trial's still shows over, on and under it. Nothing is drawn on a picture.
#   python3 wall_band.py <canopy.glb> <canopy-gaps.json> <layout.json> <main still> <trial still>
import json, struct, sys, math, numpy as np
from PIL import Image
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1'}; WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
G = json.load(open(sys.argv[2])); L = json.load(open(sys.argv[3])); s = np.array(G['sun'], float); s /= np.linalg.norm(s); wz = G['bounds']['z'][0]
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
def read(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; k = WIDE[a['type']]
    return np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
pr = g['meshes'][0]['primitives'][0]; P = read(pr['attributes']['POSITION']).astype(float); T = P[read(pr['indices']).reshape(-1, 3).astype(np.int64)]
N = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); nn = N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]
sheet = (np.abs(T[:, :, 2] - wz) < 0.45).all(axis=1) & (np.abs(nn[:, 2]) > 0.7); W = T[sheet].reshape(-1, 3)
print('the table: bounds', json.dumps(G['bounds']), '; water y', G.get('waterY', -1.2))
print("the far wall's sheet: x %.1f to %.1f, y %.2f to %.2f, z %.2f to %.2f; its triangles face (winding . sun): %d toward the sun, %d away" % (W[:, 0].min(), W[:, 0].max(), W[:, 1].min(), W[:, 1].max(), W[:, 2].min(), W[:, 2].max(), int((nn[sheet] @ s > 0).sum()), int((nn[sheet] @ s < 0).sum())))
print('  its foot (lowest point) by x, 4 m steps: ' + '; '.join('x %d..%d: y %.2f' % (x0, x0 + 4, W[(W[:, 0] >= x0) & (W[:, 0] < x0 + 4)][:, 1].min()) for x0 in range(int(math.floor(W[:, 0].min() / 4) * 4), int(W[:, 0].max()), 4) if ((W[:, 0] >= x0) & (W[:, 0] < x0 + 4)).any()))
c = L['areas'][2]['cameras'][0]; P0 = np.array(c['p'], float); f = np.array(c['look_at'], float) - P0; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); Wp, Hp = c['picture_size']; k = (Hp / 2) / math.tan(math.radians(c['vfov_deg']) / 2)
def px(q):
    d = np.asarray(q, float) - P0; z = d @ f
    return Wp / 2 + (d @ r) / z * k, Hp / 2 - (d @ u) / z * k
A = np.asarray(Image.open(sys.argv[4]).convert('RGB')).astype(float); B = np.asarray(Image.open(sys.argv[5]).convert('RGB')).astype(float)
print('through the camera of %s (%dx%d), at the wall (z %.1f, %.1f m before the camera): the top row of the frame meets it at y %.2f m; the water (y -1.2) at the wall lies on row %.0f' % (c['picture'].split('/')[-1][:40], Wp, Hp, wz, P0[2] - wz, [y for y in np.arange(0, 20, 0.01) if px([0, y, wz])[1] <= 0][0], px([0, -1.2, wz])[1]))
print('columns of the frame (x px), the wall\'s foot there (y m, row px), and the mean brightness of main and of the trial: over the foot (the 60 rows over it) | under it down to the water\'s row at the wall')
for x0 in (1500, 1700, 1900, 2100, 2300, 2500, 2650):
    # the world x at the wall seen in this column
    xs = np.linspace(W[:, 0].min(), W[:, 0].max(), 2000); cols = np.array([px([x, 0, wz])[0] for x in xs]); xw = xs[np.abs(cols - x0).argmin()]
    near = W[np.abs(W[:, 0] - xw) < 1.0]
    if len(near) == 0: print('  x %d: no wall' % x0); continue
    fy = near[:, 1].min(); row = px([xw, fy, wz])[1]; wr = px([xw, -1.2, wz])[1]; r0 = int(max(0, row - 60)); r1 = int(row); r2 = int(wr); sl = slice(x0 - 30, x0 + 30)
    print('  x %4d (world x %5.1f): foot y %.2f, row %4.0f; over it: main %.0f, trial %.0f | under it (rows %d..%d): main %.0f, trial %.0f' % (x0, xw, fy, row, A[r0:r1, sl].mean(), B[r0:r1, sl].mean(), r1, r2, A[r1:r2, sl].mean() if r2 > r1 else float('nan'), B[r1:r2, sl].mean() if r2 > r1 else float('nan')))
