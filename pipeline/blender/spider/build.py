# Builds the body of the giant spider as one skin over a skeleton and writes it as binary glTF (kit/06-ASSETS.md, Built
# assets: "with skeletons and actions inside for the creatures"; the lead's rulings of Dec 3, 2026, 9:12 AM MT: one skin
# over a skeleton, "the spider after it, the same way"; the script is the recipe).
# The rig that sets the bones is code, under src/creatures/spider/ on the branch agent/creatures.
#   blender -b --python pipeline/blender/spider/build.py -- --out <folder> [--render <png>] [--view <a name of render.views>] [--pose bend] [--config <a copy of the config>]
# Lives only on the bake branch: it imports bpy. What it writes goes onto agent/creatures with this branch and commit named.
# Sizes: world/layout.json (the solid of the spider, its travel and the floor of its hall). The legs, the hips, the stance
# and the fang: creatures.spider.build of the config. The shares of the shape: proportions.json, set by eye beside the sheet.
# The frame of world/layout.json is +y up and ahead toward -z; Blender's is +z up: a point (x, y, z) stands at (x, -z, y).
import bpy, json, math, os, struct, sys
from mathutils import Matrix, Quaternion, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
UNIT = os.path.basename(HERE)
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def flag(name, default=None):
    return ARGS[ARGS.index('--' + name) + 1] if '--' + name in ARGS else default

# --config <a file>: a copy of the config to read in the place of the tree's own (a trial of other numbers in a working render; what is handed in is built from the tree's own config).
CFG = json.load(open(flag('config', os.path.join(ROOT, 'config', 'showcase.json')), encoding='utf8'))
LAY = json.load(open(os.path.join(ROOT, CFG['world']['layout']['path']), encoding='utf8'))
PR = json.load(open(os.path.join(HERE, 'proportions.json'), encoding='utf8'))
CREATURE = [c for c in CFG['creatures'].values() if isinstance(c, dict) and c.get('unit') == UNIT][0]
BUILD = CREATURE['build']
AREA = [a for a in LAY['areas'] if str(a['id']) == str(CREATURE['area'])][0]
SOLID = [s for s in AREA['solids'] if s.get('moves') and 'travel' in s and 'size' in s][0]
WIDE, TALL, LONG = SOLID['size']
# How high the middle of the body stands over the floor when it has landed: as the rig has it (src/creatures/spider/rig.ts, standM).
STAND = SOLID['centre'][1] + SOLID['travel'][1] - AREA['floor_y']
# The body hangs lower between the knees than the layout's solid stands (creatures.spider.build.standLowerM of the config, the number the rig
# carries it by; the lead's notes of Dec 3, 2026, 11:00 PM MT, point 4, and n2170 of Dec 4): the floor lies that much nearer under it, the feet
# stay at their homes, and the knees stand higher over the hips.
HANG = BUILD['standLowerM']
GROUND = -(STAND - HANG)
MATERIAL = PR['material']['name']
BD, JW, EY, PL, LG, SK, UVS, BEND = PR['body'], PR['jaws'], PR['eyes'], PR['palps'], PR['legs'], PR['skeleton'], PR['uv'], PR['bend']
# --thin: the thinner coat (thin of proportions.json), for a file the rough and the preview tier may draw: fewer and broader hairs over the same skin,
# the same skeleton and the same material, so that the two files differ in how fine they are and in nothing a tick sets.
if '--thin' in ARGS:
    TH = PR['thin']
    LG['hair'].update(around=TH['legsAround'], between=TH['legsBetween'], wideRadii=LG['hair']['wideRadii'] * TH['wideTimes'])
    BD['hair'].update(stepM=BD['hair']['stepM'] * TH['bodyApartTimes'], aroundM=BD['hair']['aroundM'] * TH['bodyApartTimes'], wideM=BD['hair']['wideM'] * TH['wideTimes'])
    if JW.get('hair'): JW['hair'].update(stepM=JW['hair']['stepM'] * TH['bodyApartTimes'], wideM=JW['hair']['wideM'] * TH['wideTimes'])
    # A leg built by legs.form keeps its rings and its rounds in the thinner file, so that both files hold the same skin; the thinner file
    # takes fewer hairs to a round (thin.legsFormAround).
    if LG.get('form') and 'legsFormAround' in TH: LG['form']['hairAround'] = TH['legsFormAround']
# --legs-before: the legs without their own form (legs.form left unread), as they stood through trial 68: for a pair of before and after from one view.
if '--legs-before' in ARGS: LG.pop('form', None)
TWO_PI = 2 * math.pi
SIDES = (-1, 1)  # the left and the right of the animal, in the order of the rig
ANGLES = BUILD['legAnglesDegrees']
PAIRS = len(ANGLES)
BODY, ABDOMEN = SK['body'], SK['abdomen']
Z_FROM, Z_WAIST, Z_TO = BD['fromLong01'] * LONG, BD['waistLong01'] * LONG, BD['toLong01'] * LONG
# The rows of the UV strip beside the body's skin: one for each leg, each feeler, each jaw, each fang and one for the eyes.
ROWS = len(SIDES) * PAIRS + len(SIDES) * 3 + 1

def clamp(v, a=0.0, b=1.0): return max(a, min(b, v))
def lerp(a, b, k): return a + (b - a) * k
def spow(v, e): return math.copysign(abs(v) ** e, v)
def ease(t): t = clamp(t); return t * t * (3 - 2 * t)

def eased(pairs, at01):
    """A row of [share, value] read at a share, eased between its two neighbours."""
    if at01 <= pairs[0][0]: return pairs[0][1]
    for (a, va), (b, vb) in zip(pairs, pairs[1:]):
        if at01 <= b: return lerp(va, vb, ease((at01 - a) / (b - a)))
    return pairs[-1][1]

def leg_name(side, pair): return f"{SK['leg']}{LG['sideNames'][SIDES.index(side)]}-{pair + 1}"
def fang_name(side): return f"{SK['fang']}{LG['sideNames'][SIDES.index(side)]}"

class Shell:
    """The faces of the one skin, gathered in the layout's frame, each face turned away from a point inside; each point with the bones that hold it."""
    def __init__(self): self.v, self.uv, self.f, self.t, self.w, self.tag, self.bind = [], [], [], [], [], 'skin', None; self.tips, self.tip = [], False; self.n, self.out = [], None; self.joint = {}  # tips: whether a point is a hair's tip (the tone of proportions.json); n: for a hair's point the way the skin faces at the hair's root (coat.hairSkinNormal01), None for a point of the skin
    def point(self, p, uv):
        self.v.append(Vector(p)); self.uv.append(uv); self.t.append(self.tag); self.w.append(self.bind); self.tips.append(self.tip); self.n.append(Vector(self.out) if self.out is not None else None); return len(self.v) - 1
    def face(self, idx, inside):
        a, b, c = (self.v[i] for i in idx[:3])
        n = (b - a).cross(c - a)
        middle = sum((self.v[i] for i in idx), Vector()) / len(idx)
        self.f.append(list(idx) if n.dot(middle - Vector(inside)) >= 0 else list(idx)[::-1])
    def tris(self): return sum(len(f) - 2 for f in self.f)

def strip_uv(row, u01, v01):
    """A place in a row of the strip beside the body's skin."""
    use = 1 - 2 * UVS['edge01']
    return (UVS['bodyU01'] + (1 - UVS['bodyU01']) * (UVS['edge01'] + use * u01), (row + UVS['edge01'] + use * v01) / ROWS)

def lump(t, e):
    """The outline of a lump along its length, from 0 at its one end over 1 in its middle to 0 at its other end."""
    return (1 - abs(2 * clamp(t) - 1) ** e) ** (1 / e)

def body_section(z):
    """The section of the body at a place along it: its half width, its middle line, and how far it stands over and under that line."""
    front = z <= Z_WAIST
    part = BD['carapace'] if front else BD['abdomen']
    t = (z - Z_FROM) / (Z_WAIST - Z_FROM) if front else (z - Z_WAIST) / (Z_TO - Z_WAIST)
    g = lump(t, part['round'])
    # At the waist neither lump closes: a narrow neck of skin runs from the one into the other.
    neck = 1 - ease(abs(z - Z_WAIST) / (BD['waistReachLong01'] * LONG))
    k = ease((z - (Z_WAIST - BD['waistReachLong01'] * LONG)) / (2 * BD['waistReachLong01'] * LONG))
    mid = lerp(BD['carapace']['midTall01'], BD['abdomen']['midTall01'], k) * TALL
    return (max(part['halfWide01'] * WIDE * g, BD['waistWide01'] * WIDE * neck), mid,
            max(part['topTall01'] * TALL * g, BD['waistTall01'] * TALL * neck), max(part['bottomTall01'] * TALL * g, BD['waistTall01'] * TALL * neck))

