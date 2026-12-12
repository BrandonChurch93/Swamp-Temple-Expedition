# Scratch sums for the proposal asked by note n4313 (the lead's word on ASK 52). Reads world/layout.json only; writes nothing.
# Every pixel of a 640x360 frame of a judged camera is cast at the layout's things (boxes, turned boxes, round trunks;
# the escape's things left out). What-if cases are made in memory only:
#   as-is     the layout as it stands
#   A(h)      the causeway's two sheets lifted so their top stands at h, to the area's near bound (z 21.75): their plan as
#             it is over z 4..20, and outside the flight's side walls (x 2.4..9) over z 20..21.75. (As the layout stands
#             the sheets run under the flight's outer 0.6 m, x 1.4..2.0, inside the steps; a lifted sheet cannot.)
#   B(h)      the same, but the upper sheets end at z 20 (the front of the head platform, where S04 has the lip), and
#             the strip z 20..21.75 beside the flight keeps a sheet at -1.2
# An OPEN FACE is the upright gap between the upper water and the lower where no thing of the layout stands: near
# (toward the crossing, x 2.4..9 each side at the upper sheets' near edge; in B the wings' own wall closes x 1.4..5,
# so the face is x 5..9) and far (toward the gate, z 4, x 5.5..9 each side, where the gate's sheets lie).
import json, math, sys
import numpy as np
L = json.load(open('world/layout.json')); W, H = 640, 360
CAMS = {'causeway.test (S04)': ('3', '04'), 'crossing.test (S03)': ('2a', '03'), 'gate.test (S05)': ('4', '05')}
def cam_of(area, tag):
    a = [x for x in L['areas'] if str(x['id']) == area][0]
    return [c for c in a['cameras'] if c.get('scene', '').startswith(tag)][0]
def things_of(case, h):
    out = []
    for ar in L['areas']:
        aid = str(ar['id'])
        if aid == '9': continue
        for s in ar['solids']:
            c = list(s['centre']); size = list(s['size']); kind = s.get('kind'); tag = kind if kind != 'water' else 'water of area ' + aid
            if aid == '3' and kind == 'water' and case in ('A', 'B'):
                c[1] = h - size[1] / 2; tag = 'UPPER water (area 3)'
                if case == 'A':
                    sx = 1 if c[0] > 0 else -1
                    out.append(('upper strip', tag, [sx * 5.7, c[1], 20.875], [6.6, size[1], 1.75], 0, 'box')); c[2], size[2] = 12.0, 16.0
                if case == 'B':
                    c[2], size[2] = 12.0, 16.0
                    out.append(('strip', 'LOWER strip beside the flight (area 3)', [c[0], -1.21, 20.875], [size[0], 0.02, 1.75], 0, 'box'))
            out.append((s['name'], tag, c, size, s.get('turn_y_deg', 0) or 0, s.get('shape')))
    # Beyond the area's sides (x 9 and out) the layout has no sheet; the world draws its one open plane there at -1.2.
    for sx in (-1, 1): out.append(('beyond', 'open plane beyond x 9 beside area 3, at -1.2', [sx * 39.0, -1.21, 12.875], [60.0, 0.02, 17.75], 0, 'box'))
    if case in ('A', 'B'):
        zn = 21.75 if case == 'A' else 20.0; x0 = 2.4 if case == 'A' else 5.0; mid = (h - 1.2) / 2; tall = h + 1.2
        for sx in (-1, 1):
            out.append(('near face', 'OPEN FACE near', [sx * (x0 + 9) / 2, mid, zn], [9 - x0, tall, 0.004], 0, 'box'))
            out.append(('far face', 'OPEN FACE far', [sx * 7.25, mid, 4.0], [3.5, tall, 0.004], 0, 'box'))
    return out
def cast(cam, things):
    p = np.array(cam['p'], float); la = np.array(cam['look_at'], float); t = math.tan(math.radians(cam['vfov_deg']) / 2)
    f = la - p; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    px, py = np.meshgrid(np.arange(W) + 0.5, np.arange(H) + 0.5)
    D = f[None, None, :] + r[None, None, :] * ((px - W / 2) / (H / 2) * t)[..., None] + u[None, None, :] * ((H / 2 - py) / (H / 2) * t)[..., None]
    D /= np.linalg.norm(D, axis=2, keepdims=True); D = D.reshape(-1, 3)
    best = np.full(len(D), 1e9); who = np.full(len(D), -1)
    for i, (name, tag, c, size, turn, shape) in enumerate(things):
        c = np.array(c, float); h = np.array(size, float) / 2; a = math.radians(turn); ca, sa = math.cos(a), math.sin(a)
        o = p - c; o2 = np.array([o[0] * ca - o[2] * sa, o[1], o[0] * sa + o[2] * ca])
        d2 = np.stack([D[:, 0] * ca - D[:, 2] * sa, D[:, 1], D[:, 0] * sa + D[:, 2] * ca], 1); d2 = np.where(np.abs(d2) < 1e-12, 1e-12, d2)
        if shape == 'cylinder':
            A = d2[:, 0] ** 2 + d2[:, 2] ** 2; B = 2 * (o2[0] * d2[:, 0] + o2[2] * d2[:, 2]); C = o2[0] ** 2 + o2[2] ** 2 - h[0] ** 2
            disc = B * B - 4 * A * C; ok = disc > 0; sq = np.sqrt(np.where(ok, disc, 0)); tn = (-B - sq) / (2 * A); tf = (-B + sq) / (2 * A)
            ty1 = (-h[1] - o2[1]) / d2[:, 1]; ty2 = (h[1] - o2[1]) / d2[:, 1]
            tn = np.maximum(tn, np.minimum(ty1, ty2)); tf = np.minimum(tf, np.maximum(ty1, ty2)); hit = ok & (tf >= tn) & (tn > 1e-6)
        else:
            t1 = (-h - o2) / d2; t2 = (h - o2) / d2
            tn = np.max(np.minimum(t1, t2), 1); tf = np.min(np.maximum(t1, t2), 1); hit = (tf >= tn) & (tn > 1e-6)
        nearer = hit & (tn < best - 1e-9); best[nearer] = tn[nearer]; who[nearer] = i
    tags = np.array([t[1] for t in things] + ['nothing'])[who]; out = {}
    for k in sorted(set(tags)):
        if 'water' in k or 'FACE' in k or 'strip' in k or 'plane' in k: out[k] = int((tags == k).sum())
    return out
cases = [('as-is', None)] + [(c, h) for c in ('A', 'B') for h in (-0.40, -0.10, 0.0)]
for cname, (area, tag) in CAMS.items():
    cam = cam_of(area, tag); print('%s  p %s  look_at %s  vfov %s' % (cname, cam['p'], cam['look_at'], cam['vfov_deg']))
    for case, h in cases:
        got = cast(cam, things_of(case, h))
        print('  %-9s %s' % (case if h is None else '%s(%+.2f)' % (case, h), '; '.join('%s %d' % kv for kv in got.items()) or 'no water, no face'))
