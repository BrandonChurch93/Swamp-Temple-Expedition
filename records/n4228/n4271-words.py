# n4271 point 1, by code (no picture opened): where the words of roots.murals.order stand, and where they and the murals fall in the frames of escape.test (S13) and spider.test (S08).
import json, math
import numpy as np
L = json.load(open('world/layout.json')); C = json.load(open('config/showcase.json'))
roots = [a for a in L['areas'] if a.get('unit') == 'roots'][0]
mur = [s for s in roots['solids'] if s['name'].startswith('Murals')][0]
c, size = mur['centre'], mur['size']
stop = sorted(roots['path'], key=lambda p: math.hypot(p['p'][0] - c[0], p['p'][2] - c[2]))[0]['p']
eyes = [stop[0], stop[1] + C['walk']['eyeHeightM'], stop[2]]
across, along = (0, 2) if size[0] <= size[2] else (2, 0)
side = math.copysign(1, c[across] - stop[across]); face = c[across] - side * size[across] / 2
span = lambda s, k: (s['centre'][k] - s['size'][k] / 2, s['centre'][k] + s['size'][k] / 2)
meet = lambda a, b: a[0] < b[1] and b[0] < a[1]
bw = C['walk']['bodyWidthM']; near = (face - bw, face) if side > 0 else (face, face + bw)
piers = [s for s in roots['solids'] if s.get('size') and not s.get('moves') and s is not mur and meet(span(s, across), near) and meet(span(s, 1), span(mur, 1)) and meet(span(s, along), span(mur, along))]
free = [span(mur, along)]
for p in piers:
    f, t = span(p, along); free = [x for a, b in free for x in ((a, min(b, f)), (max(a, t), b)) if x[1] > x[0]]
w = sorted(free, key=lambda x: -(x[1] - x[0]))[0]
aim = [c[0], c[1] + size[1] / 4, c[2]]; aim[along] = (w[0] + w[1]) / 2
to = [aim[i] - eyes[i] for i in range(3)]; by = C['messages']['readDistanceM'] / math.hypot(*to)
at = [eyes[i] + to[i] * by for i in range(3)]
out = {'stop': stop, 'eyes': eyes, 'piersBefore': [p['name'] for p in piers], 'aim': aim, 'readDistanceM': C['messages']['readDistanceM'], 'wordsAt': [round(v, 3) for v in at], 'murals': {'centre': c, 'size': size}}
def cams():
    for a in L['areas']:
        for cam in a.get('cameras', []):
            yield a['id'], cam
def ndc(cam, p, aspect=16 / 9):
    e = np.array(cam['p'], float); t = np.array(cam['look_at'], float)
    f = t - e; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    d = np.array(p, float) - e; z = d @ f
    th = math.tan(math.radians(cam['vfov_deg']) / 2)
    return [round(float((d @ r) / (z * th * aspect)), 3), round(float((d @ u) / (z * th)), 3), round(float(z), 3)]
for aid, cam in cams():
    key = cam.get('key') or cam.get('picture') or cam.get('name')
    if not any(k in cam.get('scene', '') for k in ('13 ', '08 ', '07 ')): continue
    corners = [[c[0] - size[0] / 2, c[1] + sy * size[1] / 2, c[2] + sz * size[2] / 2] for sy in (-1, 1) for sz in (-1, 1)]
    out[f"camera of area {aid}, {cam['scene']}, p {cam['p']} look_at {cam['look_at']} vfov {cam['vfov_deg']}"] = {'wordsNdc(x right, y up, metres ahead)': ndc(cam, at), 'muralsCornersNdc': [ndc(cam, k) for k in corners]}
print(json.dumps(out, indent=1))
# The line's two ends in each frame: the sheet faces the camera (src/core/letters.ts, facing); the line is 1.648 m long (MEASURED by lit.test's print in out/work/n4118/n4198-quick.raw.log, line 668).
LONG = 1.648
def ends(camp):
    o = np.array(camp, float) - np.array(at); o /= np.linalg.norm(o)
    r = np.array([o[2], 0, -o[0]]); r /= np.linalg.norm(r)
    return [list(np.array(at) - r * LONG / 2), list(np.array(at) + r * LONG / 2)]
test = {'p': [0.075, 0.275, -15.086], 'look_at': [-0.107, 1.506, -19.928], 'vfov_deg': 58.84}
fl = roots['floor_y']; h = [test['look_at'][0] - test['p'][0], test['look_at'][2] - test['p'][2]]
wp = [test['p'][0], fl + C['walk']['eyeHeightM'], test['p'][2]]
walker = {'p': wp, 'look_at': [wp[0] + h[0], wp[1], wp[2] + h[1]], 'vfov_deg': None}
fov = C['formats']['captureFovDegrees']
print(json.dumps({'captureFovDegrees': fov, 'rootsFloorY': fl}))
# the walker's still: is the fov across or down? both are printed
for name, cam, vf in (('the test camera (S07, S08, S13)', test, 58.84), ('the walker camera, fov taken as down', walker, fov if isinstance(fov, (int, float)) else None), ('the walker camera, fov taken as across', walker, math.degrees(2 * math.atan(math.tan(math.radians(fov) / 2) * 9 / 16)) if isinstance(fov, (int, float)) else None)):
    if vf is None: continue
    cam = dict(cam, vfov_deg=vf)
    a, b = ends(cam['p'])
    print(name, 'vfov', round(vf, 2), '| line start (left as read)', ndc(cam, a), '| middle', ndc(cam, at), '| line end', ndc(cam, b))
