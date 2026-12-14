#!/usr/bin/env python3
# Where the reader's two boxes of the picture S13 meet the hall's side walls, and where the config's lips fall in
# the same panel (the deputy's note n4808, Dec 13, 2026). Sums only: reads world/layout.json and
# config/showcase.json (given as paths); opens no picture, draws nothing, changes no file.
#   python3 bursts.py <world/layout.json> <config/showcase.json>
import json, math, sys

layout = json.load(open(sys.argv[1])); config = json.load(open(sys.argv[2]))
PANEL = (1280, 720)
BOXES = {'left burst': (150, 300, 190, 330), 'right burst': (1050, 1180, 190, 330)}  # x0, x1, y0, y1 (the reader's)

# The camera: the layout's camera whose picture is "SR3 13 Escape Inside".
cam = next(c for a in layout['areas'] for c in a.get('cameras', []) if 'SR3 13 Escape Inside' in c['picture'])
hall = next(a for a in layout['areas'] if a['id'] == '6')
sub = lambda a, b: [a[i] - b[i] for i in range(3)]
dot = lambda a, b: sum(a[i] * b[i] for i in range(3))
cross = lambda a, b: [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
def unit(a):
    l = math.sqrt(dot(a, a)); return [x / l for x in a]

def basis(p, look_at, vfov_deg, aspect):
    ahead = unit(sub(look_at, p)); right = unit(cross(ahead, [0, 1, 0])); up = cross(right, ahead)
    high = math.tan(math.radians(vfov_deg) / 2)
    return dict(p=p, ahead=ahead, right=right, up=up, high=high, wide=high * aspect)

ASPECT = cam['picture_size'][0] / cam['picture_size'][1]
C = basis(cam['p'], cam['look_at'], cam['vfov_deg'], ASPECT)

def ray(c, px, py):
    nx = px / PANEL[0] * 2 - 1; ny = 1 - py / PANEL[1] * 2
    return unit([c['ahead'][i] + c['right'][i] * nx * c['wide'] + c['up'][i] * ny * c['high'] for i in range(3)])

def to_panel(c, at):
    d = sub(at, c['p']); ahead = dot(d, c['ahead'])
    return ((dot(d, c['right']) / ahead / c['wide'] + 1) / 2 * PANEL[0], (1 - dot(d, c['up']) / ahead / c['high']) / 2 * PANEL[1], ahead)

def meet_x(c, px, py, x):
    d = ray(c, px, py)
    if abs(d[0]) < 1e-12: return None
    t = (x - c['p'][0]) / d[0]
    return None if t <= 0 else (c['p'][1] + t * d[1], c['p'][2] + t * d[2], t)

# The hall's fixed solids as boxes (no turn but one floor root, left out; voids, moving things and what the camera hides are left out).
def solid_boxes():
    out = []
    for s in hall['solids']:
        if s['kind'] in ('void', 'root', 'prop') or s.get('moves') or s['turn_y_deg'] != 0: continue
        lo = [s['centre'][i] - s['size'][i] / 2 for i in range(3)]; hi = [s['centre'][i] + s['size'][i] / 2 for i in range(3)]
        out.append((s['name'], lo, hi))
    return out
SOLIDS = solid_boxes()

def first_solid(c, px, py):
    d = ray(c, px, py); best = None
    for name, lo, hi in SOLIDS:
        t0, t1 = 0.0, 1e9
        for i in range(3):
            if abs(d[i]) < 1e-12:
                if not (lo[i] <= c['p'][i] <= hi[i]): t0, t1 = 1, 0; break
                continue
            a = (lo[i] - c['p'][i]) / d[i]; b = (hi[i] - c['p'][i]) / d[i]
            t0 = max(t0, min(a, b)); t1 = min(t1, max(a, b))
        if t0 <= t1 and t0 > 1e-6 and (best is None or t0 < best[0]): best = (t0, name)
    if best is None: return ('nothing', None)
    return (best[1], [c['p'][i] + best[0] * d[i] for i in range(3)])

def wall_face(name_start, inner_sign):
    s = next(s for s in hall['solids'] if s['name'].startswith(name_start))
    return s['centre'][0] + inner_sign * s['size'][0] / 2
FACE = {'left burst': wall_face('Left wall', +1), 'right burst': wall_face('Right wall, lower', -1)}
lips = config['units']['escape']['build']['torrents']['lips']
LIP_X = {'left burst': lips['left']['min'][0], 'right burst': lips['right']['min'][0]}
FLOOR = hall['floor_y']

print('CAMERA (MEASURED: read from world/layout.json, area 9, cameras)')
print('  picture', cam['picture']); print('  p', cam['p'], 'look_at', cam['look_at'], 'vfov_deg', cam['vfov_deg'], 'picture_size', cam['picture_size'])
print('  fit', cam['fit_numbers'])
print('  built (DEDUCED): ahead = unit(look_at - p) = %s; up vector +y (the layout\'s "up": %s), no roll: right = unit(ahead x up) = %s, up of the picture = %s' % ([round(v, 4) for v in C['ahead']], layout['up'], [round(v, 4) for v in C['right']], [round(v, 4) for v in C['up']]))
print('  aspect = picture_size 2720 / 1530 = %.5f (the panel 1280 / 720 = %.5f: the whole picture, scaled by %.5f); tan(vfov/2) = %.5f, across = %.5f; pitch up %.2f deg, yaw %.2f deg off -z toward -x' % (ASPECT, PANEL[0] / PANEL[1], PANEL[0] / cam['picture_size'][0], C['high'], C['wide'], math.degrees(math.asin(C['ahead'][1])), math.degrees(math.atan2(-C['ahead'][0], -C['ahead'][2]))))
print('HALL (MEASURED: read from world/layout.json, area 6): floor y %s; bounds %s' % (FLOOR, hall['bounds']))
for s in hall['solids']:
    if s['name'] in ('Left wall', 'Right wall, lower') or s['name'].startswith('Square pier') or 'course 1' in s['name']:
        print('  %-32s centre %s size %s -> x %.2f to %.2f, y %.2f to %.2f, z %.2f to %.2f' % (s['name'], s['centre'], s['size'], s['centre'][0] - s['size'][0] / 2, s['centre'][0] + s['size'][0] / 2, s['centre'][1] - s['size'][1] / 2, s['centre'][1] + s['size'][1] / 2, s['centre'][2] - s['size'][2] / 2, s['centre'][2] + s['size'][2] / 2))
print('  wall faces taken (DEDUCED from those boxes): left x %.2f, right x %.2f; the lips\' own plane (MEASURED, config): left x %s, right x %s' % (FACE['left burst'], FACE['right burst'], LIP_X['left burst'], LIP_X['right burst']))

def corners(b): return [('top left', b[0], b[2]), ('top right', b[1], b[2]), ('bottom left', b[0], b[3]), ('bottom right', b[1], b[3]), ('middle', (b[0] + b[1]) / 2, (b[2] + b[3]) / 2)]

def table(c, title, faces):
    print(title)
    for name, b in BOXES.items():
        x = faces[name]
        print('  %s, box x %d to %d, y %d to %d, on the plane x = %.2f:' % (name, b[0], b[1], b[2], b[3], x))
        for label, px, py in corners(b):
            m = meet_x(c, px, py, x)
            if m is None: print('    %-12s (%4d, %3d): the ray never meets that plane' % (label, px, py)); continue
            what, at = first_solid(c, px, py)
            inside = hall['bounds']['min'][2] <= m[1] <= hall['bounds']['max'][2]
            print('    %-12s (%4d, %3d): %.2f m up from the floor, z %.2f, %.2f m from the camera%s; the first fixed box on this ray: %s%s' % (label, px, py, m[0] - FLOOR, m[1], m[2], '' if inside else ' (z OUTSIDE the hall)', what, '' if at is None else ' at (%.2f, %.2f, %.2f)' % tuple(at)))

print('CHECKS (MEASURED by this script): look_at falls at x %.1f, y %.1f of the panel (its middle is 640, 360); a ray sent through a lip\'s projected place comes back to the lip: %s' % (to_panel(C, cam['look_at'])[0], to_panel(C, cam['look_at'])[1], ['%.3f' % v for v in meet_x(C, *to_panel(C, lips['left']['min'])[:2], lips['left']['min'][0])[:2]]))
table(C, 'A. THE BOXES ON THE WALL BOXES\' INNER FACES (DEDUCED)', FACE)
table(C, 'B. THE SAME ON THE PLANES OF THE CONFIG\'S LIPS (DEDUCED)', LIP_X)

print('C. HOW FAR THE ANSWER MOVES (DEDUCED from the same sums; the sizes of the errors are the note\'s)')
fit_px = cam['fit_numbers']['worst_px']; scale = PANEL[0] / cam['picture_size'][0]
print('  the fit\'s worst %.1f px is of the whole picture (%.2f percent of 2720): %.1f px of the panel; the picture\'s own wall shift %s px: %.1f px of the panel' % (fit_px, cam['fit_numbers']['worst_pct'], fit_px * scale, cam['fit_numbers']['wall_shift_px'][0], cam['fit_numbers']['wall_shift_px'][0] * scale))
for name, b in BOXES.items():
    x = FACE[name]
    for label, px, py in corners(b):
        base = meet_x(C, px, py, x)
        row = []
        for off in (20, fit_px * scale, 20 + fit_px * scale, fit_px):
            ys, zs = [], []
            for ox in (-off, 0, off):
                for oy in (-off, 0, off):
                    m = meet_x(C, px + ox, py + oy, x)
                    if m: ys.append(m[0]); zs.append(m[1])
            row.append('%4.1f px: up %.2f to %.2f (%+.2f/%+.2f), z %.2f to %.2f (%+.2f/%+.2f)' % (off, min(ys), max(ys), min(ys) - base[0], max(ys) - base[0], min(zs), max(zs), min(zs) - base[1], max(zs) - base[1]))
        dzx = (meet_x(C, px + 1, py, x)[1] - meet_x(C, px - 1, py, x)[1]) / 2; dyy = (meet_x(C, px, py + 1, x)[0] - meet_x(C, px, py - 1, x)[0]) / 2; dyx = (meet_x(C, px + 1, py, x)[0] - meet_x(C, px - 1, py, x)[0]) / 2
        print('  %s %-12s per px: z %+.4f m per px across, up %+.4f m per px down, up %+.4f m per px across' % (name, label, dzx, dyy, dyx))
        for r in row: print('      box moved by up to ' + r)

print('C2. WATER IN THE AIR (DEDUCED): the camera stands %.3f m over the floor and every ray of the boxes rises, so a thing nearer the hall\'s middle on the same ray lies lower than the wall figure. The boxes\' middles at x -1.5 and +1.5:' % (cam['p'][1] - FLOOR))
for name, b in BOXES.items():
    for x in ((-1.5,) if name.startswith('left') else (1.5,)):
        m = meet_x(C, (b[0] + b[1]) / 2, (b[2] + b[3]) / 2, x); print('  %s middle at x %.1f: %.2f m up, z %.2f' % (name, x, m[0] - FLOOR, m[1]))
print('D. THE CONFIG\'S LIPS IN THE PANEL (lips MEASURED: read from config/showcase.json; pixel places DEDUCED)')
for side in ('left', 'right'):
    lo, hi = lips[side]['min'], lips[side]['max']
    print('  %s lip: min %s max %s (%.3f to %.3f m up, %.3f m long, %.3f m high)' % (side, lo, hi, lo[1] - FLOOR, hi[1] - FLOOR, hi[2] - lo[2], hi[1] - lo[1]))
    pts = []
    for zl, z in (('far end', lo[2]), ('near end', hi[2])):
        for yl, y in (('top', hi[1]), ('foot', lo[1])):
            p = to_panel(C, [lo[0], y, z]); pts.append(p)
            print('    %-8s %-4s (%.3f, %.3f, %.3f) -> x %.1f, y %.1f (%.2f m ahead)' % (zl, yl, lo[0], y, z, p[0], p[1], p[2]))
    mid = to_panel(C, [(lo[i] + hi[i]) / 2 for i in range(3)])
    print('    middle -> x %.1f, y %.1f; the four corners span x %.0f to %.0f, y %.0f to %.0f' % (mid[0], mid[1], min(p[0] for p in pts), max(p[0] for p in pts), min(p[1] for p in pts), max(p[1] for p in pts)))
    b = BOXES[side + ' burst']
    print('    the reader\'s box: x %d to %d, y %d to %d; from the box\'s middle to the lip\'s middle: %+.0f px across, %+.0f px down' % (b[0], b[1], b[2], b[3], mid[0] - (b[0] + b[1]) / 2, mid[1] - (b[2] + b[3]) / 2))
    # The lip moved to the layout's wall face, the same heights and z.
    x = FACE[side + ' burst']; pts = [to_panel(C, [x, y, z]) for z in (lo[2], hi[2]) for y in (lo[1], hi[1])]
    print('    the same lip set on the wall box\'s face x %.2f: x %.0f to %.0f, y %.0f to %.0f' % (x, min(p[0] for p in pts), max(p[0] for p in pts), min(p[1] for p in pts), max(p[1] for p in pts)))
