# Builds the side room (area 7a): its stone, laid by the hall's script, and the things of the cell that are no laid stone
# (the lead's note n2650, Dec 4, 2026, 8:52 PM MT, point 3). The stone's script is pipeline/blender/roots/build.py, which builds
# the unit whose folder its file lies in: this file runs it as a file of this folder, with shapes.json beside it, and hands it
# the cell's things between its stone and its writing, so that one table names every file.
#   blender -b --python pipeline/blender/sideroom/build.py -- --out <folder>
# Lives only on the bake branch: it imports bpy. What it writes goes onto the unit's branch with this branch and commit named.
# Every thing is built in the layout's frame (+y up) and stands at its place with no pose: inside its own box of world/layout.json,
# but for the skeleton and the journal, which are drawn as S11 has them from the centre of their boxes and may leave them
# (the lead's note n2700, Dec 4, 2026, 9:46 PM MT, point 3). No box of the layout moves.
import bpy, math, os, random

HERE = os.path.dirname(os.path.abspath(__file__))
HALLS = os.path.join(HERE, '..', 'roots', 'build.py')
MARK = '# The smaller sets first'
SOURCE = open(HALLS, encoding='utf8').read()
if SOURCE.count(MARK) != 1: raise SystemExit('the hall\'s script has no one place where its sets begin: ' + MARK)
HEAD, TAIL = SOURCE.split(MARK)
G = {'__file__': os.path.abspath(__file__), '__name__': '__main__'}
exec(compile(HEAD, HALLS, 'exec'), G)   # the hall's shapes and writers, nothing built yet

OPEN = G['OPEN']
HOLLOW = (0.0, 0.0, 0.0)   # the look's masks of a corner deep in a hollow: no moss, no wet, the skin shut (blue 0), so that it keeps only a share of its light (config/look.json, surfaces.hollowDarken01)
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

def tube(sh, pts, r, sides, ref=None, mask=OPEN, blade=None):
    """A thin round strand through `pts`, open at its ends. `blade` (take 41): two numbers that make the round a flat oval: the radius times the first across `ref` and the strand, times the second toward `ref`."""
    ku, kw = blade or (1.0, 1.0)
    rings = []
    for i, p in enumerate(pts):
        d = unit(tuple(pts[min(i + 1, len(pts) - 1)][a] - pts[max(i - 1, 0)][a] for a in range(3))); u, w = frame(d, ref); base = len(sh.v)
        sh.add([tuple(p[a] + r * (ku * math.cos(2 * math.pi * k / sides) * u[a] + kw * math.sin(2 * math.pi * k / sides) * w[a]) for a in range(3)) for k in range(sides)], [],
               [(2 * math.pi * r * k / sides, float(i)) for k in range(sides)], [mask] * sides); rings.append(base)
    for i in range(len(rings) - 1):
        for k in range(sides): k1 = (k + 1) % sides; sh.f.append([rings[i] + k, rings[i] + k1, rings[i + 1] + k1, rings[i + 1] + k])

def disc(sh, c, n, ahead, r, sides, mask=OPEN):
    """A flat round sheet about `c`, seen from both sides: `n` the way its upper side looks."""
    n = unit(n); u, w = frame(n, ahead)
    for sgn in (1, -1):
        base = len(sh.v); V = [tuple(c[i] + sgn * n[i] * 0.0004 for i in range(3))] + [tuple(c[i] + sgn * n[i] * 0.0004 + r * (math.cos(2 * math.pi * k / sides) * u[i] + math.sin(2 * math.pi * k / sides) * w[i]) for i in range(3)) for k in range(sides)]
        sh.add(V, [[0, 1 + k, 1 + (k + 1) % sides] if sgn > 0 else [0, 1 + (k + 1) % sides, 1 + k] for k in range(sides)], [(v[0], v[2]) for v in V], [mask] * len(V))

def toned(sh, K):
    """A shape whose every point carries one maker's tone (`_TONE`), where the thing names one (`tone`, take 31): the surface's own colour times that number."""
    if K.get('tone') is not None: sh.tone_at = lambda p, t=K['tone']: t
    return sh

def stained(sh, ST):
    """A shape of one tone with darker stains (`_TONE`, take 31): `base` all over, down to `base` times `dark` inside a stain; the stains are `scaleM` wide, begin where the noise passes `from01` and are full `edge01` further."""
    if not ST: return sh
    noise, Vector = G['noise'], G['Vector']; off = ST.get('seed', 0) * 7.3
    def at(p):
        k = min(1.0, max(0.0, (0.5 + 0.5 * noise.noise(Vector((p[0] / ST['scaleM'] + off, p[1] / ST['scaleM'], p[2] / ST['scaleM']))) - ST['from01']) / ST['edge01']))
        return ST['base'] * (1.0 - (1.0 - ST['dark']) * k)
    sh.tone_at = at; return sh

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

def drape(sh, v0, v1, faces, n_, pin, on, DP, low):
    """`folds.drape` (take 42, S11; the lead's note n3047, line 1: `S11's cloth hangs empty over the bones, with folds`): the points of `sh` from `v0` up to `v1` (first of all rings of `n_`; `faces` are those of its faces that are cloth)
    are let fall as cloth in the modelling program's own cloth solver: held at the points `pin` and at every point that no face holds, under their weight, onto the faces of `on` (the limb's bones, the seat, the wall) and onto
    themselves, for `frames` frames. What comes to rest is the shape; the bottom of a fold is made darker by the look's blue mask (`dark01` at a hollow `darkM` deep). No point ends under `low`.
    Returns how far the farthest point went, in metres."""
    sc = bpy.context.scene; g0 = tuple(sc.gravity); fr0 = sc.frame_current; sc.gravity = (0.0, -9.81, 0.0); made = []
    def thing(name, V, F):
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], F); me.update(); ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); made.append(ob); return ob
    start = sh.v[v0:v1]; ob = thing('drape', start, [[j - v0 for j in f] for f in faces]); rows = len(start) // n_; used = {j - v0 for f in faces for j in f}; pin = sorted(set(pin) | (set(range(len(start))) - used))
    def hollow(P, N):   # how far each point lies under the middle of its four neighbours two steps off, along its own outward way
        out = []
        for j, p in enumerate(P):
            if j >= rows * n_: out.append(0.0); continue
            i, k = divmod(j, n_); nb = [P[i2 * n_ + k2 % n_] for i2, k2 in ((i - 2, k), (i + 2, k), (i, k - 2), (i, k + 2)) if 0 <= i2 < rows]
            out.append(sum((sum(q[a] for q in nb) / len(nb) - p[a]) * N[j][a] for a in range(3)))
        return out
    h0 = hollow(start, [tuple(v.normal) for v in ob.data.vertices]); sgn = -1.0 if sum(h0) > 0 else 1.0   # a round tube is nowhere hollow: that tells which way its points look
    ob.vertex_groups.new(name='pin').add([int(j) for j in pin], 1.0, 'REPLACE')
    md = ob.modifiers.new('cloth', 'CLOTH'); st = md.settings; st.quality = DP['steps']; st.mass = DP['massKg']; st.tension_stiffness = DP['tension']; st.compression_stiffness = DP['tension']
    st.shear_stiffness = DP['shear']; st.bending_stiffness = DP['bending']; st.vertex_group_mass = 'pin'; st.shrink_min = -DP.get('slack01', 0.0); st.air_damping = DP.get('air', 1.0)
    cs = md.collision_settings; cs.use_collision = True; cs.distance_min = DP['clearM']; cs.collision_quality = DP.get('collideSteps', 4); cs.use_self_collision = True; cs.self_distance_min = DP['selfM']
    co = thing('drape-on', on.v, on.f); co.modifiers.new('collision', 'COLLISION'); co.collision.thickness_outer = DP['clearM']; co.collision.cloth_friction = DP['friction']
    md.point_cache.frame_start = 1; md.point_cache.frame_end = DP['frames']
    for f in range(1, DP['frames'] + 1): sc.frame_set(f)
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); P = [tuple(v.co) for v in ev.data.vertices]; N = [tuple(v.normal) for v in ev.data.vertices]
    if len(P) != len(start) or any(c != c for p in P for c in p): raise SystemExit('the draped cloth came back broken')
    far = max(math.sqrt(sum((p[a] - q[a]) ** 2 for a in range(3))) for p, q in zip(P, start))
    if far > DP['farM']: raise SystemExit('the draped cloth flew %.3f m, farther than folds.drape.farM' % far)
    held = set(pin)
    for _ in range(DP.get('even', 0)):   # `even`, `even01` (the near builder's take 3 of the skeleton; the lead's word of 6:15 PM MT, Dec 8, 2026: `the cloth's folds as form with less mottling`): so many times each free point is drawn that share of the way to the middle of its four neighbours on the grid: the solver's fine crumple goes, its folds stay
        P2 = list(P)
        for j in range(rows * n_):
            if j in held: continue
            i, k = divmod(j, n_); nb = [P[i2 * n_ + k2 % n_] for i2, k2 in ((i - 1, k), (i + 1, k), (i, k - 1), (i, k + 1)) if 0 <= i2 < rows]
            P2[j] = tuple(P[j][a] + DP['even01'] * (sum(q[a] for q in nb) / len(nb) - P[j][a]) for a in range(3))
        P = P2
    h = hollow(P, N)
    for j, p in enumerate(P):
        sh.v[v0 + j] = (p[0], max(p[1], low), p[2])
        if j < rows * n_ and j in used: sh.col[v0 + j] = (0.0, 0.0, 1.0 - DP['dark01'] * max(0.0, min(1.0, sgn * h[j] / DP['darkM'])))
    for o in made: me = o.data; bpy.data.objects.remove(o, do_unlink=True); bpy.data.meshes.remove(me)
    sc.gravity = g0; sc.frame_set(fr0); return far

