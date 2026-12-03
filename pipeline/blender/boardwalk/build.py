# Builds the shapes of the unit whose folder this file lies in, from world/layout.json and config/showcase.json,
# and writes them as binary glTF (kit/03-METHOD.md, The places; kit/06-ASSETS.md, Built assets: the script is the recipe).
#   blender -b --python pipeline/blender/<unit>/build.py -- --out <folder> [--render <png>] [--view <view of the config>]
# Lives only on the bake branch: it imports bpy. What it writes goes onto the unit's branch with this branch and commit named.
# The frame of world/layout.json is +y up, -z into the site; Blender's is +z up: a point (x, y, z) stands at (x, -z, y).
import bpy, json, math, os, random, sys
from mathutils import Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
UNIT = os.path.basename(HERE)
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def flag(name, default=None):
    return ARGS[ARGS.index('--' + name) + 1] if '--' + name in ARGS else default

CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
LAY = json.load(open(os.path.join(ROOT, CFG['world']['layout']['path']), encoding='utf8'))
SH = json.load(open(os.path.join(HERE, 'shapes.json'), encoding='utf8'))
SEED = CFG['seed']
AREA = [a for a in LAY['areas'] if a.get('unit') == UNIT][0]
WATER_Y = AREA['water_level_y']
BED_Y = AREA['bed_y']
DECK_Y = AREA['floor_y']
SUN = Vector(LAY['sun']['on_arrival']['direction_to_sun'])
NORTH = Vector((1, 0, 0))  # world/layout.json, compass: +x is north

def rng_for(name): return random.Random(f'{SEED}:{UNIT}:{name}')
def clamp(v, a=0.0, b=1.0): return max(a, min(b, v))
def nz(x, y, z): return noise.noise(Vector((x, y, z)))
def fbm(x, y, z, octaves=4): return noise.fractal(Vector((x, y, z)), 1.0, 2.0, octaves)
def slug(name): return ''.join(c.lower() if c.isalnum() else '-' for c in name).strip('-').replace('--', '-').replace('--', '-')

class Shape:
    """The triangles of one material of one part, gathered in the layout's frame."""
    def __init__(self): self.v, self.f, self.uv, self.col = [], [], [], []
    def grid(self, P, UV, C, inside):
        rows, cols = len(P), len(P[0])
        base = len(self.v)
        for i in range(rows):
            for j in range(cols):
                self.v.append(P[i][j]); self.uv.append(UV[i][j]); self.col.append(C[i][j])
        i, j = (rows - 1) // 2, (cols - 1) // 2
        a, b, d = Vector(P[i][j]), Vector(P[i][j + 1]), Vector(P[i + 1][j])
        n = (b - a).cross(d - a)
        flip = n.dot((a + b + d) / 3 - Vector(inside)) < 0
        for i in range(rows - 1):
            for j in range(cols - 1):
                q = [base + i * cols + j, base + i * cols + j + 1, base + (i + 1) * cols + j + 1, base + (i + 1) * cols + j]
                self.f.append(q[::-1] if flip else q)

    def tris(self, V, F, UV, C):
        base = len(self.v); self.v += V; self.uv += UV; self.col += C
        self.f += [[base + i for i in f] for f in F]

PARTS = {}  # part id -> material name -> Shape
def shape(part, material): return PARTS.setdefault(part, {}).setdefault(material, Shape())

def mask(p, normal, extra_moss=0.0):
    """Vertex colour (look_builder's ask): red where moss gathers (up-facing, north side, low), green where wet gathers (the water line)."""
    t = p[1] - WATER_Y
    up = clamp(normal[1]); north = clamp(0.5 + 0.5 * Vector(normal).dot(NORTH))
    patch = clamp(0.5 + 0.9 * fbm(p[0] * 0.7, p[1] * 0.5, p[2] * 0.7))
    moss = clamp((0.55 * up + 0.45 * north * math.exp(-max(t, 0) / 4.0)) * patch * 1.6 + extra_moss) if t > 0 else 0.0
    wet = 1.0 if t <= 0 else math.exp(-(t / 0.45) ** 2)
    return (moss, wet, 0.0)

