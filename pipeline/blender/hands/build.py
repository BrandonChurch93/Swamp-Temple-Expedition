# The walker's hand: one skin over a skeleton, made by this script. The script is the recipe.
#
#   blender -b --python pipeline/blender/hands/build.py -- --out <folder> [--side right|left]
#           [--render <folder>] [--poses open,closed] [--views back,palm,thumb,walker] [--samples n]
#
# Shape numbers: proportions.json beside this file. Sizes: config/showcase.json, by the paths that file names.
# Frames: the hand's own axes are across, along, up (see proportions.json). In Blender they are X, Y, Z;
# the exporter turns them into the model file's x, -z, y (metres, +y up, -z forward).
import bpy, bmesh, json, math, os, sys
import numpy as np
from mathutils import Vector, Matrix, Quaternion

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def flag(name, default=None):
    key = '--' + name
    return ARGS[ARGS.index(key) + 1] if key in ARGS else default

CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))
P = json.load(open(os.path.join(HERE, 'proportions.json')))
def at(path):
    v = CFG
    for k in path.split('.'): v = v[k]
    return v
SIZE = at(P['config']['handSize']); L = SIZE[2]
GRIP = at(P['config']['grip'])
SIDE = flag('side', P['builtSide'])
TWO_PI = math.pi * 2
LAID = {}         # the skin before the relief and the relief's own moves, one row a point: detail() keeps them, unwrap() reads them
TIP = {}          # the nails' pale free edges, one number a point of the fine skin: detail() makes it, tone() reads it
X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))
def m(share): return share * L
def V(a): return Vector((m(a[0]), m(a[1]), m(a[2])))
def rad(d): return math.radians(d)

# ---- the shape, as closed pieces that one skin is then drawn over -------------------------------------------

def ring(bm, c, u, v, a, b, square, n):
    out = []
    for i in range(n):
        t = TWO_PI * i / n; cu, sv = math.cos(t), math.sin(t)
        out.append(bm.verts.new(c + u * (a * math.copysign(abs(cu) ** (2 / square), cu)) + v * (b * math.copysign(abs(sv) ** (2 / square), sv))))
    return out

def loft(bm, rings):
    n = len(rings[0])
    for r0, r1 in zip(rings, rings[1:]):
        for i in range(n): bm.faces.new((r0[i], r0[(i + 1) % n], r1[(i + 1) % n], r1[i]))
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])

def palm_end(across):
    """Where the palm ends (the line of the webs) at a place across the hand, in metres along."""
    pa = P['palm']; k = (across - m(pa['arcAt'])) / m(pa['halfWidth'])
    return m(pa['end']) - m(pa['dropLittle'] if k > 0 else pa['dropIndex']) * k * k

def stations_loft(bm, stations, bend):
    n = P['skin']['around']; rings = []
    for s in stations:
        c = Vector((m(s['across']), m(s['along']), m(s['up'])))
        rings.append(ring(bm, c, X, Z, m(s['halfWidth']), m(s['halfThick']), s['square'], n))
    if bend:
        for r in rings:
            for v in r: v.co.y *= palm_end(v.co.x) / m(P['palm']['end'])
    loft(bm, rings)

def through(x, y, q):
    """The curve through the points (x rising, y), read at q: between two points it never leaves their span, so a
    form drawn through its stations swells and narrows where they do and nowhere else."""
    x = np.asarray(x, float); y = np.asarray(y, float); h = np.diff(x); d = np.diff(y) / h; k = np.zeros(len(x))
    k[0], k[-1] = d[0], d[-1]
    for i in range(1, len(x) - 1):
        if d[i - 1] * d[i] > 0:
            w1 = 2 * h[i] + h[i - 1]; w2 = h[i] + 2 * h[i - 1]; k[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    q = np.asarray(q, float); i = np.clip(np.searchsorted(x, q) - 1, 0, len(x) - 2); t = (q - x[i]) / h[i]
    return (2 * t ** 3 - 3 * t ** 2 + 1) * y[i] + (t ** 3 - 2 * t ** 2 + t) * h[i] * k[i] + (-2 * t ** 3 + 3 * t ** 2) * y[i + 1] + (t ** 3 - t ** 2) * h[i] * k[i + 1]

def arm_at(key, along):
    """One number of the arm's stations (its half width, its half thickness, where its middle lies) at any place along it, in hands."""
    st = sorted(P['forearm']['stations'], key=lambda s: s['along'])
    return through([s['along'] for s in st], [s[key] for s in st], along)

def fine_stations(F):
    """The arm's stations and the rings between them, a step apart, from its far end to the heel of the hand."""
    st = sorted(F['stations'], key=lambda s: s['along']); a0, a1 = st[0]['along'], st[-1]['along']
    places = sorted(set([s['along'] for s in st] + [a0 + F['step'] * i for i in range(1, int((a1 - a0) / F['step']))]))
    return [dict(along=a, **{k: float(arm_at(k, a)) for k in ('halfWidth', 'halfThick', 'across', 'up', 'square')}) for a in places]

def blob(bm, centre, long_dir, up_dir, radii):
    """An egg: radii across, along its own long direction, up."""
    side = long_dir.cross(up_dir).normalized(); rings = []; k = 9
    for i in range(1, k):
        t = -1 + 2 * i / k; w = math.sqrt(1 - t * t)
        rings.append(ring(bm, centre + long_dir * (radii[1] * t), side, up_dir, radii[0] * w, radii[2] * w, 2.0, 16))
    loft(bm, rings)

class Chain:
    """A finger or the thumb: a straight run of three bones from its base joint, with its widths."""
    def __init__(self, name, base, direction, up, bones, widths, spec):
        self.name, self.base, self.dir = name, base, direction.normalized()
        self.up = (up - self.dir * up.dot(self.dir)).normalized()
        self.side = self.dir.cross(self.up).normalized()
        self.bones, self.long = bones, sum(bones)
        self.joints = [0.0, bones[0], bones[0] + bones[1]]
        self.spec = spec
        self.cap = widths[3] * spec['capOfWidth01']
        self.marks = [0.0, self.joints[1], self.joints[2], self.long - self.cap]
        self.widths = widths
    def half_width(self, s):
        w = np.interp(s, self.marks, self.widths); sp = self.spec
        for j in self.joints[1:]: w = w * (1 + sp['bulge01'] * np.exp(-((s - j) / m(sp['bulgeLong'])) ** 2))
        return w
    def half_thick(self, s): return self.half_width(s) * self.spec['thick01']
    def build(self, bm):
        sp = self.spec; n = P['skin']['around'] * 3 // 4; rings = []
        s = -m(sp['rootInside']); end = self.long - self.cap; step = m(P['skin']['step'])
        w = float(self.half_width(s))
        for i in range(5, 0, -1):       # a round root, so no flat end shows where a root is not covered
            a = i / 6 * math.pi / 2 * 0.985; k = math.cos(a)
            rings.append(ring(bm, self.base + self.dir * (s - w * math.sin(a)), self.side, self.up, w * k, w * sp['thick01'] * k, sp['square'], n))
        while s < end:
            rings.append(ring(bm, self.base + self.dir * s, self.side, self.up, float(self.half_width(s)), float(self.half_thick(s)), sp['square'], n)); s += step
        w = float(self.half_width(end))
        for i in range(0, 6):
            a = i / 6 * math.pi / 2 * 0.985; k = math.cos(a)
            rings.append(ring(bm, self.base + self.dir * (end + self.cap * math.sin(a)), self.side, self.up, w * k, w * sp['thick01'] * k, sp['square'], n))
        loft(bm, rings)

def thumb_frame(t):
    """The thumb's first bone by three angles in the hand's axes: yaw toward the thumb's side, pitch toward the palm,
    roll of the nail (0 = up like the fingers' nails, 90 = toward the thumb's side, 180 = toward the palm's side)."""
    yaw, pitch = rad(t['yawDeg']), rad(t['pitchDeg'])
    d = Vector((-math.sin(yaw) * math.cos(pitch), math.cos(yaw) * math.cos(pitch), -math.sin(pitch)))
    side = Vector((math.cos(yaw), math.sin(yaw), 0.0)); up0 = side.cross(d).normalized()
    return d, Quaternion(d, -rad(t['rollDeg'])) @ up0

def chains():
    out = {}; F = P['fingers']; mid = F['each']['middle']
    web = m(P['palm']['webDepth'])
    middle_long = L - (palm_end(m(mid['across'])) - web)
    for name, f in F['each'].items():
        x = m(f['across']); base = Vector((x, palm_end(x) - web, m(F['up'])))
        d = Quaternion(Z, rad(f['splayDeg'])) @ Y
        long = middle_long * f['ofMiddle01']
        out[name] = Chain(name, base, d, Z, [long * k for k in F['bones01']], [m(w) for w in f['halfWidth']], F)
    T = P['thumb']; d, up = thumb_frame(T)
    out['thumb'] = Chain('thumb', V(T['base']), d, up, [m(b) for b in T['bones']], [m(w) for w in T['halfWidth']], T)
    return out

def web(bm, thumb):
    """The web from the thumb to the forefinger: rings laid between the thumb's first bone and the palm's edge."""
    W = P['web']; n = W['rings']; rails = []
    for i in range(n):
        t = i / (n - 1); k = W['thumbFrom01'] + (W['thumbTo01'] - W['thumbFrom01']) * t
        a = thumb.base + thumb.dir * (thumb.bones[0] * k)
        b = Vector((m(np.interp(t, [0, 1], W['palmAcross'])), m(np.interp(t, [0, 1], W['palmAlong'])), m(np.interp(t, [0, 1], W['palmUp']))))
        rails.append((a, b))
    rings = []
    for i, (a, b) in enumerate(rails):
        a0, b0 = rails[max(i - 1, 0)]; a1, b1 = rails[min(i + 1, n - 1)]
        run = ((a1 - a0) + (b1 - b0)).normalized(); u = (a - b).normalized(); v = u.cross(run).normalized()
        if v.z < 0: v = -v
        t = i / (n - 1); thick = m(W['halfThick'][0] + (W['halfThick'][1] - W['halfThick'][0]) * t)
        rings.append(ring(bm, (a + b) / 2, u, v, (a - b).length / 2 + m(W['pad']), thick, 2.0, W['around']))
    loft(bm, rings)

def build_skin(CH):
    bm = bmesh.new()
    stations_loft(bm, P['palm']['stations'], True)
    web(bm, CH['thumb'])
    stations_loft(bm, fine_stations(P['forearm']), False)
    for c in CH.values(): c.build(bm)
    for b in P['blobs']:
        blob(bm, V(b['at']), Quaternion(Z, rad(b['yawDeg'])) @ Y, Z, [m(r) for r in b['radii']])
    K = P['knuckle']
    for name, c in CH.items():
        if name == 'thumb': continue
        blob(bm, c.base + Z * float(c.half_thick(0.0)) * K['upOfThick01'], c.dir, Z, [m(r) for r in K['radii']])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    raw = bpy.data.meshes.new('hand-pieces'); bm.to_mesh(raw); bm.free()
    ob = bpy.data.objects.new('hand-pieces', raw); bpy.context.scene.collection.objects.link(ob)
    S = P['skin']
    r = ob.modifiers.new('one skin', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = m(S['voxel']); r.adaptivity = 0.0; r.use_smooth_shade = True
    s = ob.modifiers.new('smooth', 'SMOOTH'); s.factor = S['smooth01']; s.iterations = S['smoothTimes']
    dg = bpy.context.evaluated_depsgraph_get()
    mesh = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); mesh.name = 'hand'
    bpy.data.objects.remove(ob); bpy.data.meshes.remove(raw)
    for p in mesh.polygons: p.use_smooth = True
    hand = bpy.data.objects.new('hand', mesh); bpy.context.scene.collection.objects.link(hand)
    mat = bpy.data.materials.new(P['material']); mat.use_nodes = True
    bsdf = mat.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*P['render']['clay'], 1); bsdf.inputs['Roughness'].default_value = P['render']['clayRough']
    mesh.materials.append(mat)
    return hand

