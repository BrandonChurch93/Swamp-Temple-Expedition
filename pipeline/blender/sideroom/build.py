# Builds the side room (area 7a): its stone, laid by the hall's script, and the things of the cell that are no laid stone
# (the lead's note n2650, Dec 4, 2026, 8:52 PM MT, point 3). The stone's script is pipeline/blender/roots/build.py, which builds
# the unit whose folder its file lies in: this file runs it as a file of this folder, with shapes.json beside it, and hands it
# the cell's things between its stone and its writing, so that one table names every file.
#   blender -b --python pipeline/blender/sideroom/build.py -- --out <folder>
# Lives only on the bake branch: it imports bpy. What it writes goes onto the unit's branch with this branch and commit named.
# Every thing is built in the layout's frame (+y up) and stands at its place with no pose: inside its own box of world/layout.json,
# but for the skeleton and the journal, which are drawn as S11 has them from the centre of their boxes and may leave them
# (the lead's note n2700, Dec 4, 2026, 9:46 PM MT, point 3). No box of the layout moves.
import bpy, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
HALLS = os.path.join(HERE, '..', 'roots', 'build.py')
MARK = '# The smaller sets first'
SOURCE = open(HALLS, encoding='utf8').read()
if SOURCE.count(MARK) != 1: raise SystemExit('the hall\'s script has no one place where its sets begin: ' + MARK)
HEAD, TAIL = SOURCE.split(MARK)
G = {'__file__': os.path.abspath(__file__), '__name__': '__main__'}
exec(compile(HEAD, HALLS, 'exec'), G)   # the hall's shapes and writers, nothing built yet

OPEN = G['OPEN']
SIDES = ((0, -1), (0, 1), (2, -1), (2, 1))

def unit(v):
    n = math.sqrt(sum(c * c for c in v)); return tuple(c / n for c in v)
def cross(a, b): return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
def along(p, d, t): return tuple(p[i] + d[i] * t for i in range(3))
def frame(d, ref=None):
    """Two ways square to `d`, u and w, with u x w = d: a ring laid as cos u + sin w runs so that its faces look outward."""
    ref = ref or ((0.0, 1.0, 0.0) if abs(d[1]) < 0.9 else (1.0, 0.0, 0.0)); u = unit(cross(ref, d)); return u, cross(d, u)

def lathe(sh, at, d, profile, sides, smooth=False, closed=True, mask=OPEN):
    """A turned shape about the line from `at` along `d`: `profile` as (metres along, radius). Not `smooth`: each stretch has rings of its own,
    so that a rim stays sharp. `closed`: an end with a radius is shut flat."""
    d = unit(d); u, w = frame(d); pr = [tuple(p) for p in profile]
    if closed and pr[0][1] > 0: pr = [(pr[0][0], 0.0)] + pr
    if closed and pr[-1][1] > 0: pr = pr + [(pr[-1][0], 0.0)]
    def ring(t, r):
        base = len(sh.v); c = along(at, d, t)
        if r <= 0: sh.add([c], [], [(0.0, t)], [mask]); return [base] * sides
        V = [tuple(c[i] + r * (math.cos(2 * math.pi * k / sides) * u[i] + math.sin(2 * math.pi * k / sides) * w[i]) for i in range(3)) for k in range(sides)]
        sh.add(V, [], [(2 * math.pi * r * k / sides, t) for k in range(sides)], [mask] * sides); return [base + k for k in range(sides)]
    prev = None
    for i in range(len(pr) - 1):
        a = prev if (smooth and prev is not None) else ring(*pr[i]); b = ring(*pr[i + 1]); prev = b
        for k in range(sides):
            k1 = (k + 1) % sides; f = [a[k], a[k1], b[k1], b[k]]
            f = [v for n, v in enumerate(f) if v not in f[:n]]
            if len(f) >= 3: sh.f.append(f)

def tube(sh, pts, r, sides, ref=None, mask=OPEN):
    """A thin round strand through `pts`, open at its ends."""
    rings = []
    for i, p in enumerate(pts):
        d = unit(tuple(pts[min(i + 1, len(pts) - 1)][a] - pts[max(i - 1, 0)][a] for a in range(3))); u, w = frame(d, ref); base = len(sh.v)
        sh.add([tuple(p[a] + r * (math.cos(2 * math.pi * k / sides) * u[a] + math.sin(2 * math.pi * k / sides) * w[a]) for a in range(3)) for k in range(sides)], [],
               [(2 * math.pi * r * k / sides, float(i)) for k in range(sides)], [mask] * sides); rings.append(base)
    for i in range(len(rings) - 1):
        for k in range(sides): k1 = (k + 1) % sides; sh.f.append([rings[i] + k, rings[i] + k1, rings[i + 1] + k1, rings[i + 1] + k])