def body_bind(z):
    """Which bones hold a point of the body's skin: the body alone ahead of the waist, the abdomen alone behind it, both across it, eased."""
    w = ease((z - (Z_WAIST - BD['blendLong01'] * LONG)) / (2 * BD['blendLong01'] * LONG))
    return {BODY: 1.0} if w <= 0 else {ABDOMEN: 1.0} if w >= 1 else {BODY: 1 - w, ABDOMEN: w}

def body_skin(sh):
    """One skin from the front of the carapace to the end of the abdomen: rings round the body's line, closer together toward each end and toward the waist, closed with a point at each end."""
    A, R, e = BD['around'], BD['rings'], 2 / BD['sectionRound']
    zs = [lerp(Z_FROM, Z_WAIST, (1 - math.cos(math.pi * i / R)) / 2) for i in range(1, R + 1)]
    zs += [lerp(Z_WAIST, Z_TO, (1 - math.cos(math.pi * i / R)) / 2) for i in range(1, R)]
    v_of = lambda z: (z - Z_FROM) / (Z_TO - Z_FROM)
    rings = []
    for z in zs:
        half, mid, over, under = body_section(z)
        sh.bind = body_bind(z)
        rings.append([sh.point((half * spow(math.cos(TWO_PI * j / A), e), mid + (over if math.sin(TWO_PI * j / A) >= 0 else under) * spow(math.sin(TWO_PI * j / A), e), z), (UVS['bodyU01'] * j / A, v_of(z))) for j in range(A + 1)])
    for (za, ra), (zb, rb) in zip(zip(zs, rings), zip(zs[1:], rings[1:])):
        inside = (0, body_section((za + zb) / 2)[1], (za + zb) / 2)
        for j in range(A): sh.face([ra[j], ra[j + 1], rb[j + 1], rb[j]], inside)
    for ring, z, z_in in ((rings[0], Z_FROM, zs[0]), (rings[-1], Z_TO, zs[-1])):
        sh.bind = body_bind(z)
        c = sh.point((0, body_section(z)[1], z), (UVS['bodyU01'] / 2, v_of(z)))
        for j in range(A): sh.face([ring[j], ring[j + 1], c], (0, body_section(z_in)[1], z_in))

def body_hairs(sh):
    """The hair of the body (body.hair; a trial for the coat, the lead's note n2640 of Dec 4, 2026, point 3): rounds of short bristles over the body's skin from behind the eyes
    to the abdomen's end, each a thin spike of three sides that leans toward the abdomen's end, as the legs' are. Stood by measure, not by the skin's rings: a round every stepM
    along the body, a bristle every aroundM round it. A bristle is held as the skin under it is held."""
    H, kind, e = BD['hair'], sh.tag, 2 / BD['sectionRound']
    sh.tag = 'hair'
    along = Vector((0, 0, 1))
    follow, under_long = H.get('followSkin01', 0), H.get('underLong01', 1)
    def skin_at(a, z):
        half, mid, over, under = body_section(z)
        return Vector((half * spow(math.cos(a), e), mid + (over if math.sin(a) >= 0 else under) * spow(math.sin(a), e), z))
    n = max(1, round((Z_TO - Z_FROM) * (1 - H['skipFront01'] - H['skipEnd01']) / H['stepM']))
    for i in range(n + 1):
        z_round = lerp(Z_FROM, Z_TO, H['skipFront01'] + (1 - H['skipFront01'] - H['skipEnd01']) * i / n)
        half, mid, over, under = body_section(z_round)
        count = max(3, round(math.pi * (half + (over + under) / 2) / H['aroundM']))
        for j in range(count):
            # Each bristle strays along the body too, so that the rounds do not show as rings.
            z = min(max(z_round + (chance(97, i, j, 3) - 0.5) * H['stray01'] * H['stepM'], lerp(Z_FROM, Z_TO, H['skipFront01'])), lerp(Z_FROM, Z_TO, 1 - H['skipEnd01']))
            half, mid, over, under = body_section(z)
            middle = Vector((0, mid, z))
            sh.bind = body_bind(z)
            a = TWO_PI * (j + (i % 2) / 2 + (chance(97, i, j, 0) - 0.5) * H['stray01']) / count
            at = Vector((half * spow(math.cos(a), e), mid + (over if math.sin(a) >= 0 else under) * spow(math.sin(a), e), z))
            if (at - middle).length < H['wideM']: continue
            out = (at - middle).normalized()
            lie = along
            if follow:
                # The skin's own lie at this place: along it toward the abdomen's end, and square to it, so that a bristle follows the round of a lump to its end.
                run = skin_at(a, min(z + H['stepM'] / 4, Z_TO)) - skin_at(a, max(z - H['stepM'] / 4, Z_FROM))
                round_it = skin_at(a + 0.01, z) - skin_at(a - 0.01, z)
                if run.length > 1e-9 and round_it.length > 1e-9:
                    square = round_it.cross(run).normalized()
                    z_mid = (Z_WAIST + Z_TO) / 2 if z > Z_WAIST else (Z_FROM + Z_WAIST) / 2
                    if square.dot(at - Vector((0, body_section(z_mid)[1], z_mid))) < 0: square = -square
                    out, lie = (out * (1 - follow) + square * follow).normalized(), (along * (1 - follow) + run.normalized() * follow).normalized()
            across_it = lie.cross(out).normalized()
            foot = at - out * H['sunkM']
            long_m = H['longM'] * (1 - H['differ01'] * chance(97, i, j, 1)) * lerp(1, under_long, clamp(-math.sin(a)))
            guard = chance(97, i, j, 4) < H.get('guardShare01', 0)  # a guard hair, as on the legs
            if guard: long_m *= H['guardTimes']
            lean = math.radians((H.get('guardLeanDeg', H['leanDeg']) if guard else H['leanDeg']) * (1 - H.get('leanDiffer01', H['differ01']) * chance(97, i, j, 2)))
            uv = (UVS['bodyU01'] * ((a / TWO_PI) % 1), (z - Z_FROM) / (Z_TO - Z_FROM))
            sh.out = out
            base = [sh.point(foot + across_it * (H['wideM'] / 2) - lie * (H['wideM'] / 2), uv), sh.point(foot - across_it * (H['wideM'] / 2) - lie * (H['wideM'] / 2), uv), sh.point(foot + lie * (H['wideM'] / 2), uv)]
            sh.tip = H.get('guardTipTone', True) if guard else True  # a guard hair's tip may be paler than the coat's (S08: the long hairs lit at the rim)
            if 'underTipTone' in H and math.sin(a) < 0:
                # The underside (S08 at the rear: the animal is dark under its body, from between the fangs back): a bristle of the body's lower side
                # is darker at its tip, down to underTipTone where the skin faces down by underFrom01 or more.
                sh.tip = lerp(PR['tone']['hairTip'] if sh.tip is True else sh.tip, H['underTipTone'], ease(-math.sin(a) / H['underFrom01']))
            tip = sh.point(foot + (out * math.cos(lean) + lie * math.sin(lean)) * long_m, uv)
            sh.tip = False; sh.out = None
            for k in range(3): sh.face([base[k], base[(k + 1) % 3], tip], middle)
    sh.tag = kind

def ball(sh, middle, half, rings, around, row, bind):
    """A closed lump round a middle, with its own half sizes: a jaw, an eye."""
    sh.bind = bind
    middle = Vector(middle)
    top = sh.point(middle + Vector((0, half[1], 0)), strip_uv(row, 0.5, 0))
    rows = []
    for i in range(1, rings):
        a = math.pi * i / rings
        rows.append([sh.point(middle + Vector((half[0] * math.sin(a) * math.cos(TWO_PI * j / around), half[1] * math.cos(a), half[2] * math.sin(a) * math.sin(TWO_PI * j / around))), strip_uv(row, j / around, i / rings)) for j in range(around + 1)])
    bottom = sh.point(middle - Vector((0, half[1], 0)), strip_uv(row, 0.5, 1))
    for j in range(around):
        sh.face([top, rows[0][j], rows[0][j + 1]], middle)
        sh.face([bottom, rows[-1][j], rows[-1][j + 1]], middle)
    for ra, rb in zip(rows, rows[1:]):
        for j in range(around): sh.face([ra[j], ra[j + 1], rb[j + 1], rb[j]], middle)