# ---- relief: nails, creases, wrinkles and tendons, pressed into the skin; and the masks the look reads ------------

def bump(x, wide): return np.exp(-(x / wide) ** 2)

def seg_dist(p, a, b):
    """How far each point of p (n by 2) lies from the stretch a to b."""
    ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1)
    return np.linalg.norm(p - (a + np.outer(t, ab)), axis=1), t

def detail(hand, CH):
    """Presses the relief in and returns, for each point, how deep it lies in a crease (0 to 1), and what the tone
    reads beside it: how much of it is nail, and how much the wrinkled skin over a knuckle (each 0 to 1)."""
    D = P['detail']; me = hand.data; n = len(me.vertices)
    co = np.empty(n * 3); me.vertices.foreach_get('co', co); co = co.reshape(n, 3)
    no = np.empty(n * 3); me.vertices.foreach_get('normal', no); no = no.reshape(n, 3)
    move = np.zeros(n); crease = np.zeros(n); nail = np.zeros(n); knuckle = np.zeros(n); between = np.zeros(n); tip = np.zeros(n); moon = np.zeros(n); sheen = np.zeros(n)
    for name, c in CH.items():
        rel = co - np.array(c.base); s = rel @ np.array(c.dir); a = rel @ np.array(c.side); u = rel @ np.array(c.up)
        sc = np.clip(s, 0, c.long); hw = c.half_width(sc); ht = c.half_thick(sc)
        inside = (s > -hw * 0.2) & (s < c.long + c.cap * 0.2) & (np.abs(a) < hw * 1.35) & (np.abs(u) < ht * 1.5)
        back = sstep(0.0, 0.5, u / ht); front = sstep(0.0, 0.5, -u / ht)
        if name != 'thumb':                                     # the side of a finger that faces the finger beside it, along its first two bones: drawn in a little, and darker
            G = D['between']; faces = (a > 0) if name == 'index' else (a < 0) if name == 'little' else np.ones(n, dtype=bool)
            k = inside * faces * sstep(G['from01'], G['to01'], np.abs(a) / hw) * (1 - sstep(c.joints[2] - m(G['fade']), c.joints[2] + m(G['fade']), s))
            move -= m(G['depth']) * k; between = np.maximum(between, k)
        # the folds on the palm's side of each joint
        F = D['flexCrease']; side = 1 - sstep(F['sideFade01'][0], F['sideFade01'][1], np.abs(a) / hw) if F.get('sideFade01') else 1.0          # a fold fades toward the finger's sides
        for j in c.joints[1:]:
            g = bump(s - j, m(F['wide'])) + F['secondDepth01'] * bump(s - j + m(F['second']), m(F['wide']) * 0.7)
            k = inside * front * g * side; move -= m(F['depth']) * k; crease = np.maximum(crease, np.clip(k, 0, 1))
        k = inside * front * bump(s - (0.0 if name != 'thumb' else c.joints[1] * 0.2), m(F['wide']) * 1.3) * (name != 'thumb')
        move -= m(F['depth']) * k; crease = np.maximum(crease, np.clip(k, 0, 1))
        # the wrinkles over each knuckle
        K = D['knuckleWrinkle']
        for j in c.joints[1:]:
            U = K.get('uneven', {}); deep = U.get('deep01', [1.0]); shift = U.get('shift01', [0.0])          # each wrinkle its own depth and place: no even ladder
            bend = 1 - U.get('bend01', 0.0) * np.clip(np.abs(a) / hw, 0, 1) ** 2; reach = U.get('across01', [1.0])          # they draw together toward the finger's sides, an oval round the knuckle; each reaches its own way across
            g = sum(deep[i % len(deep)] * bump(s - j - (i - (K['count'] - 1) / 2 + shift[i % len(shift)]) * m(K['gap']) * bend, m(K['wide'])) * (1 - sstep(reach[i % len(reach)] * 0.6, reach[i % len(reach)], np.abs(a) / hw)) for i in range(K['count']))
            kw = K.get('thumb01', 1.0) if name == 'thumb' else 1.0       # the thumb's knuckles are bent in the shut hand, their skin drawn smooth: less of the wrinkles and of their tone
            k = kw * inside * back * g * (1 - sstep(0.55, 0.95, np.abs(a) / hw)); move -= m(K['depth']) * k; crease = np.maximum(crease, np.clip(k * K.get('crease01', 0.6), 0, 1))
            knuckle = np.maximum(knuckle, kw * inside * back * bump(s - j, m(K['gap']) * K['count'] / 2) * (1 - sstep(0.55, 0.95, np.abs(a) / hw)))
        # the nail: a flat plate set into the back of the last bone, a fold of skin round its sides and root, its free end clear
        N = D['nail']; s0 = c.joints[2] + c.bones[2] * N['fromOfLast01']; s1 = c.long - c.cap * (1 - N['toOfCap01'])
        half = hw * (N['thumbHalfOfWidth01'] if name == 'thumb' else N['halfOfWidth01']); e = m(N['edge'])
        onBack = sstep(-0.1, 0.25, u / ht) * inside
        s1 = s1 - half * N.get('endRound01', 0.0) * (np.abs(a) / np.maximum(half, 1e-9)).clip(0, 1) ** 2          # the free end is round: it lies back at the plate's sides
        root = sstep(s0 - e, s0 + e, s); sides = 1 - sstep(half - e, half + e, np.abs(a)); end = 1 - sstep(s1 - e * 0.5, s1 + e * 0.5, s)
        plate = root * sides * end * onBack; held = root * sides                      # held: the plate as its sides and its root bound it
        fold = 4 * held * (1 - held) * end * onBack
        flat = (ht - np.abs(u)) * N['flat01'] * (1 - (np.abs(a) / np.maximum(half, 1e-9)) ** 2).clip(0, 1) * 0     # the plate keeps the finger's round across; flattening is the normal map's
        move += -m(N['sink']) * plate + m(N['fold']) * fold + m(N['endLift']) * plate * sstep(s0, s1, s) ** 2
        move -= m(N['endDrop']) * bump(s - (s1 + e), e) * sides * onBack       # the finger's end falls away under the nail's free edge
        crease = np.maximum(crease, fold * N.get('foldCrease01', 0.7)); nail = np.maximum(nail, plate)
        if N.get('tipM'): tip = np.maximum(tip, plate * sstep(s1 - m(N['tipM']), s1 - m(N['tipM']) * 0.4, s))          # the pale free edge
        if N.get('moonM'):          # the half-moon at the nail's root: longest at the plate's middle, gone at its sides
            sm = s0 + e + m(N['moonM']) * (1 - (np.abs(a) / np.maximum(half, 1e-9)).clip(0, 1) ** 2); moon = np.maximum(moon, plate * (1 - sstep(sm - m(N['moonM']) * 0.2, sm + m(N['moonM']) * 0.2, s)))
        if N.get('sheen'):          # a pale streak down the plate, as a round plate holds the light: between the half-moon and the free edge, a little to one side
            Q = N['sheen']; long = s1 - s0
            sheen = np.maximum(sheen, plate * bump(a - half * Q['at01'], half * Q['wide01']) * sstep(s0 + long * Q['from01'] * 0.5, s0 + long * Q['from01'], s) * (1 - sstep(s0 + long * Q['to01'], s0 + long * (Q['to01'] + (1 - Q['to01']) * 0.8), s)))
    # the tendons on the back of the hand, from the wrist toward each knuckle
    T = D['tendon']; p2 = co[:, :2]; top = sstep(0.0, m(0.03), co[:, 2]); cord = np.zeros(n)
    for name, c in CH.items():
        if name == 'thumb': continue
        b = np.array(c.base)[:2]; a0 = np.array([m(T['from'][0]), m(T['from'][1])]); b = b - (b - a0) / np.linalg.norm(b - a0) * m(T['endBeforeKnuckle'])
        d, t = seg_dist(p2, a0, b)
        E = T.get('each', {}).get(name, {}); ab = b - a0; aside = np.array([ab[1], -ab[0]]) / np.linalg.norm(ab)
        # a cord of its own: it bows aside on its way, is as high and as wide as its share says, and fades out where its share says
        d = np.where((t > 0) & (t < 1), np.abs((p2 - a0) @ aside - m(E.get('bow', 0.0)) * np.sin(np.pi * t)), d)
        cord = np.maximum(cord, m(T['height']) * E.get('height01', 1.0) * bump(d, m(T['wide']) * E.get('wide01', 1.0)) * top * sstep(T['fadeAlong'][0], T['fadeAlong'][1], t) * (1 - sstep(E.get('fadeFrom01', 0.8), 1.0, t)))
    move += cord          # where the cords run together near the wrist they are one band, not a knob of four heights
    TIP['nail'] = np.clip(tip, 0, 1); TIP['moon'] = np.clip(moon, 0, 1); TIP['sheen'] = np.clip(sheen, 0, 1)
    # the veins that stand out on the back of the hand, between the cords
    HV = D.get('handVein')
    for line in (HV['lines'] if HV else []):
        pts = [np.array([m(x), m(y)]) for x, y in line]; best = np.full(n, 9.0)
        for a0, b0 in zip(pts, pts[1:]): best = np.minimum(best, seg_dist(p2, a0, b0)[0])
        move += m(HV['height']) * bump(best, m(HV['wide'])) * top
    # the knuckles: a dome over each finger's root on the back, a valley between two, a smaller dome on the second joint
    K = D['knuckle']; fingers = [c for k, c in CH.items() if k != 'thumb']; root = np.zeros(n)
    for c in fingers:
        d = p2 - np.array(c.base)[:2]; al = d @ np.array(c.dir)[:2]; ac = d @ np.array(c.side)[:2]
        dome = np.exp(-(ac / m(K['wideAcross'])) ** 2 - (al / m(K['wideAlong'])) ** 2) * top; root = np.maximum(root, dome)          # where the bone's head lies under the skin: the tone and the sheet read it
        move += m(K['height']) * dome
        RW = K.get('rootWrinkle')          # fine creases across the knuckle at a finger's root, each of its own depth and place
        if RW:
            g = sum(RW['deep01'][i % len(RW['deep01'])] * bump(al - (i - (RW['count'] - 1) / 2 + RW['shift01'][i % len(RW['shift01'])]) * m(RW['gap']), m(RW['wide'])) for i in range(RW['count']))
            g = g * np.exp(-(ac / (m(K['wideAcross']) * RW['across01'])) ** 2) * top; move -= m(RW['depth']) * g; crease = np.maximum(crease, np.clip(g * RW['crease01'], 0, 1))
        rel = co - np.array(c.base); s = rel @ np.array(c.dir); a = rel @ np.array(c.side); u = rel @ np.array(c.up)
        near = (np.abs(a) < c.half_width(np.clip(s, 0, c.long)) * 1.3) * sstep(0.0, 0.5, u / c.half_thick(np.clip(s, 0, c.long)))
        move += m(K['secondHeight']) * bump(s - c.joints[1], m(K['secondWide'])) * near * np.exp(-(a / (c.half_width(np.clip(s, 0, c.long)) * K['secondAcross01'])) ** 2)       # a dome on the middle of the back, not a ring round the finger
    TIP['root'] = np.clip(root, 0, 1)
    c = CH['thumb']; rel = co - np.array(c.base); s = rel @ np.array(c.dir); a = rel @ np.array(c.side); u = rel @ np.array(c.up)       # the thumb's own knuckle: the bone's head on the back of its first joint
    near = (np.abs(a) < c.half_width(np.clip(s, 0, c.long)) * 1.3) * sstep(0.0, 0.5, u / c.half_thick(np.clip(s, 0, c.long)))
    move += m(K['thumbHeight']) * bump(s - c.joints[1], m(K['thumbWide'])) * bump(a, m(K['thumbWide'])) * near
    move += m(K['thumbSecondHeight']) * bump(s - c.joints[2], m(K['thumbSecondWide'])) * bump(a, m(K['thumbSecondWide'])) * near       # and the smaller head on the back of its last joint
    for c0, c1 in zip(fingers, fingers[1:]):
        mid = (np.array(c0.base)[:2] + np.array(c1.base)[:2]) / 2; d = p2 - mid
        move -= m(K['valley']) * np.exp(-(d[:, 0] / m(K['valleyWide'])) ** 2 - ((d[:, 1] + m(K['valleyLong']) * 0.5) / m(K['valleyLong'])) ** 2) * top
    # the palm: a hollow in its middle, a pad under each finger's root, pads on the fingers' bones
    S = D['palmShape']; under0 = sstep(0.0, m(0.02), -co[:, 2])
    h = S['hollow']; d = p2 - np.array([m(h['at'][0]), m(h['at'][1])])
    move -= m(h['depth']) * np.exp(-(d[:, 0] / m(h['wide'])) ** 2 - (d[:, 1] / (m(h['wide']) * 1.3)) ** 2) * under0
    R = S['rootPad']
    for c in fingers:
        d = p2 - (np.array(c.base)[:2] - np.array(c.dir)[:2] * m(R['back']))
        move += m(R['height']) * bump(np.linalg.norm(d, axis=1), m(R['wide'])) * under0
    for name, c in CH.items():
        rel = co - np.array(c.base); s = rel @ np.array(c.dir); a = rel @ np.array(c.side); u = rel @ np.array(c.up)
        sc = np.clip(s, 0, c.long); hw = c.half_width(sc); ht = c.half_thick(sc)
        front = sstep(0.0, 0.5, -u / ht) * (np.abs(a) < hw * 1.3) * (s > 0) * (s < c.long + c.cap * 0.2)
        tp = S['tipPad']; move += m(tp['height']) * bump(s - (c.joints[2] + c.bones[2] * tp['at01']), m(tp['wide'])) * front
        for i in (0, 1):
            if name == 'thumb' and i == 0: continue
            move += m(S['midPad']['height']) * bump(s - (c.joints[i] + c.bones[i] * 0.5), c.bones[i] * 0.3) * front
    # the wrist: the bone's head on the little finger's side of the back, two cords on the palm's side
    Wr = D['wrist']; wb = Wr['bone']; d = p2 - np.array([m(wb['at'][0]), m(wb['at'][1])])
    move += m(wb['height']) * bump(np.linalg.norm(d, axis=1), m(wb['wide'])) * top
    wc = Wr['cords']
    for x in wc['across']:
        dd, t = seg_dist(p2, np.array([m(x), m(wc['from'])]), np.array([m(x * 0.6), m(wc['to'])]))
        move += m(wc['height']) * bump(dd, m(wc['wide'])) * under0 * sstep(0.0, 0.2, t) * (1 - sstep(0.75, 1.0, t))
    # the arm: each form lies along a line on the arm's own round (how far behind the wrist, and where round it:
    # 0 is the little finger's side, 90 the back, 180 the thumb's side, 270 the palm's side), swells or sinks by
    # its height and is as wide as it says; one that is a fold of the skin is darker in the tone as well
    A = D['arm']; behind = -co[:, 1]; al = co[:, 1] / L
    rx = co[:, 0] - m(arm_at('across', al)); rz = co[:, 2] - m(arm_at('up', al))
    r = np.hypot(rx, rz); th = np.arctan2(rz, rx); on_arm = sstep(0.0, m(A['from']), behind)
    armVein = np.zeros(n)
    for f in A['forms']:
        s0, s1 = m(f['behind'][0]), m(f['behind'][-1]); a0, a1 = rad(f['roundDeg'][0]), rad(f['roundDeg'][-1]); mid = (a0 + a1) / 2
        tw = mid + (th - mid + math.pi) % TWO_PI - math.pi                      # the point's own place round the arm, taken on the form's side of the round
        ux, uy = s1 - s0, r * (a1 - a0); px, py = behind - s0, r * (tw - a0)
        t = np.clip((px * ux + py * uy) / np.maximum(ux * ux + uy * uy, 1e-12), 0, 1)
        g = bump(np.hypot(px - t * ux, py - t * uy), m(f['wide']))
        if f.get('fade01'): g = g * sstep(0.0, f['fade01'], t) * (1 - sstep(1 - f['fade01'], 1.0, t))
        g = g * on_arm; move += m(f['height']) * g
        if f.get('fold'): crease = np.maximum(crease, np.clip(f['fold'] * g, 0, 1))
        if f.get('vein'): armVein = np.maximum(armVein, np.clip(f['vein'] * g, 0, 1))          # where a vein of the arm lies under the skin: the sheet reads it
    TIP['armVein'] = armVein
    # the lines of the palm
    C = D['palmCrease']; under = sstep(0.0, m(0.02), -co[:, 2]) * (co[:, 1] > 0) * (co[:, 1] < m(P['palm']['end']) * 1.02)
    for line in C['lines']:
        pts = [np.array([m(x), m(y)]) for x, y in line]; best = np.full(n, 9.0)
        for a0, b0 in zip(pts, pts[1:]): best = np.minimum(best, seg_dist(p2, a0, b0)[0])
        k = bump(best, m(C['wide'])) * under; move -= m(C['depth']) * k; crease = np.maximum(crease, np.clip(C['fold'] * k, 0, 1))
    # the back of the thumb's root (hand take 77): a cord along the back of the thumb's first bone, a hollow beside it at the wrist, folds in the loose skin of the web
    TB = D.get('thumbBack')
    if TB:
        up = sstep(TB['upFrom'], TB['upTo'], no[:, 2])          # the faces that look out of the back of the hand
        Q = TB['cord']; pts = [np.array([m(x), m(y)]) for x, y in Q['line']]; best = np.full(n, 9.0); far = np.zeros(n)
        for i, (a0, b0) in enumerate(zip(pts, pts[1:])):
            d, t = seg_dist(p2, a0, b0); nearer = d < best; best = np.where(nearer, d, best); far = np.where(nearer, (i + np.clip(t, 0, 1)) / (len(pts) - 1), far)
        move += m(Q['height']) * bump(best, m(Q['wide'])) * up * sstep(0.0, Q['fadeIn01'], far) * (1 - sstep(Q['fadeOut01'], 1.0, far))
        H = TB['hollow']; d = p2 - np.array([m(H['at'][0]), m(H['at'][1])])
        move -= m(H['depth']) * np.exp(-(d[:, 0] / m(H['wide'])) ** 2 - (d[:, 1] / m(H['long'])) ** 2) * up
        F = TB['folds']
        for j, line in enumerate(F['lines']):
            pts = [np.array([m(x), m(y)]) for x, y in line]; best = np.full(n, 9.0)
            for a0, b0 in zip(pts, pts[1:]): best = np.minimum(best, seg_dist(p2, a0, b0)[0])
            k = F['deep01'][j % len(F['deep01'])] * bump(best, m(F['wide'])) * up; move -= m(F['depth']) * k; crease = np.maximum(crease, np.clip(F['fold'] * k, 0, 1))
    LAID['smooth'] = co.copy(); LAID['move'] = no * move[:, None]
    co += no * move[:, None]; me.vertices.foreach_set('co', co.ravel()); me.update()
    return np.clip(crease, 0, 1), np.clip(nail, 0, 1), np.clip(knuckle, 0, 1), np.clip(between, 0, 1)

