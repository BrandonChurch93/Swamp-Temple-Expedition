# The dressing of the gate, built by script as the boardwalk's models are (the lead's ruling of 4:52 PM MT, Dec 3, 2026,
# note n1700, point 2): the roof tree's roots over the temple top and down both sides to the second tier, thinner ones
# beside the door frame, thin bare limbs with hanging moss, more trunks in the fog than the two rows of the layout, and a
# far canopy behind and beside the temple. It moves no point and no solid of world/layout.json: every shape lies on or
# beyond the layout's own solids, read by code. And the roof tree itself (the lead's note of 5:28 PM MT, with the manager's
# ruling of 5:04 PM MT: "the roof tree forks low and bears leaves of its own"; "The layout's cylinder is its solid, not
# its shape"): a foot of big flanges, a fork low over the roof line, limbs, and a crown of small flat leaf pieces of the
# kind of the heart tree's crown (scenes_far_builder's pipeline/blender/heart/build.py on agent/scenes-far-bake).
#
#   blender -b --python pipeline/blender/gate/build.py -- --out <folder> --maps 1 --sheets <sheets> [--render <png> --view <view> --far 1 --with-boardwalk 1]
#
# The shapes' helpers (the sweep of a tube, the masks, the writer of a file, the working render) are the boardwalk's own
# script, read as a module: nothing of it is built unless --with-boardwalk asks for it, for a working look only.
import bpy, json, math, os, random, sys, importlib.util
from mathutils import Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))
UNIT = os.path.basename(HERE)
_spec = importlib.util.spec_from_file_location('near_bake', os.path.join(HERE, '..', 'boardwalk', 'build.py'))
B = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(B)
flag, CFG, LAY, SEED, clamp, nz, fbm = B.flag, B.CFG, B.LAY, B.SEED, B.clamp, B.nz, B.fbm
sys.path.insert(0, os.path.join(HERE, '..', 'scenes'))
import trunks  # the shape of a giant buttressed trunk: plain Python, shared with pipeline/blender/scenes/far_trunks.py
G = json.load(open(flag('gate-shapes') or os.path.join(HERE, 'shapes.json'), encoding='utf8'))
AREA = [a for a in LAY['areas'] if a.get('unit') == UNIT][0]
FLOOR_Y, WATER_Y, BED_Y = AREA['floor_y'], AREA['water_level_y'], AREA['bed_y']
def rng_for(name): return random.Random(f'{SEED}:{UNIT}:{name}')
def part_of(key): return f"{UNIT}.{G['parts'][key]}"

# The layout's own things of the area, by their kinds: the stone of the temple front, and the trees. The roof tree is
# the tree whose foot stands highest (on the stone); the others are the trunks in the fog.
WALLS = [s for s in AREA['solids'] if s['kind'] == 'wall']
TREES = sorted([s for s in AREA['solids'] if s['kind'] == 'tree'], key=lambda s: s['centre'][1] - s['size'][1] / 2)
ROOF_TREE, FOG_ROWS = TREES[-1], TREES[:-1]
# The round door: the thing the config names (units.gate.build.things.door), with its travel as the layout has it.
DOOR = [s for s in AREA['solids'] if s['name'] == CFG['units'][UNIT]['build']['things']['door']][0]
for s in WALLS:
    if s.get('turn_y_deg'): raise SystemExit(f"{s['name']} is turned: the drape of the roots reads the stone as boxes along the layout's axes")
BLOCKS = [{'x0': s['centre'][0] - s['size'][0] / 2, 'x1': s['centre'][0] + s['size'][0] / 2, 'y0': s['centre'][1] - s['size'][1] / 2, 'y1': s['centre'][1] + s['size'][1] / 2,
           'z0': s['centre'][2] - s['size'][2] / 2, 'z1': s['centre'][2] + s['size'][2] / 2} for s in WALLS]
OUTSIDE = [a for a in LAY['areas'] if a.get('fog_end_m')]
SPAN = max(a['bounds']['max'][0] for a in OUTSIDE) - min(a['bounds']['min'][0] for a in OUTSIDE)
ROOMS = [a['bounds'] for a in LAY['areas'] if not a.get('fog_end_m') and a['bounds']['max'][0] - a['bounds']['min'][0] < SPAN]
ALL_TREES = [s for a in LAY['areas'] for s in a['solids'] if s['kind'] == 'tree']

def top_at(x, z, r):
    """The height of a root's middle line where it lies on the stone at a place seen from above: the highest top of the
    blocks it reaches, rounded over each block's edge. Off the stone it is the floor of the area."""
    reach = max(r, G['roots']['bridgeM']); best = FLOOR_Y + r
    for b in BLOCKS:
        d = math.hypot(max(b['x0'] - x, 0, x - b['x1']), max(b['z0'] - z, 0, z - b['z1']))
        if d < reach: best = max(best, b['y1'] + r * math.sqrt(1 - (d / reach) ** 2))
    return best

def front_at(x, y, r):
    """The front face of the stone at a place across and a height: the z of the foremost block there."""
    zs = [b['z1'] for b in BLOCKS if b['x0'] - r < x < b['x1'] + r and b['y0'] - r < y < b['y1'] + r]
    return max(zs) if zs else None

def in_a_room(x, y, z, margin):
    return any(b['min'][0] - margin < x < b['max'][0] + margin and b['min'][1] - margin < y < b['max'][1] + margin and b['min'][2] - margin < z < b['max'][2] + margin for b in ROOMS)

def in_the_door(x, y, z, r):
    """Whether a root of radius r at a place lies where the round door stands or rolls: the door's box of the layout, drawn out along its travel."""
    d = DOOR; tr = d.get('travel') or [0, 0, 0]; p = (x, y, z)
    return all(abs(p[i] - (d['centre'][i] + tr[i] / 2)) < (d['size'][i] + abs(tr[i])) / 2 + r for i in range(3))

def root(sh, rng, S, T, r0, r1, fall, hang, R_, key):
    """One root: from the trunk it comes down like a leg, lies over the stone it meets, and may hang down a front face at its end."""
    ds = R_['stepM']; S, T = Vector(S), Vector(T); flat = Vector((T.x - S.x, 0, T.z - S.z)); L = flat.length; side = Vector((-flat.z, 0, flat.x)).normalized()
    bow = rng.uniform(*R_['bowM']) * rng.choice((-1, 1)); kk = rng.random() * 99; n = max(8, int(L / ds))
    pts, rad = [], []; y = S.y; low = FLOOR_Y + R_['endAboveFloorM']
    Kn = R_.get('kinks')  # short bends on top of the long wander (take 6: the roots read straight as rafters)
    for i in range(n + 1):
        t = i / n; p = S.lerp(T, t) + side * (bow * 4 * t * (1 - t) + R_['wanderM'] * nz(kk, t * L * 0.9, 0) * math.sin(math.pi * t) + (Kn['m'] * nz(kk + 5, t * L * Kn['perM'], 2) * math.sin(math.pi * t) if Kn else 0.0))
        r = r0 + (r1 - r0) * t ** 0.8
        ground = top_at(p.x, p.z, r) - R_['sunkOfRadius'] * r
        y = S.y if i == 0 else max(ground, y - fall * (Vector((p.x, 0, p.z)) - Vector((pts[-1].x, 0, pts[-1].z))).length)
        # A root ends where its way would take it lower than it may come (endAboveFloorM): it thins to its tip there.
        if i > 0 and (y < low or in_the_door(p.x, y, p.z, r * 1.3)): break
        pts.append(Vector((p.x, y, p.z))); rad.append(r)
    if len(pts) < n + 1: rad = [r0 + (r1 - r0) * (i / max(len(pts) - 1, 1)) ** 0.8 for i in range(len(pts))]
    # The end hangs down the front face it has come to, close on the stone, and stops above the floor.
    if hang > 0:
        x, z = pts[-1].x, pts[-1].z; down = 0.0
        while down < hang and y - ds > low:
            y -= ds; down += ds; q = down / hang; r = r1 * (1 - 0.6 * q)
            f = front_at(x, y, r)
            x += ds * 0.5 * nz(kk, down * 1.3, 7)
            z = max(z - ds * 0.8, (f + r * (1 - R_['sunkOfRadius'])) if f is not None else z)
            if in_the_door(x, y, z, r * 1.3): break
            pts.append(Vector((x, y, z))); rad.append(r)
    for _ in range(R_['smooth']):
        pts = [pts[0]] + [(pts[i - 1] + pts[i] * 2 + pts[i + 1]) / 4 for i in range(1, len(pts) - 1)] + [pts[-1]]
    B.tube(sh, pts, [r * (1 + 0.18 * nz(kk, i * 0.21, 3)) for i, r in enumerate(rad)], segs=R_['around'], tile=R_['uvTileM'], lump=R_['lump'], moss=R_['moss'],
           skin=R_.get('skin'), hollow=([R_['darkAll']] * len(pts) if R_.get('darkAll') else None), flutes=({**R_['flutes'], 'phase': kk} if R_.get('flutes') else None))
    return pts

