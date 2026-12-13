# The measure of the case "the trunk's skin stands back in a hollow behind the figure" (src/scenes/heart/stone.test.ts), in python, on any file of the trunk.
#   python3 hollow-case.py <ABS glb> [<ABS glb> ...]      A reading of made files; no picture is drawn, none opened.
import json, struct, sys, math
import numpy as np
T = '/home/user/workspace/ste/out/work/wt-far2'
def pts(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bn = b[20 + n + 8:]; out = []
    for m in j['meshes']:
        for pr in m['primitives']:
            a = j['accessors'][pr['attributes']['POSITION']]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 12)
            out.append(np.array([struct.unpack_from('<3f', bn, o + i * st) for i in range(a['count'])]))
    return np.concatenate(out)
L = json.load(open(T + '/world/layout.json')); A = [a for a in L['areas'] if a.get('unit') == 'heart'][0]
eye = [c for c in A['cameras'] if c['scene'].startswith('12 ')][0]['p']; al = A['solids'] + A.get('things', [])
fig = [s for s in al if s['name'] == 'Idol'][0]; tr = [s for s in al if s['name'] == 'Giant tree of the heart, trunk'][0]
for f in sys.argv[1:]:
    P = pts(f); te = math.copysign(1, eye[2] - tr['centre'][2]); lo, hi = fig['centre'][1] - fig['size'][1] / 2, fig['centre'][1] + fig['size'][1] / 2
    m = (P[:, 1] >= lo) & (P[:, 1] <= hi) & ((P[:, 2] - tr['centre'][2]) * te > 0); Q = P[m]
    r = np.hypot(Q[:, 0] - tr['centre'][0], Q[:, 2] - tr['centre'][2]); rnd = np.abs(np.arctan2(Q[:, 0] - fig['centre'][0], (Q[:, 2] - tr['centre'][2]) * te)) * r
    be = np.abs(Q[:, 0] - fig['centre'][0]) <= fig['size'][0] / 2; bs = ~be & (rnd >= 0.5) & (rnd <= 0.7)
    back = ((fig['centre'][2] - te * fig['size'][2] / 2) - Q[be, 2]) * te
    print(f.split('/')[-2] + '/' + f.split('/')[-1], 'behind', int(be.sum()), 'beside', int(bs.sum()), 'beside less behind m', round(float(r[bs].mean() - r[be].mean()), 4), 'behind the back m', round(float(back.mean()), 4))
