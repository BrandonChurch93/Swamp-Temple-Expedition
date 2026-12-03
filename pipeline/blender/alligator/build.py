# Builds the body of the alligator as parts on pivots and writes it as binary glTF (kit/03-METHOD.md, The
# creatures: "built by Blender script as a body in parts on pivots"; kit/06-ASSETS.md, Built assets: the script is
# the recipe). The rig that moves the parts is code, under src/creatures/alligator/ on the branch agent/creatures.
#   python3 pipeline/blender/alligator/measure.py        (writes sheet.json from the sheet; no bpy)
#   blender -b --python pipeline/blender/alligator/build.py -- --out <folder> [--render <png>] [--view <a name of render.views>]
# Lives only on the bake branch: it imports bpy. What it writes goes onto agent/creatures with this branch and commit named.
# Sizes: world/layout.json (the solid of the alligator). Pieces and their widths: creatures.alligator.build.widths01
# of the config. The outline of the back: sheet.json, measured on the sheet. Everything else: proportions.json.
# The frame of world/layout.json is +y up and the nose toward -z; Blender's is +z up: a point (x, y, z) stands at (x, -z, y).
import bpy, json, math, os, sys
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
UNIT = os.path.basename(HERE)
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def flag(name, default=None):
    return ARGS[ARGS.index('--' + name) + 1] if '--' + name in ARGS else default

CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
LAY = json.load(open(os.path.join(ROOT, CFG['world']['layout']['path']), encoding='utf8'))
PR = json.load(open(os.path.join(HERE, 'proportions.json'), encoding='utf8'))
SHEET = json.load(open(os.path.join(HERE, 'sheet.json'), encoding='utf8'))
CREATURE = [c for c in CFG['creatures'].values() if isinstance(c, dict) and c.get('unit') == UNIT][0]
WIDTHS = CREATURE['build']['widths01']
SOLID = [s for a in LAY['areas'] for s in a.get('solids', []) if s.get('moves') and 'line' in s and UNIT in s['name'].lower()][0]
WIDE, TALL, LONG = SOLID['size']
MATERIAL = PR['material']['name']  # kit/02-SUBJECT.md, Materials: named in proportions.json, with where it comes from
B, HD, SC, LG, UVS, JW = PR['body'], PR['head'], PR['scutes'], PR['legs'], PR['uv'], PR['jaw']
N = len(WIDTHS)
TWO_PI = 2 * math.pi
SIDES = (-1, 1)  # the left and the right of the animal
LEGS = len(SIDES) * 2  # a front pair and a hind pair
ROWS = LEGS + 1  # the rows of the UV strip beside the body's skin: one for each leg and one for the lower jaw
HINGE = SHEET['headTo01'] * JW['hingeOfHead01']  # where the lower jaw hangs, as a share of the length
TAIL_FROM = SHEET['trunkTo01']  # where the tail begins: measured on the sheet

def clamp(v, a=0.0, b=1.0): return max(a, min(b, v))
def lerp(a, b, k): return a + (b - a) * k
def spow(v, e): return math.copysign(abs(v) ** e, v)

def sampled(values, at01):
    """A list of even samples read at a share of its length, straight between two samples."""
    f = clamp(at01) * (len(values) - 1)
    i = min(int(f), len(values) - 2)
    return lerp(values[i], values[i + 1], f - i)

def z_of(s): return -LONG / 2 + s * LONG

def nose_round(s):
    """The body closes round at the nose: from a small ring at the tip to the whole section."""
    k = clamp(s / B['noseRound01'])
    return lerp(B['noseSmall01'], 1.0, math.sqrt(1 - (1 - k) ** 2))

def half_width(s):
    """Half the body's width at a share of its length: the config's widths at the middles of the pieces, the tail running out to its tip."""
    f = s * N - 0.5
    if f <= 0: share = WIDTHS[0]
    elif f >= N - 1: share = lerp(WIDTHS[-1], B['tailTipWidth01'], clamp((f - (N - 1)) / 0.5))
    else: share = lerp(WIDTHS[int(f)], WIDTHS[int(f) + 1], f - int(f))
    return share * WIDE / 2