def tube(sh, pts, radii, segs=8, tile=1.0, broken_end=0.0, rng=None, moss=0.0):
    """A round sweep along points, closed at both ends; a broken end is torn, not cut square."""
    pts = [Vector(p) for p in pts]
    n = len(pts)
    tang = [((pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()) for i in range(n)]
    ref = Vector((0, 1, 0)) if abs(tang[0].y) < 0.9 else Vector((1, 0, 0))
    side = tang[0].cross(ref).normalized()
    P, UV, C = [], [], []
    run = 0.0
    rings = [(-1, 0.02)] + [(i, 1.0) for i in range(n)] + [(n, 0.02)]
    for k, (i, scale) in enumerate(rings):
        ii = clamp(i, 0, n - 1)
        if 0 < i < n: run += (pts[i] - pts[i - 1]).length
        side = (side - tang[ii] * side.dot(tang[ii])).normalized()
        up = tang[ii].cross(side)
        row, uvr, cr = [], [], []
        for j in range(segs + 1):
            a = 2 * math.pi * j / segs
            dirn = side * math.cos(a) + up * math.sin(a)
            r = radii[ii] * scale
            p = pts[ii] + dirn * r
            if i == n: p += tang[ii] * (radii[ii] * 0.3)
            if i == -1: p -= tang[ii] * (radii[ii] * 0.3)
            if broken_end and i >= n - 1:
                p += tang[ii] * (broken_end * (0.5 + nz(p.x * 40, p.y * 40, p.z * 40)) * (1.0 if i == n - 1 else -0.6))
            row.append(tuple(p)); uvr.append((j / segs * max(1, round(2 * math.pi * radii[ii] / tile)) if tile else j / segs, run / (tile or 1.0)))
            cr.append(mask(p, dirn, moss))
        P.append(row); UV.append(uvr); C.append(cr)
    for k in range(len(P) - 1):
        sh.grid(P[k:k + 2], UV[k:k + 2], C[k:k + 2], tuple(pts[clamp(rings[k][0], 0, n - 1)].lerp(pts[clamp(rings[k + 1][0], 0, n - 1)], 0.5)))

def box(sh, f, nu=8, nv=2, nw=1, tile=1.0, size=(1, 1, 1), moss=0.0):
    """A bent box: f(u, v, w) gives the point for u, v, w in 0..1 (length, width, thickness). Six sides, hard edges between them."""
    inside = f(0.5, 0.5, 0.5)
    def side(g, na, nb, sa, sb):
        P = [[g(a / na, b / nb) for b in range(nb + 1)] for a in range(na + 1)]
        UV = [[(a / na * sa / tile, b / nb * sb / tile) for b in range(nb + 1)] for a in range(na + 1)]
        C = []
        for a in range(na + 1):
            row = []
            for b in range(nb + 1):
                normal = (Vector(P[a][b]) - Vector(inside)).normalized()
                row.append(mask(P[a][b], normal, moss))
            C.append(row)
        sh.grid(P, UV, C, inside)
    L, W, T = size
    side(lambda a, b: f(a, b, 1), nu, nv, L, W); side(lambda a, b: f(a, b, 0), nu, nv, L, W)
    side(lambda a, b: f(a, 0, b), nu, nw, L, T); side(lambda a, b: f(a, 1, b), nu, nw, L, T)
    side(lambda a, b: f(0, a, b), nv, nw, W, T); side(lambda a, b: f(1, a, b), nv, nw, W, T)

def frame_of(s):
    """The axes of a solid of the layout: its centre, its own x and z seen from above, turned about +y."""
    a = math.radians(s.get('turn_y_deg') or 0)
    return Vector(s['centre']), Vector((math.cos(a), 0, -math.sin(a))), Vector((math.sin(a), 0, math.cos(a)))

def plank(sh, c, ax, az, length, width, thick, rng, ragged=0.012, sag=0.0, tilt=(0, 0), ends=(0, 0)):
    """One board: c the middle of its top, ax along it, az across it. Never straight, never square at its ends."""
    k = rng.random() * 100
    up = Vector((0, 1, 0))
    def f(u, v, w):
        x = (u - 0.5) * length; z = (v - 0.5) * width
        if u == 0: x -= ends[0] + ragged * (1 + nz(k, v * 9, w * 3)) + (ragged * 6 * abs(nz(k + 5, v * 4, 0)) if ends[0] < 0 else 0)
        if u == 1: x += ends[1] + ragged * (1 + nz(k + 9, v * 9, w * 3)) + (-ragged * 6 * abs(nz(k + 7, v * 4, 0)) if ends[1] < 0 else 0)
        y = -sag * (1 - (2 * u - 1) ** 2) + tilt[0] * x + tilt[1] * z
        if w == 1: y += 0.003 * (2 * v - 1) ** 2 + 0.0025 * nz(k + x * 2.5, z * 70, 0) + 0.004 * nz(k + x * 0.8, z * 6, 3)
        else: y -= thick * (1 + 0.15 * nz(k + x, z * 5, 7))
        return tuple(c + ax * x + az * (z * (1 + 0.04 * nz(k, x * 1.5, 1)) + 0.006 * nz(k + 3, x * 2, 0)) + up * y)
    box(sh, f, nu=10, nv=3, nw=1, tile=SH['trunk']['uvTileM'] / 2, size=(length, width, thick))

def deck(s, part, rng, break_at=None):
    D = SH['deck']; sh = shape(part, 'dock-and-boardwalk-wood')
    c, ax, az = frame_of(s); w, _, length = s['size']
    top = Vector((c.x, DECK_Y, c.z))
    z = -length / 2
    while z < length / 2 - 0.05:
        pw = min(rng.uniform(*D['plankWidthM']), length / 2 - z)
        mid = top + az * (z + pw / 2)
        yaw = math.radians(rng.uniform(-1, 1) * D['yawDeg'])
        pax = (ax * math.cos(yaw) + az * math.sin(yaw)).normalized(); paz = Vector((0, 1, 0)).cross(pax).normalized() * (1 if az.dot(Vector((0, 1, 0)).cross(pax)) > 0 else -1)
        ends = [rng.uniform(*D['overhangM']), rng.uniform(*D['overhangM'])]
        tilt = (math.radians(rng.uniform(-1, 1) * D['rollDeg']) * 0.4, math.radians(rng.uniform(-1, 1) * D['rollDeg']))
        lift = rng.uniform(-1, 1) * D['liftM']
        keep = True
        if break_at is not None:
            d = (Vector((mid.x, 0, mid.z)) - Vector((break_at[0], 0, break_at[2]))).length
            if d < D['breakM']:
                near = 1 - d / D['breakM']
                keep = rng.random() > (1 - D['breakKeep']) * near * 1.6
                side_ = rng.choice((0, 1)); ends[side_] = -rng.uniform(0.1, 0.75) * w * near
                tilt = (tilt[0] + rng.uniform(-0.1, 0.1) * near, tilt[1] + rng.uniform(-0.12, 0.12) * near); lift -= rng.uniform(0, 0.05) * near
        if keep:
            L = w + ends[0] + ends[1]
            plank(sh, mid + pax * ((ends[1] - ends[0]) / 2) + Vector((0, lift, 0)), pax, paz, L, pw, D['plankThickM'] * rng.uniform(0.85, 1.2), rng,
                  sag=D['sagM'] * rng.random(), tilt=tilt, ends=(min(ends[0], 0), min(ends[1], 0)))
        z += pw + rng.uniform(*D['gapM'])
    # What carries the boards: two long beams, and at every pair of posts a beam across.
    under = top - Vector((0, D['plankThickM'], 0))
    sw, sd = D['stringer']; cw, cd = D['crossBeam']
    z = -length / 2 + rng.uniform(0.2, 0.6); stops = []
    while z < length / 2 - 0.15: stops.append(z); z += rng.uniform(*D['postEveryM'])
    for sx in (-0.36 * w, 0.36 * w):
        marks = [-length / 2] + stops + [length / 2]
        for a, b in zip(marks[:-1], marks[1:]):
            if b - a < 0.2: continue
            plank(sh, under + ax * (sx + rng.uniform(-0.02, 0.02)) + az * ((a + b) / 2) - Vector((0, rng.uniform(0, 0.012), 0)), az, ax, (b - a) + 0.12, sw, sd, rng, sag=0.008)
    for zq in stops:
        mid = under + az * zq - Vector((0, sd, 0))
        plank(sh, mid, ax, az, w + rng.uniform(0.25, 0.5), cw, cd, rng, sag=0.004)
        for sx in (-1, 1):
            r0 = rng.uniform(*D['postRadiusM']); foot = mid + ax * (sx * (w / 2 + r0 + rng.uniform(0.0, 0.05))) + az * rng.uniform(-0.06, 0.06)
            rise = rng.uniform(*D['postRiseM']) if rng.random() < D['postRiseChance'] else rng.uniform(-0.12, 0.08)
            y0, y1 = BED_Y - 0.3, DECK_Y + rise
            lean = Vector((rng.uniform(-0.03, 0.03), 0, rng.uniform(-0.03, 0.03)))
            n = 14
            pts = [Vector((foot.x, y0 + (y1 - y0) * i / n, foot.z)) + lean * ((y0 + (y1 - y0) * i / n) - y0) + Vector((0.012 * nz(foot.x, i * 0.4, foot.z), 0, 0.012 * nz(foot.z, i * 0.4, foot.x))) for i in range(n + 1)]
            tube(sh, pts, [r0 * (1.08 - 0.12 * i / n) * (1 + 0.05 * nz(foot.x * 3, i * 0.7, 2)) for i in range(n + 1)], segs=10, tile=0.5, broken_end=0.03 if rise > 0.2 else 0.008)

def trunk(s, part, rng):
    T = SH['trunk']; sh = shape(part, 'swamp-trunk-bark')
    cx, cy, cz = s['centre']; d, h, _ = s['size']
    y_top, y_bot = cy + h / 2, BED_Y - T['belowBedM']
    R = d / 2; Rt = R * T['aboveButtressOfWidth']
    Hb = rng.uniform(*T['buttressHeightM']); nfl = rng.randint(*T['flutes'])
    lobes = []
    for i in range(nfl):
        lobes.append((2 * math.pi * (i + rng.uniform(-0.3, 0.3)) / nfl, rng.uniform(0.16, 0.3), rng.uniform(0.6, 1.0), rng.uniform(-0.05, 0.05), rng.uniform(0.75, 1.25)))
    lobes[rng.randrange(nfl)] = lobes[0][:2] + (1.0,) + lobes[0][3:]
    lean_a = rng.uniform(0, 2 * math.pi); lean = rng.uniform(*T['leanM']); k = rng.random() * 50
    ys = [y_bot]
    while ys[-1] < y_top:
        t = ys[-1] - WATER_Y
        ys.append(min(y_top, ys[-1] + T['ringStepM'][0] + (T['ringStepM'][1] - T['ringStepM'][0]) * clamp((t - Hb) / (Hb * 1.5))))
    segs = T['around']
    def centre(y):
        q = clamp((y - WATER_Y) / (y_top - WATER_Y))
        return Vector((cx + math.cos(lean_a) * lean * q * q + 0.08 * nz(k, y * 0.25, 0), y, cz + math.sin(lean_a) * lean * q * q + 0.08 * nz(0, y * 0.25, k)))
    def radius(y, th):
        t = y - WATER_Y
        L = 0.0
        for a0, wd, amp, tw, reach in lobes:
            dth = (th - a0 - tw * t + math.pi) % (2 * math.pi) - math.pi
            fall = math.exp(-max(t, 0) / (Hb * 0.42 * reach)) if t >= 0 else 1 + (-t) * T['rootSpreadPerM'] * reach
            wide = wd * (1 + 0.35 * clamp(t / Hb))
            L = max(L, amp * fall * math.exp(-(dth / wide) ** 2))
        body = math.exp(-max(t, 0) / (Hb * 0.5)) if t >= 0 else 1.0
        r = Rt * (1 - 0.15 * clamp(t / (y_top - WATER_Y))) + (R - Rt) * (T['valley'] * body + (1 - T['valley']) * L)
        # The bark's long ridges, cut into the form; the fine grain is the map's.
        px, pz = math.cos(th) * 2.2, math.sin(th) * 2.2
        ridge = abs(fbm(px * 2.4 + k, y * 0.22, pz * 2.4, 3)) - 0.25
        r += T['ridgeM'] * ridge * (1 + r) + 0.03 * fbm(px * 0.6, y * 0.4 + k, pz * 0.6, 3)
        return r
    def point(y, th):
        c = centre(y); r = radius(y, th)
        return Vector((c.x + r * math.cos(th), y, c.z + r * math.sin(th)))
    U = max(2, round(2 * math.pi * Rt * 1.5 / T['uvTileM']))
    P, UV, C = [], [], []
    for y in ys:
        row, uvr, cr = [], [], []
        for j in range(segs + 1):
            th = 2 * math.pi * (j % segs) / segs
            p = point(y, th)
            e = 0.01
            n = (point(y, th + e) - p).cross(point(y + 0.05, th) - p)
            n = n.normalized() if n.length > 1e-9 else Vector((math.cos(th), 0, math.sin(th)))
            if n.dot(Vector((math.cos(th), 0, math.sin(th)))) < 0: n = -n
            row.append(tuple(p)); uvr.append((j / segs * U, (y - y_bot) / T['uvTileM'])); cr.append(mask(p, n))
        P.append(row); UV.append(uvr); C.append(cr)
    for i in range(len(P) - 1): sh.grid(P[i:i + 2], UV[i:i + 2], C[i:i + 2], tuple(centre((ys[i] + ys[i + 1]) / 2)))
    # Limbs, and what hangs from them.
    M = SH['moss']; msh = shape(part.rsplit('.', 1)[0] + '.hanging-moss', 'hanging-moss')
    for li in range(rng.randint(*T['limbs'])):
        y0 = WATER_Y + rng.uniform(*T['limbHeightM']); a = rng.uniform(0, 2 * math.pi); Ln = rng.uniform(*T['limbLengthM'])
        dirn = Vector((math.cos(a), 0, math.sin(a))); bend = rng.uniform(-0.5, 0.5); n = 18
        pts, rad = [], []
        for i in range(n + 1):
            q = i / n; out = Rt * 0.7 + Ln * q
            dd = Vector((math.cos(a + bend * q), 0, math.sin(a + bend * q)))
            c = centre(y0)
            pts.append(Vector((c.x, y0 + Ln * (0.28 * q - 0.42 * q * q) + 0.1 * nz(k + li, q * 3, 0), c.z)) + dd * out + Vector((0.12 * nz(q * 3, k, li), 0, 0.12 * nz(li, q * 3, k))))
            rad.append(T['limbRadiusM'][0] + (T['limbRadiusM'][1] - T['limbRadiusM'][0]) * q ** 0.7)
        tube(sh, pts, rad, segs=10, tile=T['uvTileM'], moss=0.35)
        run = rng.uniform(0.5, 1.0)
        while run < Ln:
            q = run / Ln; i = min(n - 1, int(q * n)); base = pts[i].lerp(pts[i + 1], q * n - i)
            hang = (0.35 + 0.65 * math.sin(math.pi * clamp(q))) * rng.uniform(0.6, 1.0)
            for si in range(rng.randint(*M['strands'])):
                ln = M['lengthM'][0] + (M['lengthM'][1] - M['lengthM'][0]) * hang * rng.random() ** 0.6
                wd = rng.uniform(*M['widthM']); ya = rng.uniform(0, math.pi); steps = max(3, int(ln / M['stepM'])); kk = rng.random() * 99
                o = base + Vector((rng.uniform(-0.12, 0.12), -rad[i] * 0.6, rng.uniform(-0.12, 0.12)))
                Pm, UVm, Cm = [], [], []
                for st in range(steps + 1):
                    g = st / steps; yy = -ln * g
                    cen = o + Vector((0.1 * g * nz(kk, g * 4, 0) + 0.03 * nz(kk, g * 14, 1), yy, 0.1 * g * nz(0, g * 4, kk) + 0.03 * nz(1, g * 14, kk)))
                    tw = ya + g * 2.5 * nz(kk, 0, g * 2); half = wd * (1 - g) ** 0.5 * (0.6 + 0.6 * abs(nz(kk, g * 9, 5))) + 0.002
                    dv = Vector((math.cos(tw), 0, math.sin(tw))) * half
                    Pm.append([tuple(cen - dv), tuple(cen + dv)]); UVm.append([(0, g * ln), (1, g * ln)]); Cm.append([(1, 0, 0), (1, 0, 0)])
                msh.grid(Pm, UVm, Cm, tuple(o + Vector((math.sin(ya), 0, -math.cos(ya)))))
            run += rng.uniform(*M['clumpEveryM'])
    # Lianas: from high on the trunk down to the water beside it.
    Lz = SH['liana']; vsh = shape(part.rsplit('.', 1)[0] + '.lianas', 'leafy-door-vines')
    for vi in range(rng.randint(*Lz['perTrunk'])):
        a = rng.uniform(0, 2 * math.pi); topy = WATER_Y + rng.uniform(*Lz['topM']); out = rng.uniform(*Lz['outM']); r0 = rng.uniform(*Lz['radiusM']); kk = rng.random() * 77; n = 40
        strands = rng.choice((1, 2, 2))
        for sidx in range(strands):
            pts = []
            for i in range(n + 1):
                q = i / n; y = topy + (BED_Y - topy) * q
                c = centre(y); reach = radius(y, a) * (1 - q) ** 2 + (R + out) * (1 - (1 - q) ** 2) * (0.35 + 0.65 * q)
                wob = Lz['waveM'] * (0.3 + q)
                tw = sidx * math.pi + q * 9
                pts.append(Vector((c.x + reach * math.cos(a) + wob * nz(kk, q * 5, 0) + r0 * 1.3 * math.cos(tw) * (strands - 1), y,
                                   c.z + reach * math.sin(a) + wob * nz(0, q * 5, kk) + r0 * 1.3 * math.sin(tw) * (strands - 1))))
            tube(vsh, pts, [r0 * (0.8 + 0.4 * abs(nz(kk, i * 0.3, sidx))) for i in range(n + 1)], segs=8, tile=0.5)

def branch(s, part, rng):
    sh = shape(part, 'swamp-trunk-bark'); c, ax, az = frame_of(s); L = s['size'][0]; r = s['size'][1] / 2; n = 24; k = rng.random() * 30
    pts = [c + ax * ((i / n - 0.5) * L) + az * (0.22 * math.sin(i / n * 2.6 + 0.4) - 0.1 + 0.05 * nz(k, i * 0.3, 0)) + Vector((0, 0.035 * nz(0, i * 0.3, k) + (-(r * 2.2) * clamp((abs(i / n - 0.5) * 2 - 0.55) / 0.45) ** 2), 0)) for i in range(n + 1)]
    tube(sh, pts, [r * (1.25 - 0.7 * i / n) * (1 + 0.12 * nz(k, i * 0.5, 4)) for i in range(n + 1)], segs=10, tile=0.5, broken_end=0.05)
    for t in range(3):
        i = rng.randint(6, n - 3); a = rng.uniform(-1.2, 1.2); ln = rng.uniform(0.25, 0.6)
        tw = [pts[i] + (ax * math.cos(a) + az * math.sin(a) + Vector((0, 0.35, 0))) * (ln * q / 5) for q in range(6)]
        tube(sh, tw, [r * 0.3 * (1 - q / 7) for q in range(6)], segs=6, tile=0.5, broken_end=0.01)

def standing_plank(s, part, rng):
    sh = shape(part, 'dock-and-boardwalk-wood'); c, ax, az = frame_of(s); w, hgt, th = s['size']
    lean = Vector((0.07, 1, -0.05)).normalized(); across = ax; thick = lean.cross(across).normalized()
    top = c + thick * (th / 2)
    plank(sh, Vector((top.x, c.y, top.z)), lean, across, hgt, w, th, rng, ragged=0.03, ends=(0, -0.02))

def snapped_post(s, part, rng):
    sh = shape(part, 'dock-and-boardwalk-wood'); c = Vector(s['centre']); r = s['size'][0] / 2; hgt = s['size'][1]; n = 12
    for off in (Vector((0, 0, 0)), Vector((1.35, 0, 0.05))):
        pts = [c + off + Vector((0.02 * nz(i * 0.4, off.x, 0), -hgt / 2 - 0.3 + (hgt + 0.3 + (0.25 if off.x else 0)) * i / n, 0.03 * i / n)) for i in range(n + 1)]
        tube(sh, pts, [r * (1.1 - 0.1 * i / n) for i in range(n + 1)], segs=10, tile=0.5, broken_end=0.09)

def bed(s, part, trees):
    sh = shape(part, 'silt-floor'); c = Vector(s['centre']); sx, _, sz = s['size']; cell = SH['bed']['cellM']
    nx, nzz = int(sx / cell), int(sz / cell); P, UV, C = [], [], []
    for i in range(nzz + 1):
        row, uvr, cr = [], [], []
        for j in range(nx + 1):
            x = c.x - sx / 2 + sx * j / nx; z = c.z - sz / 2 + sz * i / nzz
            edge = min(j, nx - j, i, nzz - i) > 0
            y = BED_Y + (SH['bed']['bumpM'] * fbm(x * 0.35, 0, z * 0.35) if edge else 0)
            for t in trees:
                dd = math.hypot(x - t['centre'][0], z - t['centre'][2]); y += (0.5 * math.exp(-(dd / (t['size'][0] * 0.9)) ** 2) if edge else 0)
            row.append((x, y, z)); uvr.append((x / 2, z / 2)); cr.append((0, 1, 0))
        P.append(row); UV.append(uvr); C.append(cr)
    sh.grid(P, UV, C, (c.x, BED_Y - 5, c.z))

def ico(level):
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=level, radius=1.0)
    V = [tuple(v.co) for v in bm.verts]; F = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
    return V, F

