# Fourth pass: re-solves only the camera of picture 02, held on the deck at the broken end (manager's ruling of Dec 2, 2026, 12:24 AM MT).
# Does not rebuild the layout. With --write it patches only that camera entry, the first line of differences and one new rulings.changed line in the working JSON,
# and the 02 entries of fit_report.json and fit_log.txt. Throwaway planning code.
import json, math, os, sys
import numpy as np
from scipy.optimize import least_squares
import fit_cameras as F
W, H = 2720, 1530; DECK = -0.7
FAR = [q for q in F.L['02'][5]]
NEAR = [(386, 1202, (-0.7, DECK, 40.0), 'broken end of the deck, left corner'), (1514, 1156, (0.7, DECK, 40.0), 'broken end of the deck, right corner')]
PTS = NEAR + FAR; px = np.array([[q[0], q[1]] for q in PTS], float); P = np.array([q[2] for q in PTS], float)
LO = np.array([-0.7, DECK + 1.25, 40.6, -0.9, -0.8, 18.0]); HI = np.array([0.7, DECK + 1.85, 42.6, 0.9, 0.6, 80.0])
def solve(wnear, x0=(0.5, DECK + 1.65, 41.6, 0.0, -0.2, 50.0)):
    wt = np.array([wnear]*len(NEAR) + [1.0]*len(FAR))[:, None]
    res = lambda x: ((F.project(P, x[:3], x[3], x[4], x[5], W, H) - px)*wt).ravel()
    best = None
    for z0 in (40.8, 41.6, 42.4):
        for v0 in (30.0, 45.0, 60.0):
            for p0 in (-0.05, -0.25):
                s = np.array([x0[0], x0[1], z0, 0.0, p0, v0]); r = least_squares(res, s, bounds=(LO, HI), loss='soft_l1', f_scale=40)
                if best is None or r.cost < best.cost: best = r
    x = best.x; err = np.linalg.norm(F.project(P, x[:3], x[3], x[4], x[5], W, H) - px, axis=1); return x, err
def show(x, err, tag):
    wi = int(err.argmax()); print(f"{tag}: p {np.round(x[:3], 3)} over deck {x[1]-DECK:.2f} yaw {math.degrees(x[3]):.1f} pitch {math.degrees(x[4]):.1f} vfov {x[5]:.1f} | mean {err.mean():.0f} worst {err.max():.0f} at {PTS[wi][3]} | near {np.round(err[:2])} far mean {err[2:].mean():.0f} far worst {err[2:].max():.0f}")
    print('    limits:', [n for n, v, lo, hi in zip(('x', 'y', 'z', 'yaw', 'pitch', 'lens'), x, LO, HI) if abs(v-lo) < 1e-3 or abs(v-hi) < 1e-3])
TOP = np.array([[0, 5.5, -2.2]])   # temple top
def solve_held(wnear=10, margin=76):   # near things first (deck corners weighted), and the temple top kept inside the frame (5 percent of the height from the top edge)
    wt = np.array([wnear]*len(NEAR) + [1.0]*len(FAR))[:, None]
    def res(x):
        e = ((F.project(P, x[:3], x[3], x[4], x[5], W, H) - px)*wt).ravel(); yt = F.project(TOP, x[:3], x[3], x[4], x[5], W, H)[0][1]
        return np.concatenate([e, [40*max(0.0, margin - yt)]])
    best = None
    for z0 in (40.8, 41.6, 42.4):
        for v0 in (35.0, 50.0, 65.0):
            for p0 in (-0.05, -0.25):
                r = least_squares(res, np.array([0.5, 0.75, z0, 0.0, p0, v0]), bounds=(LO, HI), loss='soft_l1', f_scale=40)
                if best is None or r.cost < best.cost: best = r
    x = best.x; return x, np.linalg.norm(F.project(P, x[:3], x[3], x[4], x[5], W, H) - px, axis=1)
def ray_hits_deck(c, q):   # does the sight line from the camera c to the point q pass through the slab of the last run of the boardwalk (x -0.7..0.7, y -0.8..-0.7, z 40..46)?
    lo, hi = np.array([-0.7, -0.8, 40.0]), np.array([0.7, -0.7, 46.0]); d = np.asarray(q, float) - c; t0, t1 = 0.0, 1.0
    for i in range(3):
        if abs(d[i]) < 1e-12:
            if c[i] < lo[i] or c[i] > hi[i]: return False
            continue
        a, b = (lo[i] - c[i])/d[i], (hi[i] - c[i])/d[i]; t0, t1 = max(t0, min(a, b)), min(t1, max(a, b))
    return t0 <= t1
