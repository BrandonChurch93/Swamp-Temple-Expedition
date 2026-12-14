# pool-facts.py <folder of a heart stone set>: facts for the asked larger pool (the deputy's note n4904, the lead's LLL2), nothing drawn, nothing changed.
# The pool as laid (world/layout.json) and as asked (the same x span, z -45.4 to -43.6), against the layout's solids, the walker's ways, the built files
# of the set named, and the floor's share of the heart's one shaft by the look file's numbers and the formulas of src/world/inside.ts.
import json, sys, math, glob, os
import numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import glb
R = '/home/user/workspace/Swamp-Temple-Expedition'; L = json.load(open(R + '/world/layout.json')); A = [a for a in L['areas'] if a['id'] == '8' or a['id'] == 8][0]
S = {s['name']: s for s in A['solids']}; pu = S['Puddle in front of the altar']
laid = (pu['centre'][0] - pu['size'][0] / 2, pu['centre'][0] + pu['size'][0] / 2, pu['centre'][2] - pu['size'][2] / 2, pu['centre'][2] + pu['size'][2] / 2)
asked = (laid[0], laid[1], -45.4, -43.6)
print('laid  x %.2f..%.2f z %.2f..%.2f (%.2f by %.2f m)' % (*laid, laid[1] - laid[0], laid[3] - laid[2])); print('asked x %.2f..%.2f z %.2f..%.2f (%.2f by %.2f m)' % (*asked, asked[1] - asked[0], asked[3] - asked[2]))
def d_box(r, b):   # plan distance of two boxes (x0, x1, z0, z1); with an overlap: minus the lesser overlap
    dx = max(b[0] - r[1], r[0] - b[1]); dz = max(b[2] - r[3], r[2] - b[3])
    return math.hypot(max(dx, 0), max(dz, 0)) if dx > 0 or dz > 0 else max(dx, dz)
def d_pt(r, x, z): return math.hypot(max(r[0] - x, 0, x - r[1]), max(r[2] - z, 0, z - r[3]))
def d_circle(r, cx, cz, rad): return d_pt(r, cx, cz) - rad
print('\nLAYOUT SOLIDS (plan distance in m; under 0: overlap by that much)')
for n, s in S.items():
    if s['kind'] in ('step', 'ceiling') or n == pu['name'] or n == 'Chamber paving': continue
    c, z = s['centre'], s['size']
    if s.get('shape') == 'cylinder': f = lambda r: d_circle(r, c[0], c[2], z[0] / 2)
    else: f = lambda r: d_box(r, (c[0] - z[0] / 2, c[0] + z[0] / 2, c[2] - z[2] / 2, c[2] + z[2] / 2))
    a, b = f(laid), f(asked)
    if b < 3.0: print('  %-56s top y %5.2f  laid %6.2f  asked %6.2f  %s' % (n, c[1] + z[1] / 2, a, b, 'TOUCHES (overlaps)' if b <= 0 else 'clear'))
print('\nWALKER (body %.2f m wide)' % json.load(open(R + '/config/showcase.json')).get('walk', {}).get('bodyWidthM', float('nan')) if os.path.exists(R + '/config/showcase.json') else '')
def inside_len(r, p, q, n=20000):
    t = np.linspace(0, 1, n); x = p[0] + (q[0] - p[0]) * t; z = p[2] + (q[2] - p[2]) * t; m = (x >= r[0]) & (x <= r[1]) & (z >= r[2]) & (z <= r[3]); return m.mean() * math.hypot(q[0] - p[0], q[2] - p[2])
for a in L['areas']:
    P = [q for q in a.get('path', [])]
    for q0, q1 in zip(P, P[1:]):
        p, q = q0['p'], q1['p']
        if not (min(p[2], q[2]) < -41.0 and max(p[2], q[2]) > -52.2 and abs(p[0]) < 5.6 and abs(q[0]) < 5.6): continue
        if a['id'] not in (8, 9, '8', '9'): continue
        print('  way of area %s  %s -> %s: inside the laid sheet %.2f m, inside the asked sheet %.2f m' % (a['id'], p, q, inside_len(laid, p, q), inside_len(asked, p, q)))
    for q in P:
        p = q['p']
        if q.get('stop_s', 0) > 0 and a['id'] in (8, '8'): print('  standing place %s (%s s): from the laid sheet %.2f m, from the asked %.2f m' % (p, q['stop_s'], d_pt(laid, p[0], p[2]), d_pt(asked, p[0], p[2])))
