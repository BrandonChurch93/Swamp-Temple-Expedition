# What the heart's ground holds in the frame of heart.test, by code (note n4343, point 2). No build, no picture.
# Reads the made files of the ground as they stand on main, splits each mesh into its joined pieces, and casts
# them through the layout's camera S12 of area 8 (the camera of heart.test). Writes nothing but this text.
import json, struct, sys, numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
L = json.load(open('world/layout.json')); A = [x for x in L['areas'] if str(x['id']) == '8'][0]
cam = [c for c in A['cameras'] if 'SR3 12 ' in c['picture']][0]
P = np.array(cam.get('p') or cam.get('position')); T = np.array(cam.get('look_at') or cam.get('lookAt')); vf = float(cam['vfov_deg'])
W, H = 1280, 720
f = T - P; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(vf) / 2)
def cast(p):
    d = p - P; z = d @ f; x = (d @ r) / (z * t * W / H); y = (d @ u) / (z * t)
    return np.stack([(x + 1) / 2 * W, (1 - y) / 2 * H, z], -1)
def load(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        dt = {5123: np.uint16, 5125: np.uint32, 5126: np.float32, 5121: np.uint8}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        st = v.get('byteStride')
        if st and st != np.dtype(dt).itemsize * k:
            raw = np.frombuffer(bin_, np.uint8, st * a['count'], off).reshape(a['count'], st)[:, :np.dtype(dt).itemsize * k]; return np.frombuffer(raw.tobytes(), dt).reshape(a['count'], k)
        return np.frombuffer(bin_, dt, a['count'] * k, off).reshape(a['count'], k)
    out = []
    for node in j['nodes']:
        if 'mesh' not in node: continue
        assert not any(k in node for k in ('translation', 'rotation', 'scale', 'matrix')), 'a node is moved: ' + node.get('name', '')
        for pr in j['meshes'][node['mesh']]['primitives']:
            mat = j['materials'][pr['material']] if 'material' in pr else {}
            out.append((node.get('name'), acc(pr['attributes']['POSITION']).astype(np.float64), acc(pr['indices']).reshape(-1, 3).astype(np.int64), mat))
    return out
def pieces(pos, tri):
    # joined by place, not by index: vertices at one place (to 0.1 mm) are one.
    key = np.round(pos * 1e4).astype(np.int64); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); t = inv[tri]; n = inv.max() + 1
    g = coo_matrix((np.ones(len(t) * 2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), shape=(n, n))
    k, lab = connected_components(g, directed=False); return k, lab[t[:, 0]]
def area(pos, tri):
    return 0.5 * np.linalg.norm(np.cross(pos[tri[:, 1]] - pos[tri[:, 0]], pos[tri[:, 2]] - pos[tri[:, 0]]), axis=1)
def inframe(c): return (c[:, 2] > 0.1) & (c[:, 0] >= 0) & (c[:, 0] < W) & (c[:, 1] >= 0) & (c[:, 1] < H)
print('the camera of heart.test: the layout\'s S12 of area 8, at %s, looks at %s, %.2f degrees high; frame %d by %d' % (P.tolist(), T.tolist(), vf, W, H))
for path in sys.argv[1:]:
    print(path.split('/')[-1])
    for name, pos, tri, mat in load(path):
        k, lab = pieces(pos, tri); ar = area(pos, tri); cen = pos[tri].mean(1); c = cast(cen); inn = inframe(c)
        nrm = np.cross(pos[tri[:, 1]] - pos[tri[:, 0]], pos[tri[:, 2]] - pos[tri[:, 0]]); up = np.abs(nrm[:, 1]) / np.maximum(np.linalg.norm(nrm, axis=1), 1e-12)
        pbr = mat.get('pbrMetallicRoughness', {})
        print('  %s: %d triangles in %d joined pieces; y %.3f..%.3f; material "%s", colour factor %s, texture %s, alpha %s, two-sided %s' % (name.split(':')[-1], len(tri), k, pos[:, 1].min(), pos[:, 1].max(), mat.get('name'), [round(v, 3) for v in pbr.get('baseColorFactor', [1, 1, 1, 1])], 'yes' if 'baseColorTexture' in pbr else 'no', mat.get('alphaMode', 'OPAQUE'), mat.get('doubleSided', False)))
        ins = np.unique(lab[inn]); low = inn & (c[:, 1] >= 2 * H / 3)
        print('    in the frame (by the middle of a triangle): %d triangles of %d pieces; in the frame\'s lowest third: %d triangles of %d pieces' % (inn.sum(), len(ins), low.sum(), len(np.unique(lab[low]))))
        top = up > 0.7
        print('    area facing up: %.2f square m in all; in the frame %.2f; in the lowest third %.2f' % (ar[top].sum(), ar[top & inn].sum(), ar[top & low].sum()))
        if k > 1:
            sz = np.bincount(lab, weights=ar, minlength=k); ext = []
            for i in np.unique(lab[low])[:4000]:
                q = pos[np.unique(tri[lab == i])]; ext.append((q[:, 0].max() - q[:, 0].min(), q[:, 2].max() - q[:, 2].min(), q[:, 1].max() - q[:, 1].min(), q[:, 1].max()))
            if ext:
                e = np.array(ext); print('    the pieces in the lowest third: across x %.2f..%.2f m (median %.2f), across z %.2f..%.2f (median %.2f), high %.3f..%.3f (median %.3f); their tops y %.3f..%.3f' % (e[:, 0].min(), e[:, 0].max(), np.median(e[:, 0]), e[:, 1].min(), e[:, 1].max(), np.median(e[:, 1]), e[:, 2].min(), e[:, 2].max(), np.median(e[:, 2]), e[:, 3].min(), e[:, 3].max()))
