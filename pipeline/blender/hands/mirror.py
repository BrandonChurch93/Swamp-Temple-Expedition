# The other hand: the built hand's file mirrored across the plane of its own across axis, as a second file.
# A mirrored pose would turn the faces inside out, so the file itself is mirrored: every place, normal and
# tangent, the order of every triangle's corners, every node's place and turn, and the skin's bind matrices.
#
#   python3 pipeline/blender/hands/mirror.py <folder with hand-<built side>.glb and .nodes.json>
#
# Plain Python: it reads and writes the model file's own tables and asks nothing of Blender.
import json, os, struct, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(HERE, 'proportions.json')))
BUILT = P['builtSide']; SIDES = P['sides']; OTHER = [s for s in SIDES if s != BUILT][0]
KINDS = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
TYPES = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}

def turn(q): return [q[0], -q[1], -q[2], q[3]]
def place(p): return [-p[0], p[1], p[2]]

def main(folder):
    raw = open(os.path.join(folder, 'hand-%s.glb' % BUILT), 'rb').read()
    n = struct.unpack_from('<I', raw, 12)[0]; doc = json.loads(raw[20:20 + n])
    start = 20 + n; size = struct.unpack_from('<I', raw, start)[0]; blob = bytearray(raw[start + 8:start + 8 + size])
    def table(i):
        a = doc['accessors'][i]; v = doc['bufferViews'][a['bufferView']]; k = KINDS[a['type']]; t = np.dtype(TYPES[a['componentType']])
        assert 'byteStride' not in v or v['byteStride'] == k * t.itemsize, 'a table laid between others is not read here'
        at = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        return a, at, np.frombuffer(bytes(blob[at:at + a['count'] * k * t.itemsize]), dtype=t).reshape(a['count'], k).copy()
    def put(at, arr): blob[at:at + arr.nbytes] = arr.tobytes()
    seen = set()
    for mesh in doc['meshes']:
        for prim in mesh['primitives']:
            assert prim.get('mode', 4) == 4, 'triangles only'
            for name, i in prim['attributes'].items():
                if i in seen or name not in ('POSITION', 'NORMAL', 'TANGENT'): continue
                seen.add(i); a, at, arr = table(i); arr[:, 0] *= -1
                if name == 'TANGENT': arr[:, 3] *= -1
                if name == 'POSITION': a['min'] = arr.min(axis=0).tolist(); a['max'] = arr.max(axis=0).tolist()
                put(at, arr)
            i = prim['indices']
            if i not in seen:
                seen.add(i); a, at, arr = table(i); tri = arr.reshape(-1, 3)[:, [0, 2, 1]].reshape(-1, 1); put(at, np.ascontiguousarray(tri))
    S = np.diag([-1.0, 1.0, 1.0, 1.0]).astype(np.float32)
    for skin in doc.get('skins', []):
        i = skin['inverseBindMatrices']
        if i in seen: continue
        seen.add(i); a, at, arr = table(i)
        mats = arr.reshape(-1, 4, 4).transpose(0, 2, 1)                     # the file holds each matrix column by column
        mats = S @ mats @ S; put(at, np.ascontiguousarray(mats.transpose(0, 2, 1).reshape(-1, 16).astype(np.float32)))
    for node in doc['nodes']:
        assert 'matrix' not in node, 'a node held as a matrix is not read here'
        if 'translation' in node: node['translation'] = place(node['translation'])
        if 'rotation' in node: node['rotation'] = turn(node['rotation'])
    text = json.dumps(doc, separators=(',', ':')).encode(); text += b' ' * (-len(text) % 4)
    out = os.path.join(folder, 'hand-%s.glb' % OTHER)
    with open(out, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(text) + 8 + len(blob)))
        f.write(struct.pack('<I4s', len(text), b'JSON')); f.write(text)
        f.write(struct.pack('<I4s', len(blob), b'BIN\0')); f.write(bytes(blob))
    rec = json.load(open(os.path.join(folder, 'hand-%s.nodes.json' % BUILT)))
    rec['side'] = OTHER; rec['mirrorOf'] = rec['file']; rec['file'] = 'hand-%s.glb' % OTHER; rec['bytes'] = os.path.getsize(out)
    rec['rest'] = {k: {'q': turn(v['q']), 'p': place(v['p'])} for k, v in rec['rest'].items()}
    rec['turns'] = {pose: {k: turn(q) for k, q in t.items()} for pose, t in rec['turns'].items()}
    for b in rec['bones']: b['head'] = place(b['head']); b['tail'] = place(b['tail'])
    lo, hi = rec['boxM']['across']; rec['boxM']['across'] = [-hi, -lo]
    if 'grip' in rec: rec['grip']['centre'] = place(rec['grip']['centre']); rec['grip']['axis'] = place(rec['grip']['axis'])
    json.dump(rec, open(os.path.join(folder, 'hand-%s.nodes.json' % OTHER), 'w'), indent=1)
    print('MIRROR', json.dumps({'file': rec['file'], 'bytes': rec['bytes']}))

main(sys.argv[1])