SKIN_TALL = TALL * (1 - B['scuteRoom01'])
def top_share(s):
    """The top edge as a share of the highest: the sheet's as far as the tail, then the builder's own fall to the tip."""
    if s <= TAIL_FROM: return sampled(SHEET['top01'], s)
    k = clamp((s - TAIL_FROM) / (1 - TAIL_FROM)) ** B['tailEase']
    return lerp(sampled(SHEET['top01'], TAIL_FROM), B['tailTipTop01'], k)

def under_y(s):
    """The underside: flat under the body, rising under the tail to its tip."""
    k = clamp((s - TAIL_FROM) / (1 - TAIL_FROM))
    return -TALL / 2 + B['tailTipUnder01'] * TALL * k ** B['tailEase']

def section(s):
    """The section of the skin at a share of the length: half width, the underside, the widest line and the top."""
    lo = under_y(s)
    hi = max(lo + B['thinnest01'] * TALL, -TALL / 2 + SKIN_TALL * top_share(s))
    return half_width(s), lo, lo + B['bellyShare01'] * (hi - lo), hi

def mouth(s):
    """The line of the mouth at a share of the length: its height, and the underside and the top of the head there."""
    w, lo, mid, hi = section(s)
    r = nose_round(s)
    lo_r, hi_r = mid - (mid - lo) * r, mid + (hi - mid) * r
    return lo_r + JW['mouth01'] * (hi_r - lo_r), lo_r, hi_r

def skin(s, theta, shrink=1.0, part='upper'):
    """A point of the skin: at a share of the length, and round the spine from the belly's middle (0) over the right side to the top (pi) and on."""
    w, lo, mid, hi = section(s)
    r = nose_round(s) * shrink
    sn, cs = math.sin(theta), -math.cos(theta)
    x = w * spow(sn, 2 / (B['topRound'] if cs > 0 else B['bellyRound']))
    y = mid + (hi - mid) * abs(cs) ** (2 / B['topRound']) if cs > 0 else mid - (mid - lo) * abs(cs) ** (2 / B['bellyRound'])
    p = Vector((x * r, mid + (y - mid) * r, z_of(s)))
    # Before the hinge the head is cut along the line of the mouth: the skull above it, the lower jaw, a piece of its own, below.
    if s < HINGE:
        if part == 'upper': p.y = max(p.y, mouth(s)[0])
        if part == 'jaw': p.x *= JW['narrow01']; p.y = min(p.y, mouth(s)[0] - JW['gap01'] * TALL)
    return p

def top_at(s, across01):
    """A point on the top of the skin, by how far across it lies: -1 the left side's widest line, 0 the middle of the back, 1 the right's."""
    return skin(s, math.pi - across01 * math.pi / 2)

class Shell:
    """The triangles of one piece, gathered in the layout's frame, each face turned away from a point inside."""
    def __init__(self): self.v, self.uv, self.f = [], [], []
    def point(self, p, uv):
        self.v.append(Vector(p)); self.uv.append(uv); return len(self.v) - 1
    def face(self, idx, inside):
        a, b, c = (self.v[i] for i in idx[:3])
        n = (b - a).cross(c - a)
        middle = sum((self.v[i] for i in idx), Vector()) / len(idx)
        self.f.append(list(idx) if n.dot(middle - Vector(inside)) >= 0 else list(idx)[::-1])
    def tris(self): return sum(len(f) - 2 for f in self.f)

def body_uv(s, theta): return ((theta % TWO_PI) / TWO_PI * UVS['bodyU01'], s)

