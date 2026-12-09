# Builds the flooded room (area 7): its stone, laid by the hall's script, and the things of the room that are no laid stone
# (the lead's notes n2482, n2700 point 4 and n2880 points 4 and 6: what lies under the water is the room's, and the two carved
# heads on the right wall are part of the walls). The stone's script is pipeline/blender/roots/build.py, which builds the unit
# whose folder its file lies in: this file runs it as a file of this folder, with shapes.json beside it, and hands it the room's
# things between its stone and its writing, so that one table names every file. A unit whose shapes name no `things` is built
# as before, to the same bytes.
#   blender -b --python pipeline/blender/flooded/build.py -- --out <folder>
# Lives only on the bake branch: it imports bpy. What it writes goes onto the unit's branch with this branch and commit named.
# Every thing is built in the layout's frame (+y up) and stands at its place with no pose, inside its own box of
# world/layout.json. No box of the layout moves. The back wall's three carved heads are built here since take 41 (the lead's
# own mail of 7:05 AM MT, Dec 7, 2026: the three heads only), each inside its box. The back wall's ray is not built here: that
# step stays stopped until the lead's word.
import bpy, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
HALLS = os.path.join(HERE, '..', 'roots', 'build.py')
MARK = '# The smaller sets first'
SOURCE = open(HALLS, encoding='utf8').read()
if SOURCE.count(MARK) != 1: raise SystemExit('the hall\'s script has no one place where its sets begin: ' + MARK)
HEAD, TAIL = SOURCE.split(MARK)
G = {'__file__': os.path.abspath(__file__), '__name__': '__main__'}
exec(compile(HEAD, HALLS, 'exec'), G)   # the hall's shapes and writers, nothing built yet

# The writers of turned shapes, strands and flat faces are the side room's (pipeline/blender/sideroom/build.py): one source for both rooms.
SIDE = os.path.join(HERE, '..', 'sideroom', 'build.py'); FROM, TO = "OPEN = G['OPEN']\n", 'def things():'
SIDE_SOURCE = open(SIDE, encoding='utf8').read()
if SIDE_SOURCE.count(FROM) != 1 or SIDE_SOURCE.count(TO) != 1: raise SystemExit('the side room\'s script has no one place where its writers stand')
W = {'G': G, 'math': math}
exec(compile(FROM + SIDE_SOURCE.split(FROM)[1].split(TO)[0], SIDE, 'exec'), W)
OPEN, HOLLOW, SIDES, unit, cross, frame = (W[k] for k in ('OPEN', 'HOLLOW', 'SIDES', 'unit', 'cross', 'frame'))

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def bell(x, s): return math.exp(-(x / s) ** 2)

def taper(sh, pts, radii, sides, mask=OPEN, tone=None):
    """A round strand through `pts` whose radius changes along it, open at its ends."""
    rings, d = [], (0.0, 0.0, 1.0)
    for i, p in enumerate(pts):
        step = tuple(pts[min(i + 1, len(pts) - 1)][a] - pts[max(i - 1, 0)][a] for a in range(3))
        if sum(c * c for c in step) > 1e-12: d = unit(step)   # where two points fall together (a strand held at its box's end) the strand keeps its way
        u, w = frame(d); base = len(sh.v); r = radii[i]
        sh.add([tuple(p[a] + r * (math.cos(2 * math.pi * k / sides) * u[a] + math.sin(2 * math.pi * k / sides) * w[a]) for a in range(3)) for k in range(sides)], [],
               [(2 * math.pi * r * k / sides, float(i)) for k in range(sides)], [mask] * sides, None if tone is None else [tone] * sides); rings.append(base)   # `tone`: the maker's tone of the whole strand (`_TONE`), where one is given
    for i in range(len(rings) - 1):
        for k in range(sides): k1 = (k + 1) % sides; sh.f.append([rings[i] + k, rings[i] + k1, rings[i + 1] + k1, rings[i + 1] + k])

def strand_tone(K, c):
    """Take 29 (S09): a hanging root's own tone, one number for the whole strand, out of the range `tone` of its row by the row's seed and the strand's number alone (no draw of the strand's shape is used for it, so that no strand moves). None where the row names no `tone`."""
    return __import__('random').Random(K['seed'] * 7919 + c).uniform(*K['tone']) if K.get('tone') else None

def outline(u, v, P):
    """How far inside a head's outline a point of its box's face lies: 1 at its middle, 0 at its edge and beyond. The jaw narrows toward the chin."""
    jaw = P['wide01'] - P['jaw01'] * (clamp((-v - 0.1) / 0.85) ** 1.3)
    return max(0.0, 1.0 - (u / jaw) ** 2 - (v / 0.95) ** 2)

def relief(u, v, P):
    """A carved head as a relief on a wall: how far it stands out at a point of its box's face, as a share of the box's depth,
    how open its skin lies there (the look's blue mask), and whether the point belongs to the head at all.
    u: across, -1 to 1; v: up, -1 to 1. A bald head: brow, closed eyes in their hollows, a broad nose, cheeks, lips, the mouth, the chin, the ears."""
    C_ = P.get('crisp01', 0.0); cb = (lambda x, w: (1.0 - C_) * bell(x, w) + C_ * max(0.0, 1.0 - abs(x) / (1.7 * w))) if C_ else bell   # `crisp01` (take 35, S09): how far the brow's ridge, the nose's two sides and the lips are cut as flat planes that meet in an edge, in the place of a round swell; S09's head is cut in planes, a round swell reads as wax
    a = abs(u); e = outline(u, v, P); on = clamp(e * P.get('edgeOn', 8.0))   # `edgeOn` (take 30): how soon inside the outline the features stand whole; a lower number lets them fade over a wider band, so that no crease runs along a whole head's jaw
    d = P['dome01'] * math.sqrt(e)
    brow = P['brow01'] * cb(v - 0.24 - P.get('browArch01', 0.0) * (bell(a - 0.3, 0.25) - 0.6), P.get('browTall01', 0.07)) * (1.0 - 0.35 * bell(u, 0.1)) * bell(max(0.0, a - P.get('browWide01', 0.5)), 0.12)   # `browWide01` (take 27): where the ridge begins to end toward the temple; `browTall01` (take 26): how tall the ridge is; a taller, lower one is a brow, a short high one sits on the head like a cap's edge
    socket = bell(a - 0.31, 0.16) * bell(v - 0.11, 0.085); lid = P['lid01'] * bell(a - 0.31, P.get('lidWide01', 0.11)) * bell(v - 0.10, P.get('lidTall01', 0.04)) - P.get('seam01', 0.0) * bell(a - 0.31, P.get('lidWide01', 0.11)) * bell(v - 0.10 + P.get('seamDown01', 0.0), P.get('seamTall01', 0.02))   # a shut eye: the lid's bulge over the ball, and (take 23) the seam where the two lids meet, cut under its middle
    t = clamp((0.22 - v) / 0.44)   # `bridge01` (take 30, S09): how high the nose stands at its top, between the eyes, where it comes out of the brow; `noseRun`: how late it rises toward its tip (1: one straight ridge)
    along_nose = 1.0 if -0.22 <= v <= 0.24 else (bell(v + 0.22, P.get('noseUnder01', 0.045)) if v < -0.22 else bell(v - 0.24, 0.05))
    nose = (P.get('bridge01', 0.05) + P['nose01'] * t ** P.get('noseRun', 1.3)) * cb(u, 0.055 + P['noseWide01'] * t) * along_nose + 0.07 * bell(a - 0.13, 0.06) * bell(v + 0.2, 0.05)
    NT = P.get('noseTip')   # take 31 (S09): the nose ends in no point: a round ball at its tip, above its foot, and (`browArch01`) the brow no straight ledge: it rises over each eye and falls toward the nose and the temple
    if NT: nose += NT['by01'] * bell(u, NT['wide01']) * bell(v - NT['at01'], NT['tall01'])
    cheek = P.get('cheek01', 0.05) * bell(a - 0.42, 0.2) * bell(v + 0.1, 0.2)
    LW = P.get('lipsWide', 1.0)   # take 29 (S09): how wide the lips are, as a share of what they were: S09's mouth is small and shut, hardly wider than the nose
    LP = P.get('lipsAt')   # `lipsAt` (take 35, S09): where the two lips and the line between them lie and how tall each is; S09's lips lie close under the nose, one thin line between them, the lower the smaller: far apart and as tall as the nose's foot they read as a stack of ridges (the page's still of take 34)
    if LP: lips = P['lips01'] * (bell(u, 0.26 * LW) * cb(v - LP['upper'], LP['upperTall']) + LP['lower01'] * bell(u, 0.22 * LW) * cb(v - LP['lower'], LP['lowerTall'])) + 0.5 * P['chin01'] * bell(u, 0.3) * bell(v + 0.5, 0.2)
    else: lips = P['lips01'] * (bell(u, 0.26 * LW) * bell(v + 0.43, 0.045) + bell(u, 0.22 * LW) * bell(v + 0.6, 0.05)) + 0.5 * P['chin01'] * bell(u, 0.3) * bell(v + 0.5, 0.2)   # the lips, on a muzzle that carries them forward
    mouth = bell(u, P['mouthWide01']) * bell(v - (LP['line'] if LP else -0.515), P['mouthTall01']); chin = P['chin01'] * bell(u, 0.2) * bell(v + 0.78, 0.12)
    E = P.get('eyes')   # open eyes (T-I): the ball of the eye between two lids, a ring cut into it and the pupil sunk in its middle, in the place of the shut lid
    if E:
        rr = math.hypot(a - 0.31, (v - 0.10) * E['tall']); almond = bell(a - 0.31, E['wide01']) * bell(v - 0.10, E['open01'])
        lid = E['ball01'] * almond + E['lid01'] * bell(a - 0.31, E['wide01'] * 1.25) * (bell(v - 0.10 - 1.6 * E['open01'], E['open01'] * 0.45) + 0.7 * bell(v - 0.10 + 1.6 * E['open01'], E['open01'] * 0.45)) \
            - E['ring01'] * bell(rr - E['ringAt01'], E['ringWide01']) - E['pupil01'] * bell(rr, E['pupilWide01'])
        if E.get('rim01'):   # take 8 (T-I): one raised rim right round the eye, and a cut between it and the ball, so that the eye reads as open from afar
            q = math.sqrt(((a - 0.31) / E['wide01']) ** 2 + ((v - 0.10) / E['open01']) ** 2)
            lid += E['rim01'] * bell(q - E['rimAt'], E['rimWide']) - E['groove01'] * bell(q - E['grooveAt'], E['grooveWide'])
    d += on * (brow - P['socket01'] * socket + lid + nose + cheek + lips - P['mouth01'] * mouth + chin)
    BA = P.get('band'); band = 0.0   # take 13 (S10): a flat band over the brow, squared at both its ends, with upright cuts across it: part of the head's own stone, no block laid on it
    if BA:
        band = clamp((BA['tall'] / 2 - abs(v - BA['at'])) / BA['edge']) * clamp((BA['wide'] - a) / BA['edge']); fr = (u / BA['wide'] * BA['cuts'] / 2) % 1.0
        d = max(d, band * (BA['top01'] - BA['cut01'] * clamp((0.1 - abs(fr - 0.5)) / 0.04)))
    ear = bell(a - P['earAt01'], P.get('earWide01', 0.065)) * bell(v - P.get('earMid01', 0.02), P.get('earTall01', 0.2)); d = max(d, P['ear01'] * ear)   # `earMid01`, `earTall01`, `earWide01` (take 26): S09's ears are long, their lobes hang to the jaw
    open01 = clamp(1.0 - 1.5 * mouth * (P['mouth01'] / 0.2) - 0.8 * socket + 6.0 * lid - (3.0 * bell(rr, E['pupilWide01']) if E else 0.0)) * clamp(0.35 + e * 5.0 + ear * 3.0)
    return clamp(d, 0.0, 0.98), open01, (e > 0.004 or ear > 0.08 or band > 0.02)