def roots():
    """The roof tree's roots: thick ones over the temple top and down both sides to the second tier, thin ones beside the door frame."""
    Rz = G['roots']; c = ROOF_TREE['centre']; Rt = ROOF_TREE['size'][0] / 2; foot = c[1] - ROOF_TREE['size'][1] / 2
    # The tops a side root ends on: the blocks whose top stands in endOnTopM over the floor (the second tier), where no higher block covers them.
    ends = [b for b in BLOCKS if Rz['side']['endOnTopM'][0] <= b['y1'] - FLOOR_Y <= Rz['side']['endOnTopM'][1]]
    if not ends: raise SystemExit('no block of the temple front has its top where roots.side.endOnTopM says the side roots end')
    S_ = Rz['side']; sh = B.shape(part_of('roots'), Rz['material'])
    # A thick root comes no lower than over the walker: his eyes, his body's width and overWalkerM above the floor (the walk's numbers, read from the config).
    S_ = {**S_, 'endAboveFloorM': CFG['walk']['eyeHeightM'] + CFG['walk']['bodyWidthM'] + S_['overWalkerM']}
    for b in ends:
        rng = rng_for(f"side roots:{round(b['x0'], 3)}"); sign = 1 if (b['x0'] + b['x1']) / 2 > c[0] else -1
        for i in range(rng.randint(*S_['perSide'])):
            for _ in range(200):
                tx, tz = rng.uniform(b['x0'], b['x1']), rng.uniform(b['z0'], b['z1'] + S_['pastEdgeM'])
                if top_at(tx, tz, 0) <= b['y1'] + 1e-6: break
            a = math.atan2(tz - c[2], tx - c[0]) + rng.uniform(-S_['startSpreadRad'], S_['startSpreadRad'])
            r0 = rng.uniform(*S_['radiusM']); h0 = rng.uniform(*S_['leaveTrunkM'])
            # A root that leaves the trunk behind the top blocks leaves it high enough to pass over them.
            start = Vector((c[0] + Rt * Rz['startOfRadius'] * math.cos(a), foot + h0, c[2] + Rt * Rz['startOfRadius'] * math.sin(a)))
            over = max([bb['y1'] for bb in BLOCKS if bb['y1'] > foot and min(start.x, tx) < bb['x1'] and max(start.x, tx) > bb['x0'] and min(start.z, tz) - 0.3 < bb['z1'] and max(start.z, tz) + 0.3 > bb['z0']] + [foot])
            start.y = max(start.y, over + r0 * 2)
            pts = root(sh, rng, start, (tx, 0, tz), r0, r0 * S_['tipOfRadius'], rng.uniform(*S_['fall']), rng.uniform(*S_['hangM']) if rng.random() < S_['hangShare'] else 0.0, {**Rz, **S_}, f'side:{sign}:{i}')
            # A thinner root leaves it part of the way along and goes its own way down.
            if rng.random() < S_['forkShare']:
                j = int(len(pts) * rng.uniform(0.3, 0.6)); at = pts[j]; turn = rng.uniform(*S_['forkTurnRad']) * rng.choice((-1, 1)); d = Vector((tx - at.x, 0, tz - at.z)); ln = d.length * rng.uniform(0.8, 1.3)
                d = Vector((d.x * math.cos(turn) - d.z * math.sin(turn), 0, d.x * math.sin(turn) + d.z * math.cos(turn))).normalized() * ln
                root(sh, rng, at, (at.x + d.x, 0, at.z + d.z), r0 * S_['forkOfRadius'], r0 * S_['forkOfRadius'] * S_['tipOfRadius'], rng.uniform(*S_['fall']) * 1.5, rng.uniform(*S_['hangM']), {**Rz, **S_}, f'fork:{sign}:{i}')
    # Thin roots beside the door frame: over the wall above the door and the lintel, then down the front beside the door.
    D_ = Rz['door']; door = DOOR; half = door['size'][0] / 2
    dsh = B.shape(part_of('doorRoots'), Rz['material'])
    for sign in (-1, 1):
        rng = rng_for(f'door roots:{sign}')
        for i in range(rng.randint(*D_['perSide'])):
            tx = door['centre'][0] + sign * (half + rng.uniform(*D_['besideDoorM'])); r0 = rng.uniform(*D_['radiusM'])
            f = front_at(tx, foot - D_['underFootM'], r0)
            if f is None: continue
            a = math.pi / 2 - sign * rng.uniform(*D_['startRad'])
            start = Vector((c[0] + Rt * Rz['startOfRadius'] * math.cos(a), foot + rng.uniform(*D_['leaveTrunkM']), c[2] + Rt * Rz['startOfRadius'] * math.sin(a)))
            root(dsh, rng, start, (tx, 0, f + r0), r0, r0 * D_['tipOfRadius'], rng.uniform(*D_['fall']), rng.uniform(*D_['hangM']), {**Rz, **D_}, f'door:{sign}:{i}')

def slug(name): return ''.join(ch.lower() if ch.isalnum() else '-' for ch in name).strip('-').replace('--', '-').replace('--', '-')

