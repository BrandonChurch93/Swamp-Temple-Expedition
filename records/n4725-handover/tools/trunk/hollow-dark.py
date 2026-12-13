# The hollow behind the figure on the heart's trunk: its darkest patch in a still of heart.test and S12's darkest patch at that place, by code
# (the deputy's note n4508, point 3: "the hollow is no darker than S12's darkest patch at that place, read by code"). Nothing is drawn; no picture is changed.
#   python3 hollow-dark.py <ABS out json> name=<ABS png (the picture's shape)>...
# THE PLACE: the hollow as the bake's shapes give it (pipeline/blender/heart/stone-shapes.json, tree hollow: halfWideM, midYM, upM, downM), on the
# trunk's face toward the eye, its box through the layout's camera of S12. PATCHES: squares of the measure tool's own size (122 px of 2720 wide),
# laid edge to edge from the box's middle so that every square lies whole in the box. LIGHT: as `npm run measure` gives it (sRGB bytes to linear,
# 0.2126 R + 0.7152 G + 0.0722 B, the mean of the square); checked here against the tool's own patch 8. PATCH_PX in the environment: a smaller square.
import sys, json, math
import numpy as np
from PIL import Image
R = '/home/user/workspace/ste/out/work/'
L = json.load(open(R + 'wt-far2/world/layout.json')); AR = [a for a in L['areas'] if a.get('unit') == 'heart'][0]
cam = [c for c in AR['cameras'] if c['scene'].startswith('12 ')][0]; S = {s['name']: s for s in AR['solids']}
tr = S['Giant tree of the heart, trunk']; fig = S['Idol']
H = json.load(open(R + 'wt-bake/pipeline/blender/heart/stone-shapes.json'))
def find(o, k):
    if isinstance(o, dict):
        if k in o and isinstance(o[k], dict) and 'halfWideM' in o[k]: return o[k]
        for v in o.values():
            r = find(v, k)
            if r: return r
    if isinstance(o, list):
        for v in o:
            r = find(v, k)
            if r: return r
hol = find(H, 'hollow'); assert hol
P = np.array(cam['p'], float); At = np.array(cam['look_at'], float); W0, H0 = cam['picture_size']
f = (At - P) / np.linalg.norm(At - P); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); th = math.tan(math.radians(cam['vfov_deg'] / 2))
def px(p):
    d = np.array(p) - P; z = d @ f; return ((d @ r / z / th / (W0 / H0) + 1) / 2 * W0, (1 - d @ u / z / th) / 2 * H0)
cx = tr['centre'][0]; zf = tr['centre'][2] + tr['size'][2] / 2
c4 = [px([cx + sx * hol['halfWideM'], y, zf]) for sx in (-1, 1) for y in (hol['midYM'] - hol['downM'], hol['midYM'] + hol['upM'])]
box = [min(c[0] for c in c4), min(c[1] for c in c4), max(c[0] for c in c4), max(c[1] for c in c4)]
fc = [px([fig['centre'][0] + sx * fig['size'][0] / 2, fig['centre'][1] + sy * fig['size'][1] / 2, fig['centre'][2] + sz * fig['size'][2] / 2]) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
fbox = [min(c[0] for c in fc), min(c[1] for c in fc), max(c[0] for c in fc), max(c[1] for c in fc)]
PS = int(__import__('os').environ.get('PATCH_PX', '122')); nx = int((box[2] - box[0]) // PS); ny = int((box[3] - box[1]) // PS); x0 = round((box[0] + box[2]) / 2 - nx * PS / 2); y0 = round((box[1] + box[3]) / 2 - ny * PS / 2)
def light(path):
    im = Image.open(path).convert('RGB'); im = im if im.size == (W0, H0) else im.resize((W0, H0), Image.LANCZOS)   # a smaller still is read at the picture's size, in memory alone
    a = np.asarray(im).astype('f8') / 255
    lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4); return lin @ np.array([0.2126, 0.7152, 0.0722]), a * 255
out = {'hollow': {k: hol[k] for k in ('halfWideM', 'midYM', 'upM', 'downM', 'deepM', 'tone01')}, 'boxPx': [round(v) for v in box], 'figureBoxPx': [round(v) for v in fbox], 'patchPx': PS, 'patchesAcrossDown': [nx, ny], 'firstPatchAt': [x0, y0], 'pictures': {}}
for arg in sys.argv[2:]:
    name, path = arg.split('=', 1); Lm, by = light(path); cells = []
    for j in range(ny):
        for i in range(nx):
            x, y = x0 + i * PS, y0 + j * PS; sl = (slice(y, y + PS), slice(x, x + PS))
            over = max(0, min(x + PS, fbox[2]) - max(x, fbox[0])) * max(0, min(y + PS, fbox[3]) - max(y, fbox[1])) / (PS * PS)
            cells.append({'acrossDown': [i + 1, j + 1], 'at': [x, y], 'light': round(float(Lm[sl].mean()), 5), 'colourBytes': [round(float(by[sl][..., c].mean()), 1) for c in range(3)], 'shareUnderTheFiguresBox': round(over, 2)})
    d = min(cells, key=lambda c: c['light']); tool = round(float(Lm[704:826, 1299:1421].mean()), 5)
    out['pictures'][name] = {'file': path.replace(R, 'out/work/'), 'patches': cells, 'darkest': d, 'meanOfThePatches': round(float(np.mean([c['light'] for c in cells])), 5), 'theToolsPatch8': tool}
    print(name, '| darkest patch', d['acrossDown'], 'light', d['light'], 'bytes', d['colourBytes'], '| mean of the', len(cells), 'patches', out['pictures'][name]['meanOfThePatches'], '| the tool\'s patch 8 here:', tool)
    print('   ', [c['light'] for c in cells])
print('box', out['boxPx'], 'figure', out['figureBoxPx'], 'patches', nx, 'x', ny, 'from', x0, y0)
json.dump(out, open(sys.argv[1], 'w'), indent=1)
