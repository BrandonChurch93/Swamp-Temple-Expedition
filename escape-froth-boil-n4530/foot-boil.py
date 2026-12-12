# Note n4530, point 2: the feet of the torrents' made file as a low boil of froth: uneven in height and in outline,
# spread along the hall (z) away from the middle of each foot. A plain script: it reads one .glb (the file as main
# has it) and writes it back with the same points and triangles in the same order; x is untouched everywhere.
#   heights: under Y0 as they are; Y0..Y1 pressed to a share K of their rise that changes over the plan
#   (ridged noise: crests and troughs), with small lumps on top; Y1..Y2 eased back into the fall above.
#   plan: z pushed away from the middle of the file's length, more the lower a point lies, by a share that changes
#   along x (tongues); a point is never left nearer than KEEP to the walker's way out than it was.
#   normals from the new faces (joined over points that share a place), tangents squared to them; the tint toward
#   the row's foam, more on the crests; the mask's blue (open) to 1. Each by the weight of the height a point had.
# use: foot-boil.py <in.glb> <out.glb> <world/layout.json>
import sys, json, numpy as np
exec(open(__file__.rsplit('/', 1)[0] + '/glb.py').read())
Y0, Y1, Y2 = 0.18, 0.70, 1.20
K_LOW, K_MORE, LUMP_M, SPREAD, KEEP = 0.15, 1.25, 0.06, 0.17, 0.30
def h(xi, yi, seed):
    v = (xi.astype(np.int64) * 374761393 + yi.astype(np.int64) * 668265263 + seed * 1442695041) & 0xFFFFFFFF
    v = ((v ^ (v >> 13)) * 1274126177) & 0xFFFFFFFF; v = v ^ (v >> 16); return v / 4294967296.0
def noise(x, y, seed):
    xi, yi = np.floor(x), np.floor(y); fx, fy = x - xi, y - yi; fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a, b, c, d = h(xi, yi, seed), h(xi + 1, yi, seed), h(xi, yi + 1, seed), h(xi + 1, yi + 1, seed)
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
ridge = lambda n: 1 - np.abs(2 * n - 1)
j, blob = read(sys.argv[1]); pr = j['meshes'][0]['primitives'][0]; A = pr['attributes']
pos, _ = get(j, blob, A['POSITION']); nor, _ = get(j, blob, A['NORMAL']); tan, _ = get(j, blob, A['TANGENT']); tint, _ = get(j, blob, A['_TINT']); col, _ = get(j, blob, A['COLOR_0']); idx, _ = get(j, blob, pr['indices']); tri = idx.reshape(-1, 3).astype(np.int64)
x, y, z = (pos[:, i].astype(np.float64) for i in range(3))
s = np.clip((y - Y1) / (Y2 - Y1), 0, 1); e = s * s * (3 - 2 * s); w = 1 - e
R = np.clip(0.30 * ridge(noise(x / 0.80, z / 0.80, 15)) + 0.40 * ridge(noise(x / 0.26, z / 0.26, 11)) + 0.30 * ridge(noise(x / 0.10, z / 0.10, 12)), 0, 1) ** 1.5   # heaps, crests and crumbs; the power leaves wide troughs between sharp crests
K = K_LOW + K_MORE * R
lump = LUMP_M * (2 * noise(x / 0.07, z / 0.07, 13) - 1) * np.clip((y - Y0) / 0.1, 0, 1)
low = Y0 + (y - Y0) * K + lump
ny = np.where(y <= Y0, y, low + (y - low) * e)
zc = (z.min() + z.max()) / 2; g = np.where(y <= Y0, 1.0, np.clip(1 - (y - Y0) / (Y1 - Y0), 0, 1) * 0.7 + 0.3)
N = 0.4 + 1.2 * noise(x / 0.22, np.sign(x) * 3.0 + 0 * x, 14)
nz = z + (z - zc) * SPREAD * g * w * N
way = np.array([q['p'] for q in [a for a in json.load(open(sys.argv[3]))['areas'] if a.get('unit') == 'escape'][0]['path']], float)[:, [0, 2]]
def off(px, pz):
    best = np.full(len(px), 1e9)
    for a, b in zip(way[:-1], way[1:]):
        d = b - a; l2 = d @ d; u = np.zeros(len(px)) if l2 == 0 else np.clip(((px - a[0]) * d[0] + (pz - a[1]) * d[1]) / l2, 0, 1)
        best = np.minimum(best, np.hypot(px - (a[0] + u * d[0]), pz - (a[1] + u * d[1])))
    return best