def solids_mesh(passing, skip=()):
    """The plain solids of the outside areas of world/layout.json, in the layout's frame, for rays."""
    V, F = [], []
    for a in LAY['areas']:
        if not a.get('fog_end_m'): continue
        for s_ in a['solids']:
            if s_['kind'] in passing or s_['name'] in skip or (s_['kind'] == 'floor' and s_['centre'][1] < WATER_Y): continue
            c, ax, az = frame_of(s_); hx, hy, hz = [v / 2 for v in s_['size']]
            pieces = [(c, hx, hy, hz)]
            if s_['kind'] == 'tree':
                # A trunk is as wide as the layout says at the water line and narrows above its buttress (the layout's own note).
                top = c.y + hy; cut = WATER_Y + SH['trunk']['buttressHeightM'][0] / 2; k = SH['trunk']['aboveButtressOfWidth'] * 1.5
                if cut < top: pieces = [(Vector((c.x, (c.y - hy + cut) / 2, c.z)), hx, (cut - c.y + hy) / 2, hz), (Vector((c.x, (cut + top) / 2, c.z)), hx * k, (top - cut) / 2, hz * k)]
            for c, hx, hy, hz in pieces:
                base = len(V)
                for dx in (-1, 1):
                    for dy in (-1, 1):
                        for dz in (-1, 1): V.append(tuple(c + ax * (dx * hx) + Vector((0, dy * hy, 0)) + az * (dz * hz)))
                F += [[base + i for i in f] for f in ([0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5])]
    return V, F

