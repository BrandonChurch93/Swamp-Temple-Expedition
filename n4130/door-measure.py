#!/usr/bin/env python3
"""note n4130: the round door's take against main's file, by code alone (no picture).
   door-measure.py <main's glb> <the take's glb>   (the layout: a cylinder, centre [0, 1.45, -0.15], size [2.6, 2.6, 0.3])"""
import json, struct, sys, math
import numpy as np
def pts(path):
    b = open(path, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + n]); bn = b[20 + n + 8:]
    out = []; t = 0
    for m in j['meshes']:
        for p in m['primitives']:
            a = j['accessors'][p['attributes']['POSITION']]; v = j['bufferViews'][a['bufferView']]
            o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 12)
            out += [struct.unpack_from('<3f', bn, o + k * st) for k in range(a['count'])]; t += j['accessors'][p['indices']]['count'] // 3
    return np.array(out), t, j
A, ta, ja = pts(sys.argv[1]); B, tb, jb = pts(sys.argv[2])
d = np.array([np.sqrt(((A - p) ** 2).sum(axis=1)).min() for p in B])
mv = d[d > 0.0005]
print('triangles: main', ta, 'take', tb, '| points: main', len(A), 'take', len(B))
print('points of the take further than 0.0005 m from every point of main: %d; the furthest %.4f m; their mean %.4f m' % (len(mv), d.max(), mv.mean() if len(mv) else 0))
print('the take: low', [round(float(v), 3) for v in B.min(axis=0)], 'high', [round(float(v), 3) for v in B.max(axis=0)])
print('the take: greatest radius from the axis (x 0, y 1.45): %.4f m (the layout: 1.3); z from %.4f to %.4f (the layout: -0.3 to 0)' % (float(np.hypot(B[:, 0], B[:, 1] - 1.45).max()), float(B[:, 2].min()), float(B[:, 2].max())))
print('materials:', [m['name'] for m in jb.get('materials', [])], '| nodes posed:', any(any(k in nd for k in ('translation', 'rotation', 'scale', 'matrix')) for nd in jb['nodes']))
