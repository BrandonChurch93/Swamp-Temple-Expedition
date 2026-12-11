#!/usr/bin/env python3
"""note n4130: measures a made file against its solid's box of world/layout.json, by code alone (no picture).
   measure.py <layout.json> <the solid's name> <glb>..."""
import json, struct, sys
def points(path):
    b = open(path, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]
    out = []; tris = 0
    for m in j['meshes']:
        for p in m['primitives']:
            a = j['accessors'][p['attributes']['POSITION']]; v = j['bufferViews'][a['bufferView']]
            o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 12)
            out += [struct.unpack_from('<3f', bin_, o + k * st) for k in range(a['count'])]
            tris += j['accessors'][p['indices']]['count'] // 3
    posed = any(any(k in nd for k in ('translation', 'rotation', 'scale', 'matrix')) for nd in j.get('nodes', []))
    return out, tris, posed
def find(o, name):
    if isinstance(o, dict):
        if o.get('name') == name and 'centre' in o: return o
        for v in o.values():
            r = find(v, name)
            if r: return r
    elif isinstance(o, list):
        for v in o:
            r = find(v, name)
            if r: return r
layout = json.load(open(sys.argv[1], encoding='utf8')); s = find(layout, sys.argv[2])
c, z = s['centre'], s['size']; lo = [c[i] - z[i] / 2 for i in range(3)]; hi = [c[i] + z[i] / 2 for i in range(3)]
print('box of the layout:', [round(v, 3) for v in lo], [round(v, 3) for v in hi])
for g in sys.argv[3:]:
    P, tris, posed = points(g)
    blo = [min(p[i] for p in P) for i in range(3)]; bhi = [max(p[i] for p in P) for i in range(3)]
    out = max(max(lo[i] - blo[i], bhi[i] - hi[i]) for i in range(3))
    corners = []
    for k in range(8):
        q = [hi[i] if k >> i & 1 else lo[i] for i in range(3)]
        corners.append(round(min(sum((p[i] - q[i]) ** 2 for i in range(3)) ** 0.5 for p in P), 3))
    print(g.split('/n4118/')[-1], '| triangles', tris, '| points', len(P), '| posed', posed, '| low', [round(v, 3) for v in blo], 'high', [round(v, 3) for v in bhi], '| most out of the box, m: %.3f' % out)
    print('   nearest point to each corner of the box, m (x low/high, then y, then z):', corners)
