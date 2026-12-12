# Scratch (note n4524): what the altar's made file is: bounds, attributes, slices by height. Numbers only.
import sys, numpy as np
exec(open('out/work/escape-froth/glb.py').read())
j, blob = read(sys.argv[1]); print('nodes:', [(n.get('name'), n.get('translation'), n.get('rotation'), n.get('scale')) for n in j['nodes']][:4]); print('materials:', [m.get('name') for m in j.get('materials', [])], '; extras:', {k: str(v)[:80] for k, v in (j.get('extras') or j['meshes'][0].get('extras') or {}).items()})
for m in j['meshes']:
    for pr in m['primitives']:
        A = pr['attributes']; pos, _ = get(j, blob, A['POSITION']); idx, _ = get(j, blob, pr['indices'])
        print(m.get('name'), sorted(A.keys()), 'points', len(pos), 'triangles', len(idx) // 3, 'min', np.round(pos.min(0), 3), 'max', np.round(pos.max(0), 3))
        for a in sorted(A.keys()):
            if a not in ('POSITION',):
                v, acc = get(j, blob, A[a]); print('  %s: type %s %s normalized %s; min %s max %s' % (a, acc['componentType'], acc['type'], acc.get('normalized'), np.round(v.min(0).astype(float), 3), np.round(v.max(0).astype(float), 3)))
        y = pos[:, 1]
        for lo, hi in zip(np.linspace(y.min(), y.max(), 9)[:-1], np.linspace(y.min(), y.max(), 9)[1:]):
            s = (y >= lo) & (y <= hi)
            if s.sum(): print('  y %.3f..%.3f: %5d points, x %.3f..%.3f, z %.3f..%.3f' % (lo, hi, s.sum(), pos[s, 0].min(), pos[s, 0].max(), pos[s, 2].min(), pos[s, 2].max()))
