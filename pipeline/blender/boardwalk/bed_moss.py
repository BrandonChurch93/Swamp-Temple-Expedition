"""The bed under the landing: its moss mask set full where it lies under the water line (take 155, Dec 8, 2026).

Asked by the deputy's note n3095 (the lead's ruling on my answer (1) to n3094): "The landing's red speckle is mended
YOUR way: the bed's moss mask, inside your own part only (the bed under the landing). The look's wet gloss, its
under-water stain and the outdoor water's settings stay as they are".

SEEN before this was written (the landing's test view on main at batch 97 beside the landing's approved picture,
unmarked): a red-orange speckle on the water at the lower right, in the sun's stripes under the dock. MEASURED by
code: every straight sight through those points first meets this bed, 0.83 to 0.97 m under the water line. What
draws it is the look's (read, not changed): whatever lies under the water line is wet, a wet face of the silt is
glossy, and the low sun ahead of the camera is mirrored in the flat bed; the water's stain leaves the red of it.
PROVEN by quick frames of that view, the red-orange points counted in the lower right by one rule: as it lay 535;
the bed away 0; the bed's wet mask at 0 everywhere 535 (no mask of the bed made it); the bed's moss mask at 1: 0.
The look gives no gloss where moss lies, so a bed that carries its moss mask full under the water mirrors no sun.

The step takes the bed's file as it lies and, with no Blender, sets the red of COLOR_0 (where moss gathers) to
`moss01` for every point that lies under the water line of the file's own area in world/layout.json (read in the
tree named; the area is the one of the unit `unit`). Green (wet) and blue (open) stay; a point at or over the water
line stays as it is; every other byte of the file stays; no point moves; nothing of world/layout.json is changed.
Run on its own output it writes the same bytes. The numbers stand in shapes.json beside this file (bedMoss). No
bpy: binary glTF by hand.

  python3 pipeline/blender/boardwalk/bed_moss.py <bed.glb in> <bed.glb out> <tree whose config and layout are read>
"""
import hashlib, json, os, struct, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
STEP = json.load(open(os.path.join(HERE, 'shapes.json'), encoding='utf8'))['bedMoss']

def main(src, dst, tree):
    cfg = json.load(open(os.path.join(tree, 'config', 'showcase.json'), encoding='utf8'))
    lay = json.load(open(os.path.join(tree, cfg['world']['layout']['path']), encoding='utf8'))
    # Take 162 (Dec 8, 2026; the deputy's note n3311): the bed is the landing's (unit, file) or one of bedMoss.also (the crossing's), told by the file's name.
    beds = [STEP, *STEP.get('also', [])]; bed = next((s for s in beds if s['file'] == os.path.basename(src)), None)
    assert bed is not None, (src, [s['file'] for s in beds])
    area = [a for a in lay['areas'] if a['id'] == cfg['units'][bed['unit']]['area']][0]
    water = float(area['water_level_y'])
    b = bytearray(open(src, 'rb').read()); assert b[:4] == b'glTF' and struct.unpack('<I', b[8:12])[0] == len(b)
    n = struct.unpack('<I', b[12:16])[0]; g = json.loads(bytes(b[20:20 + n])); base = 20 + n + 8
    assert not g.get('extensionsUsed'), g.get('extensionsUsed')
    moved = under = points = 0
    for node in g['nodes']:
        assert not any(k in node for k in ('translation', 'rotation', 'scale', 'matrix')), 'the file stands at its place with no pose'
    for mesh in g['meshes']:
        for prim in mesh['primitives']:
            pa = g['accessors'][prim['attributes']['POSITION']]; ca = g['accessors'][prim['attributes']['COLOR_0']]
            pv = g['bufferViews'][pa['bufferView']]; cv = g['bufferViews'][ca['bufferView']]
            assert pa['componentType'] == 5126 and pa['type'] == 'VEC3' and not pv.get('byteStride')
            assert ca['componentType'] == 5123 and ca['type'] == 'VEC4' and ca.get('normalized') and not cv.get('byteStride') and ca['count'] == pa['count']
            po = base + pv.get('byteOffset', 0) + pa.get('byteOffset', 0); co = base + cv.get('byteOffset', 0) + ca.get('byteOffset', 0)
            P = np.frombuffer(bytes(b[po:po + 12 * pa['count']]), dtype='<f4').reshape(-1, 3)
            C = np.frombuffer(bytes(b[co:co + 8 * ca['count']]), dtype='<u2').reshape(-1, 4).copy()
            low = P[:, 1] < water; full = int(round(float(STEP['moss01']) * 65535))
            moved += int((C[low, 0] != full).sum()); under += int(low.sum()); points += len(P)
            C[low, 0] = full
            # Take 162, third pass (Dec 8, 2026): a bed of bedMoss.also that names deep01 also gets the blue of COLOR_0 (open skin) set to
            # 1 - deep01 under the water line: the bed lies deep. A bed that names no deep01 (the landing's) keeps its blue.
            if 'deep01' in bed:
                C[low, 2] = int(round((1 - float(bed['deep01'])) * 65535))
            b[co:co + 8 * ca['count']] = C.astype('<u2').tobytes()
    open(dst, 'wb').write(bytes(b))
    print('bed moss:', os.path.basename(src), 'water line y', water, '| points', points, '| under the water line', under, '| moss mask moved on', moved,
          '| bytes', len(b), '| sha256', hashlib.sha256(bytes(b)).hexdigest())

if __name__ == '__main__':
    main(*sys.argv[1:4])
