# Scratch (note n4506): what the torrents' made file carries at its foot: heights, tint, flow, masks. Numbers only.
import sys, numpy as np
exec(open('out/work/escape-froth/glb.py').read())
j, blob = read(sys.argv[1]); print('extensions:', j.get('extensionsUsed'), '; nodes:', [(n.get('name'), n.get('translation'), n.get('scale'), n.get('rotation')) for n in j['nodes']][:3])
pr = j['meshes'][0]['primitives'][0]; A = pr['attributes']
pos, pa = get(j, blob, A['POSITION']); tint, ta = get(j, blob, A['_TINT']); flow, fa = get(j, blob, A['_FLOW']); col, ca = get(j, blob, A['COLOR_0']); idx, ia = get(j, blob, pr['indices'])
print('points %d, triangles %d; types: pos %s, tint %s %s, flow %s %s, colour %s %s normalized %s' % (len(pos), len(idx) // 3, pa['componentType'], ta['componentType'], ta['type'], fa['componentType'], fa['type'], ca['componentType'], ca['type'], ca.get('normalized')))
W = 0.1972
for lo, hi in ((-9, 0), (0, W), (W, 0.3), (0.3, 0.45), (0.45, 0.7), (0.7, 1.2), (1.2, 2.0), (2.0, 9)):
    s = (pos[:, 1] >= lo) & (pos[:, 1] < hi)
    if s.sum(): print('y %5.2f..%4.2f: %6d points; tint mean %.3f, tenth %.3f, nine tenths %.3f; flow down %.2f..%.2f; colour mean %s' % (lo, hi, s.sum(), tint[s].mean(), np.percentile(tint[s], 10), np.percentile(tint[s], 90), flow[s, 1].min(), flow[s, 1].max(), np.round(col[s].mean(0).astype(float), 3)))