def masks(hand, crease, nail):
    """COLOR_0 as the look reads it: red moss, green wet, blue open. A hand: no moss, not wet, open; less open in a crease and in a hollow.
    The nail's plate alone takes a share of the green (detail.mask.nailGloss): the look draws a place of that mask smoother, which is what a nail is beside the skin."""
    M = P['detail']['mask']; me = hand.data; n = len(me.vertices)
    co = np.empty(n * 3); me.vertices.foreach_get('co', co); co = co.reshape(n, 3)
    no = np.empty(n * 3); me.vertices.foreach_get('normal', no); no = no.reshape(n, 3)
    ne = len(me.edges); ed = np.empty(ne * 2, dtype=np.int32); me.edges.foreach_get('vertices', ed); ed = ed.reshape(ne, 2)
    def mean(v):
        acc = np.zeros_like(v); cnt = np.zeros(n)
        np.add.at(acc, ed[:, 0], v[ed[:, 1]]); np.add.at(acc, ed[:, 1], v[ed[:, 0]]); np.add.at(cnt, ed[:, 0], 1); np.add.at(cnt, ed[:, 1], 1)
        return acc / np.maximum(cnt, 1)[(...,) + (None,) * (v.ndim - 1)]
    wide = co.copy()
    for _ in range(12): wide = mean(wide)                      # where the skin lies under the mean of its neighbourhood, it is a hollow
    hollow = np.clip(((wide - co) * no).sum(axis=1) / m(M['hollowAt']), 0, 1)
    for _ in range(M['smoothTimes']): hollow = mean(hollow)
    if 'wristClear' in M:          # the back of the wrist: the dip between the forearm's end and the rise of the hand's back is no hollow of the skin; darkened, it reads as a line drawn across the wrist
        C = M['wristClear']; a = C['along']; hollow = hollow * (1 - C['share'] * sstep(m(a[0]), m(a[1]), co[:, 1]) * (1 - sstep(m(a[2]), m(a[3]), co[:, 1])) * sstep(0.0, C['backFrom'], no[:, 2]))
    blue = M['open'] - (M['open'] - M['inCrease']) * crease - M['hollow'] * hollow
    blue = np.clip(blue, 0, 1)
    att = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    rgba = np.zeros((n, 4)); rgba[:, 1] = M.get('nailGloss', 0.0) * nail; rgba[:, 2] = blue; rgba[:, 3] = 1; att.data.foreach_set('color', rgba.ravel())
    me.color_attributes.active_color = att; me.color_attributes.render_color_index = 0
    return float(blue.min()), float(blue.mean()), hollow