def roof_tree():
    """The roof tree: the layout's place and its thickness at the roof line; a foot of flanges, a low fork, limbs, and leaves of its own."""
    T = G['roofTree']; c = ROOF_TREE['centre']; Rt = ROOF_TREE['size'][0] / 2; foot = c[1] - ROOF_TREE['size'][1] / 2; top = c[1] + ROOF_TREE['size'][1] / 2
    part = f"{UNIT}.{slug(ROOF_TREE['name'])}"; bark = B.shape(part, T['barkMaterial']); leaf = B.shape(part, T['leafMaterial']); rng = rng_for('roof tree')
    yf = foot + T['forkOverRoofM']; N = T['flanges']; kk = rng.random() * 99
    # The flanges: the first comes straight to the front (+z), the others stand round the foot.
    angs = [math.pi / 2 + 2 * math.pi * k / N + rng.uniform(-T['flangeJitterRad'], T['flangeJitterRad']) * (k > 0) for k in range(N)]
    reach = [rng.uniform(*T['flangeReach01']) for _ in range(N)]
    def radius(a, y):
        s = clamp((y - foot) / T['flangeHeightM']); core = Rt * (1 - (1 - T['forkOfTrunk']) * clamp((y - foot) / (yf - foot)))
        w = max(ln * math.exp(-(math.atan2(math.sin(a - ak), math.cos(a - ak)) / T['flangeWidthRad']) ** 2) for ak, ln in zip(angs, reach))
        flute = T['fluteOfRadius'] * math.sin(a * T['flutes'] + 2 * nz(kk, y * 0.4, 0)) * (1 - 0.5 * s)
        return core * (1 + (T['footBroadOfTrunk'] - 1) * (1 - s) ** T['flangeFall'] * w + flute + T['lump'] * nz(kk + math.cos(a) * 1.7, y * 0.9, math.sin(a) * 1.7))
    segs, rows = T['around'], T['rings']; P, UV, C = [], [], []; tile = T['uvTileM']
    # From the roof line up to the fork, then the shoulder where the limbs leave: it closes over the fork.
    ys = [(foot + (yf - foot) * i / rows, 1.0) for i in range(rows + 1)] + [(yf + T['shoulderM'] * q, math.sqrt(max(1 - q * q, 0)) * 0.98 + 0.02) for q in (0.35, 0.65, 0.85, 1.0)]
    for y, scale in ys:
        row, uvr, cr = [], [], []
        for j in range(segs + 1):
            a = 2 * math.pi * j / segs; r = radius(a, min(y, yf)) * scale; p = (c[0] + math.cos(a) * r, y, c[2] + math.sin(a) * r)
            row.append(p); uvr.append((j / segs * max(1, round(2 * math.pi * Rt / tile)), (y - foot) / tile)); cr.append(B.mask(p, (math.cos(a), 0.2, math.sin(a)), T['moss']))
        P.append(row); UV.append(uvr); C.append(cr)
    bark.grid(P, UV, C, (c[0], (foot + yf) / 2, c[2]))
    # The crown: a dome over the fork. Its top is the top of the layout's tree; its width and its lower edge are CHOSEN (shapes.json).
    R = T['crownRadiusM']; yl, yt = yf + T['leavesOverForkM'], top; ax, az = c[0], c[2]; rf = Rt * T['forkOfTrunk']
    def under(rho): return yl + (yt - yl) * T['underDomeRise01'] * (1 - min(rho, 1.0)) ** 1.5 - T['rimDroopM'] * min(rho, 1.0) ** 2
    def over(rho): return yl + (yt - yl) * math.sqrt(max(0.0, 1 - min(rho, 1.0) ** 2.2))
    def lerp(a, b, t): return a + (b - a) * t
    ends, bones, mossy, mains = [], [], [], []
    def limb(start, azim, far, rise_to, rad0, depth=0):
        n = 14 if depth == 0 else 9; pts, radii = [], []; k = rng.random() * 50
        for i in range(n + 1):
            t = i / n; d = far * t ** 0.9; w = T['limbWanderM'] * t * (1 if depth == 0 else 0.6)
            pts.append(Vector((start.x + math.cos(azim) * d + w * nz(k, t * 2.3, 0), lerp(start.y, rise_to, t ** T['limbRise']) + w * 0.6 * nz(k, 0, t * 2.1), start.z + math.sin(azim) * d + w * nz(0, k, t * 2.3))))
            radii.append(lerp(rad0, T['limbEndRadiusM'], t ** 0.8))
        B.tube(bark, pts, radii, segs=10 if depth == 0 else 7, tile=tile, lump=T['lump'], moss=T['moss'])
        bones.extend(pts[2:]); mossy.append((pts, radii, far))
        if depth == 0: mains.append((pts, radii))
        for t, wgt in ((0.62, 0.8), (0.82, 1.0), (1.0, 0.9)) if depth == 0 else ((0.7, 0.75), (1.0, 0.85)): ends.append((pts[round(t * n)], wgt))
        if depth == 0:
            for q in range(rng.randint(*T['twigs'])):
                t = rng.uniform(0.32, 0.8); at = pts[round(t * n)]; turn = math.radians(rng.uniform(*T['twigTurnDeg'])) * rng.choice((-1, 1))
                rho = math.hypot(at.x - ax, at.z - az) / R; length = far * rng.uniform(*T['twigLength01']); rho_end = min(1.0, rho + length / R * 0.8)
                limb(at, azim + turn, length, lerp(under(rho_end), over(rho_end), rng.uniform(0.35, 0.75)), radii[round(t * n)] * 0.62, 1)
    count = T['limbs']
    for i in range(count):
        # The limbs leave the fork all round it, the first to one side of the front, so that the fork reads from before the temple.
        azim = 2 * math.pi * (i + 0.5 + rng.uniform(-0.2, 0.2)) / count; far = R * rng.uniform(*T['limbReach01']); rho = far / R
        start = Vector((ax + math.cos(azim) * rf * 0.35, yf - T['limbRootUnderForkM'], az + math.sin(azim) * rf * 0.35))
        limb(start, azim, far, lerp(under(rho), over(rho), rng.uniform(0.3, 0.6)), rf * rng.uniform(*T['limbRadiusOfFork']))
    # The low crown (the lead's note n2380, Dec 4, 2026, 5:00 AM MT, point 1: "the crown begins lower: leafy boughs on the fork's limbs from where the
    # limbs part, and hanging moss from them"): where the config names the height (`units.gate.build.crownFromM`), each limb of the fork carries a
    # leaf mass at steps along it from that height up to where its own masses begin. Draws of its own; the masses are made last, so the crown above is the same.
    CF = CFG['units'][UNIT]['build'].get('crownFromM'); LC = T.get('lowCrown'); low = []
    if CF is not None and LC:
        lr = rng_for('roof tree low crown')
        for pts, radii in mains:
            run = 0.0; due = 0.0; n = len(pts) - 1
            for i in range(1, n + 1):
                run += (pts[i] - pts[i - 1]).length
                if pts[i].y < CF or i / n > LC['toOfLimb'] or run < due: continue
                due = run + lr.uniform(*LC['everyM']); low.append((pts[i].copy(), radii[i], lr.uniform(*LC['massOfCrowns'])))
        if not low: raise SystemExit(f'crownFromM {CF}: no limb of the fork stands that high below the masses of the crown')
    for i in range(rng.randint(*T['topMasses'])):
        a = rng.uniform(0, 2 * math.pi); rho = rng.uniform(0.0, 0.5)
        ends.append((Vector((ax + math.cos(a) * rho * R, lerp(under(rho), over(rho), rng.uniform(0.6, 0.85)), az + math.sin(a) * rho * R)), 1.15))
    for k in range(T['shellRings']):
        rho = (k + 0.5) / T['shellRings']; n = max(3, round(2 * math.pi * rho * R / T['shellSpacingM'])); a0 = rng.uniform(0, 2 * math.pi)
        for i in range(n):
            a = a0 + 2 * math.pi * (i + rng.uniform(-0.3, 0.3)) / n; q = min(1.0, max(0.0, rho + rng.uniform(-0.4, 0.4) / T['shellRings']))
            ends.append((Vector((ax + math.cos(a) * q * R, lerp(under(q), over(q), rng.uniform(*T['shellHeight01'])), az + math.sin(a) * q * R)), rng.uniform(0.7, 1.0)))
    pieces = 0; sq = T['massSquash']; high = len(ends); ends.extend((cen, wgt) for cen, _, wgt in low)
    for ei, (cen, wgt) in enumerate(ends):
        is_low = ei >= high
        r = rng.uniform(*T['massRadiusM']) * wgt; rho = math.hypot(cen.x - ax, cen.z - az) / R; tall = r * sq
        # A mass of the low crown hangs on its limb, a little under it; the others keep clear of the crown's underside.
        cy = cen.y - tall * LC['hangOfHeight'] if is_low else max(min(max(cen.y + tall * 0.35, under(rho) + tall * 0.5), yt - tall), yl - T['rimDroopM'] * min(rho, 1.0) ** 2 + tall)
        far = math.hypot(cen.x - ax, cen.z - az); most = R - r
        if far > most > 0: cen = Vector((ax + (cen.x - ax) * most / far, cen.y, az + (cen.z - az) * most / far))
        cen = Vector((cen.x, cy, cen.z))
        near = min(bones, key=lambda b: (b - cen).length_squared)
        if (near - cen).length > 0.3:
            B.tube(bark, [near.lerp(cen, t) + Vector((0, -0.12 * math.sin(math.pi * t), 0)) for t in (0, 0.33, 0.66, 1)], [T['twigRadiusM'][1], T['twigRadiusM'][1], T['twigRadiusM'][0], T['twigRadiusM'][0]], segs=4, tile=tile)
        arms = []
        for q in range(rng.randint(*T['sprayTwigs'])):
            d = Vector((rng.gauss(0, 1), rng.gauss(0.15, 0.45), rng.gauss(0, 1))).normalized(); end = cen + Vector((d.x * r, d.y * r * sq, d.z * r)) * rng.uniform(0.7, 1.0)
            B.tube(bark, [cen, cen.lerp(end, 0.5) + Vector((0, 0.06 * r, 0)), end], [T['twigRadiusM'][0], T['twigRadiusM'][0] * 0.7, T['twigRadiusM'][0] * 0.35], segs=3, tile=tile)
            arms.append((d, end))
        # Fewer pieces toward the rim: dense over the fork (LOOK), the sky through its edge (S04).
        for q in range(round(rng.uniform(*T['leafPiecesPerM2']) * r * r * (LC['leavesOf'] if is_low else lerp(1.0, T['rimLeaves01'], min(rho, 1.0) ** 2)))):
            d, end = rng.choice(arms); t = rng.uniform(0.25, 1.05) ** 0.7
            at = cen.lerp(end, t) + Vector((rng.gauss(0, 1), rng.gauss(0, 0.5), rng.gauss(0, 1))) * (T['leafScatterOfRadius'] * r * (0.4 + 0.6 * t))
            tilt = math.radians(T['leafTiltDeg']); up = Vector((math.sin(tilt) * rng.gauss(0, 1), 1.0, math.sin(tilt) * rng.gauss(0, 1))).normalized()
            out = Vector((d.x + rng.gauss(0, 0.5), 0.0, d.z + rng.gauss(0, 0.5)))
            if out.length < 1e-3: out = Vector((1, 0, 0))
            out = (out - up * out.dot(up)).normalized(); length = rng.uniform(*T['leafPieceM']); width = length * rng.uniform(*T['leafPieceWidthOfLength'])
            # One small flat leaf piece: a lozenge that lies along `out`, flat to `up` (the heart tree's crown has the same).
            side = out.cross(up).normalized(); tip = out * length / 2
            V = [at - tip, at + side * width / 2, at + tip, at - side * width / 2]
            leaf.tris([(v.x, max(v.y, yl - T['rimDroopM']), v.z) for v in V], [(0, 1, 2), (0, 2, 3)], [(0.0, 0.5), (0.5, 0.0), (1.0, 0.5), (0.5, 1.0)], [(0, 0, 0)] * 4); pieces += 1
    # Hanging moss on the tree's own limbs (the lead's note of 5:28 PM MT: "What LOOK shows over the front hangs on
    # this trunk's limbs."): tresses of the sheet's cards under each limb and bough, from a way out from the fork,
    # each ending over the stone it hangs above and no lower than the moss of the other limbs.
    M = G['moss']; msh = B.shape(part_of('moss'), M['material']); cards = moss_cards(); tresses = 0
    for li, (pts, radii, ln) in enumerate(mossy):
        r = rng_for(f'roof tree moss:{li}'); n = len(pts) - 1; run = ln * T['mossFromOfLimb']
        while run < ln:
            i = min(n, int(run / ln * n)); base = pts[i]
            least = max(top_at(base.x, base.z, T['mossOverStoneM']), WATER_Y + M['endAboveWaterM'])
            # Seen from below: each tress comes out under the leaves' underside there; a limb too high in the crown for that carries none.
            rho = math.hypot(base.x - ax, base.z - az) / R
            if base.y - under(rho) + T['mossBelowCrownM'][0] <= T['mossLongestM'] and not in_a_room(base.x, least, base.z, T['mossOverStoneM']):
                for ti in range(r.randint(*M['tresses'])):
                    hang = min(base.y - under(rho) + r.uniform(*T['mossBelowCrownM']), T['mossLongestM'])
                    tresses += tress(msh, cards, r, base, radii[i], base.y - least, (hang, hang))
            run += r.uniform(*T['mossClumpEveryM'])
    # Moss from the boughs of the low crown: tresses from the limb at each of its masses, each ending over the stone it hangs above.
    low_tresses = 0
    for bi, (at, rad, _) in enumerate(low):
        r = rng_for(f'roof tree low moss:{bi}'); least = max(top_at(at.x, at.z, T['mossOverStoneM']), WATER_Y + M['endAboveWaterM'])
        if in_a_room(at.x, least, at.z, T['mossOverStoneM']): continue
        for ti in range(r.randint(*LC['tresses'])): low_tresses += tress(msh, cards, r, at, rad, at.y - least, LC['mossLengthM'])
    if low: print('ROOF TREE LOW CROWN', json.dumps({'fromM': CF, 'boughs': len(low), 'lowestBoughM': round(min(p.y for p, _, _ in low), 3), 'highestBoughM': round(max(p.y for p, _, _ in low), 3), 'tresses': low_tresses}))
    # Where the limbs are parted, MEASURED from the shapes: the lowest height from which every limb's skin stands clear of both its neighbours' and of the trunk's closing shoulder.
    def at_height(pts, radii, y):
        for i in range(1, len(pts)):
            if pts[i - 1].y <= y <= pts[i].y:
                t = (y - pts[i - 1].y) / max(1e-9, pts[i].y - pts[i - 1].y); return pts[i - 1].lerp(pts[i], t), radii[i - 1] + (radii[i] - radii[i - 1]) * t
        return None
    def parted(y):
        got = [at_height(pts, radii, y) for pts, radii in mains]
        if any(g is None for g in got): return y > max(pts[-1].y for pts, _ in mains)
        q = (y - yf) / T['shoulderM']; shoulder = (math.sqrt(max(1 - q * q, 0)) if q > 0 else 1.0) * rf
        order = sorted(got, key=lambda g: math.atan2(g[0].z - az, g[0].x - ax))
        return all(math.hypot(a[0].x - b[0].x, a[0].z - b[0].z) > a[1] + b[1] for a, b in zip(order, order[1:] + order[:1])) and (q >= 1 or all(math.hypot(g[0].x - ax, g[0].z - az) - g[1] > shoulder for g in got))
    hs = [yf - T['limbRootUnderForkM'] + 0.01 * k for k in range(400)]; clear = next((round(y, 2) for i, y in enumerate(hs) if all(parted(v) for v in hs[i:i + 30])), None)
    print('ROOF TREE FORK', json.dumps({'firstSplitM': round(yf, 3), 'overFootM': round(yf - foot, 3), 'shoulderClosedM': round(yf + T['shoulderM'], 3), 'limbsPartedFromM': clear, 'limbRootsM': round(yf - T['limbRootUnderForkM'], 3)}))
    print('ROOF TREE', json.dumps({'mossTresses': tresses, 'footM': foot, 'forkM': yf, 'topM': yt, 'leavesFromM': yl, 'crownRadiusM': R, 'flanges': N, 'limbs': count, 'sprays': len(ends), 'leafPieces': pieces}))