def disc(sh, c, n, ahead, r, sides, mask=OPEN):
    """A flat round sheet about `c`, seen from both sides: `n` the way its upper side looks."""
    n = unit(n); u, w = frame(n, ahead)
    for sgn in (1, -1):
        base = len(sh.v); V = [tuple(c[i] + sgn * n[i] * 0.0004 for i in range(3))] + [tuple(c[i] + sgn * n[i] * 0.0004 + r * (math.cos(2 * math.pi * k / sides) * u[i] + math.sin(2 * math.pi * k / sides) * w[i]) for i in range(3)) for k in range(sides)]
        sh.add(V, [[0, 1 + k, 1 + (k + 1) % sides] if sgn > 0 else [0, 1 + (k + 1) % sides, 1 + k] for k in range(sides)], [(v[0], v[2]) for v in V], [mask] * len(V))

def flat(sh, pts, inside, mask=OPEN):
    """One flat face with corners of its own, wound so that it looks away from `inside`."""
    n = cross(tuple(pts[1][i] - pts[0][i] for i in range(3)), tuple(pts[2][i] - pts[0][i] for i in range(3))); mid = tuple(sum(p[i] for p in pts) / len(pts) for i in range(3))
    if sum(n[i] * (mid[i] - inside[i]) for i in range(3)) < 0: pts = pts[::-1]
    base = len(sh.v); sh.add(list(pts), [[base_i for base_i in range(len(pts))]], [(p[0], p[2]) for p in pts], [mask] * len(pts))

def sheet(sh, rows, mask=OPEN):
    """A grid of points that share their corners, so that it is shaded round, wound so that it looks up."""
    base = len(sh.v); nr, nc = len(rows), len(rows[0]); V = [p for row in rows for p in row]
    a, b, c = rows[0][0], rows[0][1], rows[1][0]; n = cross(tuple(b[i] - a[i] for i in range(3)), tuple(c[i] - a[i] for i in range(3))); up = n[1] > 0
    F = [[i * nc + j, i * nc + j + 1, (i + 1) * nc + j + 1, (i + 1) * nc + j] if up else [i * nc + j, (i + 1) * nc + j, (i + 1) * nc + j + 1, i * nc + j + 1] for i in range(nr - 1) for j in range(nc - 1)]
    sh.add(V, F, [(p[0], p[2]) for p in V], [mask] * len(V))