def eye_places():
    """Where the eyes stand, each with its radius and the way it looks: [(middle, radius, out)]. With eyes.onJaws (S08 and the fight from the walker's eyes:
    the reared animal shows him its jaws, and the fore body's top is turned away from him) the knot stands on the jaws' upper front: each eye where a line
    from the jaws' middle height, upDeg over straight ahead, leaves the two jaws' lumps, sunk into the lump by sunk01 of its radius. Without it, as before:
    small bumps in two rows on the fore body's top."""
    if not EY.get('onJaws'):
        places = []
        for across, along in EY['rows']:
            z = EY['atLong01'] * LONG + along * LONG
            half, mid, over, _ = body_section(z)
            x = across * WIDE
            places.append((Vector((x, mid + over * math.sqrt(max(0.0, 1 - (x / half) ** 2)), z)), EY['radiusWide01'] * WIDE, Vector((0, 1, 0))))
        return places
    middles = [Vector((side * JW['atWide01'] * WIDE, JW['atTall01'] * TALL, JW['atLong01'] * LONG)) for side in SIDES]
    half = Vector((JW['halfWide01'] * WIDE, JW['halfTall01'] * TALL, JW['halfLong01'] * LONG))
    places = []
    for across, up_deg, size in EY['jawRows']:
        radius = EY['radiusWide01'] * WIDE * size
        way = Vector((0, math.sin(math.radians(up_deg)), -math.cos(math.radians(up_deg))))
        start = Vector((across * WIDE, middles[0].y, middles[0].z))
        far = None
        for m in middles:
            p = Vector(((start.x - m.x) / half.x, (start.y - m.y) / half.y, (start.z - m.z) / half.z))
            q = Vector((way.x / half.x, way.y / half.y, way.z / half.z))
            a, b, c = q.dot(q), 2 * p.dot(q), p.dot(p) - 1
            if b * b - 4 * a * c >= 0: far = max(far if far is not None else -1e9, (-b + math.sqrt(b * b - 4 * a * c)) / (2 * a))
        assert far is not None, 'an eye stands beside both jaws'
        places.append((start + way * (far - radius * EY['sunk01']), radius, way))
    return places

EYES = eye_places() if EY.get('onJaws') else []  # set before the jaws' hair is stood: a bristle keeps off an eye

def eye_balls(sh, row):
    """The eyes: each a small ball, dark, with a pale point where it would send the light back (eyes.glint: the one surface of the file is dull, so an
    eye's shine is laid into its tone, toward glint.way, pale within glint.deg of it)."""
    G = EY.get('glint')
    for middle, radius, _ in eye_places():
        first = len(sh.v)
        ball(sh, middle, (radius,) * 3, EY['rings'], EY['around'], row, {BODY: 1.0})
        if not G: continue
        to = Vector(G['way']).normalized()
        edge = math.cos(math.radians(G['deg']))
        for i in range(first, len(sh.v)):
            k = (sh.v[i] - middle).normalized().dot(to)
            if k > edge: sh.joint[i] = lerp(PR['tone']['byKind']['eye'], G['tone'], ease((k - edge) / (1 - edge)))

def jaw_hairs(sh, middle, half, row, bind, seed):
    """The hair of a jaw (jaws.hair; S08: the two jaws are dark and shaggy over the fangs): bristles over the lump of a jaw, each a thin spike of three sides
    that leans down toward the fang, as the body's are. Stood by measure: a round every stepM down the jaw, a bristle every stepM round it. None over the
    lowest skipLow01 of the jaw's height, where the fang hangs, and none further back than skipBack01 of its half length behind its middle, where it
    lies under the fore body. A bristle is held as the jaw is held."""
    H, kind = JW['hair'], sh.tag
    sh.tag = 'hair'
    sh.bind = bind
    middle = Vector(middle)
    down = Vector((0, -1, 0))
    n = max(2, round(math.pi * half[1] / H['stepM']))
    for i in range(1, n):
        a = math.pi * i / n
        if (1 - math.cos(a)) / 2 > 1 - H['skipLow01']: continue
        if (1 - math.cos(a)) / 2 < H.get('skipHigh01', 0): continue  # none over the jaw's top, where it joins the fore body
        count = max(3, round(TWO_PI * (half[0] + half[2]) / 2 * math.sin(a) / H['stepM']))
        for j in range(count):
            b = TWO_PI * (j + (i % 2) / 2 + (chance(seed, i, j, 0) - 0.5) * H['stray01']) / count
            off = Vector((half[0] * math.sin(a) * math.cos(b), half[1] * math.cos(a), half[2] * math.sin(a) * math.sin(b)))
            if off.z > H['skipBack01'] * half[2]: continue
            out = Vector((off.x / half[0] ** 2, off.y / half[1] ** 2, off.z / half[2] ** 2)).normalized()
            along = down - out * down.dot(out)
            if along.length < 1e-6: continue
            along.normalize()
            across_it = along.cross(out).normalized()
            foot = middle + off - out * H['sunkM']
            long_m = H['longM'] * (1 - H['differ01'] * chance(seed, i, j, 1))
            guard = chance(seed, i, j, 3) < H.get('guardShare01', 0)
            if guard: long_m *= H['guardTimes']
            if 'lowReach01' in H:
                # The jaw's lowest point (S08: the jaws' hair runs down and ends in the dark where the fang hangs; no fringe stands out under a jaw): a
                # bristle is no longer than lowReach01 of the straight way from its root to the jaw's lowest point, so that the hair grows shorter toward
                # that point and stands off the jaw's round lower end no more (jaws.hair.lowReachNote).
                long_m = min(long_m, H['lowReach01'] * (off + Vector((0, half[1], 0))).length)
            lean = math.radians((H.get('guardLeanDeg', H['leanDeg']) if guard else H['leanDeg']) * (1 - H.get('leanDiffer01', H['differ01']) * chance(seed, i, j, 2)))
            run = (out * math.cos(lean) + along * math.sin(lean)) * long_m
            near = None  # how near the bristle's run, from its root to its tip, passes an eye's middle, in that eye's radii
            for at, r, _ in EYES:
                t = max(0.0, min(1.0, (at - foot).dot(run) / run.dot(run)))
                d = (foot + run * t - at).length / r
                near = d if near is None else min(near, d)
            if near is not None and near < EY['bareRadii']: continue  # the eyes stand bare in the jaws' hair (eyes.bareRadii)
            uv = strip_uv(row, (b / TWO_PI) % 1, i / n)
            sh.out = out
            base = [sh.point(foot + across_it * (H['wideM'] / 2) - along * (H['wideM'] / 2), uv), sh.point(foot - across_it * (H['wideM'] / 2) - along * (H['wideM'] / 2), uv), sh.point(foot + along * (H['wideM'] / 2), uv)]
            sh.tip = H.get('tipTone', True)  # a jaw's hair may be darker at its tip than the body's (S08: the jaws dark under a paler fore body)
            if 'lowTone' in H and sh.tip is not True:
                # The jaw's underside (S08: each jaw is pale over its crown and dark toward the fang, where it hangs in its own shade): from lowFrom01 of
                # the jaw's height down, a bristle's tip darkens to lowTone at the jaw's lowest point.
                sh.tip = lerp(sh.tip, H['lowTone'], ease(((1 - math.cos(a)) / 2 - H['lowFrom01']) / (1 - H['lowFrom01'])))
            if H.get('partWide01', 0) > 0 and sh.tip is not True:
                # The parting (S08: a dark groove runs down between the two jaws): a bristle that stands within partWide01 of the jaw's half width
                # of the animal's middle plane is darker at its tip, down to partTone at the plane itself.
                k = min(1.0, abs((middle + off).x) / (H['partWide01'] * half[0]))
                sh.tip = min(sh.tip, H['partTone'] + (sh.tip - H['partTone']) * k * k * (3 - 2 * k))
            if near is not None and EY.get('ringRadii') and sh.tip is not True and near < EY['ringRadii']:
                # The ring (eyes.ringTone): a dark eye is not read in dark hair, so the bristles round the knot are paler at their tips, eased back to
                # the jaw's own tone at ringRadii of an eye's radius from its middle.
                sh.tip = lerp(EY['ringTone'], sh.tip, ease((near - EY['bareRadii']) / (EY['ringRadii'] - EY['bareRadii'])))
            tip = sh.point(foot + run, uv)
            sh.tip = False; sh.out = None
            for k in range(3): sh.face([base[k], base[(k + 1) % 3], tip], middle)
    sh.tag = kind