def tone(hand, crease, nail, knuckle, hollow, between):
    """The skin's own tone, one number a point, as the look reads it (`_TONE`: 1 leaves the surface's colour as it is,
    less is darker, more is paler): darker down a crease, in a hollow and over the wrinkled skin of a knuckle, paler
    on the nail's plate and on the palm's side of the hand and the arm. Made here from what the relief was pressed
    in by, so that a file folded down to few triangles keeps where its creases, nails and knuckles are."""
    T = P['detail']['tone']; me = hand.data; n = len(me.vertices)
    no = np.empty(n * 3); me.vertices.foreach_get('normal', no); no = no.reshape(n, 3)
    under = sstep(T['palmFrom'], T['palmTo'], -no[:, 2])
    skin = 1 - T['crease'] * crease - T['hollow'] * hollow - T['knuckle'] * knuckle - T['between'] * between + T['palm'] * under * (1 - crease) + T.get('root', 0.0) * TIP.get('root', 0.0) * (1 - crease)
    value = np.clip(skin * (1 - nail) + (1 + T['nail']) * nail + T.get('nailTip', 0.0) * TIP.get('nail', 0.0) + T.get('nailMoon', 0.0) * TIP.get('moon', 0.0), T['least'], T['most'])
    att = me.attributes.new(T['attribute'], 'FLOAT', 'POINT'); att.data.foreach_set('value', value.astype(np.float32))
    return {'attribute': T['attribute'], 'least': float(value.min()), 'most': float(value.max()), 'mean': float(value.mean())}

def thinness(hand):
    """How thin the body is under a point of the skin, one number a point, in the file as the attribute the table
    names (0 thick, 1 thin: the fingers' edges, the web of the thumb, the ear of the fist; the look lets the carried
    light pass through the thin parts by it). From each point the body is crossed inward, straight against the
    point's normal and along the rays leaned from it, to where each ray leaves the skin again; the shortest way
    through is the body's thickness there. A ray that leaves through the arm's open end finds nothing: thick."""
    from mathutils.bvhtree import BVHTree
    T = P['detail']['thin']; me = hand.data; n = len(me.vertices)
    me.calc_loop_triangles()
    tree = BVHTree.FromPolygons([v.co.copy() for v in me.vertices], [tuple(t.vertices) for t in me.loop_triangles])
    lean = math.radians(T['leanDeg']); start = m(T['startIn']); far = m(T['thick']) * 4
    through = np.full(n, far)
    for v in me.vertices:
        inward = -v.normal; side = inward.orthogonal().normalized(); other = inward.cross(side)
        ways = [inward] + [(inward * math.cos(lean) + (side * math.cos(k * math.pi / 2) + other * math.sin(k * math.pi / 2)) * math.sin(lean)).normalized() for k in range(4)]
        for way in ways:
            hit = tree.ray_cast(v.co + inward * start, way, far)
            if hit[0] is not None and hit[3] + start < through[v.index]: through[v.index] = hit[3] + start
    value = 1 - sstep(m(T['thin']), m(T['thick']), through)
    att = me.attributes.new(T['attribute'], 'FLOAT', 'POINT'); att.data.foreach_set('value', value.astype(np.float32))
    return {'attribute': T['attribute'], 'least': float(value.min()), 'most': float(value.max()), 'mean': float(value.mean()), 'thinPoints01': float((value > 0.5).mean())}

def thin(hand):
    """Folds away the triangles that carry the least shape, down to the share proportions.json names; the masks and the tone go with their points."""
    tier = flag('tier')            # the lighter file of a tier of the page: the same hand with the share of triangles proportions.json names for it
    keep = float(flag('keep', P['skin']['lighter'][tier]['keep01'] if tier else P['skin'].get('keep01', 1.0)))
    if keep >= 1.0: return
    bpy.ops.object.select_all(action='DESELECT'); hand.select_set(True); bpy.context.view_layer.objects.active = hand
    d = hand.modifiers.new('fewer', 'DECIMATE'); d.decimate_type = 'COLLAPSE'; d.ratio = keep
    bpy.ops.object.modifier_apply(modifier=d.name)
    for p in hand.data.polygons: p.use_smooth = True
    # Folding may carry a corner's place past the sheet's own square (hand take 31 did, by 0.036; src/hands/rig.test.ts refused the file): such a place is set back onto the sheet's rim.
    me = hand.data
    if me.uv_layers:
        rim = P['skin']['unwrap']['rimPx'] / P['skin']['sheet']['sizePx']
        uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get('uv', uv)
        if float(uv.min()) < rim or float(uv.max()) > 1 - rim: me.uv_layers.active.data.foreach_set('uv', np.clip(uv, rim, 1 - rim))

def filled(me):
    """The share of the sheet's square the skin's faces fill, read from the mesh's own TEXCOORD_0."""
    uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    me.calc_loop_triangles(); tri = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', tri); tri = tri.reshape(-1, 3)
    a, b, c = uv[tri[:, 0]], uv[tri[:, 1]], uv[tri[:, 2]]
    return float(np.abs((b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])).sum() / 2), float(uv.min()), float(uv.max())

def unwrap(hand):
    """One TEXCOORD_0: the skin laid out by angle, each island whole, on the fine skin before its triangles are
    folded away, so that the full file and every lighter one lie on the same places of the one sheet. The arm
    behind what the walker sees of it is drawn small for the laying out and set back after, so the square goes to
    the hand and the forearm; the islands are then packed by their own outlines and drawn in from the rim."""
    U = P['skin']['unwrap']; me = hand.data; n = len(me.vertices)
    co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(n, 3); was = co.copy()
    # The skin is laid out on a share of its relief (the table's relief01; without the key on the whole of it, as before): deep folds then cut no islands of their own out of the sheet.
    if 'relief01' in P['skin']['unwrap'] and len(LAID.get('smooth', ())) == n: co = (LAID['smooth'] + LAID['move'] * P['skin']['unwrap']['relief01']).astype(np.float32)
    y0 = m(U['fullTo']); w = y0 - m(U['lessFrom']); a = U['less']; t = np.clip(y0 - co[:, 1], 0, None)
    s = np.where(t < w, 1 - (1 - a) * t / w, a)
    back = np.where(t < w, t - (1 - a) * t * t / (2 * w), w - (1 - a) * w / 2 + a * (t - w))
    c = co[np.abs(co[:, 1] - y0) < w].mean(axis=0)
    co[:, 0] = c[0] + (co[:, 0] - c[0]) * s; co[:, 2] = c[2] + (co[:, 2] - c[2]) * s; co[:, 1] = np.where(t > 0, y0 - back, co[:, 1])
    me.vertices.foreach_set('co', co.ravel()); me.update()
    bpy.ops.object.select_all(action='DESELECT'); hand.select_set(True); bpy.context.view_layer.objects.active = hand
    if not me.uv_layers: me.uv_layers.new(name='UVMap')
    # The skin is laid out length by length (the hand, then the arm in the lengths cuts names), so that no island is much longer than the hand.
    faces = len(me.polygons); mid = np.empty(faces * 3, np.float32); me.polygons.foreach_get('center', mid); along = mid.reshape(faces, 3)[:, 1]
    total = np.empty(faces, np.int32); me.polygons.foreach_get('loop_total', total); corner = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', corner)
    ends = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get('vertices', ends); ends = ends.reshape(-1, 2)
    edge = [float('inf')] + [float(was[:, 1].min()) - 1 if k is None else float(k) for k in [m(c) for c in U['cuts']] + [None]]
    # the faces of a length are found by where they lie on the skin itself, not where the far arm is drawn small
    real = np.empty(faces * 3, np.float32)
    me.vertices.foreach_set('co', was.ravel()); me.update(); me.polygons.foreach_get('center', real); real = real.reshape(faces, 3)[:, 1]
    me.vertices.foreach_set('co', co.ravel()); me.update()
    for hi, lo in zip(edge[:-1], edge[1:]):
        pick = (real <= hi) & (real > lo)
        if not pick.any(): continue
        on = np.zeros(n, bool); on[corner[np.repeat(pick, total)]] = True
        me.polygons.foreach_set('select', pick); me.vertices.foreach_set('select', on); me.edges.foreach_set('select', on[ends[:, 0]] & on[ends[:, 1]])
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE')
        bpy.ops.uv.smart_project(angle_limit=rad(U['angleDeg']), island_margin=U['gap01'])
        bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, margin=U['gap01'], shape_method=U['pack'])
    bpy.ops.object.mode_set(mode='OBJECT')
    me.vertices.foreach_set('co', was.ravel()); me.update()
    rim = U['rimPx'] / P['skin']['sheet']['sizePx']        # every place is drawn in from the sheet's rim: a sheet is read with its far rim beside its near one
    uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get('uv', uv)
    # The packing may lay an island past the sheet's own square (hand take 31 did, by 0.036): the whole layout is then drawn in by one share, so that every place lies on the sheet; a layout that fits is left as it is.
    low = min(0.0, float(uv.min())); span = max(1.0, float(uv.max())) - low
    if low < 0.0 or span > 1.0: uv = ((uv - low) / span).astype(np.float32)
    me.uv_layers.active.data.foreach_set('uv', rim + uv * (1 - 2 * rim))
    fill, lo, hi = filled(me)
    return {'fill01': fill, 'least': lo, 'most': hi}

