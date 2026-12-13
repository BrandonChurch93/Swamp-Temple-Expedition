# Which made file each pixel of a view sees first: rays from a camera of world/layout.json through the heart's made files.
# Reads files only; draws nothing. blender -b --python idbuf.py -- <repo> <stone folder> <out.npz> [px py pz lx ly lz vfov] [W H]
import sys, os, json, math
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
a = sys.argv[sys.argv.index('--') + 1:]
R, STONE, OUT = a[0], a[1], a[2]
sys.path.insert(0, os.path.join(R, 'out/work/measure-shape')); import glb
L = json.load(open(os.path.join(R, 'world/layout.json')))
A = [x for x in L['areas'] if x['id'] == '8'][0]
cam = A['cameras'][0]
p, la, vf = cam['p'], cam['look_at'], cam['vfov_deg']
if len(a) >= 10: p = [float(x) for x in a[3:6]]; la = [float(x) for x in a[6:9]]; vf = float(a[9])
W, H = (int(a[10]), int(a[11])) if len(a) >= 12 else (1280, 720)
top = os.environ.get('TOP') or os.path.join(R, 'public/models/heart')   # TOP: another folder for the crown's and the boughs' files
files = [os.path.join(STONE, f) for f in sorted(os.listdir(STONE)) if f.endswith('.glb') and not f.endswith('.cut.glb')]
files += [os.path.join(top, f) for f in sorted(os.listdir(top)) if f.endswith('.glb')]
files += [os.path.join(R, 'public/models/hands/idol.glb')]
files = [f for f in files if os.path.basename(f) not in os.environ.get('WITHOUT', '').split(',')]
idol = [s for s in A['solids'] if s['name'] == 'Idol'][0]
verts = []; polys = []; owner = []; names = []; mats = []; matOf = []
for fi, f in enumerate(files):
    names.append(os.path.basename(f))
    for pr in glb.read(f):
        P = pr['P']
        if names[-1] == 'idol.glb': P = P + np.array([idol['centre'][0], idol['centre'][1] - idol['size'][1] / 2, idol['centre'][2]])
        base = len(verts); verts.extend(P.tolist()); polys.extend((pr['I'] + base).tolist()); owner.extend([fi] * len(pr['I']))
        if pr['material'] not in mats: mats.append(pr['material'])
        matOf.extend([mats.index(pr['material'])] * len(pr['I']))
print('files', len(files), 'verts', len(verts), 'tris', len(polys))
tree = BVHTree.FromPolygons([Vector(v) for v in verts], polys, all_triangles=True)
P = Vector(p); f = (Vector(la) - P).normalized(); r = f.cross(Vector((0, 1, 0))).normalized(); u = r.cross(f)
th = math.tan(math.radians(vf) / 2); tw = th * W / H
ids = np.full((H, W), -1, np.int16); mid = np.full((H, W), -1, np.int16); dist = np.zeros((H, W), np.float32)
for y in range(H):
    sy = (1 - (y + 0.5) / H * 2) * th
    for x in range(W):
        sx = ((x + 0.5) / W * 2 - 1) * tw
        d = (f + r * sx + u * sy).normalized()
        loc, nor, idx, dd = tree.ray_cast(P, d)
        if idx is not None: ids[y, x] = owner[idx]; mid[y, x] = matOf[idx]; dist[y, x] = dd
np.savez_compressed(OUT, ids=ids, mid=mid, dist=dist, names=np.array(names), mats=np.array(mats), cam=np.array(p + la + [vf]))
print('saved', OUT)