def canopy(part):
    """The canopy over the outside areas: a closed sheet that casts, crown masses on it, and the gaps of the shafts."""
    Cn = SH['canopy']; sh = shape(part, 'canopy-leaf'); rng = rng_for('canopy')
    outside = [a for a in LAY['areas'] if a.get('fog_end_m')]
    lo = [min(a['bounds']['min'][i] for a in outside) for i in range(3)]; hi = [max(a['bounds']['max'][i] for a in outside) for i in range(3)]
    span = hi[0] - lo[0]
    inside = [a for a in LAY['areas'] if not a.get('fog_end_m') and a['bounds']['max'][0] - a['bounds']['min'][0] < span]
    x0, x1, z0, z1 = lo[0] - Cn['marginM'], hi[0] + Cn['marginM'], lo[2] - Cn['marginM'], hi[2] + Cn['marginM']
    yR = Cn['roofM']; s = SUN.normalized()
    shafts = []
    from mathutils.bvhtree import BVHTree
    tree = BVHTree.FromPolygons(*solids_mesh(SH['canopy']['beamsPass'])); side_u = Vector((-s.z, 0, s.x)).normalized(); side_v = s.cross(side_u)
    def free(P, r):
        return all(tree.ray_cast(P + side_u * (a * r) + side_v * (b * r) + s * 1.5, s, 400)[0] is None for a, b in ((0, 0), (0.6, 0), (-0.6, 0), (0, 0.6), (0, -0.6)))
    for sf in Cn['shafts']:
        asked = Vector((sf['lands'][0], WATER_Y, sf['lands'][1])); P = None
        for ring in range(0, 22):
            for q in range(8 if ring else 1):
                cand = asked + Vector((math.cos(q * math.pi / 4 + ring), 0, math.sin(q * math.pi / 4 + ring))) * (ring * 0.4)
                if P is None and free(cand, sf['radiusM']): P = cand
        sf = {**sf, 'asked': sf['lands'], 'free': P is not None}
        P = P or asked; sf['lands'] = [round(P.x, 2), round(P.z, 2)]
        ts = {'roof': (yR - P.y) / s.y, 'far wall': (z0 - P.z) / s.z, 'side wall': (x1 - P.x) / s.x}
        where = min(ts, key=lambda q: ts[q]); H = P + s * ts[where]
        shafts.append({**sf, 'gap': [round(v, 2) for v in H], 'in': where, 'P': P})
    def off_axis(c):
        """How far a point stands from the nearest shaft's axis, less that shaft's radius: below zero it is in a gap."""
        best = 1e9
        for sf in shafts:
            d = c - sf['P']; d = d - s * d.dot(s)
            best = min(best, d.length - sf['radiusM'] * (1 + Cn['ragged'] * nz(c.x * 0.8, c.y * 0.8, c.z * 0.8)))
        return best
    def floor_of(x, z):
        b = Cn['skirtBottomM'] + 1.2 * nz(x * 0.3, 7, z * 0.3)
        for a in inside:
            if a['bounds']['min'][0] - 2 < x < a['bounds']['max'][0] + 2 and a['bounds']['min'][2] - 2 < z < a['bounds']['max'][2] + 2: b = max(b, a['bounds']['max'][1] + Cn['overInsideM'])
        return b
    cell = Cn['cellM']
    def sheet(f, na, nb, inside_pt):
        V = [[f(a / na, b / nb) for b in range(nb + 1)] for a in range(na + 1)]
        for a in range(na):
            for b in range(nb):
                q = [V[a][b], V[a][b + 1], V[a + 1][b + 1], V[a + 1][b]]
                c = (Vector(q[0]) + Vector(q[1]) + Vector(q[2]) + Vector(q[3])) / 4
                if off_axis(c) < 0: continue
                sh.grid([[q[0], q[1]], [q[3], q[2]]], [[(0, 0), (1, 0)], [(0, 1), (1, 1)]], [[(0, 0, 0)] * 2] * 2, inside_pt)
    mid = ((x0 + x1) / 2, 0.0, (z0 + z1) / 2)
    sheet(lambda a, b: (x0 + (x1 - x0) * a, yR + Cn['roofBumpM'] * fbm(a * 9, 0, b * 14), z0 + (z1 - z0) * b), int((x1 - x0) / cell), int((z1 - z0) / cell), mid)
    def far(a, b):
        x = x0 + (x1 - x0) * a; fl = floor_of(x, z0); return (x, fl + (yR + 1.0 - fl) * b, z0 + 0.8 * nz(x * 0.2, b * 3, 0))
    def east(a, b):
        z = z0 + (z1 - z0) * a; fl = floor_of(x1, z); return (x1 + 0.8 * nz(0, b * 3, z * 0.2), fl + (yR + 1.0 - fl) * b, z)
    sheet(far, int((x1 - x0) / cell), 12, mid); sheet(east, int((z1 - z0) / cell), 12, mid)
    # Crown masses, placed by the seed: none where it would stand in a shaft.
    V1, F1 = ico(1); V2, F2 = ico(2); step = Cn['crownEveryM']; crowns = 0
    def crown(c, r, fine):
        nonlocal crowns
        if off_axis(c) < r * 0.8: return
        V, F = (V2, F2) if fine else (V1, F1); k = rng.random() * 100; out = []
        for v in V:
            g = 1 + 0.38 * fbm(v[0] * 1.6 + k, v[1] * 1.6, v[2] * 1.6, 3)
            out.append((c.x + v[0] * r * g, min(c.y + v[2] * r * g * Cn['crownSquash'], 19.5), c.z - v[1] * r * g))
        sh.tris(out, [f[::-1] for f in F], [(0.5 + math.atan2(v[1], v[0]) / (2 * math.pi), 0.5 + v[2] / 2) for v in V], [(0, 0, 0)] * len(V)); crowns += 1
    x = x0
    while x <= x1:
        z = z0
        while z <= z1:
            crown(Vector((x + rng.uniform(-1, 1) * step * 0.4, yR + rng.uniform(-1.4, 0.6), z + rng.uniform(-1, 1) * step * 0.4)), rng.uniform(*Cn['crownRadiusM']), False)
            z += step
        fl = floor_of(x, z0); y = fl + 1.0
        while y < yR:
            crown(Vector((x + rng.uniform(-1, 1), y, z0 + rng.uniform(-0.6, 1.2))), rng.uniform(*Cn['crownRadiusM']) * 0.85, True); y += step * 0.8
        x += step
    z = z0
    while z <= z1:
        fl = floor_of(x1, z); y = fl + 1.0
        while y < yR:
            crown(Vector((x1 + rng.uniform(-1.2, 0.6), y, z + rng.uniform(-1, 1))), rng.uniform(*Cn['crownRadiusM']) * 0.85, True); y += step * 0.8
        z += step
    return {'unit': UNIT, 'part': part, 'sun': list(SUN), 'bounds': {'x': [x0, x1], 'z': [z0, z1], 'roofY': yR}, 'crowns': crowns,
            'shafts': [{k: v for k, v in sf.items() if k != 'P'} for sf in shafts]}

