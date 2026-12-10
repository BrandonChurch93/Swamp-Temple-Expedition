# A reader (writes nothing): for each of the seven rows of the flooded room and the side room, the side a baked map needs so that one texel is
# no larger than one pixel of a picture, from the pictures' cameras in world/layout.json alone. No picture is opened.   python3 size.py [<ref>]
# The sum: one pixel's angle = 2 tan(vfov_deg / 2) / picture height; times the straight distance from the camera's p to the centre of the row's
# solid = the metres one pixel covers there; the square root of the solid's surface (its box's six faces) over that = the map's side, taken up
# to a power of two. Each row is put through every camera of the two areas (7 and 7a); "corners" says how many of the solid's eight corners
# fall inside that picture's frame (0 = that picture's frame does not hold the thing; walls between are not reckoned).
import json, math, re, subprocess, sys
R = '/home/user/workspace/ste'; ref = sys.argv[1] if len(sys.argv) > 1 else 'origin/main'
L = json.loads(subprocess.run(['git', 'show', f'{ref}:world/layout.json'], cwd=R, capture_output=True).stdout)
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
SEVEN = ['flooded.wading-ledge-landing-at-the-foot-of-the-stair', 'flooded.sunken-plank', 'flooded.pale-roots-on-the-floor-under-the-water', 'flooded.sunken-head-pitted-on-its-side',
         'sideroom.side-passage-landing', 'sideroom.side-passage-step-up-3', 'sideroom.side-passage-step-up-4']
AREAS = [a for a in L['areas'] if str(a.get('id')) in ('7', '7a')]; assert len(AREAS) == 2
rows = [(i, a.get('id'), s) for a in AREAS for s in a.get('solids', []) for i in SEVEN if i.split('.', 1)[1] == slug(s['name'])]; assert len(rows) == 7, len(rows)
for i, own, s in sorted(rows, key=lambda r: SEVEN.index(r[0])):
    c, size = s['centre'], s['size']; area = 2 * (size[0] * size[1] + size[1] * size[2] + size[0] * size[2])
    print(f"{i} | its area {own} | solid centre {c}, size {size}, surface {area:.2f} m2 (side {math.sqrt(area):.3f} m)")
    for a in AREAS:
        for ci, cam in enumerate(a['cameras']):
            W, H = cam['picture_size']; p = cam['p']; f = [cam['look_at'][k] - p[k] for k in range(3)]; n = math.hypot(*f); f = [v / n for v in f]
            t = math.tan(math.radians(cam['vfov_deg']) / 2); ang = 2 * t / H; dist = math.dist(c, p); mpp = dist * ang; px = math.sqrt(area) / mpp
            r = [-f[2], 0, f[0]]; rn = math.hypot(*r); r = [v / rn for v in r]; u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
            ins = 0
            for sx in (-1, 1):
                for sy in (-1, 1):
                    for sz in (-1, 1):
                        q = [c[0] + sx * size[0] / 2 - p[0], c[1] + sy * size[1] / 2 - p[1], c[2] + sz * size[2] / 2 - p[2]]; z = sum(q[k] * f[k] for k in range(3))
                        if z <= 0: continue
                        x = W / 2 + sum(q[k] * r[k] for k in range(3)) / (z * t) * H / 2; y = H / 2 - sum(q[k] * u[k] for k in range(3)) / (z * t) * H / 2
                        ins += (0 <= x <= W and 0 <= y <= H)
            print(f"    area {a.get('id')} cameras[{ci}] {cam['scene']!r}: picture {W}x{H}, vfov {cam['vfov_deg']}, p {p} | pixel's angle {ang:.6f} rad | straight {dist:.3f} m | {mpp * 1000:.3f} mm a pixel | {px:.0f} px -> map side {2 ** math.ceil(math.log2(px))} px | corners {ins} of 8")