FOG_AXES = {}  # (x, z) of a trunk in the fog, as fog_trunks returns it -> the points of its middle line from the bed to its top

def fog_trunks():
    """More trunks in the fog than the two rows of the layout: beside and behind the temple, off every room and off the water the walker can reach."""
    F = G['fogTrunks']; sh = B.shape(part_of('fogTrunks'), F['material']); rng = rng_for('fog trunks'); b = AREA['bounds']; made = []
    tries = 0
    while len(made) < F['count'] and tries < 4000:
        tries += 1
        x = rng.choice((-1, 1)) * rng.uniform(*F['acrossM']); z = rng.uniform(b['min'][2] - F['behindM'], b['max'][2] + F['beforeM']); R = rng.uniform(*F['radiusM'])
        if in_a_room(x, FLOOR_Y, z, F['clearOfRoomsM']): continue
        if any(math.hypot(x - t['centre'][0], z - t['centre'][2]) < F['apartM'] for t in ALL_TREES): continue
        if any(math.hypot(x - m[0], z - m[1]) < F['apartM'] for m in made): continue
        made.append((x, z, R)); H = rng.uniform(*F['heightM']); la = rng.uniform(0, 2 * math.pi); lean = rng.uniform(*F['leanM']); kk = rng.random() * 99; n = F['rings']
        pts, rad = [], []
        for i in range(n + 1):
            q = (i / n) ** 1.6; y = BED_Y - 0.3 + (H - BED_Y + 0.3) * q
            pts.append(Vector((x + math.cos(la) * lean * q * q + 0.25 * nz(kk, y * 0.15, 0), y, z + math.sin(la) * lean * q * q + 0.25 * nz(0, y * 0.15, kk))))
            rad.append(R * (F['aboveFootOfWidth'] + (1 - F['aboveFootOfWidth']) * math.exp(-max(y - WATER_Y, 0) / F['footHeightM'])) * (1 + F['footFlare'] * math.exp(-max(y - BED_Y, 0) / 0.8)))
        B.tube(sh, pts, rad, segs=F['around'], tile=F['uvTileM'], lump=F['lump'], moss=0.2)
        FOG_AXES[(x, z)] = [Vector(q_) for q_ in pts]  # the middle line as it was swept, kept for high_limbs (take 158); no draw of the generator is added
    if len(made) < F['count']: raise SystemExit(f"only {len(made)} of {F['count']} trunks in the fog found a place")
    print('FOG TRUNKS', [(round(x, 1), round(z, 1), round(R, 2)) for x, z, R in made])
    return made

