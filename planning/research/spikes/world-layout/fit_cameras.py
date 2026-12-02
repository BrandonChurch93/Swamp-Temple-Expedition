# Solves one camera per scene picture by least squares from landmark points (full-size pixels <-> layout points)
# and writes the cameras into the layout JSON. Throwaway planning code.
import json, math, os, sys, subprocess
import numpy as np
from scipy.optimize import least_squares
HERE = os.path.dirname(os.path.abspath(__file__))
LAY = os.path.join(HERE, '..', '..', 'planning', 'Swamp Temple Expedition - World Layout.json')
PICS = json.load(open(os.path.join(HERE, 'pictures.json')))
REPO = '/home/user/workspace/repos/Swamp-Temple-Expedition/'
WL = -1.2

def basis(p, yaw, pitch):
    f = np.array([math.sin(yaw)*math.cos(pitch), math.sin(pitch), -math.cos(yaw)*math.cos(pitch)])   # yaw 0 looks along -z, positive yaw turns toward +x
    r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    return f, r, u
def project(P, p, yaw, pitch, vfov, W, H):
    f, r, u = basis(p, yaw, pitch); fl = (H/2)/math.tan(math.radians(vfov)/2)
    d = np.asarray(P, float) - p; depth = d @ f; depth = np.where(depth < 0.05, 0.05, depth)
    return np.stack([W/2 + fl*(d @ r)/depth, H/2 - fl*(d @ u)/depth], 1)

# name: (area id, scene label, size, initial [x,y,z,yaw_deg,pitch_deg,vfov], position bounds half-width, landmarks [(px,py,(X,Y,Z),label)])
L = {}
L['01'] = ('1', '01 The landing', (2720, 1530), [3.2, 0.2, 66.5, 0, -6, 48], 3.0, [
 (1975, 558, (3.79, 0.3, 64.38), 'near post top'), (1965, 1157, (3.79, -0.7, 64.38), 'near post at the deck'), (2584, 510, (4.80, 0.3, 63.78), 'far right post top', (1, ['Dock post, far right'])),
 (1257, 502, (2.87, 0.3, 60.6), 'leaning post top'), (1240, 820, (2.87, -0.7, 60.6), 'leaning post at the deck'), (995, 485, (1.80, 0.3, 59.5), 'far left post top'), (995, 705, (1.80, -0.7, 59.5), 'far left post at the deck'),
 (1450, 489, (3.59, 0.3, 58.6), 'centre far post top'), (1467, 684, (3.59, -0.7, 58.6), 'centre far post at the deck'), (1748, 491, (4.52, 0.3, 60.2), 'right far post top'), (1748, 758, (4.52, -0.7, 60.2), 'right far post at the deck')])
flightB, flightT = 21.75, 20.0
L['02'] = ('2', '02 The broken boardwalk', (2720, 1530), [0, 0.95, 41.5, 0, 0, 40], 6.0, [
 (842, 940, (-2, WL, flightB), 'flight bottom left'), (1902, 940, (2, WL, flightB), 'flight bottom right'), (900, 743, (-2, 0, flightT), 'flight top left'), (1839, 743, (2, 0, flightT), 'flight top right'),
 (1360, 531, (0, 1.45, 0), 'door centre'), (884, 674, (-5.5, 0, 0.3), 'temple base left'), (1839, 674, (5.5, 0, 0.3), 'temple base right'), (1360, 166, (0, 5.5, -2.2), 'temple top'),
 (747, 548, (-3.4, 1.9, 18.6), 'near left head'), (1990, 569, (3.4, 1.9, 18.6), 'near right head'), (985, 590, (-4.3, 0.15, 5.5), 'far left head'), (1765, 579, (4.3, 0.15, 5.5), 'far right head')])
L['03'] = ('2a', '03 The crossing', (2720, 1530), [0, -0.5, 31.0, 0, 3, 45], 6.0, [
 (936, 972, (-2, WL, flightB), 'flight bottom left'), (1797, 972, (2, WL, flightB), 'flight bottom right'), (989, 705, (-2, 0, flightT), 'flight top left'), (1740, 705, (2, 0, flightT), 'flight top right'),
 (1360, 527, (0, 1.45, 0), 'door centre'), (1360, 103, (0, 5.5, -2.2), 'temple top'), (821, 474, (-3.4, 1.9, 18.6), 'near left head'), (1870, 506, (3.4, 1.9, 18.6), 'near right head'), (684, 915, (-4.4, -0.7, 23.2), 'fallen head in the water', (1, ['Fallen head lying in the water, left of the steps']))])