def sheet(hand, folder, pressed):
    """The skin's own sheet, made by rule and by this script alone: the colour of the skin and its height, each a
    picture of the fine skin's own places (its TEXCOORD_0). Every mark is read at the place a point of the skin
    has in the hand's own frame, in metres, so it runs on unbroken where two islands of the unwrapping meet. The
    height: the fine net of furrows of bare skin, the wider lines across it, and a fine unevenness. The colour:
    the look's own two colours of this surface (config/look.json, by the material's name), the darker in the
    furrows, warmer and cooler in patches, with a few small darker marks. Over both lie the larger, uneven marks
    (skin.sheet.marks; the lead's note n2040, point 1 (i)): what the relief was pressed in by (`pressed`: a crease,
    a knuckle, a hollow, one number a point of the fine skin) is drawn darker and deeper, with fine wrinkles across
    each knuckle; the hollows between the tendons of the back of the hand are darker; the palm's side of the hand
    and of the arm is paler; veins run under the skin of the back of the hand and of the arm; short hairs lie
    along the arm on its back and its sides, and thin out over the back of the hand; wide patches of paler and
    darker lie over all of it."""
    K = P['skin']['sheet']; px = int(flag('sheet-px', K['sizePx'])); sc = bpy.context.scene
    own = json.load(open(os.path.join(ROOT, 'config', 'look.json')))['surfaces']['byName'][P['material']]
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.cycles.seed = 0
    sc.render.threads_mode = 'FIXED'; sc.render.threads = 1
    sc.render.bake.margin = K['marginPx']; sc.render.bake.use_clear = False
    nt = hand.data.materials[0].node_tree; N = nt.nodes; link = nt.links.new; made = []
    outn = N['Material Output']; was = outn.inputs['Surface'].links[0].from_socket
    def node(kind, **kw):
        n = N.new(kind); made.append(n)
        for k, v in kw.items(): setattr(n, k, v)
        return n
    def put(sock, x):
        if hasattr(x, 'is_output'): link(x, sock)
        elif isinstance(x, (int, float)): sock.default_value = x
        else: sock.default_value = (*x, 1)
    def calc(op, *xs):
        n = node('ShaderNodeMath', operation=op)
        for i, x in enumerate(xs): put(n.inputs[i], x)
        return n.outputs[0]
    def step(x, lo, hi):                                    # 0 up to lo, 1 from hi on, smooth between
        n = node('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); put(n.inputs['Value'], x); n.inputs['From Min'].default_value = lo; n.inputs['From Max'].default_value = hi
        return n.outputs['Result']
    def mix(kind, f, a, b):
        n = node('ShaderNodeMixRGB', blend_type=kind); put(n.inputs['Fac'], f); put(n.inputs['Color1'], a); put(n.inputs['Color2'], b)
        return n.outputs[0]
    def noise(sizeM, detail):
        n = node('ShaderNodeTexNoise'); link(place, n.inputs['Vector']); n.inputs['Scale'].default_value = 1 / sizeM; n.inputs['Detail'].default_value = detail
        return n
    lies = node('ShaderNodeTexCoord'); place = lies.outputs['Object']
    for name, values in pressed.items():                    # what the relief was pressed in by, a point of the fine skin: read here, taken off again below
        hand.data.attributes.new('sheet_' + name, 'FLOAT', 'POINT').data.foreach_set('value', np.asarray(values, dtype=np.float32))
    def of(name): return node('ShaderNodeAttribute', attribute_name='sheet_' + name).outputs['Fac']
    bent = node('ShaderNodeVectorMath', operation='SCALE'); link(noise(K['bendM'], 2).outputs['Color'], bent.inputs[0]); bent.inputs['Scale'].default_value = K['bendByM']
    moved = node('ShaderNodeVectorMath', operation='ADD'); link(place, moved.inputs[0]); link(bent.outputs[0], moved.inputs[1])
    def net(cellM, soft):                                   # 0 in the furrows between cells this wide, 1 on the cells
        v = node('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); link(moved.outputs[0], v.inputs['Vector']); v.inputs['Scale'].default_value = 1 / cellM
        return step(v.outputs['Distance'], 0.0, soft)
    H = K['height']
    fine = net(H['cellM'], H['cellSoft']); wide = net(H['lineM'], H['lineSoft']); grain = noise(H['grainM'], 3).outputs[0]
    height = calc('ADD', calc('ADD', calc('MULTIPLY', fine, H['cell01']), calc('MULTIPLY', wide, H['line01'])), calc('MULTIPLY', grain, 1 - H['cell01'] - H['line01']))
    M = K['marks']; crease, knuckle, hollow = of('crease'), of('knuckle'), of('hollow')
    faces = node('ShaderNodeSeparateXYZ'); link(lies.outputs['Normal'], faces.inputs[0]); at = node('ShaderNodeSeparateXYZ'); link(place, at.inputs[0])
    under = step(calc('MULTIPLY', faces.outputs['Z'], -1.0), M['under']['from'], M['under']['to'])          # the palm's side of the hand and of the arm
    W = M['wrinkle']; bands = node('ShaderNodeTexWave', wave_type='BANDS', bands_direction='Y'); link(moved.outputs[0], bands.inputs['Vector']); bands.inputs['Scale'].default_value = math.pi / 10 / W['stepM']
    if 'bendOfStep01' in W:          # a joint's creases bend and are no bars: a line may stray by this share of a step, over lengths of bendM
        bands.inputs['Distortion'].default_value = W['bendOfStep01'] * TWO_PI; bands.inputs['Detail'].default_value = 1.0; bands.inputs['Detail Scale'].default_value = 1 / (W['bendM'] * bands.inputs['Scale'].default_value)
    wrinkle = calc('MULTIPLY', calc('SUBTRACT', 1.0, step(bands.outputs['Fac'], 0.0, W['wide01'])), knuckle)          # fine lines across a finger, on its knuckles
    if 'uneven01' in W:              # and a line is not of one strength: whole here, faint there, over lengths of breakM
        wrinkle = calc('MULTIPLY', wrinkle, calc('SUBTRACT', 1.0, calc('MULTIPLY', calc('SUBTRACT', 1.0, step(noise(W['breakM'], 1).outputs[0], W['breakFrom'], W['breakTo'])), W['uneven01'])))
    V = M['vein']; drawn = node('ShaderNodeVectorMath', operation='MULTIPLY'); link(moved.outputs[0], drawn.inputs[0]); drawn.inputs[1].default_value = (1.0, V['along'], 1.0)
    ways = node('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); link(drawn.outputs[0], ways.inputs['Vector']); ways.inputs['Scale'].default_value = 1 / V['cellM']
    vein = calc('MULTIPLY', calc('MULTIPLY', calc('SUBTRACT', 1.0, step(ways.outputs['Distance'], 0.0, V['wide01'])), step(noise(V['breakM'], 1).outputs[0], V['breakFrom'], V['breakTo'])),
                calc('MULTIPLY', calc('SUBTRACT', 1.0, step(at.outputs['Y'], m(V['fadeAt'][0]), m(V['fadeAt'][1]))), calc('SUBTRACT', 1.0, calc('MULTIPLY', under, V['lessUnder']))))
    height = calc('MINIMUM', 1.0, calc('MAXIMUM', 0.0, calc('ADD', calc('SUBTRACT', calc('SUBTRACT', height, calc('MULTIPLY', crease, M['crease']['deep'])), calc('MULTIPLY', wrinkle, M['wrinkle']['deep'])), calc('MULTIPLY', vein, V['rise']))))
    if 'nail' in M and 'nail' in pressed:          # the nail's plate: no pores and no furrows on it, so that it catches the light as one smooth face
        onNail = calc('MULTIPLY', of('nail'), M['nail']['smooth']); height = calc('ADD', calc('MULTIPLY', height, calc('SUBTRACT', 1.0, onNail)), calc('MULTIPLY', onNail, M['nail']['flat']))
    relief = calc('ADD', 1 - H['depth01'], calc('MULTIPLY', height, H['depth01']))       # the picture's height: the whole relief in the upper part of its range, so the look's bump stays a skin's
    C = K['colour']
    base = mix('MIX', calc('ADD', C['furrow01'], calc('MULTIPLY', height, 1 - C['furrow01'])), own['darkColour'], own['colour'])
    patch = step(noise(C['patchM'], 2).outputs[0], C['patchFrom'], C['patchTo'])
    toned = mix('MULTIPLY', 1.0, base, mix('MIX', patch, C['cooler'], C['warmer']))
    spots = node('ShaderNodeTexVoronoi', feature='F1'); link(place, spots.inputs['Vector']); spots.inputs['Scale'].default_value = 1 / C['markM']
    red = node('ShaderNodeSeparateColor'); link(spots.outputs['Color'], red.inputs[0])
    mark = calc('MULTIPLY', calc('SUBTRACT', 1.0, step(spots.outputs['Distance'], C['markSize'] * 0.5, C['markSize'])), calc('GREATER_THAN', red.outputs[0], 1 - C['markShare']))
    colour = mix('MULTIPLY', calc('MULTIPLY', mark, 1 - C['markTone']), toned, (C['markTone'],) * 3)
    wideTone = noise(M['mottle']['sizeM'], 1).outputs[0]
    colour = mix('MULTIPLY', 1.0, colour, mix('MIX', step(wideTone, M['mottle']['from'], M['mottle']['to']), M['mottle']['darker'], M['mottle']['paler']))
    F = M['flush']; colour = mix('MULTIPLY', 1.0, colour, mix('MIX', step(noise(F['sizeM'], 1).outputs[0], F['from'], F['to']), F['cooler'], F['redder']))          # wide, soft change in the ground itself
    if 'along' in M:          # a tint that comes in from the wrist to the elbow: the arm is not of one tone along its length
        G = M['along']; colour = mix('MULTIPLY', calc('MULTIPLY', calc('SUBTRACT', 1.0, step(at.outputs['Y'], m(G['at'][1]), m(G['at'][0]))), G['share']), colour, G['tint'])
    S = M['sun']; colour = mix('MULTIPLY', calc('MULTIPLY', step(faces.outputs['Z'], S['from'], S['to']), S['share']), colour, S['tint'])          # the back of the hand and of the arm, which the sun has browned
    colour = mix('MULTIPLY', calc('MULTIPLY', under, M['under']['share']), colour, M['under']['tint'])
    colour = mix('MULTIPLY', calc('MULTIPLY', hollow, M['hollow']['share']), colour, M['hollow']['tint'])
    colour = mix('MULTIPLY', calc('MULTIPLY', of('between'), M['between']['share']), colour, M['between']['tint'])          # the sides of two fingers that face each other
    colour = mix('MULTIPLY', calc('MULTIPLY', knuckle, M['knuckle']['share']), colour, M['knuckle']['tint'])
    if 'root' in M and 'root' in pressed: colour = mix('MULTIPLY', calc('MULTIPLY', of('root'), M['root']['share']), colour, M['root']['tint'])          # the skin drawn pale over the bone of a knuckle at a finger's root
    VT = V['tone']          # in the colour a vein is a wide soft shade under the skin, and up the arm it is gone: a mask of its own; the height keeps `vein` as it was
    veinTone = calc('MULTIPLY', calc('MULTIPLY', calc('MULTIPLY', calc('SUBTRACT', 1.0, step(ways.outputs['Distance'], 0.0, VT['wide01'])), step(noise(V['breakM'], 1).outputs[0], V['breakFrom'], V['breakTo'])),
                calc('MULTIPLY', calc('SUBTRACT', 1.0, step(at.outputs['Y'], m(V['fadeAt'][0]), m(V['fadeAt'][1]))), calc('SUBTRACT', 1.0, calc('MULTIPLY', under, V['lessUnder'])))),
                step(at.outputs['Y'], m(VT['armFadeAt'][1]), m(VT['armFadeAt'][0])))
    colour = mix('MULTIPLY', calc('MULTIPLY', veinTone, VT['share']), colour, VT['tint'])
    if 'armVein' in M and 'armVein' in pressed: colour = mix('MULTIPLY', calc('MULTIPLY', of('armVein'), M['armVein']['share']), colour, M['armVein']['tint'])          # a vein of the forearm showing through the skin
    def dots_of(way):          # one set of small round marks, each with a size of its own, none in rows: where a set names `patchM` they gather in patches that wide, and where it names `from` they lie on the arm behind that place alone
        dots = node('ShaderNodeTexVoronoi', feature='F1'); link(moved.outputs[0], dots.inputs['Vector']); dots.inputs['Scale'].default_value = 1 / way['cellM']
        lot = node('ShaderNodeSeparateColor'); link(dots.outputs['Color'], lot.inputs[0])
        reach = calc('ADD', way['size'][0], calc('MULTIPLY', lot.outputs[1], way['size'][1] - way['size'][0]))          # a mark's half width, as a share of its cell
        dot = calc('MULTIPLY', calc('MULTIPLY', calc('SUBTRACT', 1.0, step(calc('DIVIDE', dots.outputs['Distance'], reach), way['soft'], 1.0)), calc('GREATER_THAN', lot.outputs[0], 1 - way['drawn'])),
                   calc('SUBTRACT', 1.0, calc('MULTIPLY', under, way['lessUnder'])))
        if 'patchM' in way: dot = calc('MULTIPLY', dot, step(noise(way['patchM'], 1).outputs[0], way['patchAt'][0], way['patchAt'][1]))
        if 'from' in way: dot = calc('MULTIPLY', dot, calc('SUBTRACT', 1.0, step(at.outputs['Y'], m(way['from'][1]), m(way['from'][0]))))
        return calc('MULTIPLY', dot, way['share'])
    for name in ('freckle', 'spatter'):          # the skin's own small darker marks (freckles the sun has drawn, larger spots, a few moles), then what the swamp has left on the arm (dried specks of mud)
        for way in M.get(name, {}).get('sets', []): colour = mix('MULTIPLY', dots_of(way), colour, way['tint'])
    R = M['hair']
    def hairs_of(way, G=None):          # one set of hairs (G: the rows its cells are read from, the fine set's where none is given): every hair of it lies at the set's turn and is as long as the set says; which are drawn and how strong each is, is the cell's own
        G = G or R
        turned = node('ShaderNodeVectorRotate', rotation_type='Z_AXIS'); link(moved.outputs[0], turned.inputs['Vector']); turned.inputs['Angle'].default_value = math.radians(way['turnDeg'])
        drawnOut = node('ShaderNodeVectorMath', operation='MULTIPLY'); link(turned.outputs[0], drawnOut.inputs[0]); drawnOut.inputs[1].default_value = (1.0, G['acrossM'] / (G['alongM'] * way['long01']), 1.0)
        hairs = node('ShaderNodeTexVoronoi', feature='F1'); link(drawnOut.outputs[0], hairs.inputs['Vector']); hairs.inputs['Scale'].default_value = 1 / G['acrossM']
        some = node('ShaderNodeSeparateColor'); link(hairs.outputs['Color'], some.inputs[0])
        strong = calc('ADD', R['least'], calc('MULTIPLY', some.outputs[1], 1 - R['least']))
        return calc('MULTIPLY', calc('MULTIPLY', calc('SUBTRACT', 1.0, step(hairs.outputs['Distance'], G['wide01'] * 0.5, G['wide01'])), calc('GREATER_THAN', some.outputs[0], 1 - way['drawn'])), strong)
    if 'scratch' in M:          # a few thin lines across the forearm, as vines and thorns leave them: read by the keys of the arm's hairs, drawn under the hairs
        X = M['scratch']
        torn = hairs_of(X['sets'][0], X)
        for way in X['sets'][1:]: torn = calc('MAXIMUM', torn, hairs_of(way, X))
        torn = calc('MULTIPLY', torn, calc('SUBTRACT', 1.0, step(at.outputs['Y'], m(X['from'][1]), m(X['from'][0]))))
        colour = mix('MULTIPLY', calc('MULTIPLY', torn, X['share']), colour, X['tint'])
    hair = hairs_of(R['sets'][0])
    for way in R['sets'][1:]: hair = calc('MAXIMUM', hair, hairs_of(way))
    thick = calc('ADD', R['thinnest'], calc('MULTIPLY', step(noise(R['thickM'], 1).outputs[0], R['thickFrom'], R['thickTo']), 1 - R['thinnest']))
    hair = calc('MULTIPLY', calc('MULTIPLY', hair, thick),
                calc('MULTIPLY', calc('SUBTRACT', 1.0, step(at.outputs['Y'], m(R['fadeAt'][0]), m(R['fadeAt'][1]))), calc('SUBTRACT', 1.0, under)))          # short hairs along the arm, on its back and its sides, none on the palm's side
    colour = mix('MULTIPLY', calc('MULTIPLY', hair, R['share']), colour, R['tint'])
    if 'arm' in R:          # the forearm's coarser hairs, drawn over the fine ones behind the wrist alone: wide enough to stand in a frame from his own eyes
        A = R['arm']
        coarse = hairs_of(A['sets'][0], A)
        for way in A['sets'][1:]: coarse = calc('MAXIMUM', coarse, hairs_of(way, A))
        coarse = calc('MULTIPLY', calc('MULTIPLY', coarse, thick),
                      calc('MULTIPLY', calc('SUBTRACT', 1.0, step(at.outputs['Y'], m(A['from'][1]), m(A['from'][0]))), calc('SUBTRACT', 1.0, under)))
        colour = mix('MULTIPLY', calc('MULTIPLY', coarse, A['share']), colour, A['tint'])
    colour = mix('MULTIPLY', calc('MINIMUM', 1.0, calc('ADD', calc('MULTIPLY', crease, M['crease']['share']), calc('MULTIPLY', wrinkle, M['wrinkle']['share']))), colour, M['crease']['tint'])
    if 'nail' in M and 'nail' in pressed: colour = mix('MULTIPLY', calc('MULTIPLY', of('nail'), M['nail']['share']), colour, M['nail']['tint'])          # the nail: paler and pinker than the skin round it
    for name in ('nailMoon', 'nailSheen', 'nailTip'):          # the half-moon at the nail's root and its pale free edge
        if name in M and name in pressed: colour = mix('MULTIPLY', calc('MULTIPLY', of(name), M[name]['share']), colour, M[name]['tint'])
    colour = mix('MULTIPLY', 1.0, colour, K['colour']['overAll'])          # the sheet's mean colour held where it was before the marks changed
    glow = node('ShaderNodeEmission'); link(glow.outputs[0], outn.inputs['Surface'])
    bpy.ops.object.select_all(action='DESELECT'); hand.select_set(True); bpy.context.view_layer.objects.active = hand
    os.makedirs(folder, exist_ok=True); row = {'material': P['material'], 'sizePx': px, 'lighterPx': K.get('lighterPx', {}), 'bytes': {}, 'reads': K['reads']}
    for kind, sock, space in (('colour', colour, 'sRGB'), ('height', relief, 'Non-Color')):
        img = bpy.data.images.new(P['material'] + '.' + kind, px, px, alpha=False); img.colorspace_settings.name = space
        t = node('ShaderNodeTexImage'); t.image = img; N.active = t
        link(sock, glow.inputs['Color']); bpy.ops.object.bake(type='EMIT')
        file = '%s.%s.png' % (P['material'], kind); img.filepath_raw = os.path.join(os.path.abspath(folder), file); img.file_format = 'PNG'; img.save()
        row[kind] = file; row['bytes'][kind] = os.path.getsize(img.filepath_raw)
    link(was, outn.inputs['Surface'])
    for n in made: N.remove(n)
    for name in pressed: hand.data.attributes.remove(hand.data.attributes['sheet_' + name])
    return row

def normal_map(hand, fine, folder):
    """The relief that folding the triangles away takes out of the skin, kept as a normal map inside the file: the
    fine skin, as the relief was pressed into it, read onto the folded skin's own unwrapping in the frame of its
    tangents. A place where the fine skin is not found within reach keeps the folded skin's own normal."""
    N = P['detail']['normalMap']; tier = flag('tier'); T = dict(N, **N.get('tiers', {}).get(tier, {})) if tier else N
    size = int(flag('normal-px', T['sizePx']))
    scene = bpy.context.scene; scene.render.engine = 'CYCLES'; scene.cycles.device = 'CPU'; scene.cycles.samples = T['samples']
    scene.cycles.use_denoising = False; scene.cycles.seed = 0; scene.render.threads_mode = 'FIXED'; scene.render.threads = 1
    img = bpy.data.images.new(N['name'], size, size, alpha=False); img.colorspace_settings.name = 'Non-Color'
    img.generated_color = (0.5, 0.5, 1.0, 1.0)
    mat = hand.data.materials[0]; nodes = mat.node_tree.nodes; links = mat.node_tree.links
    tex = nodes.new('ShaderNodeTexImage'); tex.image = img; nodes.active = tex
    for o in scene.objects: o.select_set(False)
    fine.select_set(True); hand.select_set(True); bpy.context.view_layer.objects.active = hand
    bpy.ops.object.bake(type='NORMAL', use_selected_to_active=True, use_clear=False, cage_extrusion=m(T['cage']), max_ray_distance=m(T['ray']), margin=T['marginPx'], normal_space='TANGENT')
    os.makedirs(folder, exist_ok=True); img.filepath_raw = os.path.join(folder, 'hand-%s.%s.png' % (SIDE, N['name'])); img.file_format = 'PNG'; img.save()
    bsdf = nodes['Principled BSDF']; nm = nodes.new('ShaderNodeNormalMap')
    links.new(tex.outputs['Color'], nm.inputs['Color']); links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
    bpy.data.meshes.remove(fine.data)
    return {'name': N['name'], 'sizePx': size, 'file': os.path.basename(img.filepath_raw)}

# ---- the skeleton --------------------------------------------------------------------------------------------

def bone_list(CH):
    """name, parent, head, tail, up: wrist is the bone of the forearm's stub and turns at the wrist."""
    mid = CH['middle']; stub = m(P['forearm']['stations'][-1]['along'])
    out = [('palm', None, Vector((0, 0, 0)), Vector((0, mid.base.y, 0)), Z),
           ('wrist', 'palm', Vector((0, 0, 0)), Vector((0, stub, 0)), Z)]
    E = P['forearm'].get('elbow')      # the elbow: the forearm's bone carries the skin from the wrist to it, the upper arm's bone the skin behind it, and turns about it
    if E: out.append(('upper', 'wrist', Vector((m(arm_at('across', E['along'])), m(E['along']), m(arm_at('up', E['along'])))), Vector((0, stub, 0)), Z))
    for name, c in CH.items():
        parent = 'palm'
        for i in range(3):
            head = c.base + c.dir * c.joints[i]; tail = head + c.dir * c.bones[i]
            out.append(('%s_%d' % (name, i + 1), parent, head, tail, c.up)); parent = out[-1][0]
    return out

def build_skeleton(bones):
    arm = bpy.data.armatures.new('hand-skeleton'); ob = bpy.data.objects.new('hand-skeleton', arm)
    bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.mode_set(mode='EDIT')
    for name, parent, head, tail, up in bones:
        b = arm.edit_bones.new(name); b.head, b.tail = head, tail; b.align_roll(up)
        if parent: b.parent = arm.edit_bones[parent]; b.use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT')
    return ob

def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def weigh(hand, CH, bones):
    names = [b[0] for b in bones]; col = {n: i for i, n in enumerate(names)}
    n = len(hand.data.vertices); co = np.empty(n * 3); hand.data.vertices.foreach_get('co', co); co = co.reshape(n, 3)
    W = np.zeros((n, len(names)))
    h = m(P['wristBlend']); wp = sstep(-h, h, co[:, 1])
    body = np.zeros((n, len(names))); body[:, col['palm']] = wp; body[:, col['wrist']] = 1 - wp
    E = P['forearm'].get('elbow')
    if E:       # across the elbow the skin goes over from the forearm's bone to the upper arm's
        over = sstep(m(-E['along'] - E['blend']), m(-E['along'] + E['blend']), -co[:, 1])
        body[:, col['upper']] = (1 - wp) * over; body[:, col['wrist']] = (1 - wp) * (1 - over)
    def along(c):
        rel = co - np.array(c.base); s = rel @ np.array(c.dir)
        r = np.linalg.norm(rel - np.outer(s, np.array(c.dir)), axis=1)
        dn = r / c.half_width(np.clip(s, 0, c.long))
        dn = np.where(s > c.long + c.cap, 99.0, dn)
        return s, dn
    def chain_weights(c, s, share):
        hb = c.spec['blendOfWidth01']
        b1 = sstep(c.joints[1] - hb * c.widths[1], c.joints[1] + hb * c.widths[1], s)
        b2 = sstep(c.joints[2] - hb * c.widths[2], c.joints[2] + hb * c.widths[2], s)
        out = np.zeros((n, len(names)))
        out[:, col[c.name + '_1']] = share * (1 - b1); out[:, col[c.name + '_2']] = share * b1 * (1 - b2); out[:, col[c.name + '_3']] = share * b2
        return out
    fingers = [c for k, c in CH.items() if k != 'thumb']
    sd = [along(c) for c in fingers]
    dns = np.stack([np.where(s > -m(c.spec['rootBlend']), dn, 99.0) for c, (s, dn) in zip(fingers, sd)], axis=1)
    near = dns.min(axis=1, keepdims=True)
    aff = np.clip(1 - (dns - near) / 0.12, 0, 1); aff /= aff.sum(axis=1, keepdims=True)
    taken = np.zeros(n)
    for i, c in enumerate(fingers):
        s, dn = sd[i]; rb = m(c.spec['rootBlend'])
        lean = np.clip(((co - np.array(c.base)) @ np.array(c.up)) / float(c.half_thick(0.0)), 0, 1) * rb * c.spec.get('rootLean', 0.0)       # on the back the skin over the knuckle stays with the palm, so the bone's head stands out of a shut hand; the palm's side folds where it did
        share = aff[:, i] * sstep(-rb, rb, s - lean) * (1 - sstep(1.5, 2.1, dn))
        W += chain_weights(c, s, share); taken += share
    W += body * (1 - taken)[:, None]
    c = CH['thumb']; s, dn = along(c); rb = m(c.spec['rootBlend'])
    reach = 1.9 + (P['web']['reach'] - 1.9) * (1 - sstep(c.joints[1] * 0.7, c.joints[1] * 1.1, s))       # the web goes with the thumb's first bone and fades toward the palm
    ra = c.spec.get('rootAlong')      # along the thumb's first bone the skin goes over from the palm to the thumb over this length, so the ball of the thumb turns with it and is not wrung where the thumb shuts
    share = (sstep(m(ra[0]), m(ra[1]), s) if ra else sstep(-rb * 0.3, rb, s)) * (1 - sstep(1.25, reach, dn))
    E = c.spec.get('shareEven')       # on the back of the hand the thumb's share is evened over the skin's edges, so the web swells and does not stand as a point when the thumb shuts
    if E and E['times']:
        ed = np.empty(len(hand.data.edges) * 2, dtype=np.int32); hand.data.edges.foreach_get('vertices', ed); ed = ed.reshape(-1, 2)
        deg = np.maximum(np.bincount(ed.ravel(), minlength=n), 1); even = share.copy()
        for _ in range(E['times']):
            acc = np.zeros(n); np.add.at(acc, ed[:, 0], even[ed[:, 1]]); np.add.at(acc, ed[:, 1], even[ed[:, 0]])
            even = (even + acc / deg) / 2
        k = sstep(m(E['up'][0]), m(E['up'][1]), co[:, 2]); share = share * (1 - k) + even * k
    W = W * (1 - share)[:, None] + chain_weights(c, s, share)
    order = np.argsort(-W, axis=1)[:, :4]
    top = np.take_along_axis(W, order, axis=1); top[top < 0.004] = 0; top /= top.sum(axis=1, keepdims=True)
    groups = [hand.vertex_groups.new(name=nm) for nm in names]
    for g in range(len(names)):
        for k in range(4):
            idx = np.nonzero((order[:, k] == g) & (top[:, k] > 0))[0]
            for i in idx: groups[g].add([int(i)], float(top[i, k]), 'REPLACE')
    return co

# ---- poses ---------------------------------------------------------------------------------------------------

def turn(splay_deg, flex_deg): return Quaternion(Z, rad(splay_deg)) @ Quaternion(X, -rad(flex_deg))

def rod(CH):
    """The grip the closed hand is shut round: a rod of the config's grip, lying across the palm."""
    G = P['grip']; r = GRIP[0] / 2; a = Quaternion(Z, -rad(G['yawDeg'])) @ X
    thick = np.interp(m(G['along']), [m(s['along']) for s in P['palm']['stations']], [m(s['halfThick']) for s in P['palm']['stations']])
    c = Vector((m(G['across']), m(G['along']), -(float(thick) + r - m(G['sinkIntoPalm']))))
    return c, a.normalized(), r

def close_on(c, splay, centre, axis, radius, C, rest=None, first=0):
    """Bends one finger joint after joint until each bone lies on the rod. Returns the three bends in degrees."""
    rest = rest or Matrix((c.side, c.dir, c.up)).transposed()
    flex = [0.0, 0.0, 0.0]
    def touches(j):
        M = rest; head = c.base
        for i in range(j + 1):
            M = M @ turn(splay if i == 0 else 0.0, flex[i]).to_matrix()
            tail = head + M @ Vector((0, c.bones[i], 0))
            if i == j:
                for k in (0.3, 0.5, 0.7, 0.9, 1.0):
                    p = head.lerp(tail, k); rel = p - centre; d = (rel - axis * rel.dot(axis)).length
                    if d <= radius + float(c.half_thick(c.joints[i] + c.bones[i] * k)) - m(C['press']): return True
            head = tail
        return False
    for j in range(first, 3):
        while flex[j] < C['limitsDeg'][j] and not touches(j): flex[j] += C['stepDeg']
    return flex

def pose_angles(CH, name):
    C = P['poses'][name]
    if C.get('as'):       # a pose that is another one but for the fingers it states itself (the hook: the shut hand with the forefinger bent to carry a ring of wire)
        out = pose_angles(CH, C['as']); out['fingers'].update({k: dict(f) for k, f in C['fingers'].items()})
        if C.get('thumb'): out['thumb'] = dict(C['thumb'])      # and but for the thumb, where it states it: laid beside the hooked finger, out from under the fist
        return out
    out = {'fingers': {}, 'thumb': dict(C['thumb']), 'wrist': C['wrist']}
    if C.get('round') == 'grip':
        centre, axis, radius = rod(CH)
        for k, c in CH.items():
            if k == 'thumb': continue
            splay = C['fingersSplayToDeg'] - P['fingers']['each'][k]['splayDeg']
            out['fingers'][k] = {'splayDeg': splay, 'flexDeg': close_on(c, splay, centre, axis, radius, C)}
        c = CH['thumb']; d, up = thumb_frame(C['thumb'])       # the thumb lies over the fingers that lie on the rod
        bends = close_on(c, 0.0, centre, axis, radius + m(C['thumbOverFingers']), C, Matrix((d.cross(up), d, up)).transposed(), 1)
        if not C.get('thumbStated'): out['thumb']['flexDeg'] = [min(bends[1], C['thumbLimitsDeg'][0]), min(bends[2], C['thumbLimitsDeg'][1])]
    else: out['fingers'] = C['fingers']
    return out

def set_pose(skeleton, A):
    pb = skeleton.pose.bones
    for b in pb: b.rotation_mode = 'QUATERNION'; b.rotation_quaternion = Quaternion()
    for k, f in A['fingers'].items():
        pb[k + '_1'].rotation_quaternion = turn(f['splayDeg'], f['flexDeg'][0])
        pb[k + '_2'].rotation_quaternion = turn(0, f['flexDeg'][1]); pb[k + '_3'].rotation_quaternion = turn(0, f['flexDeg'][2])
    t = A['thumb']; d, up = thumb_frame(t)     # the thumb's free base: set whole, by its three angles in the hand's axes
    rest = skeleton.data.bones['thumb_1'].matrix_local.to_3x3()
    pb['thumb_1'].rotation_quaternion = (rest.inverted() @ Matrix((d.cross(up), d, up)).transposed()).to_quaternion()
    pb['thumb_2'].rotation_quaternion = turn(0, t['flexDeg'][0]); pb['thumb_3'].rotation_quaternion = turn(0, t['flexDeg'][1])
    w = A['wrist']; pb['wrist'].rotation_quaternion = Quaternion(Z, rad(w[1])) @ Quaternion(X, -rad(w[0]))
    bpy.context.view_layer.update()

# ---- working renders: plain views of the shape ---------------------------------------------------------------

def aim(ob, eye, target, up):
    f = (target - eye).normalized(); r = f.cross(up).normalized(); u = r.cross(f)
    M = Matrix((r, u, -f)).transposed().to_4x4(); M.translation = eye; ob.matrix_world = M

def stage():
    R = P['render']; sc = bpy.context.scene
    cam = bpy.data.cameras.new('view'); cam.sensor_fit = 'VERTICAL'; cam.clip_start = 0.01
    co = bpy.data.objects.new('view', cam); sc.collection.objects.link(co); sc.camera = co
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = R['sunStrength']; sun.angle = rad(R['sunWideDeg'])
    so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so)
    world = bpy.data.worlds.new('sky'); world.use_nodes = True; sc.world = world
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (*R['skyColour'], 1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = R['sky']
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(flag('samples', R['samples'])); sc.cycles.use_denoising = True
    sc.render.image_settings.file_format = 'PNG'; sc.view_settings.view_transform = 'Standard'
    return co, so

def shoot(co, so, view, png):
    R = P['render']; v = R['views'][view]; sc = bpy.context.scene
    target = V(v.get('target', R['target'])); up = Vector(v['up'])
    if v.get('eye'):       # the walker's own eye, as the config places the hand before it, looking at the hand
        side = at(P['config']['eyeSide']) * (1 if SIDE == 'right' else -1)
        eye = Vector((-side, -at(P['config']['eyeNear']), at(P['config']['eyeDown'])))
        co.data.angle_y = rad(v.get('fovDeg', at(P['config']['fov'])))       # narrowed to the hand where the view says so
    else:
        eye = target + Vector(v['from']).normalized() * m(v.get('distance', R['distance'])); co.data.angle_y = rad(v.get('fovDeg', R['fovDeg']))
    aim(co, eye, target, up)
    tilt = R['sunFromViewDeg']
    so.matrix_world = co.matrix_world @ Matrix.Rotation(rad(tilt[1]), 4, 'Y') @ Matrix.Rotation(rad(tilt[0]), 4, 'X')
    sc.render.resolution_x = R['height'] * 16 // 9 if v.get('wide') else R['width']
    sc.render.resolution_y = R['height']; sc.render.resolution_percentage = 100
    sc.render.filepath = os.path.abspath(png)
    bpy.ops.render.render(write_still=True)

def show_rod(CH):
    centre, axis, radius = rod(CH)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=radius, depth=GRIP[2] * P['grip']['shownLong01'], location=centre)
    ob = bpy.context.active_object; ob.name = 'grip'
    ob.rotation_mode = 'QUATERNION'; ob.rotation_quaternion = Z.rotation_difference(axis)
    mat = bpy.data.materials.new('grip'); mat.use_nodes = True
    mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*P['render']['rod'], 1)
    ob.data.materials.append(mat); bpy.ops.object.shade_smooth()
    return ob

# ---- the file ------------------------------------------------------------------------------------------------

def nodes_of(file):
    """The turn and the place of every named node of a .glb, in its parent's frame, as the file holds them."""
    raw = open(file, 'rb').read(); n = int.from_bytes(raw[12:16], 'little'); doc = json.loads(raw[20:20 + n])
    return {nd['name']: {'q': nd.get('rotation', [0, 0, 0, 1]), 'p': nd.get('translation', [0, 0, 0])} for nd in doc['nodes'] if 'name' in nd}

def write_glb(hand, skeleton, file, at_rest):
    bpy.ops.object.select_all(action='DESELECT'); hand.select_set(True); skeleton.select_set(True)
    bpy.context.view_layer.objects.active = skeleton
    bpy.ops.export_scene.gltf(filepath=file, export_format='GLB', use_selection=True, export_yup=True, export_apply=False, export_tangents=True, export_attributes=True, export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_active_vertex_color_when_no_material=True,
                              export_skins=True, export_extras=False, export_animations=False, export_cameras=False, export_lights=False,
                              export_rest_position_armature=at_rest)

def export(hand, skeleton, folder, record):
    os.makedirs(folder, exist_ok=True); name = 'hand-' + SIDE
    names = [b.name for b in skeleton.pose.bones]; record['turns'] = {}; tmp = os.path.join(folder, name + '.pose.glb')
    for pose, angles in record['poses'].items():       # each pose as the turns a node of the file takes, read back from a posed file
        set_pose(skeleton, angles); write_glb(hand, skeleton, tmp, False); got = nodes_of(tmp)
        record['turns'][pose] = {k: got[k]['q'] for k in names}
    os.remove(tmp)
    for b in skeleton.pose.bones: b.rotation_quaternion = Quaternion()
    bpy.context.view_layer.update()
    file = os.path.join(folder, name + '.glb'); write_glb(hand, skeleton, file, True)
    rest = nodes_of(file); record['rest'] = {k: rest[k] for k in names}
    record['file'] = name + '.glb'; record['bytes'] = os.path.getsize(file)
    json.dump(record, open(os.path.join(folder, name + '.nodes.json'), 'w'), indent=1)

def main():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    CH = chains(); hand = build_skin(CH); bones = bone_list(CH)
    crease, nail, knuckle, between = detail(hand, CH); low, mean_blue, hollow = masks(hand, crease, nail); made_tone = tone(hand, crease, nail, knuckle, hollow, between); made_thin = thinness(hand)
    fine = None
    N = P['detail']['normalMap']; made = dict(N, **N.get('tiers', {}).get(flag('tier'), {})).get('made', False)       # the table says which file of the take keeps one (`made`, a tier's own under `tiers`)
    if flag('normal-map', '1' if made else '0') == '1' and flag('out'):       # `--normal-map 1` or `0` on the line overrules the table, for a trial
        fine = bpy.data.objects.new('hand-fine', hand.data.copy()); bpy.context.scene.collection.objects.link(fine)
    laid = unwrap(hand)
    made_sheet = sheet(hand, flag('out'), {'crease': crease, 'knuckle': knuckle, 'hollow': hollow, 'between': between, 'nail': nail, 'nailTip': TIP['nail'], 'nailMoon': TIP['moon'], 'nailSheen': TIP['sheen'], 'root': TIP['root'], 'armVein': TIP['armVein']}) if flag('out') and not flag('tier') and flag('sheet', '1') != '0' else None    # one sheet for every file of the hand: the full take makes it
    thin(hand); laid['fill01'] = filled(hand.data)[0]
    made_normal = normal_map(hand, fine, flag('out')) if fine else None
    skeleton = build_skeleton(bones); co = weigh(hand, CH, bones)
    mod = hand.modifiers.new('skeleton', 'ARMATURE'); mod.object = skeleton; hand.parent = skeleton
    hand.data.calc_loop_triangles()
    lo, hi = co.min(axis=0), co.max(axis=0); front = co[co[:, 1] >= 0]
    record = {'unit': 'hands', 'side': SIDE, 'vertices': len(hand.data.vertices), 'triangles': len(hand.data.loop_triangles),
              'boxM': {'across': [float(lo[0]), float(hi[0])], 'along': [float(lo[1]), float(hi[1])], 'up': [float(lo[2]), float(hi[2])]},
              'handBoxM': [float(front[:, 0].max() - front[:, 0].min()), float(front[:, 2].max() - front[:, 2].min()), float(front[:, 1].max())],
              'bones': [{'name': n, 'parent': p, 'head': [h.x, h.z, -h.y], 'tail': [t.x, t.z, -t.y]} for n, p, h, t, u in bones],
              'poses': {k: pose_angles(CH, k) for k in P['poses']}}
    # The grip the closed hand is shut round, in the file's own frame: the code that draws the hand lays a held thing's grip on it.
    gc, ga, gr = rod(CH)
    record['grip'] = {'centre': [gc.x, gc.z, -gc.y], 'axis': [ga.x, ga.z, -ga.y], 'radiusM': gr,
                      'note': 'In the frame of the file (the wrist at its origin, the fingers toward -z, the back of the hand up): the middle of the rod the closed pose is shut round, the way it runs toward the little finger\'s side, and its radius.'}
    hooks = [k for k, C in P['poses'].items() if C.get('hook')]       # the pose in which one finger is bent to a hook that carries a ring of wire: handin.py finds the hollow of that finger on the skin
    if hooks: record['hook'] = {'pose': hooks[0], 'as': P['poses'][hooks[0]]['as'], 'finger': P['poses'][hooks[0]]['hook']}
    record['masks'] = {'attribute': 'COLOR_0', 'red': 'moss, 0', 'green': "wet, 0 but on the nail's plate (smoother there)" if P['detail']['mask'].get('nailGloss') else 'wet, 0', 'blue': 'open', 'blueLeast': low, 'blueMean': mean_blue}
    if made_normal: record['normalMap'] = made_normal
    record['unwrap'] = dict(laid, note='TEXCOORD_0 as this file holds it: the share of the sheet\'s square its faces fill, and the least and the most of its places before the triangles were folded away.')
    if made_sheet: record['sheet'] = made_sheet
    record['thin'] = dict(made_thin, note='As the bake made it on the fine skin, before its triangles were folded away: 0 thick, 1 thin.')
    record['tone'] = dict(made_tone, note='As the bake made it on the fine skin, before its triangles were folded away; handin.py reads it back out of each file.')
    print('HAND', json.dumps({k: record[k] for k in ('vertices', 'triangles', 'boxM', 'handBoxM', 'masks', 'tone', 'unwrap')}))
    print('POSES', json.dumps(record['poses']))
    shots = flag('render')
    if shots:
        os.makedirs(shots, exist_ok=True); cam, sun = stage(); grip = None
        for pose in flag('poses', ','.join(P['poses'])).split(','):
            set_pose(skeleton, record['poses'][pose])
            if P['poses'][pose].get('round') == 'grip' and grip is None: grip = show_rod(CH)
            if grip: grip.hide_render = P['poses'][pose].get('round') != 'grip'
            for view in flag('views', ','.join(P['render']['views'])).split(','):
                shoot(cam, sun, view, os.path.join(shots, '%s-%s-%s.png' % (SIDE, pose, view)))
    if flag('out'): export(hand, skeleton, flag('out'), record)

main()