def things():
    """The cell's things that are no laid stone, each from its own box of the layout."""
    SH, AREA, UNIT, TIER, ST = G['SH'], G['AREA'], G['UNIT'], G['TIER'], G['ST']; shape, slug, box_of, rng_for, block = G['shape'], G['slug'], G['box_of'], G['rng_for'], G['block']
    T = SH['things']; solids = {s['name']: s for s in AREA['solids']}; rough = 'folder' in TIER; facts = {}
    part = lambda s: f"{UNIT}.{slug(s['name'])}"

    K = T['slab']; s = solids[K['thing']]; lo, hi = box_of(s)
    CK = K.get('cracks')   # `cracks` (take 49, S11; the deputy's note n3072: `without the raised slab's worn edge and cracks`; optional): the slab lies broken across its length at the shares `at01`, each piece a stone of its own with its own worn edges and chips, `gapM` apart; all inside the slab's own box. Without the key it is one stone
    cuts_ = [0.0] + list(CK['at01']) + [1.0] if CK else [0.0, 1.0]; L_ = hi[0] - lo[0]
    for k_ in range(len(cuts_) - 1):
        plo = (lo[0] + L_ * cuts_[k_] + (CK['gapM'] / 2 if k_ else 0.0), lo[1], lo[2]); phi = (lo[0] + L_ * cuts_[k_ + 1] - (CK['gapM'] / 2 if k_ < len(cuts_) - 2 else 0.0), hi[1], hi[2])
        block(shape(part(s), slug(K['material'])), plo, phi, rng_for(s['name'] + (' piece %d' % k_ if k_ else '')), seen=((1, 1),) + SIDES, unseen=((1, -1),), of={**ST['floor'], **K['of']})
    facts['slab'] = len(cuts_) - 1

    K = T['lantern']; s = solids[K['thing']]; lo, hi = box_of(s); n = K['roughSides'] if rough else K['sides']
    long = 0 if s['size'][0] >= s['size'][2] else 2; L = s['size'][long]; R = s['size'][1]; LI = K.get('lie')
    at = [s['centre'][0], s['centre'][1], s['centre'][2]]; at[long] = hi[long]; d = [0.0, 0.0, 0.0]; d[long] = -1.0   # the tank at the end toward the passage, as S11 has it toward the camera
    if LI:   # `lie` (take 48, S11; optional): the lantern lies along the box's way `along` ('x' or 'z') in the place of its longest, `lengthM` long and `girth01` times the box's height thick, from `fromM` inside the box's higher end of that way, on the box's own floor; `tankFirst` false turns it end for end. The box stays the layout's; what is drawn out of it stays under `units.sideroom.build.proudM`
        long = {'x': 0, 'z': 2}[LI['along']]; L = LI['lengthM']; R = s['size'][1] * LI['girth01']; most = max(r for key in ('profile', 'glassProfile', 'capProfile') for _, r in K[key]) * R
        at = [s['centre'][0], lo[1] + most, s['centre'][2]]; d = [0.0, 0.0, 0.0]
        if LI.get('tankFirst', True): at[long] = hi[long] - LI['fromM']; d[long] = -1.0
        else: at[long] = hi[long] - LI['fromM'] - L; d[long] = 1.0
    tin = shape(part(s), slug(K['tin'])); (stained(tin, K['stain']) if K.get('stain') else toned(tin, K)); glass = shape(part(s), slug(K['glass'])); toned(glass, {'tone': K.get('glassTone')});   # `stain`, `glassTone` (take 49, S11; optional): the tin of one tone with darker stains (as `stained`), in the place of the one `tone`; the glass darker by a maker's tone of its own, as a smoked glass
    scale = lambda pr: [(t * L, r * R) for t, r in pr]
    lathe(tin, at, d, scale(K['profile']), n); lathe(glass, at, d, scale(K['glassProfile']), n, smooth=True, closed=False); lathe(tin, at, d, scale(K['capProfile']), n)
    t0, t1 = K['profile'][-1][0] * L, K['capProfile'][1][0] * L; u, w = frame(tuple(d)); out = K['wireOut01'] * R
    for k in range(K['wires']):
        a = 2 * math.pi * (k + 0.5) / K['wires']; e = tuple(math.cos(a) * u[i] + math.sin(a) * w[i] for i in range(3))
        tube(tin, [along(along(at, d, lerp_t), e, out * rr) for lerp_t, rr in ((t0, 0.86), ((t0 * 2 + t1) / 3, 1.0), ((t0 + t1 * 2) / 3, 1.0), (t1, 0.82))], K['wireR01'] * R, 4 if rough else 6)
    if 'frame' in K:   # take 25 (S11): a storm lantern's two side tubes from the tank round the glass into the chimney, and its wire handle fallen over the glass
        Fk = K['frame']; ac = [0.0, 0.0, 0.0]; ac[2 - long] = 1.0; half = R * LI['frameHalf01'] if LI else s['size'][2 - long] / 2; m = 4 if rough else Fk['sides']
        P = lambda t, a, h: along(along(along(at, d, t * L), ac, a * half), (0.0, 1.0, 0.0), h * R)
        for sg in (-1, 1): tube(tin, [P(t, sg * a, 0.0) for t, a in Fk['path']], Fk['r01'] * R, m)
        tube(tin, [P(t, a, h) for t, a, h in Fk['handle']] + [P(t, -a, h) for t, a, h in reversed(Fk['handle'][:-1])], Fk['handleR01'] * R, m)
    facts['lantern'] = {'lengthM': round(L, 3), 'sides': n}

    K = T['tins']; s = solids[K['thing']]; lo, hi = box_of(s); n = K['roughSides'] if rough else K['sides']; up = (0.0, 1.0, 0.0)
    foot = lambda at: (lo[0] + at[0] * s['size'][0], lo[1], lo[2] + at[1] * s['size'][2])
    def ribbed(t0, t1, r, c):   # take 23 (S11): a can's wall is no plain pipe: rings are pressed into it between its two rims
        nr = 0 if rough else c.get('ribs', 0); st = (t1 - t0) / max(1, nr)
        return [q for i in range(nr) for q in ((t0 + st * (i + 0.25), r), (t0 + st * (i + 0.5), r - c['ribM']), (t0 + st * (i + 0.75), r))]
    for c in K['cans']:
        sh = shape(part(s), slug(c['material'])); (stained(sh, c['stain']) if c.get('stain') else toned(sh, c)); p = foot(c['at']); r, h = c['r'], c['h']   # `stain` (take 49, S11; optional): a can's tin of one tone with darker stains (as `stained`), in the place of the one `tone`
        if c['lidOpenDeg']:   # an opened can: its wall, its rim, the wall inside down to its floor, and the lid bent up on the side away from the passage
            lathe(sh, p, up, [(0.0, r)] + ribbed(0.01, h - 0.01, r, c) + [(h, r), (h, r - 0.0015), (0.012, r - 0.0015), (0.012, 0.0)], n, closed=False)
            t = math.radians(c['lidOpenDeg']); hinge = (p[0] - r, p[1] + h, p[2]); mid = (hinge[0] + math.cos(t) * (r - 0.002), hinge[1] + math.sin(t) * (r - 0.002), hinge[2])
            disc(sh, mid, (-math.sin(t), math.cos(t), 0.0), (0.0, 0.0, 1.0), r - 0.002, n)
        else: lathe(sh, p, up, [(0.0, r), (0.004, r + 0.0015), (0.008, r)] + ribbed(0.014, h - 0.014, r, c) + [(h - 0.008, r), (h - 0.004, r + 0.0015), (h, r), (h, r - 0.003), (h - 0.003, r - 0.004), (h - 0.003, 0.0)], n, closed=False)
    c = K['mug']; sh = shape(part(s), slug(c['material'])); p = foot(c['at']); r, h, wl = c['r'], c['h'], c['wallM']; mug0 = len(sh.v)
    lathe(sh, p, up, [(0.0, r - 0.003), (0.004, r), (h - 0.003, r), (h, r + 0.002), (h, r - wl), (0.008, r - wl), (0.008, 0.0)], n, closed=False)
    arc = [(p[0], p[1] + h * 0.5 + math.sin(f) * h * 0.3, p[2] + r - 0.003 + math.cos(f) * c['handleOutM']) for f in [math.radians(-100 + 200 * i / 8) for i in range(9)]]
    tube(sh, arc, c['handleR'], 4 if rough else 6, ref=(1.0, 0.0, 0.0))
    if c.get('stain'):   # `mug.stain` (take 49, S11; the deputy's note n3072: `Cans, mug and candle are barely seen`; optional): the mug's tin takes a tone of its own with stains (as `stained`), point by point, where S11's mug is pale worn tin beside the dark cans; without the key it takes the tone of the can of its material
        MS = c['stain']; noise, Vector = G['noise'], G['Vector']; sh.tone += [None] * (mug0 - len(sh.tone))
        sh.tone += [MS['base'] * (1.0 - (1.0 - MS['dark']) * min(1.0, max(0.0, (0.5 + 0.5 * noise.noise(Vector((q[0] / MS['scaleM'] + MS.get('seed', 0) * 7.3, q[1] / MS['scaleM'], q[2] / MS['scaleM']))) - MS['from01']) / MS['edge01']))) for q in sh.v[mug0:]]
    c = K.get('candle')
    if c:   # take 6: the candle stub, a spread foot of run wax and a sunk top
        p = foot(c['at']); r, h = c['r'], c['h']; lathe(shape(part(s), slug(c['material'])), p, up, [(0.0, r * 1.5), (0.003, r * 1.35), (0.007, r), (h - 0.004, r * 0.96), (h, r * 0.8), (h - 0.004, r * 0.35), (h - 0.004, 0.0)], c['sides'] if not rough else 5, closed=False)
    facts['tins'] = {'cans': len(K['cans']), 'mug': 1, 'candle': 1 if c else 0, 'sides': n}

    K = T['journal']; s = solids[K['thing']]; lo, hi = box_of(s); c = s['centre']; H = s['size'][1]; turn = math.radians(K['turnDeg'])
    sp = (math.sin(turn), 0.0, math.cos(turn)) if K['spineAlong'] == 'z' else (math.cos(turn), 0.0, -math.sin(turn)); ac = cross((0.0, 1.0, 0.0), sp)   # the spine's way and the way across both pages, flat on the slab
    A = K['acrossM'] / 2; S = K['tallM'] / 2; cov = K['coverM']; at = lambda a, y, z: (c[0] + ac[0] * a + sp[0] * z, lo[1] + y, c[2] + ac[2] * a + sp[2] * z)
    paper = shape(part(s), slug(K['paper'])); leather = shape(part(s), slug(K['cover'])); cuts = 2 if rough else K['cuts']
    Hp = K.get('thickM', H)   # `thickM` (take 48, S11; optional): how high the two blocks of pages stand over the slab at the most, in metres, in the place of the box's height: S11's journal is a thick book whose pages rise in two rounds, where a block as high as the layout's box (0.05 m) reads as a flat card from the judged eye; what stands over the box stays inside `units.sideroom.build.proudM`
    ED = K.get('edges') if not rough else None   # `edges` (take 59, S11; optional; the deputy's picture note of 1:09 AM MT, Dec 8: `the book lies large, flat and new`, where S11's book shows its cut edges as a stack of single leaves): the fore edge of each block of pages leans, its top `leanM` nearer the gutter than its foot, which stays on the block's own outline, as the leaves of a book that lies open fan out; and on the three cut faces of each block lie `lines` thin dark lines (`strokeM` high, `liftM` proud of the face, `tone` of the face's own tone, under the look's hollow mask, each moved by up to `jitter01` of the step between two of them, drawn from the seed): on the head and the foot they follow the leaves' own curve, on the fore edge they run straight, waved by up to `waveM`. The lines stand `liftM` out of the faces and inside the cover's outline, so nothing of the book comes nearer the walker's way. Not in the smaller set. Taken back by removing the key.
    At = A - (ED.get('leanM', 0.0) if ED else 0.0)   # half the width of the pages' top; A where nothing leans
    profA = [(a * At, cov + (Hp - cov) * h) for a, h in K['pageProfile']]
    def high0(a, profA=profA):
        a = abs(a)
        for (a0, y0), (a1, y1) in zip(profA, profA[1:]):
            if a0 <= a <= a1: return y0 + (y1 - y0) * (a - a0) / max(a1 - a0, 1e-9)
        return profA[0][1] if a < profA[0][0] else profA[-1][1]
    AG = K.get('age')
    if AG:   # `age` (take 48, S11; optional): the paper is not one clean tone: by the maker's tone (`_TONE`) it is `base` all over, darker in the gutter (`gutter01` over `gutterM`), toward its three cut edges (`edge01` over `edgeM`) and in stains (`stain01`; `stainScaleM` wide, from `stainFrom01` of the noise, full `stainEdge01` further), and the cut edges of the block themselves stand at `face`; the writing's strokes at `ink`
        noise, Vector = G['noise'], G['Vector']
        def page_tone(p, c=c, lo=lo, ac=ac, sp=sp, A=A, S=S, AG=AG, high0=high0, noise=noise, Vector=Vector):   # its numbers are held here: the names are used again further down
            dx, dz = p[0] - c[0], p[2] - c[2]; a_ = dx * ac[0] + dz * ac[2]; z_ = dx * sp[0] + dz * sp[2]
            if p[1] - lo[1] < high0(a_) - AG['faceUnderM']: return AG['base'] * AG['face']
            g_ = math.exp(-(abs(a_) / AG['gutterM']) ** 2); e_ = max(0.0, 1.0 - min(A - abs(a_), S - abs(z_)) / AG['edgeM'])
            k_ = min(1.0, max(0.0, (0.5 + 0.5 * noise.noise(Vector((p[0] / AG['stainScaleM'] + 5.0, 0.0, p[2] / AG['stainScaleM']))) - AG['stainFrom01']) / AG['stainEdge01']))
            return AG['base'] * (1.0 - AG['gutter01'] * g_) * (1.0 - AG['edge01'] * e_ * e_) * (1.0 - AG['stain01'] * k_)
        paper.tone_at = page_tone
    for side in (-1, 1):
        top = [(side * At * a, cov + (Hp - cov) * h) for a, h in K['pageProfile']]; inside = at(side * A * 0.5, cov + 0.004, 0.0)
        if AG and not rough:   # the page's own points stand close enough to carry the tone: the profile's own bends and points between them every `cellM`, and as many rows along the spine
            aa = sorted({a_ * At for a_, _ in K['pageProfile']} | {profA[0][0] + (At - profA[0][0]) * i_ / max(1, round((At - profA[0][0]) / AG['cellM'])) for i_ in range(max(1, round((At - profA[0][0]) / AG['cellM'])) + 1)})
            top = [(side * a_, high0(a_)) for a_ in aa]; cuts = max(K['cuts'], round(2 * S / AG['cellM']))
        sheet(paper, [[at(a, y, -S + 2 * S * k / cuts) for a, y in top] for k in range(cuts + 1)])
        for z in (-S, S):   # the paper's edge at head and foot, in four-cornered pieces
            for (a0, y0), (a1, y1) in zip(top, top[1:]): flat(paper, [at(a0, y0, z), at(a1, y1, z), at(a1, cov, z), at(a0, cov, z)], inside)
        fore = side * A if At < A else top[-1][0]   # the fore edge's foot: on the block's own outline
        flat(paper, [at(top[-1][0], top[-1][1], -S), at(top[-1][0], top[-1][1], S), at(fore, cov, S), at(fore, cov, -S)], inside)   # and its fore edge
        if ED:
            if At < A:
                for z in (-S, S): flat(paper, [at(top[-1][0], top[-1][1], z), at(fore, cov, z), at(top[-1][0], cov, z)], inside)   # the head's and the foot's corner under the leaning fore edge
            erng = rng_for(s['name'] + ' edges ' + str(side)); n_l = ED['lines']; w_ = ED['strokeM'] / 2; lf = ED['liftM']; n_e = len(paper.v); yt = top[-1][1]; ln = A - At
            for k_ in range(n_l):
                sh_ = min(0.96, max(0.04, (k_ + 1 + erng.uniform(-1, 1) * ED['jitter01']) / (n_l + 1)))   # the line's share of the block's height over the cover
                run = [(a_, cov + (y_ - cov) * sh_) for a_, y_ in top] + ([(side * (A - ln * sh_), cov + (yt - cov) * sh_)] if At < A else [])   # along the head and the foot: the leaf's own curve, out to the leaning fore edge
                for z, out in ((-S, -1), (S, 1)):
                    for (a0, y0), (a1, y1) in zip(run, run[1:]):
                        if abs(a1 - a0) < 1e-6: continue
                        flat(paper, [at(a0, max(cov + 0.0002, y0 - w_), z + out * lf), at(a1, max(cov + 0.0002, y1 - w_), z + out * lf), at(a1, max(cov + 0.0004, y1 + w_), z + out * lf), at(a0, max(cov + 0.0004, y0 + w_), z + out * lf)], inside, mask=HOLLOW)
                la = math.hypot(ln, yt - cov); da, dy = -ln / la, (yt - cov) / la; na_, ny_ = (yt - cov) / la, ln / la   # along the fore edge's face, upward, and out of it
                ca, cy = A - ln * sh_, cov + (yt - cov) * sh_; o_ = erng.uniform(0, 100); cut = max(1, round(2 * S / ED['waveScaleM']))
                wave = lambda z_: ED['waveM'] * math.sin(o_ + z_ / ED['waveScaleM'] * 2.4) * math.sin(o_ * 1.7 + z_ / ED['waveScaleM'] * 1.1)
                for i_ in range(cut):
                    z0, z1 = -S + 2 * S * i_ / cut, -S + 2 * S * (i_ + 1) / cut
                    flat(paper, [at(side * (ca + da * (wave(z_) + sg * w_) + na_ * lf), max(cov + 0.0002, cy + dy * (wave(z_) + sg * w_) + ny_ * lf), z_) for z_, sg in ((z0, -1), (z1, -1), (z1, 1), (z0, 1))], inside, mask=HOLLOW)
            paper.tone += [None] * (n_e - len(paper.tone)) + [(AG['base'] * AG['face'] if AG else 1.0) * ED['tone']] * (len(paper.v) - n_e)   # the lines' own tone
            facts.setdefault('journalEdges', {'lines': 0, 'leanM': round(A - At, 4)})['lines'] += 3 * n_l
    LV = K.get('leaves') if not rough else None; leaf_over = None   # `leaves` (take 58, S11; optional; the deputy's picture note of 1:09 AM MT, Dec 8: `the book lies large, flat and new`, where S11's pages are single leaves, cockled, curled at their corners and ragged at their edges): over each block of pages lie `count` loose leaves, each a sheet of its own on the one under it. A leaf lies `liftM` over the one under it, swells by `cockleM` in waves `cockleScaleM` wide (from nothing at the gutter to full `cockleOverM` from it), and rises at its two fore corners by up to `curlM` over the last `curlOverM` of the page; its three free edges stand `inM` inside the block's own outline and are ragged by up to `raggedM` more (`raggedScaleM` wide), so no leaf reaches past the block: nothing of the book comes nearer the walker's way. A leaf is `tone01` of the page's tone, darker toward its own edges (`edgeDark01` over `edgeM`), and has an under side (`under01` of its tone). The writing lies on the top leaf (`inkLiftM` over it), whose edges keep clear of the writing's field. Not in the smaller set. Taken back by removing the key.
    if LV:
        noise, Vector = G['noise'], G['Vector']; lrng = rng_for(s['name'] + ' leaves'); a_in = profA[0][0] + LV['fromGutterM']; step_ = lambda x: max(0.0, min(1.0, x)) ** 2 * (3 - 2 * max(0.0, min(1.0, x)))
        base_tone = (lambda q: paper.tone_at(q) if paper.tone_at else 1.0); Wk = K.get('writing'); keep_a = (Wk['margin01'][1] * A + LV['keepM']) if Wk else a_in; keep_z = (S - Wk['headM'] + LV['keepM']) if Wk else 0.0
        over = {}
        for side in (-1, 1):
            under_f = (lambda a_, z_: 0.0); na = max(2, round((A - a_in) / LV['cellM'])); nz = max(2, round(2 * S / LV['cellM']))
            for i_ in range(LV['count']):
                top_leaf = i_ == LV['count'] - 1; o_ = lrng.uniform(0, 1000); lift_ = lrng.uniform(*LV['liftM']); ins = [lrng.uniform(*LV['inM']) for _ in range(3)]; curls = [lrng.uniform(*LV['curlM']) if lrng.random() < LV['curlShare01'] else 0.0 for _ in range(2)]
                def rise(a_, z_, under_f=under_f, lift_=lift_, o_=o_, curls=curls):   # how high this leaf lies over the block's own top at a place: the leaf under it, its own lift, its cockle and its corners' curl; never under the leaf beneath
                    ck = LV['cockleM'] * (0.5 + 0.5 * noise.noise(Vector((a_ / LV['cockleScaleM'] + o_, z_ / LV['cockleScaleM'], o_ * 0.37)))) * step_((a_ - a_in) / LV['cockleOverM'])
                    ta = step_((a_ - (A - LV['curlOverM'])) / LV['curlOverM']); tz = step_((abs(z_) - (S - LV['curlOverM'])) / LV['curlOverM'])
                    return under_f(a_, z_) + lift_ + ck + curls[0 if z_ < 0 else 1] * (ta * tz) ** 2
                rag = lambda w_, k_: LV['raggedM'] * (0.5 + 0.5 * noise.noise(Vector((w_ / LV['raggedScaleM'] + o_ + 31.0 * k_, o_ * 0.11, 7.0 * k_))))
                def edge_a(z_):   # the leaf's fore edge at a place along the spine, and its foot and head edges at a place across
                    e_ = A - ins[0] - rag(z_, 1); return max(e_, keep_a) if top_leaf else e_
                def edge_z(a_, end):
                    e_ = S - ins[1 if end < 0 else 2] - rag(a_, 2 if end < 0 else 3); return end * (max(e_, keep_z) if top_leaf else e_)
                V, UV, TN, EG = [], [], [], []
                for kz in range(nz + 1):
                    for ka in range(na + 1):
                        u_, v_ = ka / na, kz / nz; z0_ = -S + 2 * S * v_; a_ = a_in + (edge_a(z0_) - a_in) * u_; zl, zh = edge_z(a_, -1), edge_z(a_, 1); z_ = zl + (zh - zl) * v_
                        q = at(side * a_, high0(a_) + rise(a_, z_), z_); d_ = min((1 - u_) * (edge_a(z0_) - a_in), v_ * (zh - zl), (1 - v_) * (zh - zl)); e_ = max(0.0, 1.0 - d_ / LV['edgeM'])
                        V.append(q); UV.append((q[0], q[2])); TN.append(base_tone(q) * LV['tone01'][0 if not top_leaf else 1] * (1.0 - LV['edgeDark01'] * e_ * e_))
                nc = na + 1; a0_, b0_, c0_ = V[0], V[1], V[nc]; up_ = cross(tuple(b0_[k] - a0_[k] for k in range(3)), tuple(c0_[k] - a0_[k] for k in range(3)))[1] > 0
                F = [[r_ * nc + j_, r_ * nc + j_ + 1, (r_ + 1) * nc + j_ + 1, (r_ + 1) * nc + j_] for r_ in range(nz) for j_ in range(na)]
                paper.add(V, F if up_ else [f_[::-1] for f_ in F], UV, [OPEN] * len(V), TN)
                Vu = [(q[0], q[1] - LV['underM'], q[2]) for q in V]   # its under side, a hair lower, looking down
                paper.add(Vu, [f_[::-1] for f_ in F] if up_ else F, UV, [OPEN] * len(V), [t_ * LV['under01'] for t_ in TN])
                under_f = rise
            over[side] = under_f
        leaf_over = lambda a_, z_: over[1 if a_ >= 0 else -1](abs(a_), z_) if abs(a_) >= a_in else 0.0
        facts['journalLeaves'] = {'leaves': 2 * LV['count'], 'overM': round(max(over[sd](a_in + (A - a_in) * i_ / 20, -S + 2 * S * j_ / 20) for sd in (-1, 1) for i_ in range(21) for j_ in range(21)), 4)}
    Wr = K.get('writing')
    if Wr:   # take 7: the writing and the drawings of S11's pages, thin strips just over the paper that stand deep by the look's blue mask
        rng = rng_for(s['name'] + ' writing'); lift = Wr['liftM']; prof = [(a * At, cov + (Hp - cov) * h) for a, h in K['pageProfile']]; n_ink = len(paper.v)
        def high(a):
            a = abs(a)
            for (a0, y0), (a1, y1) in zip(prof, prof[1:]):
                if a0 <= a <= a1: return y0 + (y1 - y0) * (a - a0) / max(a1 - a0, 1e-9)
            return prof[0][1] if a < prof[0][0] else prof[-1][1]
        on = (lambda a, z: at(a, high(a) + leaf_over(a, z) + LV['inkLiftM'], z)) if leaf_over else (lambda a, z: at(a, high(a) + lift, z)); under = lambda a, z: at(a, 0.0, z)   # with `leaves` the writing lies on the top leaf
        def stroke(a0, z0, a1, z1, w):   # one straight stroke over the page, cut where the page's profile bends
            la = math.hypot(a1 - a0, z1 - z0)
            if la < 1e-9: return
            n = max(1, int(la / (LV['cellM'] if leaf_over else Wr['cutM']) + 0.5)); fs = {k / n for k in range(n + 1)}   # on a cockled leaf a stroke is cut as fine as the leaf's own cells
            if abs(a1 - a0) > 1e-9: fs |= {f for f in ((sg * pa_ - a0) / (a1 - a0) for sg in (-1, 1) for pa_, _ in prof) if 0.0 < f < 1.0}   # and where the page's profile bends, so that no stroke cuts under the paper
            fs = sorted(fs); pa, pz = -(z1 - z0) / la * w / 2, (a1 - a0) / la * w / 2
            for f0, f1 in zip(fs, fs[1:]):
                if f1 - f0 < 1e-6: continue
                qa0, qz0, qa1, qz1 = a0 + (a1 - a0) * f0, z0 + (z1 - z0) * f0, a0 + (a1 - a0) * f1, z0 + (z1 - z0) * f1
                flat(paper, [on(qa0 - pa, qz0 - pz), on(qa1 - pa, qz1 - pz), on(qa1 + pa, qz1 + pz), on(qa0 + pa, qz0 + pz)], under((qa0 + qa1) / 2, (qz0 + qz1) / 2), mask=HOLLOW)
        def ring(ca, cz, r, w, sides, part=1.0):
            pts = [(ca + math.cos(math.pi * 2 * part * k / sides) * r, cz + math.sin(math.pi * 2 * part * k / sides) * r) for k in range(sides + 1)]
            for (a0, z0), (a1, z1) in zip(pts, pts[1:]): stroke(a0, z0, a1, z1, w)
        m0, m1 = Wr['margin01'][0] * A, Wr['margin01'][1] * A; zs = []; z = -S + Wr['headM']
        while z <= S - Wr['headM'] + 1e-9: zs.append(z); z += Wr['lineM']
        for side in (-1, 1):
            D = Wr['drawings'][0 if side < 0 else 1]; d0, d1 = -S + D['from01'] * 2 * S, -S + D['to01'] * 2 * S; mid_a = side * (m0 + m1) / 2; mid_z = (d0 + d1) / 2; w = Wr['strokeM']
            for z in zs:
                if d0 - Wr['lineM'] * 0.5 <= z <= d1 + Wr['lineM'] * 0.5: continue   # the lines give way to the drawing
                a = m0
                end = m0 + (m1 - m0) * rng.uniform(*Wr['lineLong01'])
                while a < end:   # a line of words: strokes with gaps between them
                    b_ = min(end, a + rng.uniform(*Wr['wordM'])); stroke(side * a, z, side * b_, z, w); a = b_ + rng.uniform(*Wr['gapM'])
            if D['kind'] == 'rings':
                for k in range(D['count']):
                    ca = side * (m0 + (m1 - m0) * (k + 0.5) / D['count']); r = min((m1 - m0) / D['count'], d1 - d0) * 0.5 * D['size01']
                    for share in D['rings01']: ring(ca, mid_z, r * share, w, Wr['ringSides'])
            else:   # an arched doorway: two posts, a sill, and a half ring over them
                hw = (m1 - m0) * 0.5 * D['size01']; r = hw; lo_z, hi_z = d0, d1 - r
                for sa_ in (-1, 1): stroke(mid_a + sa_ * hw, lo_z, mid_a + sa_ * hw, hi_z, w)
                stroke(mid_a - hw, lo_z, mid_a + hw, lo_z, w)
                pts = [(mid_a + math.cos(math.pi * k / Wr['ringSides']) * r, hi_z + math.sin(math.pi * k / Wr['ringSides']) * r) for k in range(Wr['ringSides'] + 1)]
                for (a0, z0), (a1, z1) in zip(pts, pts[1:]): stroke(a0, z0, a1, z1, w)
                for share in D.get('rings01', ()): ring(mid_a, (lo_z + hi_z) / 2, r * share, w, Wr['ringSides'])
        if AG and 'ink' in AG: paper.tone += [None] * (n_ink - len(paper.tone)) + [AG['base'] * AG['ink']] * (len(paper.v) - n_ink)   # the strokes' own tone, under the look's hollow mask
        facts['journalWriting'] = {'lines': len(zs)}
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
    sheet(stained(shape(part(s), slug(K['material'])), K.get('stain')), [[(lo[0] + s['size'][0] * i / nx, high(lo[0] + s['size'][0] * i / nx, lo[2] + s['size'][2] * j / nz), lo[2] + s['size'][2] * j / nz) for j in range(nz + 1)] for i in range(nx + 1)])
    facts['bedroll'] = {'cells': [nx, nz]}

    K = T['skeleton']; s = solids[K['thing']]; lo, hi = box_of(s); n = K['roughSides'] if rough else K['sides']
    wlo, whi = box_of(solids[K['against']]); ax = K['axis']; sgn = -1.0 if solids[K['against']]['centre'][ax] > s['centre'][ax] else 1.0; face = wlo[ax] if sgn < 0 else whi[ax]; seat = AREA['floor_y'] + K['seatUpM']
    TU = K.get('turn'); tu_s, tu_c, tu_at = (math.sin(math.radians(TU['deg'])), math.cos(math.radians(TU['deg'])), TU['atM']) if TU else (0.0, 1.0, 0.0)   # `turn` (take 48, S11; optional): the whole man is turned by `deg` about the upright line that stands `atM` across from his middle, at the wall's face, his front toward the passage: the point at `atM` stays at the wall and all of him on the other side of it comes away from the wall
    def local(v, origin=True):   # (across, up, out from the wall) in the layout's frame
        if TU: d_ = v[0] - (tu_at if origin else 0.0); v = ((tu_at if origin else 0.0) + d_ * tu_c + v[2] * tu_s, v[1], -d_ * tu_s + v[2] * tu_c)
        p = [s['centre'][0], seat, s['centre'][2]] if origin else [0.0, 0.0, 0.0]
        if origin: p[ax] = face
        if origin: p[2 - ax] += K.get('alongM', 0.0)   # `alongM` (take 49, S11; optional): his seat moved this far along the wall he sits against, from the middle of his box (toward the corner where S11 has him); the box stays the layout's
        p[ax] += sgn * v[2]; p[2 - ax] += v[0]; p[1] += v[1]; return tuple(p)
    J = {k: local(v) for k, v in K['joints'].items()}
    bone = stained(shape(part(s), slug(K['bone'])), K.get('boneStain')); cloth = stained(shape(part(s), slug(K['cloth'])), K.get('clothStain')); dist = lambda a, b: math.sqrt(sum((b[i] - a[i]) ** 2 for i in range(3))); way = lambda a, b: unit(tuple(b[i] - a[i] for i in range(3)))
    def knob(c, r): lathe(bone, (c[0], c[1] - r, c[2]), (0.0, 1.0, 0.0), [(r * (1 - math.cos(math.pi * k / 4)), r * math.sin(math.pi * k / 4)) for k in range(5)], n, smooth=True)   # a joint's round end
    part_way_ = lambda a, b, f: tuple(a[i] + (b[i] - a[i]) * f for i in range(3))
    def limb(a, b, r):
        EN = None if rough else K.get('ends')   # `ends` (the near builder's take 2 of the skeleton, S11; the lead's ruling of 5:11 PM MT, Dec 8, 2026: `shaped bone ends`): a long bone is no rod with a ball at each end: its shaft is thinnest in the middle and widens into a head at each end, and each head ends in two small rounds side by side
        if not EN: tube(bone, [a, b], r, n); knob(a, r * K['knobTimes']); knob(b, r * K['knobTimes']); return
        ln = dist(a, b); d = way(a, b); e = EN['long01'] * ln; R_ = r * EN['times']; u = frame(d)[0]
        half = [(0.0, R_ * 0.6), (e * 0.3, R_ * 0.93), (e * 0.6, R_), (e, R_ * 0.8), (e * 1.7, r)]
        lathe(bone, a, d, half + [(ln * 0.5, r * EN['waist01'])] + [(ln - t_, r_) for t_, r_ in reversed(half)], n, smooth=True)
        for c in (a, b):
            for sg in (-1, 1): knob(tuple(c[i] + sg * u[i] * R_ * EN['lobeApart01'] for i in range(3)), R_ * EN['lobe01'])
    def pair(a, b):   # the two bones of a forearm or a shin, side by side
        d = way(a, b); u, w = frame(d); off = tuple(u[i] * K['twoBoneApartM'] for i in range(3))
        limb(tuple(a[i] - off[i] for i in range(3)), tuple(b[i] - off[i] for i in range(3)), K['boneM']); tube(bone, [tuple(a[i] + off[i] for i in range(3)), tuple(b[i] + off[i] for i in range(3))], K['thinBoneM'], n)
    def ground(on, mid, wd_):   # what draped cloth falls onto beside the bones: the seat he sits on and the wall at his back, each a square of half the width `wd_` about `mid`
        flat(on, [(mid[0] - wd_, seat, mid[2] - wd_), (mid[0] + wd_, seat, mid[2] - wd_), (mid[0] + wd_, seat, mid[2] + wd_), (mid[0] - wd_, seat, mid[2] + wd_)], (mid[0], seat - 1.0, mid[2]))
        wall = [[mid[0] - wd_, seat - wd_, mid[2] - wd_], [mid[0] + wd_, seat - wd_, mid[2] + wd_], [mid[0] + wd_, seat + wd_, mid[2] + wd_], [mid[0] - wd_, seat + wd_, mid[2] - wd_]]
        for c_w in wall: c_w[ax] = face
        flat(on, [tuple(c_w) for c_w in wall], tuple(face - sgn if a == ax else (seat if a == 1 else mid[a]) for a in range(3)))
    L = dist(J['pelvis'], J['chest']); BD = K.get('body')
    if not BD: lathe(cloth, J['pelvis'], way(J['pelvis'], J['chest']), [(t * L, r) for t, r in K['torso']], n, smooth=True)
    else:   # take 14 (S11): the jacket is no turned tube: a body, broad across the shoulders and flat from breast to back, drawn in at the waist and to the collar
        ta_ = way(J['pelvis'], J['chest']); o_ = local((0.0, 0.0, 1.0), origin=False); q_ = sum(o_[i] * ta_[i] for i in range(3)); bf = unit(tuple(o_[i] - q_ * ta_[i] for i in range(3)))
        if BD.get('twistDeg'):   # take 18 (S11): the chest is turned about the trunk's own line toward the passage, where the judged view stands
            ac = local((1.0, 0.0, 0.0), origin=False); q2 = sum(ac[i] * ta_[i] for i in range(3)); ac = unit(tuple(ac[i] - q2 * ta_[i] for i in range(3))); tw = math.radians(BD['twistDeg']); bf = unit(tuple(math.cos(tw) * bf[i] + math.sin(tw) * ac[i] for i in range(3)))
        bs = cross(ta_, bf)
        def oval(t):   # half its width across the shoulders and half its depth, at a share of the line from pelvis to chest
            R_ = BD['rings']
            for (t0, w0, d0), (t1, w1, d1) in zip(R_, R_[1:]):
                if t0 <= t <= t1: f = (t - t0) / max(t1 - t0, 1e-9); return w0 + (w1 - w0) * f, d0 + (d1 - d0) * f
            return (R_[0][1], R_[0][2]) if t < R_[0][0] else (R_[-1][1], R_[-1][2])
        JD = None if rough else BD.get('drape'); FB = None if JD else BD.get('folds')   # `body.drape` (take 43): the jacket is let fall as cloth, below; drawn folds are not laid on it then
        def crease(t, a):   # take 19 (S11): the jacket is no smooth sack: folds run round it, deepest where it is bunched over the hips, fainter over the chest
            if not FB: return 0.0
            w_ = FB['chest01'] + (1.0 - FB['chest01']) * (1.0 - max(0.0, min(1.0, (t - FB['waistTo01']) / max(1e-9, 1.0 - FB['waistTo01']))))
            return FB['M'] * w_ * (0.6 * math.sin(2 * math.pi * t * L / FB['longM'] + FB['slant'] * math.sin(a) + 0.7) + 0.4 * math.sin(2 * math.pi * t * L / FB['shortM'] - 2.0 * a + 2.1))
        def shell(t, a, proud=0.0): w_, d_ = oval(t); proud = proud + crease(t, a); return tuple(J['pelvis'][i] + ta_[i] * t * L + bf[i] * math.cos(a) * (d_ + proud) + bs[i] * math.sin(a) * (w_ + proud) for i in range(3))
        m_ = BD['roughSides'] if rough else BD['sides']; cuts = BD['roughCuts'] if rough else BD['cuts']; t0_, t1_ = BD['rings'][0][0], BD['rings'][-1][0]; V, F_, UV, MK = [], [], [], []
        CG = BD.get('cage'); ST8 = bool(CG and CG.get('straight'))   # `straight` (take 37, S11): the opening's two edges are straight lines, no steps: on every ring the same column of points lies on the edge, the columns before it spread evenly over the opening and those behind it over the rest of the round
        edge = (lambda t: math.radians(CG['halfDeg']) * (CG.get('waist01', 1.0) + (1.0 - CG.get('waist01', 1.0)) * max(0.0, min(1.0, (t - CG['from01']) / (CG['to01'] - CG['from01']))))) if CG else None
        kc = max(1, int(round(m_ * math.radians(CG['halfDeg']) * (1.0 + CG.get('waist01', 1.0)) / 2 / (2 * math.pi)))) if ST8 else 0
        def ang(t, k):   # the angle of column k on the ring at t, 0 at the breast
            if not ST8: return math.pi + 2 * math.pi * k / m_
            j = k - m_ // 2; e_ = edge(t); sg_ = 1 if j >= 0 else -1; j = abs(j)
            return sg_ * (e_ * j / kc if j <= kc else e_ + (math.pi - e_) * (j - kc) / (m_ / 2 - kc))
        for i in range(cuts + 1):
            t = t0_ + (t1_ - t0_) * i / cuts
            for k in range(m_): a = ang(t, k); V.append(shell(t, a)); UV.append((k / m_ * 0.9, t * L)); MK.append((0.0, 0.0, 1.0 - FB['dark01'] * max(0.0, min(1.0, -crease(t, a) / FB['M']))) if FB and FB.get('dark01') else OPEN)   # take 33 (S11): the bottom of a fold is darker by the look's blue mask (`folds.dark01`), so that the jacket's folds are seen in a flat light too
        hole = []   # take 17 (S11): the jacket stands open over the chest: its faces there are left out, and the ribs stand free before the dark inside
        wrap = lambda a: (a + math.pi) % (2 * math.pi) - math.pi; t_of = lambda i: t0_ + (t1_ - t0_) * i / cuts
        for i in range(cuts):
            for k in range(m_):
                k1 = (k + 1) % m_
                if ST8 and -kc <= k - m_ // 2 < kc and CG['from01'] < t_of(i + 0.5) < CG['to01']: hole.append((i, k)); continue
                if CG and not ST8 and abs(wrap(math.pi + 2 * math.pi * (k + 0.5) / m_)) < math.radians(CG['halfDeg']) * (CG.get('waist01', 1.0) + (1.0 - CG.get('waist01', 1.0)) * (t_of(i + 0.5) - CG['from01']) / (CG['to01'] - CG['from01'])) and CG['from01'] < t_of(i + 0.5) < CG['to01']: hole.append((i, k)); continue   # `waist01` (take 35, S11): the jacket stands open in a V: at the waist the opening is this share of its width at the collar
                F_.append([i * m_ + k, i * m_ + k1, (i + 1) * m_ + k1, (i + 1) * m_ + k])
        a_, b_, c_ = (V[k] for k in F_[0][:3]); nrm = cross(tuple(b_[k] - a_[k] for k in range(3)), tuple(c_[k] - a_[k] for k in range(3))); mid = along(J['pelvis'], ta_, t0_ * L)
        if sum(nrm[k] * (a_[k] - mid[k]) for k in range(3)) < 0: F_ = [q[::-1] for q in F_]   # wound so that it looks outward
        flip = F_[0][1] != 1   # its two ends are shut by fans about a point of their own, wound as the body is
        for i, t in ((0, t0_), (cuts, t1_)):
            V.append(along(J['pelvis'], ta_, t * L)); UV.append((0.45, t * L)); c0 = len(V) - 1
            for k in range(m_): k1 = (k + 1) % m_; q = [c0, i * m_ + k1, i * m_ + k] if i == 0 else [c0, i * m_ + k, i * m_ + k1]; F_.append(q[::-1] if flip else q)
        vb0, fb0, nV, nF = len(cloth.v), len(cloth.f), (cuts + 1) * m_, len(F_) - 2 * m_; cloth.add(V, F_, UV, MK + [OPEN] * (len(V) - len(MK))); bowl = None; facts['body'] = {'sides': m_, 'cuts': cuts}
        if hole:
            tlo, thi = t_of(min(i for i, _ in hole)), t_of(max(i for i, _ in hole) + 1); half = max(abs(wrap(math.pi + 2 * math.pi * (k + e) / m_)) for _, k in hole for e in (0, 1)); rows_, cols_ = (CG['roughRows'], CG['roughCols']) if rough else (CG['rows'], CG['cols'])
            def sunk(u, v):   # the dark inside: a bowl sunk from the opening's own edge
                p = shell(tlo + (thi - tlo) * u, (edge(tlo + (thi - tlo) * u) if ST8 else half) * (2 * v - 1)); dp = CG['deepM'] * max(0.0, math.sin(math.pi * u) * math.sin(math.pi * v)) ** CG['bowl']; return tuple(p[i] - bf[i] * dp for i in range(3))
            V = [sunk(i / rows_, j / cols_) for i in range(rows_ + 1) for j in range(cols_ + 1)]; nc = cols_ + 1
            Fq = [[i * nc + j, i * nc + j + 1, (i + 1) * nc + j + 1, (i + 1) * nc + j] for i in range(rows_) for j in range(cols_)]
            a_, b_, c_ = (V[k] for k in Fq[0][:3]); nrm = cross(tuple(b_[k] - a_[k] for k in range(3)), tuple(c_[k] - a_[k] for k in range(3)))
            if sum(nrm[k] * bf[k] for k in range(3)) < 0: Fq = [q[::-1] for q in Fq]   # wound so that it looks out of the chest
            bowl = (len(cloth.v), [(tlo + (thi - tlo) * i / rows_, (edge(tlo + (thi - tlo) * i / rows_) if ST8 else half) * (2 * j / cols_ - 1)) for i in range(rows_ + 1) for j in range(cols_ + 1)])
            cloth.add(V, Fq, [(q[0], q[1]) for q in V], [OPEN if i in (0, rows_) or j in (0, cols_) else HOLLOW for i in range(rows_ + 1) for j in range(cols_ + 1)])
            BR = CG.get('barrel')   # `cage.barrel` (take 39, S11; the lead's note n3047, line 2: `S11's cage is round and deep`): the cage is a barrel of its own and no stretch of the jacket's round: widest a third of the way up its ribs, drawn in to `top01` of its width at the uppermost rib, and its front stands `proudM` before the jacket's round where it is widest, so that the ribs are seen to turn back at their sides
            def swell(t): return math.sin(math.pi * (BR['low01'] + (1.0 - BR['low01']) * max(0.0, min(1.0, (t - CG['ribs']['from01']) / (CG['ribs']['to01'] - CG['ribs']['from01']))))) ** BR['round'] if BR else 0.0
            def within(t, a, inM):
                w_, d_ = oval(t); w_ = min(w_, CG['halfWideM']); s_ = swell(t)
                if BR: w_ = w_ * (BR['top01'] + (1.0 - BR['top01']) * s_); d_ = d_ + BR['proudM'] * s_ * max(0.0, math.cos(a))
                return tuple(J['pelvis'][i] + ta_[i] * t * L + bf[i] * math.cos(a) * (d_ - inM) + bs[i] * math.sin(a) * (w_ - inM) for i in range(3))
            sp = lambda t: tuple(J['pelvis'][i] + ta_[i] * t * L + bf[i] * (oval(t)[1] - CG['spineBackM']) for i in range(3)); r_ = CG['spineM']
            nv = max(2, int(round((thi - tlo) * L / CG['spinePitchM']))); h_ = (thi - tlo) * L / nv * 0.72
            for k in range(nv): lathe(bone, sp(tlo + (thi - tlo) * (k + 0.14) / nv), ta_, [(0.0, r_ * 0.7), (h_ * 0.5, r_), (h_, r_ * 0.7)], 5 if rough else 8, smooth=True)   # the bones of the back, one over another
            tube(bone, [sp(tlo), sp(thi)], r_ * 0.5, 4 if rough else 6)
            rb = CG['ribs']; b0, b1 = CG['breast']; ms = 5 if rough else 10; back = math.radians(rb['backDeg']); r_to = math.radians(rb.get('toDeg', rb['backDeg']))   # `toDeg` (the near builder's take 4 of the skeleton, S11; the lead's word of 7:07 PM MT, Dec 8, 2026: `ribs curved and bone-pale`; optional): a rib is drawn from the breastbone round to this angle only, while its fall is still counted to `backDeg`: its points stand closer on the stretch that is seen, so that its curve is round, and it ends in the dark under the jacket's side
            for k in range(rb['count']):   # each rib from the back round to the breastbone, falling as it goes round; the lowest end free. `fall` (take 41, S11: its ribs curve down and round): the power of the fall along the rib: over 1 the rib leaves the breastbone all but flat and falls faster toward the side, an arch and no straight bar
                t = rb['from01'] + (rb['to01'] - rb['from01']) * k / (rb['count'] - 1); a0 = math.radians(rb['frontDeg'] + (rb['freeDeg'] - rb['frontDeg']) * max(0.0, min(1.0, (b0 - t) / max(b0 - rb['from01'], 1e-9))))
                for sg in (1, -1): tube(bone, [within(t - rb['droopM'] * ((a - a0) / (back - a0)) ** rb.get('fall', 1.0) / L, sg * a, rb['inM']) for a in (a0 + (r_to - a0) * j / ms for j in range(ms + 1))], rb['M'], 4 if rough else 6, ref=ta_ if rb.get('blade') else None, blade=rb.get('blade'))   # `blade` (take 41, S11; the lead's note n3047, line 2): a rib is a flat blade and no round rod: thin from the cage's inside to its outside, taller along the trunk
            tube(bone, [within(b0, 0.0, rb['inM'] - rb['M']), within((b0 + b1) / 2, 0.0, rb['inM'] - rb['M'] * 1.5), within(b1, 0.0, rb['inM'] - rb['M'])], CG['breastM'], 4 if rough else 6, ref=bf if CG.get('breastBlade') else None, blade=CG.get('breastBlade'))   # `breastBlade` (take 41, S11): the breastbone is a flat plate, wide across the chest and thin from front to back
            CB = CG.get('collarBones')   # `cage.collarBones` (take 39, S11): from the breastbone's top a thin bone runs out to each shoulder, bowed a little forward, as S11 shows them over the uppermost ribs
            if CB and not rough:
                top_b = within(b1, 0.0, rb['inM'] - rb['M'])
                for sd_ in 'LR':
                    sh_j = J['shoulder' + sd_]; mid_b = tuple((top_b[i] + sh_j[i]) / 2 + bf[i] * CB['bowM'] + ta_[i] * CB['riseM'] for i in range(3)); tube(bone, [top_b, mid_b, sh_j], CB['M'], 6)
            facts['cage'] = {'hole': len(hole), 'ribs': 2 * rb['count'], 'backBones': nv}
        if JD:   # `body.drape` (take 43, S11; the lead's note n3047, line 1: `S11's cloth hangs empty over the bones, with folds`): the jacket's body is let fall as cloth (`drape`, above): held at his back (from `heldFromDeg` round from the breast's middle) and at the shoulders and the collar (from `heldFrom01` of the line from pelvis to chest), its fronts free, onto a smooth skin under its own round (`skinInM`; without the key onto the bones built so far), his thighs (`thighM`), his upper arms (`armM`), the seat and the wall. Every piece sewn on it, and the dark inside's rim, go with the cloth under them
            on = G['Shape']()
            if JD.get('skinInM'):   # `skinInM`: the cloth falls on no single rib (a front slid between two ribs and was torn there, rounds a to c): it falls on a smooth skin that lies this far under the jacket's own round, over the open breast too, as a stiff cloth lies over a cage's ribs and not between them
                SF = JD.get('skinFrontDeg')   # `skinFrontDeg` (take 44, S11: its fronts lie over the cage's outer ribs): from the breast's middle to the first angle the skin lies on the jacket's own round, and from there it sinks to `skinInM` at the second, so that a front that covers ribs lies over them and no rib stands through it
                skin_in = lambda a: JD['skinInM'] * (1.0 if not SF else max(0.0, min(1.0, (abs(math.degrees(wrap(a))) - SF[0]) / (SF[1] - SF[0]))))
                on.add([shell(t_of(i), ang(t_of(i), k), -skin_in(ang(t_of(i), k))) for i in range(cuts + 1) for k in range(m_)], [[i * m_ + k, i * m_ + (k + 1) % m_, (i + 1) * m_ + (k + 1) % m_, (i + 1) * m_ + k] for i in range(cuts) for k in range(m_)], [(0.0, 0.0)] * ((cuts + 1) * m_))
            else: on.add(list(bone.v), [list(f_) for f_ in bone.f], list(bone.uv))
            for sd_ in 'LR': tube(on, [J['hip' + sd_], J['knee' + sd_]], JD['thighM'], 10)
            if JD.get('armM'):   # his upper arms too, which are built after the jacket: no front falls into the place of a sleeve
                for sd_ in 'LR': tube(on, [J['shoulder' + sd_], J['elbow' + sd_]], JD['armM'], 10)
            ground(on, J['pelvis'], JD['seatWideM']); before = cloth.v[vb0:vb0 + nV]
            pin = [i * m_ + k for i in range(cuts + 1) for k in range(m_) if t_of(i) >= JD['heldFrom01'] or abs(wrap(ang(t_of(i), k))) >= math.radians(JD['heldFromDeg'])]
            far_ = drape(cloth, vb0, vb0 + nV, cloth.f[fb0:fb0 + nF], m_, pin, on, JD, AREA['floor_y'] + JD['clearM']); DV = [tuple(cloth.v[vb0 + j][q] - before[j][q] for q in range(3)) for j in range(nV)]
            held_ = set(pin); HELD_IK = [divmod(j, m_) for j in pin]; worn_ = {j - vb0 for f_ in cloth.f[fb0:fb0 + nF] for j in f_}   # the points a face of the jacket holds: those in the open breast are no cloth and count for nothing
            for _ in range(JD.get('smooth', 0)):   # `smooth`: so many times each free point's way is evened out with its four neighbours' on the grid (by `smooth01`): the solver's fine crumple goes, its folds stay, and a sewn piece that follows is not torn
                D2 = list(DV)
                for j in range((cuts + 1) * m_):
                    if j in held_ or j not in worn_: continue
                    i, k = divmod(j, m_); nb = [DV[i2 * m_ + k2 % m_] for i2, k2 in ((i - 1, k), (i + 1, k), (i, k - 1), (i, k + 1)) if 0 <= i2 <= cuts and (i2 * m_ + k2 % m_) in worn_]
                    if not nb: continue
                    D2[j] = tuple(DV[j][q] + JD['smooth01'] * (sum(n_[q] for n_ in nb) / len(nb) - DV[j][q]) for q in range(3))
                DV = D2
            CRM = JD.get('crumple')
            if CRM:   # `crumple` (take 49, S11; the deputy's note n3072: `without folds`; optional): the jacket's body is no smooth shell after its fall: creases run across it, `alongM` apart up the trunk and `acrossM` long round it, each free point moved by up to `M` along the body's own outward way (a ridge out, a crease in, the crease the sharper), least at a held point; a crease's bottom is shut in the look's blue mask by `dark01`. The sewn pieces that follow lie on the creased body
                noise, Vector = G['noise'], G['Vector']
                for j in range((cuts + 1) * m_):
                    if j in held_ or j not in worn_: continue
                    i, k = divmod(j, m_); t_ = t_of(i); a_ = ang(t_, k); p0 = shell(t_, a_, 0.0); p1 = shell(t_, a_, 0.01); nr_ = unit(tuple(p1[q] - p0[q] for q in range(3))); b_ = before[j]
                    w_ = noise.noise(Vector((b_[0] / CRM['acrossM'] + CRM.get('seed', 0) * 5.7, b_[1] / CRM['alongM'], b_[2] / CRM['acrossM']))); rg_ = 1.0 - 2.0 * min(1.0, abs(w_) * CRM.get('sharp', 2.0))   # 1 on a crease's line, -1 between two
                    near_ = min(1.0, min([abs(i - i2) + abs((k - k2 + m_ // 2) % m_ - m_ // 2) for i2, k2 in HELD_IK] or [9]) / CRM.get('easeCells', 3.0)) if CRM.get('easeCells') else 1.0
                    d_ = -CRM['M'] * rg_ * near_; DV[j] = tuple(DV[j][q] + nr_[q] * d_ for q in range(3))
                    if rg_ > 0 and CRM.get('dark01'): c_ = cloth.col[vb0 + j]; cloth.col[vb0 + j] = (c_[0], c_[1], c_[2] * (1.0 - CRM['dark01'] * rg_ * near_))
            if JD.get('smooth', 0) or CRM:
                for j in range(nV): cloth.v[vb0 + j] = tuple(before[j][q] + DV[j][q] for q in range(3))
            def col_of(t, a):   # the column, with its share on to the next, that lies at the angle `a` on the ring at `t`
                a = wrap(a)
                if not ST8: return ((a - math.pi) / (2 * math.pi) * m_) % m_
                e_ = edge(t); j = abs(a) / e_ * kc if abs(a) <= e_ else kc + (abs(a) - e_) / (math.pi - e_) * (m_ / 2 - kc); return (m_ // 2 + (1 if a >= 0 else -1) * j) % m_
            def moved(t, a):   # how far the cloth went at a share of the trunk's line and an angle round it
                x = max(0.0, min(float(cuts), (t - t0_) / (t1_ - t0_) * cuts)); i0 = min(int(x), cuts - 1); fx = x - i0; out = [0.0, 0.0, 0.0]
                for i_, wi in ((i0, 1.0 - fx), (i0 + 1, fx)):
                    c = col_of(t_of(i_), a); k0 = int(c) % m_; fc = c - int(c)
                    for k_, wk in ((k0, 1.0 - fc), ((k0 + 1) % m_, fc)):
                        for q in range(3): out[q] += wi * wk * DV[i_ * m_ + k_][q]
                return out
            shell0 = shell
            def shell(t, a, proud=0.0): p_ = shell0(t, a, proud); d_ = moved(t, a); return tuple(p_[q] + d_[q] for q in range(3))
            if bowl:
                for j, (t, a) in enumerate(bowl[1]): d_ = moved(t, a); cloth.v[bowl[0] + j] = tuple(cloth.v[bowl[0] + j][q] + d_[q] for q in range(3))
            facts['body']['drape'] = {'points': nV, 'held': len(pin), 'farthestM': round(far_, 4)}
        FR = BD.get('front')
        if FR:   # take 15 (S11): the open jacket's turned-back fronts, its collar and its breast pockets, each a raised piece on the body's own round
            def piece(t0, t1, a0, a1, proud, rows, cols, proud_in=None, proud_of=None, tone=1.0):   # `proud_in`: how far it stands at `a0`, where a front is rolled back; `proud_of`: how far it stands at a share of its length and of its width
                A0 = a0 if callable(a0) else (lambda u, a0=a0: a0); A1 = a1 if callable(a1) else (lambda u, a1=a1: a1)
                if FR.get('fine') and not rough: rows = max(rows, int(round(abs(t1 - t0) / (t1_ - t0_) * cuts))); cols = max(cols, int(round(abs(A1(0.5) - A0(0.5)) / (2 * math.pi) * m_ * 1.5)))   # `fine` (take 37, S11): a piece is cut as finely as the body under it, so that it follows the body's folds as sewn cloth does; with fewer cuts than the folds have waves its edge ran in a zigzag (a working look in the modelling program)   # take 37: a piece's two sides may each be a rule of the share along it (a front that runs along the opening's slanted edge)
                P = [[shell(t0 + (t1 - t0) * i / rows, A0(i / rows) + (A1(i / rows) - A0(i / rows)) * j / cols, (proud_of(i / rows, j / cols) if proud_of else proud if proud_in is None else proud_in + (proud - proud_in) * j / cols)) for j in range(cols + 1)] for i in range(rows + 1)]
                B = [[shell(t0 + (t1 - t0) * i / rows, A0(i / rows) + (A1(i / rows) - A0(i / rows)) * j / cols, 0.0) for j in range(cols + 1)] for i in range(rows + 1)]
                V = [q for row in P for q in row] + [q for row in B for q in row]; nc = cols + 1; nb = (rows + 1) * nc; F = []
                for i in range(rows):
                    for j in range(cols): F.append([i * nc + j, i * nc + j + 1, (i + 1) * nc + j + 1, (i + 1) * nc + j])
                for i in range(rows): F += [[i * nc, (i + 1) * nc, nb + (i + 1) * nc, nb + i * nc], [i * nc + cols, nb + i * nc + cols, nb + (i + 1) * nc + cols, (i + 1) * nc + cols]]
                for j in range(cols): F += [[j, nb + j, nb + j + 1, j + 1], [rows * nc + j, rows * nc + j + 1, nb + rows * nc + j + 1, nb + rows * nc + j]]
                mid = tuple(sum(q[k] for q in V) / len(V) for k in range(3)); G = []
                for q in F:   # each face looks away from the piece's own middle
                    a, b, c = V[q[0]], V[q[1]], V[q[2]]; nr = cross(tuple(b[k] - a[k] for k in range(3)), tuple(c[k] - a[k] for k in range(3))); ce = tuple(sum(V[k_][k] for k_ in q) / len(q) for k in range(3))
                    G.append(q if sum(nr[k] * (ce[k] - mid[k]) for k in range(3)) >= 0 else q[::-1])
                SM = 0.0 if rough else FR.get('seam01', 0.0); edge_ = (OPEN[0], OPEN[1], OPEN[2] * (1.0 - SM))   # `seam01` (take 38, S11): a sewn piece is read by its edge: the points along its rim, and its sides down to the body, stand that much deeper by the look's blue mask, a dark line round a pocket, a flap and a front as a seam's shadow draws it
                rim_ = lambda k_: k_ >= nb or k_ // nc in (0, rows) or k_ % nc in (0, cols); SE = None if rough else FR.get('seamTone01')   # `seamTone01` (take 44, S11; the lead's note n3047, line 1: `a collar, pockets`): the look's blue mask alone darkens a seam by less than half, and in the page's still of take 43 no pocket, flap or collar was read: a piece's rim and its sides are darker by the maker's tone too, by this share; `tone01` of a piece: the whole piece's own tone, as a flap or a collar is turned and catches less light
                tn_ = (lambda q: cloth.tone_at(q) if cloth.tone_at else 1.0); T_ = [tn_(V[k_]) * tone * (1.0 - (SE if rim_(k_) else 0.0)) for k_ in range(len(V))] if (SE or tone != 1.0) else None
                cloth.add(V, G, [(0.5 + q[0] - mid[0], q[1]) for q in V], [edge_ if SM and rim_(k_) else OPEN for k_ in range(len(V))], T_)
            rad = math.radians; lp = FR['lapel']; pieces = 0
            for sg in (1, -1):
                if ST8 and lp.get('alongEdge'):   # take 37 (S11): the turned-back front runs along the opening's own edge, broad at the collar and to a point at its foot
                    le = lambda u, sg=sg: sg * edge(lp['from01'] + (lp['to01'] - lp['from01']) * u)
                    piece(lp['from01'], lp['to01'], le, lambda u, sg=sg: le(u) + sg * rad(lp['toDeg'] - lp['fromDeg']) * (lp['foot01'] + (1.0 - lp['foot01']) * u ** lp['taper']), lp['proudM'], 3 if rough else 12, 1 if rough else 3, proud_in=lp['rollM']); pieces += 1
                else: piece(lp['from01'], lp['to01'], sg * rad(lp['fromDeg']), sg * rad(lp['toDeg']), lp['proudM'], 3 if rough else 8, 1 if rough else 3, proud_in=lp['rollM']); pieces += 1
                for pk in FR['pockets']: piece(pk['from01'], pk['to01'], sg * rad(pk['fromDeg']), sg * rad(pk['toDeg']), pk['proudM'], 1 if rough else 2, 1 if rough else 3, tone=1.0 if rough else pk.get('tone01', 1.0)); pieces += 1
                SKT = FR.get('skirt')
                if SKT:   # take 22 (S11): below the waist the jacket's fronts hang loose and stand off the hips, their hem in waves
                    piece(SKT['from01'], SKT['to01'], sg * rad(SKT['fromDeg']), sg * rad(SKT['toDeg']), 0.0, 2 if rough else 6, 2 if rough else 8, proud_of=lambda u, v, sg=sg: SKT['topM'] + (1.0 - u) ** SKT['fall'] * (SKT['flareM'] + SKT['waveM'] * math.sin(2 * math.pi * SKT['waves'] * v + 1.3 * sg))); pieces += 1
            co = FR['collar']; kk = 6 if rough else 14
            CF = co.get('flat') if CG else None   # `collar.flat` (take 39, S11; the lead's note n3047, line 1: `a collar`): the collar is no roll round the neck: a flat band of cloth turned down over the jacket's shoulders, and at each front a point that hangs down along the opening's edge; its lower rim stands off the jacket, as a turned-down collar does
            if CF:
                for sg in (1, -1):
                    le = lambda u, sg=sg: sg * edge(min(CG['to01'], CF['from01'] + (CF['to01'] - CF['from01']) * u))
                    def far(u, sg=sg, le=le): w_ = max(0.0, min(1.0, (u - CF['band01']) / CF['edge01'])); return (1.0 - w_) * (le(u) + sg * rad(CF['pointDeg'] * min(1.0, u / CF['band01']))) + w_ * sg * rad(co['halfDeg'])
                    piece(CF['from01'], CF['to01'], le, far, 0.0, 3 if rough else 14, 3 if rough else 18, proud_of=lambda u, v: CF['proudM'] * (1.0 - CF['in01'] * u), tone=1.0 if rough else CF.get('tone01', 1.0)); pieces += 1
            else: tube(cloth, [shell(co['at01'] - co['dip01'] * abs(2 * k / kk - 1), math.pi - rad(co['halfDeg']) * (2 * k / kk - 1), co['M'] * 0.6) for k in range(kk + 1)], co['M'], 4 if rough else 8)
            BT = None if rough else FR.get('buttons')   # `buttons` (take 44, S11): S11's jacket is read as a jacket by its dark buttons too: one on each pocket's flap and a row down one front's edge; each a low dark disc on the cloth, laid on the body's own round so that it goes with the cloth under it
            if BT:
                spots = [(t_, rad(BT['edgeDeg']) + edge(t_), 0.0) for t_ in BT.get('front01', ())] + [(t_, sg * rad(d_), BT.get('onFlapM', 0.0)) for sg in (1, -1) for t_, d_ in BT.get('flaps', ())]   # `onFlapM` (take 46): a flap's button lies on the flap, which stands this far off the body; without it the disc lay under its own flap and was not seen (a working look in the modelling program)
                for t_, a_, up_ in spots:
                    c_ = shell(t_, a_, up_); e1 = way(c_, shell(t_ + 0.01, a_, up_)); e2 = way(c_, shell(t_, a_ + 0.02, up_)); nr = unit(cross(e1, e2)); out_ = shell(t_, a_, up_ + 0.01)
                    if sum(nr[q] * (out_[q] - c_[q]) for q in range(3)) < 0: nr = tuple(-x for x in nr)
                    e2 = cross(nr, e1); kb = BT['sides']; ring = lambda r_, h_: [tuple(c_[q] + nr[q] * h_ + (e1[q] * math.cos(2 * math.pi * k_ / kb) + e2[q] * math.sin(2 * math.pi * k_ / kb)) * r_ for q in range(3)) for k_ in range(kb)]
                    V = ring(BT['rM'], -0.002) + ring(BT['rM'], BT['proudM']) + ring(BT['rM'] * 0.6, BT['proudM'] * 1.15) + [tuple(c_[q] + nr[q] * BT['proudM'] * 0.8 for q in range(3))]
                    F = [[k_, (k_ + 1) % kb, kb + (k_ + 1) % kb, kb + k_] for k_ in range(kb)] + [[kb + k_, kb + (k_ + 1) % kb, 2 * kb + (k_ + 1) % kb, 2 * kb + k_] for k_ in range(kb)] + [[2 * kb + k_, 2 * kb + (k_ + 1) % kb, 3 * kb] for k_ in range(kb)]
                    cloth.add(V, F, [(0.5 + q[0] - c_[0], q[1]) for q in V], [OPEN] * len(V), [BT['tone']] * len(V))
                facts['jacketFront'] = {'pieces': pieces, 'buttons': len(spots)}
            else: facts['jacketFront'] = {'pieces': pieces}
    tube(bone, [J['chest'], J['skull']], K['neckM'], n); SK = K.get('skull')
    NK = K.get('neck')
    if NK:   # take 20 (S11): the neck is no rod: the bones of the neck stand one on another between the collar and the skull, each a round knob
        for k in range(NK['count']): knob(part_way_(J['chest'], J['skull'], NK['from01'] + (1.0 - NK['from01']) * (k + 0.5) / NK['count']), NK['M'])
    if not SK: lathe(bone, J['skull'], local(K['skullLean'], origin=False), K['skullProfile'], n if rough else n * 2, smooth=True)
    else:   # take 8: the skull as one shape, a ball drawn out by a field of its ways: the brain case, the face down to the chin, the hollows of the eyes and the nose, the cheekbones, the line of the teeth
        sa = unit(local(K['skullLean'], origin=False)); turn = math.radians(SK['turnDeg']); look = local((math.sin(turn), 0.0, math.cos(turn)), origin=False)
        d_ = sum(look[i] * sa[i] for i in range(3)); fw = unit(tuple(look[i] - d_ * sa[i] for i in range(3))); rt = cross(sa, fw); R = SK['radiusM']
        c = tuple(J['skull'][i] + sa[i] * SK['upM'] for i in range(3)); nl, nm = SK['roughCuts'] if rough else SK['cuts']
        def far(x, y, z, e, s, sy=None):   # how far a way lies from the way `e`, in widths: `s` across and toward the face, `sy` up
            m = math.sqrt(sum(v * v for v in e)); return ((x - e[0] / m) ** 2 + (z - e[2] / m) ** 2) / (s * s) + (y - e[1] / m) ** 2 / ((sy or s) ** 2)
        def near(x, y, z, e, s, p=1.0, sy=None): return math.exp(-far(x, y, z, e, s, sy) ** p)
        cut = SK.get('sharp', 1.0); nw = SK['noseWide']; nwx, nwy = nw if isinstance(nw, list) else (nw, nw); ew = SK['eyeWide']; ewx, ewy = ew if isinstance(ew, list) else (ew, ew)   # take 17: a hollow with a flat floor and a steep wall, the nose's taller than wide
        RO, SU = SK.get('rough'), SK.get('sutures')
        def field(x, y, z):   # x across, y up, z toward the face: how far the bone stands from the middle, as a share of the radius, and how open its skin lies
            b, dn, f = max(0.0, -z), max(0.0, -y), max(0.0, z)
            r = 1.0 - SK['narrow01'] * x * x + SK['back01'] * b * b * (1.0 - abs(y)) - SK['tuck01'] * dn * b
            r += SK['face01'] * near(x, y, z, SK['chinAt'], SK['faceWide'])
            eye = near(abs(x), y, z, SK['eyeAt'], ewx, cut, ewy); nose = near(x, y, z, SK['noseAt'], nwx, cut, nwy)
            if 'rim01' in SK: r += SK['rim01'] * math.exp(-((math.sqrt(far(abs(x), y, z, SK['eyeAt'], ewx, ewy)) - 1.0) / SK['rimWide']) ** 2)   # take 17: the bone stands up round each eye's hollow
            for ex, ey, ez, wide, by in SK.get('more', []): r += by * near(abs(x), y, z, (ex, ey, ez), wide)   # take 17: more of the bone's rises and falls, each a way, a width and a share of the radius, the same on both sides
            if 'hollow01' in SK: r -= SK['hollow01'] * near(abs(x), y, z, SK['hollowAt'], SK['hollowWide'])   # take 17: the cheek falls in under its bone, above the jaw
            teeth = math.exp(-((y - SK['teethAt']) / SK['teethWide']) ** 2) * (1.0 if f > 0.15 and abs(x) < SK['teethAcross'] else 0.0)
            r += SK['brow01'] * math.exp(-((y - SK['browAt']) / 0.08) ** 2) * f * f * math.exp(-(x / 0.6) ** 2) + SK['cheek01'] * near(abs(x), y, z, SK['cheekAt'], 0.2)
            r -= SK['eye01'] * eye + SK['nose01'] * nose + SK['teeth01'] * teeth + SK['temple01'] * near(abs(x), y, z, SK['templeAt'], 0.25)
            line = 0.0
            if RO: r += RO['by01'] * G['noise'].noise(G['Vector']((x / RO['scale'] + 3.1, y / RO['scale'], z / RO['scale']))) * (1.0 - min(1.0, eye + nose))   # `rough` (take 38, S11; the lead's note n3047, line 2: `the skull smooth as a toy`): old bone is no smooth ball: it rises and falls a little all over, outside the hollows
            if SU and y > SU['fromUp']:   # `sutures` (take 38): the seams of the brain case, thin wavering dark lines cut a little into the bone: one from the brow over the crown to the back, one across the crown from side to side, and one low round the back
                wv = lambda t: SU['wave'] * (math.sin(SU['waves'] * t) + 0.5 * math.sin(2.3 * SU['waves'] * t + 1.0))
                line = max(math.exp(-((x - wv(z)) / SU['wide']) ** 2) * (1.0 if z < SU['crossAt'] else 0.0), math.exp(-((z - SU['crossAt'] - wv(x) + SU['sweep'] * x * x) / SU['wide']) ** 2), math.exp(-((z - SU['backAt'] - wv(x) - SU['sweep'] * x * x) / SU['wide']) ** 2)) * min(1.0, (y - SU['fromUp']) / 0.1)
                r -= SU['cut01'] * line
            if 'pinch01' in SK: r -= SK['pinch01'] * min(1.0, max(0.0, (-y - SK['pinchFrom']) / SK['pinchOver'])) * abs(x) ** 1.5 * min(1.0, max(0.0, (z + 0.1) / 0.3))   # the near builder's take 3 of the skeleton (S11; the lead's word of 6:15 PM MT, Dec 8, 2026: `the skull as form`): under the cheekbones the face is far narrower than the brain case: the bone is drawn in at both sides, from `pinchFrom` down over `pinchOver`, the more the further to the side, in front only
            if 'floor01' in SK and y < 0 and r * -y > SK['floor01']: r = SK['floor01'] / -y   # take 3: the skull ends flat under the upper jaw, that share of the radius under its middle; the lower jaw is a bone of its own, below (`jaw`)
            return r, max(0.0, min(1.0, 1.0 - 1.7 * eye - 1.7 * nose - 0.8 * teeth - (SU['dark01'] * line if SU else 0.0)))
        PL = SK.get('plain'); keep_tone_at = bone.tone_at; first_of_skull = len(bone.v)
        if PL: bone.tone_at = lambda p, PL=PL: PL['base'] * (1.0 - (1.0 - PL['dark']) * max(0.0, min(1.0, 0.5 + 0.5 * G['noise'].noise(G['Vector']((p[0] / PL['scaleM'] + 5.3, p[1] / PL['scaleM'], p[2] / PL['scaleM']))))))   # `plain` (take 3; the lead: `no spots on a ball`): the skull, its teeth and its jaw take no stain's spots: one tone, a little darker in broad faint patches `scaleM` wide; the sheet keeps the bone's pits and cracks
        V, UV, M, F_, SKD = [], [], [], [], []
        for i in range(nl + 1):
            th = math.pi * i / nl
            for j in range(nm):
                ph = 2 * math.pi * j / nm; x, y, z = math.sin(th) * math.sin(ph), math.cos(th), math.sin(th) * math.cos(ph); r, o = field(x, y, z)
                V.append(tuple(c[k] + R * r * (x * rt[k] + y * sa[k] + z * fw[k]) for k in range(3))); UV.append((R * ph, R * th)); M.append((0.0, 0.0, o)); SKD.append((x, y, z))
                if i in (0, nl): break   # one point at each end
        ring = lambda i: 0 if i == 0 else 1 + (i - 1) * nm   # the first point of a ring
        for i in range(nl):
            for j in range(nm):
                j1 = (j + 1) % nm
                if i == 0: F_.append([0, ring(1) + j, ring(1) + j1])
                elif i == nl - 1: F_.append([ring(i) + j1, ring(i) + j, ring(nl)])
                else: F_.append([ring(i) + j, ring(i + 1) + j, ring(i + 1) + j1, ring(i) + j1])
        a_, b_, c_ = (V[k] for k in F_[nm][:3]); nrm = cross(tuple(b_[k] - a_[k] for k in range(3)), tuple(c_[k] - a_[k] for k in range(3)))
        if sum(nrm[k] * (a_[k] - c[k]) for k in range(3)) < 0: F_ = [q[::-1] for q in F_]   # wound so that it looks outward
        PK = SK.get('pockets'); pockets = []
        # `pockets` (take 41, S11; the lead's note n3047, line 2: `deep sockets, a nose hole`): a socket is a hole in the bone and no dent of its skin. The skin is cut open along the hollow's
        # outline (the points next to the cut are set onto the outline, so that it runs smooth), and behind the hole stands a dark pocket of its own: from every stretch of the outline a face runs
        # to one point that lies `inM` behind the hole and `downM` under it, by the skull's own up. So every face the eye sees through the hole looks down or to the side, away from the light
        # over the skull, and the pocket's lower faces fall away behind the lower rim. Why: the page's still of take 40 showed pale streaked smears in both sockets and the nose hole; a working
        # look with its lamp over the skull showed the cause: whatever in a dent looks up gives back the lamp's glance, however dark its tone, and a dent of a skin cannot undercut.
        for which, pk_way, wx, wy in ((('eye', SK['eyeAt'], ewx, ewy), ('nose', SK['noseAt'], nwx, nwy)) if PK else ()):
            pk_ = PK.get(which); pk_m = math.sqrt(sum(v * v for v in pk_way))
            for sx in ((1.0, -1.0) if which == 'eye' else (1.0,)) if pk_ else ():
                pk_e = (sx * pk_way[0] / pk_m, pk_way[1] / pk_m, pk_way[2] / pk_m); fr = lambda pk_q, pk_e=pk_e: ((pk_q[0] - pk_e[0]) ** 2 + (pk_q[2] - pk_e[2]) ** 2) / (wx * wx) + (pk_q[1] - pk_e[1]) ** 2 / (wy * wy)
                ins = [fr(pk_q) < 1.0 for pk_q in SKD]; gone = [f for f in F_ if all(ins[i] for i in f)]
                if not gone: continue
                F_ = [f for f in F_ if not all(ins[i] for i in f)]; had = {(f[k], f[(k + 1) % len(f)]) for f in gone for k in range(len(f))}; pk_rim = [(a_, b_) for a_, b_ in had if (b_, a_) not in had]
                for i in {i for f in F_ for i in f if ins[i]}:   # onto the outline
                    pk_q = SKD[i]
                    for _ in range(3): pk_k = 1.0 / math.sqrt(max(fr(pk_q), 1e-9)); pk_q = unit(tuple(pk_e[j] + (pk_q[j] - pk_e[j]) * pk_k for j in range(3)))
                    r, o = field(*pk_q); SKD[i] = pk_q; M[i] = (0.0, 0.0, o); V[i] = tuple(c[k] + R * r * (pk_q[0] * rt[k] + pk_q[1] * sa[k] + pk_q[2] * fw[k]) for k in range(3))
                on_rim = sorted({i for ed in pk_rim for i in ed}); pk_mid = tuple(sum(V[i][k] for i in on_rim) / len(on_rim) for k in range(3))
                apex = tuple(pk_mid[k] - pk_['inM'] * (pk_e[0] * rt[k] + pk_e[1] * sa[k] + pk_e[2] * fw[k]) - pk_['downM'] * sa[k] for k in range(3)); pk_at = {i: n_ for n_, i in enumerate(on_rim)}
                pockets.append(([V[i] for i in on_rim] + [apex], [[pk_at[a_], pk_at[b_], len(on_rim)] for a_, b_ in pk_rim], [UV[i] for i in on_rim] + [UV[on_rim[0]]]))
        if pockets:   # the points of the cut-out skin go with it
            used = sorted({i for f in F_ for i in f}); new = {i: n_ for n_, i in enumerate(used)}; V, UV, M = [V[i] for i in used], [UV[i] for i in used], [M[i] for i in used]; F_ = [[new[i] for i in f] for f in F_]
        if 'dark01' in SK: bone.add(V, F_, UV, M, [(bone.tone_at(v) if bone.tone_at else 1.0) * SK.get('tone01', 1.0) * (1.0 - SK['dark01'] * (1.0 - m[2])) for v, m in zip(V, M)])   # take 33 (S11): the hollows of the eyes and the nose are dark holes: the maker's tone falls with the skin's openness, point by point
        else: bone.add(V, F_, UV, M)
        for pv, pf, puv in pockets: bone.add(pv, pf, puv, [(0.0, 0.0, 0.0)] * len(pv), [(bone.tone_at(v) if bone.tone_at else 1.0) * SK.get('tone01', 1.0) * (1.0 - SK.get('dark01', 0.0)) for v in pv] if 'dark01' in SK else None)
        facts['skull'] = {'cuts': [nl, nm], 'radiusM': R}
        if pockets: facts['skull']['pockets'] = len(pockets)
        TE = SK.get('teeth')
        if TE and not SK.get('jaw'):   # take 17: the teeth, each a peg of its own on the bone, an upper row and a lower one with the dark line of the bite between them
            def on(y, ph, proud):
                q = math.sqrt(max(0.0, 1.0 - y * y)); x, z = q * math.sin(ph), q * math.cos(ph); r = field(x, y, z)[0]
                return tuple(c[k] + (R * r + proud) * (x * rt[k] + y * sa[k] + z * fw[k]) for k in range(3))
            tm = TE['roughCount'] if rough else TE['count']
            for k in range(tm):
                ph = math.radians(TE['acrossDeg']) * (2 * (k + 0.5) / tm - 1)
                for (y0, y1), root in ((TE['upper'], 0), (TE['lower'], 1)):   # a peg from its root in the bone to its flat biting end
                    ends = [on(y0, ph, TE['proudM']), on(y1, ph, TE['proudM'])]; a_, b_ = ends[root], ends[1 - root]; ln = dist(a_, b_)
                    lathe(bone, a_, way(a_, b_), [(0.0, TE['M'] * 0.75), (ln * 0.35, TE['M']), (ln, TE['M'] * 0.9)], TE['roughSides'] if rough else TE['sides'], smooth=True)
            facts['skull']['teeth'] = 2 * tm
        JW = SK.get('jaw')
        def jaw_of():   # in a room of its own, so that none of its names reaches the lines below
            # `jaw` (the near builder's take 3 of the skeleton, S11; the lead's word of 6:15 PM MT, Dec 8, 2026: `the skull as form (sockets, nose opening, cheek bones, jaw and teeth cut in; no spots on a ball)`):
            # the lower jaw is a bone of its own under the skull's flat end: a flat bar that runs from one hinge down its upright plate to the jaw's corner, forward round the chin and back up to the
            # other hinge (`path`: degrees round the skull's up from the face's middle, height, distance from the up as a share of the upper teeth's, half its tall side, half its thin side, and how far
            # its tall side lies forward (1) or up (0); all but the degrees in radii), swung open by `openDeg` about the line through both hinges (`hinge`: height and forward). The upper teeth hang as
            # single pegs from the edge of the upper jaw, the lower ones stand on the bar; behind them stands a dark face (`dark`), so that the open mouth is dark and nothing behind shows through.
            to_w = lambda q: tuple(c[k] + R * (q[0] * rt[k] + q[1] * sa[k] + q[2] * fw[k]) for k in range(3))
            def rim_at(ph):   # the edge of the upper jaw at the angle `ph` round the skull's up, in the skull's own measure
                y = -0.3
                while y > -0.99:
                    q = math.sqrt(1.0 - y * y); x, z = q * math.sin(ph), q * math.cos(ph); r = field(x, y, z)[0]
                    if r * -y >= SK.get('floor01', 0.93) - JW['rootUp01']: break
                    y -= 0.01
                return (r * x, r * y, r * z)
            tm = TE['roughCount'] if rough else TE['count']; ts = TE['roughSides'] if rough else TE['sides']; tl = JW['toothLong01']
            def peg(a_, b_):
                a_, b_ = to_w(a_), to_w(b_); ln = dist(a_, b_); lathe(bone, a_, way(a_, b_), [(0.0, TE['M'] * 0.75), (ln * 0.35, TE['M']), (ln, TE['M'] * 0.9)], ts, smooth=True)
            for k in range(tm):   # the upper teeth
                q = rim_at(math.radians(TE['acrossDeg']) * (2 * (k + 0.5) / tm - 1)); peg(q, (q[0], q[1] - tl, q[2]))
            front = rim_at(0.0); f0 = math.sqrt(front[0] ** 2 + front[2] ** 2) - JW['behind01']
            CT = [(dg, y, rd * f0, th, tn, bl) for dg, y, rd, th, tn, bl in JW['path']]; full = CT + [(-dg, y, rd, th, tn, bl) for dg, y, rd, th, tn, bl in reversed(CT[:-1])]
            cr = lambda p0, p1, p2, p3, t: tuple(0.5 * (2 * p1[i] + (p2[i] - p0[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t * t + (3 * p1[i] - p0[i] - 3 * p2[i] + p3[i]) * t ** 3) for i in range(6))
            sub = JW['roughCuts'] if rough else JW['cuts']; P6 = []
            for i in range(len(full) - 1):
                for s_ in range(sub): P6.append(cr(full[max(i - 1, 0)], full[i], full[i + 1], full[min(i + 2, len(full) - 1)], s_ / sub))
            P6.append(full[-1]); oa = math.radians(JW['openDeg']); hy, hz = JW['hinge']
            def swing(q): y_, z_ = q[1] - hy, q[2] - hz; return (q[0], hy + y_ * math.cos(oa) - z_ * math.sin(oa), hz + y_ * math.sin(oa) + z_ * math.cos(oa))
            loc = [(rd * math.sin(math.radians(dg)), y, rd * math.cos(math.radians(dg))) for dg, y, rd, th, tn, bl in P6]; js = JW['roughSides'] if rough else JW['sides']; Vj, Fj, UVj = [], [], []; run = 0.0
            for i, (dg, y, rd, th, tn, bl) in enumerate(P6):
                a_, b_ = loc[max(i - 1, 0)], loc[min(i + 1, len(loc) - 1)]; d = unit(tuple(b_[k] - a_[k] for k in range(3))); t_ = (0.0, 1.0 - bl, bl); dt = sum(t_[k] * d[k] for k in range(3)); t_ = unit(tuple(t_[k] - dt * d[k] for k in range(3))); n_ = cross(d, t_)
                if i: run += R * math.sqrt(sum((loc[i][k] - loc[i - 1][k]) ** 2 for k in range(3)))
                for k in range(js):
                    an = 2 * math.pi * k / js; Vj.append(to_w(swing(tuple(loc[i][j] + n_[j] * tn * math.cos(an) + t_[j] * th * math.sin(an) for j in range(3))))); UVj.append((R * (th + tn) * 3.0 * k / js, run))
            for i in range(len(P6) - 1):
                for k in range(js): k1 = (k + 1) % js; Fj.append([i * js + k, i * js + k1, (i + 1) * js + k1, (i + 1) * js + k])
            for i, turned in ((0, True), (len(P6) - 1, False)):   # both ends shut, each by a fan of three-cornered faces round its middle
                Vj.append(tuple(sum(Vj[i * js + k][j] for k in range(js)) / js for j in range(3))); UVj.append(UVj[i * js])
                for k in range(js): k1 = (k + 1) % js; Fj.append([i * js + k1, i * js + k, len(Vj) - 1] if turned else [i * js + k, i * js + k1, len(Vj) - 1])
            mid = len(P6) // 2; q0, q1, q2 = (Vj[i_] for i_ in Fj[mid * js][:3]); nrm = cross(tuple(q1[k] - q0[k] for k in range(3)), tuple(q2[k] - q0[k] for k in range(3))); cm = tuple(sum(Vj[mid * js + k][j] for k in range(js)) / js for j in range(3))
            if sum(nrm[k] * (q0[k] - cm[k]) for k in range(3)) < 0: Fj = [f_[::-1] for f_ in Fj]   # wound so that it looks outward
            bone.add(Vj, Fj, UVj, [OPEN] * len(Vj))
            def jaw_at(dg):   # the bar at an angle between two of its named places
                for p0, p1 in zip(CT, CT[1:]):
                    if p1[0] <= abs(dg) <= p0[0]: f_ = (p0[0] - abs(dg)) / max(p0[0] - p1[0], 1e-9); return [p0[i] + (p1[i] - p0[i]) * f_ for i in range(1, 6)]
                return list(CT[-1][1:])
            for k in range(tm):   # the lower teeth
                dg = TE['acrossDeg'] * (2 * (k + 0.5) / tm - 1); y, rd, th, tn, bl = jaw_at(dg); s_, c_ = math.sin(math.radians(dg)), math.cos(math.radians(dg))
                peg(swing((rd * s_, y + th * 0.8, rd * c_)), swing((rd * s_, y + th + tl, rd * c_)))
            DK = JW.get('dark')
            if DK:
                first_dark = len(bone.v); zq, hw = DK['at01'], DK['half01']
                flat(bone, [to_w((-hw, DK['top01'], zq)), to_w((hw, DK['top01'], zq)), to_w((hw, DK['foot01'], zq)), to_w((-hw, DK['foot01'], zq))], to_w((0.0, DK['top01'], zq - 0.3)), mask=HOLLOW)
                bone.tone += [None] * (len(bone.v) - len(bone.tone))
                for i_ in range(first_dark, len(bone.v)): bone.tone[i_] = DK['tone']
            facts['skull']['jaw'] = {'rings': len(P6), 'sides': js, 'openDeg': JW['openDeg']}; facts['skull']['teeth'] = 2 * tm
        if JW and TE: jaw_of()
        if PL:   # every point of the skull, its teeth and its jaw that was given no tone takes the skull's own; the other bones keep the stain's rule
            bone.tone += [None] * (len(bone.v) - len(bone.tone))
            for i_ in range(first_of_skull, len(bone.v)):
                if bone.tone[i_] is None: bone.tone[i_] = bone.tone_at(bone.v[i_]) * SK.get('tone01', 1.0)
            bone.tone_at = keep_tone_at
    F = K.get('face')
    if F:   # take 2 of the skeleton: the bones of the face over the turned skull, and the ribs in the open jacket
        dot = lambda a, b: sum(a[i] * b[i] for i in range(3)); out = local((0.0, 0.0, 1.0), origin=False)
        def frame_of(axis, to=None): to = to or out; fw = unit(tuple(to[i] - dot(to, axis) * axis[i] for i in range(3))); return fw, cross(axis, fw)
        def arc(o, axis, up, r, half_deg, rad, droop=0.0, m=7, to=None):
            fw, sd = frame_of(axis, to); pts = []
            for k in range(m):
                a = math.radians(half_deg) * (2 * k / (m - 1) - 1); h = up - droop * math.cos(a)
                pts.append(tuple(o[i] + axis[i] * h + (fw[i] * math.cos(a) + sd[i] * math.sin(a)) * r for i in range(3)))
            tube(bone, pts, rad, 4 if rough else 5)
        sa = unit(local(K['skullLean'], origin=False))
        turn = math.radians(F.get('turnDeg', 0.0)); look = local((math.sin(turn), 0.0, math.cos(turn)), origin=False)   # take 7: the face turned toward the passage, as S11 has it toward the camera
        for up, r, half, rad in (() if SK else F['arcs']): arc(J['skull'], sa, up, r, half, rad, to=look)
        fw, sd = frame_of(sa, look)
        for name, angles in (('eyes', (-1, 1)), ('noseHole', (0,))):   # take 7: the hollows of the eyes and the nose, flat rounds that stand deep by the look's blue mask
            E = F.get(name)
            for sg in angles if E and not SK else ():
                a = math.radians(E.get('deg', 0.0)) * sg; nrm = tuple(fw[i] * math.cos(a) + sd[i] * math.sin(a) for i in range(3))
                disc(bone, tuple(J['skull'][i] + sa[i] * E['up'] + nrm[i] * E['r'] for i in range(3)), nrm, sa, E['M'], E.get('sides', 8), mask=HOLLOW)
        (u0, r0), (u1, r1) = F['nose']
        if not SK: tube(bone, [tuple(J['skull'][i] + sa[i] * u + fw[i] * r for i in range(3)) for u, r in ((u0, r0), (u1, r1))], F['noseM'], 4)
        ta = way(J['pelvis'], J['chest']); R = K['torso']
        def girth(t):
            for (t0, a), (t1, b) in zip(R, R[1:]):
                if t0 <= t <= t1: return a + (b - a) * (t - t0) / max(t1 - t0, 1e-9)
            return R[-1][1]
        rb = F['ribs']
        caged = bool(BD and BD.get('cage'))   # take 17: the cage has ribs, a breastbone and a dark of its own
        for k in range(0 if caged else rb['count']):
            t = rb['from01'] + (rb['to01'] - rb['from01']) * k / (rb['count'] - 1)
            if not BD: arc(J['pelvis'], ta, t * L, girth(t) + rb['proudM'], rb['halfDeg'], rb['M'], droop=rb['droopM'])
            else: tube(bone, [shell(t - rb['droopM'] * math.cos(a) / L, a, rb['proudM']) for a in (math.radians(rb['halfDeg']) * (2 * j / 8 - 1) for j in range(9))], rb['M'], 4 if rough else 5)   # on the body's own round
        fw, sd = frame_of(ta)
        C = F.get('chest')
        if C and not caged:   # take 7: the dark of the open jacket behind the ribs, a skin just over the jacket's turned shape that stands deep by the look's blue mask
            at_ = (lambda t, a: shell(t, a, C['proudM'])) if BD else (lambda t, a: tuple(J['pelvis'][i] + ta[i] * t * L + (fw[i] * math.cos(a) + sd[i] * math.sin(a)) * (girth(t) + C['proudM']) for i in range(3)))
            ts = [C['from01'] + (C['to01'] - C['from01']) * k / C['rows'] for k in range(C['rows'] + 1)]; aa = [math.radians(C['halfDeg']) * (2 * k / C['cols'] - 1) for k in range(C['cols'] + 1)]
            for t0, t1 in zip(ts, ts[1:]):
                for a0, a1 in zip(aa, aa[1:]): flat(cloth, [at_(t0, a0), at_(t0, a1), at_(t1, a1), at_(t1, a0)], tuple(J['pelvis'][i] + ta[i] * (t0 + t1) / 2 * L for i in range(3)), mask=HOLLOW)
        if not caged: tube(bone, [(shell(t - rb['droopM'] / L, 0.0, rb['proudM'] + rb['M']) if BD else tuple(J['pelvis'][i] + ta[i] * (t * L - rb['droopM']) + fw[i] * (girth(t) + rb['proudM'] + rb['M']) for i in range(3))) for t in (rb['from01'] + 0.12, (rb['from01'] + rb['to01']) / 2 + 0.06, rb['to01'])], rb['breastM'], 4)
        facts['skeletonFace'] = {'arcs': len(F['arcs']), 'ribs': rb['count']}
    FO = K.get('folds')
    def clothes(pts, r, key, bones=None):   # take 15: a sleeve or a trouser leg is no smooth pipe: its girth swells and draws in along its way, and it sags a little off its line
        if not FO: tube(cloth, pts, r, n); return
        rnd = random.Random(FO['seed'] + sum(ord(c) for c in key)); ph = [rnd.uniform(0, 2 * math.pi) for _ in range(4)]; step = FO['stepM'] * (2.5 if rough else 1.0); Q = []; run = 0.0
        DP = None if rough or not bones else FO.get('drape')   # `folds.drape` (take 42): the cloth is let fall onto the limb's bones (`drape`, above); the smaller set keeps the soft folds alone, as before
        CR = None if rough or DP else FO.get('creases')   # take 24 (S11): sharp creases round a sleeve and a trouser leg, drawn in only, gathered at the elbow and the knee; the smaller set keeps the soft folds alone
        n_ = DP['sides'] if DP else CR.get('sides', n) if CR else n
        if DP: step = min(step, DP['stepM'])
        if CR: step = min(step, CR['stepM']); cph = [(rnd.uniform(0, math.pi), rnd.uniform(0, 2 * math.pi)) for _ in CR['pitchM']]; bends = []
        for a, b in zip(pts, pts[1:]):
            m = max(1, int(round(dist(a, b) / step)))
            for k in range(m): Q.append((part_way(a, b, k / m), run + dist(a, b) * k / m))
            run += dist(a, b)
            if CR: bends.append(run)
        Q.append((pts[-1], run)); rings = []
        LP = FO.get('limp')   # take 25 (S11): empty cloth hangs on a bone: its bends are round, and where the limb lies along the ground it is flatter than it is wide and hangs under its line
        if LP:
            def eased(i):
                wnd = min(LP['roundM'], Q[i][1], run - Q[i][1]); near_ = [q_ for q_, s2 in Q if abs(s2 - Q[i][1]) <= wnd + 1e-9]
                return tuple(sum(q_[a_] for q_ in near_) / len(near_) for a_ in range(3))
            Q = [(eased(i), Q[i][1]) for i in range(len(Q))]
        # `creases.ridges` (take 38, S11; the lead's note n3047, line 1): the cloth is drawn in nearly everywhere and stands at its full girth only along narrow lines: folds that stand up as ridges on slack cloth, in the place of narrow valleys cut into a full tube; a ridge has a sharp top (the cloth falls away from it at once, the faster the larger `sharp`)
        def crease(s_, k):   # metres drawn in at this place: each family a row of sharp valleys that winds round the limb, deeper near a bend; each valley runs only part of the way round, and that part wanders along the limb
            near = 1.0 + CR['bunch'] * max((math.exp(-((s_ - sb) / CR['bunchM']) ** 2) for sb in bends[:-1]), default=0.0)
            return CR['M'] * near * sum(sh_ * ((1.0 - (1.0 - abs(math.cos(math.pi * (s_ / pm + tw * k / n_) + c0))) ** CR['sharp']) if CR.get('ridges') else (1.0 - abs(math.sin(math.pi * (s_ / pm + tw * k / n_) + c0))) ** CR['sharp']) * (0.5 + 0.5 * math.sin(2 * math.pi * (k / n_ + s_ / (CR['roundM'] * pm / CR['pitchM'][0])) + c1)) for pm, tw, sh_, (c0, c1) in zip(CR['pitchM'], CR['winds'], CR['share'], cph))
        for i, (q, s_) in enumerate(Q):
            d = unit(tuple(Q[min(i + 1, len(Q) - 1)][0][a] - Q[max(i - 1, 0)][0][a] for a in range(3))); u, w = frame(d); base = len(cloth.v)
            g = r * (1 + FO['amp01'] * (0.6 * math.sin(2 * math.pi * s_ / FO['longM'] + ph[0]) + 0.4 * math.sin(2 * math.pi * s_ / FO['shortM'] + ph[1]))); sag = FO['sagM'] * math.sin(2 * math.pi * s_ / (FO['longM'] * 1.7) + ph[2])
            lev = (1.0 - d[1] * d[1]) if LP and not DP else 0.0; wd = 1.0 + ((LP['wide01'] - 1.0) * lev if LP else 0.0); fl = 1.0 - ((1.0 - LP['flat01']) * max(lev, LP.get('flatAll01', 0.0)) if LP and not DP else 0.0); hang = LP['hangM'] * lev if LP else 0.0
            DR = LP.get('drape01', 0.0) if LP else 0.0; PN = LP.get('pinch01', 0.0) * lev if LP else 0.0   # `drape01`, `pinch01`, `flatAll01` (take 38, S11; the lead's note n3047, line 1: `S11's cloth hangs empty over the bones`): the cloth lies on the bone and hangs under it (its upper side that share of the way down to the bone's own), narrower over the bone than below it; and a part that stands upright is flattened too, as an empty sleeve is
            hang += DR * lev * max(0.0, fl * r - K['boneM'] * K.get('knobTimes', 1.0) - LP.get('clearM', 0.006))   # the cloth clears the knob of a joint too
            RDG = bool(CR and CR.get('ridges')); BM = K['boneM']; KN = BM * (K.get('knobTimes', 1.0) - 1.0)
            # take 38: with `creases.ridges` a crease is cut in along the cloth's own outward line at its whole depth (before: along the round's radius, so that a flattened limb kept only `flat01` of it), and the upper side keeps clear of the bone that lies under it (and, by a bend or an end, of the joint's knob)
            top_ = (hang + BM + 0.003 + KN * max((math.exp(-((s_ - sb) / (2.0 * BM * K.get('knobTimes', 1.0))) ** 2) for sb in [0.0] + bends), default=0.0)) if RDG and LP else 0.0
            def at_ring(k):
                cs = math.cos(2 * math.pi * k / n_); sn = math.sin(2 * math.pi * k / n_); g_ = g * (1 + FO['ridge01'] * math.sin(3 * 2 * math.pi * k / n_ + ph[3] + s_ / FO['shortM'])); c_ = crease(s_, k) if CR else 0.0
                if RDG:
                    x_ = max(0.5 * r, g_ * wd * (1.0 - PN * max(0.0, sn)) - c_) * cs; y_ = max(0.25 * r * fl, g_ * fl - c_) * sn
                    if sn > 0.0: y_ = max(y_, top_ * sn)
                    else: y_ = min(y_, min(0.0, 2.0 * hang - top_) * -sn)   # and the under side keeps clear of the bone and the knob as well (a limb that stands upright has its bone in its middle)
                else: rr_ = max(0.55 * r, g_ - c_); x_ = rr_ * cs * wd * (1.0 - PN * max(0.0, sn)); y_ = rr_ * sn * fl
                P_ = tuple(q[a] + u[a] * sag - w[a] * hang + x_ * u[a] + y_ * w[a] for a in range(3))
                if DP: P_ = tuple(q[a] + x_ * u[a] + y_ * w[a] for a in range(3)); P_ = (P_[0], max(P_[1], seat + 2.5 * DP['clearM']), P_[2]); P_ = tuple(max(P_[a], face + 2.5 * DP['clearM']) if a == ax and sgn > 0 else min(P_[a], face - 2.5 * DP['clearM']) if a == ax else P_[a] for a in range(3))   # it starts as a round tube on the bone's own line, over the seat and before the wall
                if LP and LP.get('overKnobM') is not None:   # `limp.overKnobM` (take 39): no knob of a joint stands through the cloth: a point of the cloth nearer a joint on its way than the knob's radius and this much is moved straight out from the joint to that distance (the cloth's rounded way cuts a bend's corner, so the knob stood through it at a bent knee and elbow, as two pale spots in the working look)
                    RJ = K['boneM'] * K.get('knobTimes', 1.0) + LP['overKnobM']
                    RS = max(K['boneM'], K.get('twoBoneApartM', 0.0) / 2 + K.get('thinBoneM', 0.0)) + LP['overKnobM']   # and no bone between two joints stands through it either (a forearm and a shin are two thin bones side by side)
                    for c_a, c_b in zip(pts, pts[1:]):
                        ab = tuple(c_b[a] - c_a[a] for a in range(3)); f_ = max(0.0, min(1.0, sum((P_[a] - c_a[a]) * ab[a] for a in range(3)) / max(sum(x * x for x in ab), 1e-12))); c_s = tuple(c_a[a] + ab[a] * f_ for a in range(3)); dd = dist(P_, c_s)
                        if dd < RS: P_ = tuple(c_s[a] + (P_[a] - c_s[a]) * RS / max(dd, 1e-9) for a in range(3))
                    for c_j in pts[:-1]:
                        dd = dist(P_, c_j)
                        if dd < RJ: P_ = tuple(c_j[a] + (P_[a] - c_j[a]) * RJ / max(dd, 1e-9) for a in range(3))
                return P_
            cloth.add([at_ring(k) for k in range(n_)], [],
                      [(2 * math.pi * r * k / n_, s_) for k in range(n_)], [(0.0, 0.0, 1.0 - CR['dark01'] * min(1.0, crease(s_, k) / CR['M'])) for k in range(n_)] if CR and CR.get('dark01') else [OPEN] * n_); rings.append(base)   # take 33: a crease's bottom darker by the blue mask (`creases.dark01`)
        f0 = len(cloth.f)
        for i in range(len(rings) - 1):
            for k in range(n_): k1 = (k + 1) % n_; cloth.f.append([rings[i] + k, rings[i] + k1, rings[i + 1] + k1, rings[i + 1] + k])
        facts.setdefault('folds', {})[key] = len(rings)
        if DP:
            on = G['Shape'](); RB = max(K['boneM'], K.get('twoBoneApartM', 0.0) + K.get('thinBoneM', 0.0))
            for c_a, c_b in zip(bones, bones[1:]): tube(on, [c_a, c_b], RB if c_a is not bones[0] else K['boneM'], 10)   # the limb's bones: the upper one a round, the lower two side by side as one round as wide
            for c_j in bones[:-1]: lathe(on, (c_j[0], c_j[1] - K['boneM'] * K.get('knobTimes', 1.0), c_j[2]), (0.0, 1.0, 0.0), [(K['boneM'] * K.get('knobTimes', 1.0) * (1 - math.cos(math.pi * j / 6)), K['boneM'] * K.get('knobTimes', 1.0) * math.sin(math.pi * j / 6)) for j in range(7)], 10, smooth=True)   # and the knob of each joint
            ground(on, bones[1], DP['seatWideM'])
            held = dist(pts[0], pts[1]) + DP['heldPastM']; pin = [i * n_ + k for i, (q_, s_) in enumerate(Q) if s_ <= held for k in range(n_)]
            before_ = list(cloth.v[rings[0]:]); far_ = drape(cloth, rings[0], len(cloth.v), cloth.f[f0:], n_, pin, on, DP, AREA['floor_y'] + DP['clearM'])
            CRL = DP.get('crumple')   # `folds.drape.crumple` (the near builder's take 4 of the skeleton, S11; the lead's word of 7:07 PM MT, Dec 8, 2026: `thin cloth with folds`; optional): a sleeve or a trouser leg is no smooth skin after its fall: folds run round it, `alongM` apart along the limb and `acrossM` long round it, slantwise by `slant` (so that a fold runs down one side of the limb and up the other). The cloth between them stays as it fell. Each free point is moved along its own way out from the middle of its ring: on a fold's line out by `M`, with a sharp top (the cloth falls away from it at once, the faster the larger `sharp`: a pinched fold of thin cloth), on a crease's line (a second pattern, between the folds) in by `in01` of `M` (so that no bone comes through), least beside a held ring (`easeRows`); a crease's bottom is shut in the look's blue mask by `dark01`. No point ends under the floor. No point and no face is added
            if CRL:
                noise, Vector = G['noise'], G['Vector']; nR = (len(cloth.v) - rings[0]) // n_; held_rows = sorted({j // n_ for j in pin}); low_ = AREA['floor_y'] + DP['clearM']; off_ = CRL.get('seed', 0) * 5.7 + sum(ord(ch) for ch in str(key)) % 17
                for i in range(min(nR, len(Q))):
                    if i in held_rows: continue
                    ring_ = cloth.v[rings[0] + i * n_:rings[0] + (i + 1) * n_]; cm_ = tuple(sum(p[a] for p in ring_) / n_ for a in range(3)); q_, s_ = Q[i]
                    near_ = min(1.0, min(abs(i - i2) for i2 in held_rows) / CRL.get('easeRows', 4.0)) if held_rows else 1.0
                    for k in range(n_):
                        j = rings[0] + i * n_ + k; b_ = before_[i * n_ + k]; p = cloth.v[j]; o_ = tuple(p[a] - cm_[a] for a in range(3))
                        if sum(c * c for c in o_) < 1e-12: continue
                        nr_ = unit(o_); al_ = (s_ + CRL.get('slant', 0.0) * ((b_[0] - q_[0]) * 0.6 + (b_[1] - q_[1]) * 0.5 + (b_[2] - q_[2]) * 0.62)) / CRL['alongM']
                        w_ = noise.noise(Vector(((b_[0] - q_[0]) / CRL['acrossM'] + off_, (b_[1] - q_[1]) / CRL['acrossM'] + al_, (b_[2] - q_[2]) / CRL['acrossM']))); w2_ = noise.noise(Vector(((b_[0] - q_[0]) / CRL['acrossM'] + off_ + 31.7, (b_[1] - q_[1]) / CRL['acrossM'] + al_, (b_[2] - q_[2]) / CRL['acrossM'] + 11.3)))
                        up_ = max(0.0, 1.0 - abs(w_) * CRL.get('sharp', 2.0)); rg_ = max(0.0, 1.0 - abs(w2_) * CRL.get('sharp', 2.0)) * (1.0 - up_)   # `up_`: 1 on a fold's line; `rg_`: 1 on a crease's line; both 0 on the flat cloth between
                        d_ = CRL['M'] * near_ * (up_ - CRL.get('in01', 0.3) * rg_)
                        cloth.v[j] = (p[0] + nr_[0] * d_, max(low_, p[1] + nr_[1] * d_), p[2] + nr_[2] * d_)
                        if rg_ > 0 and CRL.get('dark01'): c_ = cloth.col[j]; cloth.col[j] = (c_[0], c_[1], c_[2] * (1.0 - CRL['dark01'] * rg_ * near_))
            TR = DP.get('torn')   # `drape.torn`: the cloth's end is no clean ring: past a ragged line, `M` at most from its end and of `waves` waves round it, the cloth is gone
            if TR:
                tph = [rnd.uniform(0, 2 * math.pi) for _ in range(3)]; gone = lambda k: TR['M'] * max(0.0, min(1.0, 0.5 + 0.35 * math.sin(TR['waves'] * 2 * math.pi * k / n_ + tph[0]) + 0.25 * math.sin((2 * TR['waves'] + 1) * 2 * math.pi * k / n_ + tph[1]) + 0.2 * math.sin(7 * 2 * math.pi * k / n_ + tph[2])))
                past = lambda j: Q[(j - rings[0]) // n_][1] > run - gone((j - rings[0]) % n_); keep = []
                for f_ in cloth.f[f0:]:   # a face with one far corner past the line is cut down to a three-cornered one, so that the torn line runs slantwise too and in no square steps
                    if past(f_[0]) or past(f_[1]) or (past(f_[2]) and past(f_[3])): continue
                    keep.append(f_[:2] + [f_[3]] if past(f_[2]) else f_[:3] if past(f_[3]) else f_)
                used = sorted({j for f_ in keep for j in f_}); to = {j: rings[0] + m for m, j in enumerate(used)}
                cloth.v[rings[0]:] = [cloth.v[j] for j in used]; cloth.uv[rings[0]:] = [cloth.uv[j] for j in used]; cloth.col[rings[0]:] = [cloth.col[j] for j in used]; cloth.f[f0:] = [[to[j] for j in f_] for f_ in keep]
            facts.setdefault('drape', {})[key] = {'points': len(cloth.v) - rings[0], 'held': len(pin), 'farthestM': round(far_, 4)}
        RG = None if DP else K.get('rags')
        if RG and len(Q) > 1:   # take 20 (S11): the cloth ends in no clean cuff: torn tongues of it hang on past its end, each of its own length, drooping toward the floor
            q = Q[-1][0]; d = unit(tuple(Q[-1][0][a_] - Q[-2][0][a_] for a_ in range(3))); u, w = frame(d); cnt = RG['roughCount'] if rough else RG['count']
            for k in range(cnt):
                ang = 2 * math.pi * (k + rnd.uniform(-0.3, 0.3)) / cnt; half = math.pi / cnt * rnd.uniform(*RG['wide01']); ln = rnd.uniform(*RG['longM'])
                rim = lambda aa: tuple(q[a_] + r * RG['rim01'] * (math.cos(aa) * u[a_] + math.sin(aa) * w[a_]) - d[a_] * RG['underM'] for a_ in range(3))
                def end(aa, l_): t_ = tuple(q[a_] + r * RG['flare'] * (math.cos(aa) * u[a_] + math.sin(aa) * w[a_]) + d[a_] * l_ for a_ in range(3)); return (t_[0], max(t_[1] - RG['droopM'] * l_ / RG['longM'][1], AREA['floor_y'] + RG['overFloorM']), t_[2])
                flat(cloth, [rim(ang - half), rim(ang + half), end(ang + half * RG['end01'], ln * rnd.uniform(*RG['short01'])), end(ang - half * RG['end01'], ln)], q)   # a tongue with a torn end: its two corners of unlike length
            facts.setdefault('rags', {})[key] = cnt
    part_way = lambda a, b, f: tuple(a[i] + (b[i] - a[i]) * f for i in range(3))   # take 5: the cloth runs on past the elbow and the knee
    for side in 'LR':
        sh, el, ha, hip, kn, an, toe = (J[k + side] for k in ('shoulder', 'elbow', 'hand', 'hip', 'knee', 'ankle', 'toe'))
        clothes([J['chest'], sh, el] + ([part_way(el, ha, K['sleeveLong01'])] if K.get('sleeveLong01') else []), K['sleeveM'], 'sleeve' + side, bones=[sh, el, ha]); pair(el, ha)
        d = way(el, ha); u, w = frame(d)
        HN = K.get('hand')
        if HN:   # take 18 (S11): a hand of bones: from the wrist the bones of the palm spread, and on each a finger of three bones that curls toward the floor, a knob at each joint; the first is the thumb, shorter and wider off
            hd_ = unit(tuple(d[i] * d[1] - (1.0 if i == 1 else 0.0) for i in range(3))) if abs(d[1]) < 0.95 else w; hs_ = cross(d, hd_); nf = len(HN['long01']); low = AREA['floor_y'] + HN['M']; dh = d
            bw = math.radians((HN.get('bendDeg') or {}).get(side, 0.0))   # take 40 (S11: his hand hangs over his raised knee): the wrist bent by this many degrees toward the floor, for the one hand named
            if bw: dh, hd_ = tuple(d[i] * math.cos(bw) + hd_[i] * math.sin(bw) for i in range(3)), tuple(hd_[i] * math.cos(bw) - d[i] * math.sin(bw) for i in range(3))
            for k in range(nf):
                f = math.radians(HN['spreadDeg']) * (k - (nf - 1) / 2) * (1.0 if side == 'L' else -1.0) - (math.radians(HN['thumbDeg']) * (1.0 if side == 'L' else -1.0) if k == 0 else 0.0)
                d0 = tuple(dh[i] * math.cos(f) + hs_[i] * math.sin(f) for i in range(3)); q = tuple(ha[i] + d0[i] * HN['palmM'] * HN['long01'][k] for i in range(3)); pts = [ha, (q[0], max(q[1], low), q[2])]; ang = 0.0
                for ln, cd in zip(HN['bonesM'], HN['curlDeg']):
                    ang += math.radians(cd); dk = tuple(d0[i] * math.cos(ang) + hd_[i] * math.sin(ang) for i in range(3)); q = tuple(pts[-1][i] + dk[i] * ln * HN['long01'][k] for i in range(3)); q = (q[0], max(q[1], low), q[2])
                    tube(bone, [tuple(pts[-1][i] - dk[i] * HN['knobM'] * 0.7 for i in range(3)), tuple(pts[-1][i] + dk[i] * HN['knobM'] * 0.7 for i in range(3))], HN['knobM'], 4); pts.append(q)
                tube(bone, pts, HN['M'], 4)
            facts.setdefault('hands', {})[side] = nf
        for k in range(0 if HN else K['fingers']):
            f = (k - (K['fingers'] - 1) / 2) * 0.3; tip = tuple(ha[i] + (d[i] * math.cos(f) + u[i] * math.sin(f)) * K['fingerLongM'] for i in range(3)); tube(bone, [ha, (tip[0], max(tip[1], AREA['floor_y'] + K['fingerM']), tip[2])], K['fingerM'], 4)
        clothes([J['pelvis'], hip, kn] + ([part_way(kn, an, K['trouserLong01'])] if K.get('trouserLong01') else []), K['trouserM'], 'trouser' + side, bones=[hip, kn, an]); pair(kn, an); FT = K.get('foot')
        if FT:   # take 34 (S11): a foot of bones: a heel at the ankle, from it the bones of the sole spread toward the toes, and on each a toe of short bones that bends on, away from the shin, a knob at each joint
            fd = way(an, toe); lg = way(kn, an); dd = sum(lg[i] * fd[i] for i in range(3)); fh = tuple(lg[i] - fd[i] * dd for i in range(3))
            fh = unit(fh) if sum(c * c for c in fh) > 1e-6 else frame(fd)[1]; fs = cross(fd, fh); nt = len(FT['long01']); low = AREA['floor_y'] + FT['M']; knob(an, FT['heelM'])
            for k in range(nt):
                f = math.radians(FT['spreadDeg']) * (k - (nt - 1) / 2) * (1.0 if side == 'L' else -1.0)
                d0 = tuple(fd[i] * math.cos(f) + fs[i] * math.sin(f) for i in range(3)); q = tuple(an[i] + d0[i] * FT['soleM'] * FT['long01'][k] for i in range(3)); pts = [an, (q[0], max(q[1], low), q[2])]; ang = 0.0
                for ln, cd in zip(FT['bonesM'], FT['curlDeg']):
                    ang += math.radians(cd); dk = tuple(d0[i] * math.cos(ang) + fh[i] * math.sin(ang) for i in range(3)); q = tuple(pts[-1][i] + dk[i] * ln * FT['long01'][k] for i in range(3)); q = (q[0], max(q[1], low), q[2])
                    tube(bone, [tuple(pts[-1][i] - dk[i] * FT['knobM'] * 0.7 for i in range(3)), tuple(pts[-1][i] + dk[i] * FT['knobM'] * 0.7 for i in range(3))], FT['knobM'], 4); pts.append(q)
                tube(bone, pts, FT['M'], 4)
            facts.setdefault('feet', {})[side] = nt
        else: limb(an, toe, K['boneM'])
    CW = K.get('clothStain') or {}
    if any(k_ in CW for k_ in ('fold01', 'low', 'fine', 'dust')):   # take 49 (S11; the deputy's note n3072: `His clothes are one flat glowing ochre without folds, seams or dirt; S11's are a dull olive jacket and trousers with creases and dust`; each key optional): under the ray's flat light the cloth's folds and seams are read by their own tone, not by their shade alone. Every point of his cloth takes its tone (`base`, the stains) and on it: `fold01`, darker by that share where the look's blue mask is shut (the bottom of a fold, a sewn edge); `low`, dirt from the floor up: down to `dark` at the floor, none `overM` above it; `fine`, a second, finer run of stains (`scaleM`, `from01`, `edge01`, `dark`, `seed`); `dust`, paler (`pale`) where the cloth looks up by more than `from01`
        noise, Vector = G['noise'], G['Vector']; cl01 = lambda x_: max(0.0, min(1.0, x_)); NY = [0.0] * len(cloth.v); cloth.tone += [None] * (len(cloth.v) - len(cloth.tone)); LW, FN_, DU = CW.get('low'), CW.get('fine'), CW.get('dust')
        if DU:
            NV = [[0.0, 0.0, 0.0] for _ in cloth.v]
            for f_ in cloth.f:
                for t_ in range(1, len(f_) - 1):
                    a_, b_, c_ = cloth.v[f_[0]], cloth.v[f_[t_]], cloth.v[f_[t_ + 1]]; nn = cross(tuple(b_[q] - a_[q] for q in range(3)), tuple(c_[q] - a_[q] for q in range(3)))
                    for i_ in (f_[0], f_[t_], f_[t_ + 1]):
                        for q in range(3): NV[i_][q] += nn[q]
            NY = [v_[1] / (math.sqrt(sum(x_ * x_ for x_ in v_)) or 1.0) for v_ in NV]
        for i_, p_ in enumerate(cloth.v):
            t_ = cloth.tone[i_] if cloth.tone[i_] is not None else (cloth.tone_at(p_) if cloth.tone_at else 1.0)
            t_ *= 1.0 - CW.get('fold01', 0.0) * (1.0 - cloth.col[i_][2])
            if LW: t_ *= 1.0 - (1.0 - LW['dark']) * cl01(1.0 - (p_[1] - AREA['floor_y']) / LW['overM'])
            if FN_: t_ *= 1.0 - (1.0 - FN_['dark']) * cl01((0.5 + 0.5 * noise.noise(Vector((p_[0] / FN_['scaleM'] + FN_.get('seed', 0) * 3.1, p_[1] / FN_['scaleM'], p_[2] / FN_['scaleM']))) - FN_['from01']) / FN_['edge01'])
            if DU: t_ *= 1.0 + (DU['pale'] - 1.0) * cl01((NY[i_] - DU['from01']) / (1.0 - DU['from01']))
            cloth.tone[i_] = t_
    facts['skeleton'] = {'joints': len(J), 'sides': n}

    # Dressing (the lead's note n2930 of Dec 5, 2026, point 5): what S11 shows and the layout lists no thing for. Each is built into the file of the thing
    # it lies on or hangs from, at the place the picture shows, by a share of that thing's box. No thing is added to the layout and no solid moves.
    D = T.get('dressing')
    if not D: return facts
    at_of = lambda s, at: tuple(box_of(s)[0][i] + at[i] * s['size'][i] for i in range(3))
    K = D['hat']; s = solids[K['on']]; hat_sh = shape(part(s), slug(K['material'])); hat_base = len(hat_sh.v); hat_at = at_of(s, K['at01'])
    lathe(hat_sh, hat_at, tuple(K['up']), [tuple(q) for q in K['profile']], K['roughSides'] if rough else K['sides'], smooth=True)
    hat_d = unit(tuple(K['up'])); hat_pre = []   # each point's height over the hat's foot and its distance from the hat's own line, as turned, before the slouch
    for i_ in range(hat_base, len(hat_sh.v)): rel = tuple(hat_sh.v[i_][k] - hat_at[k] for k in range(3)); t_ = sum(rel[k] * hat_d[k] for k in range(3)); hat_pre.append((t_, math.sqrt(max(0.0, sum(x * x for x in rel) - t_ * t_))))
    SL = K.get('slouch')
    if SL:   # take 23 (S11): no turned bowl: a slouch hat, its crown pinched and creased along its top, its brim narrower across than along and curled up in waves. It only draws in and up, so it stays inside its turned outline and over the bedroll
        hd = unit(tuple(K['up'])); hu, hw = frame(hd); top = max(q[0] for q in K['profile']); rmax = max(q[1] for q in K['profile'])
        for i_ in range(hat_base, len(hat_sh.v)):
            rel = tuple(hat_sh.v[i_][k] - hat_at[k] for k in range(3)); t = sum(rel[k] * hd[k] for k in range(3)); ru = sum(rel[k] * hu[k] for k in range(3)); rw = sum(rel[k] * hw[k] for k in range(3)); r = math.hypot(ru, rw); ang = math.atan2(rw, ru)
            rw *= 1.0 - SL['oval01']; tt = max(0.0, min(1.0, (t - SL['pinchFromM']) / max(1e-9, top - SL['pinchFromM'])))
            rw *= 1.0 - SL['pinch01'] * tt; t -= SL['creaseM'] * tt * math.exp(-(rw / SL['creaseWideM']) ** 2)
            if r > SL['brimFromM']: k_ = (r - SL['brimFromM']) / max(1e-9, rmax - SL['brimFromM']); t += SL['brimWaveM'] * k_ * (0.5 + 0.5 * math.sin(2.0 * ang + SL['phase'])) + SL['brimCurlM'] * k_ * k_ * abs(math.sin(ang))
            hat_sh.v[i_] = tuple(hat_at[k] + t * hd[k] + ru * hu[k] + rw * hw[k] for k in range(3))
    if K.get('size'):   # `size` (take 48, S11; optional): the whole hat this many times as large, from its own foot on the bedroll
        for i_ in range(hat_base, len(hat_sh.v)): hat_sh.v[i_] = tuple(hat_at[k] + (hat_sh.v[i_][k] - hat_at[k]) * K['size'] for k in range(3))
    BN = K.get('band')   # `band` (take 38, S11; the lead's note n3047, line 3: `S11's hat has a crown and a curled brim`): a hat band round the crown's foot, darker than the felt by the maker's tone, so that the crown is read apart from the brim from above
    hat_tone = [K['tone'] * (BN['tone01'] if BN and BN['fromM'] - 1e-6 <= t_ <= BN['toM'] + 1e-6 and r_ <= BN['withinM'] else 1.0) for t_, r_ in hat_pre] if K.get('tone') is not None else None
    if hat_tone is not None: hat_sh.tone += [None] * (hat_base - len(hat_sh.tone)) + hat_tone   # take 31: the hat alone, darker than the bedroll it lies on (they are one surface in one file)
    K = D['can']; s = solids[K['on']]; c = at_of(s, K['at01']); r = K['r']; toned(shape(part(s), slug(K['material'])), K)
    lathe(shape(part(s), slug(K['material'])), (c[0], c[1] + r, c[2]), tuple(K['along']), [(0.0, r), (0.004, r + 0.0015), (0.008, r)] + ribbed(0.014, K['h'] - 0.012, r, K) + [(K['h'] - 0.004, r), (K['h'], r + 0.0015), (K['h'], r - 0.003), (0.012, r - 0.003), (0.012, 0.0)], K['roughSides'] if rough else K['sides'], closed=False)
    made = 0
    for K in D['fungi']:   # bracket fungi: shelves that stand out of a wall's face, each a half round, domed above and hollow below, thinner toward its rim
        s = solids[K['on']]; lo, hi = box_of(s); ax = min((0, 2), key=lambda a: s['size'][a]); al = 2 - ax; sgn = 1.0 if G['MID'][ax] > s['centre'][ax] else -1.0; face = hi[ax] if sgn > 0 else lo[ax]
        sh = shape(part(s), slug(K['material'])); na = K['roughAround'] if rough else K['around']; nt = 2 if rough else 4
        for (l01, y01, r, th) in K['shelves']:
            cl = lo[al] + l01 * s['size'][al]; cy = lo[1] + y01 * s['size'][1]; base = len(sh.v); V, UV = [], []; TN = K.get('tone'); TT = []; th = th * K.get('thick', 1.0)   # `tone` (take 31): a shelf's top is dark at the wall and pale along its rim, in bands; its underside is pale
            for side in (1, -1):   # above, then below
                for i in range(nt + 1):
                    f = K.get('from01', 0.0) + (1.0 - K.get('from01', 0.0)) * i / nt   # `from01` (take 31): the shelf begins as a half ring inside the wall and not at one point on it
                    for j in range(na + 1):
                        a = math.pi * j / na; q = [0.0, 0.0, 0.0]; q[al] = cl + r * f * math.cos(a); q[ax] = face + sgn * (r * f * math.sin(a) * K['out01'] - (K.get('rootM', 0.01) if i == 0 else 0.0))
                        wave = 0.012 * math.sin(7.0 * a + l01 * 40.0) * f; q[1] = cy + wave + (th * (1.0 - f * f) * 0.55 if side > 0 else -th * 0.45 * (1.0 - f) ** 0.6 - K.get('rimM', 0.0) * f)   # take 32: the underside waves with the top (where the top's wave dipped under a flat underside the rim showed a dark three-cornered notch); `rimM`: the rim's own thickness
                        V.append(tuple(q)); UV.append((r * f * math.cos(a), r * f))
                        if TN: TT.append(TN['under'] if side < 0 else TN['top'] + (TN['rim'] - TN['top']) * f ** TN['rimPow'] + TN['band'] * math.sin(2 * math.pi * f * TN['bands'] + l01 * 30.0))
            row = na + 1; F = []
            for sd in (0, 1):
                o = sd * (nt + 1) * row
                for i in range(nt):
                    for j in range(na):
                        q4 = [o + i * row + j, o + i * row + j + 1, o + (i + 1) * row + j + 1, o + (i + 1) * row + j]; F.append(q4 if sd == 0 else q4[::-1])
            a_, b_, c_ = (V[k] for k in F[0][:3]); nrm = cross(tuple(b_[i] - a_[i] for i in range(3)), tuple(c_[i] - a_[i] for i in range(3)))
            if nrm[1] < 0: F = [q4[::-1] for q4 in F]   # the first faces are the upper side's: they look up; the lower side's look down
            sh.add(V, F, UV, [(0.15, 0.3, 1.0 - 0.6 * (k >= len(V) // 2)) for k in range(len(V))], TT if TN else None); made += 1
    facts['fungi'] = made
    made = 0
    for K in D['webs']:   # a web: a hub, spokes out to its holds on stone and bone, rings between them; the look's cover is full along a spoke and a ring and thin between
        s = solids[K['of']]; sh = shape(part(s), slug(K['material'])); hub = tuple(K['hub']); holds = [tuple(q) for q in K['holds']]; rings = K['roughRings'] if rough else K['rings']; m = len(holds); V, UV, C, F = [], [], [], []
        rim = [tuple(holds[j // 2][i] if j % 2 == 0 else (holds[j // 2][i] + holds[(j // 2 + 1) % m][i]) / 2 + (hub[i] - (holds[j // 2][i] + holds[(j // 2 + 1) % m][i]) / 2) * K['scallop01'] for i in range(3)) for j in range(2 * m)]
        for i in range(2 * rings + 1):
            f = i / (2 * rings)
            for j in range(2 * m):
                q = [hub[k] + (rim[j][k] - hub[k]) * f for k in range(3)]; q[1] -= K['sagM'] * math.sin(math.pi * f)
                V.append(tuple(q)); UV.append((f * math.cos(2 * math.pi * j / (2 * m)), f * math.sin(2 * math.pi * j / (2 * m))))
                C.append((OPEN[0], OPEN[1], OPEN[2], K['thread01'] if (i % 2 == 0 or j % 2 == 0) else K['gauze01']))
        if K.get('strandM'):   # threads only: a thin strip along each spoke and each ring and nothing between them, since the look draws a whole sheet of this surface as a veil
            w_P, w_n, w_w = V, 2 * m, K['strandM'] / 2; V, UV, C, F = [], [], [], []
            def w_unit(a, b):
                d = [b[k] - a[k] for k in range(3)]; l = math.sqrt(sum(x * x for x in d)) or 1.0; return [x / l for x in d]
            def strip(a, b, sa, sb):
                o = len(V)
                for q, sd in ((a, sa), (b, sb)):
                    for sg in (-1, 1):
                        V.append(tuple(q[k] + sg * w_w * sd[k] for k in range(3))); UV.append((0.5 + 0.5 * sg, 0.0)); C.append((OPEN[0], OPEN[1], OPEN[2], K['thread01']))
                F.append([o, o + 1, o + 3, o + 2])
            for j in range(0, w_n, 2):   # the spokes to the holds
                for i in range(2 * rings):
                    sd = w_unit(w_P[(i + 1) * w_n + j], w_P[(i + 1) * w_n + (j + 1) % w_n]); strip(w_P[i * w_n + j], w_P[(i + 1) * w_n + j], sd, sd)
            RC = K.get('ringCuts')
            if RC and not rough:   # take 23 (S11): no stiff net: each ring hangs in a curve between its spokes, at an unlike share of each spoke, some of its spans torn away, and loose threads hang down
                wr = __import__('random').Random(K.get('seed', 1)); spoke = lambda j, f: tuple(hub[k] + (holds[j][k] - hub[k]) * f - (K['sagM'] * math.sin(math.pi * f) if k == 1 else 0.0) for k in range(3))
                for r in range(1, rings + 1):
                    fs = [1.0 if r == rings else min(1.0, r / rings * (1.0 + K.get('wobble01', 0.0) * wr.uniform(-1.0, 1.0))) for _ in range(m)]
                    for j in range(m):
                        j1 = (j + 1) % m; torn = wr.random() < K.get('torn01', 0.0) * (r < rings); a, b = spoke(j, fs[j]), spoke(j1, fs[j1]); prev = None
                        if torn: continue
                        for c in range(RC + 1):
                            u = c / RC; hang = 4.0 * u * (1.0 - u); q = [a[k] + (b[k] - a[k]) * u for k in range(3)]; q = [q[k] + (hub[k] - q[k]) * K['scallop01'] * hang for k in range(3)]; q[1] -= K.get('ringSagM', 0.0) * hang * r / rings; q = tuple(q)
                            if prev is not None: strip(prev, q, w_unit(hub, prev), w_unit(hub, q))
                            prev = q
                FN = K.get('fine')   # take 34 (S11): the webs are soft dusty sheets: between the net's threads lie many finer ones, each thinner than a point of the picture at the judged eye's distance, so that together they draw as a grey haze and no line; no sheet is laid, since the look draws a whole sheet of this surface as a closed veil
                if FN:
                    keep_w = w_w; w_w = FN['strandM'] / 2
                    for r in range(1, FN['rings'] + 1):
                        fs = [min(1.0, (r - 0.5) / FN['rings'] * (1.0 + FN.get('wobble01', 0.0) * wr.uniform(-1.0, 1.0))) for _ in range(m)]
                        for j in range(m):
                            j1 = (j + 1) % m; a, b = spoke(j, fs[j]), spoke(j1, fs[j1]); prev = None
                            if wr.random() < FN.get('torn01', 0.0): continue
                            for c in range(RC + 1):
                                u = c / RC; hang = 4.0 * u * (1.0 - u); q = [a[k] + (b[k] - a[k]) * u for k in range(3)]; q = [q[k] + (hub[k] - q[k]) * K['scallop01'] * hang for k in range(3)]; q[1] -= K.get('ringSagM', 0.0) * hang * r / FN['rings']; q = tuple(q)
                                if prev is not None: strip(prev, q, w_unit(hub, prev), w_unit(hub, q))
                                prev = q
                    w_w = keep_w
                DR = K.get('drips')
                for _ in range(DR['count'] if DR else 0):
                    q = spoke(wr.randrange(m), wr.uniform(0.3, 1.0)); ln = wr.uniform(*DR['longM']); sd = w_unit(hub, q); sd = w_unit((0.0, 0.0, 0.0), (sd[0], 0.0, sd[2])) if abs(sd[1]) < 0.95 else [1.0, 0.0, 0.0]; n_ = 3; pv = q
                    ln = min(ln, q[1] - (s['centre'][1] - s['size'][1] / 2 + 0.01))   # no thread hangs under its thing's box (the floor)
                    if ln < 0.01: continue
                    for c in range(1, n_ + 1):
                        nx = (q[0] + DR.get('driftM', 0.0) * wr.uniform(-1.0, 1.0) * c / n_, q[1] - ln * c / n_, q[2]); strip(pv, nx, sd, sd); pv = nx
            else:
              for i in range(2, 2 * rings + 1, 2):   # the rings, hung between the spokes
                for j in range(w_n):
                    a, b = w_P[i * w_n + j], w_P[i * w_n + (j + 1) % w_n]; strip(a, b, w_unit(hub, a), w_unit(hub, b))
        else:
            for i in range(2 * rings):
                for j in range(2 * m):
                    j1 = (j + 1) % (2 * m); F.append([i * 2 * m + j, i * 2 * m + j1, (i + 1) * 2 * m + j1, (i + 1) * 2 * m + j])
        sh.add(V, F, UV, C); sh.add(V, [q4[::-1] for q4 in F], UV, C); made += 1   # seen from both sides
    facts['webs'] = made
    made = 0
    for K in D.get('moss', []):   # moss (the near builder's take of Dec 8, 2026, the deputy's notes n3284 point 2 and n3286; S11): low ragged cushions in clumps on one face of a solid, built into that solid's own file; `axis` and `side` name the face, `span` the two ranges on it in the layout's metres (on a wall: along it, then up; on a top: x, then z)
        s = solids[K['on']]; lo, hi = box_of(s); ax = K['axis']; sgn = float(K['side']); face = hi[ax] if sgn > 0 else lo[ax]; ua, va = ((2, 1) if ax == 0 else (0, 1) if ax == 2 else (0, 2))
        sh = shape(part(s), slug(K['material'])); wr = random.Random(f"moss:{K['seed']}"); (u0, u1), (v0, v1) = K['span']; na = K['roughAround'] if rough else K['around']; nr = 1 if rough else K['rings']; SM = K['sheetM']
        for _ in range(K['clumps']):
            cu = wr.uniform(u0, u1); cv = v0 + (v1 - v0) * wr.random() ** K.get('lowPow', 1.0); uo, vo = wr.random(), wr.random()
            for k_ in range(wr.randint(*K['perClump'])):
                r = wr.uniform(*K['rM']); st = wr.uniform(*K['stretch']); top = wr.uniform(*K['thickM']); pu = min(u1, max(u0, cu + wr.gauss(0.0, K['spreadM'][0]))); pv = min(v1, max(v0, cv + wr.gauss(0.0, K['spreadM'][1]))); tone0 = wr.uniform(*K['tone']); keep = wr.random(); pr = random.Random(wr.random())
                if rough and keep > K.get('rough01', 0.3): continue   # the rough set keeps a share of the cushions, each of fewer points
                def at(du, dv, h):
                    q = [0.0, 0.0, 0.0]; q[ua] = min(hi[ua], max(lo[ua], pu + du)); q[va] = min(hi[va], max(lo[va], pv + dv)); q[ax] = face + sgn * h; return tuple(q)
                rj = [r * pr.uniform(0.55, 1.45) for _ in range(na)]
                V = [at(0.0, 0.0, top * pr.uniform(0.8, 1.2))]; C = [(0.0, 0.0, 1.0)]; TT = [tone0 * pr.uniform(0.85, 1.25)]
                for i in range(1, nr + 1):
                    f = i / nr
                    for j in range(na):
                        a = 2 * math.pi * j / na; rr = rj[j] * f * pr.uniform(0.9, 1.1)
                        V.append(at(rr * st * math.cos(a), rr * math.sin(a), top * (1.0 - f * f) * pr.uniform(0.6, 1.3) - K['sinkM'] * f ** 3))   # the rim lies inside the stone, so that no edge stands free of an uneven face
                        C.append((0.0, 0.0, 1.0 - (1.0 - K['rimOpen01']) * f * f)); TT.append(tone0 * (1.0 + K.get('jitter01', 0.3) * pr.uniform(-1.0, 1.0)) * (1.0 - 0.3 * f))   # `jitter01`: how unlike in tone the points of one cushion are (take 2 of the moss: 0.12, since 0.3 drew each cushion as a bunch of leaves)
                UV = [(q[ua] / SM + uo, q[va] / SM + vo) for q in V]
                F = [[0, 1 + j, 1 + (j + 1) % na] for j in range(na)]
                for i in range(1, nr):
                    b0, b1 = 1 + (i - 1) * na, 1 + i * na
                    for j in range(na): F.append([b0 + j, b1 + j, b1 + (j + 1) % na, b0 + (j + 1) % na])
                a_, b_, c_ = (V[k] for k in F[0]); nrm = cross(tuple(b_[i] - a_[i] for i in range(3)), tuple(c_[i] - a_[i] for i in range(3)))
                if nrm[ax] * sgn < 0: F = [q4[::-1] for q4 in F]   # every face looks out of the stone
                sh.add(V, F, UV, C, TT); made += 1
    facts['moss'] = made
    return facts

laid_stone = G['build']
def build():
    facts = laid_stone(); facts['things'] = things(); return facts
G['build'] = build
exec(compile('\n' * HEAD.count('\n') + MARK + TAIL, HALLS, 'exec'), G)   # the hall's sets: the smaller ones, then the full one, each with its table