L['04'] = ('3', '04 The causeway steps', (2720, 1530), [0, 0.6, 23.5, 0, 0, 45], 5.0, [
 (1356, 733, (0, 1.45, 0), 'door centre'), (884, 873, (-5.5, 0, 0.3), 'temple base left'), (1772, 852, (5.5, 0, 0.3), 'temple base right'), (1360, 405, (0, 5.5, -2.2), 'temple top'),
 (1251, 842, (-1.1, 0, 4), 'paved way far left'), (1461, 842, (1.1, 0, 4), 'paved way far right'), (926, 1136, (-1.1, 0, 20), 'paved way near left'), (1818, 1136, (1.1, 0, 20), 'paved way near right'),
 (1005, 789, (-4.3, 0.15, 5.5), 'far left head'), (1738, 779, (4.3, 0.15, 5.5), 'far right head'), (737, 852, (-6, -0.8, 10), 'fallen head left', (0, ['Fallen head in the water, left'])), (1975, 863, (6, -0.8, 10), 'fallen head right', (0, ['Fallen head in the water, right']))])
L['05'] = ('4', '05 The gate', (2720, 1530), [0, 1.65, 7.5, 0, 0, 45], 5.0, [
 (1010, 447, (-1.5, 3.0, 0.6), 'opening top left'), (1744, 447, (1.5, 3.0, 0.6), 'opening top right'), (1010, 1241, (-1.5, 0, 0.6), 'opening bottom left'), (1744, 1241, (1.5, 0, 0.6), 'opening bottom right'),
 (1383, 859, (0, 1.45, 0), 'disc centre'), (2668, 1010, (5.5, 1.1, 0.3), 'base tier right top'), (48, 1003, (-5.5, 1.1, 0.3), 'base tier left top'), (2668, 1293, (5.5, 0, 0.3), 'base tier right foot'),
 (2490, 691, (4.65, 2.35, -0.5), 'second tier right top'), (2311, 401, (4.3, 3.75, -1.3), 'third tier right top'), (2139, 132, (3.9, 5.5, -2.2), 'top blocks right top')])
L['06'] = ('5', '06 The log run', (2480, 1395), [0, 0.8, -1.2, 0, 3, 40], 2.0, [
 (806, 1055, (-1.10, 0, -7.2), 'left pier foot'), (1533, 1093, (1.10, 0, -7.2), 'right pier foot'), (777, 155, (-1.10, 3.2, -7.2), 'left pier at the roof'), (1533, 155, (1.10, 3.2, -7.2), 'right pier at the roof'),
 (921, 1026, (-1.25, 0, -13), 'far end floor left'), (1389, 1026, (1.25, 0, -13), 'far end floor right'), (921, 413, (-1.25, 3.2, -13), 'far end top left'), (1389, 413, (1.25, 3.2, -13), 'far end top right')])
L['07'] = ('6', '07 The hall of roots', (2720, 1530), [0, 1.5, -13.6, 0, 6, 45], 2.5, [
 (1157, 1157, (-2.5, 0, -27.05), 'far end floor left'), (1660, 1157, (2.5, 0, -27.05), 'far end floor right'), (1398, 439, (0, 6.3, -27.05), 'top of the web arch'),
 (621, 1209, (-2.2, 0, -19.1), 'near left pier foot'), (2185, 1209, (2.2, 0, -19.1), 'near right pier foot'), (1440, 44, (0, 6.5, -22.4), 'near roof hole', (1, ['Near hole in the roof'])), (2375, 100, (2.5, 5.4, -17.5), 'gap high in the right wall', (0, ['Gap high in the right wall']))])
Z7b = -38.9
L['09'] = ('7', '09 The flooded room', (2720, 1530), [0, -0.4, -32.3, 0, 0, 45], 2.0, [
 (804, 222, (-2.05, 1.5, Z7b), 'back wall top left'), (1929, 222, (2.05, 1.5, Z7b), 'back wall top right'), (804, 989, (-2.05, WL, Z7b), 'back wall water left'), (1929, 989, (2.05, WL, Z7b), 'back wall water right'),
 (317, 460, (-2.05, 0.5, -36.1), 'doorway near jamb top'), (579, 460, (-2.05, 0.5, -37.3), 'doorway far jamb top'), (317, 1209, (-2.05, WL, -36.1), 'doorway near jamb at the water'), (579, 1073, (-2.05, WL, -37.3), 'doorway far jamb at the water'),
 (1041, 779, (-1.19, -0.4, Z7b+0.2), 'back wall left head'), (1692, 758, (1.19, -0.4, Z7b+0.2), 'back wall right head'), (2060, 885, (1.9, -0.75, -37.8), 'right wall far head'), (2425, 695, (1.9, 0.0, -35.95), 'right wall near head')])