def tube(sh, rows, around, row, across):
    """One run of rings through a line of places, closed at both ends. Each row: its place, its radius, how far along it lies (0 to 1) and the bones that hold it.
    across: one line that the whole run lies square to (the line a knee folds about), so that no ring stands turned against the next."""
    rings = []
    for i, (p, radius, v, bind) in enumerate(rows):
        along = (rows[min(i + 1, len(rows) - 1)][0] - rows[max(i - 1, 0)][0]).normalized()
        sidev = (across - along * across.dot(along)).normalized()
        upv = sidev.cross(along).normalized()
        sh.bind = bind
        rings.append([sh.point(p + (sidev * math.cos(TWO_PI * j / around) + upv * math.sin(TWO_PI * j / around)) * radius, strip_uv(row, j / around, v)) for j in range(around + 1)])
        # A ring that two bones hold is a joint's (tone.jointSkin): its skin is darker, so that skin bared where the joint opens reads as a crease in the coat.
        if len(bind) > 1 and PR.get('tone', {}).get('jointSkin') is not None:
            # Where tone.jointSkinFold stands, the darker skin lies in the bend's fold alone (the side of the ring that looks to the inside of the
            # bend, found from how the run of rings turns there) and eases to the limb's own tone round the ring: a crease, not a band.
            fold = PR['tone'].get('jointSkinFold')
            turn = (rows[min(i + 1, len(rows) - 1)][0] - p).normalized() - (p - rows[max(i - 1, 0)][0]).normalized()
            inside = turn.normalized() if turn.length > 1e-6 else None
            for j, idx in enumerate(rings[-1]):
                if fold is None: sh.joint[idx] = PR['tone']['jointSkin']; continue
                way = sidev * math.cos(TWO_PI * j / around) + upv * math.sin(TWO_PI * j / around)
                k = ease(((way.dot(inside) if inside else 0.0) - fold['from']) / (fold['to'] - fold['from']))
                sh.joint[idx] = lerp(tone_of(sh.tag, False), PR['tone']['jointSkin'], k)
    for i, (ra, rb) in enumerate(zip(rings, rings[1:])):
        inside = (rows[i][0] + rows[i + 1][0]) / 2
        for j in range(around): sh.face([ra[j], ra[j + 1], rb[j + 1], rb[j]], inside)
    for ring, at, inward in ((rings[0], rows[0], rows[1]), (rings[-1], rows[-1], rows[-2])):
        sh.bind = at[3]
        c = sh.point(at[0], strip_uv(row, 0.5, at[2]))
        for j in range(around): sh.face([ring[j], ring[j + 1], c], lerp(at[0], inward[0], LG['capInside01']))

def chance(*at):
    """A number from 0 to 1 that is the same at every run for the same place (no dice are thrown)."""
    v = math.sin(sum(n * k for n, k in zip(at, (12.9898, 78.233, 37.719, 4.581)))) * 43758.5453
    return v - math.floor(v)

def hairs(sh, rows, row, across, over=None, parts=1, more=None):
    """The hair of a leg (legs.hair; the lead's note of Dec 3, 2026, 11:00 PM MT, point 4): at each ring of the leg and between the rings a round of bristles, each a thin
    spike of three sides that stands out of the skin and leans toward the foot. A bristle is held by the bones of the ring it stands on, so it bends with
    its part of the leg and with nothing else; it is part of the one skin and takes the leg's place on the sheet. None at the hip's cap or at the toe."""
    H0, kind = dict(LG['hair'], **(over or {}), **(more or {})), sh.tag  # a feeler may carry numbers of its own over the legs' (palps.hair); a leg built by legs.form its own count of rounds between two rings
    # A part of a leg may carry numbers of its own over the leg's (legs.hair.byPart, one table a part from the hip on).
    by = H0.get('byPart') if over is None else None
    sh.tag = 'hair'
    thick = BUILD['legThickM'] * LG['radiusThick']
    # A round stands at each ring and, between two rings, at each of legs.hair.between places more, on the bones of the ring before it.
    rounds = []
    for i, (p, radius, v, bind) in enumerate(rows):
        if i < H0['skipFirst'] or i >= len(rows) - H0['skipLast']: continue
        H = dict(H0, **by[min(int(v * parts), parts - 1)]) if by else H0
        # A part's count to a round as a share of the leg's own (around01), so that the thinner coat's fewer hairs stay fewer there too.
        if 'around01' in H: H = dict(H, around=max(3, round(H0['around'] * H['around01'])))
        # At a joint (a ring held by two bones) the coat may carry numbers of its own over its part's (legs.hair.atJoint).
        if len(bind) > 1 and 'atJoint' in H0: H = dict(H, **H0['atJoint'])
        along = (rows[min(i + 1, len(rows) - 1)][0] - rows[max(i - 1, 0)][0]).normalized()
        q, radius_q, v_q, _ = rows[i + 1]
        along_q = (rows[min(i + 2, len(rows) - 1)][0] - rows[i][0]).normalized()
        for m in range(H['between'] + 1):
            k = m / (H['between'] + 1)
            rounds.append((lerp(p, q, k), lerp(radius, radius_q, k), lerp(v, v_q, k), bind, along, H, (p, radius, q, radius_q, along_q, k)))
    for i, (p, radius, v, bind, along_round, H, ring) in enumerate(rounds):
        sidev = (across - along_round * across.dot(along_round)).normalized()
        upv = sidev.cross(along_round).normalized()
        sh.bind = bind
        for j in range(H['around']):
            a = TWO_PI * (j + (i % 2) / 2 + (chance(row, i, j, 0) - 0.5) * H['stray01']) / H['around']
            out_round = sidev * math.cos(a) + upv * math.sin(a)
            foot0 = p + out_round * (radius * (1 - H['sunk01']))
            long_m = (H['longRadii'] * radius + H['longThick01'] * thick) * (1 - H['differ01'] * chance(row, i, j, 1))
            lean = math.radians(H['leanDeg'] * (1 - H.get('leanDiffer01', H['differ01']) * chance(row, i, j, 2)))
            # A guard hair: one in so many stands longer than the rest, where its tip then still stands over the floor.
            lean_guard = math.radians(H.get('guardLeanDeg', H['leanDeg']) * (1 - H.get('leanDiffer01', H['differ01']) * chance(row, i, j, 2)))
            guard = chance(row, i, j, 3) < H.get('guardShare01', 0) and (foot0 + (out_round * math.cos(lean_guard) + along_round * math.sin(lean_guard)) * long_m * H['guardTimes']).y > GROUND
            if guard: long_m, lean = long_m * H['guardTimes'], lean_guard
            # A guard hair is finer than the coat's (legs.hair.guardWide01 of the coat's breadth): a wisp over the fur, not a thorn.
            wide = H['wideRadii'] * radius * (H.get('guardWide01', 1.0) if guard else 1.0)
            # Where a bristle stands. First on the skin itself (legs.hair.onSkin): a round between two rings stands on the skin that runs between
            # them, each bristle on the line from its place on the ring before to its place on the ring after, and leans as the skin there runs;
            # round a bend the skin's outer side is drawn out long, and rounds laid by the limb's middle line crowd by the ring before and leave
            # the bend's crown bare. Its root lies under the skin by sunk01 of the radius, but by no more than sunkRise01 of how far its own tip
            # stands out from its root (legs.hair.sunkRise01): a short bristle that lies along the limb would else lie under the skin from root
            # to tip. A bristle that would so stand too far into the floor stands as it stood before these two keys, so that none is lost by them.
            stands = []
            if H.get('onSkin') or 'sunkRise01' in H:
                out, along, on_skin = out_round, along_round, p + out_round * radius
                if H.get('onSkin'):
                    p_i, radius_i, p_q, radius_q, along_q, k = ring
                    side_q = (across - along_q * across.dot(along_q)).normalized()
                    out_q = side_q * math.cos(a) + side_q.cross(along_q).normalized() * math.sin(a)
                    on_skin = lerp(p_i + out_round * radius_i, p_q + out_q * radius_q, k)
                    out = lerp(out_round, out_q, k).normalized()
                    along = lerp(along_round, along_q, k)
                    along = (along - out * along.dot(out)).normalized()
                sunk = radius * H['sunk01']
                if 'sunkRise01' in H: sunk = min(sunk, H['sunkRise01'] * long_m * math.cos(lean))
                stands.append((on_skin - out * sunk, out, along))
            stands.append((foot0, out_round, along_round))
            # No hair into the floor (legs.hair.underFloorM): one whose tip or root would stand lower than that under the floor at the stand is left out.
            stand = next((s for s in stands if not ('underFloorM' in H and min((s[0] + (s[1] * math.cos(lean) + s[2] * math.sin(lean)) * long_m).y, s[0].y - wide / 2) < GROUND - H['underFloorM'])), None)
            if stand is None: continue
            foot, out, along = stand
            across_it = along.cross(out)
            uv = strip_uv(row, (a / TWO_PI) % 1, v)
            sh.out = out
            base = [sh.point(foot + across_it * (wide / 2) - along * (wide / 2), uv), sh.point(foot - across_it * (wide / 2) - along * (wide / 2), uv), sh.point(foot + along * (wide / 2), uv)]
            if 'rootTone' in H:  # a joint's coat may be paler at its roots too (legs.hair.atJoint.rootTone): a band of paler fur, not pale spines over a dark coat
                for b in base: sh.joint[b] = H['rootTone']
            sh.tip = H.get('guardTipTone', True) if guard else H.get('tipTone', True)  # a guard hair's tip may be paler than the coat's (S08: the long hairs lit at the rim); so may a joint's coat (legs.hair.atJoint.tipTone)
            tip = sh.point(foot + (out * math.cos(lean) + along * math.sin(lean)) * long_m, uv)
            sh.tip = False; sh.out = None
            for k in range(3): sh.face([base[k], base[(k + 1) % 3], tip], p)
    sh.tag = kind