GAPS = None
def build():
    global GAPS
    GAPS = canopy(f'{UNIT}.canopy')
    solids = AREA['solids']; trees = [s for s in solids if s['kind'] == 'tree']; door = AREA['doors'][0]['p'] if AREA.get('doors') else None
    for s in solids:
        part = f"{UNIT}.{slug(s['name'])}"; rng = rng_for(s['name']); kind, name = s['kind'], s['name'].lower()
        if kind == 'platform': deck(s, part, rng, break_at=door)
        elif kind == 'tree': trunk(s, part, rng)
        elif kind == 'floor': bed(s, part, trees)
        elif kind == 'pillar': snapped_post(s, part, rng)
        elif kind == 'prop' and 'branch' in name: branch(s, part, rng)
        elif kind == 'prop' and 'plank' in name: standing_plank(s, part, rng)
        # The water's sheet is look_builder's; the vine curtain moves with the state and is built with its mechanism.

def to_blender():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    mats = {}
    made = []
    for part, by_mat in PARTS.items():
        for mat, sh in by_mat.items():
            if not sh.f: continue
            me = bpy.data.meshes.new(f'{part}:{mat}')
            me.from_pydata([(p[0], -p[2], p[1]) for p in sh.v], [], sh.f)
            uv = me.uv_layers.new(name='UVMap'); col = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
            for li, loop in enumerate(me.loops): uv.data[li].uv = sh.uv[loop.vertex_index]
            for vi, cc in enumerate(sh.col): col.data[vi].color = (cc[0], cc[1], cc[2], 1.0)
            for poly in me.polygons: poly.use_smooth = True
            if mat not in mats:
                mats[mat] = bpy.data.materials.new(mat); mats[mat].use_backface_culling = mat != 'hanging-moss'
            me.materials.append(mats[mat]); me.update()
            ob = bpy.data.objects.new(f'{part}:{mat}', me); ob['part'] = part
            bpy.context.scene.collection.objects.link(ob); made.append(ob)
    return made, mats

