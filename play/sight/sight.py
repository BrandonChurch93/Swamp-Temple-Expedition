# n4242: by code, no draw. Whether two things of the layout stand in the frame of the cameras of S02 and LOOK
# (views boardwalk.test and boardwalk.look), with no still solid of the layout between the camera and the point.
import json, math
L = json.load(open('world/layout.json')); C = json.load(open('config/showcase.json'))
areas = L['areas']
cams = {}
for vid in ('boardwalk.test', 'boardwalk.look'):
    key = C['views'][vid]['camera'].split('the camera of ')[1]
    pic = C['keys'][key]
    for a in areas:
        for c in a.get('cameras', []):
            if c['picture'] in (pic.get('now'), pic['file']): cams[vid] = c
sub = lambda a, b: [a[i] - b[i] for i in range(3)]
dot = lambda a, b: sum(a[i] * b[i] for i in range(3))
cross = lambda a, b: [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]
def unit(a):
    n = math.sqrt(dot(a, a)); return [x / n for x in a]
def project(c, p):
    ahead = unit(sub(c['look_at'], c['p'])); right = unit(cross(ahead, [0, 1, 0])); up = cross(right, ahead)
    to = sub(p, c['p']); far = dot(to, ahead)
    if far <= 0: return None
    high = math.tan(math.radians(c['vfov_deg']) / 2); wide = high * c['picture_size'][0] / c['picture_size'][1]
    u = dot(to, right) / far / wide; v = dot(to, up) / far / high
    return (u, v, far, (u + 1) / 2 * c['picture_size'][0], (1 - v) / 2 * c['picture_size'][1])
def turned(x, z, deg):
    r = math.radians(deg); return (x * math.cos(r) + z * math.sin(r), -x * math.sin(r) + z * math.cos(r))
def between(s, a0, b0):
    size = s.get('size') or [0, 0, 0]; a = sub(a0, s['centre']); b = sub(b0, s['centre'])
    st = {'e': 0.0, 'l': 1.0}
    def slab(at, by, half):
        if abs(by) < 1e-12: return abs(at) <= half
        one = (-half - at) / by; other = (half - at) / by
        st['e'] = max(st['e'], min(one, other)); st['l'] = min(st['l'], max(one, other)); return st['e'] <= st['l']
    if s['shape'] == 'box':
        ax, az = turned(a[0], a[2], -(s.get('turn_y_deg') or 0)); bx, bz = turned(b[0], b[2], -(s.get('turn_y_deg') or 0))
        return slab(ax, bx - ax, size[0] / 2) and slab(a[1], b[1] - a[1], size[1] / 2) and slab(az, bz - az, size[2] / 2)
    if (s.get('axis') or 'y') != 'y': return False
    dx = b[0] - a[0]; dz = b[2] - a[2]; qa = dx*dx + dz*dz; qb = 2 * (a[0]*dx + a[2]*dz); qc = a[0]*a[0] + a[2]*a[2] - (size[0]/2)**2
    root = qb*qb - 4*qa*qc
    if qa == 0 or root < 0: return False
    st['e'] = max(0, (-qb - math.sqrt(root)) / (2*qa)); st['l'] = min(1, (-qb + math.sqrt(root)) / (2*qa))
    return st['e'] <= st['l'] and slab(a[1], b[1] - a[1], size[1] / 2)
solids = [(a['id'], s) for a in areas for s in a['solids'] if s.get('size')]
def find(name): return next(s for _, s in solids if s['name'] == name)
bed = find('Bed beside the causeway'); door = find('Round stone door')
def points(s):
    c = s['centre']; z = s['size']; out = []
    if s is bed:   # its top face, a point every half metre
        nx = int(z[0] / 0.5); nz = int(z[2] / 0.5)
        for i in range(nx + 1):
            for k in range(nz + 1): out.append([c[0] - z[0]/2 + i * z[0]/nx, c[1] + z[1]/2, c[2] - z[2]/2 + k * z[2]/nz])
    else:          # the disc's near face (axis z), a point every 0.1 m inside its circle
        r = z[0] / 2; n = int(2 * r / 0.1)
        for i in range(n + 1):
            for k in range(n + 1):
                x = -r + i * 2*r/n; y = -r + k * 2*r/n
                if x*x + y*y <= r*r: out.append([c[0] + x, c[1] + y, c[2] + z[2]/2])
    return out
for name, thing in (('causeway.bed-beside-the-causeway', bed), ('gate.round-stone-door', door)):
    for vid, c in cams.items():
        pts = points(thing); inframe = []; hidden_by = {}; shown = []
        for p in pts:
            pr = project(c, p)
            if pr is None or abs(pr[0]) > 1 or abs(pr[1]) > 1: continue
            inframe.append((p, pr))
            # still solids of the layout: no water (a sheet one looks through), no void, not what moves, not the thing itself
            blk = [s['name'] for _, s in solids if s is not thing and not s.get('moves') and s['kind'] not in ('water', 'void') and between(s, c['p'], p)]
            mov = [s['name'] for _, s in solids if s is not thing and s.get('moves') and s['kind'] not in ('water', 'void') and s['name'] != 'Vine curtain across the boardwalk' and between(s, c['p'], p)]  # the curtain is cut at the views' state (the view's own note)
            if blk:
                for b in blk[:1]: hidden_by[b] = hidden_by.get(b, 0) + 1
            else: shown.append((p, pr, mov))
        d = [pr[2] for _, pr, _ in shown] or [0]
        xs = [pr[3] for _, pr, _ in shown] or [0]; ys = [pr[4] for _, pr, _ in shown] or [0]
        behind_moving = {}
        for _, _, mov in shown:
            for m in mov: behind_moving[m] = behind_moving.get(m, 0) + 1
        print(f"{name} | {vid} (camera at {c['p']}, {c['vfov_deg']} deg high, {c['picture_size']}) | points {len(pts)} | in the frame {len(inframe)} | of those with no still solid between {len(shown)} | their depth {min(d):.1f} to {max(d):.1f} m | their place in the picture x {min(xs):.0f} to {max(xs):.0f}, y {min(ys):.0f} to {max(ys):.0f} | hidden by (first solid met, points): {dict(sorted(hidden_by.items(), key=lambda kv: -kv[1])[:6])} | of the shown, behind a thing that moves (as the layout places it): {behind_moving}")
import math as _m
for vid, c in cams.items():
    print(vid, 'the bed top under the camera by', round(c['p'][1] - (bed['centre'][1] + bed['size'][1] / 2), 2), 'm; the look down at 23 and 42 m:', round(_m.degrees(_m.atan(2.75 / 23)), 1), round(_m.degrees(_m.atan(2.75 / 42)), 1), 'degrees')
print('water level', L['water_level_y'], '; top of the bed', bed['centre'][1] + bed['size'][1] / 2, '; walker eye', L['eye_height_m'])