def body_piece(sh, k):
    """The skin of piece k: its rings, a little of each neighbour's length tucked in under them, and a closed end at both."""
    per = B['rings'] // N
    A = B['around']
    stations = [(i / B['rings'], 1.0) for i in range(k * per, (k + 1) * per + 1)]
    if k > 0: stations.insert(0, (stations[0][0] - B['jointOverlap01'], B['jointShrink01']))
    if k < N - 1: stations.append((stations[-1][0] + B['jointOverlap01'], B['jointShrink01']))
    rings = []
    for s, shrink in stations:
        s = clamp(s)
        # The seam of the skin lies on the belly's middle: its points stand twice, once at each end of u.
        rings.append([sh.point(skin(s, TWO_PI * j / A, shrink), (j / A * UVS['bodyU01'], s)) for j in range(A + 1)])
    for a, (ra, rb) in enumerate(zip(rings, rings[1:])):
        s = clamp((stations[a][0] + stations[a + 1][0]) / 2)
        inside = Vector((0, section(s)[2], z_of(s)))
        for j in range(A): sh.face([ra[j], ra[j + 1], rb[j + 1], rb[j]], inside)
    for ring, (s, _), away in ((rings[0], stations[0], 1), (rings[-1], stations[-1], -1)):
        s = clamp(s)
        centre = Vector((0, section(s)[2], z_of(s)))
        c = sh.point(centre, (UVS['bodyU01'] / 2, s))
        for j in range(A): sh.face([ring[j], ring[j + 1], c], centre + Vector((0, 0, away * LONG / B['rings'])))

def bump(sh, s, across01, long_m, wide_m, tall_m):
    """A round bump that stands on the top of the skin: an eye or a nostril."""
    base = top_at(s, across01)
    sink = Vector((0, -tall_m * HD['bumpSink01'], 0))
    R, A = HD['bumpRings'], HD['bumpAround']
    inside = base + sink
    rings = []
    for i in range(R):
        up = i / R * math.pi / 2
        ring = []
        for j in range(A):
            a = TWO_PI * j / A
            p = base + sink + Vector((math.cos(a) * wide_m / 2 * math.cos(up), tall_m * HD['bumpRise01'] * math.sin(up), math.sin(a) * long_m / 2 * math.cos(up)))
            ring.append(sh.point(p, body_uv(clamp(s + (p.z - base.z) / LONG), math.pi - across01 * math.pi / 2 - (p.x - base.x) / max(half_width(s), 1e-6) * math.pi / 2)))
        rings.append(ring)
    tip = sh.point(base + sink + Vector((0, tall_m * HD['bumpRise01'], 0)), body_uv(s, math.pi - across01 * math.pi / 2))
    for ra, rb in zip(rings, rings[1:]):
        for j in range(A): sh.face([ra[j], ra[(j + 1) % A], rb[(j + 1) % A], rb[j]], inside)
    for j in range(A): sh.face([rings[-1][j], rings[-1][(j + 1) % A], tip], inside)

def scute(sh, s, across01, long01, wide01, tall_m):
    """One keeled scute: its base on the skin, its ridge along the body."""
    s0, s1 = clamp(s - long01 / 2), clamp(s + long01 / 2)
    corners = [top_at(s0, across01 - wide01 / 2), top_at(s0, across01 + wide01 / 2), top_at(s1, across01 + wide01 / 2), top_at(s1, across01 - wide01 / 2)]
    middle = sum(corners, Vector()) / 4
    sink = Vector((0, -tall_m * SC['sink01'], 0))
    theta = lambda a: math.pi - a * math.pi / 2
    uvs = [body_uv(s0, theta(across01 - wide01 / 2)), body_uv(s0, theta(across01 + wide01 / 2)), body_uv(s1, theta(across01 + wide01 / 2)), body_uv(s1, theta(across01 - wide01 / 2))]
    base = [sh.point(c + sink, uv) for c, uv in zip(corners, uvs)]
    # The ridge leans back: low at the front, highest near the rear end, as a scute stands.
    front = sh.point(lerp(top_at(s0, across01), top_at(s1, across01), SC['ridgeFrontAt01']) + Vector((0, tall_m * SC['ridgeFrontTall01'], 0)), body_uv(lerp(s0, s1, SC['ridgeFrontAt01']), theta(across01)))
    back = sh.point(lerp(top_at(s0, across01), top_at(s1, across01), SC['ridgeBackAt01']) + Vector((0, tall_m, 0)), body_uv(lerp(s0, s1, SC['ridgeBackAt01']), theta(across01)))
    inside = middle + sink
    sh.face([base[0], base[1], front], inside); sh.face([base[2], base[3], back], inside)
    sh.face([base[1], base[2], back, front], inside); sh.face([base[3], base[0], front, back], inside)