def things():
    """The cell's things that are no laid stone, each from its own box of the layout."""
    SH, AREA, UNIT, TIER, ST = G['SH'], G['AREA'], G['UNIT'], G['TIER'], G['ST']; shape, slug, box_of, rng_for, block = G['shape'], G['slug'], G['box_of'], G['rng_for'], G['block']
    T = SH['things']; solids = {s['name']: s for s in AREA['solids']}; rough = 'folder' in TIER; facts = {}
    part = lambda s: f"{UNIT}.{slug(s['name'])}"

    K = T['slab']; s = solids[K['thing']]; lo, hi = box_of(s)
    block(shape(part(s), slug(K['material'])), lo, hi, rng_for(s['name']), seen=((1, 1),) + SIDES, unseen=((1, -1),), of={**ST['floor'], **K['of']}); facts['slab'] = 1

    K = T['lantern']; s = solids[K['thing']]; lo, hi = box_of(s); n = K['roughSides'] if rough else K['sides']
    long = 0 if s['size'][0] >= s['size'][2] else 2; L = s['size'][long]; R = s['size'][1]
    at = [s['centre'][0], s['centre'][1], s['centre'][2]]; at[long] = hi[long]; d = [0.0, 0.0, 0.0]; d[long] = -1.0   # the tank at the end toward the passage, as S11 has it toward the camera
    tin = shape(part(s), slug(K['tin'])); glass = shape(part(s), slug(K['glass'])); scale = lambda pr: [(t * L, r * R) for t, r in pr]
    lathe(tin, at, d, scale(K['profile']), n); lathe(glass, at, d, scale(K['glassProfile']), n, smooth=True, closed=False); lathe(tin, at, d, scale(K['capProfile']), n)
    t0, t1 = K['profile'][-1][0] * L, K['capProfile'][1][0] * L; u, w = frame(tuple(d)); out = K['wireOut01'] * R
    for k in range(K['wires']):
        a = 2 * math.pi * (k + 0.5) / K['wires']; e = tuple(math.cos(a) * u[i] + math.sin(a) * w[i] for i in range(3))
        tube(tin, [along(along(at, d, lerp_t), e, out * rr) for lerp_t, rr in ((t0, 0.86), ((t0 * 2 + t1) / 3, 1.0), ((t0 + t1 * 2) / 3, 1.0), (t1, 0.82))], K['wireR01'] * R, 4 if rough else 6)
    facts['lantern'] = {'lengthM': round(L, 3), 'sides': n}

    K = T['tins']; s = solids[K['thing']]; lo, hi = box_of(s); n = K['roughSides'] if rough else K['sides']; up = (0.0, 1.0, 0.0)
    foot = lambda at: (lo[0] + at[0] * s['size'][0], lo[1], lo[2] + at[1] * s['size'][2])
    for c in K['cans']:
        sh = shape(part(s), slug(c['material'])); p = foot(c['at']); r, h = c['r'], c['h']
        if c['lidOpenDeg']:   # an opened can: its wall, its rim, the wall inside down to its floor, and the lid bent up on the side away from the passage
            lathe(sh, p, up, [(0.0, r), (h, r), (h, r - 0.0015), (0.012, r - 0.0015), (0.012, 0.0)], n, closed=False)
            t = math.radians(c['lidOpenDeg']); hinge = (p[0] - r, p[1] + h, p[2]); mid = (hinge[0] + math.cos(t) * (r - 0.002), hinge[1] + math.sin(t) * (r - 0.002), hinge[2])
            disc(sh, mid, (-math.sin(t), math.cos(t), 0.0), (0.0, 0.0, 1.0), r - 0.002, n)
        else: lathe(sh, p, up, [(0.0, r), (0.004, r + 0.0015), (0.008, r), (h - 0.008, r), (h - 0.004, r + 0.0015), (h, r), (h, r - 0.003), (h - 0.003, r - 0.004), (h - 0.003, 0.0)], n, closed=False)
    c = K['mug']; sh = shape(part(s), slug(c['material'])); p = foot(c['at']); r, h, wl = c['r'], c['h'], c['wallM']
    lathe(sh, p, up, [(0.0, r - 0.003), (0.004, r), (h - 0.003, r), (h, r + 0.002), (h, r - wl), (0.008, r - wl), (0.008, 0.0)], n, closed=False)
    arc = [(p[0], p[1] + h * 0.5 + math.sin(f) * h * 0.3, p[2] + r - 0.003 + math.cos(f) * c['handleOutM']) for f in [math.radians(-100 + 200 * i / 8) for i in range(9)]]
    tube(sh, arc, c['handleR'], 4 if rough else 6, ref=(1.0, 0.0, 0.0))
    c = K.get('candle')
    if c:   # take 6: the candle stub, a spread foot of run wax and a sunk top
        p = foot(c['at']); r, h = c['r'], c['h']; lathe(shape(part(s), slug(c['material'])), p, up, [(0.0, r * 1.5), (0.003, r * 1.35), (0.007, r), (h - 0.004, r * 0.96), (h, r * 0.8), (h - 0.004, r * 0.35), (h - 0.004, 0.0)], c['sides'] if not rough else 5, closed=False)
    facts['tins'] = {'cans': len(K['cans']), 'mug': 1, 'candle': 1 if c else 0, 'sides': n}

    K = T['journal']; s = solids[K['thing']]; lo, hi = box_of(s); c = s['centre']; H = s['size'][1]; turn = math.radians(K['turnDeg'])
    sp = (math.sin(turn), 0.0, math.cos(turn)) if K['spineAlong'] == 'z' else (math.cos(turn), 0.0, -math.sin(turn)); ac = cross((0.0, 1.0, 0.0), sp)   # the spine's way and the way across both pages, flat on the slab
    A = K['acrossM'] / 2; S = K['tallM'] / 2; cov = K['coverM']; at = lambda a, y, z: (c[0] + ac[0] * a + sp[0] * z, lo[1] + y, c[2] + ac[2] * a + sp[2] * z)
    paper = shape(part(s), slug(K['paper'])); leather = shape(part(s), slug(K['cover'])); cuts = 2 if rough else K['cuts']
    for side in (-1, 1):
        top = [(side * A * a, cov + (H - cov) * h) for a, h in K['pageProfile']]; inside = at(side * A * 0.5, cov + 0.004, 0.0)
        sheet(paper, [[at(a, y, -S + 2 * S * k / cuts) for a, y in top] for k in range(cuts + 1)])
        for z in (-S, S):   # the paper's edge at head and foot, in four-cornered pieces
            for (a0, y0), (a1, y1) in zip(top, top[1:]): flat(paper, [at(a0, y0, z), at(a1, y1, z), at(a1, cov, z), at(a0, cov, z)], inside)
        flat(paper, [at(top[-1][0], top[-1][1], -S), at(top[-1][0], top[-1][1], S), at(top[-1][0], cov, S), at(top[-1][0], cov, -S)], inside)   # and its fore edge
    e = K['coverOutM']; inside = at(0.0, cov / 2, 0.0); B = [(-A - e, -S - e), (A + e, -S - e), (A + e, S + e), (-A - e, S + e)]
    flat(leather, [at(a, cov, z) for a, z in B], inside)
    for k in range(4): (a0, z0), (a1, z1) = B[k], B[(k + 1) % 4]; flat(leather, [at(a0, 0.0, z0), at(a1, 0.0, z1), at(a1, cov, z1), at(a0, cov, z0)], inside)
    facts['journal'] = {'acrossM': K['acrossM'], 'tallM': K['tallM'], 'spineAlong': K['spineAlong'], 'turnDeg': K['turnDeg']}

    K = T['bedroll']; s = solids[K['thing']]; lo, hi = box_of(s); cell = K['roughCellM'] if rough else K['cellM']; H = s['size'][1]; noise, Vector = G['noise'], G['Vector']
    nx, nz = max(2, round(s['size'][0] / cell)), max(2, round(s['size'][2] / cell)); step = lambda x: max(0.0, min(1.0, x)) ** 2 * (3 - 2 * max(0.0, min(1.0, x)))
    def high(x, z):
        u, v = (x - lo[0]) / s['size'][0], (z - lo[2]) / s['size'][2]; rim = step(min(u, 1 - u) * s['size'][0] / K['rimM']) * step(min(v, 1 - v) * s['size'][2] / K['rimM'])
        wob = noise.noise(Vector((x * 2.1, 3.3, z * 2.1))) * K['foldWobble01']
        h = K['base01'] + sum(f['rise01'] * step((((u if f['along'] == 'x' else v) - f['at01'] + wob) * f['side']) / K['foldSoft01'] + 0.5) for f in K['folds'])
        h += K['wrinkle01'] * abs(noise.noise(Vector((x / K['wrinkleM'], 7.1, z / (K['wrinkleM'] * K['wrinkleLong'])))))
        return lo[1] + K['edgeM'] + (H - K['edgeM']) * min(1.0, h) * rim
    sheet(shape(part(s), slug(K['material'])), [[(lo[0] + s['size'][0] * i / nx, high(lo[0] + s['size'][0] * i / nx, lo[2] + s['size'][2] * j / nz), lo[2] + s['size'][2] * j / nz) for j in range(nz + 1)] for i in range(nx + 1)])
    facts['bedroll'] = {'cells': [nx, nz]}

    K = T['skeleton']; s = solids[K['thing']]; lo, hi = box_of(s); n = K['roughSides'] if rough else K['sides']
    wlo, whi = box_of(solids[K['against']]); ax = K['axis']; sgn = -1.0 if solids[K['against']]['centre'][ax] > s['centre'][ax] else 1.0; face = wlo[ax] if sgn < 0 else whi[ax]; seat = AREA['floor_y'] + K['seatUpM']
    def local(v, origin=True):   # (across, up, out from the wall) in the layout's frame
        p = [s['centre'][0], seat, s['centre'][2]] if origin else [0.0, 0.0, 0.0]
        if origin: p[ax] = face
        p[ax] += sgn * v[2]; p[2 - ax] += v[0]; p[1] += v[1]; return tuple(p)
    J = {k: local(v) for k, v in K['joints'].items()}
    bone = shape(part(s), slug(K['bone'])); cloth = shape(part(s), slug(K['cloth'])); dist = lambda a, b: math.sqrt(sum((b[i] - a[i]) ** 2 for i in range(3))); way = lambda a, b: unit(tuple(b[i] - a[i] for i in range(3)))
    def knob(c, r): lathe(bone, (c[0], c[1] - r, c[2]), (0.0, 1.0, 0.0), [(r * (1 - math.cos(math.pi * k / 4)), r * math.sin(math.pi * k / 4)) for k in range(5)], n, smooth=True)   # a joint's round end
    def limb(a, b, r): tube(bone, [a, b], r, n); knob(a, r * K['knobTimes']); knob(b, r * K['knobTimes'])
    def pair(a, b):   # the two bones of a forearm or a shin, side by side
        d = way(a, b); u, w = frame(d); off = tuple(u[i] * K['twoBoneApartM'] for i in range(3))
        limb(tuple(a[i] - off[i] for i in range(3)), tuple(b[i] - off[i] for i in range(3)), K['boneM']); tube(bone, [tuple(a[i] + off[i] for i in range(3)), tuple(b[i] + off[i] for i in range(3))], K['thinBoneM'], n)
    L = dist(J['pelvis'], J['chest']); lathe(cloth, J['pelvis'], way(J['pelvis'], J['chest']), [(t * L, r) for t, r in K['torso']], n, smooth=True)
    tube(bone, [J['chest'], J['skull']], K['neckM'], n); lathe(bone, J['skull'], local(K['skullLean'], origin=False), K['skullProfile'], n if rough else n * 2, smooth=True)
    F = K.get('face')
    if F:   # take 2 of the skeleton: the bones of the face over the turned skull, and the ribs in the open jacket
        dot = lambda a, b: sum(a[i] * b[i] for i in range(3)); out = local((0.0, 0.0, 1.0), origin=False)
        def frame_of(axis): fw = unit(tuple(out[i] - dot(out, axis) * axis[i] for i in range(3))); return fw, cross(axis, fw)
        def arc(o, axis, up, r, half_deg, rad, droop=0.0, m=7):
            fw, sd = frame_of(axis); pts = []
            for k in range(m):
                a = math.radians(half_deg) * (2 * k / (m - 1) - 1); h = up - droop * math.cos(a)
                pts.append(tuple(o[i] + axis[i] * h + (fw[i] * math.cos(a) + sd[i] * math.sin(a)) * r for i in range(3)))
            tube(bone, pts, rad, 4 if rough else 5)
        sa = unit(local(K['skullLean'], origin=False))
        for up, r, half, rad in F['arcs']: arc(J['skull'], sa, up, r, half, rad)
        fw, sd = frame_of(sa); (u0, r0), (u1, r1) = F['nose']; tube(bone, [tuple(J['skull'][i] + sa[i] * u + fw[i] * r for i in range(3)) for u, r in ((u0, r0), (u1, r1))], F['noseM'], 4)
        ta = way(J['pelvis'], J['chest']); R = K['torso']
        def girth(t):
            for (t0, a), (t1, b) in zip(R, R[1:]):
                if t0 <= t <= t1: return a + (b - a) * (t - t0) / max(t1 - t0, 1e-9)
            return R[-1][1]
        rb = F['ribs']
        for k in range(rb['count']):
            t = rb['from01'] + (rb['to01'] - rb['from01']) * k / (rb['count'] - 1); arc(J['pelvis'], ta, t * L, girth(t) + rb['proudM'], rb['halfDeg'], rb['M'], droop=rb['droopM'])
        fw, sd = frame_of(ta); tube(bone, [tuple(J['pelvis'][i] + ta[i] * (t * L - rb['droopM']) + fw[i] * (girth(t) + rb['proudM'] + rb['M']) for i in range(3)) for t in (rb['from01'] + 0.12, (rb['from01'] + rb['to01']) / 2 + 0.06, rb['to01'])], rb['breastM'], 4)
        facts['skeletonFace'] = {'arcs': len(F['arcs']), 'ribs': rb['count']}
    part_way = lambda a, b, f: tuple(a[i] + (b[i] - a[i]) * f for i in range(3))   # take 5: the cloth runs on past the elbow and the knee
    for side in 'LR':
        sh, el, ha, hip, kn, an, toe = (J[k + side] for k in ('shoulder', 'elbow', 'hand', 'hip', 'knee', 'ankle', 'toe'))
        tube(cloth, [J['chest'], sh, el] + ([part_way(el, ha, K['sleeveLong01'])] if K.get('sleeveLong01') else []), K['sleeveM'], n); pair(el, ha)
        d = way(el, ha); u, w = frame(d)
        for k in range(K['fingers']):
            f = (k - (K['fingers'] - 1) / 2) * 0.3; tip = tuple(ha[i] + (d[i] * math.cos(f) + u[i] * math.sin(f)) * K['fingerLongM'] for i in range(3)); tube(bone, [ha, (tip[0], max(tip[1], AREA['floor_y'] + K['fingerM']), tip[2])], K['fingerM'], 4)
        tube(cloth, [J['pelvis'], hip, kn] + ([part_way(kn, an, K['trouserLong01'])] if K.get('trouserLong01') else []), K['trouserM'], n); pair(kn, an); limb(an, toe, K['boneM'])
    facts['skeleton'] = {'joints': len(J), 'sides': n}
    return facts

laid_stone = G['build']
def build():
    facts = laid_stone(); facts['things'] = things(); return facts
G['build'] = build
exec(compile('\n' * HEAD.count('\n') + MARK + TAIL, HALLS, 'exec'), G)   # the hall's sets: the smaller ones, then the full one, each with its table