def things():
    """The room's things that are no laid stone, each inside its own box of the layout."""
    SH, AREA, UNIT, TIER, ST, MID = G['SH'], G['AREA'], G['UNIT'], G['TIER'], G['ST'], G['MID']; shape, slug, box_of, rng_for, block, noise, Vector = (G[k] for k in ('shape', 'slug', 'box_of', 'rng_for', 'block', 'noise', 'Vector'))
    T = SH.get('things')
    if not T: return {}
    solids = {s['name']: s for s in AREA['solids']}; rough = 'folder' in TIER; facts = {}
    part = lambda s: f"{UNIT}.{slug(s['name'])}"

    for K in T.get('blocks', ()):   # one worn block each: the sunken plank, the broken piece of stone
        s = solids[K['thing']]; lo, hi = box_of(s)
        block(shape(part(s), slug(K['material'])), lo, hi, rng_for(s['name']), seen=((1, 1),) + SIDES, unseen=((1, -1),), of={**ST['floor'], **K['of']})
    facts['blocks'] = len(T.get('blocks', ()))

    K = T.get('roots')
    if K:   # the pale roots on the pool's floor: strands that lie on it along the box's long way, wander, thin out and fork
        s = solids[K['thing']]; lo, hi = box_of(s); rng = rng_for(s['name']); sh = shape(part(s), slug(K['material'])); n = K['roughSides'] if rough else K['sides']
        long = 2 if s['size'][2] >= s['size'][0] else 0; wide = 2 - long; m = K['roughCuts'] if rough else K['cuts']; made = 0
        def strand(start, way, length, r0, r1, swing, depth):
            nonlocal made
            ph, k = rng.uniform(0, 2 * math.pi), rng.uniform(*K['bendsPerM']) * 2 * math.pi; drift = rng.uniform(-1, 1) * K['driftM']; pts, radii = [], []
            for i in range(m + 1):
                f = i / m; r = r0 + (r1 - r0) * f; p = [0.0, 0.0, 0.0]
                p[long] = clamp(start[long] + way * length * f, lo[long] + r, hi[long] - r)
                p[wide] = clamp(start[wide] + swing * (math.sin(ph + k * length * f) - math.sin(ph)) + drift * f, lo[wide] + r, hi[wide] - r)
                p[1] = min(lo[1] + r + K['humpM'] * abs(math.sin(ph * 1.7 + f * 5.0)) * f, hi[1] - r)
                pts.append(tuple(p)); radii.append(r)
            taper(sh, pts, radii, n); made += 1
            if depth > 0:
                for _ in range(K['forks']):
                    i = rng.randrange(m // 4, m - 1); strand(pts[i], way if rng.random() < 0.8 else -way, length * (1 - i / m) * rng.uniform(0.5, 0.9) + 0.05, radii[i] * 0.7, K['tipM'], swing * 1.4, depth - 1)
        for c in range(K['count']):
            start = [0.0, 0.0, 0.0]; way = 1 if c % 2 == 0 else -1
            start[long] = (lo[long] if way > 0 else hi[long]) + way * rng.uniform(0.0, 0.25) * s['size'][long]; start[wide] = lo[wide] + s['size'][wide] * (c + 0.5) / K['count']
            strand(start, way, s['size'][long] * rng.uniform(*K['long01']), rng.uniform(*K['thickM']), K['tipM'], K['swingM'], 1)
        facts['roots'] = {'strands': made, 'sides': n}

    for K in T.get('lumps', ()):   # take 41 (S10): the sunken boulder is no sawn block: a round worn rock, dented and pitted, sunk a little into the floor, moss on its upper side by the look's red mask, and water weed in tufts at its foot and on it, all inside its own box
        s = solids[K['thing']]; lo, hi = box_of(s); sh = shape(part(s), slug(K['material'])); c = (s['centre'][0], s['centre'][1] - K['sinkM'], s['centre'][2]); h = [v / 2 for v in s['size']]; nr, ns = (K['roughRings'], K['roughAround']) if rough else (K['rings'], K['around']); so = K['seed'] * 7.9
        def lump_at(d, K=K, so=so, c=c, h=h, lo=lo, hi=hi):   # the rock's point along the way `d` from its middle, and how far a dent draws it in there (0 to 1)
            dent = 0.5 + 0.5 * noise.noise(Vector((d[0] * K['dents'] + so, d[1] * K['dents'], d[2] * K['dents']))); fine = 0.5 + 0.5 * noise.noise(Vector((d[0] * K['fines'] + so, d[1] * K['fines'] + 1.7, d[2] * K['fines'])))
            r = 1.0 - K['dent01'] * dent - K['fine01'] * fine; q = [math.copysign(abs(d[a_]) ** K['square'], d[a_]) for a_ in range(3)]
            return tuple(clamp(c[a_] + h[a_] * r * q[a_], lo[a_], hi[a_]) for a_ in range(3)), dent, fine
        V, UV, MS, TN_ = [], [], [], []
        def lump_point(d, u_, v_):
            p_, dent, fine = lump_at(d); V.append(p_); UV.append((u_, v_))
            MS.append((clamp(K['moss01'] * clamp((d[1] - K['mossFrom']) / 0.5) * (0.5 + noise.noise(Vector((p_[0] / K['mossM'], so, p_[2] / K['mossM']))))), 1.0, clamp(1.0 - K['shut01'] * clamp((fine - 0.55) / 0.2))))
            TN_.append(K['tone'] * (1.0 + K['toneM'] * noise.noise(Vector((p_[0] / K['toneScaleM'], p_[1] / K['toneScaleM'] + so, p_[2] / K['toneScaleM']))) - K['pitDark01'] * clamp((fine - 0.55) / 0.2)))
        lump_point((0.0, 1.0, 0.0), 0.5, 0.0)
        for i in range(1, nr):
            for j in range(ns): ph, th = math.pi * i / nr, 2 * math.pi * j / ns; lump_point((math.sin(ph) * math.cos(th), math.cos(ph), math.sin(ph) * math.sin(th)), j / ns, i / nr)
        lump_point((0.0, -1.0, 0.0), 0.5, 1.0); at_ = lambda i, j: 1 + (i - 1) * ns + j % ns; last = len(V) - 1
        F = [[0, at_(1, j + 1), at_(1, j)] for j in range(ns)] + [[at_(i, j), at_(i, j + 1), at_(i + 1, j + 1), at_(i + 1, j)] for i in range(1, nr - 1) for j in range(ns)] + [[last, at_(nr - 1, j), at_(nr - 1, j + 1)] for j in range(ns)]
        sh.add(V, F, UV, MS, TN_)
        WD = K.get('weeds'); blades = 0
        if WD:
            ws = shape(part(s), slug(WD['material'])); wr = __import__('random').Random(WD['seed'])
            for _ in range(WD['roughTufts'] if rough else WD['tufts']):
                an0 = wr.uniform(0, 2 * math.pi); up0 = wr.uniform(0.5, 1.0) if wr.random() < WD['top01'] else wr.uniform(-0.15, 0.1); cs = math.sqrt(max(0.0, 1.0 - up0 * up0)); foot = lump_at((cs * math.cos(an0), up0, cs * math.sin(an0)))[0]; nb = wr.randint(*WD['blades']); nb = max(2, nb // 2) if rough else nb; nc = WD['roughCuts'] if rough else WD['cuts']
                for _b in range(nb):
                    an = wr.uniform(0, 2 * math.pi); r0 = wr.uniform(*WD['wideM']); ln = wr.uniform(*WD['longM']); lean = wr.uniform(0.2, 1.0) * WD['leanM']; sp = wr.uniform(0, WD['spreadM']); an2 = wr.uniform(0, 2 * math.pi)
                    taper(ws, [(clamp(foot[0] + math.cos(an2) * sp + math.cos(an) * lean * (i_ / nc) ** 2, lo[0] + r0, hi[0] - r0), min(hi[1] - r0, max(lo[1], foot[1] - 0.02) + ln * (i_ / nc) * (1.0 - 0.25 * i_ / nc)), clamp(foot[2] + math.sin(an2) * sp + math.sin(an) * lean * (i_ / nc) ** 2, lo[2] + r0, hi[2] - r0)) for i_ in range(nc + 1)], [max(0.0008, r0 * (1.0 - i_ / nc) ** 0.7) for i_ in range(nc + 1)], 3); blades += 1
        facts.setdefault('lumps', []).append({'thing': K['thing'], 'points': len(V), 'blades': blades})

    for K in T.get('silts', ()):   # take 41 (S10): the pool's floor is no swept paving: silt lies on it in low soft drifts, and water weed stands on the silt in tufts, none higher over the floor's top than the config's `proudM` lets a thing leave its box. Dressing in the floor's own file, over its top; the height is a rule of the place in the world, so that the drifts of two floors meet at their shared edge
        s = solids[K['on']]; lo, hi = box_of(s); sh = shape(part(s), slug(K['material'])); cell = K['roughCellM'] if rough else K['cellM']; nx, nz = max(2, round(s['size'][0] / cell)), max(2, round(s['size'][2] / cell)); so = K['seed'] * 13.7
        def silt_high(x, z, K=K, so=so): return K['minM'] + K['M'] * clamp(0.5 + 0.6 * noise.noise(Vector((x / K['driftM'], so, z / K['driftM'])))) + K['rippleM'] * (0.5 + 0.5 * math.sin((x * 0.8 + z) / K['ripplePitchM'] * 2 * math.pi + 3.0 * noise.noise(Vector((x / K['driftM'] + 5.2, so, z / K['driftM'])))))
        V = [(lo[0] + s['size'][0] * j / nx, hi[1] + silt_high(lo[0] + s['size'][0] * j / nx, lo[2] + s['size'][2] * i / nz), lo[2] + s['size'][2] * i / nz) for i in range(nz + 1) for j in range(nx + 1)]
        F = [[i * (nx + 1) + j, (i + 1) * (nx + 1) + j, (i + 1) * (nx + 1) + j + 1, i * (nx + 1) + j + 1] for i in range(nz) for j in range(nx)]
        MS = [(K['moss01'] * clamp((0.5 + 0.5 * noise.noise(Vector((v[0] / K['mossM'] + 9.1, so, v[2] / K['mossM']))) - K['mossFrom01']) / 0.15), 1.0, 1.0) for v in V]   # green algae in patches on the silt, by the look's red mask; wet all over
        TN_ = [K['tone'] * (1.0 + K['toneM'] * noise.noise(Vector((v[0] / K['toneScaleM'], so + 3.3, v[2] / K['toneScaleM']))) - K['lowDark01'] * (1.0 - clamp((v[1] - hi[1] - K['minM']) / K['M']))) for v in V]   # darker in the troughs between the drifts
        sh.add(V, F, [(v[0], v[2]) for v in V], MS, TN_)
        WD = K.get('weeds'); blades = 0
        if WD:
            ws = shape(part(s), slug(WD['material'])); wr = __import__('random').Random(WD['seed'])
            for _ in range(WD['roughTufts'] if rough else WD['tufts']):
                fx, fz = wr.uniform(lo[0] + WD['inM'], hi[0] - WD['inM']), wr.uniform(lo[2] + WD['inM'], hi[2] - WD['inM']); nb = wr.randint(*WD['blades']); nb = max(2, nb // 2) if rough else nb; nc = WD['roughCuts'] if rough else WD['cuts']
                for _b in range(nb):
                    an = wr.uniform(0, 2 * math.pi); r0 = wr.uniform(*WD['wideM']); ln = wr.uniform(*WD['longM']); lean = wr.uniform(0.2, 1.0) * WD['leanM']; sp = wr.uniform(0, WD['spreadM']); an2 = wr.uniform(0, 2 * math.pi); bx, bz = fx + math.cos(an2) * sp, fz + math.sin(an2) * sp; by = hi[1] + silt_high(bx, bz) - 0.01
                    taper(ws, [(bx + math.cos(an) * lean * (i_ / nc) ** 2, min(hi[1] + G['CFG']['units'][UNIT]['build']['proudM'] - 0.005 - r0, by + ln * (i_ / nc) * (1.0 - 0.25 * i_ / nc)), bz + math.sin(an) * lean * (i_ / nc) ** 2) for i_ in range(nc + 1)], [max(0.0008, r0 * (1.0 - i_ / nc) ** 0.7) for i_ in range(nc + 1)], 3); blades += 1
        facts.setdefault('silts', []).append({'on': K['on'], 'cells': [nx, nz], 'blades': blades})

    for K in T.get('hangs', ()):   # take 16 (S09): thin roots that hang down a wall from its top, lying on its face. Dressing built into the wall's own file; none hangs lower than a wall head may stand out (over the walker), none over a head
        s = solids[K['on']]; lo, hi = box_of(s); ax = 0 if s['size'][0] < s['size'][2] else 2; al = 2 - ax; sgn = 1.0 if MID[ax] > s['centre'][ax] else -1.0; face = hi[ax] if sgn > 0 else lo[ax]
        hr = __import__('random').Random(K['seed']); sh = shape(part(s), slug(K['material'])); n = K['roughSides'] if rough else K['sides']; m = K['roughCuts'] if rough else K['cuts']; made = 0
        low = AREA['floor_y'] + G['LAY']['eye_height_m'] + G['CFG']['units'][UNIT]['build']['leavesOverEyeM']; keep = [box_of(solids[nm]) for nm in K.get('clearOf', ())]
        if 'overFootM' in K: low = lo[1] + K['overFootM']   # `overFootM` (take 41, S10; optional): on a kerb in the pool, where no walker goes, the roots hang down its face to this far over its own foot
        for c in range(K['count']):
            a0 = lo[al] + (hi[al] - lo[al]) * hr.uniform(*K['along01'])
            if K.get('clumps'):   # take 19 (S09): they hang in bunches, not evenly along the wall
                if c == 0: bunches = [lo[al] + (hi[al] - lo[al]) * hr.uniform(*K['along01']) for _ in range(K['clumps'])]
                a0 = clamp(hr.choice(bunches) + hr.gauss(0.0, K['clumpM']), lo[al] + (hi[al] - lo[al]) * K['along01'][0], lo[al] + (hi[al] - lo[al]) * K['along01'][1])
            r0 = hr.uniform(*K['thickM']); ln = (hi[1] - low) * hr.uniform(*K['long01']); ph = hr.uniform(0, 2 * math.pi); kk = hr.uniform(*K['bendsPerM']) * 2 * math.pi; sw = hr.uniform(0.3, 1.0) * K['swingM']
            near = [b1[1] for b0, b1 in keep if b0[al] - K['clearM'] - K['swingM'] < a0 < b1[al] + K['clearM'] + K['swingM']]
            if near: ln = min(ln, hi[1] - max(near) - K['clearM'])
            if ln < 0.1: continue
            pts, radii = [], []
            for i in range(m + 1):
                f = i / m; r = r0 + (K['tipM'] - r0) * f; q = [0.0, 0.0, 0.0]
                q[1] = hi[1] - K['topM'] - ln * f; q[al] = clamp(a0 + sw * f * math.sin(ph + kk * ln * f), lo[al] + r, hi[al] - r); q[ax] = face + sgn * (r * K['lift01'] + K['standM'] * 0.5 * (1.0 + math.sin(ph * 1.3 + 7.0 * f)))
                pts.append(tuple(q)); radii.append(r)
            taper(sh, pts, radii, n, tone=strand_tone(K, c)); made += 1
        facts.setdefault('hangs', []).append({'on': K['on'], 'strands': made})

    for K in T.get('drops', ()):   # take 22 (S09): roots hang through the hole in the roof, free in the room. Dressing built into the file of the roof slab beside the hole; none hangs lower than a wall head may stand out (over the walker)
        s = solids[K['from']]; vlo, vhi = box_of(solids[K['through']]); dr = __import__('random').Random(K['seed']); sh = shape(part(s), slug(K['material'])); n = K['roughSides'] if rough else K['sides']; m = K['roughCuts'] if rough else K['cuts']; made = 0
        low = AREA['floor_y'] + G['LAY']['eye_height_m'] + G['CFG']['units'][UNIT]['build']['leavesOverEyeM'] + K['overM']
        for c in range(K['count']):
            x0 = vlo[0] + (vhi[0] - vlo[0]) * dr.uniform(*K['across01']); z0 = vlo[2] + (vhi[2] - vlo[2]) * dr.uniform(*K['along01'])
            r0 = dr.uniform(*K['thickM']); ln = (vhi[1] - low) * dr.uniform(*K['long01']); p1, p2 = dr.uniform(0, 2 * math.pi), dr.uniform(0, 2 * math.pi); k1, k2 = (dr.uniform(*K['bendsPerM']) * 2 * math.pi for _ in range(2)); sw = dr.uniform(0.3, 1.0) * K['swingM']
            pts, radii = [], []
            for i in range(m + 1):
                f = i / m; r = r0 + (K['tipM'] - r0) * f; y = vhi[1] - ln * f; x = x0 + sw * f * math.sin(p1 + k1 * ln * f); z = z0 + sw * f * math.sin(p2 + k2 * ln * f)
                if y > vlo[1]: x = clamp(x, vlo[0] + r, vhi[0] - r); z = clamp(z, vlo[2] + r, vhi[2] - r)   # in the roof's thickness it keeps inside the hole
                pts.append((x, max(low, y), z)); radii.append(r)
            taper(sh, pts, radii, n, tone=strand_tone(K, c)); made += 1
        facts.setdefault('drops', []).append({'from': K['from'], 'strands': made})

    for K in T.get('rings', ()):   # the pull rings: each a round ring of the layout's width and thickness, hanging upright, its flat toward the way it is pulled
        for name in K['things']:
            s = solids[name]; c = s['centre']; ax = max(range(3), key=lambda a: abs(s['travel'][a])); e1, e2 = [a for a in range(3) if a != ax]
            r = min(s['size']) / 2; R = max(s['size']) / 2 - r; n = K['roughAround'] if rough else K['around']; m = K['roughSides'] if rough else K['sides']
            if 'thickM' in K: R = R + r - K['thickM'] / 2; r = K['thickM'] / 2   # `thickM` (take 42, S09; optional): the ring's bar is this thick, where the layout's box gives the thinner bar of the thing the walker pulls; the ring keeps its width across (the layout's) and grows inward; a bar thicker than the box's thin side stands out of the box on its two flat sides by half the difference. No row uses it (the lead's note n3043)
            sh = shape(part(s), slug(K['material'])); rng = rng_for(name); off = rng.uniform(0, 1000); V, UV, M, F = [], [], [], []; RT = [] if 'tone' in K else None   # `tone`, `toneM`, `toneScaleM` (take 42, S09; optional): the maker's tone of the ring's metal, a point's own by a noise of the place: dull old bronze, no fresh green; `moss01`: a little of the look's moss mask in patches
            for i in range(n):
                a = 2 * math.pi * i / n; ca, sa = math.cos(a), math.sin(a)
                for k in range(m):
                    b = 2 * math.pi * k / m; q = [0.0, 0.0, 0.0]; mid = [c[0], c[1], c[2]]; mid[e1] += R * ca; mid[e2] += R * sa
                    rv = r * (1.0 - K['wornShare01'] * abs(noise.noise(Vector((mid[0] / K['wornScaleM'], mid[1] / K['wornScaleM'], mid[2] / K['wornScaleM'] + off + k)))))
                    q[e1] = mid[e1] + rv * math.cos(b) * ca; q[e2] = mid[e2] + rv * math.cos(b) * sa; q[ax] = mid[ax] + rv * math.sin(b)
                    V.append(tuple(q)); UV.append((R * a, r * b)); M.append((clamp(K.get('moss01', 0.0) * clamp((0.5 + 0.5 * noise.noise(Vector((q[0] / 0.05, q[1] / 0.05, q[2] / 0.05 + off + 5.0))) - 0.55) / 0.15)), K['wet01'], 1.0))
                    if RT is not None: RT.append(K['tone'] * (1.0 + K.get('toneM', 0.0) * noise.noise(Vector((q[0] / K.get('toneScaleM', 0.03), q[1] / K.get('toneScaleM', 0.03), q[2] / K.get('toneScaleM', 0.03) + off + 9.0)))))
                    i1, k1 = (i + 1) % n, (k + 1) % m; F.append([i * m + k, i1 * m + k, i1 * m + k1, i * m + k1])
            a_, b_, c_ = (V[k] for k in F[0][:3]); nrm = cross(tuple(b_[i] - a_[i] for i in range(3)), tuple(c_[i] - a_[i] for i in range(3)))
            mid = [c[0], c[1], c[2]]; mid[e1] += R
            if sum(nrm[i] * (a_[i] - mid[i]) for i in range(3)) < 0: F = [q[::-1] for q in F]
            sh.add(V, F, UV, M, RT); facts.setdefault('rings', []).append({'thing': name, 'acrossM': round(2 * (R + r), 4), 'thickM': round(2 * r, 4), 'flatAlong': 'xyz'[ax]})

    for K in T.get('frames', ()):   # a moulded frame about a doorway in a wall (S09): bands of worn blocks (as many as `wideM` names) on each jamb and over the head, each in its own wall's file, proud of the wall's face
        near, far = (solids[n] for n in K['sides']); top = solids[K['above']]; ax = min((0, 2), key=lambda a: top['size'][a]); al = 2 - ax
        tlo, thi = box_of(top); sgn = 1.0 if MID[ax] > top['centre'][ax] else -1.0; face = thi[ax] if sgn > 0 else tlo[ax]
        def band(s, lo_l, hi_l, lo_y, hi_y, proud, key):
            lo, hi = [0.0, 0.0, 0.0], [0.0, 0.0, 0.0]; lo[al], hi[al], lo[1], hi[1] = lo_l, hi_l, lo_y, hi_y
            lo[ax], hi[ax] = sorted((face - sgn * K['inM'], face + sgn * proud))
            block(shape(part(s), slug(K['material'])), lo, hi, rng_for(s['name'] + key), seen=((1, 1), (1, -1)) + tuple(f for f in SIDES if f != (ax, -int(sgn))), unseen=((ax, -int(sgn)),), of={**ST['floor'], **K['of']})
        made = 0
        for wide, proud in zip(K['wideM'], K['proudM']):
            for s in (near, far):
                slo, shi = box_of(s); at = slo[al] if abs(slo[al] - thi[al]) < 1e-6 else shi[al]; way = 1.0 if at == slo[al] else -1.0   # the wall's end at the doorway
                y = slo[1]; cuts = [slo[1] + (tlo[1] + wide - slo[1]) * f for f in K['jambCuts01']] + [tlo[1] + wide]
                for i, y1 in enumerate(cuts):
                    band(s, *sorted((at, at + way * wide)), y, y1, proud, f' frame {wide} {i}'); y = y1; made += 1
            band(top, tlo[al], thi[al], tlo[1], tlo[1] + wide, proud, f' frame {wide}'); made += 1
        facts.setdefault('frames', []).append({'above': K['above'], 'blocks': made})

    heads = 0
    for K in T.get('heads', ()):   # a carved head on a wall: a relief that stands out of the wall's face inside its own box
        s = solids[K['thing']]; lo, hi = box_of(s)
        RL = K.get('roll'); real_ = s   # `roll` (take 43, S10; optional, on a head with `faces` and `whole`): a toppled head is a whole head that lies on its side, no relief on a slab. It is made standing, in its own box set on end (the box's height and its length across the face change places), and then every point made for it, its roots with it, is turned by `deg` degrees about the box's middle, about the way its face looks: at 90 its crown points along the floor and the stood-up box is the layout's box again. `sinkM`: it lies this deep in the pool's floor (what would go under the box's foot is laid flat on it, under the silt). `mossTop`: the look's moss mask on the side that is up now, by `by01` from `fromM` under the box's top, over `edgeM`. No point of its stone leaves the layout's box
        if RL:
            roll_ax = 2 - K['faces'][0]; sz_ = list(s['size']); sz_[roll_ax], sz_[1] = sz_[1], sz_[roll_ax]; s = {**s, 'size': sz_}; lo, hi = box_of(s); had_ = {m_k: len(x_.v) for m_k, x_ in G['PARTS'].get(part(s), {}).items()}
        if K.get('lies') == 'side':   # a fallen head on its side: its face looks along the floor, across its box's short way, its crown along the long way
            ax = 2 if s['size'][0] >= s['size'][2] else 0; av = 2 - ax; au = 1; sgn = K.get('faceSign', 1.0); base = lo[ax] if sgn > 0 else hi[ax]
        elif K.get('faces'):   # a head that stands free in the room: `faces` names the way its face looks, as an axis (0: x, 2: z) and a sign
            ax = K['faces'][0]; sgn = float(K['faces'][1]); au, av = 2 - ax, 1; base = lo[ax] if sgn > 0 else hi[ax]
        elif K.get('lies'):   # a fallen head on the pool's floor: it lies on its back along its box's long way and stands up out of the floor
            ax, sgn, base = 1, 1.0, lo[1]; av = 0 if s['size'][0] >= s['size'][2] else 2; au = 2 - av
        else:               # a head on a wall: it stands out of the wall's face, its crown up
            wall = solids[K['against']]; ax = min((0, 2), key=lambda a: s['size'][a]); au, av = 2 - ax, 1
            sgn = -1.0 if wall['centre'][ax] > s['centre'][ax] else 1.0; base = hi[ax] if sgn < 0 else lo[ax]
        D = s['size'][ax] * K.get('deep01', 1.0); back = K.get('back01', 0.0) * D; base += sgn * back; D -= back   # `back01`: that share of the depth is the back of the head, a plain dome behind the face's own plane
        W2, H2 = s['size'][au] / 2, s['size'][av] / 2 * K.get('tall01', 1.0); crown = K.get('crownSign', 1.0)
        O = K.get('out') if av == 1 else None   # a wall head that stands out of its box toward the room (the lead's note n2930, point 3): only over the walker, from `leavesOverEyeM` over his eye up
        over_y = AREA['floor_y'] + G['LAY']['eye_height_m'] + G['CFG']['units'][UNIT]['build']['leavesOverEyeM'] if O else 0.0
        def out_at(y):
            if not O: return 0.0
            f = clamp((y - over_y) / O['riseM']); return O['M'] * f * f * (3.0 - 2.0 * f)
        cv = s['centre'][av] + K.get('up01', 0.0) * (s['size'][av] / 2 - H2)   # `up01`: 1 lifts the head to its box's upper end, where it takes less than the whole length
        cell = K['roughCellM'] if rough else K['cellM']; nu, nv = max(8, round(2 * W2 / cell)), max(10, round(2 * H2 / cell)); rng = rng_for(s['name']); off = rng.uniform(0, 1000)
        sh = shape(part(s), slug(K['material'])); V, UV, M, AT = [], [], [], []; TN = None; DS = []; CK = []; PT = []; TR = []   # TR: how much of a run of moss from the eye lies on each point of a whole head (`whole.tears`)   # PT: how deep in a pit of the round's own wear each point of a whole head lies (0 to 1)   # TN: the maker's tone of each point where the head gives it point by point (`whole.carve`); DS: how far each point of a whole head stands off its plain round
        TO = K.get('tone')   # take 24 (S09): a wall head's stone is not of one tone: pale patches of lichen with a hard edge, and a fine mottle, as one number a point (`_TONE`), by a rule of the place for every point of the head
        CU = TO.get('crust') if TO else None   # `crust` (take 35, S09): the pale lichen is no even scatter of flecks: over the brow and the crown it grows together into a crust with ragged holes; from `from01` of the head's half height over its middle upward, across `over01`, the patches' threshold falls by `by01`
        if TO: sh.tone_at = lambda p, TO=TO, off=off, CU=CU, cv=cv, H2=H2: TO['base'] * (1.0 + TO['blotch'] * clamp((0.5 + 0.5 * noise.noise(Vector((p[0] / TO['blotchScaleM'], p[1] / TO['blotchScaleM'], p[2] / TO['blotchScaleM'] + off))) - TO['blotchFrom01'] + (CU['by01'] * clamp(((p[1] - cv) / H2 - CU['from01']) / CU['over01']) if CU else 0.0)) / TO['blotchEdge01'])) * (1.0 + TO['M'] * noise.noise(Vector((p[0] / TO['scaleM'] + 3.1, p[1] / TO['scaleM'], p[2] / TO['scaleM'] + off))))
        CR = K.get('cracks'); crack_lines = []   # take 19 (S09): cracks run over a wall head: wandering lines cut into its stone, dark at their bottom
        if CR:
            cr_ = __import__('random').Random(CR['seed'])
            for _ in range(CR['count']):
                x_, y_ = (cr_.uniform(-1.0, 1.0) * CR['aroundM'] if 'aroundM' in CR else cr_.uniform(-0.7, 0.7) * W2), cr_.uniform(-0.8, 0.8) * H2; an = cr_.uniform(0, 2 * math.pi); ln_ = [(x_, y_)]
                for _s in range(cr_.randint(*CR['segs'])): an += cr_.uniform(-CR['turn'], CR['turn']); x_ += math.cos(an) * CR['stepM']; y_ += math.sin(an) * CR['stepM']; ln_.append((x_, y_))
                crack_lines.append(ln_)
        def crack_at(x, y):   # 1 on a crack's line, falling to 0 over `wideM` beside it
            best = 1e9
            for ln_ in crack_lines:
                for (x0, y0), (x1, y1) in zip(ln_, ln_[1:]):
                    dx, dy = x1 - x0, y1 - y0; t_ = clamp(((x - x0) * dx + (y - y0) * dy) / max(dx * dx + dy * dy, 1e-12)); best = min(best, math.hypot(x - x0 - t_ * dx, y - y0 - t_ * dy))
            return max(0.0, 1.0 - best / CR['wideM']) if crack_lines else 0.0
        WH = K.get('whole') if av == 1 and not K.get('lies') else None   # take 27 (S09): a wall head in the round, no relief: a whole head stands in the wall, its back and its far ear inside the stone, its face out over the walker; the face's features are the relief's own, laid on the round
        if WH:
            nm_, nl_ = (WH['roughAround'], WH['roughDown']) if rough else (WH['around'], WH['down']); nu, nv = nm_, nl_; yaw = math.radians(WH['yawDeg'])
            o_ = [0.0, 0.0, 0.0]; o_[ax] = sgn; t_ = [0.0, 0.0, 0.0]; t_[au] = 1.0
            fw_ = [o_[i] * math.cos(yaw) + t_[i] * math.sin(yaw) for i in range(3)]; rt_ = [t_[i] * math.cos(yaw) - o_[i] * math.sin(yaw) for i in range(3)]
            c0 = [0.0, 0.0, 0.0]; c0[ax] = base + sgn * WH['centreOutM']; c0[au] = s['centre'][au] + WH.get('alongM', 0.0); c0[av] = cv
            LB = (math.cos(math.radians(WH.get('leanBackDeg', 0.0))), math.sin(math.radians(WH.get('leanBackDeg', 0.0))))
            a_, b_ = WH['wideM'] / 2, H2; KE = {**K, 'ear01': 0.0, **WH.get('face', {})}; EA = WH['ear']; WS = {**K, **WH.get('stone', {})}; n_, m_ = WH['square'], WH['squareAround']
            def may(y): f = clamp((y - over_y) / WH['riseM']) if O else 0.0; return D * 0.99 + (WH['outM'] * f * f * (3.0 - 2.0 * f) if O else 0.0)   # how far from the wall's face a point may stand at this height: its box's depth, and over the walker alone its allowance
            def held(q):   # no point behind the wall's face, none farther out than it may, none past its box along the wall or over it
                q = list(q); q[ax] = base + sgn * clamp(sgn * (q[ax] - base), 0.0, may(q[1])); q[au] = clamp(q[au], lo[au], hi[au]); q[1] = min(q[1], hi[1]); return q
            for i in range(nl_ + 1):
                sy = math.cos(math.pi * i / nl_); h = (1.0 - abs(sy) ** n_) ** (1.0 / n_) if abs(sy) < 1.0 else 0.0
                jw = 1.0 - (K['jaw01'] / K['wide01']) * clamp((-sy - 0.1) / 0.85) ** 1.3; jd = 1.0 - WH['jawDeep01'] * (1.0 - jw)
                for j in range(nm_):
                    tt = 2 * math.pi * j / nm_; ph = tt - WH['front01'] * math.sin(tt); cs, sn = math.cos(ph), math.sin(ph)   # more of the cells lie on the face
                    ex = math.copysign(abs(sn) ** (2.0 / m_), sn); ez = math.copysign(abs(cs) ** (2.0 / m_), cs); cz = WH['frontM'] if cs > 0 else WH['backM']
                    x, y, z = a_ * h * ex, b_ * sy, cz * h * ez; u, v = WH['faceAt01'] * x / a_, sy; front = clamp(cs * 4.0)
                    d, open01, _in = relief(u, v, KE); e = outline(u, v, K)
                    feat = (d - K['dome01'] * math.sqrt(e)) * front if e > 0 else 0.0   # the features alone: the relief's own dome is this head's round
                    o1 = 1.0 - front * (1.0 - clamp(open01 / clamp(0.35 + e * 5.0, 0.35, 1.0)))
                    deg = abs(math.degrees(math.atan2(sn, cs))); er = math.hypot((deg - EA['atDeg']) / EA['wideDeg'], (sy - EA['mid01']) / EA['tall01'])   # the ear: an oval plate on the head's side with a raised rim round it and a lobe of its own inside, no plain lump
                    ear = clamp((1.25 - er) / 0.25) * EA['plate01'] + bell(er - EA['rimAt01'], EA['rimWide01']) + EA['inner01'] * bell(er, 0.4)
                    hole = bell(er - 0.4, 0.18) * clamp((1.25 - er) / 0.25)
                    nr = unit((x / (a_ * a_), y / (b_ * b_), z / (cz * cz))) if (x or y or z) else (0.0, 1.0, 0.0)
                    yl, zl = y * LB[0] + z * jd * LB[1], z * jd * LB[0] - y * LB[1]   # `whole.leanBackDeg` (take 41, S10; optional): a head that stands free may lean back, its crown away from the way it looks and its face turned up
                    q0 = [c0[k] + rt_[k] * x * jw + fw_[k] * zl for k in range(3)]; q0[1] += yl
                    field = lambda scale, z_: noise.noise(Vector((q0[0] / scale, q0[1] / scale, q0[2] / scale + off + z_)))
                    pit_ = max(0.0, abs(field(WS['pitScaleM'], 0.0)) - WS['pitFrom01']) / (1.0 - WS['pitFrom01']); PT.append(pit_)
                    worn = WS['wornM'] * field(WS['wornScaleM'], 3.0) - WS['pitM'] * pit_   # the round's own wear (`whole.stone`): S09's crown is a smooth dome with few pits, where the relief's wear on a round reads as lumps
                    crk = (crack_at(math.atan2(sn, cs) * a_, v * H2) if 'aroundM' in CR else crack_at(u * W2, v * H2) * front) * clamp((v - WH.get('cracksOver01', -2.0)) / 0.15) if CR else 0.0   # `cracks.aroundM` (take 34, S09): on a whole head the cracks run round the crown, over its sides too (the judged eye sees the head's side): a crack's place across is the way round the head in metres, its lines begin within this many metres to either side of the face's middle   # `cracksOver01` (take 28): S09's cracks run over the crown, none across the face
                    disp = feat * WH['reliefM'] + EA['M'] * ear - EA['holeM'] * hole + worn - (WH.get('crackM', CR['M']) * crk if CR else 0.0)
                    nw = [rt_[k] * nr[0] + fw_[k] * (nr[2] * LB[0] - nr[1] * LB[1]) for k in range(3)]; nw[1] += nr[1] * LB[0] + nr[2] * LB[1]
                    q = held([q0[k] + nw[k] * disp for k in range(3)])
                    run = max(0.0, noise.noise(Vector((q[au] / K['streakM'], q[av] / (K['streakM'] * K['streakLong']), off + 7.0))))
                    o1 = clamp(o1 - EA.get('dark01', 0.5) * hole) * (1.0 - (CR['dark01'] * crk if CR else 0.0))
                    V.append(tuple(q)); UV.append((a_ * ph, q[1])); AT.append((u if front > 0 else 9.0, v, False)); DS.append(feat * WH['reliefM'] + EA['M'] * ear - EA['holeM'] * hole); CK.append(crk)
                    MC = WH.get('mossCap')   # take 31 (S09): a cap of moss lies on the crown: the look's moss mask rises over `from01` of the head's height (1 at the crown, -1 at the chin) across `edge01`, its lower edge ragged by a noise of `scaleM`
                    cap = MC['by01'] * clamp((v - MC['from01'] + MC['ragged01'] * field(MC['scaleM'], 11.0)) / MC['edge01']) if MC else 0.0
                    TE = WH.get('tears')   # `whole.tears` (take 42, S09; optional): moss runs down a wall head from its eye, as rain has carried it: a narrow band of the look's moss mask that begins at `fromV` of the head's height (the eyes lie at 0.1) at `at01` across (the eyes lie at 0.31), wanders by `wander01` as it falls, thins out over `long01` and is ragged by a noise of `raggedM`; `side` names the one eye it runs from (-1 or 1; 0: both); the stone under it is darker by the maker's tone by `dark01`
                    tear = 0.0
                    if TE and front > 0 and (TE.get('side', 0) == 0 or u * TE['side'] > 0):
                        fall = TE.get('fromV', 0.1) - v
                        tear = TE['by01'] * bell(abs(u) - TE.get('at01', 0.31) - TE['wander01'] * field(TE['scaleM'], 17.0), TE['wide01'] * (1.0 - 0.5 * clamp(fall / TE['long01']))) * clamp(fall / TE['top01']) * clamp(1.0 - fall / TE['long01']) * front * clamp(0.6 + TE['ragged01'] * field(TE['raggedM'], 23.0))
                    TR.append(tear)
                    M.append((clamp(K['moss01'] * (0.25 + 1.5 * run) + 0.4 * (1.0 - o1) + cap + tear), K['wet01'], o1))
            CV = WH.get('carve')   # take 30 (S09): the carving is drawn onto the stone as old stone wears: what lies lower than the round about it (the seam of the lids, the line of the mouth, under the nose and the brow, behind the ear) is darker by the blue mask and by the maker's tone, what stands higher (the nose's ridge, the lips, the lids, the ear's rim) is paler by the tone; "about it" is the mean of the cells within `down01` of the rows and `around01` of the columns, and `M` is the step that counts as a whole one
            if CV:
                ri, rj = max(1, round(CV['down01'] * nl_)), max(1, round(CV['around01'] * nm_))
                cb1 = [sum(DS[i * nm_ + (j + k_) % nm_] for k_ in range(-rj, rj + 1)) / (2 * rj + 1) for i in range(nl_ + 1) for j in range(nm_)]
                cb2 = [sum(cb1[min(nl_, max(0, i + k_)) * nm_ + j] for k_ in range(-ri, ri + 1)) / (2 * ri + 1) for i in range(nl_ + 1) for j in range(nm_)]
                TN = []; WD = CV.get('wide'); cw2 = None   # `wide` (take 31): a second, wider round about each point, for the broad forms (under the brow, beside the nose, under the lip and the cheekbone), so that the face is drawn by its tone where the page's light is flat
                if WD:
                    wi, wj = max(1, round(WD['down01'] * nl_)), max(1, round(WD['around01'] * nm_))
                    cw1 = [sum(DS[i * nm_ + (j + k_) % nm_] for k_ in range(-wj, wj + 1)) / (2 * wj + 1) for i in range(nl_ + 1) for j in range(nm_)]
                    cw2 = [sum(cw1[min(nl_, max(0, i + k_)) * nm_ + j] for k_ in range(-wi, wi + 1)) / (2 * wi + 1) for i in range(nl_ + 1) for j in range(nm_)]
                for k_ in range(len(DS)):
                    dv = (DS[k_] - cb2[k_]) / CV['M']; hol, rid = clamp(-dv), clamp(dv); mk = M[k_]; broad = 1.0
                    if WD: dw = (DS[k_] - cw2[k_]) / WD['M']; broad = 1.0 - WD['shade01'] * clamp(-dw) + WD['pale01'] * clamp(dw)
                    if CV.get('cutM'):   # `cutM` (take 32, S09): the chisel's cut: a point that stands over the mean of the round about it is set further out, one that lies under it further in, by up to this many metres, so that an edge is an edge and no swell; outward is away from the head's own middle, and no point leaves what `held` allows
                        o3 = [V[k_][a3] - c0[a3] for a3 in range(3)]; ln = math.sqrt(sum(x * x for x in o3)) or 1.0
                        V[k_] = tuple(held([V[k_][a3] + o3[a3] / ln * CV['cutM'] * clamp(dv, -1.0, 1.0) for a3 in range(3)]))
                    M[k_] = (mk[0], mk[1], mk[2] * (1.0 - CV['dark01'] * hol)); TN.append((sh.tone_at(V[k_]) if sh.tone_at else 1.0) * (1.0 - CV['shade01'] * hol + CV['pale01'] * rid) * broad * (1.0 - CV.get('crack01', 0.0) * CK[k_]) * (1.0 - WS.get('pitTone01', 0.0) * clamp(PT[k_] / WS.get('pitToneFull01', 1.0))) * (1.0 - (WH['tears']['dark01'] * clamp(TR[k_]) if WH.get('tears') else 0.0)))   # `whole.stone.pitTone01` (take 40, S09; optional): a pit of the round's own wear is darker by the maker's tone too, by this share where it is `pitToneFull01` deep, so that the stone is read as pitted in the page's flat light, where the shallow pits alone were not seen   # `crack01` (take 34, S09): a crack is dark by the maker's tone too, so that it is read in the page's flat light
            MW = WH.get('meet')   # `whole.meet` (take 44, S09; optional): where a wall head meets its wall it is no clean cut-out: within `withinM` of the wall's face (ragged by `raggedM` over `scaleM`) its stone is darker by the maker's tone (`dark01`) and carries the look's moss mask (`moss01`), most at the wall, none at `withinM`, as damp and growth sit in a corner. No point moves; taken back by removing the key
            if MW:
                for k_ in range(len(M)):
                    w_m = clamp(1.0 - (sgn * (V[k_][ax] - base) + MW.get('raggedM', 0.0) * noise.noise(Vector((V[k_][au] / MW['scaleM'], V[k_][1] / MW['scaleM'], off + 41.0)))) / MW['withinM'])
                    if w_m > 0.0:
                        mk = M[k_]; M[k_] = (clamp(mk[0] + MW['moss01'] * w_m), mk[1], mk[2])
                        if TN: TN[k_] *= 1.0 - MW['dark01'] * w_m
            F = []
            for i in range(nl_):
                for j in range(nm_):
                    j1 = (j + 1) % nm_
                    if i == 0: F.append([j, nm_ + j1, nm_ + j])   # at the crown and under the chin the cells are three-cornered: no face without a side
                    elif i == nl_ - 1: F.append([i * nm_ + j, i * nm_ + j1, (i + 1) * nm_ + j])
                    else: F.append([i * nm_ + j, i * nm_ + j1, (i + 1) * nm_ + j1, (i + 1) * nm_ + j])
            a, b, c = (V[k] for k in F[(nl_ // 2) * nm_][:3]); nrm = cross(tuple(b[i] - a[i] for i in range(3)), tuple(c[i] - a[i] for i in range(3)))
            if sum(nrm[i] * fw_[i] for i in range(3)) < 0: F = [q[::-1] for q in F]   # wound so that it looks outward (the face of the middle row, at the nose, looks the way the head does)
            F = [q for q in F if any(sgn * (V[k][ax] - base) > 1e-6 for k in q)]   # what lies wholly in the wall is not drawn
            RO = WH.get('rootsOver')   # `whole.rootsOver` (take 42, S09; optional): thin roots come down the wall onto a wall head's crown and run on down over its stone, as S09's first head has them: dressing in the head's own file, no thing of the layout. Each of `count` strands begins on the wall `aboveM` over the crown, takes the head at `across01` of its width (-1 to 1 across the front half), wanders by `waveU` and `driftU` as it falls and ends at `to01` of the head's height (1 the crown, -1 the chin); `acrossEach01` (take 43; optional) names the place of each strand in turn, where a face must stay clear; it lies on the head's own points, lifted by `lift01` of its thickness. Its own draw, so that no other strand moves
            if RO:
                rs = shape(part(s), slug(RO['material'])); rr_ = __import__('random').Random(RO['seed']); cl_ = []
                for j_r in range(nm_):
                    tt_ = 2 * math.pi * j_r / nm_; ph_ = tt_ - WH['front01'] * math.sin(tt_); cs_, sn_ = math.cos(ph_), math.sin(ph_)
                    if cs_ > 0.05: cl_.append((math.copysign(abs(sn_) ** (2.0 / m_), sn_), j_r))
                made_ = 0
                for c_r in range(RO['count']):
                    ua_ = rr_.uniform(*RO['across01']); ua_ = RO['acrossEach01'][c_r] if RO.get('acrossEach01') else ua_; ub_ = ua_ + rr_.uniform(-1.0, 1.0) * RO['driftU']; ph_ = rr_.uniform(0, 2 * math.pi); ra_ = rr_.uniform(*RO['thickM']); to_ = rr_.uniform(*RO['to01']); wv_ = rr_.uniform(*RO['waves'])
                    rw_ = [i_r for i_r in range(1, nl_) if math.cos(math.pi * i_r / nl_) >= to_]; rw_ = rw_[::max(1, len(rw_) // (RO['roughCuts'] if rough else RO['cuts']))]
                    rp_, rd_ = [], []
                    for k_, i_r in enumerate(rw_):
                        f_s = k_ / max(1, len(rw_) - 1); ut_ = clamp(ua_ + (ub_ - ua_) * f_s + RO['waveU'] * math.sin(ph_ + wv_ * 2 * math.pi * f_s), -0.97, 0.97)
                        j_r = min(cl_, key=lambda e_: abs(e_[0] - ut_))[1]; p_ = V[i_r * nm_ + j_r]; o3_ = [p_[a3] - c0[a3] for a3 in range(3)]; ln_r = math.sqrt(sum(x_r * x_r for x_r in o3_)) or 1.0; r_s = ra_ + (RO['tipM'] - ra_) * f_s
                        rp_.append([p_[a3] + o3_[a3] / ln_r * r_s * RO['lift01'] for a3 in range(3)]); rd_.append(r_s)
                    if len(rp_) < 4: continue
                    rp_ = [rp_[0]] + [[(rp_[i_r - 1][a3] + 2 * rp_[i_r][a3] + rp_[i_r + 1][a3]) / 4 for a3 in range(3)] for i_r in range(1, len(rp_) - 1)] + [rp_[-1]]   # its line evened over the head's cells
                    tp_ = list(rp_[0]); tp_[ax] = base + sgn * ra_; tp_[1] = rp_[0][1] + RO['aboveM']
                    taper(rs, [tuple(tp_)] + [tuple(q_r) for q_r in rp_], [ra_] + rd_, RO['roughSides'] if rough else RO['sides'], tone=rr_.uniform(*RO['tone']) if RO.get('tone') else None); made_ += 1
                facts.setdefault('rootsOver', []).append({'thing': K['thing'], 'strands': made_})
            RA = WH.get('rootsAcross')   # `whole.rootsAcross` (take 43, S10; optional): roots that wrap a whole head: each of `count` strands begins behind the head at one side, goes round over its face at `at01` of its height (1 the crown, -1 the chin), or at its own entry of `atEach01` where that list stands, slanting by `slantV` and waving by `waveV`, and ends behind it at the other side, `span01` of the whole way round; it lies on the head's own points, lifted by `lift01` of its thickness, thinner toward its end (`tipM`). Dressing in the head's own file, no thing of the layout. Its own draw, so that no other strand moves
            if RA:
                rs = shape(part(s), slug(RA['material'])); rr_ = __import__('random').Random(RA['seed']); made_ = 0; nc_ = RA['roughCuts'] if rough else RA['cuts']
                for c_r in range(RA['count']):
                    v0_ = rr_.uniform(*RA['at01']); v0_ = RA['atEach01'][c_r] if RA.get('atEach01') else v0_; sl_ = rr_.uniform(-1.0, 1.0) * RA['slantV']; ph_ = rr_.uniform(0, 2 * math.pi); th_ = rr_.uniform(*RA['thickM']); way_ = 1 if c_r % 2 == 0 else -1; wv_ = rr_.uniform(*RA['waves'])
                    rp_, rd_ = [], []
                    for k_ in range(nc_ + 1):
                        f_s = k_ / nc_; g_ = way_ * (2.0 * f_s - 1.0); j_r = round(RA['span01'] * g_ / 2 * nm_) % nm_   # the way round the head: 0 at the middle of its face
                        vv_ = clamp(v0_ + sl_ * g_ + RA['waveV'] * math.sin(ph_ + wv_ * 2 * math.pi * f_s), -0.92, 0.92); i_r = min(nl_ - 1, max(1, round(math.acos(vv_) / math.pi * nl_)))
                        p_ = V[i_r * nm_ + j_r]; o3_ = [p_[a3] - c0[a3] for a3 in range(3)]; ln_r = math.sqrt(sum(x_r * x_r for x_r in o3_)) or 1.0; r_s = th_ + (RA['tipM'] - th_) * f_s
                        rp_.append([p_[a3] + o3_[a3] / ln_r * r_s * RA['lift01'] for a3 in range(3)]); rd_.append(r_s)
                    for _ in range(2): rp_ = [rp_[0]] + [[(rp_[i_r - 1][a3] + 2 * rp_[i_r][a3] + rp_[i_r + 1][a3]) / 4 for a3 in range(3)] for i_r in range(1, len(rp_) - 1)] + [rp_[-1]]   # its line evened over the head's cells
                    taper(rs, [tuple(q_r) for q_r in rp_], rd_, RA['roughSides'] if rough else RA['sides'], tone=rr_.uniform(*RA['tone']) if RA.get('tone') else None); made_ += 1
                facts.setdefault('rootsAcross', []).append({'thing': K['thing'], 'strands': made_})
            NK = WH.get('neck')
            if NK:   # the neck: from inside the head, under its middle, down and back into the wall, as S09's necks go; no stump under the chin
                base_v = len(sh.v); base_f = len(sh.f); top = [c0[k] + fw_[k] * NK['frontM'] for k in range(3)]; top[1] = cv - b_ * NK['from01']
                end_ = list(c0); end_[ax] = base - sgn * NK['intoM']; end_[1] = cv - b_ - NK['longM']; mid_ = [(top[k] + end_[k]) / 2 for k in range(3)]
                if 'rings' in NK:   # take 30 (S09): the neck in many rings, so that what of it lies in the wall falls away ring by ring and half a round neck stands on the wall; shut at its lower end; its tone a share of the stone's own under the head (it stands in the head's shade)
                    nr = NK['roughRings'] if rough else NK['rings']; path = [tuple(top[k] + (end_[k] - top[k]) * i_ / nr for k in range(3)) for i_ in range(nr + 1)] + [tuple(end_)]
                    rad = [NK['rM'] * (NK['in01'] + (NK['end01'] - NK['in01']) * i_ / nr) for i_ in range(nr + 1)] + [0.004]
                    taper(sh, path, rad, NK['roughSides'] if rough else NK['sides'], mask=(clamp(K['moss01'] * 0.6), K['wet01'], NK.get('open01', 1.0)), tone=(sh.tone_at(tuple(top)) if sh.tone_at else 1.0) * NK['tone01'] if 'tone01' in NK else None)
                    if NK.get('stone') and 'tone01' in NK:   # `whole.neck.stone` (take 40, S09; optional): the neck is of the head's own stone, not a smooth tube: each of its points is set in or out along its ring's own radius by the round's wear (`wornM` at `wornScaleM`, the neck's own) and by the head's own pits (`whole.stone`), and takes the stone's tone of its own place and the pits' dark, times `tone01`; the page's still of take 39 on the new look showed the smooth neck as a pouch under the jaw
                        NS = NK['stone']; sd_ = NK['roughSides'] if rough else NK['sides']
                        for i_ in range(base_v, len(sh.v)):
                            c_ = path[min((i_ - base_v) // sd_, len(path) - 1)]; p_ = sh.v[i_]; o_ = [p_[k] - c_[k] for k in range(3)]; ln_ = math.sqrt(sum(x * x for x in o_))
                            if ln_ < 0.01: continue   # the shut end's middle stays
                            f_ = lambda scale, z_: noise.noise(Vector((p_[0] / scale, p_[1] / scale, p_[2] / scale + off + z_)))
                            pit_ = max(0.0, abs(f_(WS['pitScaleM'], 0.0)) - WS['pitFrom01']) / (1.0 - WS['pitFrom01']); dn_ = NS['wornM'] * f_(NS['wornScaleM'], 3.0) - WS['pitM'] * pit_
                            sh.v[i_] = tuple(p_[k] + o_[k] / ln_ * dn_ for k in range(3)); sh.tone[i_] = (sh.tone_at(sh.v[i_]) if sh.tone_at else 1.0) * NK['tone01'] * (1.0 - WS.get('pitTone01', 0.0) * clamp(pit_ / WS.get('pitToneFull01', 1.0)))
                else: taper(sh, [tuple(top), tuple(mid_), tuple(end_)], [NK['rM'] * NK['in01'], NK['rM'], NK['rM'] * NK['end01']], NK['roughSides'] if rough else NK['sides'], mask=(clamp(K['moss01'] * 0.6), K['wet01'], 1.0))
                if 'cutUnderM' in NK:   # `whole.neck.cutUnderM` (take 40, S09; optional): the neck is cut off flat, as a carved neck that stands on its stone: no point of it lies lower than this many metres under the head's foot, so that its end is one flat face with a straight edge and no round bag; `longM` is given longer than the cut, so that the whole round passes it
                    for i_ in range(base_v, len(sh.v)): q_ = sh.v[i_]; sh.v[i_] = (q_[0], max(q_[1], cv - b_ - NK['cutUnderM']), q_[2])
                if NK.get('through'):   # `through` (take 35, S09): the neck goes into the wall as a neck does: a point of it behind the wall's face stays there (no further than `intoM`), and a face is drawn if one of its points stands before the wall, so that the neck meets the wall in one clean line, drawn by the wall's own stones; held flat on the wall's face its end was a saw's teeth (the page's still of take 34)
                    for i_ in range(base_v, len(sh.v)): q0_ = sh.v[i_]; q = held(q0_); q[1] = max(q[1], lo[1]); q[ax] = (base - sgn * min(-sgn * (q0_[ax] - base), NK.get('behindM', NK['intoM']))) if sgn * (q0_[ax] - base) < 0.0 else q[ax]; sh.v[i_] = tuple(q)   # `behindM`: no further behind the wall's face than this (the wall's face is the box's own side, and the room's test lets the head leave its box only over the walker)
                    sh.f[base_f:] = [q for q in sh.f[base_f:] if any(sgn * (sh.v[k][ax] - base) > 1e-6 for k in q)]
                else:
                    for i_ in range(base_v, len(sh.v)): q = held(sh.v[i_]); q[1] = max(q[1], lo[1]); sh.v[i_] = tuple(q)
                    sh.f[base_f:] = [q for q in sh.f[base_f:] if sum(sgn * (sh.v[k][ax] - base) for k in q) / len(q) > NK.get('keepM', 0.012)]   # take 30: what of the neck lies wholly in the wall is not drawn (it lay flat on the wall's face as a pale band)
        else:
            at_uv = lambda i, j: (-1 + 2 * i / nu, -1 + 2 * j / nv); IN = [relief(*at_uv(i, j), K)[2] for j in range(nv + 1) for i in range(nu + 1)]
            F = [q for q in ([j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i] for j in range(nv) for i in range(nu)) if any(IN[k] for k in q)]   # beside the head the wall shows
            rim = {k for q in F for k in q if not IN[k]}
            for j in range(nv + 1):
                for i in range(nu + 1):
                    k = j * (nu + 1) + i; u, v = at_uv(i, j)
                    if k in rim:   # a point just outside the head is drawn in to its outline, toward its middle, and lies on the wall: the head's edge is its own line, not the cells' steps
                        t0, t1 = 0.0, 1.0
                        for _ in range(14):
                            tm = (t0 + t1) / 2
                            if relief(u * tm, v * tm, K)[2]: t0 = tm
                            else: t1 = tm
                        u, v = u * t1, v * t1
                    d, open01, inside = relief(u, v, K)
                    p = [0.0, 0.0, 0.0]; p[au] = s['centre'][au] + u * W2; p[av] = cv + crown * v * H2
                    field = lambda scale, z: noise.noise(Vector((p[au] / scale, p[av] / scale, off + z)))
                    worn = K['wornM'] * field(K['wornScaleM'], 3.0) - K['pitM'] * max(0.0, abs(field(K['pitScaleM'], 0.0)) - K['pitFrom01']) / (1.0 - K['pitFrom01'])   # the stone worn in and out, and pitted where the field runs high
                    crk = crack_at(u * W2, v * H2); worn -= CR['M'] * crk if CR else 0.0; open01 = open01 * (1.0 - (CR['dark01'] * crk if CR else 0.0))
                    lean = out_at(p[av]) * math.sqrt(clamp(outline(u, v, K) * O['full01'])) * (1.0 - math.copysign(O.get('faceTurn01', 0.0), K.get('turn01', 1.0)) * u) if O else 0.0   # the whole face comes forward, its sides fall back to the wall as the sides of a head do
                    stand = 0.0 if k in rim or not inside else min(D * 0.99, max(K['standM'], d * D + worn)) + lean
                    p[ax] = base + sgn * stand
                    if K.get('turn01'): p[au] += K['turn01'] * stand - K.get('turnBackM', 0.0)   # take 14 (S09): the face is turned along its wall toward the judged view: a point goes along the wall by this share of how far it stands out, and the whole head a little back the other way, so that it keeps to its box
                    run = max(0.0, noise.noise(Vector((p[au] / K['streakM'], p[av] / (K['streakM'] * K['streakLong']), off + 7.0))))   # green runs down the face, as S09 shows them
                    V.append(tuple(p)); UV.append((p[au], p[av])); AT.append((u, v, k in rim))
                    M.append((clamp(K['moss01'] * (0.25 + 1.5 * run) + 0.4 * (1.0 - open01)), K['wet01'], open01))
            if F:   # wound so that it looks out of the wall
                a, b, c = (V[k] for k in F[0][:3]); nrm = cross(tuple(b[i] - a[i] for i in range(3)), tuple(c[i] - a[i] for i in range(3)))
                if nrm[ax] * sgn < 0: F = [q[::-1] for q in F]
            if F and back > 0:   # the back of the head: the same cells, drawn back from the face's plane as a dome, wound the other way; the two meet along the outline
                n0 = len(V)
                for k in range(n0):
                    u, v, on_rim = AT[k]; p = list(V[k]); e = outline(u, v, K)
                    worn = K['wornM'] * noise.noise(Vector((p[au] / K['wornScaleM'], p[av] / K['wornScaleM'], off + 11.0)))
                    p[ax] = base - sgn * (0.0 if on_rim or e <= 0 else min(back * 0.99, max(0.0, back * e ** K.get('backRound', 0.4) + worn)))
                    V.append(tuple(p)); UV.append((p[au] + 2 * W2, p[av])); M.append((clamp(K['moss01'] * 0.6), K['wet01'], 1.0))
                F = F + [[k + n0 for k in q[::-1]] for q in F]
        B = K.get('plinth')
        if B and av == 1:   # what a standing head stands on: one worn block from the floor up to under its chin, drawn in from the box's sides
            blo, bhi = list(lo), list(hi); bhi[1] = cv - H2 + B['overM']
            for a, share in ((au, B['inset01'][0]), (ax, B['inset01'][1])): blo[a] += share * s['size'][a]; bhi[a] -= share * s['size'][a]
            block(sh, blo, bhi, rng, seen=((1, 1),) + SIDES, unseen=((1, -1),), of={**ST['floor'], **B['of']})
        for B in K.get('ends', ()):   # take 12 (S10): a fallen head is no ball: a neck stands beyond its chin and a squared band lies over its crown, along the head's long way, inside its box
            end = -crown if B['at'] == 'chin' else crown; edge = cv + end * H2; held = lambda x: min(hi[av], max(lo[av], x))
            if B.get('round'):   # the neck: a round stump with flat sides, from inside the head out to a flat end, about the middle of the face's own plane
                xs = [edge - end * B['overM'], edge, edge + end * (B['longM'] - B['bevelM']), edge + end * B['longM'], edge + end * (B['longM'] + 0.001)]; c = [0.0, 0.0, 0.0]; c[au] = s['centre'][au] + B.get('alongM', 0.0); c[ax] = base + sgn * B['deepM']
                ns_ = B['roughSides'] if rough else B['sides']; base_v = len(sh.v)
                taper(sh, [tuple(held(x) if a == av else c[a] for a in range(3)) for x in xs], [B['rM'] * f for f in (B['in01'], 1.0, 1.0, B['end01'], 0.004)], ns_, mask=(clamp(K['moss01'] * 0.6), K['wet01'], 1.0))
                if B.get('keepIn'):   # take 21: a neck against a wall is half a neck: what of the stump would lie behind the wall's face (out of its thing's box) is laid flat on that face
                    for i_ in range(base_v, len(sh.v)): p_ = list(sh.v[i_]); p_[ax] = clamp(p_[ax], lo[ax], hi[ax]); sh.v[i_] = tuple(p_)
                if B.get('jagM'):   # take 18 (S10): the neck ends in no sawn face: it is broken off, its rim standing back by unlike lengths round it and its middle sunk
                    jr = __import__('random').Random(B.get('jagSeed', 1))
                    for k in range(ns_):
                        d_ = jr.uniform(0.15, 1.0) * B['jagM']
                        for ring, share in ((2, 0.6), (3, 1.0), (4, None)):
                            i_ = base_v + ring * ns_ + k; p_ = list(sh.v[i_]); p_[av] -= end * (B['jagM'] * B.get('sunk01', 0.8) if share is None else d_ * share); sh.v[i_] = tuple(p_)
                continue
            blo, bhi = list(lo), list(hi)
            if end > 0: blo[av] = edge - B['overM']; bhi[av] = min(hi[av], edge + B['longM'])
            else: bhi[av] = edge + B['overM']; blo[av] = max(lo[av], edge - B['longM'])
            for a, share in ((au, B['inset01'][0]), (ax, B['inset01'][1])): blo[a] += share * s['size'][a]; bhi[a] -= share * s['size'][a]
            block(sh, blo, bhi, rng, seen=tuple((a, g) for a in (0, 1, 2) for g in (-1, 1) if (a, g) != (av, -int(end))), unseen=((av, -int(end)),), of={**ST['floor'], **B['of']})
        for TF in (K.get('tufts', ()) if F else ()):   # take 19 (S09): a cushion of moss sits on a wall head: a few low lumps on its stone, wholly moss by the look's mask
            tr = __import__('random').Random(TF['seed'])
            for _ in range(TF['roughCount'] if rough else TF['count']):
                tu, tv = TF['at'][0] + tr.uniform(-1, 1) * TF['spread'], TF['at'][1] + tr.uniform(-1, 1) * TF['spread']; r = tr.uniform(*TF['rM'])
                k = min(range(len(AT)), key=lambda k_: (AT[k_][0] - tu) ** 2 + (AT[k_][1] - tv) ** 2); p = V[k]; d_ = [0.0, 0.0, 0.0]; d_[ax] = sgn * TF['out01']; d_[1] += 1.0; d_ = unit(tuple(d_))
                taper(sh, [tuple(p[a] + d_[a] * r * f for a in range(3)) for f in (-0.5, 0.0, 0.55, 0.9, 1.0)], [r * f for f in (0.6, 1.0, 0.85, 0.4, 0.003)], 4 if rough else 7, mask=(1.0, K['wet01'], 1.0))
        R = K.get('wraps')
        if R and F:   # roots that wrap the head: strands that come up from the floor at one side of its box, cross over the face and go down at the other
            rs = shape(part(s), slug(R['material'])); n = R['roughSides'] if rough else R['sides']; m = R['roughCuts'] if rough else R['cuts']; made = 0
            def height(u, v):
                d, _, inside = relief(u, v, K); return min(D * 0.99, max(K['standM'], d * D)) if inside else 0.0
            for c in range(R['count']):
                v0 = -0.85 + 1.7 * (c + rng.uniform(0.2, 0.8)) / R['count']; slant = rng.uniform(-1, 1) * R['slant01']; ph = rng.uniform(0, 2 * math.pi); way = 1 if c % 2 == 0 else -1
                r0 = rng.uniform(*R['thickM']); pts, radii = [], []
                for i in range(m + 1):
                    f = i / m; r = r0 + (R['tipM'] - r0) * f; u = way * (-1.0 + 2.0 * f); v = clamp(v0 + slant * u + R['wave01'] * math.sin(ph + 5.0 * f), -1.0, 1.0)
                    h = max(height(u, v), height(u - 0.06, v), height(u + 0.06, v))   # the strand rides on the highest stone under its width
                    q = [0.0, 0.0, 0.0]; q[au] = clamp(s['centre'][au] + u * W2, lo[au] + r, hi[au] - r); q[av] = clamp(cv + crown * v * H2, lo[av] + r, hi[av] - r)
                    q[ax] = base + sgn * min(D - r, h + r * R['lift01'])
                    pts.append(tuple(q)); radii.append(r)
                taper(rs, pts, radii, n); made += 1
            GN = R.get('gnarl')
            def gnarled(P_, rad, seed):   # take 15 (S10): a root is no even hose: it swells into knots along its way. Its own draw, so that no other strand moves; nowhere thicker than the room it has inside the head's box
                if not GN: return rad
                gr = __import__('random').Random(GN['seed'] + seed); p1, p2 = gr.uniform(0, 2 * math.pi), gr.uniform(0, 2 * math.pi); kn = gr.uniform(*GN['knotsPerStrand']); res = []
                for i_, r_ in enumerate(rad):
                    f_ = i_ / max(1, len(rad) - 1); b_ = 1.0 + GN['knot01'] * max(0.0, math.sin(p1 + 2 * math.pi * kn * f_)) ** 3 + GN['swell01'] * math.sin(p2 + 2 * math.pi * 2.3 * kn * f_)
                    room = min(min(P_[i_][a_] - lo[a_], hi[a_] - P_[i_][a_]) for a_ in range(3)); res.append(max(r_ * (1.0 - GN['swell01']), min(r_ * b_, max(room, r_))))
                return res
            N = R.get('runs')   # take 8 (S10): roots that run along the head, from the floor beyond its crown over its upper side to beyond its chin; `cross` of them come down over the face
            for c in range(N['count'] if N else 0):
                over = c < N['cross']; r0 = rng.uniform(*(N['crossThickM'] if over else R['thickM'])); ph = rng.uniform(0, 2 * math.pi)
                u0 = rng.uniform(*N['from01']); u1 = rng.uniform(*(N['crossTo01'] if over else N['to01'])); pts, radii, hs = [], [], []
                for i in range(m + 1):
                    f = i / m; r = r0 + (R['tipM'] - r0) * f; v = N['end01'] * (1.0 - 2.0 * f); g = clamp((f - N['hold01']) / (1.0 - 2.0 * N['hold01'])); g = g * g * (3.0 - 2.0 * g)
                    vi = clamp(v, -0.9, 0.9); edge = N['in01'] * (K['wide01'] - K['jaw01'] * clamp((-vi - 0.1) / 0.85) ** 1.3) * math.sqrt(1.0 - (vi / 0.95) ** 2)   # the strand keeps inside the head's outline
                    u = clamp(u0 + (u1 - u0) * g + R['wave01'] * math.sin(ph + 6.0 * f), -edge, edge)
                    t = clamp((abs(v) - 0.9) / (N['end01'] - 0.9)); t = t * t * (3.0 - 2.0 * t); u = u + (-1.0 - u) * t   # beyond the head it goes down to the pool's floor
                    h = max(height(u, vi), height(u - 0.05, vi), height(u + 0.05, vi)) * (1.0 - t)
                    q = [0.0, 0.0, 0.0]; q[au] = clamp(s['centre'][au] + u * W2, lo[au] + r, hi[au] - r); q[av] = clamp(cv + crown * v * H2, lo[av] + r, hi[av] - r)
                    pts.append(q); radii.append(r); hs.append(h)
                top = [max(hs[max(0, i - 2):i + 3]) for i in range(len(hs))]   # a root spans the hollows between brow, nose and lips: it lies on the highest stone near it, and its line is evened
                for i, q in enumerate(pts): q[ax] = base + sgn * min(D - radii[i], sum(top[max(0, i - 2):i + 3]) / len(top[max(0, i - 2):i + 3]) + radii[i] * R['lift01'])
                taper(rs, [tuple(q) for q in pts], gnarled(pts, radii, c), n); made += 1
                fr = __import__('random').Random(N['forkSeed'] + c) if N.get('forks') else None   # take 10 (S10): a root forks; the fork leaves it, runs beside it and thins out. Its own draw, so that no other strand moves
                for k in range(N['forks'] if fr else 0):
                    i0 = int(m * fr.uniform(*N['forkFrom01'])); mf = min(m - i0, int(m * fr.uniform(*N['forkLong01']))); side = fr.choice((-1.0, 1.0)); out = fr.uniform(*N['forkOut01']); fp, frad, fh = [], [], []
                    if mf < 3: continue
                    for j in range(mf + 1):
                        f2 = j / mf; i = i0 + j; r = radii[i0] * N['forkThick01'] * (1.0 - f2) + R['tipM'] * N['forkThick01'] * f2; g = f2 * f2 * (3.0 - 2.0 * f2)
                        v = N['end01'] * (1.0 - 2.0 * i / m); vi = clamp(v, -0.9, 0.9); edge = N['in01'] * (K['wide01'] - K['jaw01'] * clamp((-vi - 0.1) / 0.85) ** 1.3) * math.sqrt(1.0 - (vi / 0.95) ** 2)
                        u = clamp((pts[i][au] - s['centre'][au]) / W2 + side * out * g, -1.0, edge); t = clamp((abs(v) - 0.9) / (N['end01'] - 0.9)); t = t * t * (3.0 - 2.0 * t)
                        h = max(height(u, vi), height(u - 0.04, vi), height(u + 0.04, vi)) * (1.0 - t)
                        q = [0.0, 0.0, 0.0]; q[au] = clamp(s['centre'][au] + u * W2, lo[au] + r, hi[au] - r); q[av] = pts[i][av]
                        fp.append(q); frad.append(r); fh.append(h)
                    ftop = [max(fh[max(0, i - 2):i + 3]) for i in range(len(fh))]
                    for i, q in enumerate(fp): q[ax] = base + sgn * min(D - frad[i], sum(ftop[max(0, i - 2):i + 3]) / len(ftop[max(0, i - 2):i + 3]) + frad[i] * R['lift01'])
                    fp[0][ax] = pts[i0][ax]   # it starts in the root it leaves
                    taper(rs, [tuple(q) for q in fp], gnarled(fp, frad, 1000 + 10 * c + k), n); made += 1
            facts.setdefault('wraps', []).append({'thing': K['thing'], 'strands': made, 'sides': n})
        if RL:   # the head is laid over (`roll`)
            an_ = math.radians(RL['deg']); ca_, sa_ = math.cos(an_), math.sin(an_); ctr_ = real_['centre']; s = real_; lo, hi = box_of(s); rolled = {'thing': K['thing'], 'flattened': 0, 'underFoot': 0, 'farthestOutM': 0.0}; tip_ = math.radians(RL.get('tipDeg', 0.0)); ct_, st_ = math.cos(tip_), math.sin(tip_); fa_, fs_ = K['faces'][0], K['faces'][1]
            def laid(p_, stone):
                d0_, d1_ = p_[roll_ax] - ctr_[roll_ax], p_[1] - ctr_[1]; q_ = list(p_); q_[roll_ax] = ctr_[roll_ax] + d0_ * ca_ - d1_ * sa_; q_[1] = ctr_[1] + d0_ * sa_ + d1_ * ca_
                if tip_: e1_, e2_ = q_[1] - ctr_[1], q_[fa_] - ctr_[fa_]; q_[1] = ctr_[1] + e1_ * ct_ + fs_ * e2_ * st_; q_[fa_] = ctr_[fa_] - fs_ * e1_ * st_ + e2_ * ct_   # `tipDeg`: the laid head turned about its own length, so that its face looks up to the eye over it
                q_[1] -= RL.get('sinkM', 0.0)
                if q_[1] < lo[1]: q_[1] = lo[1]; rolled['underFoot'] += 1
                if stone:
                    c_ = [clamp(q_[a3], lo[a3], hi[a3]) for a3 in range(3)]; far_ = max(abs(c_[a3] - q_[a3]) for a3 in range(3)); rolled['farthestOutM'] = max(rolled['farthestOutM'], far_); rolled['flattened'] += 1 if far_ > 1e-6 else 0; q_ = c_
                return tuple(q_)
            V[:] = [laid(p_, True) for p_ in V]
            for m_k, x_ in G['PARTS'][part(s)].items():
                n0_ = had_.get(m_k, 0); x_.v[n0_:] = [laid(p_, x_ is sh) for p_ in x_.v[n0_:]]
            MT = RL.get('mossTop')
            if MT: M[:] = [(clamp(m_[0] + MT['by01'] * clamp((V[k_][1] - (hi[1] - MT['fromM']) + MT.get('raggedM', 0.0) * noise.noise(Vector((V[k_][0] / MT['scaleM'], V[k_][2] / MT['scaleM'], off + 29.0)))) / MT['edgeM'])), m_[1], m_[2]) for k_, m_ in enumerate(M)]
            rolled['farthestOutM'] = round(rolled['farthestOutM'], 4); facts.setdefault('rolled', []).append(rolled)
        WD = K.get('weeds')
        if WD and F and (K.get('lies') or RL):   # take 22 (S10): water weed stands in tufts on the pool's floor round a fallen head: thin blades from the floor up, bent over, inside the head's own box. Its own draw, so that no other strand moves
            ws = shape(part(s), slug(WD['material'])); wr = __import__('random').Random(WD['seed']); blades = 0
            hl = 0 if s['size'][0] >= s['size'][2] else 2; hs = 2 - hl; fs = sgn if ax == hs else 1.0   # the box's long way and its short way on the floor; the side the face looks to
            for _ in range(WD['roughTufts'] if rough else WD['tufts']):
                foot = [0.0, lo[1], 0.0]; rim = wr.uniform(0.02, WD['rimM'])
                if wr.random() < WD['front01']: foot[hl] = wr.uniform(lo[hl] + 0.03, hi[hl] - 0.03); foot[hs] = hi[hs] - rim if fs > 0 else lo[hs] + rim   # before the face
                else: foot[hl] = wr.choice((lo[hl] + rim, hi[hl] - rim)); foot[hs] = wr.uniform(lo[hs] + 0.03, hi[hs] - 0.03)   # at the crown's end or the neck's
                nb = wr.randint(*WD['blades']); nb = max(2, nb // 2) if rough else nb; nc = WD['roughCuts'] if rough else WD['cuts']
                for _b in range(nb):
                    an = wr.uniform(0, 2 * math.pi); r0 = wr.uniform(*WD['wideM']); ln = wr.uniform(*WD['longM']); lean = wr.uniform(0.2, 1.0) * WD['leanM']; sp = wr.uniform(0, WD['spreadM']); an2 = wr.uniform(0, 2 * math.pi)
                    pts = []
                    for i_ in range(nc + 1):
                        f_ = i_ / nc; q = list(foot); q[hl] += math.cos(an2) * sp + math.cos(an) * lean * f_ * f_; q[hs] += math.sin(an2) * sp + math.sin(an) * lean * f_ * f_; q[1] = min(hi[1] - r0, lo[1] + ln * f_ * (1.0 - 0.25 * f_))
                        q[hl] = clamp(q[hl], lo[hl] + r0, hi[hl] - r0); q[hs] = clamp(q[hs], lo[hs] + r0, hi[hs] - r0); pts.append(tuple(q))
                    taper(ws, pts, [max(0.0008, r0 * (1.0 - i_ / nc) ** 0.7) for i_ in range(nc + 1)], 3); blades += 1
            facts.setdefault('weeds', []).append({'thing': K['thing'], 'blades': blades})
        used = sorted({k for q in F for k in q}); at = {k: n_ for n_, k in enumerate(used)}
        sh.add([V[k] for k in used], [[at[k] for k in q] for q in F], [UV[k] for k in used], [M[k] for k in used], [TN[k] for k in used] if TN else None); heads += 1
        facts.setdefault('heads', []).append({'thing': K['thing'], 'cells': [nu, nv], 'faces': len(F)})

    K = T.get('joins')
    if K:   # take 55: the floors the walk joins where the layout lists none (`joinsOf`): one worn stone of the floor each, inside the floor's own box as the row gives it
        out = K.get('sidesOutM', 0.0)   # take 56: the stone is laid this much wider on either side across the way (x: the doorway's width), so that its worn side edges stand outside the walk's box and nowhere inside it (the lead's ruling of 12:23 AM MT, Dec 9, 2026, point 3b: with the block standing inside the stand-in's at its left edge, 578 more dark px showed beside the sill at frame 177 of the proof pair); without the key the stone is the same bytes as take 55's
        for row in K['rows']:
            lo, hi = box_of(row); lo, hi = (lo[0] - out, lo[1], lo[2]), (hi[0] + out, hi[1], hi[2])
            block(shape(f"{UNIT}.{slug(row['name'])}", slug(K.get('material', ST['floor']['material']))), lo, hi, rng_for(row['name']), seen=((1, 1),) + SIDES, unseen=((1, -1),), of={**ST['floor'], **K.get('of', {})})
        facts['joins'] = len(K['rows'])
    return facts

def algae():
    """Green under the room's water (the lead's own mail of 4:48 PM MT, Dec 7, 2026, on S10's mossed walls: `the moss mask raised in patches, one optional key in your own shapes.json; no point moves, no new surface`): on the laid stone of the solids that a row of `things.algae.rows` names, the look's moss mask (the vertex colour's red, src/core/draw.ts) is raised in patches at every point that lies under the layout's `water_level_y` and, where the row says so, `belowTopM` under the solid's own top (a ledge's top is walked on and stays as laid). The hall's stone script is not read differently: this runs on what it has laid, before anything is written. Without the key nothing changes, to the same bytes."""
    SH, AREA, UNIT = G['SH'], G['AREA'], G['UNIT']; slug, noise, Vector = G['slug'], G['noise'], G['Vector']
    K = (SH.get('things') or {}).get('algae')
    if not K: return None
    re_ = __import__('re'); water = AREA['water_level_y']; sc = K['scaleM']; seen = raised = 0
    for s in AREA['solids']:
        row = next((r for r in K['rows'] if re_.search(r['match'], s['name'])), None)
        if not row: continue
        under = min(water, s['centre'][1] + s['size'][1] / 2 - row.get('belowTopM', 0.0))
        for x in G['PARTS'].get(f"{UNIT}.{slug(s['name'])}", {}).values():
            for i, q in enumerate(x.v):
                if q[1] >= under: continue
                seen += 1; n = 0.5 + 0.5 * noise.noise(Vector((q[0] / sc + K['seed'], q[1] / sc, q[2] / sc)))
                m = K['by01'] * row.get('share01', 1.0) * clamp((n - K['from01']) / K['edge01'])
                if m > x.col[i][0]: x.col[i] = (m, x.col[i][1], x.col[i][2]); raised += 1
    return {'pointsUnderWater': seen, 'pointsRaised': raised}

laid_stone = G['build']
def build():
    facts = laid_stone(); green = algae(); made = things()
    if made: facts['things'] = made
    if green: facts.setdefault('things', {})['algae'] = green
    return facts
G['build'] = build
exec(compile('\n' * HEAD.count('\n') + MARK + TAIL, HALLS, 'exec'), G)   # the hall's sets: the smaller ones, then the full one, each with its table
