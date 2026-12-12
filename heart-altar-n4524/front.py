# Scratch (note n4524): the relief of the altar's front face in a made file. Numbers only.
import sys, numpy as np
exec(open('out/work/escape-froth/glb.py').read())
j, blob = read(sys.argv[1]); pr = j['meshes'][0]['primitives'][0]; A = pr['attributes']
pos, _ = get(j, blob, A['POSITION']); nor, _ = get(j, blob, A['NORMAL']); idx, _ = get(j, blob, pr['indices']); tri = idx.reshape(-1, 3)
zf = pos[:, 2].max(); front = (pos[:, 2] > zf - 0.12) & (nor[:, 2] > 0.3)
print('%s: %d points, %d triangles; x %.3f..%.3f, y %.3f..%.3f, z %.3f..%.3f' % (sys.argv[1].split('/')[-1], len(pos), len(tri), *[v for a in range(3) for v in (pos[:, a].min(), pos[:, a].max())]))
p = pos[front]; body = p[p[:, 1] < pos[:, 1].max() - 0.13]
print('points of the front (within 0.12 m of the foremost, facing the eye): %d; z %.3f..%.3f' % (front.sum(), p[:, 2].min(), p[:, 2].max()))
print('  under the cap (y under %.3f): %d points; z %.4f..%.4f: relief %.1f mm; tenth %.4f, nine tenths %.4f' % (pos[:, 1].max() - 0.13, len(body), body[:, 2].min(), body[:, 2].max(), 1000 * (body[:, 2].max() - body[:, 2].min()), np.percentile(body[:, 2], 10), np.percentile(body[:, 2], 90)))
c = np.array([(pos[:, 0].min() + pos[:, 0].max()) / 2, (pos[:, 1].min() + pos[:, 1].max() - 0.13) / 2]); d = np.hypot(body[:, 0] - c[0], body[:, 1] - c[1])
for a, b in ((0, 0.05), (0.05, 0.1), (0.1, 0.15), (0.15, 0.2), (0.2, 0.3), (0.3, 0.9)):
    s = (d >= a) & (d < b)
    if s.sum(): print('  %.2f..%.2f m from the middle of the front: %4d points, z mean %.4f, lowest %.4f' % (a, b, s.sum(), body[s, 2].mean(), body[s, 2].min()))
ys = np.unique(np.round(body[:, 1], 2)); print('  heights that hold front points (cm steps): %d of %d' % (len(ys), int(round((body[:, 1].max() - body[:, 1].min()) * 100)) + 1))