if __name__ == '__main__':
    xA, eA = solve(10); show(xA, eA, 'near first, free')
    x, err = solve_held(); show(x, err, 'near first, temple top held in the frame (written)')
    q = F.project(P, x[:3], x[3], x[4], x[5], W, H); wi = int(err.argmax()); mean, worst = float(err.mean()), float(err.max()); ok = worst <= 0.05*W
    ratio = (1902 - 842)/(q[3][0] - q[2][0]); lim = [n for n, v, lo, hi in zip(('x', 'y', 'z', 'yaw', 'pitch', 'lens'), x, LO, HI) if abs(v-lo) < 1e-3 or abs(v-hi) < 1e-3]
    print('limits', lim, 'far-thing size ratio picture/layout', round(ratio, 2), 'deck end px', np.round(q[:2]), 'temple top px', np.round(F.project(TOP, x[:3], x[3], x[4], x[5], W, H)[0]))
    # the alligator's line past the broken end, and the walker's stop
    a, b = np.array([-7.0, -1.2, 41.0]), np.array([4.0, -1.2, 38.6]); vis = []
    for i in range(111):
        w = a + (b - a)*i/110; f_, r_, u_ = F.basis(x[:3], x[3], x[4]); depth = (w - x[:3]) @ f_; pw = F.project([w], x[:3], x[3], x[4], x[5], W, H)[0]
        vis.append((round(float(w[0]), 2), depth > 0.05 and 0 <= pw[0] <= W and 0 <= pw[1] <= H, ray_hits_deck(x[:3], w), int(pw[0]), int(pw[1])))
    inf = [v for v in vis if v[1]]; hid = [v for v in inf if v[2]]; ax0 = a + (b - a)*(7.0/11.0); pa = F.project([ax0], x[:3], x[3], x[4], x[5], W, H)[0]
    print('alligator line: in frame for x', inf[0][0], 'to', inf[-1][0], 'px', inf[0][3:], inf[-1][3:], '| hidden by the deck for x', (hid[0][0], hid[-1][0]) if hid else None, '| on the axis at', np.round(ax0, 2), 'px', np.round(pa), 'hidden' if ray_hits_deck(x[:3], ax0) else 'seen')
    ps = F.project([[0, -0.7, 40.6]], x[:3], x[3], x[4], x[5], W, H)[0]; print('walker stop px', np.round(ps), 'in frame' if 0 <= ps[0] <= W and 0 <= ps[1] <= H else 'out of frame')
    if '--write' in sys.argv:
        doc = json.load(open(F.LAY)); a2 = [a_ for a_ in doc['areas'] if a_['id'] == '2'][0]; k = [i for i, c in enumerate(a2['cameras']) if c['scene'].startswith('02 ')][0]
        fit = (f"MEASURED over {len(PTS)} points: mean {mean:.0f} px ({100*mean/W:.1f} percent of width), worst {worst:.0f} px ({100*worst/W:.1f} percent) at {PTS[wi][3]}. Does not pass. "
               f"RULED (Dec 2, 2026, 12:24 AM MT): held on the deck at the broken end (x within the deck's width, z 40.6 to 42.6, 1.25 to 1.85 m over the deck; heading, pitch and lens free), near things first. "
               f"The two corners of the deck's broken end are weighted ten times and sit {err[0]:.0f} px and {err[1]:.0f} px from the picture, so the broken planks lie across the bottom of the frame about where the picture has them; the temple top is held inside the frame. "
               f"The solve ends against two limits: the back of the range (z 42.6, 2.6 m behind the end of the deck) and the lowest height (1.25 m over the deck). "
               f"The 12 far points (flight, round door, temple, stone heads): mean {err[2:].mean():.0f} px, worst {err[2:].max():.0f} px. The picture draws them about {ratio:.1f} times larger than they stand from the deck, so no camera on the deck sits both the planks and the temple. "
               f"MEASURED without the temple top held in the frame: the deck corners sit within {eA[0]:.0f} px and {eA[1]:.0f} px, but the temple top leaves the frame. "
               f"The earlier free solve stood over the water at z 35.5, 5.1 m past the broken end (mean 83 px, worst 198 px) and could not show the planks.")
        a2['cameras'][k] = F.cam_entry('02', x, (W, H), F.L['02'][1], fit, dict(fit_numbers=dict(points=len(PTS), mean_px=round(mean, 1), worst_px=round(worst, 1), mean_pct=round(100*mean/W, 2), worst_pct=round(100*worst/W, 2), passes=bool(ok))))
        assert doc['differences'][0].startswith('02 (')
        doc['differences'][0] = (f"02 (does not pass, worst {worst:.0f} px, {100*worst/W:.1f} percent of width): look target only for how far the stone heads and the temple stand beyond the break, and for the length of the causeway. "
                                 f"Held on the deck at the broken end, the broken planks lie across the bottom of the frame as the picture has them; the picture draws the temple front, the flight and the heads about {ratio:.1f} times larger than they stand from there, and the causeway about 23 m long where the layout has 16 m.")
        doc['rulings']['changed'].append('Fourth pass, Dec 2, 2026, 12:24 AM MT: the camera of picture 02 was re-solved held on the deck at the broken end, by the manager\'s ruling.')
        json.dump(doc, open(F.LAY, 'w'), indent=1)
        rep = json.load(open(os.path.join(F.HERE, 'fit_report.json')))
        rep['02'] = dict(mean_px=round(mean, 1), worst_px=round(worst, 1), mean_pct=round(100*mean/W, 2), worst_pct=round(100*worst/W, 2), worst_point=PTS[wi][3], n=len(PTS), passes=bool(ok),
                         points=[dict(point=PTS[i][3], px=[PTS[i][0], PTS[i][1]], world=list(PTS[i][2]), err_px=round(float(err[i]), 1)) for i in range(len(PTS))],
                         held='on the deck at the broken end: x -0.7..0.7, z 40.6..42.6, 1.25..1.85 m over the deck', ends_against=lim, near_weight=10)
        json.dump(rep, open(os.path.join(F.HERE, 'fit_report.json'), 'w'), indent=1)
        lines = open(os.path.join(F.HERE, 'fit_log.txt')).read().split('\n'); j = [i for i, l in enumerate(lines) if l.startswith('02 p ')][0]
        lines[j] = f"02 p {np.round(x[:3], 2)} yaw {math.degrees(x[3]):.1f} pitch {math.degrees(x[4]):.1f} vfov {x[5]:.1f} | mean {mean:.0f} worst {worst:.0f} {PTS[wi][3]} FAIL (fourth pass: held on the deck at the broken end; ends against {', '.join(lim)})"
        open(os.path.join(F.HERE, 'fit_log.txt'), 'w').write('\n'.join(lines)); print('written'); print(doc['differences'][0]); print(json.dumps(a2['cameras'][k])[:400])
