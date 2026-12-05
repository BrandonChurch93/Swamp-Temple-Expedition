# Builds the side room (area 7a): its stone, laid by the hall's script, and the things of the cell that are no laid stone
# (the lead's note n2650, Dec 4, 2026, 8:52 PM MT, point 3). The stone's script is pipeline/blender/roots/build.py, which builds
# the unit whose folder its file lies in: this file runs it as a file of this folder, with shapes.json beside it, and hands it
# the cell's things between its stone and its writing, so that one table names every file.
#   blender -b --python pipeline/blender/sideroom/build.py -- --out <folder>
# Lives only on the bake branch: it imports bpy. What it writes goes onto the unit's branch with this branch and commit named.
# Every thing is built inside its own box of world/layout.json, in the layout's frame (+y up), and stands at its place with no pose.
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

def things():
    """The cell's things that are no laid stone, each inside its own box of the layout."""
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
    facts['tins'] = {'cans': len(K['cans']), 'mug': 1, 'sides': n}
    return facts

laid_stone = G['build']
def build():
    facts = laid_stone(); facts['things'] = things(); return facts
G['build'] = build
exec(compile('\n' * HEAD.count('\n') + MARK + TAIL, HALLS, 'exec'), G)   # the hall's sets: the smaller ones, then the full one, each with its table