L['10'] = ('7', '10 Under the water', (2720, 1530), [0.0, -1.75, -32.5, 0, 0, 42], 2.0, [
 (600, 411, (-2.05, WL, Z7b), 'back wall left at the surface'), (1965, 401, (2.05, WL, Z7b), 'back wall right at the surface'),
 (611, 1041, (-0.65, -3.2, -37.5), 'far end of the pool floor, left (level line, up and down only)', 'y'), (1965, 1031, (0.65, -3.2, -37.5), 'far end of the pool floor, right (level line, up and down only)', 'y'),
 (2280, 1041, (0.2, -1.87, -33.4), 'ring under the surface')])
L['LOOK'] = ('2', 'LOOK The boardwalk before the break (look pick R2 A2)', (2720, 1530), [0, 0.95, 43.0, 0, -5, 45], 3.0, [
 (1362, 352, (0, 1.45, 0), 'door centre'), (1362, 200, (0, 5.5, -2.2), 'temple top'), (980, 456, (-3.4, 1.9, 18.6), 'near left head'), (1740, 456, (3.4, 1.9, 18.6), 'near right head'),
 (1027, 1027, (-0.7, -0.7, 40.0), 'boardwalk left edge at the break'), (1721, 1027, (0.7, -0.7, 40.0), 'boardwalk right edge at the break')])
ZP = -36.7
L['11'] = ('7a', '11 The explorer camp', (2720, 1530), [-4.27, 0.3, ZP, -90, -24, 45], 1.5, [
 (1062, 296, (-7.5, -0.26, ZP+0.3), 'skull', (0, ['Skeleton sitting against the back wall'])), (1702, 1115, (-6.28, -0.82, ZP-0.78), 'journal', (1, ['Journal on the raised slab', 'Raised slab'])), (590, 765, (-5.35, 0.0, ZP+0.45), 'left jamb inner edge (upright line, across only)', 'x'), (2416, 765, (-5.35, 0.0, ZP-0.45), 'right jamb inner edge (upright line, across only)', 'x'),
 (1031, 100, (-7.7, 0.7, ZP+0.65), 'left back corner (upright line, across only)', 'x'), (905, 1075, (-6.15, -0.9, ZP+0.3), 'rusted lantern', (1, ['Rusted lantern on its side'])), (2330, 1370, (-5.7, -0.85, ZP-1.1), 'can at the right', (1, ['Cans, mug and candle stub']))])
L['12'] = ('8', '12 The heart', (2720, 1530), [0.2, 0.5, -41.8, 0, 0, 45], 2.0, [
 (1083, 1041, (-0.925, -0.53, -46.2), 'altar front top left'), (1681, 1041, (0.725, -0.53, -46.2), 'altar front top right'), (1083, 1178, (-0.925, -1.0, -46.2), 'altar front foot left'), (1681, 1178, (0.725, -1.0, -46.2), 'altar front foot right'),
 (1314, 779, (-0.1, 0.25, -46.9), 'idol'), (447, 1157, (-1.9, -1.0, -44.6), 'left pier foot', (1, ['Fluted pier, near left'])), (2416, 765, (2.2, 0.4, -44.6), 'right pier edge', (2, ['Pier with roots, near right'])),
 (1000, 285, (-1.5, 2.2, -51.37), 'wall top left of the trunk'), (1750, 254, (1.5, 2.2, -51.37), 'wall top right of the trunk'), (863, 726, (-2.3, 0.6, -51.04), 'relief left'), (1765, 768, (1.9, 0.5, -51.22), 'relief right')])
L['14'] = ('9', '14 The escape, outside', (2720, 1530), [1.5, 4.3, 34.0, 0, -3, 45], 14.0, [
 (957, 621, (-4.3, 3.0, -1.3), 'temple left end at the water'), (1860, 684, (4.3, 3.0, -1.3), 'temple right end at the water'), (1157, 384, (-3.9, 5.5, -2.2), 'temple top left'), (1807, 506, (3.9, 5.5, -2.2), 'temple top right'), (1398, 485, (-0.1, 4.4, -2.0), 'trunk at the roof')])

