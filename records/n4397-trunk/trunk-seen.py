# The trunk's region of trunk-measure.py (the same box of the frame of S12's camera): which made file of the heart is seen first
# at each point of an even net of rays from the camera, by code. A reading of made files; no picture is drawn, none opened.
#   python3 trunk-seen.py <ABS folder of the heart's made files> <ABS region json of trunk-measure.py> [ABS out json]
import json, struct, sys, math, os
import numpy as np
T = '/home/user/workspace/ste/out/work/wt-far2'
STONE = sys.argv[1]; box = json.load(open(sys.argv[2]))['region']['boxPx']; OUT = sys.argv[3] if len(sys.argv) > 3 else None
def glb(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]; out = []
    for m in j['meshes']:
        for pr in m['primitives']:
            a = j['accessors'][pr['attributes']['POSITION']]; v = j['bufferViews'][a['bufferView']]
            st = v.get('byteStride', 12); o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
            pts = np.array([struct.unpack_from('<3f', bin_, o + i * st) for i in range(a['count'])], dtype=np.float64)
            if 'indices' in pr:
                ia = j['accessors'][pr['indices']]; iv = j['bufferViews'][ia['bufferView']]; io = iv.get('byteOffset', 0) + ia.get('byteOffset', 0)
                idx = np.frombuffer(bin_, dtype={5125: '<u4', 5123: '<u2', 5121: 'u1'}[ia['componentType']], count=ia['count'], offset=io); out.append(pts[idx].reshape(-1, 3, 3))
            else: out.append(pts.reshape(-1, 3, 3))
    return np.concatenate(out)
L = json.load(open(T + '/world/layout.json'))
cam = [c for ar in L['areas'] for c in ar.get('cameras', []) if c.get('scene') == '12 The heart'][0]
P = np.array(cam['p'], dtype=np.float64); A = np.array(cam['look_at'], dtype=np.float64); W, H = cam['picture_size']
f = (A - P) / np.linalg.norm(A - P); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); th = math.tan(math.radians(cam['vfov_deg'] / 2))
NX, NY = 36, 60
xs = np.linspace(box['left'], box['right'], NX * 2 + 1)[1::2]; ys = np.linspace(box['top'], box['bottom'], NY * 2 + 1)[1::2]
dirs = np.array([f + r * ((x / W * 2 - 1) * th * W / H) + u * ((1 - y / H * 2) * th) for y in ys for x in xs])
def nearest(tris):
    best = np.full(len(dirs), np.inf); v0 = tris[:, 0]; e1 = tris[:, 1] - v0; e2 = tris[:, 2] - v0; s = P - v0; q = np.cross(s, e1); far_num = np.einsum('ij,ij->i', e2, q)
    for i, d in enumerate(dirs):
        h = np.cross(d, e2); a = np.einsum('ij,ij->i', e1, h); ok = np.abs(a) > 1e-14; a2 = np.where(ok, a, 1.0)
        uu = np.einsum('ij,ij->i', s, h) / a2; vv = (q @ d) / a2; far = far_num / a2; hit = ok & (uu >= 0) & (uu <= 1) & (vv >= 0) & (uu + vv <= 1) & (far > 1e-6)
        if hit.any(): best[i] = far[hit].min()
    return best
# keep only triangles that can lie in the region's cone: by the angle of their corners to the region's middle ray
mid = dirs.mean(0); mid /= np.linalg.norm(mid); cosmin = min(float((d / np.linalg.norm(d)) @ mid) for d in dirs) - 0.02
first = np.full(len(dirs), np.inf); who = np.full(len(dirs), -1); names = []
for fn in sorted(os.listdir(STONE)):
    if not fn.endswith('.glb') or fn.endswith('.cut.glb'): continue
    tri = glb(os.path.join(STONE, fn)); c = tri - P; c = c / np.linalg.norm(c, axis=2, keepdims=True); keep = ((c @ mid) > cosmin).any(axis=1)
    if not keep.any(): continue
    t = nearest(tri[keep]); names.append(fn); nearer = t < first; first[nearer] = t[nearer]; who[nearer] = len(names) - 1
share = {n: round(float((who == k).mean()), 4) for k, n in enumerate(names) if (who == k).any()}; share['nothing of the heart\'s stone folder'] = round(float((who < 0).mean()), 4)
res = {'what': "the trunk's region in the camera of S12: the made file seen first, an even net of rays", 'stone': STONE, 'rays': len(dirs), 'net': [NX, NY], 'boxPx': box, 'seenFirstShare': dict(sorted(share.items(), key=lambda kv: -kv[1]))}
if OUT: json.dump(res, open(OUT, 'w'), indent=1)
print(json.dumps(res['seenFirstShare'], indent=1))
