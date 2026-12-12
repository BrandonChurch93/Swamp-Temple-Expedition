# Note n4486, point 3: the masks (the points' colours: red moss, green wet, blue open) of the beds that meet at z 20, read from the files.
# No build, no draw.
import json, struct, sys, numpy as np
CT = {5126: ('f', 4), 5123: ('H', 2), 5121: ('B', 1), 5125: ('I', 4)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def read(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]
    def acc(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; c, w = CT[a['componentType']]; k = NC[a['type']]
        off = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride') or w * k
        raw = np.frombuffer(bin_, np.uint8, st * (a['count'] - 1) + w * k, off)
        out = np.stack([np.frombuffer(raw[i * st:i * st + w * k].tobytes(), '<' + c) for i in range(a['count'])]) if st != w * k else np.frombuffer(raw.tobytes(), '<' + c).reshape(-1, k)
        out = out.astype(float)
        if a.get('normalized'): out /= {'H': 65535.0, 'B': 255.0}[c]
        return out
    for m in J['meshes']:
        for p in m['primitives']:
            at = p['attributes']; yield m.get('name'), J['materials'][p['material']]['name'], acc(at['POSITION']), (acc(at['COLOR_0']) if 'COLOR_0' in at else None)
def line(tag, c):
    return '%s: %5d points; red %.2f..%.2f (mean %.2f), green %.2f..%.2f (mean %.2f), blue %.2f..%.2f (mean %.2f), blue under 0.99 at %.0f %%' % (tag, len(c), c[:, 0].min(), c[:, 0].max(), c[:, 0].mean(), c[:, 1].min(), c[:, 1].max(), c[:, 1].mean(), c[:, 2].min(), c[:, 2].max(), c[:, 2].mean(), 100 * (c[:, 2] < 0.99).mean())
for path, centre in ((sys.argv[1] + '/public/models/causeway/bed-beside-the-causeway.bed.glb', (0.0, -2.4, 12.0)), (sys.argv[1] + '/public/models/boardwalk/crossing-bed-under-the-crossing.glb', None), (sys.argv[1] + '/public/models/boardwalk/bed-under-the-boardwalk.glb', None)):
    print(path.split('/')[-1])
    for name, mat, pos, col in read(path):
        if centre is not None: pos = pos + np.array(centre)
        lo, hi = pos.min(0), pos.max(0)
        print('  %s | %s | x %.2f..%.2f y %.2f..%.2f z %.2f..%.2f' % (name, mat, lo[0], hi[0], lo[1], hi[1], lo[2], hi[2]))
        if col is None: print('    no colours at its points: the look takes red 0, green 0, blue 1'); continue
        print('    ' + line('all', col))
        for tag, sel in (('z 19..20.5', (pos[:, 2] >= 19) & (pos[:, 2] <= 20.5)), ('z 20..22', (pos[:, 2] >= 20) & (pos[:, 2] <= 22)), ('x 8..9, z 4..20', (pos[:, 0] >= 8) & (pos[:, 2] <= 20)), ('x 5..9, z 17..20', (pos[:, 0] >= 5) & (pos[:, 0] <= 9) & (pos[:, 2] >= 17) & (pos[:, 2] <= 20)), ('x 5..10, z 20..23', (pos[:, 0] >= 5) & (pos[:, 2] >= 20) & (pos[:, 2] <= 23))):
            if sel.any(): print('    ' + line(tag, col[sel]) + '; y %.2f..%.2f' % (pos[sel][:, 1].min(), pos[sel][:, 1].max()))
