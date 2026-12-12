# Note n4506, point 3: the mounds at the feet of the torrents' made file laid low and pale, as froth. A plain script:
# it reads one .glb and writes it back with the same points, triangles and plan (x and z untouched).
#   heights: under Y0 as they are; Y0..Y1 pressed to the share K of their rise over Y0; Y1..Y2 eased back to the fall above.
#   normals and tangents turned by the same law; the tint (0 the water's own colour, 1 its foam) doubled plus 0.1, held
#   under 1, so the maker's torn pattern stays as tears; the mask's blue (open) to 1. Each by the weight of the height it had.
# use: foot-froth.py <in.glb> <out.glb>
import sys, numpy as np
exec(open(__file__.rsplit('/', 1)[0] + '/glb.py').read())
Y0, Y1, Y2, K = 0.18, 0.70, 1.20, 0.40
j, blob = read(sys.argv[1]); pr = j['meshes'][0]['primitives'][0]; A = pr['attributes']
pos, _ = get(j, blob, A['POSITION']); nor, _ = get(j, blob, A['NORMAL']); tan, _ = get(j, blob, A['TANGENT']); tint, _ = get(j, blob, A['_TINT']); col, ca = get(j, blob, A['COLOR_0'])
y = pos[:, 1].astype(np.float64)
s = np.clip((y - Y1) / (Y2 - Y1), 0, 1); e = s * s * (3 - 2 * s); de = 6 * s * (1 - s) / (Y2 - Y1)
low = Y0 + (y - Y0) * K
new = np.where(y <= Y0, y, low + (y - low) * e)
slope = np.where(y <= Y0, 1.0, K + (1 - K) * e + (y - low) * de)     # d new / d y, over 0 everywhere
assert (slope > 0).all() and (np.abs(new[y >= Y2] - y[y >= Y2]) < 1e-9).all()
w = np.where(y <= Y0, 1.0, 1 - e)         # 1 at the foot, 0 from Y2 up
n = nor.astype(np.float64); n[:, 1] /= slope; n /= np.linalg.norm(n, axis=1, keepdims=True)
t = tan.astype(np.float64); t[:, 1] *= slope; t[:, :3] -= n * (t[:, :3] * n).sum(1, keepdims=True); t[:, :3] /= np.linalg.norm(t[:, :3], axis=1, keepdims=True)
pos2 = pos.copy(); pos2[:, 1] = new
tint2 = tint[:, 0] + (np.minimum(1.0, 2 * tint[:, 0] + 0.1) - tint[:, 0]) * w
top = np.iinfo(col.dtype).max; col2 = col.astype(np.float64); col2[:, 2] += (top - col2[:, 2]) * w
put(j, blob, A['POSITION'], pos2); put(j, blob, A['NORMAL'], n); put(j, blob, A['TANGENT'], t); put(j, blob, A['_TINT'], tint2[:, None]); put(j, blob, A['COLOR_0'], np.round(col2))
write(sys.argv[2], j, blob)
foot = (y > Y0) & (y < Y1)
print('%s: %d points, %d moved; the foot (%.2f..%.2f m, %d points): height mean %.3f -> %.3f, highest %.3f -> %.3f; tint mean %.3f -> %.3f; blue mean %.3f -> %.3f' % (sys.argv[1].split('/')[-3] + '/' + sys.argv[1].split('/')[-2], len(y), (np.abs(new - y) > 1e-6).sum(), Y0, Y1, foot.sum(), y[foot].mean(), new[foot].mean(), y[foot].max(), new[foot].max(), tint[foot, 0].mean(), tint2[foot].mean(), col[foot, 2].mean() / top, col2[foot, 2].mean() / top))