def export(objects, out):
    os.makedirs(out, exist_ok=True)
    table = []
    for part in sorted({o['part'] for o in objects}):
        bpy.ops.object.select_all(action='DESELECT')
        mine = [o for o in objects if o['part'] == part]
        for o in mine: o.select_set(True)
        bpy.context.view_layer.objects.active = mine[0]
        file = os.path.join(out, part.split('.', 1)[1] + '.glb')
        bpy.ops.export_scene.gltf(filepath=file, export_format='GLB', use_selection=True, export_yup=True, export_apply=True, export_tangents=True,
                                  export_normals=True, export_texcoords=True, export_materials='EXPORT', export_vertex_color='ACTIVE', export_all_vertex_colors=True,
                                  export_active_vertex_color_when_no_material=True, export_extras=False, export_animations=False, export_cameras=False, export_lights=False)
        table.append({'part': part, 'file': os.path.relpath(file, ROOT).replace(os.sep, '/'), 'materials': sorted({o.data.materials[0].name for o in mine}),
                      'triangles': sum(len(p.vertices) - 2 for o in mine for p in o.data.polygons), 'bytes': os.path.getsize(file)})
    json.dump({'unit': UNIT, 'seed': SEED, 'blender': bpy.app.version_string, 'parts': table}, open(os.path.join(out, 'models.json'), 'w', encoding='utf8'), indent=1)
    json.dump(GAPS, open(os.path.join(out, 'canopy-gaps.json'), 'w', encoding='utf8'), indent=1)
    return table