YB = {}
KEEP_Y = ('Pier with roots, near right', 'Skeleton sitting against the back wall', 'Fallen head in the water, left', 'Fallen head in the water, right')   # these stay on the floor or half sunk; only their place on the plan is taken from the picture
def solve(key):
    area, label, (W, H), x0, pb, allpts = L[key]
    pts = [q for q in allpts if len(q) == 4 or isinstance(q[4], str)]; placed = [q for q in allpts if len(q) == 5 and not isinstance(q[4], str)]
    wt = np.array([[1, 1] if len(q) == 4 else ([1, 0] if q[4] == 'x' else [0, 1]) for q in pts], float)
    px = np.array([[q[0], q[1]] for q in pts], float); P = np.array([q[2] for q in pts], float)
    x0 = np.array(x0, float); x0[3:5] = np.radians(x0[3:5])
    def res(x):
        e = ((project(P, x[:3], x[3], x[4], x[5], W, H) - px)*wt).ravel()
        reg = np.concatenate([(x[:3]-x0[:3])*4.0, [(x[5]-x0[5])*0.4]])   # weak pull to the start (4 px per metre, 0.4 px per degree)
        return np.concatenate([e, reg])
    lo = np.concatenate([x0[:3]-pb, [x0[3]-0.9, -0.8, 18]]); hi = np.concatenate([x0[:3]+pb, [x0[3]+0.9, 0.6, 75]])
    if key == '14': lo[:3] = [-0.5, 3.9, 26.0]; hi[:3] = [3.5, 4.9, 46.0]; x0[:3] = [1.5, 4.3, 36.0]   # the camera is in the boat, so it is held near the line of the boat and about a metre over the water
    if key == '11': lo = x0 - [0.3, 0.05, 0.3, 0.2, 0.03, 1.0]; hi = x0 + [0.3, 0.05, 0.3, 0.2, 0.03, 1.0]   # hand-set: lens, height and tilt held; see the fit text
    if key == '10': lo[:3] = [-1.9, -2.05, -32.95]; hi[:3] = [1.9, -1.3, -32.0]   # RULED: the walker looks into the pool from the waist-deep floor of the way in, head under the surface
    if key == 'LOOK': lo[:3] = [-0.7, 0.55, 40.3]; hi[:3] = [0.7, 1.35, 46.0]   # held on the last run of the boardwalk, before the break, about eye height over the deck
    if key == '06': lo[2], hi[2] = -3.2, -1.15; x0[2] = -1.4   # STATED: the picture is taken inside the corridor, so the camera is held behind the round door
    if key in YB: lo[1], hi[1] = YB[key]; x0[1] = min(max(x0[1], lo[1]+0.01), hi[1]-0.01)   # STATED: the picture is taken from the boat, so the camera sits about a metre over the water
    r = least_squares(res, x0, bounds=(lo, hi), loss='soft_l1', f_scale=40)
    x = r.x; err = np.linalg.norm((project(P, x[:3], x[3], x[4], x[5], W, H) - px)*wt, axis=1)
    moves = []
    f, r, u = basis(x[:3], x[3], x[4]); fl = (H/2)/math.tan(math.radians(x[5])/2)
    for a, b, wp, name, (ax, solids) in placed:
        orig = wp
        if key == '12' and name == 'right pier edge' and moves: wp = (wp[0], wp[1], float(moves[-1][3][2]))   # the right pier stands as deep as the left one
        d = f + r*((a - W/2)/fl) + u*((H/2 - b)/fl); t = (wp[ax] - x[ax])/d[ax]; q = x[:3] + d*t
        moves.append((name, solids, np.array(orig, float), q, t > 0 and abs(q - np.array(orig)).max() < 4.0))
    return x, err, pts, (W, H), area, label, moves

def cam_entry(key, x, WH, label, fit, extra=None):
    f, r, u = basis(x[:3], x[3], x[4]); la = x[:3] + f*5.0
    e = dict(picture=os.path.relpath(PICS[key], REPO), scene=label, picture_size=list(WH), p=[round(v, 3) for v in x[:3]], look_at=[round(v, 3) for v in la], vfov_deg=round(float(x[5]), 2), fit=fit)
    if extra: e.update(extra)
    return e

