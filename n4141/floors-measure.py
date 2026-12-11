#!/usr/bin/env python3
"""note n4130: the three joined floors' made files against the boxes of the shapes' rows (`things.joins.rows`, the walk's own numbers), by code
alone (no picture).   floors-measure.py <the shapes the run read> <the folder the run wrote>"""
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
    return out, tris, posed, [m['name'] for m in j.get('materials', [])]
shapes = json.load(open(sys.argv[1], encoding='utf8')); out = sys.argv[2]
for sub in ('', 'rough/'):
    table = json.load(open(f'{out}/{sub}models.json'))
    print(sub or 'film', 'table: parts', len(table['parts']), 'triangles', table['triangles'])
    for n, row in enumerate(shapes['things']['joins']['rows'], 1):
        c, z = row['centre'], row['size']; lo = [c[i] - z[i] / 2 for i in range(3)]; hi = [c[i] + z[i] / 2 for i in range(3)]
        P, tris, posed, mats = points(f'{out}/{sub}floor-joined-where-the-layout-lists-none-{n}.glb')
        blo = [min(p[i] for p in P) for i in range(3)]; bhi = [max(p[i] for p in P) for i in range(3)]
        outm = [max(lo[i] - blo[i], bhi[i] - hi[i]) for i in range(3)]; short = [max(blo[i] - lo[i], hi[i] - bhi[i]) for i in range(3)]
        print(f'  {n}: box', [round(v, 3) for v in lo], [round(v, 3) for v in hi], '| file low', [round(v, 3) for v in blo], 'high', [round(v, 3) for v in bhi])
        print(f'     triangles {tris} | points {len(P)} | posed {posed} | materials {mats} | most out of the box by axis, m: {[round(v, 3) for v in outm]} | most short of a face by axis, m: {[round(v, 3) for v in short]}')