def tube(sh, joints, radii, flats, row, v_from, v_to, wide_last=None):
    """A tube through its joints, closed at both ends: a part of a leg. Its UVs lie in a row of the strip beside the body's skin."""
    A = LG['around']
    u0 = UVS['bodyU01'] + UVS['legsU01'] * UVS['legsEdge01']
    use = 1 - 2 * UVS['legsEdge01']
    rings = []
    for i, p in enumerate(joints):
        along = (joints[min(i + 1, len(joints) - 1)] - joints[max(i - 1, 0)]).normalized()
        sidev = along.cross(Vector((0, 1, 0))).normalized()
        upv = sidev.cross(along).normalized()
        wide = wide_last if (wide_last is not None and i == len(joints) - 1) else radii[i]
        v = (row + UVS['legsEdge01'] + use * lerp(v_from, v_to, i / (len(joints) - 1))) / ROWS
        rings.append([sh.point(p + sidev * math.cos(TWO_PI * j / A) * wide + upv * math.sin(TWO_PI * j / A) * radii[i] * flats[i], (u0 + UVS['legsU01'] * use * j / A, v)) for j in range(A + 1)])
    for i, (ra, rb) in enumerate(zip(rings, rings[1:])):
        inside = (joints[i] + joints[i + 1]) / 2
        for j in range(A): sh.face([ra[j], ra[j + 1], rb[j + 1], rb[j]], inside)
    for ring, p, inward, v in ((rings[0], joints[0], joints[1], v_from), (rings[-1], joints[-1], joints[-2], v_to)):
        c = sh.point(p, (u0 + UVS['legsU01'] * use / 2, (row + UVS['legsEdge01'] + use * v) / ROWS))
        for j in range(A): sh.face([ring[j], ring[j + 1], c], lerp(p, inward, LG['capInside01']))

def leg(nodes, name, at01, side, long01, row, toes):
    """One leg in three parts on pivots: the upper leg on the shoulder or the hip, the lower leg on the elbow or the knee, the foot with its toes on the wrist or the ankle. It lies back along the body, as the animal swims."""
    w, lo, mid, hi = section(at01)
    long_m = long01 * LONG
    thick = LG['thick01'] * (hi - lo) / 2
    root = Vector((side * w * LG['rootOut01'], lerp(lo, mid, LG['rootUp01']), z_of(at01)))
    elbow = root + Vector((side * LG['out01'] * long_m, -LG['down01'] * long_m, LG['elbowBack01'] * long_m))
    wrist = elbow + Vector((side * LG['wristOut01'] * long_m, LG['wristUp01'] * long_m, LG['wristBack01'] * long_m))
    pad = wrist + Vector((side * LG['footOut01'] * LG['footLong01'] * LONG, 0, LG['footLong01'] * LONG))
    joints = [root, elbow, wrist, pad]
    r = [thick * share for share in LG['radii01']]
    # No part of a leg hangs under the belly's line: the animal lies in the height of its solid.
    for p, radius in zip(joints, r): p.y = max(p.y, -TALL / 2 + radius)
    rides = f'piece-{piece_of(at01)}'
    cuts = LG['uvCuts01']
    over = lambda a, b: a + (b - a) * (1 + LG['jointOver01'])  # a part runs a little past its joint, into the next
    upper = Shell(); tube(upper, [root, over(root, elbow)], r[0:2], [1, 1], row, 0, cuts[0])
    lower = Shell(); tube(lower, [elbow, over(elbow, wrist)], r[1:3], [1, 1], row, cuts[0], cuts[1])
    foot = Shell(); tube(foot, [wrist, pad], [r[2], r[3]], [1, LG['footFlat01']], row, cuts[1], cuts[2], wide_last=LG['footWide01'] * LONG / 2)
    # The toes fan from the end of the foot, each a short tube that runs out to a claw.
    heading = (pad - wrist).normalized()
    across = heading.cross(Vector((0, 1, 0))).normalized()
    for i in range(toes):
        k = (i + 1 / 2) / toes * 2 - 1
        base = pad + across * k * LG['footWide01'] * LONG / 2 * LG['toesAcross01'] - heading * LG['toeLong01'] * LONG * LG['toeInFoot01']
        tip = pad + (heading + across * k * LG['toeSpread01']).normalized() * LG['toeLong01'] * LONG + across * k * LG['footWide01'] * LONG / 2 * LG['toesAcross01']
        tip.y = max(tip.y - LG['toeDown01'] * LG['toeLong01'] * LONG, -TALL / 2)
        tube(foot, [base, tip], [r[3] * LG['toeThick01'], r[3] * LG['clawThick01']], [1, 1], row, cuts[2], 1)
    # Where a part runs past its joint it would dip under the belly's line by a millimetre or two: every point of a leg is held to the underside of the solid.
    for part in (upper, lower, foot):
        for v in part.v: v.y = max(v.y, -TALL / 2)
    nodes.append((f'{name}-upper', root, upper, rides))
    nodes.append((f'{name}-lower', elbow, lower, rides))
    nodes.append((f'{name}-foot', wrist, foot, rides))