was = off(x, z); now = off(x, nz); back = now < np.minimum(was, KEEP)
for _ in range(8):
    nz[back] = z[back] + (nz[back] - z[back]) * 0.5; now = off(x, nz); back = now < np.minimum(was, KEEP)
held = back.sum(); nz[back] = z[back]; now = off(x, nz)
new = np.stack([x, ny, nz], 1)
# normals of the new faces, joined over points that share a place in the first file
key = np.unique(np.round(pos.astype(np.float64), 5), axis=0, return_inverse=True)[1].ravel()
def face_normals(p):
    fn = np.cross(p[tri[:, 1]] - p[tri[:, 0]], p[tri[:, 2]] - p[tri[:, 0]]); acc = np.zeros((key.max() + 1, 3))
    for k in range(3): np.add.at(acc, key[tri[:, k]], fn)
    out = acc[key]; ln = np.linalg.norm(out, axis=1, keepdims=True); return out / np.where(ln > 0, ln, 1), ln[:, 0] > 0
n0, ok0 = face_normals(pos.astype(np.float64)); n1, ok1 = face_normals(new)
turn = np.sign((n0 * nor).sum(1)); turn[turn == 0] = 1     # the side the first file's normal stood on, kept
n1 = n1 * turn[:, None]; moved = (np.abs(new - pos).max(1) > 1e-6) & ok0 & ok1
n = nor.astype(np.float64); mix = np.clip(w * 4, 0, 1)[:, None]; n[moved] = (nor[moved] * (1 - mix[moved]) + n1[moved] * mix[moved]); n /= np.linalg.norm(n, axis=1, keepdims=True)
t = tan.astype(np.float64); t[:, :3] -= n * (t[:, :3] * n).sum(1, keepdims=True); lt = np.linalg.norm(t[:, :3], axis=1, keepdims=True); bad = lt[:, 0] < 1e-6
t[~bad, :3] /= lt[~bad]; t[bad, :3] = tan[bad, :3]
tint2 = tint[:, 0] + (np.clip(2 * tint[:, 0] + 0.1 + 0.6 * (R - 0.5), 0, 1) - tint[:, 0]) * w
top = np.iinfo(col.dtype).max; col2 = col.astype(np.float64); col2[:, 2] += (top - col2[:, 2]) * w
put(j, blob, A['POSITION'], new); put(j, blob, A['NORMAL'], n); put(j, blob, A['TANGENT'], t); put(j, blob, A['_TINT'], tint2[:, None]); put(j, blob, A['COLOR_0'], np.round(col2))
write(sys.argv[2], j, blob)
foot = (y > Y0) & (y < Y1)
print('points %d, moved %d; first normals on the faces\' side: %.1f %%' % (len(y), moved.sum(), 100 * (turn > 0).mean()))
print('the foot (%.2f..%.2f m, %d points): height mean %.3f -> %.3f, tenth %.3f, nine tenths %.3f, highest %.3f -> %.3f; tint mean %.3f -> %.3f' % (Y0, Y1, foot.sum(), y[foot].mean(), ny[foot].mean(), np.percentile(ny[foot], 10), np.percentile(ny[foot], 90), y[foot].max(), ny[foot].max(), tint[foot, 0].mean(), tint2[foot].mean()))
print('plan: z %.3f..%.3f -> %.3f..%.3f (x as it was, %.3f..%.3f); farthest a point went along z %.3f m; nearest to the walker\'s way out %.3f -> %.3f m; points held back for the way: %d' % (z.min(), z.max(), nz.min(), nz.max(), x.min(), x.max(), np.abs(nz - z).max(), was.min(), now.min(), int(held)))
print('box: min %s max %s' % (np.round(new.min(0), 4).tolist(), np.round(new.max(0), 4).tolist()))