def curve(a, corner, b, k):
    """A place on the curve from a to b that leans toward the corner between them (k from 0 at a to 1 at b); it leaves a along the line to the corner and comes to b along the line from it."""
    return a * ((1 - k) ** 2) + corner * (2 * k * (1 - k)) + b * (k ** 2)

def line_at(pairs, at01, round01):
    """How far a part's middle line stands off its bone's straight line at a share of its length, as a share of that length: a row of
    [share, off] read straight between its neighbours, nought at both ends, each corner rounded over round01 to either side of it."""
    def straight(u):
        sign = 1.0
        if u < 0: u, sign = -u, -1.0
        if u > 1: u, sign = 2 - u, -sign
        for (a, va), (b, vb) in zip(pairs, pairs[1:]):
            if u <= b: return sign * lerp(va, vb, (u - a) / (b - a))
        return sign * pairs[-1][1]
    if not round01: return straight(at01)
    n = 8
    return sum(straight(at01 + round01 * (2 * k / n - 1)) for k in range(n + 1)) / (n + 1)

def limb(sh, joints, names, thick, row, outlines, hairy=False, hair=None, round_all=False, form=None):
    """A limb of two or three parts as one run of skin: no seam at a joint. Each part is hard: its rings are held by that part's bone alone, but for
    a short band at a joint (legs.bandRadii of the limb's radius there, to each side of it), where a ring is shared with the bone of the part beyond it,
    half and half at the joint itself: the skin bends there and nowhere else (addendum 015; kit/04-LOOK.md, "joints that work"). The band has rings of
    its own, so that the bend is round and no ring of a part's middle is drawn into it. names: a bone for each part, or one for all.
    form: a leg's own form (legs.form): more rings to a part, so that a neck and a swell within a bone have rings to stand on, and a middle line
    that leaves the bone's straight line within a part (form.lines), toward the side the knee stands on. The bones and the joints stand where they stood.
    outlines: for each part its radius along it. round_all: a limb held by one bone (a feeler) has the band and its round bend at each joint too,
    each ring held whole by that bone (palps.roundJoints). hair: numbers laid over legs.hair for this limb (palps.hair)."""
    M, parts = (form or LG)['rings'], len(joints) - 1
    # A leg built by legs.form may carry its own numbers for its joints over the legs' (form.bandMost01, form.bandRadii, form.kneeRound01): the feelers keep the legs'.
    JOINT = {k: (form or {}).get(k, LG.get(k, 0)) for k in ('bandMost01', 'bandRadii', 'kneeRound01')}
    hinge = (joints[1] - joints[0]).cross(joints[2] - joints[1]).normalized()  # the line the joints fold about
    # The last part of a limb of two parts (a feeler) is bowed a little away from the body; a leg has its own third part instead.
    last = joints[-1] - joints[-2]
    bow = hinge.cross(last).normalized()
    if bow.dot(joints[1] - (joints[0] + joints[-1]) / 2) < 0: bow = -bow
    bowed = LG['shinBow01'] * last.length if parts == 2 else 0.0
    rows = []
    for i in range(parts):
        long_m = (joints[i + 1] - joints[i]).length
        # The side a part's middle line leaves its bone to (form.lines): square to the part, in the plane the leg folds in, toward the knee.
        arch = hinge.cross(joints[i + 1] - joints[i]).normalized()
        if arch.dot(joints[1] - (joints[0] + joints[-1]) / 2) < 0: arch = -arch
        line = form['lines'][i] if form and form.get('lines') and i < len(form['lines']) else None
        # The band at each end of the part, as a share of its length: none where the part beyond is held by the same bone, or where the limb ends.
        band = lambda u, other: min(JOINT['bandMost01'], JOINT['bandRadii'] * eased(outlines[i], u) * thick / long_m) if 0 <= other < parts and (names[other] != names[i] or round_all) else 0.0
        b0, b1 = band(0, i - 1), band(1, i + 1)
        inner = M - (1 if b0 else 0) - (1 if b1 else 0)
        us = ([0.0, b0 / 2] if b0 else []) + [lerp(b0, 1 - b1, m / inner) for m in range(inner + (1 if b1 else 0))] + ([1 - b1 / 2] if b1 else []) + ([1.0] if i == parts - 1 else [])
        for u in us:
            bind = {names[i]: 1.0}
            if b0 and u < b0: k = (1 + u / b0) / 2; bind = {names[i]: k, names[i - 1]: 1 - k} if names[i - 1] != names[i] else {names[i]: 1.0}
            elif b1 and u > 1 - b1: k = (1 + (1 - u) / b1) / 2; bind = {names[i]: k, names[i + 1]: 1 - k} if names[i + 1] != names[i] else {names[i]: 1.0}
            at = lerp(joints[i], joints[i + 1], u) + bow * ((bowed if i == parts - 1 else 0.0) * math.sin(math.pi * u))
            # A round knee (legs.kneeRound01; the lead's note n2680 of Dec 4, 2026, point 5): within the band the skin leaves the straight line of its part and
            # runs through the joint on a curve that meets both parts' lines at the band's ends, so that the limb bends there as an arch and not as a kink.
            # The bones and the joints stand where they stood; the skin of a part's middle is not moved.
            R01 = JOINT['kneeRound01']
            if R01 and b0 and u < b0:
                before = joints[i] - joints[i - 1]
                reach_a, reach_b = min(R01 * b0 * long_m, before.length / 2), R01 * b0 * long_m
                s = u * long_m
                if s < reach_b: at = curve(joints[i] - before.normalized() * reach_a, joints[i], joints[i] + (joints[i + 1] - joints[i]).normalized() * reach_b, (1 + s / reach_b) / 2)
            elif R01 and b1 and u > 1 - b1:
                after = joints[i + 2] - joints[i + 1]
                reach_a, reach_b = R01 * b1 * long_m, min(R01 * b1 * long_m, after.length / 2)
                s = (1 - u) * long_m
                if s < reach_a: at = curve(joints[i + 1] - (joints[i + 1] - joints[i]).normalized() * reach_a, joints[i + 1], joints[i + 1] + after.normalized() * reach_b, (1 - s / reach_a) / 2)
            if line: at = at + arch * (line_at(line, u, form.get('lineRound01', 0)) * long_m)
            rows.append((at, eased(outlines[i], u) * thick, (i + u) / parts, bind))
    tube(sh, rows, LG['around'], row, hinge)
    if hairy and LG.get('hair'): hairs(sh, rows, row, hinge, hair, parts, {'between': form['hairBetween'], **({'around': form['hairAround']} if 'hairAround' in form else {})} if form else None)

def ankle_of(hip, foot):
    """Where the ankle stands over a foot, by rule: the foot's part, footLong01 of the config's lower leg long, stands footSteepDeg steep to the floor
    and leans in toward the hip, so that the foot is the leg's outermost and lowest place."""
    inward = Vector((hip[0] - foot[0], 0, hip[2] - foot[2])).normalized()
    steep = math.radians(LG['footSteepDeg'])
    return foot + (inward * math.cos(steep) + Vector((0, 1, 0)) * math.sin(steep)) * (LG['footLong01'] * BUILD['lowerLegM'])

def knee_of(hip, ankle, side):
    """Where the knee stands between a hip and an ankle: up and out to its own side, as the rig holds it (src/creatures/spider/rig.ts).
    The thigh is the config's upper leg; the shin is what the foot's part leaves of the config's lower leg."""
    a, b = BUILD['upperLegM'], BUILD['lowerLegM'] * (1 - LG['footLong01'])
    d = (ankle - hip).length
    if not abs(a - b) < d < a + b: raise RuntimeError(f'a leg does not reach: its hip and its ankle stand {d:.3f} m apart, its thigh and its shin are {a:.3f} and {b:.3f} m')
    u = (ankle - hip) / d
    x = (a * a - b * b + d * d) / (2 * d)
    out = Vector((side, 1, 0))
    out = (out - u * out.dot(u)).normalized()
    return hip + u * x + out * math.sqrt(max(0.0, a * a - x * x))