def tooth(sh, base, tall_m, wide_m, uv):
    """One tooth: a small cone that stands on the line of the mouth; down from the skull, up from the lower jaw."""
    ring = [sh.point(base + Vector((dx * wide_m / 2, 0, dz * wide_m / 2)), uv) for dx, dz in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    tip = sh.point(base + Vector((0, tall_m, 0)), uv)
    inside = base + Vector((0, tall_m * JW['toothInside01'], 0))
    for j in range(len(ring)): sh.face([ring[j], ring[(j + 1) % len(ring)], tip], inside)

def jaw_piece():
    """The lower jaw: the part of the head under the line of the mouth, a piece of its own that hangs on its hinge, with its teeth."""
    sh = Shell()
    A = B['around']
    u0 = UVS['bodyU01'] + UVS['legsU01'] * UVS['legsEdge01']
    use = 1 - 2 * UVS['legsEdge01']
    uv = lambda s, j: (u0 + UVS['legsU01'] * use * j / A, (LEGS + UVS['legsEdge01'] + use * s / HINGE) / ROWS)
    stations = [lerp(JW['from01'], 1, i / JW['rings']) * HINGE for i in range(JW['rings'] + 1)]
    rings = [[sh.point(skin(s, TWO_PI * j / A, 1.0, 'jaw'), uv(s, j)) for j in range(A + 1)] for s in stations]
    middle = lambda s: Vector((0, (mouth(s)[1] + mouth(s)[0] - JW['gap01'] * TALL) / 2, z_of(s)))
    for a, (ra, rb) in enumerate(zip(rings, rings[1:])):
        inside = middle((stations[a] + stations[a + 1]) / 2)
        for j in range(A): sh.face([ra[j], ra[j + 1], rb[j + 1], rb[j]], inside)
    for ring, s, away in ((rings[0], stations[0], 1), (rings[-1], stations[-1], -1)):
        c = sh.point(middle(s), uv(s, A / 2))
        for j in range(A): sh.face([ring[j], ring[j + 1], c], middle(s) + Vector((0, 0, away * LONG / B['rings'])))
    return sh

def teeth(upper, lower):
    """The teeth along the line of the mouth: those of the skull point down and show beside the lower jaw; those of the lower jaw point up inside the skull's edge and show when the jaw opens."""
    n = JW['teeth']
    for i in range(n):
        for side in SIDES:
            s = lerp(JW['teethFrom01'], JW['teethTo01'], (i + 1 / 2) / n) * HINGE
            x = half_width(s) * nose_round(s)
            tall = JW['toothTall01'] * TALL * lerp(1, JW['toothBackTall01'], i / n)
            tooth(upper, Vector((side * x * JW['teethOut01'], mouth(s)[0], z_of(s))), -tall, JW['toothWide01'] * TALL, body_uv(s, math.pi + side * math.pi / 2))
            s2 = lerp(JW['teethFrom01'], JW['teethTo01'], (i + 1) / n) * HINGE
            x2 = half_width(s2) * nose_round(s2) * JW['narrow01']
            tooth(lower, Vector((side * x2 * JW['teethOut01'], mouth(s2)[0] - JW['gap01'] * TALL, z_of(s2))), tall * JW['lowerToothTall01'], JW['toothWide01'] * TALL,
                  (UVS['bodyU01'] + UVS['legsU01'] / 2, (LEGS + 1 / 2) / ROWS))

def piece_of(s): return min(N - 1, int(clamp(s) * N))

def build():
    """Every node of the file: (its name, its pivot in the animal's frame, its shell, the piece of the body it rides on or None)."""
    shells = [Shell() for _ in range(N)]
    for k in range(N): body_piece(shells[k], k)
    eye = SHEET['eyeAt01']
    for side in SIDES:
        w_eye = half_width(eye)
        bump(shells[piece_of(eye)], eye, side * HD['eyeOut01'], HD['eyeLong01'] * LONG, HD['eyeWide01'] * w_eye * 2, HD['eyeTall01'] * TALL)
        w_nose = half_width(HD['nostrilAt01']) * nose_round(HD['nostrilAt01'])
        bump(shells[piece_of(HD['nostrilAt01'])], HD['nostrilAt01'], side * HD['nostrilOut01'], HD['nostrilLong01'] * LONG, HD['nostrilWide01'] * w_nose * 2, HD['nostrilTall01'] * TALL)
    step = (SC['to01'] - SC['from01']) / SC['alongCount']
    for i in range(SC['alongCount']):
        s = SC['from01'] + (i + 0.5) * step
        if s < SC['crestFrom01']:
            rows = [(-1 + (2 * r + 1) / SC['rowsAcross']) * SC['rowsReach01'] for r in range(SC['rowsAcross'])]
            wide, tall = 2 * SC['rowsReach01'] / SC['rowsAcross'] * SC['wide01'], SC['tall01'] * TALL
        elif s < SC['oneCrestFrom01']:
            k = (s - SC['crestFrom01']) / (SC['oneCrestFrom01'] - SC['crestFrom01'])
            off = lerp(SC['rowsReach01'] / 2, SC['crestOff01'], k)
            rows, wide, tall = [-off, off], SC['crestWide01'], lerp(SC['tall01'], SC['crestTall01'], k) * TALL
        else:
            k = (s - SC['oneCrestFrom01']) / (SC['to01'] - SC['oneCrestFrom01'])
            rows, wide, tall = [0.0], SC['oneCrestWide01'], lerp(SC['crestTall01'], SC['tipCrestTall01'], k) * TALL
        for across in rows: scute(shells[piece_of(s)], s, across, step * SC['long01'], wide, tall)
    jaw = jaw_piece()
    teeth(shells[piece_of(HINGE / 2)], jaw)
    nodes = [(f'piece-{k}', Vector((0, 0, z_of((k + 0.5) / N))), sh, None) for k, sh in enumerate(shells)]
    nodes.append(('jaw', Vector((0, mouth(HINGE)[0], z_of(HINGE))), jaw, f'piece-{piece_of(HINGE / 2)}'))
    trunk = TAIL_FROM - SHEET['headTo01']
    row = 0
    for pair, at_trunk, long01, toes in (('front', LG['frontAtTrunk01'], LG['frontLong01'], LG['frontToes']), ('hind', LG['hindAtTrunk01'], LG['hindLong01'], LG['hindToes'])):
        for side, side_name in zip(SIDES, LG['sideNames']):
            leg(nodes, f'leg-{pair}-{side_name}', SHEET['headTo01'] + at_trunk * trunk, side, long01, row, toes); row += 1
    return nodes

def to_blender(p): return (p[0], -p[2], p[1])

def make_objects(nodes):
    for ob in list(bpy.data.objects): bpy.data.objects.remove(ob, do_unlink=True)
    mat = bpy.data.materials.new(MATERIAL)
    mat.use_nodes = True
    clay = PR['render']['clay']
    bsdf = mat.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (clay[0], clay[1], clay[2], 1)
    bsdf.inputs['Roughness'].default_value = PR['render']['clayRough01']
    objects = []
    for name, pivot, sh, _ in nodes:
        me = bpy.data.meshes.new(name)
        me.from_pydata([to_blender(v - pivot) for v in sh.v], [], sh.f)
        uv = me.uv_layers.new(name='UVMap')
        for poly in me.polygons:
            poly.use_smooth = True
            for li in poly.loop_indices: uv.data[li].uv = sh.uv[me.loops[li].vertex_index]
        me.materials.append(mat)
        me.validate(); me.update()
        ob = bpy.data.objects.new(name, me)
        ob.location = to_blender(pivot)
        bpy.context.scene.collection.objects.link(ob)
        objects.append(ob)
    return objects

def export(objects, folder):
    os.makedirs(folder, exist_ok=True)
    file = os.path.join(folder, f'{UNIT}.glb')
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects: ob.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.export_scene.gltf(filepath=file, export_format='GLB', use_selection=True, export_yup=True, export_apply=True, export_tangents=True,
                              export_extras=False, export_animations=False, export_cameras=False, export_lights=False)
    return file

def flat_plane(name, y, colour, half, rough):
    me = bpy.data.meshes.new(name)
    me.from_pydata([to_blender(p) for p in ((-half, y, -half), (half, y, -half), (half, y, half), (-half, y, half))], [], [[0, 3, 2, 1]])
    m = bpy.data.materials.new(name); m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*colour, 1)
    m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = rough
    me.materials.append(m)
    bpy.context.scene.collection.objects.link(bpy.data.objects.new(name, me))