def render(mats, png, view):
    """A working look at the shapes alone: one sun at the layout's own direction over a plain even ground. Never the world's own frame."""
    Rr = SH['render']; sc = bpy.context.scene
    key = CFG['views'][view]['beside']; cam_of = [c for c in AREA['cameras'] if c['picture'] == CFG['keys'][key]['now']][0]
    for name, m in mats.items():
        m.use_nodes = True; bsdf = m.node_tree.nodes.get('Principled BSDF'); cc = Rr['colours'].get(name, [0.4, 0.4, 0.4])
        bsdf.inputs['Base Color'].default_value = (cc[0], cc[1], cc[2], 1); bsdf.inputs['Roughness'].default_value = 0.85
    w = [s for s in AREA['solids'] if s['kind'] == 'water'][0]
    bpy.ops.mesh.primitive_plane_add(size=1, location=(w['centre'][0], -w['centre'][2], WATER_Y)); pl = bpy.context.object; pl.scale = (w['size'][0] * 6, w['size'][2] * 6, 1)
    wm = bpy.data.materials.new('black-swamp-water'); wm.use_nodes = True; b = wm.node_tree.nodes['Principled BSDF']; cc = Rr['colours']['black-swamp-water']
    b.inputs['Base Color'].default_value = (cc[0], cc[1], cc[2], 1); b.inputs['Roughness'].default_value = Rr['waterRoughness']; b.inputs['Specular IOR Level'].default_value = 0.0; pl.data.materials.append(wm)
    cam = bpy.data.cameras.new('view'); ob = bpy.data.objects.new('view', cam); sc.collection.objects.link(ob); sc.camera = ob
    p, la = cam_of['p'], cam_of['look_at']; ob.location = (p[0], -p[2], p[1])
    d = Vector((la[0] - p[0], -(la[2] - p[2]), la[1] - p[1])); ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cam.sensor_fit = 'VERTICAL'; cam.angle_y = math.radians(cam_of['vfov_deg']); cam.clip_start = 0.05; cam.clip_end = 400
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = Rr['sun']; sun.angle = math.radians(2); so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so)
    so.rotation_euler = Vector((SUN.x, -SUN.z, SUN.y)).to_track_quat('Z', 'Y').to_euler()
    sc.world = bpy.data.worlds.new('ground'); sc.world.use_nodes = True; bg = sc.world.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (Rr['ground'], Rr['ground'], Rr['ground'], 1); bg.inputs['Strength'].default_value = 1.0
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(flag('samples', Rr['samples'])); sc.cycles.use_denoising = True
    scale = float(flag('scale', Rr['scale']))
    sc.render.resolution_x = int(cam_of['picture_size'][0] * scale); sc.render.resolution_y = int(cam_of['picture_size'][1] * scale); sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = png; sc.view_settings.view_transform = 'Standard'
    bpy.ops.render.render(write_still=True)

