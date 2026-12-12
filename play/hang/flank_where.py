# By code: where the upright bark of a trunk's file that faces a view's camera stands in that camera's frame (how many triangles in each tenth of the frame's height), with the step's own reading.
#   python3 flank_where.py <tree> <view> <file.glb> [level facing fromM]
import sys, json, struct, os
import numpy as np
sys.path.insert(0, '/home/user/workspace/ste-bake/pipeline/blender/boardwalk')
from thicken_moss import camera, seen
root, view, src = sys.argv[1:4]; level, facing, from_m = (float(x) for x in sys.argv[4:7]) if len(sys.argv) > 6 else (0.45, 0.2, 2.0)
cfg = json.load(open(root + '/config/showcase.json')); lay = json.load(open(root + '/' + cfg['world']['layout']['path'])); cam = camera(cfg, lay, view)
b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); o = 20 + n + 8
def acc(i):
    a = g['accessors'][i]; bv = g['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']]; k = {'SCALAR': 1, 'VEC3': 3}[a['type']]
    return np.frombuffer(b, dtype=t, count=a['count'] * k, offset=o + bv.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
for m in g['meshes']:
    for pr in m['primitives']:
        if g['materials'][pr['material']]['name'] != 'swamp-trunk-bark': continue
        B = acc(pr['attributes']['POSITION']).astype(float); I = acc(pr['indices']).astype(np.int64).reshape(-1, 3); T = B[I]; mid = T.mean(axis=1)
        nrm = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); ln = np.linalg.norm(nrm, axis=1); nrm /= np.where(ln > 0, ln, 1)[:, None]
        fx, fy, depth = seen(mid, cam); to = cam[0] - mid; to /= np.linalg.norm(to, axis=1)[:, None]; face = (nrm * to).sum(axis=1)
        inf = (depth > 0.1) & (fx >= 0) & (fx <= 1) & (fy >= 0) & (fy <= 1)
        print(os.path.basename(src), 'bark triangles', len(I), 'in the frame', int(inf.sum()), 'vfov tan', round(cam[4], 3))
        for nm, sel in (('in the frame', inf), ('and upright within %.2f' % level, inf & (np.abs(nrm[:, 1]) <= level)), ('and facing %.2f' % facing, inf & (np.abs(nrm[:, 1]) <= level) & (face >= facing)), ('and %.1f m high or more' % from_m, inf & (np.abs(nrm[:, 1]) <= level) & (face >= facing) & (mid[:, 1] >= from_m))):
            h = np.histogram(fy[sel], bins=10, range=(0, 1))[0]; print('  %-28s by tenths of the frame down: %s' % (nm, h.tolist()))
        sel = inf & (fy >= 0.2) & (fy < 0.4); print('  in the tenths 0.2 to 0.4: height m %.1f to %.1f; upright part of the normal: 10th %.2f median %.2f 90th %.2f; facing: 10th %.2f median %.2f 90th %.2f' % (mid[sel][:, 1].min(), mid[sel][:, 1].max(), *np.percentile(nrm[sel][:, 1], [10, 50, 90]), *np.percentile(face[sel], [10, 50, 90])))