def meeting():
    """Where the walker meets the animal (views.alligator.test of the config; world/layout.json): the walker's stop at the end of the path that lies nearest the animal's line, his eyes at walk.eyeHeightM over it, the animal on its line at the point nearest him, the water at its height. All in the animal's frame."""
    line = SOLID['line']
    areas = [a.strip() for a in CREATURE['area'].split(',')]
    def nearest(p):
        best = None
        for a, b in zip(line, line[1:]):
            dx, dz = b[0] - a[0], b[2] - a[2]
            k = clamp(((p[0] - a[0]) * dx + (p[2] - a[2]) * dz) / (dx * dx + dz * dz))
            q = (a[0] + dx * k, a[2] + dz * k)
            d = math.hypot(q[0] - p[0], q[1] - p[2])
            if best is None or d < best[0]: best = (d, q, math.atan2(-dx, -dz))
        return best
    stops = [(nearest(a['path'][-1]['p']), a) for a in LAY['areas'] if a['id'] in areas and a.get('path')]
    (far, on, yaw), area = min(stops, key=lambda s: s[0][0])
    stop = area['path'][-1]['p']
    centre = Vector((on[0], SOLID['centre'][1], on[1]))
    def into(p):
        v = Vector(p) - centre
        return Vector((v.x * math.cos(-yaw) + v.z * math.sin(-yaw), v.y, -v.x * math.sin(-yaw) + v.z * math.cos(-yaw)))
    eye = into((stop[0], stop[1] + CFG['walk']['eyeHeightM'], stop[2]))
    return {'eye': eye, 'look': Vector((0, 0, 0)), 'waterY': area['water_level_y'] - centre.y, 'bedY': area['bed_y'] - centre.y, 'farM': far, 'area': area['id'], 'fovDeg': CFG['formats']['captureFovDegrees']}