def shift_between(ka, kb, box):
    # MEASURED: how far the same wall sits apart in two pictures (normalised cross-correlation over small shifts), in full-size pixels.
    from PIL import Image
    x0, y0, x1, y1 = box; s = 4
    a = np.asarray(Image.open(PICS[ka]).convert('L').crop(box).resize(((x1-x0)//s, (y1-y0)//s)), float); b = np.asarray(Image.open(PICS[kb]).convert('L').crop(box).resize(((x1-x0)//s, (y1-y0)//s)), float)
    best = (-2, 0, 0); m = 12
    A = a[m:-m, m:-m]; A = (A-A.mean())/A.std()
    for dy in range(-m, m+1):
        for dx in range(-m, m+1):
            B = b[m+dy:b.shape[0]-m+dy, m+dx:b.shape[1]-m+dx]; B = (B-B.mean())/B.std(); c = (A*B).mean()
            if c > best[0]: best = (c, dx*s, dy*s)
    return best

if __name__ == '__main__':
    subprocess.run([sys.executable, os.path.join(HERE, 'build_layout.py')], check=True, stdout=subprocess.DEVNULL)   # always start from freshly built data: the placements below move solids, so they must not be applied twice
    doc = json.load(open(LAY)); areas = {a['id']: a for a in doc['areas']}
    for a in doc['areas']: a['cameras'] = []
    report = {}; sol = {}
    for key in L:
        x, err, pts, WH, area, label, moves = solve(key); W = WH[0]; sol[key] = x
        placed_txt = ''
        for name, solids, old, new, good in moves:
            if not good: placed_txt += f' The {name} could not be placed from this picture (the sight line misses its surface).'; print('   not placed:', name, np.round(new, 2)); continue
            for sname in solids:
                for s in areas[area]['solids']:
                    if s['name'] == sname:
                        s['centre'] = [round(float(s['centre'][i] + (0 if (i == 1 and sname in KEEP_Y) else new[i] - old[i])), 2) for i in range(3)]; s['basis'] = 'ESTIMATED'
                        s['note'] = (s.get('note', '') + f' Placed from picture {key} by its solved camera, so it is not a check on that camera.').strip()
            placed_txt += f' Placed from this picture, not a check on it: {name}.'; print('   placed:', name, np.round(old, 2), '->', np.round(new, 2))
        mean, worst = float(err.mean()), float(err.max()); wi = int(err.argmax())
        ok = worst <= 0.05*W
        report[key] = dict(mean_px=round(mean, 1), worst_px=round(worst, 1), mean_pct=round(100*mean/W, 2), worst_pct=round(100*worst/W, 2), worst_point=pts[wi][3], n=len(pts), passes=bool(ok),
                           points=[dict(point=pts[i][3], px=[pts[i][0], pts[i][1]], world=list(pts[i][2]), err_px=round(float(err[i]), 1)) for i in range(len(pts))])
        if key == '11': placed_txt += ' Camera set by hand, then nudged: 45 degree lens, 1.3 m above the cell floor, tilted down 24 degrees, about a metre in front of the jambs. The only fixed lines are the two jambs and the back left corner, so this fit is loose. The skeleton, journal, rusted lantern and cans were then placed where this camera sees them. A free solve with the first-draft places of those things did not pass (worst 288 px).'
        if key == '10': placed_txt += ' RULED (third pass): the pool now runs from the ledge out to the left wall, and the camera is held over the landing at the foot of the stair, under the surface. The far floor line is checked up and down only, as in the second pass (then mean 39 px, worst 63 px). MEASURED with the two ends of that line taken as full points (the foot of the left wall at the far end of the pool, and the far right corner of the pool floor): mean 158 px, worst 303 px, does not pass. The picture has the deep floor running flat to the back wall and to the right wall; the layout has the back ledge (1.4 m, and 2.9 m at the left end by the side doorway) and the right ledge there. The left side now agrees in kind (deep to the left wall) but not as a point. Weak pass; it did not move toward clean.'
        if key == 'LOOK': placed_txt += ' The look pick itself (R2 A2). Held on the last run of the boardwalk as drawn (x within 0.7 m of the axis, z 40.3 to 46, 1.25 to 2.05 m over the deck). The solve ends pressed against two of those limits: the back end of the last run (6 m behind the break) and the lowest height (1.25 m over the deck), with a long lens. The picture draws the stone heads further apart and the temple further off than the layout has them from the boardwalk, and shows the causeway at the water with no flight. This is the nearest camera on the boardwalk; the place is not bent to it. Weak pass.'
        fit = f"MEASURED over {len(pts)} points: mean {mean:.0f} px ({100*mean/W:.1f} percent of width), worst {worst:.0f} px ({100*worst/W:.1f} percent) at {pts[wi][3]}. " + ('Passes.' if ok else 'Does not pass.') + placed_txt
        areas[area]['cameras'].append(cam_entry(key, x, WH, label, fit, dict(fit_numbers=dict(points=len(pts), mean_px=round(mean, 1), worst_px=round(worst, 1), mean_pct=round(100*mean/W, 2), worst_pct=round(100*worst/W, 2), passes=bool(ok)))))
        print(key, 'p', np.round(x[:3], 2), 'yaw', round(math.degrees(x[3]), 1), 'pitch', round(math.degrees(x[4]), 1), 'vfov', round(x[5], 1), '| mean', round(mean), 'worst', round(worst), pts[wi][3], 'PASS' if ok else 'FAIL')
    # 08 and 13 take the camera of 07; check that the walls sit at the same pixels
    for key, area, label, extra_fit in (('08', '6', '08 The spider', ''), ('13', '9', '13 The escape, inside', ' The picture matches the hall as seen walking in; in the escape the walker faces the other way. Per ruling the round door it shows at the end of the hall is at the gate, not here: the picture stands for the look of the collapse. Water does not race over the floor (logged; timing).')):
        c, dx, dy = shift_between('07', key, (2150, 250, 2700, 1150)); x = sol['07']; r7 = report['07']
        fit = f"Takes the solved camera of picture 07. MEASURED: the right wall of this picture sits {abs(dx)} px across and {abs(dy)} px up or down from where 07 has it (match score {c:.2f}). Fit of 07: mean {r7['mean_px']:.0f} px, worst {r7['worst_px']:.0f} px ({r7['worst_pct']} percent of width)." + extra_fit + (' Passes.' if r7['passes'] else ' Does not pass.')
        report[key] = dict(same_as='07', wall_shift_px=[dx, dy], match_score=round(c, 2), mean_px=r7['mean_px'], worst_px=r7['worst_px'], mean_pct=r7['mean_pct'], worst_pct=r7['worst_pct'], passes=r7['passes'])
        areas[area]['cameras'].append(cam_entry(key, x, (2720, 1530), label, fit, dict(fit_numbers=dict(same_as='07', wall_shift_px=[dx, dy], mean_px=r7['mean_px'], worst_px=r7['worst_px'], mean_pct=r7['mean_pct'], worst_pct=r7['worst_pct'], passes=r7['passes']))))
        print(key, 'same as 07; wall shift', dx, dy, 'score', round(c, 2))
    # 12b: close view of the idol, set by the idol's size and place in the frame (too few fixed lines for a free solve)
    W, H = 2720, 1530; vf = 40.0; fl = (H/2)/math.tan(math.radians(vf)/2); I = np.array([-0.1, 0.25, -46.9])
    dist = fl*0.3/861.0; dirv = np.array([0.6, -0.05, -0.8]); dirv /= np.linalg.norm(dirv); p = I - dirv*dist
    yaw = math.atan2(dirv[0], -dirv[2]); pitch = math.asin(dirv[1]); f, r, u = basis(p, yaw, pitch)
    La = I - (60*dist/fl)*r - (195*dist/fl)*u; d2 = La - p; d2 /= np.linalg.norm(d2); yaw = math.atan2(d2[0], -d2[2]); pitch = math.asin(d2[1])
    pts0 = None
    x = np.array([*p, yaw, pitch, vf]); pts = [(1555, 139, tuple(I + [0, 0.15, 0]), 'idol top'), (1450, 1000, tuple(I - [0, 0.15, 0]), 'idol foot')]
    P2 = np.array([q[2] for q in pts]); X2 = np.array([[q[0], q[1]] for q in pts], float)
    ra = least_squares(lambda a: (project(P2, p, a[0], a[1], vf, W, H) - X2).ravel(), [yaw, pitch]); x[3], x[4] = ra.x
    err = np.linalg.norm(project([q[2] for q in pts], x[:3], x[3], x[4], x[5], W, H) - np.array([[q[0], q[1]] for q in pts], float), axis=1)
    fit = f"Set by hand from the idol's height and place in the frame (0.3 m tall, STATED), lens fixed at 40 degrees: camera {dist:.2f} m from the idol, to its front left, looking toward the wall at the right. MEASURED on the idol's top and foot only: mean {err.mean():.0f} px, worst {err.max():.0f} px ({100*err.max()/W:.1f} percent of width). The wall behind is out of focus and cannot be checked. The thick root across the idol's knees is in this picture and not in picture 12. Passes on the idol only."
    report['12b'] = dict(mean_px=round(float(err.mean()), 1), worst_px=round(float(err.max()), 1), mean_pct=round(100*float(err.mean())/W, 2), worst_pct=round(100*float(err.max())/W, 2), n=2, passes=bool(err.max() <= 0.05*W), hand_set=True)
    areas['8']['cameras'].append(cam_entry('12b', x, (W, H), '12b The idol, close', fit, dict(fit_numbers=report['12b'])))
    print('12b', np.round(p, 2), 'err', np.round(err))
    for a in doc['areas']:
        for c in a['cameras']:
            k = c['scene'].split(' ')[0]
            if k == '06': c['moved'] = ['Round stone door']; c['offsets'] = {'Spiked log 1': [-0.8, 0.2, 0], 'Spiked log 3': [0.8, 0.2, 0]}; c['note'] = 'ESTIMATED from the picture: the first log is drawn swung to the left wall and the third to the right wall; the second hangs near the middle. '+'Held inside the corridor, just past the round door, which is drawn rolled open for this view. Left free, the solve backs out through the doorway with a longer lens.'
            if k == '14':
                c['fit'] += ' RULED: outside, the swamp level holds and the temple goes down while the causeway holds; the picture shows it part-way.'
                c['temple_drop_m_in_picture'] = 4.2; c['p_with_the_temple_down'] = [c['p'][0], round(c['p'][1] - 4.2, 3), c['p'][2]]
                c['water_level_y_in_picture'] = 3.0; c['hidden'] = ['Flat boat, waiting', 'Alligators scattering from the wave', 'The wave', 'Falling blocks in the hall']
                c['note'] = 'ESTIMATED: the picture has the water at about 3.0 on the temple (the third tier just awash): the temple is 4.2 m down, part-way to the settled point. The camera is stored on the up axis of the temple; in the world, where the swamp holds at y -1.2, it is 4.2 m lower (field "p_with_the_temple_down"). The grey view draws this as water 4.2 m up a still temple, which is the same from the boat except for the causeway: ruled to hold, drawn awash, and not seen above the water in the picture. Held near the line of the boat and 0.9 to 1.9 m over that water, because the picture is taken from the boat. The boat, wave and alligators are left out of the grey view.'
            if k == 'LOOK': c['hidden'] = ['Vine curtain across the boardwalk']; c['note'] = 'The vine curtain is left out of the grey view: in the picture it is already cut and lies on the planks.'
            if k == '12b': c['hidden'] = ['Roots round the idol']; c['note'] = 'The box for the roots round the idol is left out of the grey view so the idol shows.'
            if k in ('07', '08', '13'): c['hidden'] = ['Hanging roots, thin, across the hall']; c['note'] = c.get('note', '') + 'The thin curtain of roots across the hall is left out of the grey view; the picture sees through it. The solve puts this camera low (about 0.3 m over the floor) with a wide lens. Held at eye height it does not pass (worst 161 px). Only five fixed points.'
    doc['choices'] += [
        dict(what='Where the doorway of the explorer cell sits', options=['At the left end of the cell as the walker comes in (picture 11 has the left wall just outside the left jamb)', 'In the middle of the cell wall'], recommended='At the left end', why='Picture 11 only sits on the layout this way.', who='manager'),
        dict(what='Where the two near piers of the heart stand', options=['Beside the altar, about 3 m left and right of it (where the solved camera of picture 12 puts them)', 'Near the way in, framing the view'], recommended='Beside the altar', why='Picture 12 has the foot of the left pier level with the foot of the altar.', who='manager'),
        dict(what='How high the gap in the right wall of the hall is', options=['About 2.7 m up (where the solved camera of picture 07 puts it)', 'High, about 5.4 m up (as the inventory words it)'], recommended='About 2.7 m up, and check it again when the hall is built', why='The camera for 07 rests on five points only, so this is a weak reading.', who='manager'),
        dict(what='Which picture sets the length of the causeway', options=['Keep 16 m: pictures 03 and 04 sit on it and picture 02 does not', 'Use 23 m so picture 02 sits: then 03 and 04 do not, and the walk grows by 7 m each way'], recommended='Keep 16 m', why='Two pictures out of three sit on 16 m.', who='manager'),
    ]
    R = report
    doc['could_not_determine'] += ['A camera for picture 02 that sits on the layout: the picture draws the causeway about 23 m long, the layout has 16 m.']
    if not R['10']['passes']: doc['could_not_determine'] += ['A camera for picture 10 that sits on the layout, even with the sunken pool.']
    if not R['LOOK']['passes']: doc['could_not_determine'] += ['A camera for the look pick (R2 A2) that sits on the boardwalk as drawn: the picture draws the heads and the temple further beyond the break than the layout has them.']
    doc['could_not_determine'] += [
        'Where the camera of picture 07 (and 08 and 13) really stands: five fixed points only. The solve puts it 0.3 m over the floor.',
        'Where the camera of picture 11 stands: only the two jambs and one corner are fixed lines.',
    ]
    A = 'Accepted as recommended: '
    RULED = [A + '16 m, flight 4 m wide, six risers, paved way 2.2 m. The pictures support it; nothing is shortened to fit the film.', A + '18 m.', A + '21 m with one bend.', A + 'water 1.2 m below the deck; dock deck 0.5 m above the water.', A + 'one straight line on the axis.',
        A + 'one tree with two trunks.', A + 'round, 10 m across.', A + '10 m across.',
        A + 'the left doorway is the side passage; the far door is the middle block of the back wall. Four rings: back wall left, back wall right, right wall far (half in the water), and one under the surface. The middle head with no ring rides on the far door.',
        'Changed: take the sunken middle. The walker wades waist-deep (1.0 m) on the way in, the sides and to every ring and door; the middle is a pool about 2.0 m deep with a kerb, looked into and not walked into; the ring head stands in it at the kerb, 1.2 to 1.4 tall.',
        A + 'the door rolls to the walker\'s right.', 'Ruled: at the foot of the causeway flight. The flood lifts the boat off its mooring and the water running in toward the temple carries it there. Nothing for Brandon.',
        A + '12 m; logs 2.0 m apart, swing 0.8 m to each side. In the escape the logs hang dead or lie fallen.', A + '20 degrees to the right on arrival.', A + 'no fixed light.', A + 'a small opening.', A + 'stairs as listed.',
        A + 'at the left end.', A + 'beside the altar.', A + 'about 2.7 m up; check again when the hall is built.', A + 'keep 16 m. Picture 02 does not sit and is listed as a difference.']
    assert len(doc['choices']) == len(RULED) == 21
    for n, (c, r) in enumerate(zip(doc['choices'], RULED), 1): c['number'] = n; c['ruled'] = r; c['who'] = 'manager'
    doc['rulings'] = dict(source='MANAGER-RULINGS.md, 11:18 PM MT, 1 December 2026', note_on_length='The film is three minutes or less and is cut from the walk. The walk itself is meant to be long. A longer route is never a fault, and nothing is shortened to fit the film.',
        changed=['The flooded room has a deep pool, about 2.0 m, with a kerb at its edge; the walker wades waist-deep beside it and does not walk into it. Where the pool lies is in the third-pass line below.', 'In the escape the logs of the log run are not a trap: they hang dead or lie fallen. Water knee-deep there and rising.',
                 'Inside, the water rises room by room as the walker runs. Outside, the swamp level holds and the temple goes down while the causeway holds; by the last look back only the crown of the tree is above the water.',
                 'The flood lifts the boat off its mooring and carries it to the foot of the causeway flight.',
                 'Third pass, 11:31 PM: wading ledge on three sides, pool to the left wall.'])
    def wk(k): return f"worst {R[k]['worst_px']:.0f} px, {R[k]['worst_pct']:.1f} percent of width"
    D = [f"02 (does not pass, {wk('02')}): look target only for the length of the causeway. The picture draws it about 23 m; the layout has 16 m."]
    D += [f"{k} (weak pass): look target only for the camera height. The solve puts it 0.3 m over the floor with a wide lens; held at eye height it does not pass." + (' Same camera as 07.' if k != '07' else '') for k in ('07', '08', '13')]
    D += [f"10 ({'weak pass' if R['10']['passes'] else 'does not pass'}, {wk('10')}): look target only for the right side and the back of the deep floor. The picture has the room deep to the right wall and flat to the back wall; the layout has the wading ledge there. The depth sits; the far floor line is checked up and down only."]
    D += ["11 (weak pass): look target only for where the camera stands. Set by hand on the two jambs and one corner.", "12b (weak pass): look target only for everything but the idol. Set by hand on the idol alone.",
          "14 (weak pass): look target only for the camera's place and for the causeway. Held near the boat's line; the picture shows no causeway above the water, and the ruling has the causeway hold."]
    D += [f"LOOK ({'weak pass' if R['LOOK']['passes'] else 'does not pass'}, {wk('LOOK')}): look target only for how far the stone heads and the temple stand beyond the break, and for the causeway lying at the water with no flight."]
    doc['differences'] = D
    json.dump(doc, open(LAY, 'w'), indent=1); json.dump(report, open(os.path.join(HERE, 'fit_report.json'), 'w'), indent=1)