def fog_rows(made):
    """Rows of giant buttressed trunks at stepped distances behind and beside the temple and all round (the lead's note n2150 of Dec 3, 2026, 11:53 PM MT, point 3;
    kit/02-SUBJECT.md, line 43), their tops over every view, so that the fog itself makes each row paler and flatter. They stand where world/layout.json leaves room,
    measured here: inside the box its areas fill and up to the reach of look_builder's far trunks beyond it (which begin there), outside every outside area's own box and
    off every room by the reach of their own feet, apart from every tree of the layout and from each other. They move no point and no solid; nobody walks there."""
    Rw = G['fogRows']; sh = B.shape(part_of('fogTrunks'), Rw['material']); T = json.load(open(os.path.join(HERE, '..', 'scenes', Rw['shapeFile']), encoding='utf8'))['shape']
    # The rows' own numbers of the shape stand over those of the shared file (shapeOver): the file of far shapes keeps its bytes.
    T = {**T, **{k: v for k, v in Rw.get('shapeOver', {}).items() if k != 'note'}}
    look = os.path.join(B.ROOT, CFG['look']['file']) if isinstance(CFG.get('look'), dict) and CFG['look'].get('file') else None
    far = json.load(open(look, encoding='utf8')).get('farTrunks') if look and os.path.exists(look) else None; beyond = far['nearM'] if far else Rw['beyondBoxM']
    x0 = min(a['bounds']['min'][0] for a in LAY['areas']) - beyond; x1 = max(a['bounds']['max'][0] for a in LAY['areas']) + beyond
    z0 = min(a['bounds']['min'][2] for a in LAY['areas']) - beyond; z1 = max(a['bounds']['max'][2] for a in LAY['areas']) + beyond; front = AREA['bounds']['max'][2]
    view = CFG['views'][Rw['namedFrom']]; va = [a for a in LAY['areas'] if a.get('unit') == view['unit']][0]; eye = [c for c in va['cameras'] if c['picture'] == CFG['keys'][view['beside']]['now']][0]
    ex, ez = eye['p'][0], eye['p'][2]; fx, fz = eye['look_at'][0] - ex, eye['look_at'][2] - ez; fl = math.hypot(fx, fz); fx, fz = fx / fl, fz / fl
    stand = [(x, z, Rw['apartM']) for x, z, _ in made] + [(t['centre'][0], t['centre'][2], Rw['apartM']) for t in ALL_TREES]; rows = []
    for k, d in enumerate(Rw['rowsBehindTheFrontM']):
        zr = front - d
        if not z0 <= zr <= z1: raise SystemExit(f'a row {d} m behind the front lies outside the room the layout leaves')
        rng = rng_for(f'fog rows:{k}'); n = int((x1 - x0) / Rw['acrossEveryM']); placed = []
        for i in range(n + 1):
            r = rng_for(f'fog rows:{k}:{i}'); x = x0 + (i + (0.5 if k % 2 else 0.0)) * Rw['acrossEveryM'] + r.uniform(-1, 1) * Rw['strayAcrossM']; z = zr + r.uniform(-1, 1) * Rw['strayAlongM']
            R = r.uniform(*Rw['radiusM']); H = r.uniform(*Rw['heightM']); t = trunks.trunk(r, T, R, H, WATER_Y - BED_Y + Rw['underBedM']); reach = t['reach'] * Rw['clearOfReach']
            if not (x0 <= x <= x1 and z0 <= z <= z1): continue
            if any(a['bounds']['min'][0] - reach < x < a['bounds']['max'][0] + reach and a['bounds']['min'][2] - reach < z < a['bounds']['max'][2] + reach for a in OUTSIDE): continue
            if in_a_room(x, FLOOR_Y, z, reach) or any(b['min'][0] - reach < x < b['max'][0] + reach and b['min'][2] - reach < z < b['max'][2] + reach for b in ROOMS): continue
            if any(math.hypot(x - sx, z - sz) < ap for sx, sz, ap in stand): continue
            stand.append((x, z, Rw['apartM'])); placed.append((round(x, 1), round(z, 1), round(R, 2), round(H, 1)))
            P = [[(x + p[0], WATER_Y + p[1], z + p[2]) for p in row] for row in t['rows']]
            C = [[B.mask(P[i][j], t['normals'][i][j]) for j in range(len(P[i]))] for i in range(len(P))]
            sh.grid(P, t['uv'], C, (x, WATER_Y + H / 2, z))
        rows.append({'behindTheFrontM': d, 'z': zr, 'fromTheEyeM': round((zr - ez) * fz + (0 - ex) * fx, 1), 'trunks': len(placed), 'at': placed})
        print('FOG ROW', json.dumps(rows[-1]))
    print('FOG ROWS', sum(r_['trunks'] for r_ in rows), 'trunks in', len(rows), 'rows; room x', x0, x1, 'z', z0, z1, '; beyond the box', beyond, 'm', '(config/look.json)' if far else '(the shapes file)')
    return rows

def tress(msh, cards, r, base, rad, most, lengths, foot=None, wide=None):
    """One tress of hanging moss: a card of the sheet that hangs from a point of a limb, its top inside the limb, no longer than `most`.
    Take 161 (the high limbs alone ask for it): with `wide` the card is that many times as wide at its top, and with `foot` it narrows to that share
    of its width at its foot, slowly at first and faster lower down, so that a tress far away ends in a point and not in a blunt foot. Without them
    every number is as it was, and every other tress is written as before."""
    M = G['moss']; card = cards[r.randrange(len(cards))]; u0, v0, u1, v1 = card['uv']
    Hc = min(r.uniform(*lengths), most); Wc = Hc * card['px'][0] / card['px'][1] * r.uniform(*M['tressWide'])
    if wide is not None: Wc *= wide
    if Hc <= 0.2: return 0
    if r.random() < 0.5: u0, u1 = u1, u0
    ya = r.uniform(0, math.pi); side = Vector((math.cos(ya), 0, math.sin(ya))); across = Vector((-side.z, 0, side.x)); k2 = r.random() * 99
    o = base + Vector((r.uniform(-0.5, 0.5) * rad, 0, r.uniform(-0.5, 0.5) * rad))
    Pm, UVm, Cm = [], [], []
    for st in range(M['tressRows'] + 1):
        g = st / M['tressRows']; cen = o + Vector((0, -Hc * g, 0)) + across * (M['tressBowM'] * g * nz(k2, g * 2, 0)) + side * (M['tressBowM'] * g * nz(0, g * 2, k2))
        Wg = Wc if foot is None else Wc * (1 - (1 - foot) * g ** 1.6)
        Pm.append([tuple(cen - side * (Wg / 2)), tuple(cen + side * (Wg / 2))]); UVm.append([(u0, v1 + (v0 - v1) * g), (u1, v1 + (v0 - v1) * g)]); Cm.append([(1, 0, 0), (1, 0, 0)])
    msh.grid(Pm, UVm, Cm, tuple(o + across))
    return 1

def moss_cards():
    cards = B.SHEETS['cards'].get(G['moss']['material'], {}).get('cards')
    if not cards: raise SystemExit(f"no sheet of cards is given for {G['moss']['material']} (--sheets)")
    return cards