def render(png):
    R = PR['render']
    name = flag('view', R['view'])
    view = R['views'][name]
    sc = bpy.context.scene
    half = LONG * R['floorLengths']
    cam = bpy.data.cameras.new('view')
    ob = bpy.data.objects.new('view', cam); sc.collection.objects.link(ob); sc.camera = ob
    width, height = R['width'], R['height']
    if view.get('from') == 'sheet':
        # The sheet's own side and frame: the animal as long in the frame as on the sheet, its nose and the ground where the sheet has them, the picture the sheet's size over sheetShrink.
        W, H = SHEET['picturePx']
        width, height = W // view['sheetShrink'], H // view['sheetShrink']
        wide_m = LONG * W / (SHEET['animalToPx'] - SHEET['animalFromPx'])
        cam.type = 'ORTHO'; cam.ortho_scale = wide_m
        z = -LONG / 2 + ((W / 2 - SHEET['animalFromPx']) / W) * wide_m
        y = -TALL / 2 + ((sum(SHEET['groundPx']) / 2 - H / 2) / W) * wide_m
        look = Vector((0, y, z))
        tilt = math.radians(view['tiltDeg'])
        eye = look + Vector((-math.cos(tilt), math.sin(tilt), 0)) * view['backM']
        flat_plane('floor', -TALL / 2, R['floor'], half, 1)
    elif view.get('from') == 'meeting':
        m = meeting()
        eye, look = m['eye'], m['look']
        cam.sensor_fit = 'VERTICAL'; cam.angle_y = math.radians(m['fovDeg'])
        flat_plane('bed', m['bedY'], R['floor'], half, 1)
        flat_plane('water', m['waterY'], view['water'], half, view['waterRough01'])
        tops = {name: max(v.y for v in sh.v) - m['waterY'] for name, _, sh, _ in nodes}
        eye_top = top_at(SHEET['eyeAt01'], HD['eyeOut01']).y + HD['eyeTall01'] * TALL * (HD['bumpRise01'] - HD['bumpSink01']) - m['waterY']
        nostril_top = top_at(HD['nostrilAt01'], HD['nostrilOut01']).y + HD['nostrilTall01'] * TALL * (HD['bumpRise01'] - HD['bumpSink01']) - m['waterY']
        print(f"{UNIT}: over the water (+) or under it (-), in metres, at the heights of world/layout.json: the highest point of the back {max(tops.values()):+.3f}, the top of an eye bump {eye_top:+.3f}, the top of a nostril {nostril_top:+.3f}")
        print(f"{UNIT}: the meeting: the stop of area {m['area']}, {m['farM']:.2f} m from the line; the eye at {tuple(round(c, 2) for c in eye)} in the animal's frame; the water {m['waterY']:.2f} m over the animal's middle; fov {m['fovDeg']}")
    else:
        cam.lens = view['lensMm']
        eye, look = Vector(view['eyeAt']), Vector(view['lookAt'])
        flat_plane('floor', -TALL / 2, R['floor'], half, 1)
    eye, look = Vector(to_blender(eye)), Vector(to_blender(look))
    ob.location = eye
    ob.rotation_euler = (look - eye).to_track_quat('-Z', 'Y').to_euler()
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = R['sunStrength']; sun.angle = math.radians(R['sunWideDeg'])
    so = bpy.data.objects.new('sun', sun); so.rotation_euler = [math.radians(d) for d in R['sunDeg']]; sc.collection.objects.link(so)
    world = bpy.data.worlds.new('sky'); world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (*R['skyColour'], 1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = R['sky']
    sc.world = world
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(flag('samples', R['samples'])); sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = width, height, 100
    sc.render.image_settings.file_format = 'PNG'
    sc.render.filepath = os.path.abspath(png)
    bpy.ops.render.render(write_still=True)

nodes = build()
objects = make_objects(nodes)
shells = [sh for _, _, sh, _ in nodes]
out = flag('out')
if out:
    file = export(objects, os.path.abspath(out))
    # What the rig needs of the file and cannot read on the page: each node, the piece of the body it rides on and where its pivot stands in the animal's frame.
    rest = [{'name': name, 'rides': rides, 'pivot': [round(c, 5) for c in pivot]} for name, pivot, _, rides in nodes]
    json.dump({'nodes': rest}, open(os.path.join(os.path.abspath(out), f'{UNIT}.nodes.json'), 'w', encoding='utf8'), indent=2)
    every = [v for sh in shells for v in sh.v]
    spans = [max(v[i] for v in every) - min(v[i] for v in every) for i in range(3)]
    print(f'{UNIT}: {file}, {os.path.getsize(file)} bytes, {N} pieces of the body in {len(nodes)} nodes, {sum(sh.tris() for sh in shells)} triangles; the solid of world/layout.json is {WIDE} x {TALL} x {LONG} m, the points built span {spans[0]:.3f} x {spans[1]:.3f} x {spans[2]:.3f} m')
if flag('render'): render(flag('render')); print(f'{UNIT}: render {flag("render")}')
