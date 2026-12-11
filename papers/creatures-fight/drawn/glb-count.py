# Scratch: what a spider file holds of the legs and the fangs, by code: the joints of its skin by name, and how
# many corners of the skin each joint carries (a weight above 0). No picture.
import json, struct, sys, collections
import numpy as np
def read(path):
    b = open(path, 'rb').read()
    magic, ver, length = struct.unpack_from('<III', b, 0)
    off = 12; js = None; binc = None
    while off < length:
        n, kind = struct.unpack_from('<II', b, off); data = b[off + 8: off + 8 + n]; off += 8 + n
        if kind == 0x4E4F534A: js = json.loads(data)
        elif kind == 0x004E4942: binc = data
    return js, binc
CT = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acc(js, binc, i):
    a = js['accessors'][i]; v = js['bufferViews'][a['bufferView']]
    if 'extensions' in v: raise SystemExit('PACKED VIEW ' + json.dumps(v['extensions'])[:200])
    n = NC[a['type']]; dt = np.dtype('<' + CT[a['componentType']]); stride = v.get('byteStride') or dt.itemsize * n
    start = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    out = np.zeros((a['count'], n), dtype=dt)
    for k in range(a['count']):
        out[k] = np.frombuffer(binc, dtype=dt, count=n, offset=start + k * stride)
    if a.get('normalized'):
        out = out.astype(np.float64) / np.iinfo(dt).max
    return out
for path in sys.argv[1:]:
    js, binc = read(path)
    print('FILE', path, 'bytes', len(open(path, 'rb').read()))
    print('  extensionsUsed', js.get('extensionsUsed'), 'meshes', len(js.get('meshes', [])), 'skins', len(js.get('skins', [])), 'nodes', len(js.get('nodes', [])))
    for s in js.get('skins', []):
        names = [js['nodes'][j].get('name', '?') for j in s['joints']]
        print('  JOINTS', len(names), names)
        carried = collections.Counter(); corners = 0; tris = 0
        for m in js['meshes']:
            for p in m['primitives']:
                at = p['attributes']
                if 'JOINTS_0' not in at: continue
                J = acc(js, binc, at['JOINTS_0']); Wt = acc(js, binc, at['WEIGHTS_0'])
                corners += len(J); tris += js['accessors'][p['indices']]['count'] // 3 if 'indices' in p else len(J) // 3
                for c in range(4):
                    for j in J[Wt[:, c] > 0, c]: carried[names[int(j)]] += 1
        print('  CORNERS OF THE SKIN', corners, 'TRIANGLES', tris)
        def group(n):
            l = n.lower()
            return 'fangs' if 'fang' in l else 'legs' if 'leg' in l or 'upper' in l or 'lower' in l else 'body'
        g = collections.Counter(); jn = collections.Counter()
        for n in names: jn[group(n)] += 1
        for n, c in carried.items(): g[group(n)] += c
        print('  JOINTS BY GROUP', dict(jn))
        print('  CORNERS CARRIED BY GROUP (a corner with weight on a joint of the group)', dict(g))
        print('  JOINTS THAT CARRY NO CORNER', [n for n in names if carried[n] == 0])
