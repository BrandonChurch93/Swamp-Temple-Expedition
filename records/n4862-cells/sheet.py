# note n4867 (VV5), by code: what a drawn sheet for the paint would weigh. The made paint of take 63 is drawn into ONE sheet in memory (cover and red-or-white), packed as PNG in memory, and its bytes are printed.
# No file is written.   python3 sheet.py <folder> <side of the sheet in texels> <mm a texel>
import sys, json, struct, io, math
import numpy as np
from PIL import Image, ImageDraw
src = sys.argv[1]; SIDE = int(sys.argv[2]); MM = float(sys.argv[3]) / 1000; T = json.load(open(src + '/models.json')); paint = T['stone']['murals']['paint']
raw = open(src + '/murals-on-the-right-wall.glb', 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); B = raw[20 + jl + 8:]
CT = {5126: ('f4', 4), 5125: ('u4', 4), 5123: ('u2', 2), 5121: ('u1', 1)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; dt, sz = CT[a['componentType']]; n = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(B, dtype='<' + dt, count=a['count'] * n, offset=o).reshape(a['count'], n).astype(np.float64)
UP = np.array([0, 1., 0]); pp = []
for node in J['nodes']:
    if 'mesh' not in node: continue
    mv = np.array(node.get('translation', [0, 0, 0]))
    for pr in J['meshes'][node['mesh']]['primitives']:
        if J['materials'][pr['material']]['name'] != paint['surface']: continue
        P = acc(pr['attributes']['POSITION']) + mv; I = acc(pr['indices']).astype(int).reshape(-1, 3); tn = acc(pr['attributes']['_TINT'])[:, 0]
        for a, b, c in I: pp.append((P[[a, b, c]], bool(tn[a] >= .5)))
SS = 4; cover = Image.new('L', (SIDE * SS, SIDE * SS), 0); white = Image.new('L', (SIDE * SS, SIDE * SS), 0); dc, dw = ImageDraw.Draw(cover), ImageDraw.Draw(white); x_at = 0; y_at = 0; row_h = 0; placed = []
for st in sorted(paint['stones'], key=lambda s: -s['highM']):
    w, h = math.ceil(st['acrossM'] / MM), math.ceil(st['highM'] / MM)
    if x_at + w > SIDE: x_at = placed[0][1] + 2 if False else x_at; 
    if x_at + w > SIDE: x_at, y_at = placed[-1][0], placed[-1][2] + placed[-1][4] + 2
    placed.append((x_at, w, y_at, st['figure'], h)); r = np.array(st['right']); m = np.array(st['middle'])
    for p, pale in pp:
        a = (p - m) @ r; b = (p - m) @ UP
        if np.all(np.abs(a) <= st['acrossM'] / 2) and np.all(np.abs(b) <= st['highM'] / 2):
            poly = [((x_at + (a[i] + st['acrossM'] / 2) / MM) * SS, (y_at + (st['highM'] / 2 - b[i]) / MM) * SS) for i in range(3)]; dc.polygon(poly, fill=255)
            if pale: dw.polygon(poly, fill=255)
    if y_at == 0: x_at += w + 2
print('placed (x, wide, y, stone, high):', placed, 'fits:', all(x + w <= SIDE and y + h <= SIDE for x, w, y, _, h in placed))
cover = cover.resize((SIDE, SIDE), Image.BOX); white = white.resize((SIDE, SIDE), Image.BOX)
for name, im in (('cover and red-or-white, two numbers a texel (LA)', Image.merge('LA', (white, cover))), ('colour and cover, four numbers a texel (RGBA)', Image.merge('RGBA', (white, white, white, cover)))):
    buf = io.BytesIO(); im.save(buf, 'PNG', optimize=True); print('sheet %d x %d at %.2f mm a texel, %s: %d B as PNG' % (SIDE, SIDE, MM * 1000, name, len(buf.getvalue())))
print('share of the sheet under paint: %.3f' % (np.asarray(cover).astype(float).mean() / 255))
