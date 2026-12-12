# Scratch measure, by the layout alone (boxes, not the built models): which pixels of the camera of S04 meet the swamp
# water beside the causeway first, how steeply, and how much of the bed under them the look's own sum lets through.
# run from the repo's root: python3 cast_water.py   (reads world/layout.json and config/look.json; writes nothing)
import json, math
import numpy as np
L = json.load(open('world/layout.json')); look = json.load(open('config/look.json'))['water']
a = [x for x in L['areas'] if str(x.get('id')) == '3'][0]
cam = [c for c in a['cameras'] if 'S04' in json.dumps(c) or '04' in str(c.get('picture', ''))][0] if a.get('cameras') else None
print('camera:', json.dumps({k: cam[k] for k in ('p', 'look_at', 'vfov_deg', 'picture_size') if k in cam}))
p = np.array(cam['p'], float); la = np.array(cam['look_at'], float); vf = math.radians(cam['vfov_deg']); W, H = 2720, 1530
f = la - p; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(vf / 2)
boxes = []
for ar in L['areas']:
    for s in ar.get('solids', []):
        if s.get('shape') != 'box' or s.get('turn_y_deg', 0) != 0: continue
        c = np.array(s['centre'], float); h = np.array(s['size'], float) / 2
        boxes.append((s['name'], s.get('kind'), c - h, c + h, str(ar.get('id'))))
def first(o, d):
    best = (1e9, None)
    for name, kind, lo, hi, area in boxes:
        with np.errstate(divide='ignore', invalid='ignore'):
            t1 = (lo - o) / d; t2 = (hi - o) / d
        tn = np.nanmax(np.minimum(t1, t2)); tf = np.nanmin(np.maximum(t1, t2))
        if tf >= max(tn, 1e-6) and tn < best[0] and tn > 1e-6: best = (tn, (name, kind, area))
    return best
STEP = 8; n = 0; water = 0; sines = []; zs = []; kinds = {}
see = look['seeIntoM']; floor = look['fresnelFloor01']; bend = 1 / (((1 + math.sqrt(floor)) / (1 - math.sqrt(floor))) ** 2)
through = []
for py in range(STEP // 2, H, STEP):
    for px in range(STEP // 2, W, STEP):
        d = f + r * ((px - W / 2) / (H / 2) * t) + u * ((H / 2 - py) / (H / 2) * t); d /= np.linalg.norm(d)
        tn, hit = first(p, d); n += 1
        key = 'nothing of the layout' if hit is None else ('%s (area %s)' % (hit[1], hit[2]))
        kinds[key] = kinds.get(key, 0) + 1
        if hit and hit[1] == 'water' and hit[2] == '3':
            water += 1; s = -d[1]; sines.append(s); zs.append((p + d * tn)[2])
            down = math.sqrt(1 - (1 - s * s) * bend)
            through.append(math.exp(-1.0 / (down * see)))
print('pixels read: %d (every %dth each way); first met the causeway\'s water: %d (%.2f percent of the frame)' % (n, STEP, water, 100 * water / n))
for k, v in sorted(kinds.items(), key=lambda kv: -kv[1])[:8]: print('  first met: %-28s %.2f percent' % (k, 100 * v / n))
if water:
    sines = np.array(sines); zs = np.array(zs); through = np.array(through)
    print('where the water is met: z %.1f..%.1f; the sight\'s sine down %.3f..%.3f (%.1f..%.1f degrees over the water)' % (zs.min(), zs.max(), sines.min(), sines.max(), math.degrees(math.asin(sines.min())), math.degrees(math.asin(sines.max()))))
    print('seeIntoM %.2f, bend %.3f (from fresnelFloor01 %.2f): the share of the bed\'s light kept at 1.0 m under the top, by exp(-depth/(sightDownUnder*seeIntoM)): %.4f..%.4f, middle %.4f' % (see, bend, floor, through.min(), through.max(), float(np.median(through))))
for depth in (0.8, 1.0):
    print('straight down at %.1f m under the top: %.4f' % (depth, math.exp(-depth / see)))
