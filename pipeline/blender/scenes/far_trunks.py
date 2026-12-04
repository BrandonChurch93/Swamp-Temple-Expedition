# The one file of shapes that look_builder's far trunks beyond the areas read (src/world/outside.ts keeps the code; the lead's
# note n2150 of Dec 3, 2026, 11:53 PM MT, point 3: "agree with it in one mail how your models come in through its hook").
#
#   python3 pipeline/blender/scenes/far_trunks.py --out <folder>
#
# Plain Python, no Blender: the file is written here byte for byte, so the same seed gives the same file on every machine.
# The seed is the config's (seed); every number of the shapes is in far-trunks.json beside this file.
import json, math, os, random, struct, sys, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
sys.path.insert(0, HERE)
import trunks
def flag(name, default=None): return sys.argv[sys.argv.index('--' + name) + 1] if '--' + name in sys.argv else default
CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8')); SEED = CFG['seed']
D = json.load(open(os.path.join(HERE, 'far-trunks.json'), encoding='utf8')); P, F = D['shape'], D['file']

bin_ = bytearray(); views, accessors, meshes, nodes = [], [], [], []
def put(data, fmt, kind, count, target, lo=None, hi=None):
    while len(bin_) % 4: bin_.append(0)
    views.append({'buffer': 0, 'byteOffset': len(bin_), 'byteLength': len(data), 'target': target}); bin_.extend(data)
    accessors.append({'bufferView': len(views) - 1, 'componentType': fmt, 'count': count, 'type': kind, **({'min': lo, 'max': hi} if lo else {})}); return len(accessors) - 1
for k in range(F['nodes']):
    t = trunks.trunk(random.Random(f"{SEED}:far-trunks:{k}"), P, 1.0, 1.0, F['underOfHeight'])
    pos = [p for row in t['rows'] for p in row]; nor = [v for row in t['normals'] for v in row]; uv = [v for row in t['uv'] for v in row]; tri = trunks.triangles(len(t['rows']), P['around'])
    if len(tri) > F['mostTrianglesANode']: raise SystemExit(f"{len(tri)} triangles in a node: more than {F['mostTrianglesANode']}")
    a_pos = put(b''.join(struct.pack('<3f', *p) for p in pos), 5126, 'VEC3', len(pos), 34962, [min(p[i] for p in pos) for i in range(3)], [max(p[i] for p in pos) for i in range(3)])
    a_nor = put(b''.join(struct.pack('<3f', *v) for v in nor), 5126, 'VEC3', len(nor), 34962)
    a_uv = put(b''.join(struct.pack('<2f', *v) for v in uv), 5126, 'VEC2', len(uv), 34962)
    a_idx = put(b''.join(struct.pack('<3H', *f) for f in tri), 5123, 'SCALAR', len(tri) * 3, 34963)
    meshes.append({'name': f"{F['nodeName']}{k}", 'primitives': [{'attributes': {'POSITION': a_pos, 'NORMAL': a_nor, 'TEXCOORD_0': a_uv}, 'indices': a_idx, 'material': 0}]})
    nodes.append({'name': f"{F['nodeName']}{k}", 'mesh': k})
    print('NODE', nodes[-1]['name'], len(tri), 'triangles,', t['fins'], 'fins, the widest reaching', round(t['reach'], 2), 'half-widths out at the water; x', round(min(p[0] for p in pos), 2), round(max(p[0] for p in pos), 2), 'y', round(min(p[1] for p in pos), 3), round(max(p[1] for p in pos), 3), 'z', round(min(p[2] for p in pos), 2), round(max(p[2] for p in pos), 2))
while len(bin_) % 4: bin_.append(0)
g = {'asset': {'version': '2.0', 'generator': 'pipeline/blender/scenes/far_trunks.py'}, 'scene': 0, 'scenes': [{'nodes': list(range(len(nodes)))}], 'nodes': nodes, 'meshes': meshes,
     'materials': [{'name': F['material'], 'pbrMetallicRoughness': {'metallicFactor': 0.0, 'roughnessFactor': 1.0}}], 'accessors': accessors, 'bufferViews': views, 'buffers': [{'byteLength': len(bin_)}]}
js = json.dumps(g, separators=(',', ':')).encode('utf8'); js += b' ' * (-len(js) % 4)
out = flag('out') or '.'; os.makedirs(out, exist_ok=True); path = os.path.join(out, F['name'])
data = struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(js) + 8 + len(bin_)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(bin_), b'BIN\0') + bytes(bin_)
open(path, 'wb').write(data); print('MADE', path, len(data), 'bytes', 'sha256', hashlib.sha256(data).hexdigest())