FEET = []

def coat_of(p, tag):
    """How long the look draws the coat at a point (coat of proportions.json): 0 none, 1 its full length. By the point's kind; on a leg it falls
    to nought at the foot's tip, over coat.tipBareM."""
    C = PR['coat']
    most = C['byKind'].get(tag, 0.0)
    if tag != 'leg' or most <= 0: return most
    near = min((Vector(p) - foot).length for foot in FEET)
    k = max(0.0, min(1.0, near / C['tipBareM']))
    return most * k * k * (3 - 2 * k)

def tone_of(tag, tip):
    """The tone at a point (tone of proportions.json): the number the look multiplies onto the surface's own colour, 1 the colour as it is. By the point's
    kind; a hair is dark at its root and paler at its tip, so that the coat has depth and its rim takes the light."""
    T = PR['tone']
    if tag == 'hair': return (T['hairTip'] if tip is True else tip) if tip else T['hairRoot']  # a tip may carry a tone of its own (jaws.hair.tipTone)
    return T['byKind'].get(tag, 1.0)

def file_coat(file):
    """The coat's numbers as the written file holds them, read back from it: how many, the least, the most, and how many stand over nought."""
    name = PR['coat']['attribute']
    with open(file, 'rb') as f:
        f.seek(struct.calcsize('<4sII'))
        size, _ = struct.unpack('<I4s', f.read(struct.calcsize('<I4s')))
        doc = json.loads(f.read(size).decode('utf8'))
        size, _ = struct.unpack('<I4s', f.read(struct.calcsize('<I4s')))
        blob = f.read(size)
    prims = [prim for mesh in doc['meshes'] for prim in mesh['primitives']]
    if len(prims) != 1 or name not in prims[0]['attributes']: raise RuntimeError(f'the file does not hold {name} on its one skin')
    acc = doc['accessors'][prims[0]['attributes'][name]]
    if acc['type'] != 'SCALAR' or acc['componentType'] != 5126: raise RuntimeError(f'{name} is not one float a point in the file')
    view = doc['bufferViews'][acc['bufferView']]
    at = view.get('byteOffset', 0) + acc.get('byteOffset', 0)
    step = view.get('byteStride', 4)
    v = [struct.unpack_from('<f', blob, at + i * step)[0] for i in range(acc['count'])]
    return {'attribute': name, 'count': acc['count'], 'least': round(min(v), 5), 'most': round(max(v), 5), 'over0': sum(1 for x in v if x > 0)}

def build():
    """The one skin, and the skeleton under it: each bone as (its name, its head and its tail in the animal's frame, the bone it hangs on or None)."""
    sh = Shell()
    body_skin(sh)
    if BD.get('hair'): body_hairs(sh)
    bones = [(BODY, Vector((0, 0, 0)), Vector((0, 0, -SK['bodyLong01'] * LONG)), None),
             (ABDOMEN, Vector((0, body_section(Z_WAIST)[1], Z_WAIST)), Vector((0, body_section(Z_TO)[1], Z_TO)), BODY)]
    row = 0
    thick = BUILD['legThickM'] * LG['radiusThick']
    for side in SIDES:
        for pair, deg in enumerate(ANGLES):
            r = math.radians(deg)
            hip = Vector((side * math.sin(r) * BUILD['hipRadiusM'], 0, -math.cos(r) * BUILD['hipRadiusM']))
            foot = Vector((side * math.sin(r) * BUILD['legSpanM'] / 2, GROUND, -math.cos(r) * BUILD['legSpanM'] / 2))
            FEET.append(foot)
            ankle = ankle_of(hip, foot)
            knee = knee_of(hip, ankle, side)
            name = leg_name(side, pair)
            sh.tag = 'leg'
            # A leg's own form (legs.form), where it stands: its outlines, its rings and its middle lines; the feelers keep the legs' three outlines of before.
            FORM = LG.get('form')
            limb(sh, [hip, knee, ankle, foot], [name + SK['upper'], name + SK['lower'], name + SK['foot']], thick, row, (FORM['upper01'], FORM['shin01'], FORM['foot01']) if FORM else (LG['upper01'], LG['shin01'], LG['foot01']), hairy=True, form=FORM); row += 1
            bones.append((name + SK['upper'], hip, knee, BODY))
            bones.append((name + SK['lower'], knee, ankle, name + SK['upper']))
            bones.append((name + SK['foot'], ankle, foot, name + SK['lower']))
    for side in SIDES:
        sh.tag = 'palp'
        # A feeler of three parts is jointed as a short leg is (its thigh, its shin and its foot's part, with the legs' own outlines); one of two parts as before.
        reach = [Vector((side * j[0] * WIDE, j[1] * TALL, j[2] * LONG)) for j in PL['joints01']]
        limb(sh, reach, [BODY] * (len(reach) - 1), thick * PL['thick01'], row, (LG['upper01'], LG['shin01'], LG['foot01']) if len(reach) == 4 else (LG['upper01'], LG['lower01']), hairy=bool(PL.get('hairy')), hair=PL.get('hair'), round_all=bool(PL.get('roundJoints'))); row += 1
    for side in SIDES:
        sh.tag = 'jaw'
        middle = Vector((side * JW['atWide01'] * WIDE, JW['atTall01'] * TALL, JW['atLong01'] * LONG))
        half = (JW['halfWide01'] * WIDE, JW['halfTall01'] * TALL, JW['halfLong01'] * LONG)
        ball(sh, middle, half, BD['rings'] // 2, BD['around'] // 2, row, {BODY: 1.0})
        if JW.get('hair'): jaw_hairs(sh, middle, half, row, {BODY: 1.0}, 131 + (side > 0))
        row += 1
        # The fang: a horn that hangs from the jaw's lower end and curls back to its tip, on a bone of its own.
        sh.tag = 'fang'
        root = middle - Vector((0, half[1] * (1 - JW['tip01']), 0))
        if JW.get('fangRootOutDeg', 0) > 0:
            # S08: each fang leaves its jaw at the jaw's lower outer side and curls in under it. The root stands fangRootOutDeg round the jaw's
            # lower side, outward from straight under its middle.
            out_by = math.radians(JW['fangRootOutDeg'])
            root = middle + Vector((side * half[0] * math.sin(out_by), -half[1] * math.cos(out_by), 0)) * (1 - JW['tip01'])
        fang_thick, fang_long, _ = BUILD['fangM']
        fang_long *= JW['fangLong01']
        n = JW['fangRings']
        hook = math.radians(JW.get('fangHookDeg', 0))
        if hook:
            # A hook (S08: the fangs are black crescents that curl in toward each other): the fang's middle line is an arc of fangHookDeg, as long as the
            # fang, that leaves the jaw downward and turns the way the old curl led (in toward the middle line and back); the rings stand square to the arc.
            down, lead = Vector((0, -1, 0)), Vector((-side * JW.get('fangCurlIn01', 0) * WIDE, 0, JW['fangCurlLong01'] * LONG)).normalized()
            bow, across_fang = fang_long / hook, down.cross(lead).normalized()
            places = [root + down * (bow * math.sin(hook * k / n)) + lead * (bow * (1 - math.cos(hook * k / n))) for k in range(n + 1)]
        else:
            across_fang = Vector((1, 0, 0))
            places = [root + Vector((-side * JW.get('fangCurlIn01', 0) * WIDE * (k / n) ** 2, -fang_long * k / n, JW['fangCurlLong01'] * LONG * (k / n) ** 2)) for k in range(n + 1)]
        rows = [(places[k], fang_thick * JW['fangThick01'] * (1 - k / n) + fang_thick * JW['tip01'] * (k / n), k / n, {fang_name(side): 1.0}) for k in range(n + 1)]
        tube(sh, rows, LG['around'], row, across_fang); row += 1
        bones.append((fang_name(side), root, rows[-1][0], BODY))
    sh.tag = 'eye'
    eye_balls(sh, row)
    return sh, bones

def to_blender(p): return (p[0], -p[2], p[1])

TO_BLENDER = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))  # the layout's frame (+y up, -z ahead) into Blender's (+z up, +y ahead)

