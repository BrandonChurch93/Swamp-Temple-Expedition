# Scratch measure for why.txt (never in the repo's tree): the scene's numbers alone, read by code from config/showcase.json,
# world/layout.json and public/models/roots/models.json, set against the boxes that proof-why.py read from the ids stills.
# No picture is read here, none is marked or written. No draw, no test run. usage: python3 proof-why-place.py <repo>
import sys, json, math, numpy as np
S = sys.argv[1]
C = json.load(open(S + '/config/showcase.json')); L = json.load(open(S + '/world/layout.json')); M = json.load(open(S + '/public/models/roots/models.json'))
W, H = C['formats']['sceneStill']['width'], C['formats']['sceneStill']['height']
veil = next(d for d in M['dressing'] if d['part'].startswith('roots.veil-of-web-hole'))
spider = next(s for a in L['areas'] for s in a['solids'] if s.get('name') == 'Giant spider')
build = C['creatures']['spider']['build']
cams = [c for a in L['areas'] for c in a.get('cameras', [])]
def layout_cam(key):
    k = C['keys'][key]; c = next(c for c in cams if c.get('picture') in (k.get('now'), k.get('file')))
    return np.array(c['p'], float), np.array(c['look_at'], float), c['vfov_deg'], c['picture_size']
def frame(p, look, vfov):
    ahead = look - p; ahead /= np.linalg.norm(ahead); right = np.cross(ahead, [0, 1, 0]); right /= np.linalg.norm(right); up = np.cross(right, ahead)
    high = math.tan(math.radians(vfov) / 2); return p, ahead, right, up, high, high * W / H
def px(f, q):
    p, ahead, right, up, high, wide = f; to = np.array(q, float) - p; far = to @ ahead
    return (0.5 + (to @ right) / far / (2 * wide)) * W, (0.5 - (to @ up) / far / (2 * high)) * H, far
def corners(lo, hi): return [[x, y, z] for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]
def box_px(f, lo, hi):
    c = [px(f, q) for q in corners(lo, hi)]; return 'x %.0f..%.0f y %.0f..%.0f' % (min(v[0] for v in c), max(v[0] for v in c), min(v[1] for v in c), max(v[1] for v in c))
def ray(f, x, y):
    p, ahead, right, up, high, wide = f; d = ahead + right * (((x + 0.5) / W - 0.5) * 2 * wide) + up * ((0.5 - (y + 0.5) / H) * 2 * high); return p, d / np.linalg.norm(d)
def through(o, d, lo, hi):
    t0, t1 = 0.0, 1e9
    for i in range(3):
        a, b = (lo[i] - o[i]) / d[i], (hi[i] - o[i]) / d[i]; t0, t1 = max(t0, min(a, b)), min(t1, max(a, b))
    return (t0, t1) if t0 <= t1 else None
p7, l7, v7, s7 = layout_cam('S07'); p6, l6, v6, s6 = layout_cam('S06')
eye = C['walk']['eyeHeightM']; wfov = 2 * math.degrees(math.atan(math.tan(math.radians(C['formats']['captureFovDegrees']) / 2) / (W / H)))
pw = np.array([p7[0], eye, p7[2]]); lw = pw + np.array([l7[0] - p7[0], 0, l7[2] - p7[2]])
views = {'roots.test': (frame(p7, l7, v7), 'the camera of S07 (layout), picture size %s' % s7, (1393, 1396, 508, 511), 'x 1320..1516 y 395..585', 'x 1316..1504 y 507..692'),
         'logrun.test': (frame(p6, l6, v6), 'the camera of S06 (layout), picture size %s, its upright angle kept at %d by %d' % (s6, W, H), (1255, 1257, 526, 529), 'x 1192..1350 y 500..587', 'x 1188..1342 y 525..660'),
         'roots.walker': (frame(pw, lw, wfov), 'my reading of the view\'s words: S07\'s place in plan, walk.eyeHeightM %.2f over a floor taken at 0 (STATED), looking straight ahead, formats.captureFovDegrees across' % eye, (1409, 1418, 89, 120), 'x 1298..1600 y 0..214', 'x 1300..1580 y 87..370')}
sc, ss = np.array(spider['centre'], float), np.array(spider['size'], float)
print('veil part (models.json, dressing): min %s max %s' % (veil['min'], veil['max']))
print('the animal in the webs (layout, solid "Giant spider"): centre %s size %s; creatures.spider.build legSpanM %s upperLegM %s lowerLegM %s' % (spider['centre'], spider['size'], build['legSpanM'], build['upperLegM'], build['lowerLegM']))
for name, (f, how, (x0, x1, y0, y1), veil_ids, animal_ids) in views.items():
    print('%s: %s' % (name, how))
    print('   veil box by these numbers: %s; veil id px in the ids still: %s' % (box_px(f, veil['min'], veil['max']), veil_ids))
    print('   the animal\'s body box (legs not in it) by these numbers: %s; animal id px in the ids still: %s' % (box_px(f, sc - ss / 2, sc + ss / 2), animal_ids))
    o, d = ray(f, (x0 + x1) / 2, (y0 + y1) / 2); t = through(o, d, veil['min'], veil['max'])
    k = (sc[2] - o[2]) / d[2]; at = o + d * k
    print('   the line of sight through the middle of the off px box (x %d..%d y %d..%d): %s; at the depth of the body\'s middle (z %.1f, %.2f m along the line) it passes [%.2f, %.2f, %.2f], %.2f m from the body\'s middle (%.2f m to its side, %.2f m over it)' % (x0, x1, y0, y1, ('enters the veil\'s box %.2f m from the eye and leaves it at %.2f m' % t) if t else 'does NOT cross the veil\'s box', sc[2], k, at[0], at[1], at[2], np.linalg.norm(at - sc), at[0] - sc[0], at[1] - sc[1]))