def limbs_and_moss(extra):
    """Thin bare limbs on the trunks that stand nearest the temple front, reaching in over the water, with hanging moss."""
    Lm, M = G['limbs'], G['moss']; lsh = B.shape(part_of('limbs'), Lm['material']); msh = B.shape(part_of('moss'), M['material'])
    cards = moss_cards()
    rows = [(t['centre'][0], t['centre'][2], t['size'][0] / 2) for t in FOG_ROWS]
    near = sorted(extra, key=lambda m: math.hypot(m[0] - ROOF_TREE['centre'][0], m[1] - ROOF_TREE['centre'][2]))[:Lm['extraTrunks']]
    for x, z, R in rows + near:
        rng = rng_for(f'limbs:{round(x, 2)}:{round(z, 2)}')
        for li in range(rng.randint(*Lm['perTrunk'])):
            y0 = FLOOR_Y + rng.uniform(*Lm['heightM']); a = math.atan2(AREA['bounds']['max'][2] - z + rng.uniform(*Lm['aimBeforeM']), ROOF_TREE['centre'][0] - x) + rng.uniform(-Lm['spreadRad'], Lm['spreadRad'])
            ln = rng.uniform(*Lm['lengthM']); rise = rng.uniform(*Lm['riseM']); droop = rng.uniform(*Lm['droopM']); kk = rng.random() * 99; n = Lm['steps']
            pts = [Vector((x + math.cos(a) * ln * q + 0.3 * nz(kk, q * 3, 0) * q, y0 + rise * math.sin(math.pi * min(q * 1.4, 1) / 2) - droop * q * q + 0.15 * nz(kk, q * 5, 4) * q, z + math.sin(a) * ln * q + 0.3 * nz(0, q * 3, kk) * q)) for q in [i / n for i in range(n + 1)]]
            rad = [Lm['radiusM'][0] + (Lm['radiusM'][1] - Lm['radiusM'][0]) * (i / n) ** 0.7 for i in range(n + 1)]
            if any(in_a_room(p.x, p.y, p.z, Lm['clearOfRoomsM']) for p in pts): continue
            B.tube(lsh, pts, rad, segs=Lm['around'], tile=Lm['uvTileM'], lump=0.15, moss=0.3)
            # A twig or two off the limb, bare.
            for ti in range(rng.randint(*Lm['twigs'])):
                j = rng.randint(n // 3, n - 2); ta = a + rng.uniform(0.5, 1.1) * rng.choice((-1, 1)); tl = rng.uniform(*Lm['twigLengthM'])
                B.tube(lsh, [pts[j] + Vector((math.cos(ta) * tl * q, (0.25 * q - 0.5 * q * q) * tl, math.sin(ta) * tl * q)) for q in (0, 0.25, 0.5, 0.75, 1)], [rad[j] * 0.6 * (1 - 0.7 * q) for q in (0, 0.25, 0.5, 0.75, 1)], segs=5, tile=Lm['uvTileM'])
            # Moss along the limb from mossFrom of its length: tresses of the sheet's cards, their tops inside the limb.
            run = ln * M['fromOfLength']
            while run < ln:
                i = min(n, int(run / ln * n)); base = pts[i]; r = rng_for(f'moss:{round(x, 2)}:{round(z, 2)}:{li}:{round(run, 3)}')
                for ti in range(r.randint(*M['tresses'])): tress(msh, cards, r, base, rad[i], base.y - WATER_Y - M['endAboveWaterM'], M['lengthM'])
                run += r.uniform(*M['clumpEveryM'])

def eye_of(name):
    """The layout's camera of the picture the named view is judged beside: where it stands, ahead, right, up, and the tangents of half its angles across and up."""
    view = CFG['views'][name]; va = [a for a in LAY['areas'] if a.get('unit') == view['unit']][0]; c = [c for c in va['cameras'] if c['picture'] == CFG['keys'][view['beside']]['now']][0]
    p = Vector(c['p']); f = (Vector(c['look_at']) - p).normalized(); r = f.cross(Vector((0, 1, 0))).normalized(); u = r.cross(f)
    th = math.tan(math.radians(c['vfov_deg']) / 2); return p, f, r, u, th * c['picture_size'][0] / c['picture_size'][1], th

def high_limbs(extra):
    """Take 158: limbs high on a trunk in the fog beside the temple, with hanging moss (Picture 05 hangs large soft grey moss from a bough high at its
    upper right, behind the gate; no limb of this unit stood above 7.7 m there: MEASURED by code on the laid files, Dec 8, 2026). They go into the two
    parts that hold the thin limbs and their moss, after everything else, so that every other shape keeps its place in its file. The trunk is chosen by
    code: of the trunks in the fog, the one nearest the eye of the named view whose middle line, at the height that view shows at the named share of its
    frame's height, stands inside the named stretch of the frame's width. A limb leaves that point of the middle line and goes across the frame (to the
    left with -1, to the right with 1), turned toward the eye by an angle, rising a little and then drooping, as the thin limbs do; moss hangs from it as
    from them, by the same tress, no lower than the moss of the other limbs may end. Every number stands in shapes.json (highLimbs); the camera is the
    layout's. It moves no point and no solid of world/layout.json; a limb that would reach into a room stops the bake."""
    Hl, M = G['highLimbs'], G['moss']; lsh = B.shape(part_of('limbs'), Hl['material']); msh = B.shape(part_of('moss'), M['material']); cards = moss_cards()
    eye, f, r, u, tw, th = eye_of(Hl['view']); flat = Vector((f.x, 0, f.z)).normalized()
    def frame(w):
        c = Vector(w) - eye; z = c.dot(f)
        return ((c.dot(r) / z / tw + 1) / 2, (1 - c.dot(u) / z / th) / 2, z) if z > 0.05 else (None, None, z)
    def axis(key, fine=24):
        a = FOG_AXES[key]; return [a[i] + (a[i + 1] - a[i]) * (k / fine) for i in range(len(a) - 1) for k in range(fine)] + [a[-1]]
    made = []; tresses = 0
    for k, L in enumerate(Hl['limbs']):
        found = []; seen = []
        for x, z, R in extra:
            line = [(w, frame(w)) for w in axis((x, z))]; line = [t for t in line if t[1][0] is not None]
            if not line: continue
            w, fr = min(line, key=lambda t: abs(t[1][1] - L['frameY'])); seen.append((round(x, 1), round(z, 1), round(fr[0], 3), round(fr[1], 3), round(fr[2], 1), round(w.y, 2)))
            if abs(fr[1] - L['frameY']) <= Hl['frameYWithin'] and Hl['hostFrameX'][0] <= fr[0] <= Hl['hostFrameX'][1]: found.append((fr[2], x, z, R, w, fr))
        if not found: raise SystemExit(f"high limb {k}: no trunk in the fog stands in the frame's stretch {Hl['hostFrameX']} at the frame's height {L['frameY']} of {Hl['view']}; x, z, frame X, frame Y, depth, height of each at its nearest: {seen}")
        found.sort(key=lambda t: t[0]); depth, x, z, R, root, fr = found[0]
        rng = rng_for(f'high limb:{k}'); ln = L['lengthM']; n = Hl['steps']; kk = rng.random() * 99
        d = r * (L['acrossFrame'] * math.cos(L['towardEyeRad'])) - flat * math.sin(L['towardEyeRad']); d = Vector((d.x, 0, d.z)).normalized()
        c_h, c_v = L.get('crookM', [0.3, 0.15]); t_h, t_v = L.get('crookTurns', [3, 5])  # take 159: how far and how often a limb leaves its line (the numbers of take 158 where none is given)
        pts = [Vector((root.x + d.x * ln * q + c_h * nz(kk, q * t_h, 0) * q, root.y + L['riseM'] * math.sin(math.pi * min(q * 1.4, 1) / 2) - L['droopM'] * q * q + c_v * nz(kk, q * t_v, 4) * q, root.z + d.z * ln * q + c_h * nz(0, q * t_h, kk) * q)) for q in [i / n for i in range(n + 1)]]
        dark = [Hl['hollow01']] * (n + 1) if Hl.get('hollow01') else None  # take 159: the limbs' own mask reads them as in a hollow, so that the look draws them darker than the fog behind them
        rad = [L['radiusM'][0] + (L['radiusM'][1] - L['radiusM'][0]) * (i / n) ** 0.7 for i in range(n + 1)]
        if any(in_a_room(q_.x, q_.y, q_.z, Hl['clearOfRoomsM']) for q_ in pts): raise SystemExit(f'high limb {k} would reach into a room: it is not built')
        B.tube(lsh, pts, rad, segs=Hl['around'], tile=Hl['uvTileM'], lump=0.15, moss=0.3, hollow=dark)
        for ti in range(rng.randint(*Hl['twigs'])):
            j = rng.randint(n // 3, n - 2); ta = math.atan2(d.z, d.x) + rng.uniform(0.5, 1.1) * rng.choice((-1, 1)); tl = rng.uniform(*Hl['twigLengthM'])
            B.tube(lsh, [pts[j] + Vector((math.cos(ta) * tl * q, (0.25 * q - 0.5 * q * q) * tl, math.sin(ta) * tl * q)) for q in (0, 0.25, 0.5, 0.75, 1)], [rad[j] * 0.6 * (1 - 0.7 * q) for q in (0, 0.25, 0.5, 0.75, 1)], segs=5, tile=Hl['uvTileM'])
        own = 0; run = ln * L['mossFromOfLength']
        if L.get('bunches'):
            # Take 159: the moss hangs in bunches with open air between them (take 158 hung it evenly along the limb, and it drew as a comb): each bunch
            # has its own place, width and length; its tresses are long in its middle and short at its edges, no two alike.
            rb = rng_for(f'high bunches:{k}'); at = []; tries = 0; want = rb.randint(*L['bunches']); lo, hi = L['mossLengthM']
            while len(at) < want and tries < 400:
                tries += 1; s = rb.uniform(L['mossFromOfLength'], 1.0) * ln
                if all(abs(s - o_) >= L['bunchApartM'] for o_ in at): at.append(s)
            for bi, s in enumerate(sorted(at)):
                rm = rng_for(f'high bunch:{k}:{bi}'); wide = rm.uniform(*L['bunchWideM']); long_ = lo + (hi - lo) * rm.uniform(*L['bunchLongOf'])
                for ti in range(rm.randint(*L['tresses'])):
                    off = max(-1.0, min(1.0, rm.gauss(0, 0.4))); g = max(0.0, min(1.0, (s + off * wide / 2) / ln)) * n; i = min(n - 1, int(g)); base = pts[i].lerp(pts[i + 1], g - i)
                    lg = lo + (long_ - lo) * (1 - abs(off) ** 0.7)
                    own += tress(msh, cards, rm, base, rad[i], base.y - WATER_Y - M['endAboveWaterM'], (lg * 0.6, lg), Hl.get('tressFootOfWidth'), Hl.get('tressWideTimes'))
            run = ln
        while run < ln:
            i = min(n, int(run / ln * n)); base = pts[i]; rm = rng_for(f'high moss:{k}:{round(run, 3)}')
            for ti in range(rm.randint(*L['tresses'])): own += tress(msh, cards, rm, base, rad[i], base.y - WATER_Y - M['endAboveWaterM'], L['mossLengthM'])
            run += rm.uniform(*L['clumpEveryM'])
        tresses += own; tip = frame(pts[-1])
        made.append({'trunk': [round(x, 1), round(z, 1), round(R, 2)], 'depthM': round(depth, 1), 'rootM': [round(v, 2) for v in root], 'rootInFrame': [round(fr[0], 3), round(fr[1], 3)],
                     'tipM': [round(v, 2) for v in pts[-1]], 'tipInFrame': [round(tip[0], 3), round(tip[1], 3)] if tip[0] is not None else None, 'lengthM': ln, 'tresses': own})
    print('HIGH LIMBS', json.dumps({'view': Hl['view'], 'tresses': tresses, 'limbs': made}))

def far_canopy():
    """A far canopy: leaf masses behind and beside the temple, beyond what the walker reaches, over or off every room."""
    Cn = G['farCanopy']; sh = B.shape(part_of('farCanopy'), Cn['material']); rng = rng_for('far canopy'); b = AREA['bounds']; V0, F0 = B.ico(Cn['icoSteps']); made = 0; tries = 0
    bsh = B.shape(part_of('farCanopy'), Cn['leaves']['boughMaterial']) if Cn.get('leaves') else None; pieces = 0
    # Open to the sun (look_builder's finding of Dec 3, 2026, 6:22 and 6:32 PM MT: the look casts this file's shade by
    # its triangles, and the low masses between the low sun behind the temple and the far end took about half of the
    # far end's glow, where LOOK's far end is its palest part). Rays go from the low air (from the water up to
    # clearAirM over the floor) of every outside area from this one out to the look sample's, toward the layout's sun;
    # a mass is laid only while the share of them that pass every mass stays at openToSun01 or more. Each mass counts
    # as a round as wide as its lumps can make it.
    sun = Vector(LAY['sun']['on_arrival']['direction_to_sun']).normalized(); nx, ny, nz_ = Cn['sunSamples']
    sample = [a for a in LAY['areas'] if CFG['units'].get(a.get('unit'), {}).get('lookSample')][0]
    lit = [a for a in OUTSIDE if a['bounds']['max'][2] <= sample['bounds']['max'][2]]
    rays = [(a['bounds']['min'][0] + (a['bounds']['max'][0] - a['bounds']['min'][0]) * (i + 0.5) / nx, WATER_Y + (FLOOR_Y + Cn['clearAirM'] - WATER_Y) * (j + 0.5) / ny,
             a['bounds']['min'][2] + (a['bounds']['max'][2] - a['bounds']['min'][2]) * (k + 0.5) / nz_) for a in lit for i in range(nx) for j in range(ny) for k in range(nz_)]
    def shades(x, y, z, R, sq):
        hit = set(); R = R * (1 + Cn['lump'] + Cn['ragged']); dx, dy, dz = sun.x / R, sun.y / (R * sq), sun.z / R; dd = dx * dx + dy * dy + dz * dz
        for n, p in enumerate(rays):
            ox, oy, oz = (p[0] - x) / R, (p[1] - y) / (R * sq), (p[2] - z) / R
            bq = ox * dx + oy * dy + oz * dz; disc = bq * bq - dd * (ox * ox + oy * oy + oz * oz - 1)
            if disc > 0 and -bq + math.sqrt(disc) > 0: hit.add(n)
        return hit
    shaded = set(); most = (1 - Cn['openToSun01']) * len(rays)
    while made < Cn['count'] and tries < 4000:
        tries += 1
        behind = rng.random() < Cn['behindShare']
        if behind: x = rng.uniform(-Cn['acrossM'][1], Cn['acrossM'][1]); z = b['min'][2] - rng.uniform(*Cn['behindM'])
        else: x = rng.choice((-1, 1)) * rng.uniform(*Cn['acrossM']); z = rng.uniform(b['min'][2] - Cn['behindM'][0], b['max'][2] + Cn['beforeM'])
        R = rng.uniform(*Cn['radiusM']); y = FLOOR_Y + rng.uniform(*Cn['heightM']); sq = Cn['squash']
        if in_a_room(x, y - R * sq, z, R + Cn['clearOfRoomsM']) or in_a_room(x, y, z, R + Cn['clearOfRoomsM']): continue
        if not behind and abs(x) - R < Cn['acrossM'][0] - 1: continue
        hit = shades(x, y, z, R, sq)
        if len(shaded | hit) > most: continue
        shaded |= hit
        made += 1; kk = rng.random() * 99; turn = rng.uniform(0, 2 * math.pi)
        if Cn.get('leaves'):
            # Take 6: no lumpy round. The mass is boughs and sprays of leaf pieces, the made pieces of the roof tree's crown, laid by the seed
            # inside the same round (so what it may shade is what was tested above): thick at its heart, the sky through its rim.
            Lf = Cn['leaves']; bound = R * (1 + Cn['lump'] + Cn['ragged']) * 0.98; mid = Vector((x, y, z)); heart = Vector((x, y - R * sq * Cn['flatUnder'] * 0.6, z))
            def inside(p_):
                o = p_ - mid; q = math.sqrt((o.x / bound) ** 2 + (o.y / (bound * sq)) ** 2 + (o.z / bound) ** 2)
                return p_ if q <= 1 else mid + o / q
            for si in range(max(3, round(Lf['spraysPerM2'] * R * R))):
                d = Vector((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, 1))).normalized() * math.sqrt(rng.uniform(0.05, 0.8)); rho = d.length
                lump = 1 + Cn['lump'] * fbm(d.x * 1.3 + kk, d.y * 1.3, d.z * 1.3)
                cen = inside(Vector((x + d.x * R * lump, y + d.y * R * sq * lump * (1.0 if d.y > 0 else Cn['flatUnder']), z + d.z * R * lump))); r = R * rng.uniform(*Lf['sprayOfRadius'])
                if si < Lf['boughs']:
                    B.tube(bsh, [heart.lerp(cen, t) + Vector((0, -0.25 * math.sin(math.pi * t), 0)) for t in (0, 0.33, 0.66, 1)], [Lf['boughRadiusM'][0], Lf['boughRadiusM'][0] * 0.8, Lf['boughRadiusM'][1] * 1.5, Lf['boughRadiusM'][1]], segs=5, tile=2.0)
                for q in range(round(rng.uniform(*Lf['leafPiecesPerM2']) * r * r * (1.0 + (Lf['rimLeaves01'] - 1.0) * rho ** 2))):
                    at = inside(cen + Vector((rng.gauss(0, 1), rng.gauss(0, 1) * sq, rng.gauss(0, 1))) * (Lf['scatterOfRadius'] * r))
                    tilt = math.radians(Lf['leafTiltDeg']); up = Vector((math.sin(tilt) * rng.gauss(0, 1), 1.0, math.sin(tilt) * rng.gauss(0, 1))).normalized()
                    out = Vector((rng.gauss(0, 1), 0.0, rng.gauss(0, 1)))
                    if out.length < 1e-3: out = Vector((1, 0, 0))
                    out = (out - up * out.dot(up)).normalized(); length = rng.uniform(*Lf['leafPieceM']); width = length * rng.uniform(*Lf['leafPieceWidthOfLength'])
                    side = out.cross(up).normalized(); tip = out * length / 2; P4 = [at - tip, at + side * width / 2, at + tip, at - side * width / 2]
                    sh.tris([(v.x, v.y, v.z) for v in P4], [(0, 1, 2), (0, 2, 3)], [(0.0, 0.5), (0.5, 0.0), (1.0, 0.5), (0.5, 1.0)], [(0, 0, 0)] * 4); pieces += 1
            continue
        V = []
        for v in V0:
            d = Vector(v); lump = 1 + Cn['lump'] * fbm(d.x * 1.3 + kk, d.y * 1.3, d.z * 1.3) + Cn['ragged'] * nz(d.x * 5 + kk, d.y * 5, d.z * 5)
            V.append((x + d.x * R * lump, y + d.y * R * sq * lump * (1.0 if d.y > 0 else Cn['flatUnder']), z + d.z * R * lump))
        sh.tris(V, F0, [(0.5 + math.atan2(v[2], v[0]) / (2 * math.pi), 0.5 + v[1] * 0.5) for v in V0], [(0, 0, 0)] * len(V))
    if made < Cn['count']: raise SystemExit(f"only {made} of {Cn['count']} masses of the far canopy found a place")
    print('FAR CANOPY', json.dumps({'leafPieces': pieces, 'masses': made, 'rays': len(rays), 'openToSun': round(1 - len(shaded) / len(rays), 4), 'tries': tries}))

def export(objects, out):
    """One file a part, in the frame of the layout, and the table beside them: as the boardwalk's bake writes its own."""
    os.makedirs(out, exist_ok=True); table = []
    for part in sorted({o['part'] for o in objects if o['part'].startswith(UNIT + '.')}):
        bpy.ops.object.select_all(action='DESELECT'); mine = [o for o in objects if o['part'] == part]
        for o in mine: o.select_set(True)
        bpy.context.view_layer.objects.active = mine[0]
        file = os.path.join(out, part.split('.', 1)[1] + '.glb')
        bpy.ops.export_scene.gltf(filepath=file, export_format='GLB', use_selection=True, export_yup=True, export_apply=True, export_tangents=True,
                                  export_normals=True, export_texcoords=True, export_materials='EXPORT', export_vertex_color='ACTIVE', export_all_vertex_colors=True,
                                  export_active_vertex_color_when_no_material=True, export_extras=False, export_animations=False, export_cameras=False, export_lights=False)
        table.append({'part': part, 'file': os.path.basename(file), 'materials': sorted({o.data.materials[0].name for o in mine if o.type == 'MESH'}),
                      'triangles': sum(len(p.vertices) - 2 for o in mine if o.type == 'MESH' for p in o.data.polygons), 'bytes': os.path.getsize(file)})
    # Only what a shape of this unit wears is laid beside its files.
    # And of that only the kinds the shapes file names (sheetsLaid): a sheet that lies beside another unit's files is not laid twice.
    keep = {p: {m: s for m, s in by.items() if m in G['sheetsLaid']} for p, by in B.PARTS.items() if p.startswith(UNIT + '.')}; all_parts = dict(B.PARTS); B.PARTS.clear(); B.PARTS.update(keep)
    made_maps = B.maps(out) if flag('maps') else {}
    B.PARTS.clear(); B.PARTS.update(all_parts)
    json.dump({'unit': UNIT, 'seed': SEED, 'blender': bpy.app.version_string, 'frame': 'the frame of world/layout.json, metres, +y up; every file stands at its place with no pose',
               'vertexColour': 'red: where moss gathers; green: where wet gathers; blue: how open the skin is (1 on every shape of this unit but the roots, whose grooves lie deep between their ribs)', 'parts': table, 'maps': made_maps},
              open(os.path.join(out, 'models.json'), 'w', encoding='utf8'), indent=1)
    return table

def stand_ins():
    """For the working look only: the plain solids of the outside areas that no script builds, as grey boxes, so that the dressing is seen on its stone."""
    V, F = [], []
    # Not the boardwalk's own things (its script builds them, and its curtain hangs before the camera), and not the vines a unit names as cut: they would hide the far end from here.
    built = {s['name'] for a in LAY['areas'] if a.get('unit') == B.UNIT for s in a['solids']} | {u['build']['things']['cut'] for u in CFG['units'].values() if isinstance(u, dict) and u.get('build', {}).get('things', {}).get('cut')}
    for a in OUTSIDE:
        for s in a['solids']:
            if s['kind'] in ('water', 'void') or s['name'] in built or s is ROOF_TREE: continue
            c, ax, az = B.frame_of(s); hx, hy, hz = [v / 2 for v in s['size']]; base = len(V)
            for dx in (-1, 1):
                for dy in (-1, 1):
                    for dz in (-1, 1): p = c + ax * (dx * hx) + Vector((0, dy * hy, 0)) + az * (dz * hz); V.append((p.x, -p.z, p.y))
            F += [[base + i for i in f] for f in ([0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3])]
    me = bpy.data.meshes.new('stand-ins'); me.from_pydata(V, [], F); me.update()
    m = bpy.data.materials.new('stand-in-grey'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*G['render']['standIn'], 1); me.materials.append(m)
    ob = bpy.data.objects.new('stand-ins', me); ob['part'] = ''; bpy.context.scene.collection.objects.link(ob)

def working_look(mats, png, view):
    """The boardwalk's working render with the far end's air laid in by depth, and, with --far, the far end of the frame alone. A working look at shapes only, never the world's own frame."""
    Rr = G['render']; sc = bpy.context.scene
    for name, cc in Rr['colours'].items(): B.SH['render']['colours'].setdefault(name, cc)
    stand_ins()
    if flag('far'):
        x0, x1, y0, y1 = Rr['farBox']; sc.render.use_border = True; sc.render.use_crop_to_border = True
        sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = x0, x1, y0, y1
    bpy.context.view_layer.use_pass_z = True; sc.use_nodes = True; nt = sc.node_tree
    for n_ in list(nt.nodes): nt.nodes.remove(n_)
    rl = nt.nodes.new('CompositorNodeRLayers'); mr = nt.nodes.new('CompositorNodeMapRange'); mix = nt.nodes.new('CompositorNodeMixRGB'); out = nt.nodes.new('CompositorNodeComposite')
    mr.inputs['From Min'].default_value = Rr['airFromM']; mr.inputs['From Max'].default_value = Rr['airToM']; mr.inputs['To Min'].default_value = 0.0; mr.inputs['To Max'].default_value = Rr['airMost']; mr.use_clamp = True
    mix.inputs[2].default_value = (*Rr['air'], 1)
    nt.links.new(rl.outputs['Depth'], mr.inputs['Value']); nt.links.new(mr.outputs['Value'], mix.inputs[0]); nt.links.new(rl.outputs['Image'], mix.inputs[1]); nt.links.new(mix.outputs['Image'], out.inputs['Image'])
    # A view of another unit (the roof tree beside the pictures that show it): the boardwalk's render finds its camera among those of every area.
    B.AREA = {**B.AREA, 'cameras': [cam for a in LAY['areas'] for cam in a.get('cameras', [])]}
    B.render(mats, png, view)

if flag('with-boardwalk'): B.build()
roots(); roof_tree(); extra = fog_trunks(); limbs_and_moss(extra); fog_rows(extra); far_canopy()
if G.get('highLimbs'): high_limbs(extra)  # take 158: last, so that the shapes before it keep their places in their files
objects, mats = B.to_blender()
if flag('out'):
    for row in export(objects, flag('out')): print('MADE', row['file'], row['triangles'], 'triangles', row['bytes'], 'bytes', row['materials'])
if flag('render'): working_look(mats, flag('render'), flag('view', f'{B.UNIT}.look'))