def make_objects(sh, bones):
    """The one mesh and its skeleton in Blender: a group of points for each bone, with its weights, and the skeleton set on the mesh."""
    for ob in list(bpy.data.objects): bpy.data.objects.remove(ob, do_unlink=True)
    mat = bpy.data.materials.new(MATERIAL)
    mat.use_nodes = True
    clay = PR['render']['clay']
    bsdf = mat.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (clay[0], clay[1], clay[2], 1)
    bsdf.inputs['Roughness'].default_value = PR['render']['clayRough01']
    me = bpy.data.meshes.new(UNIT)
    me.from_pydata([to_blender(v) for v in sh.v], [], sh.f)
    uv = me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        poly.use_smooth = True
        for li in poly.loop_indices: uv.data[li].uv = sh.uv[me.loops[li].vertex_index]
    me.materials.append(mat)
    me.update()
    if len(me.vertices) != len(sh.v): raise RuntimeError('the mesh does not hold the points as they were built')
    # A hair's points may face as the skin under the hair faces (coat.hairSkinNormal01 of proportions.json: 0 each hair faces as its own sides, 1 wholly as the skin
    # at its root), so that the coat takes the light as one soft pelt and not hair by hair. The skin's own points keep the way their faces give them.
    share = PR['coat'].get('hairSkinNormal01', 0)
    if share > 0:
        ways = []
        for i, v in enumerate(me.vertices):
            own = Vector(v.normal)
            if sh.n[i] is not None:
                mixed = own * (1 - share) + Vector(to_blender(sh.n[i])).normalized() * share
                own = mixed.normalized() if mixed.length > 1e-9 else own
            ways.append((own.x, own.y, own.z))
        # Laid as free ways, one a point (the attribute custom_normal on the points), so that every corner at a point holds the very same way and the
        # file's writer splits no point.
        held = me.attributes.new('custom_normal', 'FLOAT_VECTOR', 'POINT')
        held.data.foreach_set('vector', [value for way in ways for value in way])
        me.update()
        if me.normals_domain != 'POINT': raise RuntimeError(f'the ways laid on the points are not held a point: {me.normals_domain}')
    # The coat, one number a point, in an attribute of its own (coat of proportions.json), as the look reads it: a mask, not a drawing.
    me.attributes.new(PR['coat']['attribute'], 'FLOAT', 'POINT')
    coat = me.attributes[PR['coat']['attribute']]
    for i, v in enumerate(sh.v): coat.data[i].value = coat_of(v, sh.t[i])
    # The tone, one number a point, in an attribute of its own (tone of proportions.json), as the look reads the alligator's: onto the surface's own colour.
    if PR.get('tone'):
        me.attributes.new(PR['tone']['attribute'], 'FLOAT', 'POINT')
        tone = me.attributes[PR['tone']['attribute']]
        for i in range(len(sh.v)): tone.data[i].value = sh.joint.get(i, tone_of(sh.t[i], sh.tips[i]))
    skin_ob = bpy.data.objects.new(UNIT, me)
    bpy.context.scene.collection.objects.link(skin_ob)
    arm = bpy.data.armatures.new(SK['name'])
    rig = bpy.data.objects.new(SK['name'], arm)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    made = {}
    for name, head, tail, parent in bones:
        b = arm.edit_bones.new(name)
        b.head, b.tail, b.roll = to_blender(head), to_blender(tail), 0
        if parent: b.parent = made[parent]; b.use_connect = False
        made[name] = b
    bpy.ops.object.mode_set(mode='OBJECT')
    groups = {name: skin_ob.vertex_groups.new(name=name) for name, _, _, _ in bones}
    for i, bind in enumerate(sh.w):
        if abs(sum(bind.values()) - 1) > SK['weightSlack']: raise RuntimeError(f'point {i} is not held whole: {bind}')
        for name, w in bind.items():
            if w > 0: groups[name].add([i], w, 'REPLACE')
    skin_ob.parent = rig
    mod = skin_ob.modifiers.new(SK['name'], 'ARMATURE'); mod.object = rig
    return skin_ob, rig

def export(objects, folder):
    os.makedirs(folder, exist_ok=True)
    file = os.path.join(folder, f'{UNIT}.glb')
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects: ob.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.export_scene.gltf(filepath=file, export_format='GLB', use_selection=True, export_yup=True, export_tangents=True, export_skins=True,
                              export_extras=False, export_attributes=True, export_animations=False, export_cameras=False, export_lights=False)
    return file

def file_bones(file):
    """What the written file holds, read back from it: its skins, and each joint of the first as the file has it at rest: its name, the joint it hangs on, and its place and its turn in that joint's frame (glTF: x, y, z and x, y, z, w)."""
    with open(file, 'rb') as f:
        f.seek(struct.calcsize('<4sII'))
        size, _ = struct.unpack('<I4s', f.read(struct.calcsize('<I4s')))
        doc = json.loads(f.read(size).decode('utf8'))
    skins = doc.get('skins', [])
    joints = skins[0]['joints'] if skins else []
    on = {child: i for i, node in enumerate(doc['nodes']) for child in node.get('children', [])}
    rows = {}
    for i in joints:
        node = doc['nodes'][i]
        rows[node['name']] = {'on': doc['nodes'][on[i]]['name'] if on.get(i) in joints else None, 'p': node.get('translation', [0, 0, 0]), 'q': node.get('rotation', [0, 0, 0, 1])}
    outer = [doc['nodes'][on[i]] for i in joints if i in on and on[i] not in joints]
    still = all(k not in node for node in outer for k in ('translation', 'rotation', 'scale', 'matrix'))
    return {'skins': len(skins), 'meshes': len(doc.get('meshes', [])), 'bones': rows, 'outerStill': still, 'materials': [m['name'] for m in doc.get('materials', [])]}

def bones_for_the_page(rows, pose):
    """A pose as the page takes it (engine_builder, Dec 3, 2026, 9:24 AM MT): for each bone its turn q and its place p in the frame of the bone it hangs on, as glTF holds a node."""
    def local(row): return Matrix.Translation(Vector(row['p'])) @ Quaternion((row['q'][3], row['q'][0], row['q'][1], row['q'][2])).to_matrix().to_4x4()
    rest = {}
    def rest_of(name):
        if name not in rest: rest[name] = (rest_of(rows[name]['on']) if rows[name]['on'] else Matrix.Identity(4)) @ local(rows[name])
        return rest[name]
    out = {}
    for name, row in rows.items():
        mine = pose[name] @ rest_of(name)
        m = ((pose[row['on']] @ rest_of(row['on'])).inverted() @ mine) if row['on'] else mine
        q = m.to_quaternion()
        out[name] = {'q': [round(c, 6) for c in (q.x, q.y, q.z, q.w)], 'p': [round(c, 5) for c in m.to_translation()]}
    return out

def about(at, axis, deg):
    """A turn about a line through a place."""
    return Matrix.Translation(at) @ Matrix.Rotation(math.radians(deg), 4, axis) @ Matrix.Translation(-at)

def bend_pose():
    """The pose the skin is proved by: for each bone, the turn and the move that carry a point of the animal at rest to where the bone takes it."""
    at = {name: (head, tail, parent) for name, head, tail, parent in BONES}
    pose = {BODY: Matrix.Identity(4), ABDOMEN: about(at[ABDOMEN][0], Vector((1, 0, 0)), BEND['abdomenDeg'])}
    for side in SIDES:
        pose[fang_name(side)] = about(at[fang_name(side)][0], Vector((0, 0, 1)), side * BEND['fangDeg'])
        for pair in range(PAIRS):
            upper, lower, foot = (leg_name(side, pair) + SK[part] for part in ('upper', 'lower', 'foot'))
            hip, knee, _ = at[upper]
            ankle = at[lower][1]
            hinge = (knee - hip).cross(ankle - knee).normalized()  # the line the knee folds about
            pose[upper] = about(hip, hinge, BEND['hipDeg'])
            pose[lower] = pose[upper] @ about(knee, hinge, BEND['kneeDeg'])
            pose[foot] = pose[lower] @ about(ankle, hinge, BEND['ankleDeg'])
    return pose

def held(v, bind, pose):
    """Where the skin's point stands under a pose: each bone that holds it carries it, and the point lies between, by their weights."""
    p = Vector()
    for name, w in bind.items(): p += (pose[name] @ v) * w
    return p

def set_pose(rig, pose):
    """Sets the bones of the skeleton in Blender as a pose has them (None: at rest), each by its name, the bone it hangs on before it."""
    for name, _, _, _ in BONES:
        pb = rig.pose.bones[name]
        rest = rig.data.bones[name].matrix_local
        pb.matrix = (TO_BLENDER @ pose[name] @ TO_BLENDER.inverted() @ rest) if pose else rest
        bpy.context.view_layer.update()