if len(sys.argv) > 1:
    print('\nBUILT FILES of %s (corners no higher than y -0.50; plan distance of the nearest corner; corners inside)' % sys.argv[1])
    for f in sorted(glob.glob(sys.argv[1] + '/*.glb')):
        n = os.path.basename(f)
        if n.startswith(('chamber-wall', 'step-up', 'passage-roof')): continue
        for M in glb.read(f):
            P = M['P']; P = P[P[:, 1] <= -0.5]
            if not len(P): continue
            def stat(r):
                dx = np.maximum(np.maximum(r[0] - P[:, 0], P[:, 0] - r[1]), 0); dz = np.maximum(np.maximum(r[2] - P[:, 2], P[:, 2] - r[3]), 0); d = np.hypot(dx, dz); m = d == 0
                return d.min(), int(m.sum()), (P[m, 1].max() if m.any() else float('nan'))
            a, b = stat(laid), stat(asked)
            if b[0] < 1.5: print('  %-58s %-24s laid %5.2f m (%5d inside, top y %5.2f)  asked %5.2f m (%5d inside, top y %5.2f)' % (n[:-4][:58], M['material'][:24], *a, *b))
# the shaft's share on the floor
K = json.load(open(R + '/config/look.json'))['inside']; fire = [f for f in A['fires'] if f['state'] == K['shaftState']]; assert len(fire) == 1; fire = fire[0]; nm = fire['name']
al = np.array(K['shaftAlongByFire'][nm]['along'], float); al /= np.linalg.norm(al); fromM = K['shaftFromMByFire'][nm]['fromM']; half = K['openSkyByArea']['8']['shaftHalfWidthM']; sp = K['shaftSplitByFire'][nm]
ac = np.array(sp['across'], float); ac /= np.linalg.norm(ac); ac = ac - al * ac.dot(al); ac /= np.linalg.norm(ac); ot = np.cross(al, ac); ot /= np.linalg.norm(ot)
thr = np.array(fire['p'], float); src = thr - al * fromM
def share(a, every, pas):
    a = a + sp['wanderM'] * np.sin(2 * np.pi * a / sp['wanderEveryM']); s = a / every; d = np.abs(s + 0.5 - np.floor(s + 0.5) - 0.5) * every; t = np.clip((pas / 2 - d) / sp['softM'] + 0.5, 0, 1); return t * t * (3 - 2 * t)
xs = np.arange(-5.6, 5.6001, 0.02); zs = np.arange(-52.2, -41.0 + 1e-9, 0.02); X, Z = np.meshgrid(xs, zs); ray = np.stack([X - src[0], np.full_like(X, A['floor_y'] - src[1]), Z - src[2]], -1)
fw = ray @ al; aM = (ray @ ac) * fromM / fw; cM = (ray @ ot) * fromM / fw; sh = share(aM, sp['everyM'], sp['passM']) * share(cM, sp['crossEveryM'], sp['crossPassM'])
ang = np.arctan2(np.hypot(aM, cM), fromM); cone = math.atan2(half, fromM); sh = sh * (ang <= cone); pav = S['Chamber paving']; sh = sh * (np.hypot(X - pav['centre'][0], Z - pav['centre'][2]) <= pav['size'][0] / 2)
ax = thr + al * ((A['floor_y'] - thr[1]) / al[1]); print('\nSHAFT "%s": through %s along %s, starts %.1f m behind, cone half angle %.2f deg (half width %.1f m); its middle line meets the floor at x %.2f, z %.2f' % (nm, fire['p'], np.round(al, 3).tolist(), fromM, math.degrees(cone), half, ax[0], ax[2]))
from scipy import ndimage
lab, n = ndimage.label(sh >= 0.5); rows = []
for i in range(1, n + 1):
    m = lab == i; w = sh[m]; pk = np.argmax(np.where(m, sh, 0)); px, pz = X.flat[pk], Z.flat[pk]
    def dist(r): 
        dx = np.maximum(np.maximum(r[0] - X[m], X[m] - r[1]), 0); dz = np.maximum(np.maximum(r[2] - Z[m], Z[m] - r[3]), 0); return np.hypot(dx, dz).min()
    rows.append((dist(asked), 'pencil of light on the floor (share of the gaps 0.5 or more): middle x %.2f, z %.2f; x %.2f..%.2f, z %.2f..%.2f; %.2f m2; from the laid sheet %.2f m, from the asked %.2f m; of the asked sheet it covers %.2f m2, of the laid %.2f m2' % ((X[m] * w).sum() / w.sum(), (Z[m] * w).sum() / w.sum(), X[m].min(), X[m].max(), Z[m].min(), Z[m].max(), m.sum() * 0.0004, dist(laid), dist(asked), (m & (X >= asked[0]) & (X <= asked[1]) & (Z >= asked[2]) & (Z <= asked[3])).sum() * 0.0004, (m & (X >= laid[0]) & (X <= laid[1]) & (Z >= laid[2]) & (Z <= laid[3])).sum() * 0.0004)))
for r in sorted(rows)[:6]: print('  ' + r[1])
for nmr, r in (('laid', laid), ('asked', asked)):
    m = (X >= r[0]) & (X <= r[1]) & (Z >= r[2]) & (Z <= r[3]); print('  the %s sheet: mean share of the gaps over it %.3f, most %.3f' % (nmr, sh[m].mean(), sh[m].max()))