def sun_check(objects):
    """Measured by rays against everything built here: does each shaft's axis reach the sun, and how much else does."""
    from mathutils.bvhtree import BVHTree
    V, F = [], []
    for o in objects:
        base = len(V); V += [tuple(v.co) for v in o.data.vertices]; F += [[base + i for i in p.vertices] for p in o.data.polygons]
    # The things of world/layout.json in the outside areas that this script does not build stand in the check as their plain solids.
    V2, F2 = solids_mesh(('water', 'void'), skip={s_['name'] for s_ in AREA['solids']}); base = len(V)
    V += [(p[0], -p[2], p[1]) for p in V2]; F += [[base + i for i in f] for f in F2]
    tree = BVHTree.FromPolygons(V, F); s = Vector((SUN.x, -SUN.z, SUN.y)).normalized()
    def lit(p, skip=0.05): return tree.ray_cast(Vector((p[0], -p[2], p[1])) + s * skip, s, 400)[0] is None
    def stopped_by(p, skip):
        hit = tree.ray_cast(Vector((p[0], -p[2], p[1])) + s * skip, s, 400)
        return None if hit[0] is None else [round(hit[0].x, 1), round(hit[0].z, 1), round(-hit[0].y, 1)]
    for sf in GAPS['shafts']:
        p = (sf['lands'][0], WATER_Y, sf['lands'][1]); sf['axisStoppedAt'] = stopped_by(p, 1.5)
        print('SHAFT', sf['name'], 'gap', sf['gap'], sf['in'], 'lands', sf['lands'], 'axis stopped at:', sf['axisStoppedAt'])
    rng = rng_for('sun-check'); b = GAPS['bounds']; n = 4000; seen = 0; stray = 0
    for i in range(n):
        p = Vector((rng.uniform(b['x'][0] + 6, b['x'][1] - 6), rng.uniform(WATER_Y, 6.0), rng.uniform(b['z'][0] + 6, b['z'][1] - 6)))
        if lit(p):
            seen += 1
            near = min((((p - Vector((sf['lands'][0], WATER_Y, sf['lands'][1]))) - SUN.normalized() * (p - Vector((sf['lands'][0], WATER_Y, sf['lands'][1]))).dot(SUN.normalized())).length - sf['radiusM'] - 1.5) for sf in GAPS['shafts'])
            stray += near > 0
    GAPS['check'] = {'points': n, 'seeTheSun': seen, 'ofThoseOutsideEveryShaft': stray, 'note': 'points by the seed between the water and 6 m over the outside areas; rays against the shapes of this script and the plain solids of the other outside things of world/layout.json; outside means more than a shaft radius and 1.5 m from every axis'}
    print('SUNCHECK', GAPS['check'])

build()
objects, mats = to_blender()
sun_check(objects)
if flag('out'):
    for row in export(objects, flag('out')): print('MADE', row['file'], row['triangles'], 'triangles', row['bytes'], 'bytes', row['materials'])
if flag('render'): render(mats, flag('render'), flag('view', f'{UNIT}.look'))