def skin_follows(skin_ob, rig, pose):
    """The proof that the file's skin does what the code says: the skeleton is set in a pose in Blender, and each point of the skin as Blender bends it is held against where the code's own sum puts it. Gives the farthest apart, in metres."""
    set_pose(rig, pose)
    shown = skin_ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    worst = max((shown.matrix_world @ shown.data.vertices[i].co - Vector(to_blender(held(v, SKIN.w[i], pose)))).length for i, v in enumerate(SKIN.v))
    set_pose(rig, None)
    return worst

def flat_plane(name, y, colour, half, rough):
    me = bpy.data.meshes.new(name)
    me.from_pydata([to_blender(p) for p in ((-half, y, -half), (half, y, -half), (half, y, half), (-half, y, half))], [], [[0, 1, 2, 3]])
    mat = bpy.data.materials.new(name); mat.use_nodes = True
    bsdf = mat.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*colour, 1); bsdf.inputs['Roughness'].default_value = rough
    me.materials.append(mat)
    bpy.context.scene.collection.objects.link(bpy.data.objects.new(name, me))

def render(png):
    R = PR['render']
    view = R['views'][flag('view', R['view'])]
    sc = bpy.context.scene
    cam = bpy.data.cameras.new('view')
    ob = bpy.data.objects.new('view', cam); sc.collection.objects.link(ob); sc.camera = ob
    cam.lens = view['lensMm']
    flat_plane('floor', GROUND, R['floor'], LONG * R['floorSpans'], 1)
    if flag('pose'): set_pose(RIG, bend_pose())
    eye, look = Vector(to_blender(view['eyeAt'])), Vector(to_blender(view['lookAt']))
    ob.location = eye
    ob.rotation_euler = (look - eye).to_track_quat('-Z', 'Y').to_euler()
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = R['sunStrength']; sun.angle = math.radians(R['sunWideDeg'])
    so = bpy.data.objects.new('sun', sun); so.rotation_euler = [math.radians(d) for d in R['sunDeg']]; sc.collection.objects.link(so)
    world = bpy.data.worlds.new('sky'); world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (*R['skyColour'], 1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = R['sky']
    sc.world = world
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(flag('samples', R['samples'])); sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = R['width'], R['height'], 100
    sc.render.image_settings.file_format = 'PNG'
    sc.render.filepath = os.path.abspath(png)
    bpy.ops.render.render(write_still=True)

SKIN, BONES = build()
SKIN_OB, RIG = make_objects(SKIN, BONES)
out = flag('out')
if out:
    file = export([SKIN_OB, RIG], os.path.abspath(out))
    POSE = bend_pose()
    apart = skin_follows(SKIN_OB, RIG, POSE)
    HELD = file_bones(file)
    COAT = file_coat(file)
    # The file holds a point once for each place of the sheet it has, so it holds no fewer than the skin was built with.
    if COAT['count'] < len(SKIN.v): raise RuntimeError('the coat is not held on every point of the file')
    if HELD['skins'] != 1 or HELD['meshes'] != 1 or not HELD['outerStill'] or sorted(HELD['bones']) != sorted(name for name, _, _, _ in BONES):
        raise RuntimeError(f"the file is not one skin over the skeleton built: {HELD['skins']} skins, {HELD['meshes']} meshes, bones {sorted(HELD['bones'])}, what the skeleton hangs on stands still: {HELD['outerStill']}")
    # The rest places the file holds are those the script built: each bone's head, through the bones it hangs on.
    def stands(name): return (stands(HELD['bones'][name]['on']) if HELD['bones'][name]['on'] else Matrix.Identity(4)) @ Matrix.Translation(Vector(HELD['bones'][name]['p'])) @ Quaternion((HELD['bones'][name]['q'][3], *HELD['bones'][name]['q'][:3])).to_matrix().to_4x4()
    off = max((stands(name).to_translation() - head).length for name, head, _, _ in BONES)
    rnd = lambda v: [round(c, 5) for c in v]
    low_high = [(min(v[i] for v in SKIN.v), max(v[i] for v in SKIN.v)) for i in range(3)]
    body = [i for i, t in enumerate(SKIN.t) if t in ('skin', 'jaw', 'eye')]
    body_low_high = [(min(SKIN.v[i][k] for i in body), max(SKIN.v[i][k] for i in body)) for k in range(3)]
    half = (WIDE / 2, TALL / 2, LONG / 2)
    past = [(max(0.0, -half[k] - body_low_high[k][0]), max(0.0, body_low_high[k][1] - half[k])) for k in range(3)]
    # What the rig needs of the file and cannot read on the page: each bone, the bone it hangs on, where its two ends stand in the animal's frame at rest, and its rest place and turn in the file; and the pose the skin was proved by.
    json.dump({'skin': UNIT, 'skeleton': SK['name'], 'material': HELD['materials'], 'standsOverFloorM': round(STAND - HANG, 5), 'hangsUnderTheLayoutsStandM': round(HANG, 5), 'coat': {**COAT, 'note': PR['coat']['recordNote']}, 'foot': {'long01': LG['footLong01'], 'steepDeg': LG['footSteepDeg']},
               'bones': [{'name': name, 'on': parent, 'head': rnd(head), 'tail': rnd(tail), 'rest': {'p': HELD['bones'][name]['p'], 'q': HELD['bones'][name]['q']}} for name, head, tail, parent in BONES],
               'bodyPassesSolidM': {'side': rnd(past[0]), 'downUp': rnd(past[1]), 'aheadBehind': rnd(past[2])},
               'bend': {'degrees': {k: v for k, v in BEND.items() if k != 'note'}, 'bones': bones_for_the_page(HELD['bones'], POSE), 'skinFollowsWithinM': round(apart, 6)}},
              open(os.path.join(os.path.abspath(out), f'{UNIT}.skeleton.json'), 'w', encoding='utf8'), indent=2)
    two = sum(1 for bind in SKIN.w if len([w for w in bind.values() if w > 0]) > 1)
    kinds = {t: SKIN.t.count(t) for t in sorted(set(SKIN.t))}
    print(f'{UNIT}: {file}, {os.path.getsize(file)} bytes: one skin of {len(SKIN.v)} points and {SKIN.tris()} triangles over a skeleton of {len(BONES)} bones ({", ".join(name for name, _, _, _ in BONES)}); {two} points are held by two bones, the rest by one; points by kind: {kinds}')
    print(f'{UNIT}: the solid of world/layout.json is {WIDE} x {TALL} x {LONG} m; the body, its jaws and its eyes span x {body_low_high[0][0]:+.3f} to {body_low_high[0][1]:+.3f}, y {body_low_high[1][0]:+.3f} to {body_low_high[1][1]:+.3f}, z {body_low_high[2][0]:+.3f} to {body_low_high[2][1]:+.3f} m and pass the solid by {past[0][1]:.3f} m to a side, {past[1][0]:.3f} m down, {past[1][1]:.3f} m up, {past[2][0]:.3f} m ahead and {past[2][1]:.3f} m behind; with its legs, feelers and fangs the animal spans {low_high[0][1] - low_high[0][0]:.3f} x {low_high[1][1] - low_high[1][0]:.3f} x {low_high[2][1] - low_high[2][0]:.3f} m; its lowest point stands {low_high[1][0] - GROUND:+.3f} m from the floor, which lies {STAND - HANG:.3f} m under its middle ({HANG:.3f} m nearer than under the stand-in of the rig); behind its place in the webs the hall has {SOLID["centre"][2] - AREA["bounds"]["min"][2]:.2f} m, the abdomen ends {body_low_high[2][1]:.3f} m behind its middle')
    print(f"{UNIT}: hairs in the skin: {SKIN.t.count('hair') // 4} (each a spike of four points and three triangles)")
    print(f"{UNIT}: the coat, read back from the file: {COAT['attribute']}, one float a point on the file's {COAT['count']} points, {COAT['least']} to {COAT['most']}, over nought on {COAT['over0']}")
    print(f"{UNIT}: read back from the file: {HELD['skins']} skin on {HELD['meshes']} mesh, material {', '.join(HELD['materials'])}, {len(HELD['bones'])} joints, each named as built and hung on the bone built for it: {all(HELD['bones'][name]['on'] == parent for name, _, _, parent in BONES)}; each bone's rest place in the file lies within {off * 1000:.3f} mm of the head the script built")
    print(f"{UNIT}: bent (abdomen {BEND['abdomenDeg']}, fangs {BEND['fangDeg']}, hips {BEND['hipDeg']}, knees {BEND['kneeDeg']}, ankles {BEND['ankleDeg']} degrees): the skin as Blender bends it lies within {apart * 1000:.3f} mm of where the code's sum puts each of its {len(SKIN.v)} points")
if flag('render'): render(flag('render')); print(f'{UNIT}: render {flag("render")}')
