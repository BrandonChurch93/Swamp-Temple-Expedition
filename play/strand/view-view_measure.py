#!/usr/bin/env python3
"""How many texels of its moss sheet a pixel of a judged view covers, per trunk file, by code from the scene.
Reads: world/layout.json (the camera of the view's picture), public/models/boardwalk/models.json (which files
wear which sheet), each trunk's .glb (the triangles of its material `hanging-moss`: places and sheet places),
the sheet's size from its PNG header. Draws nothing, opens no picture's pixels. Hidden triangles are NOT taken
out (no depth is drawn): every moss triangle that lies whole before the camera and inside the picture counts,
weighted by the pixels it covers.
Usage: view_measure.py <area index in layout.areas> <file prefix> [x0 y0 x1 y1]"""
import json, struct, sys, math
import numpy as np

ROOT = '/home/user/workspace/ste-pairs/'
area, prefix = int(sys.argv[1]), sys.argv[2]
box = [float(v) for v in sys.argv[3:7]] if len(sys.argv) >= 7 else None
layout = json.load(open(ROOT + 'world/layout.json'))
cam = layout['areas'][area]['cameras'][0]
W, H = cam['picture_size']
p, at, vfov = np.array(cam['p'], float), np.array(cam['look_at'], float), cam['vfov_deg']
fwd = at - p; fwd /= np.linalg.norm(fwd)
right = np.cross(fwd, [0, 1, 0]); right /= np.linalg.norm(right)
up = np.cross(right, fwd)
f = (H / 2) / math.tan(math.radians(vfov) / 2)  # pixels per unit of tan

models = json.load(open(ROOT + 'public/models/boardwalk/models.json'))
D = ROOT + 'public/models/boardwalk/'

def png_size(path):
    b = open(path, 'rb').read(24)
    return struct.unpack('>II', b[16:24])

COMP = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
NUM = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}

def glb(path):
    b = open(path, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    doc = json.loads(b[20:20 + n].decode('utf8'))
    o = 20 + n
    m = struct.unpack('<I', b[o:o + 4])[0]
    return doc, b[o + 8:o + 8 + m]

def accessor(doc, bin_, i):
    a = doc['accessors'][i]; v = doc['bufferViews'][a['bufferView']]
    c, size = COMP[a['componentType']]; k = NUM[a['type']]
    start = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = v.get('byteStride') or size * k
    out = np.empty((a['count'], k), float)
    for r in range(a['count']):
        out[r] = struct.unpack_from('<' + c * k, bin_, start + r * stride)
    if a.get('normalized'):
        out /= {'B': 255.0, 'H': 65535.0, 'b': 127.0, 'h': 32767.0}[c]
    return out

def node_matrix(n):
    if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
    M = np.eye(4)
    if 'scale' in n: M = np.diag(list(n['scale']) + [1.0]) @ M
    if 'rotation' in n:
        x, y, z, w = n['rotation']
        R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 0], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 0], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y), 0], [0, 0, 0, 1]])
        M = R @ M
    if 'translation' in n:
        T = np.eye(4); T[:3, 3] = n['translation']; M = T @ M
    return M

def moss_triangles(path):
    doc, bin_ = glb(path)
    names = [m.get('name', '') for m in doc.get('materials', [])]
    posed = 0
    out = []
    def visit(i, M):
        nonlocal posed
        n = doc['nodes'][i]; L = node_matrix(n)
        if not np.allclose(L, np.eye(4)): posed += 1
        M = M @ L
        if 'mesh' in n:
            for prim in doc['meshes'][n['mesh']]['primitives']:
                if names[prim.get('material', -1)] != 'hanging-moss' if 'material' in prim else True: continue
                P = accessor(doc, bin_, prim['attributes']['POSITION'])
                P = (np.c_[P, np.ones(len(P))] @ M.T)[:, :3]
                UV = accessor(doc, bin_, prim['attributes']['TEXCOORD_0'])
                I = accessor(doc, bin_, prim['indices']).astype(int).reshape(-1, 3) if 'indices' in prim else np.arange(len(P)).reshape(-1, 3)
                out.append((P, UV, I))
        for c in n.get('children', []): visit(c, M)
    for s in doc['scenes'][doc.get('scene', 0)]['nodes']: visit(s, np.eye(4))
    return out, posed

def wq(values, weights, q):
    o = np.argsort(values); v, w = values[o], weights[o]; c = np.cumsum(w)
    return float(v[np.searchsorted(c, q * c[-1])])

print(f"view: layout.areas[{area}] camera of {cam['scene']}, picture {W} x {H}, p {cam['p']}, look_at {cam['look_at']}, vfov {vfov}; {f:.1f} px per unit of tan" + (f"; box {box}" if box else '; whole picture'))
print('file | sheet | size | moss triangles | in the picture | pixels they cover | texels per pixel ACROSS (level): quarter, middle, three quarters | DOWN: middle | sqrt(area): middle | nodes with a pose')
for file, maps in models['mapsByFile'].items():
    if not file.startswith(prefix) or 'hanging-moss' not in maps: continue
    sheet = maps['hanging-moss']['colour']; sw, sh = png_size(D + sheet)
    prims, posed = moss_triangles(D + file)
    across, down, both, weight = [], [], [], []
    total = 0
    for P, UV, I in prims:
        total += len(I)
        rel = P - p
        z = rel @ fwd
        px = np.c_[W / 2 + f * (rel @ right) / np.where(z > 1e-6, z, np.nan), H / 2 - f * (rel @ up) / np.where(z > 1e-6, z, np.nan)]
        tx = np.c_[UV[:, 0] * sw, UV[:, 1] * sh]
        for a, b, c in I:
            if not (z[a] > 0.05 and z[b] > 0.05 and z[c] > 0.05): continue
            q = px[[a, b, c]]
            lo = box if box else [0, 0, W, H]
            cx, cy = q.mean(axis=0)
            if not (lo[0] <= cx < lo[2] and lo[1] <= cy < lo[3]): continue
            E = np.array([q[1] - q[0], q[2] - q[0]]).T      # pixel edges as columns
            T = np.array([tx[b] - tx[a], tx[c] - tx[a]]).T  # texel edges as columns
            det = np.linalg.det(E)
            if abs(det) < 1e-9: continue
            J = T @ np.linalg.inv(E)                         # texels per pixel: d(texel)/d(pixel)
            across.append(np.linalg.norm(J[:, 0])); down.append(np.linalg.norm(J[:, 1]))
            both.append(math.sqrt(abs(np.linalg.det(J)))); weight.append(abs(det) / 2)
    if not weight:
        print(f'{file} | {sheet} | {sw} x {sh} | {total} | 0 | 0 | none in the picture | - | - | {posed}'); continue
    A, Dn, B, Wt = map(np.array, (across, down, both, weight))
    print(f'{file} | {sheet} | {sw} x {sh} | {total} | {len(Wt)} | {Wt.sum():.0f} | {wq(A, Wt, .25):.2f}, {wq(A, Wt, .5):.2f}, {wq(A, Wt, .75):.2f} | {wq(Dn, Wt, .5):.2f} | {wq(B, Wt, .5):.2f} | {posed}')
