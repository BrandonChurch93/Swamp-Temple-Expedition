# Builds the stone and the roots of the unit whose folder this file lies in, from world/layout.json and config/showcase.json,
# and writes it as binary glTF (kit/03-METHOD.md, The places; kit/06-ASSETS.md, Built assets: the script is the recipe).
#   blender -b --python pipeline/blender/<unit>/build.py -- --out <folder> [--render <png>] [--view <view of the config>]
# Lives only on the bake branch: it imports bpy. What it writes goes onto the unit's branch with this branch and commit named.
# The frame of world/layout.json is +y up, -z into the site; Blender's is +z up: a point (x, y, z) stands at (x, -z, y).
# Every solid of the layout keeps its box: the blocks fill it and none stands outside it. A hole of the layout (kind void) is left open.
# A root solid of the layout is filled with roots as they stand uncut; what a hand does to them is the unit's system's, not this file's.
import bpy, hashlib, json, math, os, random, re, sys
from mathutils import Quaternion, Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
UNIT = os.path.basename(HERE)
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def flag(name, default=None):
    return ARGS[ARGS.index('--' + name) + 1] if '--' + name in ARGS else default

CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
LAY = json.load(open(os.path.join(ROOT, CFG['world']['layout']['path']), encoding='utf8'))
INV = json.load(open(os.path.join(ROOT, CFG['world']['inventory']['path']), encoding='utf8'))
SH = json.load(open(flag('shapes') or os.path.join(HERE, 'shapes.json'), encoding='utf8'))
if flag('lips') == 'layout' and 'torrents' in SH:   # the escape's take 26 (Dec 7, 2026): the torrents' water as the shapes have it, at the lips the layout names (the keys of torrents.atTheLayoutsLips laid over the torrents' own), and no great stone: the set for the main line until the lead's addendum (the deputy's notes n3063 and n3069); without the flag the bytes as before
    SH['torrents'] = {**SH['torrents'], **SH['torrents']['atTheLayoutsLips']}; SH.pop('greatStone', None)
SEED = CFG['seed']
LOOK_FILE = json.load(open(os.path.join(ROOT, CFG['look']['file']), encoding='utf8'))   # read for the working look alone: the moss colour the look lays on the page
AREA = [a for a in LAY['areas'] if a.get('unit') == UNIT][0]
INV_AREA = [a for a in INV['areas'] if str(a.get('id', a.get('area'))) == str(AREA.get('id', AREA.get('area')))][0]
SUN = Vector(LAY['sun']['on_arrival']['direction_to_sun'])
ST = SH['stone']
if AREA.get('floor_y') is None and ST.get('floorOfUnit'): AREA['floor_y'] = [a for a in LAY['areas'] if a.get('unit') == ST['floorOfUnit']][0]['floor_y']   # an area with no floor of its own (the escape runs over other units' floors): its stone stands over the floor of the unit its shapes name
TIER = {}   # the set that is being built: how its shapes are cut (shapes.json, `tiers`). The things and their places are the same in every set.
THIN = {'seen': 0}   # how many thin strands the set has met: where a set merges them, it keeps one of so many, thicker

def rng_for(name): return random.Random(f'{SEED}:{UNIT}:{name}')
def lerp(a, b, t): return a + (b - a) * t
def slug(name):
    s = ''.join(c.lower() if c.isalnum() else '-' for c in name)
    while '--' in s: s = s.replace('--', '-')
    return s.strip('-')

class Shape:
    """The triangles of one material of one part, gathered in the layout's frame."""
    def __init__(self): self.v, self.f, self.uv, self.col, self.tint, self.along, self.flow = [], [], [], [], [], [], []   # along: where a shape gives it, the way the thing runs at each point, in the layout's frame (`_ALONG`: the look lays its grain or its streaks along it); tint: where a shape gives it, how far each point wears the surface's second tint (`_TINT`)
    def add(self, V, F, UV, C=None):
        base = len(self.v); self.v += V; self.uv += UV; self.col += C if C is not None else [OPEN] * len(V)
        self.f += [[base + i for i in f] for f in F]

OPEN = (0.0, 0.0, 1.0)  # the look's masks of a corner where no moss and no wet gather and the skin lies open (src/core/draw.ts: red moss, green wet, blue open)
PAVING = []  # each stone of the paving as laid, (lo, hi): what lies on the floor lies on its stone
WALL_STONES = {}  # each wall's stones as laid, by the wall's name: (lo, hi, the axis of its thickness, the sign of its seen side): what grows in the joints of a wall follows them (build_wall_growth, jointRoots)
PARTS = {}  # part id -> material name -> Shape
RUINED = {}  # the heart's take 21: of each wall whose top is broken away (stone.wall.ruin), the stones left out, as (least along the wall, most along it, the top that is left there), in the wall's own square frame: what grows on the wall's top lies on what is left (build_wall_growth)
RIM_STONES = []  # the stones of a rim laid round, as (lo, hi) of each as it is laid: the roots through that hole hang clear of them (build_hole_roots)
NODES = {}  # a node of a file in pieces, by its key "<part>#<piece>@<node>": its name in the file, where it rests (p; q as a turn), the point its shapes are built about (pivot), how it moves
STOUT_STARTS = []  # where each stout root of the wall growth begins, and how thick: the roof tree's roots over the top come down to these (build_top_roots)
DRESSING = []  # the parts that are dressing and no thing of the layout: part id, name, the layout's solid each lies against
def shape(part, material): return PARTS.setdefault(part, {}).setdefault(material, Shape())

def box_of(s): return [s['centre'][i] - s['size'][i] / 2 for i in range(3)], [s['centre'][i] + s['size'][i] / 2 for i in range(3)]
VOIDS = [box_of(s) for s in AREA['solids'] if s['kind'] == 'void']
MID = [(AREA['bounds']['min'][a] + AREA['bounds']['max'][a]) / 2 for a in range(3)]

def without(lo, hi, vlo, vhi):
    """A box less a hole of the layout: the pieces that are left."""
    if any(vhi[a] <= lo[a] or vlo[a] >= hi[a] for a in range(3)): return [(lo, hi)]
    out, lo, hi = [], list(lo), list(hi)
    for a in range(3):
        if vlo[a] > lo[a]: h = list(hi); h[a] = vlo[a]; out.append((list(lo), h)); lo[a] = vlo[a]
        if vhi[a] < hi[a]: l = list(lo); l[a] = vhi[a]; out.append((l, list(hi))); hi[a] = vhi[a]
    return out

def cuts(a0, a1, between, rng, first=None):
    """Where the joints fall along a length: steps drawn from a range, the last one taking what is left."""
    at, p = [a0], a0 + (first if first is not None else rng.uniform(*between))
    while a1 - p > between[0] * 0.75: at.append(p); p += rng.uniform(*between)
    return at + [a1]

def ticks(h, r, cell):
    """The points along one edge of a face: the two ends, the two lines where the worn edge begins, and even steps between."""
    n = max(1, round((2 * (h - r)) / cell)); inner = [-(h - r) + 2 * (h - r) * i / n for i in range(n + 1)]
    return [-h] + inner + [h]

def axis_up(axis): return 1                                                                # of a carved face's two ways, the one that is up: y, for a face of a wall

def cut_in(nb, nd, kind, cross):
    """The hall's take 64 (the deputy's note n4881 of Dec 13, 2026, the lead's ruling CCC1: "the paint's outline cut into the stone's net"): the faces of a carved
    face's net of `nb` by `nd` points (point i, j is the number i * nd + j) with the cut's own lines laid into it. `kind` says of each point where it lies:
    0 on the face (no cut), 1 on a cut's wall, 2 on a cut's floor. A square whose four corners are of one kind stays one face of four corners. Every other square
    is split along its diagonal, and each of its two triangles along the line where the wall leaves the face (line 0) and the line where it meets the floor
    (line 1): `cross(p, q, line)` gives the number of the point where that line crosses the edge from p to q, the same point for both squares that share the edge,
    so the net stays closed. What comes back: the faces, as lists of point numbers, turned as the net's squares are. Plain numbers in, plain numbers out."""
    out = []
    for i in range(nb - 1):
        for j in range(nd - 1):
            k = (i * nd + j, (i + 1) * nd + j, (i + 1) * nd + j + 1, i * nd + j + 1)
            if len({kind[x] for x in k}) == 1: out.append(list(k)); continue
            for tri in ((k[0], k[1], k[2]), (k[0], k[2], k[3])): cut_tri(tri, kind, cross, out)
    return out

def cut_tri(tri, kind, cross, out):
    """One triangle of a carved face's net, split along the cuts' own lines (see cut_in) and added to `out`: the face's share, the wall's and the floor's."""
    loop = []   # round the triangle: each corner with the one part it lies in, each crossing with the two parts it parts
    for e in range(3):
        p, q = tri[e], tri[(e + 1) % 3]; loop.append((p, (kind[p],)))
        lines = [l for l in (0, 1) if min(kind[p], kind[q]) <= l < max(kind[p], kind[q])]
        loop += [(cross(p, q, l), (l, l + 1)) for l in (lines if kind[p] < kind[q] else lines[::-1])]
    for part in (0, 1, 2):   # each share a piece with no corner turned in, laid as a fan
        piece = [v for v, parts in loop if part in parts]
        out += [[piece[0], piece[t], piece[t + 1]] for t in range(1, len(piece) - 1)]

def cut_fine(nb, nd, deep, point, kind, cross, rough):
    """The hall's take 64, the mend (the deputy's note n4902 of Dec 13, 2026, the lead's ruling LLL1: "Mend by code first"): cut_in's net, made finer only where a
    shape of the cut is too small for a square of it (a tip, a neck between two cuts, the line where two cuts' walls meet). Every square stands on a finer
    lattice of 2 ** `deep` steps a square; `rough(I, J, s)` says of the square at the lattice place I, J with a side of s steps whether it must be split in
    four, and it is asked again of each quarter down to one step. `point(I, J)` gives the number of the point at a lattice place (a point of the net itself
    where both are whole squares), `kind` the kind of every point by its number, `cross` the crossing as in cut_in. A square that has only its four corners
    on its rim is laid as cut_in lays it. A square beside finer ones has their points on its rim: it gets a point in its middle and is laid as a fan round
    it, so that every edge has the same points from both sides and the net stays closed. What comes back: the faces, turned as the net's squares are."""
    n = 1 << deep; leaves = []; out = []
    def split(I, J, s):
        if s > 1 and rough(I, J, s):
            for di, dj in ((0, 0), (s // 2, 0), (s // 2, s // 2), (0, s // 2)): split(I + di, J + dj, s // 2)
        else: leaves.append((I, J, s))
    for i in range(nb - 1):
        for j in range(nd - 1): split(i * n, j * n, n)
    have = {}
    for I, J, s in leaves:
        for P in ((I, J), (I + s, J), (I + s, J + s), (I, J + s)):
            if P not in have: have[P] = point(*P)
    for I, J, s in leaves:
        rim = [(I + t, J) for t in range(s)] + [(I + s, J + t) for t in range(s)] + [(I + s - t, J + s) for t in range(s)] + [(I, J + s - t) for t in range(s)]
        k = [have[P] for P in rim if P in have]
        if len(k) == 4:
            if len({kind[x] for x in k}) == 1: out.append(k)
            else: cut_tri((k[0], k[1], k[2]), kind, cross, out); cut_tri((k[0], k[2], k[3]), kind, cross, out)
        else:
            m = point(I + s // 2, J + s // 2)
            for t in range(len(k)): cut_tri((m, k[t], k[(t + 1) % len(k)]), kind, cross, out)
    return out

def block(sh, lo, hi, rng, tile=1.0, unseen=(), seen=(), deep=None, of=None, carve=None, flute=None, broke=None, ended=None):
    """One stone: a box with worn edges, its faces worn in and out by a field of its place, a corner knocked off here and there,
    an edge broken away on a few. A face named in `unseen` (axis, side) lies against the solid's core, or under the stone above, and is not made.
    A face named in `seen` looks into the hall; every other face lies in a joint. Where `deep` (axis, side of the face that is seen) is given,
    a joint face has along that axis only its seen edge, the line where the worn edge begins, and its far end: the eye sees no further into a joint.
    `carve` cuts ripple rings into one face: rings about a point of the hall, so that they run on over the joints from stone to stone.
    `flute` cuts upright grooves into the four upright faces of a pier, counted from the solid's own middle, so that they run on from course to course.
    `broke` breaks the stone's top off on a slant: every point above a line is drawn down, most at the side the break looks to, roughly, and never out of the box.
    Every corner carries the look's masks: moss gathers in the joints, low on a wall and on what looks up; wet on the paving, low on a wall and in runs down it."""
    of = of or {}; M = {**ST['masks'], **of['stoneMasks']} if of.get('stoneMasks') else ST['masks']; floor = AREA['floor_y']; lean_m, wear_m = of.get('leanM', ST['leanM']), of.get('wearM', ST['wearM'])   # a kind of stone may have its own lean and wear (the paving: it is walked on)
    c = [(lo[i] + hi[i]) / 2 for i in range(3)]; h = [(hi[i] - lo[i]) / 2 for i in range(3)]
    r = min(rng.uniform(*of.get('edgeM', ST['edgeM'])), min(h) * 0.45); off = rng.uniform(0, 1000)
    chips = {k: rng.uniform(0.3, 1.0) * of.get('chipM', ST['chipM']) for k in range(8) if rng.random() < of.get('chipShare01', ST['chipShare01'])}
    if rng.random() < of.get('brokenShare01', ST['brokenShare01']):   # a broken edge: two corners that share it, knocked off deep
        k = rng.randrange(8); chips[k] = chips[k ^ (1 << rng.randrange(3))] = rng.uniform(0.6, 1.0) * of.get('brokenM', ST['brokenM'])   # a kind of stone may have its own chip, its own broken edge and its own masks over the stone's (the gate's tiers, the lead's note n3047 of Dec 6, 2026, line 3); a kind that names none is made as before
    lean = [rng.uniform(-1, 1) * lean_m for _ in range(3)]   # a face that is not true: it leans in over its length
    if of.get('narrow') and 2 * min(h) < of['narrow']['underM']:   # the hall's take 52: a stone narrower than underM in its smallest way has its knocked-off corners, its broken edge, its lean and (second form) its rounded edge smaller by its share of underM: at their full size they wore a narrow flag round as a roll. No number is drawn for it; a kind without the key is made as before
        sc = 2 * min(h) / of['narrow']['underM']; chips = {k: v * sc for k, v in chips.items()}; lean = [l * sc for l in lean]; r *= sc
    def place(q):
        inner = [max(-(h[i] - r), min(h[i] - r, q[i])) for i in range(3)]; d = Vector([q[i] - inner[i] for i in range(3)])
        p = Vector(inner) + (d.normalized() * r if d.length > 1e-9 else Vector((0, 0, 0)))
        k = (q[0] > 0) + 2 * (q[1] > 0) + 4 * (q[2] > 0)
        if k in chips:   # a knocked-off corner: the nearer the corner, the further in
            corner = Vector([h[i] if q[i] > 0 else -h[i] for i in range(3)]); near = max(0.0, 1.0 - (Vector(q) - corner).length / (chips[k] * 4))
            p -= corner.normalized() * chips[k] * near * near
        for a in range(3):   # always inward: the block stays inside its box
            t = 0.5 + 0.5 * (q[(a + 1) % 3] / h[(a + 1) % 3]) * (1 if lean[a] > 0 else -1)
            p[a] -= (1 if q[a] > 0 else -1) * abs(lean[a]) * t * (abs(q[a]) / h[a])
        if carve and q[carve['axis']] * carve['sgn'] >= h[carve['axis']] - 1e-9: p[carve['axis']] -= carve['sgn'] * carve['deepM'] * groove(q)
        if carve and carve.get('pit') and q[carve['axis']] * carve['sgn'] >= h[carve['axis']] - 1e-9:   # the hall's take 54b (the murals): a carved face is pitted between its cuts, by a noise of the place, the stone's own; none in a groove; no number is drawn for it. A carving without the key: as before
            Pt = carve['pit']; p[carve['axis']] -= carve['sgn'] * Pt['deepM'] * (1.0 - groove(q)) * max(0.0, (0.5 + 0.5 * noise.noise(Vector(((c[0] + q[0]) / Pt['scaleM'], (c[1] + q[1]) / Pt['scaleM'], (c[2] + q[2]) / Pt['scaleM'] + off))) - Pt['from01']) / (1 - Pt['from01'])) * ((1.0 - marked(q)) if CL else 1.0)
        if flute:   # the heart's fluted pier: nothing of the stone stands past a groove's bed, on either of the two faces it is cut into
            for a in (0, 2): reach = h[a] - flute['deepM'] * fluted(q, a); p[a] = max(-reach, min(reach, p[a]))
            if flute.get('rough'):   # a fluted face seen from near is no ruled board: on the faces that carry flutes every point stands in by a noise of its place, each stone its own (an absent key: as before)
                for a in (0, 2):
                    if abs(q[a]) >= h[a] - 1e-9 and flute.get('countAcross', {}).get(str(2 - a), flute['count']): p[a] -= (1 if q[a] > 0 else -1) * roughed(q, a)
        if broke:   # the heart's fluted pier: its uppermost stone is broken off on a slant, lower at one side, rough; what lies above the line `y0` is drawn down between that line and the break
            y0 = max(-h[1] * broke['reach01'], h[1] - broke['deepM'] - broke['keepM'])
            if p[1] > y0:
                gx, gz = c[0] + p[0], c[2] + p[2]; rx, rz = gx, gz
                if broke.get('cellM'):   # broken by whole blocks: the break is read at the middle of a square of cellM, so that each square of the top stands at one height (an absent key leaves the slant as it was)
                    gx = broke['centre'][0] + (math.floor((gx - broke['centre'][0]) / broke['cellM']) + 0.5) * broke['cellM']; gz = broke['centre'][2] + (math.floor((gz - broke['centre'][2]) / broke['cellM']) + 0.5) * broke['cellM']
                u = (gx - broke['centre'][0]) / broke['half'][0] * broke['toward'][0] + (gz - broke['centre'][2]) / broke['half'][2] * broke['toward'][1]
                f = (0.5 + 0.5 * max(-1.0, min(1.0, u))) * (1 - broke['rough01']) + broke['rough01'] * (0.5 + 0.5 * noise.noise(Vector((gx / broke['roughM'], 7.7, gz / broke['roughM']))))
                if broke.get('from01'): f = max(0.0, (f - broke['from01']) / (1 - broke['from01']))   # nothing breaks away under this share: only the side the break looks to loses stone (an absent key: as before)
                if broke.get('steps'): f = round(f * broke['steps']) / broke['steps']   # and the heights fall in whole steps
                if broke.get('grainM') and f > 0: f -= broke['grain01'] * (0.5 + 0.5 * noise.noise(Vector((rx / broke['grainM'], 2.9, rz / broke['grainM']))))   # a broken face is no plane: it stands up to grain01 of deepM less deep from place to place, read at the point itself (an absent key: planes, as before)
                p[1] = y0 + (p[1] - y0) * (h[1] - min(broke['deepM'], h[1] - y0 - broke['keepM']) * max(0.0, min(1.0, f)) - y0) / (h[1] - y0)
        if ended and q[ended['axis']] * ended['sgn'] >= h[ended['axis']] - 1e-9:   # the heart's take 34, third form (the lead's note n3047 of Dec 6, 2026, line 4): a wall's end broken away. The laying ends such a stone at the break's line and names its end face here; on that face every point stands in by up to roughM, by a noise of its place: no plane. No number is drawn for it; the stone never leaves its box
            a_ = ended['axis']; w0 = Vector(c) + p
            p[a_] -= ended['sgn'] * ended['roughM'] * (0.5 + 0.5 * noise.noise(Vector((w0[(a_ + 1) % 3] / ended['roughScaleM'], w0[(a_ + 2) % 3] / ended['roughScaleM'], off))))
        w = Vector(c) + p; s = ST['wearScaleM']
        n = Vector((noise.noise(Vector((w.x / s, w.y / s, w.z / s + off))), noise.noise(Vector((w.x / s + 31.7, w.y / s, w.z / s + off))), noise.noise(Vector((w.x / s, w.y / s + 17.3, w.z / s + off)))))
        return tuple(w + n * wear_m)
    def fluted(q, a):
        """How deep a flute is cut at a point, 0 to 1, into the upright faces that look along the axis `a`: `count` grooves side by side over the solid's width less a margin at each corner, flat bands between them."""
        o = 2 - a; half = flute['half'][o] - flute['marginM']; u = c[o] + q[o] - flute['centre'][o]; cnt = flute.get('countAcross', {}).get(str(o), flute['count'])   # a long wall: its own count across each way, none (0) on its ends (an absent key: `count` on all four faces, as before)
        if abs(u) >= half or not cnt: return 0.0
        lo_w, hi_w = flute['groove01']; wave = 0.5 - 0.5 * math.cos(math.pi * cnt * (u + half) / half)
        if flute.get('nicks'):   # bites out of the ribs' edges: where a noise of the place passes `from01` a channel is wider there, by up to `wide01` of the wave (an absent key: every lip a ruled line, as before)
            N = flute['nicks']; k = 0.5 + 0.5 * noise.noise(Vector(((c[o] + q[o]) / N['scaleM'], (c[1] + q[1]) / N['scaleM'] + off, a * 3.1 + 41.7)))
            lo_w -= N['wide01'] * max(0.0, (k - N['from01']) / (1 - N['from01']))
        v = max(0.0, min(1.0, (wave - lo_w) / (hi_w - lo_w)))
        if flute.get('wornM'): v *= 1 - flute['worn01'] * (0.5 + 0.5 * noise.noise(Vector(((c[o] + q[o]) / flute['wornM'], (c[1] + q[1]) / (3 * flute['wornM']), a * 5.3))))   # worn: a channel is silted up and its bed stands less deep in places, in long patches up the pier (an absent key: every channel at its full depth, as before)
        return v
    def roughed(q, a):
        """How far a point of a fluted face stands in, in metres: the sum of the layers `rough.layers` names (ampM, scaleM), each a noise of the point's place, the stone's own."""
        return sum(amp * (0.5 + 0.5 * noise.noise(Vector(((c[0] + q[0]) / scale + off, (c[1] + q[1]) / scale, (c[2] + q[2]) / scale + 9.1 * a)))) for amp, scale in flute['rough']['layers'])
    CL = (carve or {}).get('signs', {}).get('clean')
    def marked(q):
        """The hall's take 63 (the deputy's note n4825 of Dec 13, 2026: "flecks and moss off the dots and off the water line"): how near a point of the carved face
        lies to a cup or a stroke cut beside the ring signs, 0 to 1: 1 in the cut and within `clean.offM` of it. There the face gathers no green and is not pitted.
        The ring signs' own grooves are not counted. An absent key: as before."""
        b, d = (carve['axis'] + 1) % 3, (carve['axis'] + 2) % 3; u, v = c[b] + q[b] - carve['centre'][b], c[d] + q[d] - carve['centre'][d]; SGN = carve['signs']; grow = CL['offM']; g = 0.0
        if axis_up(carve['axis']) != b: u, v = v, u
        a2 = v / SGN['rs']
        for ca, cb, rm, em in SGN.get('dots', ()): g = max(g, max(0.0, min(1.0, 0.5 + (rm + grow - math.hypot(a2 - ca, u - cb)) / (2 * em))))
        for xa, ya, xb, yb, hw, em in SGN.get('lines', ()):
            if g >= 1.0: break
            ex, ey = xb - xa, yb - ya; f = max(0.0, min(1.0, ((a2 - xa) * ex + (u - ya) * ey) / (ex * ex + ey * ey + 1e-12))); g = max(g, max(0.0, min(1.0, 0.5 + (hw + grow - math.hypot(a2 - xa - f * ex, u - ya - f * ey)) / (2 * em))))
        return g
    def groove(q):
        """How deep the carving is at a point of the carved face, 0 to 1: rings of one pitch about the carving's middle, none beyond the last ring."""
        b, d = (carve['axis'] + 1) % 3, (carve['axis'] + 2) % 3; u, v = c[b] + q[b] - carve['centre'][b], c[d] + q[d] - carve['centre'][d]; rho = math.hypot(u, v)
        SGN = carve.get('signs')
        if SGN:   # the hall's take 54 (the murals): ring signs cut into the face as round grooves, each (across, up, middle radius, half width) from the carving's middle; `rs` turns the face's own way across into the right hand of one who faces the stone
            if axis_up(carve['axis']) != b: u, v = v, u
            a2 = v / SGN['rs']
            g = max([max(0.0, min(1.0, 0.5 + (hw - abs(math.hypot(a2 - ca, u - cb) - rm)) / (2 * SGN['edgeM']))) for ca, cb, rm, hw in SGN['rings']] + [0.0])
            for ca, cb, rm, em in SGN.get('dots', ()): g = max(g, max(0.0, min(1.0, 0.5 + (rm - math.hypot(a2 - ca, u - cb)) / (2 * em))))   # the hall's take 57: round cups (across, up, radius, soft edge) and straight strokes (from, to, half width, soft edge) cut beside the ring signs; absent keys: the ring signs alone, as before
            for xa, ya, xb, yb, hw, em in SGN.get('lines', ()):
                ex, ey = xb - xa, yb - ya; f = max(0.0, min(1.0, ((a2 - xa) * ex + (u - ya) * ey) / (ex * ex + ey * ey + 1e-12))); g = max(g, max(0.0, min(1.0, 0.5 + (hw - math.hypot(a2 - xa - f * ex, u - ya - f * ey)) / (2 * em))))
            return g
        G = carve.get('figure')
        if G:   # a figure left standing in a sunk field: the field is cut away round a disc and, under it, a crescent with its horns up
            soft = lambda x: max(0.0, min(1.0, 0.5 + x / (2 * G['edgeM'])))                              # 0 outside an edge, 1 inside, over the edge's width
            if axis_up(carve['axis']) != b: u, v = v, u
            field = soft(G['fieldHalfM'] - max(abs(u), abs(v)))
            disc = soft(G['discM'] - math.hypot(u - G['discUpM'], v))
            moon = min(soft(G['moonM'] - math.hypot(u - G['moonUpM'], v)), 1.0 - soft(G['moonM'] * G['moonInner01'] - math.hypot(u - G['moonUpM'] - G['moonBiteUpM'], v)))
            return max(disc, moon) if G.get('sunk') else field * (1.0 - max(disc, moon))   # the hall's take 54: a figure named `sunk` is cut into the face, with no field round it; an absent key: left standing in a sunk field, as before
        f0 = carve.get('fromM', 0.0)   # the hall's take 63 (the deputy's note n4825 of Dec 13, 2026: "the big target cut to count plainly four rings, no countable knob"): with fromM the first ring begins that far from the carving's middle, and the middle stays a plain field of the face: no boss stands inside the first ring to be counted as one more; an absent key: rings from the middle, as before
        wave = 0.5 - 0.5 * math.cos(2 * math.pi * (rho - f0) / carve['pitchM']) if f0 <= rho < f0 + carve['rings'] * carve['pitchM'] else 0.0
        LS = carve.get('lost')
        if LS and wave:   # the heart's take 73 (the wall; the deputy's note n4284, point 3: "dark drawn rings"; S12 has "carved spirals half lost"): rings named `lost` are worn away in patches: a noise of the point's place on the face (scaleM, its own for each carving by the carving's middle) leaves the cut whole over to01, none of it under from01, and a share of it between; an absent key: every ring whole, as before
            keep = 0.5 + 0.5 * noise.noise(Vector(((c[b] + q[b]) / LS['scaleM'] + 3.1 * carve['centre'][b], (c[d] + q[d]) / LS['scaleM'] + 7.7 * carve['centre'][d], LS['seed'])))
            wave *= max(0.0, min(1.0, (keep - LS['from01']) / (LS['to01'] - LS['from01'])))
        if not carve.get('groove01'): return wave
        lo, hi = carve['groove01']; return max(0.0, min(1.0, (wave - lo) / (hi - lo)))   # flat bands with a narrow groove between: the wave is cut off under `lo` and over `hi`
    def masks(q, w, a, sgn):
        b, d = (a + 1) % 3, (a + 2) % 3; joint = (a, sgn) not in seen
        e = max((abs(q[b]) - (h[b] - r)) / r, (abs(q[d]) - (h[d] - r)) / r) if r > 1e-9 else -1.0     # under 0 on the face, 0 where the worn edge begins, 1 at the joint
        edge = 1.0 if joint or e > 0.5 else M['wornLine01'] if e > -1e-6 else 0.0
        low = max(0.0, min(1.0, 1.0 - (w[1] - floor) / M['lowOverM'])); up = 1.0 if a == 1 and sgn > 0 else 0.0
        n = 0.5 + 0.5 * noise.noise(Vector((w[0] / M['patchM'], w[1] / M['patchM'], w[2] / M['patchM'] + 71.3)))
        moss = edge * lerp(M['jointHigh01'], 1.0, low) * min(1.0, 2 * n) + (1 - edge) * (M['faceUp01'] if up else M['faceLow01'] * low) * max(0.0, 2 * n - 0.8)
        if carve and a == carve['axis'] and sgn == carve['sgn']:
            MP = carve.get('mossPatch')   # the hall's take 62 (the murals; the deputy's note n4407, point 2: "the moss in the rings an even green band"): a carving named `mossPatch` (scaleM, from01, to01) holds its green in patches: a noise of the point's place leaves it whole over to01, none of it under from01, and a share between; an absent key: wherever the stone's own patches allow it, as before
            moss += carve['moss01'] * groove(q) * min(1.0, 2 * n) * (max(0.0, min(1.0, (0.5 + 0.5 * noise.noise(Vector((w[0] / MP['scaleM'] + 17.3, w[1] / MP['scaleM'], w[2] / MP['scaleM'] + 41.9))) - MP['from01']) / (MP['to01'] - MP['from01']))) if MP else 1.0)     # green gathers in the rings
        if flute and a != 1: moss += flute['moss01'] * fluted(q, a) * min(1.0, 2 * n); edge = max(edge, flute['shut01'] * fluted(q, a))   # and in the flutes, which lie in their own shade
        pool = 0.5 + 0.5 * noise.noise(Vector((w[0] / M['poolM'], 3.7, w[2] / M['poolM'])))
        run = 0.5 + 0.5 * noise.noise(Vector((w[0] / M['runM'], w[1] / (M['runM'] * M['runLong']), w[2] / M['runM'] + 13.1)))
        wet = M['floorWet01'] + (pool - 0.5) * M['poolTimes'] if up else low * M['wallLowWet01'] + max(0.0, run - 0.55) * 2 * M['run01']
        if 'stainM' in M and not up:    # a wall is stained at every height: broad damp patches that run down it, dark, with green in them
            stain = 0.5 + 0.5 * noise.noise(Vector((w[0] / M['stainM'], w[1] / (M['stainM'] * M['stainLong']), w[2] / M['stainM'] + 47.9)))
            wet += max(0.0, stain - M['stainFrom01']) * 2 * M['stainWet01']; moss += (1 - edge) * M['stainMoss01'] * max(0.0, 2 * stain - 1.0) * min(1.0, 2 * n)
        if CL and a == carve['axis'] and sgn == carve['sgn']: moss *= 1.0 - marked(q)   # the hall's take 63: no green at the counting cups and the strokes of the stone of the order (clean)
        return (max(0.0, min(1.0, moss)), max(0.0, min(1.0, wet)), 1.0 - M['shut01'] * edge)
    def along(axis, a):
        if deep is not None and axis == deep[0] and a != deep[0]: return sorted([deep[1] * h[axis], -deep[1] * h[axis]] if TIER.get('jointNoEdgeRow') else [deep[1] * h[axis], deep[1] * (h[axis] - r), -deep[1] * h[axis]])   # the hall's take 50: a smaller set may leave out, on a joint face, the line where the worn edge begins (tiers.<set>.jointNoEdgeRow): the face runs from its seen edge, which lies on the rounded edge as the seen face's rim does, straight to its far end, and stays shut with the seen face; six triangles less on each joint face; an absent key: as before
        t = ticks(h[axis], r, TIER.get('cellM', ST['cellM']))
        if carve and axis != carve['axis']:   # finer where the rings lie, and the same on every face that shares the edge
            reach = carve.get('fromM', 0.0) + carve['rings'] * carve['pitchM']; a0 = max(-(h[axis] - r), carve['centre'][axis] - reach - c[axis]); a1 = min(h[axis] - r, carve['centre'][axis] + reach - c[axis])
            if a1 > a0:
                n = max(1, round((a1 - a0) / carve['cellM'])); fine = [a0 + (a1 - a0) * i / n for i in range(n + 1)]
                t = sorted([v for v in t if not (a0 - carve['cellM'] * 0.5 < v < a1 + carve['cellM'] * 0.5)] + fine)
        if flute and axis != 1 and flute.get('countAcross', {}).get(str(axis), flute['count']):   # a point at each break of a flute's shape: the two lips, the two ends of its bed and its middle; the same on every face that shares the edge
            cnt = flute.get('countAcross', {}).get(str(axis), flute['count']); half = flute['half'][axis] - flute['marginM']; P = 2 * half / cnt; x = [P * math.acos(1 - 2 * w) / (2 * math.pi) for w in flute['groove01']]
            fine = [u + flute['centre'][axis] - c[axis] for k in range(cnt) for u in (-half + k * P + d for d in (x[0], x[1], P / 2, P - x[1], P - x[0]) + ((0.0,) if flute.get('nicks') else ()))]   # with nicks, a point at each rib's middle too, so that a bite takes the rib's edge and not the whole rib
            fine = [v for v in fine if abs(v) < h[axis] - r - flute['leastM']]
            t = sorted([v for v in t if abs(v) >= h[axis] - r - 1e-9 or all(abs(v - f) > flute['leastM'] for f in fine)] + fine)
        if flute and axis == 1 and flute.get('rowM'):   # rows of points up a fluted stone, rowM apart in the full set and wider by the set's cell in a smaller one, so that its roughness and its nicks have points to stand on (an absent key: as before)
            row = flute['rowM'] * TIER.get('cellM', ST['cellM']) / ST['cellM']; n = max(1, round(2 * (h[1] - r) / row))
            t = sorted([v for v in t if abs(v) >= h[1] - r - 1e-9] + [-(h[1] - r) + 2 * (h[1] - r) * i / n for i in range(1, n)])
        if broke and axis == 1:   # rows of points down the sides of a stone with a broken top, so that the break's line shows on them
            y0 = max(-h[1] * broke['reach01'], h[1] - broke['deepM'] - broke['keepM']); n = max(1, round((h[1] - r - y0) / broke['rowM'])); fine = [y0 + (h[1] - r - y0) * i / n for i in range(n)]
            t = sorted([v for v in t if all(abs(v - f) > broke['rowM'] * 0.4 for f in fine)] + fine)
        return t
    V, F, UV, C = [], [], [], []
    for a in range(3):
        b, d = (a + 1) % 3, (a + 2) % 3; tb, td = along(b, a), along(d, a)
        for sgn in (-1, 1):
            if (a, sgn) in unseen: continue
            base = len(V)
            for i in tb:
                for j in td:
                    q = [0, 0, 0]; q[a] = sgn * h[a]; q[b] = i; q[d] = j
                    w = place(q); V.append(w); UV.append(((c[b] + i) / tile, (c[d] + j) / tile)); C.append(masks(q, w, a, sgn))
            nb, nd = len(tb), len(td)
            CI = carve.get('cutIn') if carve and a == carve['axis'] and sgn == carve['sgn'] else None
            if CI:   # the hall's take 64 (note n4881, CCC1): a carving named `cutIn` has the lines of its cuts laid into the net (cut_in): where a cut's wall leaves the face and where it meets the floor, a point stands on every edge of the net the line crosses, found by halving (`halvings` times) and placed, masked and unwrapped as every other point of the face; no nearer an end of its edge than `nearEnd01` of it, so that no face is a sliver. The wall then stands where the rule has it and not where the net's squares fall. An absent key: the plain net, as before
                QS = [[sgn * h[a] if x == a else (i if x == b else j) for x in range(3)] for i in tb for j in td]; kind = [0 if g <= 1e-9 else 2 if g >= 1 - 1e-9 else 1 for g in (groove(q_) for q_ in QS)]; met = {}
                def cross(p_, q_, line):
                    key = (min(p_, q_), max(p_, q_), line)
                    if key not in met:
                        out_, in_ = (p_, q_) if kind[p_] <= line else (q_, p_); t0, t1 = 0.0, 1.0   # from the end on the line's shallow side to the end on its deep side
                        for _ in range(CI['halvings']):
                            tm = (t0 + t1) / 2; g = groove([lerp(QS[out_][x], QS[in_][x], tm) for x in range(3)])
                            if (g > 1e-9 if line == 0 else g >= 1 - 1e-9): t1 = tm
                            else: t0 = tm
                        t_ = max(CI['nearEnd01'], min(1 - CI['nearEnd01'], t0 if line == 0 else t1)); x_ = [lerp(QS[out_][x], QS[in_][x], t_) for x in range(3)]
                        w_ = place(x_); met[key] = len(V) - base; V.append(w_); UV.append(((c[b] + x_[b]) / tile, (c[d] + x_[d]) / tile)); C.append(masks(x_, w_, a, sgn)); QS.append(x_); kind.append(1)   # the lists stay in step with the points
                    return met[key]
                FN = CI.get('fine')
                if FN:   # the mend (note n4902, LLL1; cut_fine): `deep` halvings of a square at most; a square is split where the rule, read on the finer lattice along its four sides and both its diagonals, goes in and out between two points of one kind by more than `missG` of the cut's depth, turns back between two points of different kinds, or has a bend in a wall of more than `kinkG` from one step to the next (two cuts' walls meeting). An absent key: cut_in's net, as before
                    MO = FN.get('more') if carve.get('signs') else None   # the second mend (note n4924, SSS2 a: "aimed at those four places only"): within `withinM` of each place named in `at` (to the right and up from the carving's middle, for one who faces the stone; a carving of signs only) the squares are split down to two steps of a lattice of `deep` halvings whatever the rule says, and once more where the rule, read there with `more`'s own missG and kinkG, asks for it. The first rule reads the same places as before with the same bounds, so the net is the same everywhere else. An absent key: the first mend alone
                    deepL_ = MO['deep'] if MO else FN['deep']; st_ = 1 << (deepL_ - FN['deep']); nL_ = 1 << deepL_; GV = {}; num = {}; kind_of = lambda g_: 0 if g_ <= 1e-9 else 2 if g_ >= 1 - 1e-9 else 1
                    def spot(I, J):
                        if I % nL_ == 0 and J % nL_ == 0: return QS[(I // nL_) * nd + J // nL_]
                        i0, j0 = min(I // nL_, nb - 2), min(J // nL_, nd - 2); return [sgn * h[a] if x == a else (lerp(tb[i0], tb[i0 + 1], I / nL_ - i0) if x == b else lerp(td[j0], td[j0 + 1], J / nL_ - j0)) for x in range(3)]
                    def depth(I, J):
                        if (I, J) not in GV: GV[(I, J)] = groove(spot(I, J))
                        return GV[(I, J)]
                    def point(I, J):
                        if I % nL_ == 0 and J % nL_ == 0: return (I // nL_) * nd + J // nL_
                        if (I, J) not in num:
                            x_ = spot(I, J); w_ = place(x_); num[(I, J)] = len(V) - base; V.append(w_); UV.append(((c[b] + x_[b]) / tile, (c[d] + x_[d]) / tile)); C.append(masks(x_, w_, a, sgn)); QS.append(x_); kind.append(kind_of(depth(I, J)))
                        return num[(I, J)]
                    cut = [[any(kind[i_ * nd + j_] for i_ in range(max(0, i - 1), min(nb, i + 3)) for j_ in range(max(0, j - 1), min(nd, j + 3))) for j in range(nd - 1)] for i in range(nb - 1)]   # no cut within a square of this one: it is not asked
                    def asked(I, J, s, st, miss, kink):   # the rule, read every `st` steps along the square's four sides and both its diagonals
                        m_ = s // st
                        for line in ([(I + t * st, J) for t in range(m_ + 1)], [(I + t * st, J + s) for t in range(m_ + 1)], [(I, J + t * st) for t in range(m_ + 1)], [(I + s, J + t * st) for t in range(m_ + 1)], [(I + t * st, J + t * st) for t in range(m_ + 1)], [(I + t * st, J + s - t * st) for t in range(m_ + 1)]):
                            gs = [depth(*P) for P in line]; ks = [0 if g_ < miss else 2 if g_ > 1 - miss else 1 for g_ in gs]
                            if kind_of(gs[0]) == kind_of(gs[m_]):
                                if any(abs(gs[t] - lerp(gs[0], gs[m_], t / m_)) > miss for t in range(1, m_)): return True
                            elif any(ks[t] < ks[t + 1] for t in range(m_)) and any(ks[t] > ks[t + 1] for t in range(m_)): return True
                            if any(ks[t - 1] == ks[t] == ks[t + 1] == 1 and abs(gs[t - 1] - 2 * gs[t] + gs[t + 1]) > kink for t in range(1, m_)): return True
                        return False
                    def face_of(right, up):   # a place named as the signs are (to the right, up) as a place of the face's own two ways: `groove`'s own reading, turned round
                        u_, v_ = up, right * carve['signs']['rs']
                        if axis_up(carve['axis']) != b: u_, v_ = v_, u_
                        return u_ - c[b] + carve['centre'][b], v_ - c[d] + carve['centre'][d]
                    named = [face_of(*at_) for at_ in MO['at']] if MO else []
                    def close(I, J, s):   # is the square within withinM of a named place
                        lo_, hi_ = spot(I, J), spot(I + s, J + s); b0, b1, d0, d1 = min(lo_[b], hi_[b]), max(lo_[b], hi_[b]), min(lo_[d], hi_[d]), max(lo_[d], hi_[d])
                        return any(math.hypot(pb - max(b0, min(b1, pb)), pd - max(d0, min(d1, pd))) <= MO['withinM'] for pb, pd in named)
                    def rough(I, J, s):
                        if not cut[min(I // nL_, nb - 2)][min(J // nL_, nd - 2)]: return False
                        if s > st_ and asked(I, J, s, st_, FN['missG'], FN['kinkG']): return True
                        if not named or not close(I, J, s): return False
                        return s > 2 or asked(I, J, s, 1, MO['missG'], MO['kinkG'])
                    for f_ in cut_fine(nb, nd, deepL_, point, kind, cross, rough): F.append([base + k_ for k_ in (f_ if sgn > 0 else f_[::-1])])
                    continue
                for f_ in cut_in(nb, nd, kind, cross): F.append([base + k_ for k_ in (f_ if sgn > 0 else f_[::-1])])
                continue
            for i in range(nb - 1):
                for j in range(nd - 1):
                    k0, k1, k2, k3 = base + i * nd + j, base + (i + 1) * nd + j, base + (i + 1) * nd + j + 1, base + i * nd + j + 1
                    F.append([k0, k1, k2, k3] if sgn > 0 else [k0, k3, k2, k1])
    sh.add(V, F, UV, C)

def plain(sh, lo, hi, masks=None):
    """A plain box. With `masks` it is what lies behind a solid's blocks: each face has corners of its own, so that it is shaded flat among shapes that are shaded round,
    and every corner carries those masks of the look."""
    V = [(x, y, z) for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]
    F = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]
    if masks is None: sh.add(V, F, [(0, 0)] * 8); return
    for f in F:
        thin = min(range(3), key=lambda a: max(V[i][a] for i in f) - min(V[i][a] for i in f)); b, d = (thin + 1) % 3, (thin + 2) % 3   # the face's own two ways: the sheet lies on it in metres, as on the blocks
        sh.add([V[i] for i in f], [[0, 1, 2, 3]], [(V[i][b], V[i][d]) for i in f], [tuple(masks)] * 4)

def laid(s):
    """How a solid of the layout is laid up: which axis its courses run along, which its blocks, and from which ranges."""
    k, z = s['kind'], s['size']; run = 2 if z[2] >= z[0] else 0
    if k == 'wall': return 'wall', 1, run, ST['wall']['courseM'], ST['wall']['blockM']
    if k == 'pillar': return 'pier', 1, None, ST['pier']['courseM'], None
    if k == 'floor': return ('floor', 2, 0, ST['floor']['blockM'], ST['floor']['acrossM']) if ST['floor'].get('rowsAcross') else ('floor', 0, 2, ST['floor']['acrossM'], ST['floor']['blockM'])   # take 30: the paving's rows run across the hall, so that no joint runs straight down its length
    if k == 'ceiling':
        spans = abs(s['centre'][0]) < z[0] / 2    # a course that lies over the hall's middle line is the crown: stones that span it
        return ('capstone', 0, 2, None, ST['capstone']['blockM']) if spans else ('vault', 0, 2, ST['vault']['acrossM'], ST['vault']['blockM'])
    return None

def steps_of(s):
    """A course of the stepped vault as finer steps, each inside the course's own box: the lowest reaches least, the top one fills the course's width."""
    lo, hi = box_of(s); n = ST['vault']['stepsPerCourse']; side = 1 if s['centre'][0] > 0 else -1; w = s['size'][0]
    below = max([o['size'][0] for o in AREA['solids'] if o['kind'] == 'ceiling' and (o['centre'][0] > 0) == (s['centre'][0] > 0) and abs(o['centre'][0]) >= o['size'][0] / 2 and o['size'][0] < w], default=0.0)
    out = []
    for k in range(n):
        reach = below + (w - below) * (k + 1) / n; s_lo, s_hi = list(lo), list(hi)
        s_lo[1] = lo[1] + (hi[1] - lo[1]) * k / n; s_hi[1] = lo[1] + (hi[1] - lo[1]) * (k + 1) / n
        if side > 0: s_lo[0] = hi[0] - reach
        else: s_hi[0] = lo[0] + reach
        out.append((s_lo, s_hi))
    return out

def cushion(sh, at, axis, sgn, r, rng):
    """One cushion of moss in a joint: a low dome of two rings and a crown, uneven, bulging out of the joint along `axis` toward `sgn`. Its corners carry the moss mask full."""
    G = ST['growth']; n = TIER.get('cushionSides', G['sides']); b, d = (axis + 1) % 3, (axis + 2) % 3; V, F, UV = [], [], []; t0 = rng.uniform(0, 2 * math.pi)
    def pt(rad, t, out):
        q = list(at); q[b] += math.cos(t) * rad; q[d] += math.sin(t) * rad; q[axis] += sgn * out; return tuple(q)
    for ring, (share, out) in enumerate(((1.0, -0.15), (0.6, 0.75))):
        for k in range(n): V.append(pt(r * share * rng.uniform(0.75, 1.25), t0 + 2 * math.pi * (k + 0.5 * ring) / n, r * G['bulge01'] * out))
    V.append(pt(0.0, 0.0, r * G['bulge01']))
    for k in range(n):
        k1 = (k + 1) % n; F.append([k, k1, n + k] if sgn > 0 else [k, n + k, k1]); F.append([k1, n + k1, n + k] if sgn > 0 else [k1, n + k, n + k1]); F.append([n + k, n + k1, 2 * n] if sgn > 0 else [n + k, 2 * n, n + k1])
    tile = SH['roots']['tileM'] if 'roots' in SH else G['tileM']   # a unit whose shapes name no roots gives the cushions' tile with the growth
    for v in V: UV.append((v[b] / tile, v[d] / tile))
    sh.add(V, F, UV, [(1.0, G['wet01'], G['open01'])] * len(V))

def grown(sh, kind, l2, h2, j, thin, sgn, lo, hi, rng):
    """What grows in the joints (the lead's note n2000, point 2c: "what grows in the joints, as `S07` shows them"; its note n1920, point 5: the moss is missing): cushions of moss in the bed joint
    under a wall stone, many near the floor and none above belowM, and in the joints of the paving at the walls' feet, none on the middle line the walker takes."""
    G = ST.get('growth')
    if not G or kind not in ('wall', 'floor'): return
    other = [a for a in range(3) if a not in (thin, 1)][0] if thin != 1 else 2
    if kind == 'wall':
        low = 1.0 - (l2[1] - AREA['floor_y']) / G['belowM']
        if low <= 0: return
        face = h2[thin] if sgn > 0 else l2[thin]
        for _ in range(int(G['perM'] * (h2[other] - l2[other]) * low * low + rng.random())):
            r = rng.uniform(*G['radiusM']); at = [0.0, 0.0, 0.0]; at[thin] = face - sgn * r * 0.2; at[1] = l2[1] - j * rng.uniform(0.0, 1.0); at[other] = rng.uniform(l2[other], h2[other])
            cushion(sh, at, thin, sgn, r, rng)
    else:
        mid, half = (lo[0] + hi[0]) / 2, (hi[0] - lo[0]) / 2; near = (abs((l2[0] + h2[0]) / 2 - mid) / half - G['floorFromShare01']) / (1 - G['floorFromShare01'])
        if near <= 0: return
        for _ in range(int(G['floorPerM'] * (h2[2] - l2[2]) * near + rng.random())):
            r = rng.uniform(*G['radiusM']); side = rng.choice((0, 1)); cushion(sh, [(l2[0] - j, h2[0] + j)[side], h2[1] - r * 0.2, rng.uniform(l2[2], h2[2])], 1, 1, r, rng)

def facing(s):
    """What a unit's shapes say of one solid of the layout by its name (`stone.faces`, a list; the first row whose `match` finds the name holds): the kind it is laid as (`as`),
    its thin way and the side of it that looks away (`thin`, `away`), the faces that are seen and those not made (`seen`, `unseen`, `deep`), the ways its courses and its blocks run and
    their ranges (`course`, `run`, `courseM`, `blockM`; null: one stone that way), and numbers of its own over those of its kind (`of`). The hall of roots names none: {} for every solid."""
    for row in ST.get('faces', ()):
        if re.search(row['match'], s['name']): return row
    return {}

def turned(p, about, deg):
    """A point turned about the upright through `about` by the layout's `turn_y_deg` (src/core/draw.ts, turnAboutY: +y up, right-handed)."""
    t = math.radians(deg); x, z = p[0] - about[0], p[2] - about[2]
    return (about[0] + x * math.cos(t) + z * math.sin(t), p[1], about[2] - x * math.sin(t) + z * math.cos(t))

def build():
    facts = {'solids': 0, 'blocks': 0, 'leftOpen': [s['name'] for s in AREA['solids'] if s['kind'] == 'void']}
    shift = 0   # take 30: what grows in the joints is drawn by the count of stones laid before it; the paving counts as it did (seedStones), so that the walls' files stay the same bytes
    only, pl = SH.get('only'), ST.get('plain')   # a unit may name the solids this script builds (`only`), and those it lays as one plain box of the wall's stone (`stone.plain`): the hall of roots names neither
    for s in AREA['solids']:
        if only is not None and s['name'] not in only: continue
        ov = facing(s); how = laid({**s, 'kind': ov['as']}) if ov.get('as') else laid(s)
        if pl and (s['kind'] in pl.get('kinds', ()) or s['name'] in pl.get('names', ()) or (how and min(s['size']) < pl['thinnerThanM'])):
            p_lo, p_hi = box_of(s); plain(shape(f'{UNIT}.{slug(s["name"])}', slug(ST['wall']['material'])), p_lo, p_hi, pl.get('masks', ST['behind']['masks']))
            facts['solids'] += 1; facts['plain'] = facts.get('plain', 0) + 1; continue
        if not how: continue
        before = facts['blocks']
        kind, course, run, course_r, run_r = how; part = f'{UNIT}.{slug(s["name"])}'; rng = rng_for(s['name']); lo, hi = box_of(s)
        K = {**ST[kind], **ov.get('of', {})} if ov else ST[kind]   # the numbers of the solid's kind, with its own over them where the unit gives some
        if ov: course, run, course_r, run_r = ov.get('course', course), ov.get('run', run), ov.get('courseM', course_r), ov.get('blockM', run_r)
        sh = shape(part, slug(K['material'])); facts['solids'] += 1; first_point = len(sh.v); toned = []   # toned: the points of each stone kept, as (first, past the last), for the maker's tone below
        EBs = K['endBreak'] if K.get('endBreak') and re.search(K['endBreak']['match'], s['name']) else None   # a wall whose end is broken away (stone.faces[].of.endBreak; an absent key: as before)
        boxes = []
        for s_lo, s_hi in steps_of(s) if kind == 'vault' else [(lo, hi)]:
            rows = cuts(s_lo[course], s_hi[course], course_r, rng) if course_r else [s_lo[course], s_hi[course]]
            if K.get('cap') and course == 1 and course_r:   # a cap course: the uppermost course is one of highM, whatever the courses under it came to (an absent key: the courses as they were cut)
                rows = [r for r in rows[:-1] if r < s_hi[1] - K['cap']['highM'] - K['cap']['leastM']] + [s_hi[1] - K['cap']['highM'], s_hi[1]]
            for i in range(len(rows) - 1):
                runs = cuts(s_lo[run], s_hi[run], run_r, rng, first=rng.uniform(run_r[0] * 0.5, run_r[1])) if run_r else ([s_lo[run], s_hi[run]] if run is not None else [None, None])
                for j in range(len(runs) - 1):
                    b_lo, b_hi = list(s_lo), list(s_hi); b_lo[course], b_hi[course] = rows[i], rows[i + 1]
                    if run is not None: b_lo[run], b_hi[run] = runs[j], runs[j + 1]
                    boxes.append((b_lo, b_hi))
        for v in VOIDS: boxes = [piece for b in boxes for piece in without(b[0], b[1], v[0], v[1])]
        if kind == 'floor' and K.get('crackShare01'):   # take 30: a share of the paving's stones lies cracked in two, off its middle, across its longer way
            whole, boxes = boxes, []
            for b_lo, b_hi in whole:
                if rng.random() >= K['crackShare01']: boxes.append((b_lo, b_hi)); continue
                a = 0 if b_hi[0] - b_lo[0] >= b_hi[2] - b_lo[2] else 2; at = lerp(b_lo[a], b_hi[a], rng.uniform(*K['crackAt01']))
                one_hi, two_lo = list(b_hi), list(b_lo); one_hi[a] = at; two_lo[a] = at; boxes += [(list(b_lo), one_hi), (two_lo, list(b_hi))]
        round_r = s['size'][0] / 2 if s.get('shape') == 'cylinder' and s.get('axis', 'y') == 'y' else None
        if round_r is not None:   # a round floor of the layout: a stone that would pass the round is drawn in along its longer way from the middle until it lies inside it, or left out
            whole, boxes = boxes, []
            for b_lo, b_hi in whole:
                far = lambda a: max(abs(b_lo[a] - s['centre'][a]), abs(b_hi[a] - s['centre'][a]))
                if math.hypot(far(0), far(2)) <= round_r: boxes.append((b_lo, b_hi)); continue
                a = 0 if far(0) >= far(2) else 2; o = 2 - a
                if far(o) >= round_r: continue
                reach = math.sqrt(round_r ** 2 - far(o) ** 2); n_lo, n_hi = list(b_lo), list(b_hi)
                if (b_lo[a] + b_hi[a]) / 2 >= s['centre'][a]: n_hi[a] = min(b_hi[a], s['centre'][a] + reach)
                else: n_lo[a] = max(b_lo[a], s['centre'][a] - reach)
                if n_hi[a] - n_lo[a] > 0: boxes.append((n_lo, n_hi))
        # The heart's take 21: a wall's top broken away (stone.wall.ruin; S12's wall ends in a broken line, no ruled one). A stone of the uppermost `courses` courses is left out
        # where a noise over the ground (scaleM, seed), read at the stone's middle as it stands turned, passes the course's mark (`from`, one mark for each course from the top), and
        # every stone that lies on it is left out too: no stone hangs. The runs `oneCourse` names lose stones of the top course alone. A stone left out is still drawn from the
        # wall's seed, and not kept, so that every other stone stays the stone it was. The solid of the layout keeps its box (n2690): only what is drawn of it ends lower.
        RU = K.get('ruin') if kind == 'wall' and K.get('ruin') and re.search(K['ruin']['match'], s['name']) else None; gone = set(); ruin_y = None
        if RU:
            tops = sorted({b[1][1] for b in boxes}, reverse=True)[:1 if re.search(RU['oneCourse'], s['name']) else RU['courses']]
            def noise_at(b):
                m = turned([(b[0][a] + b[1][a]) / 2 for a in range(3)], s['centre'], s.get('turn_y_deg', 0)); return noise.noise(Vector((m[0] / RU['scaleM'], RU['seed'], m[2] / RU['scaleM'])))
            def depth_at(b): n = noise_at(b); return sum(1 for t in RU['from'] if n > t)
            for d, top in enumerate(tops):
                row = [b for b in boxes if abs(b[1][1] - top) <= 1e-6]
                for b in row:
                    if depth_at(b) <= d: continue
                    if all(tuple(o[0]) in gone for o in boxes if abs(o[0][1] - top) < 1e-6 and o[0][run] < b[1][run] - 1e-6 and o[1][run] > b[0][run] + 1e-6): gone.add(tuple(b[0]))
                if d == 0 and row and all(tuple(b[0]) in gone for b in row): gone.discard(tuple(min(row, key=noise_at)[0]))   # one stone of the top course always stays, the one the noise passes least: the wall's file still reaches its solid's top (src/scenes/heart/stone.test.ts: no file falls short of its thing's box)
            if gone: RUINED[s['name']] = [(b[0][run] - s['centre'][run], b[1][run] - s['centre'][run], b[0][1]) for b in boxes if tuple(b[0]) in gone]
            ruin_y = min(b[0][1] for b in boxes if abs(b[1][1] - tops[-1]) < 1e-6)   # the core ends under the lowest course that may be broken away; each stone kept above it has its own back
        for b_lo, b_hi in boxes:
            if min(b_hi[a] - b_lo[a] for a in range(3)) < K.get('sliverM', ST['sliverM']): continue
            j = rng.uniform(*K.get('jointM', ST['jointM'])) / 2; proud = rng.uniform(*K.get('proudM', ST['proudM']))
            if K.get('cap'): proud = 0.0 if b_hi[1] >= hi[1] - 1e-6 else min(proud, 0.0) - K['cap']['backM']   # the cap's stones stand up to the solid's face, those under it backM further back: the cap stands over them
            thin = ov.get('thin', min(range(3), key=lambda a: hi[a] - lo[a]))       # the solid's thin way: its face. A block stands back from it or up to it, never past the solid's box
            l2, h2 = list(b_lo), list(b_hi)
            for a in range(3):
                if a == thin: l2[a] += max(0.0, -proud) ; h2[a] -= max(0.0, -proud)
                else: l2[a] += j; h2[a] -= j
            away = ov.get('away', 1 if (lo[thin] + hi[thin]) / 2 > MID[thin] else -1)          # the side of the solid that looks away from the hall's middle
            inner = -1 if (lo[0] + hi[0]) / 2 > MID[0] else 1                   # the side that looks across the hall, toward its middle line
            if kind in ('wall', 'floor'): faces = dict(unseen=((thin, away),), seen=((thin, -away),), deep=(thin, -away))
            elif kind == 'vault': faces = dict(unseen=((1, 1),), seen=((1, -1), (0, inner)))        # a stone of the vault shows its underside and the riser toward the middle; the step above lies on its top
            elif kind == 'capstone': faces = dict(unseen=((1, 1),), seen=((1, -1),))
            else:
                faces = dict(seen=((0, -1), (0, 1), (2, -1), (2, 1)))                               # a pier's course shows its four sides,
                back = hi[0] if inner < 0 else lo[0]                                                # but not the one a wall of the layout stands against
                if any(o['kind'] == 'wall' and abs((box_of(o)[0][0] if inner < 0 else box_of(o)[1][0]) - back) < 1e-6 and box_of(o)[0][2] <= lo[2] and box_of(o)[1][2] >= hi[2] and box_of(o)[0][1] <= lo[1] for o in AREA['solids']):
                    faces = dict(unseen=((0, -inner),), seen=((0, inner), (2, -1), (2, 1)))
            if ov.get('seen') is not None:   # a unit names the faces of this solid that are seen and those that are not made
                faces = dict(unseen=tuple(tuple(f) for f in ov.get('unseen', ())), seen=tuple(tuple(f) for f in ov['seen']))
                if ov.get('deep'): faces['deep'] = tuple(ov['deep'])
            RG = K.get('rings')
            if RG and 'centres' in RG:   # ripple rings on a face the unit names (`axis`, `sgn`), about the nearest of the points it names on that face: they run on over the joints
                mid = [(l2[a] + h2[a]) / 2 for a in range(3)]; b_ax, d_ax = (RG['axis'] + 1) % 3, (RG['axis'] + 2) % 3
                faces['carve'] = {**RG, 'cellM': TIER.get('ringCellM', RG['cellM']), 'centre': list(min(RG['centres'], key=lambda c: math.hypot(c[b_ax] - mid[b_ax], c[d_ax] - mid[d_ax])))}
            elif RG and 'face' in RG:   # the heart's take 45: ripple rings on one face of the solid itself (`face`: its axis and side), about the middle of that face, upM over the solid's foot; no place is written into the shapes
                faces['carve'] = {**RG, 'cellM': TIER.get('ringCellM', RG['cellM']), 'axis': RG['face'][0], 'sgn': RG['face'][1], 'centre': [s['centre'][0], lo[1] + RG['upM'], s['centre'][2]]}
            elif RG and s['name'] in RG['on']:   # ripple rings on the pier's face toward the hall's middle line, about one point of that face
                faces['carve'] = {**RG, 'cellM': TIER.get('ringCellM', RG['cellM']), 'axis': 0, 'sgn': inner, 'centre': [0.0, AREA['floor_y'] + RG['centreUpM'], s['centre'][2]]}
            if EBs and (l2[1] + h2[1]) / 2 > lo[1] + EBs['fromUpM']:   # the wall's end broken away (the heart's take 34, third form): a stone whose middle lies above fromUpM ends at the break's line, reachM[0] short of the solid's end at that height up to reachM[1] at the solid's top, each stone a little more or less (stepM, by a noise of its own place: no number is drawn). Its end face is made as a face that is seen; a stone that would keep less than leastM is drawn as before and thrown away; what grows in the joints is laid on the stone as it is cut
                a_, sg = EBs['axis'], EBs['sgn']; mid = [(l2[a] + h2[a]) / 2 for a in range(3)]; from_y = lo[1] + EBs['fromUpM']
                reach = lerp(EBs['reachM'][0], EBs['reachM'][1], max(0.0, min(1.0, (mid[1] - from_y) / (hi[1] - from_y))) ** EBs['power']) + EBs['stepM'] * noise.noise(Vector((mid[0] * 1.7 + 3.3, mid[1] * 2.3, mid[2] * 1.7)))
                cut_lo, cut_hi = list(l2), list(h2)
                if sg < 0: cut_lo[a_] = max(l2[a_], lo[a_] + reach)
                else: cut_hi[a_] = min(h2[a_], hi[a_] - reach)
                if cut_hi[a_] - cut_lo[a_] < EBs['leastM']: block(Shape(), l2, h2, rng, of=K, **faces); facts['blocks'] += 1; facts['endGone'] = facts.get('endGone', 0) + 1; continue
                if cut_lo != l2 or cut_hi != h2:
                    l2, h2 = cut_lo, cut_hi; facts['endCut'] = facts.get('endCut', 0) + 1
                    faces = {**faces, 'seen': tuple(faces.get('seen', ())) + ((a_, sg),), 'unseen': tuple(f for f in faces.get('unseen', ()) if tuple(f) != (a_, sg)), 'ended': {'axis': a_, 'sgn': sg, 'roughM': EBs['roughM'], 'roughScaleM': EBs['roughScaleM']}}
            FL = K.get('flutes'); j_bed = j
            if FL and FL.get('ends'):   # the heart's take 40: a wall whose END is seen (flutes.ends, [axis, side] each): only a stone that reaches that end of the solid is fluted; its end face is made as a face that is seen, with points across it (no `deep`); every other stone of the wall is made as before (an absent key: as before)
                at_end = tuple((a_, sg) for a_, sg in FL['ends'] if (b_hi[a_] >= hi[a_] - 1e-6 if sg > 0 else b_lo[a_] <= lo[a_] + 1e-6))
                if at_end: faces = {**{k: v for k, v in faces.items() if k != 'deep'}, 'seen': tuple(faces.get('seen', ())) + tuple(f for f in at_end if f not in tuple(tuple(g) for g in faces.get('seen', ()))), 'unseen': tuple(f for f in faces.get('unseen', ()) if tuple(f) not in at_end)}; cj = FL.get('courseJoint01', 1.0); l2[1] -= j * (1 - cj); h2[1] += j * (1 - cj); j_bed = j * cj   # the heart's take 41: a fluted end stone's bed joints, above and under it, keep courseJoint01 of the joint drawn for it, so that the flutes run on from course to course over a thin line; what grows in its bed joint follows; no number is drawn for it (an absent key: the joint as drawn)
                else: FL = None
            if FL: faces['flute'] = {**FL, **{k: v for pat, over in K.get('flutesOf', {}).items() if re.search(pat, s['name']) for k, v in over.items()}, 'centre': list(s['centre']), 'half': [z / 2 for z in s['size']]}   # the heart's fluted pier: grooves down its four faces, counted from the solid's own middle; `flutesOf`: a solid whose name a pattern meets has its own numbers over the kind's (an absent key: as before)
            if K.get('brokenTop') and b_hi[1] >= hi[1] - 1e-6: faces['broke'] = {**K['brokenTop'], 'centre': list(s['centre']), 'half': [z / 2 for z in s['size']]}   # and its uppermost stone broken off on a slant
            if tuple(b_lo) in gone: block(Shape(), l2, h2, rng, of=K, **faces); facts['blocks'] += 1; facts['ruinGone'] = facts.get('ruinGone', 0) + 1; continue   # left out: drawn from the seed as before and not kept
            tone_v0 = len(sh.v)
            block(sh, l2, h2, rng, of={**K, **faces['flute']['stone']} if faces.get('flute') and faces['flute'].get('stone') else K, **faces); facts['blocks'] += 1; toned.append((tone_v0, len(sh.v)))   # flutes.stone: a fluted stone takes these numbers over its kind's (the heart's take 40, second form; an absent key: as before)
            if RU and b_lo[1] >= ruin_y - 1e-6:   # a stone kept in a course that may be broken away: its own back, the same stone deep in the joints, shut toward a stone that is kept and short of one that is left out
                bl, bh = list(b_lo), list(b_hi); bl[thin] += ST['backM']; bh[thin] -= ST['backM']; bh[1] -= RU['backInM']
                for at_end, end in ((b_lo[run] - 1e-3, 0), (b_hi[run] + 1e-3, 1)):
                    nb = [o for o in boxes if abs(o[0][1] - b_lo[1]) < 1e-6 and o[0][run] <= at_end <= o[1][run]]; inset = ST['backM'] if not nb else RU['backInM'] if tuple(nb[0][0]) in gone else 0.0
                    if end: bh[run] -= inset
                    else: bl[run] += inset
                if all(bh[a] > bl[a] for a in range(3)): plain(sh, bl, bh, ST['behind']['masks'])
            if kind == 'floor': PAVING.append((l2, h2)); facts['paving'] = facts.get('paving', 0) + 1
            elif kind == 'wall': WALL_STONES.setdefault(s['name'], []).append((list(l2), list(h2), thin, -away))
            grown(sh, kind, l2, h2, j_bed, thin, -away, lo, hi, rng_for(f"{s['name']}:growth:{facts['blocks'] + shift}"))
        if os.environ.get('STONES_OF'): print('STONES', s['name'], facts['blocks'] - before)   # a count for a unit's seedStones rule, on the builder's word alone; it writes nothing
        if kind == 'floor' and 'seedStones' in ST['floor']: shift += ST['floor']['seedStones'] - (facts['blocks'] - before)
        if ov and ov.get('seedStones'): shift += ov['seedStones'][s['name']] - (facts['blocks'] - before)   # a solid whose stones were laid anew counts as it did before (the unit's rule names the count for each solid), so that what grows in the joints of the solids after it stays the same bytes
        core = [(list(lo), list(hi))]
        for v in VOIDS: core = [piece for b in core for piece in without(b[0], b[1], v[0], v[1])]
        if EBs:   # under a wall's broken end the core ends behind the deepest break, from coreDownM under the break's foot upward, so that it does not stand through it
            y_cut = lo[1] + EBs['fromUpM'] - EBs['coreDownM']; deepest = EBs['reachM'][1] + EBs['stepM'] + EBs['roughM']; cut = []
            for b in core:
                if b[1][1] <= y_cut: cut.append(b); continue
                low_b = (list(b[0]), [b[1][0], y_cut, b[1][2]]); up_b = ([b[0][0], max(b[0][1], y_cut), b[0][2]], list(b[1]))
                if EBs['sgn'] < 0: up_b[0][EBs['axis']] += deepest
                else: up_b[1][EBs['axis']] -= deepest
                cut += [q for q in (low_b, up_b) if all(q[1][a] > q[0][a] for a in range(3))]
            core = cut
        for c_lo, c_hi in core:
            l2 = [c_lo[a] + ST['backM'] for a in range(3)]; h2 = [c_hi[a] - ST['backM'] for a in range(3)]
            if 'clearM' in ST['behind']:   # the gate's stone, take 47: on the solid's thin way the core stands at least clearM behind the furthest-back face a stone of its kind may have (a stone under a cap stands back by its own number and the cap's), so that the core's flat face never stands before the stones; an absent key: as before
                t_ = ov.get('thin', min(range(3), key=lambda a: hi[a] - lo[a])); pr_ = min(K.get('proudM', ST['proudM'])[0], 0.0) - (K['cap']['backM'] if K.get('cap') else 0.0); far_ = max(ST['backM'], ST['behind']['clearM'] - pr_)
                l2[t_] = c_lo[t_] + far_; h2[t_] = c_hi[t_] - far_
            if K.get('brokenTop'): h2[1] -= K['brokenTop']['deepM'] + K['brokenTop']['keepM']   # under a broken top the core ends below the break, so that it does not stand through it
            if RU: h2[1] = min(h2[1], ruin_y - RU['backInM'])   # under a wall's broken top the core ends under the lowest course that may be left out
            if round_r is not None:   # under a round floor's stones: a round of the same stone, its top where a box's core would have it
                n = ST.get('roundSides', 32); r = round_r - ST['backM']; top = h2[1]; ring = [(s['centre'][0] + r * math.cos(2 * math.pi * k / n), top, s['centre'][2] - r * math.sin(2 * math.pi * k / n)) for k in range(n)]
                if top > l2[1]: sh.add(ring + [(s['centre'][0], top, s['centre'][2])], [[k, (k + 1) % n, n] for k in range(n)], [(v[0], v[2]) for v in ring] + [(s['centre'][0], s['centre'][2])], [tuple(ST['behind']['masks'])] * (n + 1))
            elif all(h2[a] > l2[a] for a in range(3)): plain(sh, l2, h2, ST['behind']['masks'])       # what is seen between the blocks is the same stone, deep in its joints: shut, wet and bare
        tone_of = K.get('tone')   # the gate, take 57: a solid's laid stones carry the maker's tone (`_TONE`, one number a point; the look lays it onto the surface's own colour): each stone a number of its own (stone01, from a seed of the solid's own, so that no stone's shape moves), darker in broad patches by a noise of the place (patch01 over patchM) and darker low on the wall (low01, gone at lowOverM over the floor); what lies behind the stones, deep in the joints, has behind01. An absent key: no tone, as before
        if tone_of:
            tone_r = rng_for(s['name'] + ':tone'); tone_n = [tone_of['behind01']] * (len(sh.v) - first_point)
            for ta, tb in toned:
                t0_ = tone_r.uniform(*tone_of['stone01'])
                for iv in range(ta, tb):
                    tp = sh.v[iv]; tq = t0_ * (1.0 - tone_of['patch01'] * max(0.0, min(1.0, 0.5 + 0.8 * noise.noise(Vector((tp[0] / tone_of['patchM'] + 17.3, tp[1] / tone_of['patchM'], tp[2] / tone_of['patchM'] + 5.1))))))
                    if tone_of.get('low01'): tq *= 1.0 - tone_of['low01'] * max(0.0, min(1.0, 1.0 - (tp[1] - AREA['floor_y']) / tone_of['lowOverM']))
                    tone_n[iv - first_point] = tq
            sh.tone = (getattr(sh, 'tone', None) or [1.0] * first_point) + tone_n
        if s.get('turn_y_deg'):   # a solid the layout turns about its own upright is laid up square and then turned with all that lies in its joints
            sh.v[first_point:] = [turned(v, s['centre'], s['turn_y_deg']) for v in sh.v[first_point:]]
    return facts

def sides_for(r):
    """How many sides the ring of a root has, by its greatest radius: a thick trunk is round, and only the thinnest strands keep three sides
    (the lead's bound of note n2000, Dec 3, 2026, 8:03 PM MT: thin where the eye does not see it; a six-sided trunk is not handed in)."""
    T = TIER.get('sidesByRadiusM', SH['roots']['sidesByRadiusM']); return next((n for below, n in T if r < below), T[-1][1])

def knot_for(rng):
    """The gnarl of one thick root: a few cords grown into one, winding round it, and lumps of its place. Drawn from a seed of its own, so that no root moves for it."""
    K = SH['roots']['knots']
    return {'cords': rng.choice(K['cords']), 'cord01': rng.uniform(*K['cord01']), 'turnsPerM': rng.uniform(*K['turnsPerM']) * rng.choice((-1, 1)), 'phase': rng.uniform(0, 2 * math.pi), 'lump01': K['lump01'], 'lumpM': K['lumpM'], 'fromSides': K['fromSides'], 'least01': K['least01']}

def tube(sh, pts, radii, sides, tile, both=False, knot=None, tone=True, lies=None, flat=None, bark=None, shade=None, rtone=False, way=False):
    """One root: a tube along its points, a ring of `sides` at each, closed at its tip, and at its start too where that end lies open to the eye (`both`).
    With `knot` and sides enough to show it, the ring is no circle: cords wind round the root and it is lumpy.
    With `flat` the ring is pressed against what the root lies on: thinner the way `off` looks (off the stone), wider across, its underside where a round root's was.
    With `tone` its corners carry the look's masks, so that the roots are not of one colour: each root is damp or dry as a whole, by the place it starts at,
    damper or drier along its length, and green gathers on it in patches. The same root has the same masks in every set.
    With `bark` (the gate's take 38; the lead's note n3047 of Dec 6, 2026, line 1: the roots pour like wax and end in blunt knobs; the bark goes into the shape itself)
    the root ends in a point (over its last bark.tipM it thins to bark.tipLeast01 of its end), and a root of bark.fromM or thicker is no smooth ring: its way is laid
    again in steps of bark.stepM (a curve through its points), and its ring is cut into plates between furrows that run along it: as many as its girth holds at
    bark.ridgeM each, a furrow of bark.furrow01 of a plate's pitch and bark.deep01 of the radius deep, closing in places where two plates run into one; each furrow
    wanders round the root by its own noise; each plate stands off in steps along its length (bark.plate01, bark.plateM, bark.plateSteps, bark.plateGain: it flakes); burls stand
    out where a noise of the place passes bark.burlFrom. No number is drawn for it: a root's bark follows from where it starts. A smaller set lays longer steps and
    two points to a plate. A call without it is made as before.
    With `shade` (the hall's take 55) each corner's third mask (how open the skin lies) is what shade(p, out, bw, kc) gives for the ring's middle, the corner's way out of it,
    its bark's share of the radius and its place between two cords (None where the root has no cords); the tip takes its last ring's mean. A call without it is made as before.
    With `way` (the heart's take 53) every point of the root says which way the root runs there (the file's own attribute `_ALONG`, in the layout's frame): the look lays a
    surface's grain along it. Without it the grain follows the tangents of the root's map, which run round the root (MEASURED from the built files). A call without it is made as before."""
    V, F, UV, C, along = [], [], [], [], 0.0; AW = []
    T = SH['roots'].get('tone') if tone else None
    RT = rtone if isinstance(rtone, dict) else (SH.get('wallGrowth') or {}).get('rootTone') if (not lies or rtone) else None   # (the heart's take 55: `rtone` may be a tone of the kind's own, with the keys of wallGrowth.rootTone)   # (the heart's take 49: with `rtone` a root that passes `lies` carries it too: the tree's roots down its trunk)   # the gate, take 58: each root a tone of its own (the maker's tone, `_TONE`): a number for the whole root from the place it starts at, darker in the bed of a bark furrow and in places along its length. No seed draws for it. A unit without the key: as before
    TNs = []
    if RT: hq = math.sin(pts[0][0] * 12.9898 + pts[0][1] * 78.233 + pts[0][2] * 37.719) * 43758.5453; rt0 = lerp(RT['root01'][0], RT['root01'][1], hq - math.floor(hq))
    if T:
        q = Vector(pts[0]) / T['rootScaleM']; damp = lerp(T['wet01'][0], T['wet01'][1], max(0.0, min(1.0, 0.5 + T['spread'] * noise.noise(Vector((q.x, q.y + 53.9, q.z))))))
    def masks_at(p):
        if not T: return OPEN
        wet = max(0.0, min(1.0, damp + T['alongWet01'] * noise.noise(Vector((p.x / T['alongScaleM'] + 9.1, p.y / T['alongScaleM'], p.z / T['alongScaleM']))) ))
        moss = max(0.0, min(1.0, (0.5 + 0.5 * noise.noise(Vector((p.x / T['mossScaleM'], p.y / T['mossScaleM'] + 27.4, p.z / T['mossScaleM']))) - T['mossFrom01']) * T['mossTimes']))
        return (moss, wet, OPEN[2])
    if TIER.get('capSides'): sides = max(3, min(sides, sides_for(max(radii))))                     # a smaller set: no root has more sides than its thickness asks
    mg = TIER.get('mergeThin')
    if mg and max(radii) < mg['belowM']:                                                           # a smaller set: of so many thin strands one stands, thicker, where it stood
        THIN['seen'] += 1
        if THIN['seen'] % mg['of']: return
        radii = [r * math.sqrt(mg['of']) for r in radii]
    n = TIER.get('everyPoint', 1)
    if n > 1 and len(pts) > 3:                                                                     # a smaller set: longer segments, the same ends
        keep = sorted(set(range(0, len(pts), n)) | {len(pts) - 1}); pts = [pts[i] for i in keep]; radii = [radii[i] for i in keep]
    BK = None
    if bark and len(pts) > 2:
        cum = [0.0]
        for a_, b_ in zip(pts, pts[1:]): cum.append(cum[-1] + math.dist(a_, b_))
        if bark.get('tipM') and cum[-1] > 0: radii = [r * max(bark['tipLeast01'], min(1.0, (cum[-1] - c) / min(bark['tipM'], cum[-1]))) ** bark['tipPower'] for r, c in zip(radii, cum)]
        if max(radii) >= bark['fromM'] and cum[-1] > 0:
            BK = bark; small = TIER.get('treeRootEveryPoint', 1) > 1 or bool(TIER.get('barkSmall')); step = BK['stepM'] * (BK['roughStep'] if small else 1); P = [Vector(q) for q in pts]; np_, nr_ = [], []; k_ = max(2, round(cum[-1] / step)); seg = 0
            for j_ in range(k_ + 1):                                                                   # the root's way laid again, evenly, through its points
                s_ = cum[-1] * j_ / k_
                while seg < len(P) - 2 and cum[seg + 1] < s_: seg += 1
                u_ = (s_ - cum[seg]) / (cum[seg + 1] - cum[seg]) if cum[seg + 1] > cum[seg] else 0.0; p0, p1, p2, p3 = P[max(seg - 1, 0)], P[seg], P[seg + 1], P[min(seg + 2, len(P) - 1)]
                np_.append(tuple(0.5 * (2 * p1 + (p2 - p0) * u_ + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u_ * u_ + (3 * p1 - p0 - 3 * p2 + p3) * u_ ** 3))); nr_.append(lerp(radii[seg], radii[seg + 1], u_))
            pts, radii = np_, nr_
            bn = max(BK['ridges'][0], min(BK['ridges'][1], round(2 * math.pi * max(radii) / (BK['ridgeM'] * (BK['roughRidge'] if small else 1))))); per = 2 if small else 3; sides = bn * per
            bph = (pts[0][0] * 12.9898 + pts[0][1] * 78.233 + pts[0][2] * 37.719) % 1000.0
            if knot: knot = {**knot, 'cord01': knot['cord01'] * BK.get('cord01Times', 1.0), **({'crease01': BK['crease01'], 'creasePower': BK['creasePower'], 'least01': BK.get('knotLeast01', knot['least01'])} if BK.get('crease01') else {})}   # the gate's take 49 (the lead's note n3047, line 1): bark.crease01: the cords of a barked root part by creases (see below); absent key: bytes as before
    if knot and sides < knot['fromSides']: knot = None
    for i, p in enumerate(pts):
        p = Vector(p); d = (Vector(pts[min(i + 1, len(pts) - 1)]) - Vector(pts[max(i - 1, 0)])).normalized()
        u = d.cross(Vector((1, 0, 0)) if abs(d.x) < 0.9 else Vector((0, 0, 1))).normalized(); v = d.cross(u)
        if BK:                                                                                     # take 38: the ring is carried along the root without a twist, so that a furrow runs on from ring to ring
            if i and (pu - d * pu.dot(d)).length > 1e-6: u = (pu - d * pu.dot(d)).normalized(); v = d.cross(u)
            pu = u
        if i: along += (p - Vector(pts[i - 1])).length
        if way:                                                                                    # take 54: with way.turnDeg the way named is held over a stretch of the root and is taken anew only where the root has turned by more than that from it
            if not isinstance(way, dict) or not AW or math.degrees(wd.angle(d)) > way['turnDeg']: wd = d.copy()
            AW += [tuple(wd)] * sides
        if not lies and not shade: C += [masks_at(p)] * sides
        if shade: mk = masks_at(p)
        for k in range(sides):
            t = 2 * math.pi * k / sides; bw = 1.0; kc = None
            if BK:                                                                                 # take 38: plates between wandering furrows
                bj, bm = divmod(k, per); pitch = 2 * math.pi / bn
                w0 = noise.noise(Vector((bph + bj * 7.31, along / BK['wanderScaleM'], 0.0))) * BK['wander01']; w1 = noise.noise(Vector((bph + ((bj + 1) % bn) * 7.31, along / BK['wanderScaleM'], 0.0))) * BK['wander01']
                t = (bj + w0) * pitch + ((1 + w1 - w0) * pitch * ((BK['furrow01'] / 2 if bm == 1 else 1 - BK['furrow01'] / 2) if per == 3 else 0.5) if bm else 0.0)
                if bm == 0: bw = 1 - BK['deep01'] * max(0.0, min(1.0, 0.5 + BK['furrowFade'] * noise.noise(Vector((bph + bj * 3.17, along / BK['fadeScaleM'], 5.5)))))
                else: bw = 1 + BK['plate01'] * (min(BK['plateSteps'] - 1, math.floor(max(0.0, min(0.999, noise.noise(Vector((bph + bj * 5.71, along / BK['plateM'], 9.9))) * BK['plateGain'] * 0.5 + 0.5)) * BK['plateSteps'])) / max(1, BK['plateSteps'] - 1) - 0.5)
            out = u * math.cos(t) + v * math.sin(t); rr = radii[i] * bw
            if RT: TNs.append(rt0 * (1 - RT['furrow01'] * (max(0.0, min(1.0, (1 - bw) / BK['deep01'])) if BK and BK['deep01'] > 0 else 0.0)) * (1 - RT['along01'] * max(0.0, min(1.0, 0.5 + RT['alongGain'] * noise.noise(Vector((p.x / RT['alongScaleM'] + 4.7, p.y / RT['alongScaleM'], p.z / RT['alongScaleM'] + 11.3)))))) * ((lambda u: 1.0 + (RT['up']['to'] - 1.0) * u * u * (3 - 2 * u))(max(0.0, min(1.0, (p.y - RT['up']['fromYM']) / (RT['up']['toYM'] - RT['up']['fromYM'])))) if RT.get('up') else 1.0))   # take 66: `rootTone.up`: as the trunk's `tone.up`; without the key as before
            if BK:
                w3 = (p + out * radii[i]) / BK['burlM']; rr *= 1 + BK['burl01'] * max(0.0, noise.noise(Vector((w3.x + bph, w3.y, w3.z))) - BK['burlFrom']) / (1 - BK['burlFrom'])
            if lies: C.append(lies(p, out))                                                        # a root that lies on a skin: its own masks round the ring
            if knot:
                w = (p + out * rr) / knot['lumpM']
                kph = knot['cords'] * t + knot['phase'] + 2 * math.pi * knot['turnsPerM'] * along; kc = math.cos(kph)
                if knot.get('crease01'): kc = lerp(kc, 2 * abs(math.cos(kph / 2)) ** knot['creasePower'] - 1, knot['crease01'])   # take 49: between two cords the ring falls to a sharp crease (a cusp) where a cosine made a round trough: a bundle of cords, not a fluted pipe
                rr *= max(knot['least01'], 1 + knot['cord01'] * kc + knot['lump01'] * noise.noise(Vector((w.x + knot['phase'], w.y, w.z))))
            if shade: C.append((mk[0], mk[1], shade(p, out, bw, kc)))                              # the hall's take 55: the root shades itself
            if flat:                                                                               # the gate's take 12: a stout root lies pressed on the stone, broader than it is high
                nf = flat['off'] - d * flat['off'].dot(d)
                if nf.length > 1e-6:
                    nf.normalize(); wf = d.cross(nf); V.append(tuple(p - nf * radii[i] * (1 - flat['thin01']) + (nf * out.dot(nf) * flat['thin01'] + wf * out.dot(wf) * flat['wide01']) * rr)); UV.append((k / sides, along / tile)); continue
            V.append(tuple(p + out * rr)); UV.append((k / sides, along / tile))
    for i in range(len(pts) - 1):
        for k in range(sides):
            a, b = i * sides + k, i * sides + (k + 1) % sides; F.append([a, b, b + sides, a + sides])
    V.append(tuple(pts[-1])); UV.append((0.5, along / tile)); C.append(masks_at(Vector(pts[-1])) if not shade else (*masks_at(Vector(pts[-1]))[:2], sum(c[2] for c in C[-sides:]) / sides)); tip = len(V) - 1; last = (len(pts) - 1) * sides
    F += [[last + (k + 1) % sides, last + k, tip] for k in range(sides)]
    if way: AW.append(AW[-1])
    if way and both: AW.append(AW[0])
    if both: V.append(tuple(pts[0])); UV.append((0.5, 0.0)); C.append(masks_at(Vector(pts[0])) if not shade else (*masks_at(Vector(pts[0]))[:2], sum(c[2] for c in C[:sides]) / sides)); F += [[k, (k + 1) % sides, len(V) - 1] for k in range(sides)]
    if RT:   # take 58: the tone of each point of this root after those the shape held before it (a point that was no tube's: the plain tone)
        had = getattr(sh, 'tone', None) or []; sh.tone = had + [RT['plain']] * (len(sh.v) - len(had)) + TNs + [rt0] * (len(V) - len(TNs))
    if way: assert len(AW) == len(V), (len(AW), len(V))
    if way or sh.along: sh.along = sh.along + [(0.0, -1.0, 0.0)] * (len(sh.v) - len(sh.along)) + (AW if way else [(0.0, -1.0, 0.0)] * len(V))   # take 53: a point of the shape that says nothing: down
    sh.add(V, F, UV, C)

def hung(s):
    """How a root solid of the layout is filled: as roots that hang from its top, or as roots that lie along it."""
    R = SH['roots']
    if s['size'][1] <= R['lying']['flatBelowM']: return 'lying'
    return 'thin' if s['size'][2] <= R['thin']['sheetBelowM'] else 'thick'

def build_roots():
    """The roots of the layout's root solids, as they stand before any hand has cut them: a hanging root stays inside its solid's box; a lying one keeps its height and its run, and wanders across."""
    R = SH['roots']; facts = {'solids': 0, 'roots': 0}
    for s in AREA['solids']:
        if s['kind'] != 'root': continue
        how = hung(s); K = R[how]; lo, hi = box_of(s); rng = rng_for(s['name']); rng_k = rng_for(s['name'] + ':knots'); part = f'{UNIT}.{slug(s["name"])}'; sh = shape(part, slug(R['material'])); facts['solids'] += 1
        turn = math.radians(s.get('turn_y_deg', 0)); c = s['centre']
        def placed(q):
            """A point given along and across the solid, as it stands in the hall: turned about the solid's middle as the layout turns it."""
            dx, dz = q[0] - c[0], q[2] - c[2]
            return [c[0] + dx * math.cos(turn) + dz * math.sin(turn), q[1], c[2] - dx * math.sin(turn) + dz * math.cos(turn)]
        def one(K, how, fine=False):
            r0 = rng.uniform(*(K['fineRadiusM'] if fine else K['radiusM'])) * (1.0 if fine or rng.random() > K.get('stoutShare01', 0) else K.get('stoutTimes', 1)); off = rng.uniform(0, 1000); pts, radii = [], []
            keep = lambda q, r: [max(lo[a] + r, min(hi[a] - r, q[a])) for a in range(3)]
            if how == 'lying':
                # Its gnarl is drawn first: with its cords and lumps at their most it still keeps the solid's height.
                # A lying root keeps the solid's height and its run along the solid; across it, it wanders past the solid's edge as dressing (the layout's box is 0.4 m across).
                kn = knot_for(rng_k); r0 = min(r0, (hi[1] - lo[1]) / 2 / (1 + kn['cord01'] + kn['lump01'])); L = min(rng.uniform(*K['lengthM']), hi[0] - lo[0]); x0 = rng.uniform(lo[0], hi[0] - L); z0 = rng.uniform(lo[2] + r0, hi[2] - r0); m = max(2, round(L / K['stepM']))
                lean = rng.uniform(-1, 1) * K['fanM']
                if K.get('laid'):
                    # Laid by the picture (addendum 014, rule 5: the layout's box is a start): each runs from the foot of the roots down the wall, over the floor,
                    # to an end short of the point the addendum names, so that the floor under the gap's patch stays bare and nothing of it stands before the patch.
                    D = K['laid']; G = [g for g in SH['wallStrands']['groups'] if g['name'] == D['from']][0]; wall = {o['name']: o for o in AREA['solids']}[G['at']]; w_lo, w_hi = box_of(wall)
                    inward = 1 if wall['centre'][0] < MID[0] else -1; face = w_hi[0] if inward > 0 else w_lo[0]; za = box_of({o['name']: o for o in AREA['solids']}[G['runsOnFrom']])[0][2]; zb = G['zTo']
                    S = Vector((face + inward * rng.uniform(*D['offWallM']), 0, lerp(za, zb, rng.uniform(*D['along01'])))); E = Vector((D['to'][0] - inward * rng.uniform(*D['shortM']), 0, D['to'][1] + rng.uniform(*D['endSpreadM'])))
                    r0 = min(rng.uniform(*D['radiusM']), (hi[1] - lo[1]) / 2 / (1 + kn['cord01'] + kn['lump01'])); L = (E - S).length; m = max(3, round(L / K['stepM'])); side = Vector((-(E - S).z, 0, (E - S).x)).normalized(); bow = rng.uniform(*D['bowM'])
                    for i in range(m + 1):
                        t = i / m; r = r0 * lerp(1.0, K['tip01'], t ** D['tipPower']); swing = math.sin(math.pi * t)
                        q = S.lerp(E, t) + side * (bow * swing + noise.noise(Vector((L * t / K['meanderScaleM'], off, 3.3))) * D['meanderM'] * swing + noise.noise(Vector((L * t / K['swayScaleM'], off, 0))) * D['swayM'] * swing)
                        if inward * (q.x - D['to'][0]) > -r - D['shortM'][0]: q.x = D['to'][0] - inward * (r + D['shortM'][0])     # never past the line the addendum's sum has clear of the patch
                        pts.append([q.x, AREA['floor_y'] + r * (1 + D['liftAtWall01'] * (1 - t) ** 3), q.z]); radii.append(r)
                for i in range(m + 1) if not K.get('laid') else ():
                    t = i / m; r = r0 * lerp(1.0, K['tip01'], t) * lerp(K['start01'], 1.0, min(1.0, t / K['startOver01'])); x = x0 + L * t
                    z = z0 + lean * (t - 0.5) + noise.noise(Vector((x / K['swayScaleM'], off, 0))) * K['swayM']; y = lo[1] + r + (hi[1] - lo[1] - 2 * r) * (0.5 + 0.5 * noise.noise(Vector((x / K['swayScaleM'], off, 7.7))))
                    z += noise.noise(Vector((x / K['meanderScaleM'], off, 3.3))) * K['meanderM']
                    q = keep([x, y, z], r); q[2] = z; pts.append(placed(q)); radii.append(r)
                tube(sh, pts, radii, max(K['sides'], sides_for(max(radii))), R['tileM'], both=True, knot=kn); facts['roots'] += 1
                for _f in range(rng.randint(*K['forks'])):                                                          # a side root turns off it and thins out
                    i0 = rng.randrange(1, max(2, len(pts) - 2)); a = math.radians(rng.uniform(*K['forkTurnDeg'])) * rng.choice((-1, 1)); Lf = rng.uniform(*K['forkLengthM']); k = max(2, round(Lf / K['stepM']))
                    d = Vector(pts[i0 + 1]) - Vector(pts[i0]); d.y = 0; d.normalize(); d = Vector((d.x * math.cos(a) - d.z * math.sin(a), 0, d.x * math.sin(a) + d.z * math.cos(a))); rf = radii[i0] * K['forkRadius01']; fp, fr = [], []
                    for j in range(k + 1):
                        t = j / k; q = Vector(pts[i0]) + d * (Lf * t); side = Vector((-d.z, 0, d.x)) * (noise.noise(Vector((off + 31 * (_f + 1), Lf * t / K['swayScaleM'], 2.2))) * K['swayM'] * t)
                        rr = rf * lerp(1.0, K['tip01'], t); fx = q.x + side.x
                        if K.get('laid') and inward * (fx - K['laid']['to'][0]) > -rr - K['laid']['shortM'][0]: fx = K['laid']['to'][0] - inward * (rr + K['laid']['shortM'][0])   # a side root keeps the patch clear too
                        fp.append([fx, lo[1] + rr, q.z + side.z]); fr.append(rr)
                    tube(sh, fp, fr, 4, R['tileM']); facts['roots'] += 1
                return
            else:
                L = (hi[1] - lo[1]) * rng.uniform(*K['length01']); x0 = rng.uniform(lo[0] + r0, hi[0] - r0); z0 = rng.uniform(lo[2] + r0, hi[2] - r0)
                if HK:                                                                                           # gathered into hanks (see below): the strand hangs in one of them, near its middle line, and no longer than the hank reaches
                    hx, hh, hr = HK[rng_h.randrange(len(HK))]; x0 = max(lo[0] + r0, min(hi[0] - r0, hx + hh * max(-2.0, min(2.0, rng_h.gauss(0, 1))))); L = min(L, (hi[1] - lo[1]) * hr * rng_h.uniform(K['hanks']['within01'], 1.0))
                m = max(2, round(L / (K['stepM'] * (K.get('fineStepTimes', 1) if fine else 1))))
                for i in range(m + 1):
                    t = i / m; r = r0 * lerp(1.0, K['tip01'], t) * (lerp(1.0, K['tail']['tip01'], ((t - K['tail']['from01']) / (1 - K['tail']['from01'])) ** K['tail']['power']) if K.get('tail') and not fine and t > K['tail']['from01'] else 1.0); y = hi[1] - L * t; sway = K['swayM'] * min(1.0, (L * t) / K['swayAfterM'])
                    x = x0 + noise.noise(Vector((off, y / K['swayScaleM'], 0))) * sway + noise.noise(Vector((off, y / K['wobbleScaleM'], 3.1))) * K['wobbleM']
                    z = z0 + noise.noise(Vector((off, y / K['swayScaleM'], 5.3))) * sway + noise.noise(Vector((off, y / K['wobbleScaleM'], 9.2))) * K['wobbleM']
                    q = keep([x, y, z], r); q[1] = y; pts.append(placed(q)); radii.append(r)
            tube(sh, pts, radii, 3 if fine else max(K['sides'], sides_for(max(radii))) if how == 'thick' else K['sides'], R['tileM'], knot=knot_for(rng_k) if how == 'thick' and not fine else None); facts['roots'] += 1
        area = (hi[0] - lo[0]) * (hi[2] - lo[2])
        # Hanks (the hall's take 45): where the shapes ask for it, the hung strands of a solid are gathered into so many hanks across its width, each with a middle line of its
        # own (one a slot, shifted within it), a half width and a reach of its own, with gaps between them; drawn from a seed of their own, so that every other draw stays as it was.
        HK = None; H = K.get('hanks') if how != 'lying' else None
        if H:
            rng_h = rng_for(s['name'] + ':hanks'); n_h = rng_h.randint(*H['count']); slot = (hi[0] - lo[0]) / n_h
            HK = [(lo[0] + slot * (j + 0.5 + rng_h.uniform(-H['shift01'], H['shift01'])), rng_h.uniform(*H['halfM']), rng_h.uniform(*H['reach01'])) for j in range(n_h)]
        for _ in range(max(1, round(K['perSquareM'] * area)) if how != 'lying' else rng.randint(*K['laid']['count']) if K.get('laid') else K['count']): one(K, how)
        for _ in range(round(K.get('finePerSquareM', 0) * area * (H['fineShare01'] if H else 1))): one(K, how, True)
        if H and TIER.get('mergeThin') and K['fineRadiusM'][1] < TIER['mergeThin']['belowM']:   # a smaller set counts its thin strands on from solid to solid (of so many one stands): the fine strands not made here are counted as before, so that every other file keeps its bytes
            THIN['seen'] += round(K.get('finePerSquareM', 0) * area) - round(K.get('finePerSquareM', 0) * area * H['fineShare01'])
        T = K.get('trunks', {}).get(s['name'])
        if T: facts['trunks'] = facts.get('trunks', 0) + trunks_of(s, T, sh, placed)
    return facts

def trunks_of(s, T, sh, placed):
    """Trunks grown together inside a thick hanging curtain (take 39; the lead's note n2550, point 4): they start apart under the roof, are bound into one mass at the
    solid the shapes name, lower down, and their feet run out over the floor. Every point of them keeps inside the root solid's box; they are drawn from seeds of
    their own, so that every root of the curtain stays where it was."""
    R = SH['roots']; lo, hi = box_of(s); rt = rng_for(s['name'] + ':trunks'); rk = rng_for(s['name'] + ':trunks:knots'); P = {o['name']: o for o in AREA['solids']}[T['at']]; zc = P['centre'][2] + T.get('alongM', 0.0)   # take 48: the trunks may stand alongM along the hall from the solid they are named by
    inward = 1 if P['centre'][0] < MID[0] else -1; side = lo[0] if inward > 0 else hi[0]; made = 0; H = hi[1] - lo[1]
    def kept(q, r): return [max(lo[a] + r, min(hi[a] - r, q[a])) for a in range(3)]
    for _ in range(rt.randint(*T['count'])):
        r0 = rt.uniform(*T['radiusM']); off = rt.uniform(0, 1000); xt = side + inward * (r0 + rt.uniform(*T['offM'])); zt = zc + rt.uniform(-1, 1) * T['spreadTopM']
        xb = side + inward * (r0 + rt.uniform(*T['offM'])); zb = zc + rt.uniform(-1, 1) * T['spreadM']; flare = rt.uniform(*T['flareM']); m = max(4, round(H / T['stepM'])); pts, radii = [], []
        for i in range(m + 1):
            t = i / m; y = hi[1] - H * t; b = min(1.0, t / T['boundBy01']); b = b * b * (3 - 2 * b)
            r = r0 * lerp(T['top01'], 1.0, t) * (1 + T['gnarl01'] * noise.noise(Vector((off, y / T['gnarlScaleM'], 4.4))))
            out = flare * max(0.0, 1 - (y - lo[1]) / T['flareOverM']) ** 2
            x = lerp(xt, xb, b) + inward * (out + abs(noise.noise(Vector((off, y / T['bendScaleM'], 1.3)))) * T['bendM']); z = lerp(zt, zb, b) + noise.noise(Vector((off, y / T['bendScaleM'], 6.1))) * T['bendM']
            pts.append(kept([x, y, z], r * T['keepTimes'])); radii.append(r)
        run = rt.uniform(*T['footRunM']); a = math.radians(rt.uniform(-1, 1) * T['footFanDeg']); x, y, z = pts[-1]; k = max(2, round(run / T['stepM']))   # its foot runs out over the floor
        for i in range(1, k + 1):
            t = i / k; r = radii[m] * lerp(1.0, T['footTip01'], t); pts.append(kept([x + inward * math.cos(a) * run * t, lo[1], z + math.sin(a) * run * t], r * T['keepTimes'])); radii.append(r)
        tube(sh, [placed(q) for q in pts], radii, max(T['sides'], sides_for(max(radii))), R['tileM'], knot=knot_for(rk), bark=R.get('heavyBark') if T.get('bark') else None); made += 1
        for _c in range(rt.randint(*T['companions'])):                                                             # thinner stems wind round it and go down its foot with it
            share = rt.uniform(*T['companionRadius01']); a0 = rt.uniform(0, 2 * math.pi); turns = rt.uniform(*T['companionTurns']) * rt.choice((-1, 1)); cp, cr = [], []
            for i, q in enumerate(pts):
                a = a0 + 2 * math.pi * turns * min(i, m) / m; rc = radii[i] * share; o = radii[i] + rc * 0.5
                cp.append(kept([q[0] + inward * abs(math.cos(a)) * o, q[1], q[2] + math.sin(a) * o], rc * T['keepTimes'])); cr.append(rc)
            tube(sh, [placed(q) for q in cp], cr, max(4, sides_for(max(cr))), R['tileM'], knot=knot_for(rk)); made += 1
    return made

def build_wall_strands():
    """Strands down the wall faces, as dressing (the manager's ruling of Dec 3, 2026, 6:21 PM MT): they lie against the face of the layout's solid each group names,
    are no solid, carry no state and are never cut. A thick one flares out over the floor at its foot; in front of a void only thin ones hang."""
    W = SH['wallStrands']; solids = {s['name']: s for s in AREA['solids']}; facts = {'groups': 0, 'strands': 0}; floor = AREA['floor_y']
    for G in W['groups']:
        s = solids[G['at']]; lo, hi = box_of(s); rng = rng_for('strands:' + G['name']); rng_k = rng_for('strands:' + G['name'] + ':knots'); part = f'{UNIT}.{slug(G["name"])}'; sh = shape(part, slug(W['material'])); facts['groups'] += 1
        DRESSING.append({'part': part, 'name': G['name'], 'at': G['at']}); seen0 = THIN['seen']
        inward = 1 if s['centre'][0] < MID[0] else -1; face = hi[0] if inward > 0 else lo[0]                       # the face toward the hall's middle
        z0 = G.get('zFrom', box_of(solids[G['runsOnFrom']])[0][2] if 'runsOnFrom' in G else hi[2]); z1 = G.get('zTo', lo[2]); top = floor + G['topM']
        P = G.get('grip'); rng_g = rng_for('strands:' + G['name'] + ':grip')                                       # a group whose thick roots grip the wall's stones (take 43)
        keep_off = [box_of(o) for o in AREA['solids'] if o is not s and o['kind'] in P['keepOffKinds']] if P else []
        def fingers(pts, radii, m, foot):
            """Fingers off a thick root along the wall's face, to one side or the other, each lying on the stones and thinning to a point; none into the wall, none into a thing the shapes say to keep off."""
            g = P['keepOffM']; y = top - rng_g.uniform(*P['everyM'])
            while y > foot + P['overFloorM']:
                i = min(m, max(0, round((top - y) / (top - foot) * m))); q = pts[i]; side = rng_g.choice((-1, 1)); L = rng_g.uniform(*P['lengthM']); rf = radii[i] * rng_g.uniform(*P['radius01']); drop = rng_g.uniform(*P['dropM']); sv = rng_g.uniform(0, 1000)
                k = max(3, round(L / P['stepM'])); fp, fr = [], []
                for j in range(k + 1):
                    t = j / k; r = rf * lerp(1.0, P['tip01'], t); lie = face + inward * (r + P['clearM'])
                    fp.append([lerp(q[0], lie, min(1.0, t / P['reach01'])), q[1] - drop * t * t + noise.noise(Vector((sv, t * L / P['bendScaleM'], 3.3))) * P['bendM'] * t, q[2] + side * L * t]); fr.append(r)
                if lo[2] + g < fp[-1][2] < hi[2] - g and not any(b0[0] - g < f[0] < b1[0] + g and b0[1] - g < f[1] < b1[1] + g and b0[2] - g < f[2] < b1[2] + g for f in fp for b0, b1 in keep_off):
                    tube(sh, fp, fr, max(4, sides_for(max(fr))), SH['roots']['tileM'], shade=shade_of(foot)); facts['fingers'] = facts.get('fingers', 0) + 1
                y -= rng_g.uniform(*P['everyM'])
        SD = W.get('shade'); LP = [Vector(next(f['p'] for f in AREA['fires'] if f['name'] == nm)) for nm in SD['lightFrom']] if SD else None; FD = (SH['roots'].get('heavyBark') or {}).get('deep01')
        def shade_of(foot, comps=(), own=None):
            """The hall's take 55 (the deputy's note n3062: the hanging roots at the left are flat brown sheets): how open each corner of a strand lies, for the look's third mask
            (it darkens a skin that is shut in and takes the glance and the soft light off it). A corner turned away from the hall's light (shade.lightFrom: fires of the layout, read by their
            names; the way to each counts by one over the square of how far it is) is shut down to shade.least01, round the ring by the half of the cosine to the power shade.power; a furrow of the bark by
            shade.furrow01; the crease between two cords by shade.crease01; a trunk's flank where a stem winds past it by shade.beside01 (from the cosine shade.besideFrom on);
            a stem's side toward its trunk by shade.inner01. No number is drawn for it and no point moves. Without the shapes' key `shade`: None, and every file as before."""
            if not SD: return None
            def way(c, t_): a = c[0] + 2 * math.pi * c[1] * t_; return Vector((inward * abs(math.cos(a)), 0.0, math.sin(a)))
            def f(p, out, bw, kc):
                lw = Vector((0.0, 0.0, 0.0))
                for lp in LP: lw += (lp - p).normalized() / max(1e-6, (lp - p).length_squared)
                o = lerp(SD['least01'], 1.0, (0.5 + 0.5 * out.dot(lw.normalized())) ** SD['power']); t_ = max(0.0, min(1.0, (top - p.y) / (top - foot))) if top > foot else 0.0
                if bw < 1 and FD: o *= 1 - SD['furrow01'] * min(1.0, (1 - bw) / FD)
                if kc is not None and kc < 0: o *= 1 + SD['crease01'] * kc
                for c in comps:
                    s_ = out.dot(way(c, t_))
                    if s_ > SD['besideFrom']: e_ = (s_ - SD['besideFrom']) / (1 - SD['besideFrom']); o *= 1 - SD['beside01'] * e_ * e_ * (3 - 2 * e_)
                if own: o *= 1 - SD['inner01'] * max(0.0, -out.dot(way(own, t_)))
                return max(0.0, min(1.0, o))
            return f
        def strand(r0, sides, z, foot, flare=0.0, off=None):
            seedv = rng.uniform(0, 1000); off = rng.uniform(*G.get('offWallM', W['offWallM'])) if off is None else off; m = max(3, round((top - foot) / W['stepM'])); pts, radii = [], []
            for i in range(m + 1):
                t = i / m; y = top - (top - foot) * t; r = r0 * lerp(W['tip01'], 1.0, t) if flare else r0 * lerp(1.0, W['tip01'], t)
                r *= 1 + W.get('gnarl01', 0) * noise.noise(Vector((seedv, y / W.get('gnarlScaleM', 1), 4.4)))        # it swells and narrows along its length
                out = flare * max(0.0, 1 - (y - foot) / W['flareOverM']) ** 2
                x = face + inward * (r + off + out + abs(noise.noise(Vector((seedv, y / W['windScaleM'], 1.3)))) * W['windM'] * 0.5 + abs(noise.noise(Vector((seedv, y / W.get('kinkScaleM', 1), 8.8)))) * W.get('kinkM', 0))
                pts.append([x, max(y, foot + r), z + noise.noise(Vector((seedv, y / W['windScaleM'], 6.1))) * W['windM'] + noise.noise(Vector((seedv, y / W.get('kinkScaleM', 1), 2.7))) * W.get('kinkM', 0)]); radii.append(r)
            if flare:                                                                                              # and its foot runs out over the floor
                run = rng.uniform(*G.get('flareRunM', W['flareRunM'])); bend = rng.uniform(-0.6, 0.6); x, y, z = pts[-1]; k = max(2, round(run / W['stepM']))
                for i in range(1, k + 1):
                    t = i / k; r = r0 * lerp(1.0, 0.3, t); pts.append([x + inward * run * t, foot + r, z + bend * run * t]); radii.append(r)
            comps = [(rng.uniform(*W['companionRadius01']), rng.uniform(0, 2 * math.pi), rng.uniform(*W['companionTurns']) * rng.choice((-1, 1))) for _c in range(rng.randint(*W['companions']))] if flare else []   # take 55: the stems' numbers, drawn before the trunk is made (the same draws in the same order; the trunk and its fingers draw from seeds of their own)
            tube(sh, pts, radii, max(sides, sides_for(max(radii))) if flare else sides, SH['roots']['tileM'], knot=knot_for(rng_k) if flare else None, bark=SH['roots'].get('heavyBark') if flare and G.get('bark') else None, shade=shade_of(foot, comps=[c[1:] for c in comps])); facts['strands'] += 1   # the hall's take 48: a thick strand of a group that says `bark` has its bark in its shape and ends in a point
            if flare and P: fingers(pts, radii, m, foot)
            if flare:                                                                                              # a thick trunk is a few stems grown together: thinner ones wind round it
                for share, a0, turns in comps:
                    cp, cr = [], []
                    for i, q in enumerate(pts[:m + 1]):
                        a = a0 + 2 * math.pi * turns * i / m; rc = radii[i] * share; out = radii[i] + rc * 0.5
                        cp.append([q[0] + inward * abs(math.cos(a)) * out, max(q[1], foot + rc), q[2] + math.sin(a) * out]); cr.append(rc)
                    tube(sh, cp, cr, max(4, sides_for(max(cr))), SH['roots']['tileM'], knot=knot_for(rng_k), shade=shade_of(foot, own=(a0, turns))); facts['strands'] += 1
        if 'twist' in G:                                                                                           # strands that wind into one trunk and go to the floor as one
            n = rng.randint(*G['twist']); zc = s['centre'][2]; m = max(3, round((top - floor) / (W['stepM'] / 2)))
            for j in range(n):
                a0 = 2 * math.pi * j / n; r0 = rng.uniform(*W['thinRadiusM']) * 1.6; zs = zc + rng.uniform(-1, 1) * G['spreadM']; pts, radii = [], []
                for i in range(m + 1):
                    t = i / m; y = top - (top - floor) * t; b = min(1.0, (top - y) / G['boundByM']); b = b * b * (3 - 2 * b); a = a0 + 2 * math.pi * G['turns'] * t
                    cx = face + inward * (G['boundM'] + r0); x = lerp(face + inward * (r0 + 0.02), cx + math.cos(a) * G['boundM'] * 0.7, b); z = lerp(zs, zc + math.sin(a) * G['boundM'], b)
                    pts.append([x, max(y, floor + r0), z]); radii.append(r0 * lerp(1.0, 1.25, t))
                tube(sh, pts, radii, 4, SH['roots']['tileM'], shade=shade_of(floor)); facts['strands'] += 1
            continue
        holes = [v for v in VOIDS if v[0][2] < max(z0, z1) and v[1][2] > min(z0, z1)] if G.get('letThrough') else []
        if P: holes = holes + [b for b in keep_off if min(b[0][0], b[1][0]) < face + inward * P['keepOffDepthM'] and max(b[0][0], b[1][0]) > face - inward * P['keepOffDepthM'] and b[0][2] < max(z0, z1) and b[1][2] > min(z0, z1)]   # no thick root of such a group behind a pier or over a thing at the face
        for _ in range(rng.randint(*G['thick'])):
            z = rng.uniform(min(z0, z1), max(z0, z1))
            for _try in range(20):
                if not any(v[0][2] - 0.08 < z < v[1][2] + 0.08 for v in holes): break
                z = rng.uniform(min(z0, z1), max(z0, z1))
            else: continue
            TR = G.get('thickRadiusM', W['thickRadiusM'])                                                          # a group that is a mass has trunks of its own thickness
            strand(lerp(TR[0], TR[1], rng.random() ** G.get('thickRadiusPower', W.get('thickRadiusPower', 1))), W['thickSides'], z, floor, rng.uniform(*G['flareM']))
        for _ in range(rng.randint(*G['thin'])):
            foot = floor + (rng.uniform(*G['endsUpM']) if 'endsUpM' in G else 0.0)
            strand(rng.uniform(*G.get('clingRadiusM', W['thinRadiusM'])), W['thinSides'] if 'clingRadiusM' not in G else 5, rng.uniform(min(z0, z1), max(z0, z1)), foot, 0.0, rng.uniform(0.05, 0.3) if 'endsUpM' in G else None)
        if os.environ.get('THIN_OF'): print('THIN', TIER.get('folder', 'film'), G['name'], THIN['seen'] - seen0)   # a count for a group's thinCountsOn rule, on the builder's word
        if TIER.get('mergeThin') and 'thinCountsOn' in G: THIN['seen'] = seen0 + G['thinCountsOn']   # the hall's take 48: a group whose strands were drawn anew counts its thin ones on as it did before (the shapes name the count), so that every file after it keeps its bytes in the smaller set
    return facts

def feet_boxes():
    """Where the roots' feet stand on the floor, seen from above, by the layout and the shapes' own numbers alone (so every set has the same):
    the thick hanging roots' solids that reach the floor, and the runs of the strands down the walls and at the piers, so deep from the face they hang on."""
    K = SH['litter']['feet']; solids = {s['name']: s for s in AREA['solids']}; out = []
    for name in K['roots']: lo, hi = box_of(solids[name]); out.append((lo[0], lo[2], hi[0], hi[2]))
    for G in SH.get('wallStrands', {}).get('groups', []):
        if G.get('feet') is False: continue                                                                # a group added after the floor's litter was laid: the litter stays where it lies
        s = solids[G['at']]; lo, hi = box_of(s); inward = 1 if s['centre'][0] < MID[0] else -1; face = hi[0] if inward > 0 else lo[0]
        z0 = G.get('zFrom', box_of(solids[G['runsOnFrom']])[0][2] if 'runsOnFrom' in G else hi[2]); z1 = G.get('zTo', lo[2])
        out.append((min(face, face + inward * K['strandDepthM']), min(z0, z1), max(face, face + inward * K['strandDepthM']), max(z0, z1)))
    return out

def build_litter():
    """Leaves and twigs on the floor's slabs (world/inventory.json, area 6: "Floor of wet slabs with puddles, leaves and twigs"): leaves of six corners
    and thin bent twigs lying on the floor, thicker toward the walls, thickest at the roots' feet, thin on the middle line the walker takes, and none
    under the gap's patch (addendum 014, rule 1). They stop nobody and are no solid of the layout."""
    K = SH['litter']; n = 0; at_feet = 0; twigs = 0; heaps = 0; heaped = 0; feet = feet_boxes() if 'feet' in K else []; bare = K.get('bare')
    def lies(x, z, half):
        """The stone of the paving a piece lies whole on, as that stone is laid; none where it would reach under the gap's patch."""
        if bare and bare['min'][0] - half - bare['marginM'] < x < bare['max'][0] + half + bare['marginM'] and bare['min'][1] - half - bare['marginM'] < z < bare['max'][1] + half + bare['marginM']: return None
        return next((b for b in PAVING if b[0][0] + half < x < b[1][0] - half and b[0][2] + half < z < b[1][2] - half), None)
    def near_feet(x, z):
        d = min((math.hypot(max(x0 - x, 0, x - x1), max(z0 - z, 0, z - z1)) for x0, z0, x1, z1 in feet), default=None)
        return 0.0 if d is None else math.exp(-(d / K['feet']['reachM']) ** 2)
    def off_floor(s, x, z):
        """Where a unit's own shapes ask it (the heart's): no piece under a thing that stands on the floor (notUnder: names), and none beyond the round of the walls (within)."""
        if 'notUnder' in K and any(b0[0] < x < b1[0] and b0[2] < z < b1[2] for b0, b1 in [box_of(o) for o in AREA['solids'] if o is not s and any(re.search(q, o['name']) for q in K['notUnder'])]): return True
        if 'within' in K and s['name'] in K['within']['floors']:
            W = K['within']; cx, cz = s['centre'][0], s['centre'][2]
            return math.hypot(x - cx, z - cz) > min(math.hypot(o['centre'][0] - cx, o['centre'][2] - cz) - min(o['size'][0], o['size'][2]) / 2 for o in AREA['solids'] if re.search(W['walls'], o['name'])) - W['marginM']
        return False
    for s in AREA['solids']:
        if s['kind'] != 'floor': continue
        lo, hi = box_of(s); rng = rng_for(s['name'] + ':litter'); part = f'{UNIT}.{slug(s["name"])}'; sh = shape(part, slug(K['material'])); half = (hi[0] - lo[0]) / 2; mid = (lo[0] + hi[0]) / 2
        area = (hi[0] - lo[0]) * (hi[2] - lo[2]); spread = lambda x: lerp(K['middleShare01'], 1.0, (abs(x - mid) / half) ** K['gatherPower'])
        apart = [] if K.get('apartM') is not None else None
        def leaf(x, z, rng, heap=None):
            L = rng.uniform(*K['pieceM']); W = L * rng.uniform(*K['widthOfLength']); t = rng.uniform(0, 2 * math.pi); curl = rng.uniform(0, K['curlM']); over = rng.uniform(*K['overFloorM'])
            if heap is not None:
                # a leaf of a heap: it lies on the leaves under it, so high as the heap stands there, tilted as it leans on them, and it may lie over a joint
                if bare and bare['min'][0] - L / 2 - bare['marginM'] < x < bare['max'][0] + L / 2 + bare['marginM'] and bare['min'][1] - L / 2 - bare['marginM'] < z < bare['max'][1] + L / 2 + bare['marginM']: return 0
                tops = [b[1][1] for b in PAVING if b[0][0] - L / 2 <= x <= b[1][0] + L / 2 and b[0][2] - L / 2 <= z <= b[1][2] + L / 2]
                if not tops: return 0
                su, sv = rng.uniform(-1, 1) * heap['tilt'] * L / 2, rng.uniform(-1, 1) * heap['tilt'] * W / 2
                y = max(tops) + over + heap['lift'] + abs(su) + abs(sv); ux, uz = math.cos(t) * L / 2, math.sin(t) * L / 2; vx, vz = -math.sin(t) * W / 2, math.cos(t) * W / 2
                sh.add([(x + ux * ku + vx * kv, y + curl * c + su * ku + sv * kv, z + uz * ku + vz * kv) for ku, kv, c in ((-1, 0, 0), (-0.25, 1, 1), (0.45, 0.7, 1), (1, 0, 0.5), (0.45, -0.7, 1), (-0.25, -1, 1))],
                       [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]], [(0.0, 0.5), (0.4, 0.0), (0.7, 0.15), (1.0, 0.5), (0.7, 0.85), (0.4, 1.0)]); return 1
            on = lies(x, z, L / 2)
            if on is None: return 0
            if K.get('thinBy'):   # the heart's take 76 (the deputy's notes n4518, point 2, and n4539: the lead's ruling 'scatter and no drift ... nine tenths on the open floor'): with litter.thinBy a strewn leaf whose middle lies, seen from above, within `withinM` of the box of a solid named there stays with the share `keep01` alone, by a number of its own place (no number of the floor's own row is drawn for it). An absent key: as before
                TB = K['thinBy']
                if any(math.hypot(max(b0[0] - x, 0.0, x - b1[0]), max(b0[2] - z, 0.0, z - b1[2])) < TB['withinM'] for b0, b1 in [box_of(o) for o in AREA['solids'] if o is not s and any(re.search(q, o['name']) for q in TB['names'])]) and (math.sin(x * 127.1 + z * 311.7) * 43758.5453) % 1.0 >= TB['keep01']: return 0
            if apart is not None:   # the heart's take 75 (the deputy's note n4482, point 1: the strewn leaves, 'so each lies apart'): with litter.apartM a strewn leaf is laid only where its round (half its length about its middle) stays apartM clear of the round of every strewn leaf laid before it on that floor; every number of the leaf is drawn first, so the leaves that stay are the leaves they were. An absent key: wherever it falls, as before
                if any(math.hypot(x - x2, z - z2) < (L + L2) / 2 + K['apartM'] for x2, z2, L2 in apart): return 0
                apart.append((x, z, L))
            y = on[1][1] + over; ux, uz = math.cos(t) * L / 2, math.sin(t) * L / 2; vx, vz = -math.sin(t) * W / 2, math.cos(t) * W / 2
            # a leaf: pointed at both ends, widest before its middle, its rim curled up a little; a fan of four triangles round its stalk end
            sh.add([(x - ux, y, z - uz), (x - ux * 0.25 + vx, y + curl, z - uz * 0.25 + vz), (x + ux * 0.45 + vx * 0.7, y + curl, z + uz * 0.45 + vz * 0.7), (x + ux, y + curl * 0.5, z + uz),
                    (x + ux * 0.45 - vx * 0.7, y + curl, z + uz * 0.45 - vz * 0.7), (x - ux * 0.25 - vx, y + curl, z - uz * 0.25 - vz)],
                   [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]], [(0.0, 0.5), (0.4, 0.0), (0.7, 0.15), (1.0, 0.5), (0.7, 0.85), (0.4, 1.0)]); return 1
        for _ in range(round(K['perSquareM'] * area)):
            x, z = rng.uniform(lo[0], hi[0]), rng.uniform(lo[2], hi[2])
            if rng.random() > spread(x): continue
            if off_floor(s, x, z): continue
            n += leaf(x, z, rng)
        if feet:
            f_rng = rng_for(s['name'] + ':litter:feet')
            for _ in range(round(K['feet']['perSquareM'] * area)):
                x, z = f_rng.uniform(lo[0], hi[0]), f_rng.uniform(lo[2], hi[2])
                if f_rng.random() > near_feet(x, z): continue
                made = leaf(x, z, f_rng); n += made; at_feet += made
        if 'heaps' in K:
            # Heaps: where the leaves have drifted together, at the feet of the roots and along the feet of the walls, they lie on one another.
            H = K['heaps']; h_rng = rng_for(s['name'] + ':litter:heaps'); piers_h = [box_of(o) for o in AREA['solids'] if o['kind'] in ('pillar', 'plinth', 'statue')]; centres = []
            for side in ((-1, 1) if 'alongWallGapM' in H else ()):      # along each wall's foot (a hall with straight walls; a unit without them names `places`)
                z = lo[2] + h_rng.uniform(0, H['alongWallGapM'][1])           # take 35: a gap of its own before each heap, short or long
                while z < hi[2]:
                    centres.append(((lo[0] if side < 0 else hi[0]) - side * h_rng.uniform(*H['fromWallM']), z)); z += h_rng.uniform(*H['alongWallGapM'])
            for x0, z0, x1, z1 in feet:                                 # round each foot of the roots
                for _ in range(h_rng.randint(*H['perFoot'])): centres.append((h_rng.uniform(x0 - H['aroundFootM'], x1 + H['aroundFootM']), h_rng.uniform(z0 - H['aroundFootM'], z1 + H['aroundFootM'])))
            for place in (H.get('places', []) if s['name'] == H.get('on', s['name']) else []):   # drifts against the things a unit names: `count` heaps at the foot of each, offM from its box, anywhere round it
                t_lo, t_hi = box_of(next(o for o in AREA['solids'] if o['name'] == place['by']))
                for _ in range(place['count']):
                    off = h_rng.uniform(*H['offM']); x0, x1, z0, z1 = t_lo[0] - off, t_hi[0] + off, t_lo[2] - off, t_hi[2] + off; u = h_rng.uniform(0, 2 * (x1 - x0) + 2 * (z1 - z0))
                    if u < x1 - x0: centres.append((x0 + u, z0))
                    elif u < 2 * (x1 - x0): centres.append((x0 + u - (x1 - x0), z1))
                    elif u < 2 * (x1 - x0) + (z1 - z0): centres.append((x0, z0 + u - 2 * (x1 - x0)))
                    else: centres.append((x1, z0 + u - 2 * (x1 - x0) - (z1 - z0)))
            def off_way(x, z):                                          # how far a point lies from the walker's way through the area
                best = 1e9; way = [q['p'] for q in AREA['path']]
                for p0, p1 in zip(way, way[1:]):
                    l2 = (p1[0] - p0[0]) ** 2 + (p1[2] - p0[2]) ** 2; t = 0 if l2 == 0 else max(0.0, min(1.0, ((x - p0[0]) * (p1[0] - p0[0]) + (z - p0[2]) * (p1[2] - p0[2])) / l2))
                    best = min(best, math.hypot(x - (p0[0] + t * (p1[0] - p0[0])), z - (p0[2] + t * (p1[2] - p0[2]))))
                return best
            for cx, cz in centres:
                big = h_rng.random() ** H['sizePower']                    # take 35: most heaps small, a few large; a large one stands higher
                R = H['radiusM'][0] + (H['radiusM'][1] - H['radiusM'][0]) * big; high = H['highM'][0] + (H['highM'][1] - H['highM'][0]) * big * h_rng.uniform(0.6, 1.0); count = round(H['leavesPerSquareM'] * math.pi * R * R); made = 0
                if 'clearOfMiddleM' in H and abs(cx - mid) - R < H['clearOfMiddleM']: continue      # the walker's way through the hall stays as it was
                if 'clearOfWayM' in H and off_way(cx, cz) - R < H['clearOfWayM']: continue          # and so does the way through a unit that names its heaps' places
                for _ in range(count):
                    d = R * h_rng.random() ** H['gatherPower']; a = h_rng.uniform(0, 2 * math.pi); x, z = cx + d * math.cos(a), cz + d * math.sin(a)
                    if not (lo[0] + K['pieceM'][1] / 2 < x < hi[0] - K['pieceM'][1] / 2 and lo[2] + K['pieceM'][1] / 2 < z < hi[2] - K['pieceM'][1] / 2) or any(b0[0] < x < b1[0] and b0[2] < z < b1[2] for b0, b1 in piers_h): continue
                    if ('notUnder' in K or 'within' in K) and off_floor(s, x, z): continue      # a unit's own shapes: no leaf of a heap in a thing or beyond the walls
                    made += leaf(x, z, h_rng, heap={'lift': high * (1 - (d / R) ** 2) * h_rng.uniform(H['fill01'], 1.0), 'tilt': H['tiltOfLength']})
                if made: heaps += 1; heaped += made; n += made
        if 'twigs' in K:
            T = K['twigs']; t_rng = rng_for(s['name'] + ':litter:twigs'); S = TIER.get('twigSides', T['sides']); piers = [box_of(o) for o in AREA['solids'] if o['kind'] in ('pillar', 'plinth', 'statue')]
            def stick(pts, r0, r1):
                """A thin stick along its points, closed at both ends, lying on the floor."""
                V, F, UV = [], [], []
                for i, p in enumerate(pts):
                    p = Vector(p); d = (Vector(pts[min(i + 1, len(pts) - 1)]) - Vector(pts[max(i - 1, 0)])).normalized(); u = d.cross(Vector((0, 1, 0))).normalized(); v = u.cross(d); r = lerp(r0, r1, i / (len(pts) - 1))
                    for k in range(S):
                        a = 2 * math.pi * (k + 0.5) / S; V.append(tuple(p + (u * math.cos(a) + v * math.sin(a)) * r)); UV.append((k / S, i / (len(pts) - 1)))
                for i in range(len(pts) - 1):
                    for k in range(S):
                        a, b = i * S + k, i * S + (k + 1) % S; F.append([a, a + S, b + S, b])
                last = (len(pts) - 1) * S
                V.append(tuple(pts[0])); UV.append((0.5, 0.0)); F += [[(k + 1) % S, len(V) - 1, k] for k in range(S)]
                V.append(tuple(pts[-1])); UV.append((0.5, 1.0)); F += [[last + k, len(V) - 1, last + (k + 1) % S] for k in range(S)]
                sh.add(V, F, UV)
            for _ in range(round(T['perSquareM'] * area)):
                x, z = t_rng.uniform(lo[0], hi[0]), t_rng.uniform(lo[2], hi[2]); keep = t_rng.random()
                L = t_rng.uniform(*T['lengthM']); r = t_rng.uniform(*T['radiusM']); t = t_rng.uniform(0, 2 * math.pi); bend = t_rng.uniform(-1, 1) * T['bendOfLength'] * L
                fork = t_rng.random() < T['forkShare01']; fl = L * t_rng.uniform(*T['forkOfLength']); ft = t + t_rng.choice((-1, 1)) * t_rng.uniform(*T['forkTurn']); fa = t_rng.uniform(0.35, 0.65)
                if keep > max(spread(x), near_feet(x, z)): continue
                if off_floor(s, x, z): continue
                # the heart's take 76 (the deputy's note n4539: 'nine tenths on the open floor'): with litter.thinBy.twigsKeep01 a twig whose middle lies within thinBy.withinM of a solid named there stays with that share alone, by a number of its own place. An absent key: every twig as before.
                if K.get('thinBy') and K['thinBy'].get('twigsKeep01') is not None and any(math.hypot(max(b0[0] - x, 0.0, x - b1[0]), max(b0[2] - z, 0.0, z - b1[2])) < K['thinBy']['withinM'] for b0, b1 in [box_of(o) for o in AREA['solids'] if o is not s and any(re.search(q, o['name']) for q in K['thinBy']['names'])]) and (math.sin(x * 269.5 + z * 183.3) * 43758.5453) % 1.0 >= K['thinBy']['twigsKeep01']: continue
                # a twig may lie across a joint: it rests on the highest stone under it, and stays clear of the gap's patch, the walls and the piers
                ux, uz = math.cos(t), math.sin(t); flat = [(x - ux * L / 2, z - uz * L / 2), (x - uz * bend, z + ux * bend), (x + ux * L / 2, z + uz * L / 2)]
                fx, fz = lerp(flat[1][0], flat[2][0], fa), lerp(flat[1][1], flat[2][1], fa); tip = (fx + math.cos(ft) * fl, fz + math.sin(ft) * fl)
                ends = flat + ([tip] if fork else [])
                if any(not (lo[0] + r < px < hi[0] - r and lo[2] + r < pz < hi[2] - r) or any(b0[0] < px < b1[0] and b0[2] < pz < b1[2] for b0, b1 in piers) for px, pz in ends): continue
                if bare and any(bare['min'][0] - bare['marginM'] < px < bare['max'][0] + bare['marginM'] and bare['min'][1] - bare['marginM'] < pz < bare['max'][1] + bare['marginM']
                                for e0, e1 in zip(ends, ends[1:] + [ends[1]]) for k in range(9) for px, pz in [(lerp(e0[0], e1[0], k / 8), lerp(e0[1], e1[1], k / 8))]): continue
                tops = [b[1][1] for px, pz in ends for b in PAVING if b[0][0] <= px <= b[1][0] and b[0][2] <= pz <= b[1][2]]
                if not tops: continue
                y = max(tops) + r * 0.85; pts = [(px, y, pz) for px, pz in flat]
                stick(pts, r, r * T['tip01']); twigs += 1
                if fork:
                    fr = r * lerp(1.0, T['tip01'], 0.5 + fa / 2); stick([(fx, y, fz), (tip[0], y, tip[1])], fr * 0.8, fr * 0.45)
    return {'pieces': n, 'leavesAtTheFeet': at_feet, 'twigs': twigs, 'heaps': heaps, 'leavesInHeaps': heaped, 'feet': [[round(v, 3) for v in f] for f in feet]}

def build_ferns():
    """Ferns standing on a floor (world/inventory.json, area 8: "Ferns", about 10 to 12): one part of the dressing, no thing of the layout. Each fern is a
    rosette of fronds that rise from one foot and arch over; a frond is a row of pointed leaflets left and right of its rib. They stand beside the things
    the shapes name (`places`), on the stone of the paving under them, off the walker's way by offWayM and the frond's own reach, in no thing's box and
    inside the round of the walls. They stop nobody."""
    K = SH['ferns']; rng = rng_for('ferns'); part = f'{UNIT}.{slug(K["name"])}'; sh = shape(part, slug(K['material'])); solids = {s['name']: s for s in AREA['solids']}
    floor = solids[K['on']]; f_lo, f_hi = box_of(floor); cx, cz = floor['centre'][0], floor['centre'][2]; way = [q['p'] for q in AREA['path']]; body = CFG['walk']['bodyWidthM'] / 2
    wall = min(math.hypot(o['centre'][0] - cx, o['centre'][2] - cz) - min(o['size'][0], o['size'][2]) / 2 for o in AREA['solids'] if re.search(K['wall']['walls'], o['name'])) - K['wall']['marginM']
    keep = [box_of(o) for o in AREA['solids'] if o is not floor and any(re.search(q, o['name']) for q in K['notIn'])]
    def off_way(x, z):
        best = 1e9
        for a, b in zip(way, way[1:]):
            l2 = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2; u = 0 if l2 == 0 else max(0.0, min(1.0, ((x - a[0]) * (b[0] - a[0]) + (z - a[2]) * (b[2] - a[2])) / l2))
            best = min(best, math.hypot(x - (a[0] + u * (b[0] - a[0])), z - (a[2] + u * (b[2] - a[2]))))
        return best
    feet = []; fronds = 0; not_made = 0
    for place in K['places']:
        if 'beside' in place: at0 = SH[place['beside']]['block']['at']; cen = (at0[0] + place['fromM'][0], at0[1] + place['fromM'][1]); r_s = 0.0   # the heart's take 22: a place beside a part of the dressing that is no solid of the layout (the fallen block), so far from its middle
        else: s = solids[place['by']]; lo, hi = box_of(s); r_s = math.hypot(hi[0] - lo[0], hi[2] - lo[2]) / 2; cen = (s['centre'][0], s['centre'][2])
        for _ in range(place['count']):
            for _try in range(K['tries']):
                reach = rng.uniform(*place.get('lengthM', K['lengthM'])); a = rng.uniform(0, 2 * math.pi); d = r_s * rng.uniform(*K['fromThing01']) + rng.uniform(*place.get('offM', K['offM']))
                x, z = cen[0] + d * math.cos(a), cen[1] + d * math.sin(a); g = reach * K['footClear01']
                if math.hypot(x - cx, z - cz) > wall - reach or off_way(x, z) < body + K['offWayM'] + reach: continue
                if any(b0[0] - g < x < b1[0] + g and b0[2] - g < z < b1[2] + g for b0, b1 in keep) or any(math.hypot(x - fx, z - fz) < place.get('apartM', K['apartM']) for fx, fz in feet): continue
                tops = [b[1][1] for b in PAVING if b[0][0] <= x <= b[1][0] and b[0][2] <= z <= b[1][2] and b[1][1] <= f_hi[1] + 1e-6]
                if not tops: continue
                y0 = max(tops); feet.append((x, z)); n = rng.randint(*place.get('fronds', K['fronds'])); turn = rng.uniform(0, 2 * math.pi)
                for k in range(n):
                    az = turn + 2 * math.pi * (k + rng.uniform(-0.3, 0.3)) / n; L = reach * rng.uniform(K['shortest01'], 1.0); arch = rng.uniform(*place.get('arch01', K['arch01'])); W = L * rng.uniform(*K['width01']); m = place.get('segments', K['segments'])
                    fx, fz = math.cos(az), math.sin(az); sx, sz = -fz, fx
                    rib = [(x + fx * L * K['out01'] * (i / m), y0 + L * arch * (1.9 * (i / m) - 1.5 * (i / m) ** 2), z + fz * L * K['out01'] * (i / m)) for i in range(m + 1)]
                    for i in range(m):
                        tm = (i + 0.5) / m; w = W * math.sin(math.pi * (0.1 + 0.9 * tm)) ** 0.8; p, q = rib[i], rib[i + 1]; mid = [(p[j] + q[j]) / 2 for j in range(3)]; fwd = [(q[j] - p[j]) * K['sweep01'] for j in range(3)]
                        for side in (-1, 1):
                            tip = (mid[0] + fwd[0] + side * sx * w, mid[1] + fwd[1] - w * K['droop01'], mid[2] + fwd[2] + side * sz * w)
                            sh.add([p, q, tip], [[0, 1, 2] if side > 0 else [0, 2, 1]], [(i / m, 0.5), ((i + 1) / m, 0.5), (tm, 0.5 + 0.5 * side)])
                            low = lambda v: (v[0], v[1] - K['backBelowM'], v[2])                                     # the leaflet's under side, a hair lower, turned the other way
                            sh.add([low(p), low(q), low(tip)], [[0, 2, 1] if side > 0 else [0, 1, 2]], [(i / m, 0.5), ((i + 1) / m, 0.5), (tm, 0.5 + 0.5 * side)])
                    fronds += 1
                break
            else: not_made += 1
    if feet: DRESSING.append({'part': part, 'name': K['name'], 'at': K['on'], 'clearOf': K['clearOf']})
    return {'ferns': len(feet), 'fronds': fronds, 'notMade': not_made, 'feet': [[round(v, 3) for v in f] for f in feet]}

def build_step_ferns():
    """Ferns on the steps of a stepped front and at its foot (S05 has small ferns on the tops of the temple front's tiers and at their foot): one part of the
    dressing, no thing of the layout. Each fern is a rosette of fronds as build_ferns makes them. A place names a solid of the layout and the share of its top
    the feet may stand on; a foot stands on that top where no other solid stands on it, off the walker's way by offWayM and the fern's own reach, out of
    every box of clearOf by that reach, and inside the area's bounds. They stop nobody. The same ferns in every set."""
    K = SH['stepFerns']; rng = rng_for('stepFerns'); part = f'{UNIT}.{slug(K["name"])}'; sh = shape(part, slug(K['material'])); solids = {s['name']: s for s in AREA['solids']}
    way = [q['p'] for q in AREA['path']]; body = CFG['walk']['bodyWidthM'] / 2; keep = [box_of(solids[n]) for n in K['clearOf']]; B = AREA['bounds']
    def off_way(x, z):
        best = 1e9
        for a, b in zip(way, way[1:]):
            l2 = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2; u = 0 if l2 == 0 else max(0.0, min(1.0, ((x - a[0]) * (b[0] - a[0]) + (z - a[2]) * (b[2] - a[2])) / l2))
            best = min(best, math.hypot(x - (a[0] + u * (b[0] - a[0])), z - (a[2] + u * (b[2] - a[2]))))
        return best
    feet = []; fronds = 0; not_made = 0
    for place in K['places']:
        s = solids[place['on']]; lo, hi = box_of(s); y0 = hi[1] - K['sunkM']; x01 = place.get('x01', [0, 1]); z01 = place.get('z01', [0, 1])
        stand = [box_of(o) for o in AREA['solids'] if o is not s and o['kind'] not in ('void', 'water') and box_of(o)[0][1] < hi[1] + K['overM'] and box_of(o)[1][1] > hi[1] + 1e-6]   # what stands on that top or through it
        for _ in range(place['count']):
            for _try in range(K['tries']):
                reach = rng.uniform(*place.get('lengthM', K['lengthM'])); x = lerp(lo[0], hi[0], rng.uniform(*x01)); z = lerp(lo[2], hi[2], rng.uniform(*z01)); g = reach * K['footClear01']
                if not (B['min'][0] + reach < x < B['max'][0] - reach and B['min'][2] + reach < z < B['max'][2] - reach) or off_way(x, z) < body + K['offWayM'] + reach: continue
                if any(b0[0] - g < x < b1[0] + g and b0[2] - g < z < b1[2] + g for b0, b1 in stand) or any(b0[0] - reach < x < b1[0] + reach and b0[2] - reach < z < b1[2] + reach for b0, b1 in keep): continue
                if any(math.hypot(x - fx, z - fz) < place.get('apartM', K['apartM']) and abs(y0 - fy) < 0.5 for fx, fy, fz in feet): continue
                feet.append((x, y0, z)); n = rng.randint(*place.get('fronds', K['fronds'])); turn = rng.uniform(0, 2 * math.pi)
                for k in range(n):
                    az = turn + 2 * math.pi * (k + rng.uniform(-0.3, 0.3)) / n; L = reach * rng.uniform(K['shortest01'], 1.0); arch = rng.uniform(*K['arch01']); W = L * rng.uniform(*K['width01']); m = place.get('segments', K['segments'])
                    fx, fz = math.cos(az), math.sin(az); sx, sz = -fz, fx
                    rib = [(x + fx * L * K['out01'] * (i / m), y0 + L * arch * (1.9 * (i / m) - 1.5 * (i / m) ** 2), z + fz * L * K['out01'] * (i / m)) for i in range(m + 1)]
                    for i in range(m):
                        tm = (i + 0.5) / m; w = W * math.sin(math.pi * (0.1 + 0.9 * tm)) ** 0.8; p, q = rib[i], rib[i + 1]; mid = [(p[j] + q[j]) / 2 for j in range(3)]; fwd = [(q[j] - p[j]) * K['sweep01'] for j in range(3)]
                        for side in (-1, 1):
                            tip = (mid[0] + fwd[0] + side * sx * w, mid[1] + fwd[1] - w * K['droop01'], mid[2] + fwd[2] + side * sz * w)
                            sh.add([p, q, tip], [[0, 1, 2] if side > 0 else [0, 2, 1]], [(i / m, 0.5), ((i + 1) / m, 0.5), (tm, 0.5 + 0.5 * side)])
                            low = lambda v: (v[0], v[1] - K['backBelowM'], v[2])                                     # the leaflet's under side, a hair lower, turned the other way
                            sh.add([low(p), low(q), low(tip)], [[0, 2, 1] if side > 0 else [0, 1, 2]], [(i / m, 0.5), ((i + 1) / m, 0.5), (tm, 0.5 + 0.5 * side)])
                    fronds += 1
                break
            else: not_made += 1
    if feet: DRESSING.append({'part': part, 'name': K['name'], 'at': K['places'][0]['on'], 'clearOf': K['clearOf']})
    return {'ferns': len(feet), 'fronds': fronds, 'notMade': not_made, 'feet': [[round(v, 3) for v in f] for f in feet]}

def build_orchids():
    """Orchids standing on a floor (S12 has them at the foot of the heart's tree, left of the altar: a few strap leaves from one foot and thin arched stems
    that carry pale blossoms): one part of the dressing, no thing of the layout. They stand beside the things the shapes name (`places`), on the stone of the
    paving under them, off the walker's way by offWayM and the plant's own reach, in no thing's box and inside the round of the walls, as build_ferns places
    its ferns. A leaf is a folded strap that arches over; a stem is a thin three-sided rod that leans out and nods; a blossom is a ring of petals on a short
    stalk. They stop nobody. The same orchids in every set."""
    K = SH['orchids']; rng = rng_for('orchids'); part = f'{UNIT}.{slug(K["name"])}'; leaf = shape(part, slug(K['leafMaterial'])); bloom = shape(part, slug(K['bloomMaterial'])); solids = {s['name']: s for s in AREA['solids']}
    floor = solids[K['on']]; f_lo, f_hi = box_of(floor); cx, cz = floor['centre'][0], floor['centre'][2]; way = [q['p'] for q in AREA['path']]; body = CFG['walk']['bodyWidthM'] / 2
    wall = min(math.hypot(o['centre'][0] - cx, o['centre'][2] - cz) - min(o['size'][0], o['size'][2]) / 2 for o in AREA['solids'] if re.search(K['wall']['walls'], o['name'])) - K['wall']['marginM']
    keep = [box_of(o) for o in AREA['solids'] if o is not floor and any(re.search(q, o['name']) for q in K['notIn'])]
    def off_way(x, z):
        best = 1e9
        for a, b in zip(way, way[1:]):
            l2 = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2; u = 0 if l2 == 0 else max(0.0, min(1.0, ((x - a[0]) * (b[0] - a[0]) + (z - a[2]) * (b[2] - a[2])) / l2))
            best = min(best, math.hypot(x - (a[0] + u * (b[0] - a[0])), z - (a[2] + u * (b[2] - a[2]))))
        return best
    def two_sided(sh, V, F, UV, down):
        """A thin skin seen from both sides: its under side a hair off along `down`, turned the other way."""
        sh.add(V, F, UV); sh.add([(v[0] + down[0], v[1] + down[1], v[2] + down[2]) for v in V], [f[::-1] for f in F], UV)
    feet = []; leaves = stems = blooms = 0; not_made = 0; back = K['backBelowM']
    for place in K['places']:
        s = solids[place['by']]; lo, hi = box_of(s); r_s = math.hypot(hi[0] - lo[0], hi[2] - lo[2]) / 2
        for _ in range(place['count']):
            for _try in range(K['tries']):
                reach = rng.uniform(*K['leafM']); a = rng.uniform(*place['turn']) if 'turn' in place else rng.uniform(0, 2 * math.pi); d = r_s * rng.uniform(*K['fromThing01']) + rng.uniform(*place.get('offM', K['offM']))
                x, z = s['centre'][0] + d * math.cos(a), s['centre'][2] + d * math.sin(a); g = reach * K['footClear01']
                if math.hypot(x - cx, z - cz) > wall - reach or off_way(x, z) < body + K['offWayM'] + reach: continue
                if any(b0[0] - g < x < b1[0] + g and b0[2] - g < z < b1[2] + g for b0, b1 in keep) or any(math.hypot(x - fx, z - fz) < K['apartM'] for fx, fz in feet): continue
                tops = [b[1][1] for b in PAVING if b[0][0] <= x <= b[1][0] and b[0][2] <= z <= b[1][2] and b[1][1] <= f_hi[1] + 1e-6]
                if not tops: continue
                y0 = max(tops); feet.append((x, z)); n = rng.randint(*K['leaves']); turn = rng.uniform(0, 2 * math.pi); m = K['leafSegments']
                for k in range(n):                                                      # the leaves: straps folded along their rib, broadest past their middle
                    az = turn + 2 * math.pi * (k + rng.uniform(-0.3, 0.3)) / n; L = reach * rng.uniform(K['shortest01'], 1.0); arch = rng.uniform(*K['leafArch01']); Wd = L * rng.uniform(*K['leafWidth01'])
                    fx, fz = math.cos(az), math.sin(az); sx, sz = -fz, fx; V, F, UV = [], [], []
                    for i in range(m + 1):
                        u = i / m; w = Wd * math.sin(math.pi * (0.08 + 0.9 * u)) ** 0.7; c = (x + fx * L * K['leafOut01'] * u, y0 + L * arch * (1.9 * u - 1.5 * u * u), z + fz * L * K['leafOut01'] * u)
                        V += [(c[0] - sx * w, c[1] + K['foldM'] * w / Wd, c[2] - sz * w), c, (c[0] + sx * w, c[1] + K['foldM'] * w / Wd, c[2] + sz * w)]; UV += [(u, 0.0), (u, 0.5), (u, 1.0)]
                        if i: b = 3 * (i - 1); F += [[b, b + 1, b + 4], [b, b + 4, b + 3], [b + 1, b + 2, b + 5], [b + 1, b + 5, b + 4]]
                    two_sided(leaf, V, F, UV, (0, -back, 0)); leaves += 1
                for k in range(rng.randint(*K['stems'])):                                # the stems: thin rods that lean out and nod, with the blossoms along their upper part
                    az = rng.uniform(0, 2 * math.pi); H = rng.uniform(*K['stemM']); lean = rng.uniform(*K['lean01']); fx, fz = math.cos(az), math.sin(az); sx, sz = -fz, fx; m2 = K['stemSegments']; r = K['stemRadiusM']
                    at = lambda u: (x + fx * H * lean * u * u, y0 + H * (u - K['nod01'] * u ** 3), z + fz * H * lean * u * u)
                    V, F, UV = [], [], []
                    for i in range(m2 + 1):
                        c = at(i / m2); rr = r * lerp(1.0, K['stemTip01'], i / m2)
                        for j in range(3):
                            ang = 2 * math.pi * j / 3; V.append((c[0] + rr * (math.cos(ang) * sx + math.sin(ang) * fx), c[1], c[2] + rr * (math.cos(ang) * sz + math.sin(ang) * fz))); UV.append((i / m2, j / 3))
                        if i:
                            b = 3 * (i - 1)
                            for j in range(3): j2 = (j + 1) % 3; F += [[b + j, b + j2, b + 3 + j2], [b + j, b + 3 + j2, b + 3 + j]]
                    leaf.add(V, F, UV); stems += 1
                    nb = rng.randint(*K['blooms'])
                    for q in range(nb):
                        u = lerp(K['bloomFrom01'], 1.0, (q + rng.uniform(0.2, 0.8)) / nb); c0 = at(u); side = 1 if q % 2 else -1; oa = az + side * rng.uniform(0.5, 1.4)
                        o = (math.cos(oa), 0.0, math.sin(oa)); c = (c0[0] + o[0] * K['stalkM'], c0[1] + K['stalkM'] * 0.4, c0[2] + o[2] * K['stalkM']); size = rng.uniform(*K['bloomM']) / 2
                        nl = math.hypot(1.0, K['faceUp01']); nrm = (o[0] / nl, K['faceUp01'] / nl, o[2] / nl)                                   # the way the blossom looks: out from its stem, a little up
                        e1 = (-nrm[0] * nrm[1], 1 - nrm[1] * nrm[1], -nrm[2] * nrm[1]); l1 = math.sqrt(sum(v * v for v in e1)); e1 = tuple(v / l1 for v in e1)
                        e2 = (nrm[1] * e1[2] - nrm[2] * e1[1], nrm[2] * e1[0] - nrm[0] * e1[2], nrm[0] * e1[1] - nrm[1] * e1[0]); ph = rng.uniform(0, 2 * math.pi)
                        V, F, UV = [c], [], [(0.5, 0.5)]
                        for j in range(K['petals']):
                            ang = ph + 2 * math.pi * j / K['petals']; dv = tuple(math.cos(ang) * e1[i] + math.sin(ang) * e2[i] for i in range(3)); pv = tuple(-math.sin(ang) * e1[i] + math.cos(ang) * e2[i] for i in range(3))
                            pt = lambda along, across, cup: tuple(c[i] + size * (dv[i] * along + pv[i] * across + nrm[i] * cup) for i in range(3))
                            b = len(V); V += [pt(0.55, K['petalWide01'], K['cup01']), pt(1.0, 0.0, K['cup01'] * 0.5), pt(0.55, -K['petalWide01'], K['cup01'])]
                            UV += [(0.5 + 0.3 * math.cos(ang + 0.5), 0.5 + 0.3 * math.sin(ang + 0.5)), (0.5 + 0.5 * math.cos(ang), 0.5 + 0.5 * math.sin(ang)), (0.5 + 0.3 * math.cos(ang - 0.5), 0.5 + 0.3 * math.sin(ang - 0.5))]
                            F += [[0, b, b + 1], [0, b + 1, b + 2]]
                        two_sided(bloom, V, F, UV, tuple(-v * back for v in nrm)); blooms += 1
                        leaf.add([c0, (c0[0] + sx * r, c0[1], c0[2] + sz * r), c], [[0, 1, 2], [0, 2, 1]], [(u, 0.0), (u, 1.0), (u, 0.5)])   # its stalk, a sliver
                break
            else: not_made += 1
    if feet: DRESSING.append({'part': part, 'name': K['name'], 'at': K['on'], 'clearOf': K['clearOf']})
    return {'orchids': len(feet), 'leaves': leaves, 'stems': stems, 'blossoms': blooms, 'notMade': not_made, 'feet': [[round(v, 3) for v in f] for f in feet]}

def build_hung_vines():
    """Leafy vines and thin roots that hang over the edges of a stepped front (S05 has a curtain of them from the lintel's left end and the left tiers down
    to the paving): one part of the dressing, no thing of the layout, and nothing the walker cuts (the vines he cuts are build_cut_vines'). A place names a
    solid of the layout, the share of its width a strand may start in, and how many strands of each kind. A strand lies a little way on that solid's top,
    bends over its front edge and hangs before the face below, down to the top of whatever stands under it there, or a share of that drop; it sways to the
    sides and only outward from the face. Its leaves grow as the cut vines' do and stay before the face. A strand keeps out of every box of clearOf, off
    the walker's way and inside the area's bounds. They stop nobody. The same strands in every set."""
    K = SH['hungVines']; rng = rng_for('hungVines'); part = f'{UNIT}.{slug(K["name"])}'; solids = {s['name']: s for s in AREA['solids']}
    keep = [box_of(solids[n]) for n in K['clearOf']]; boxes = [(o, box_of(o)) for o in AREA['solids'] if 'size' in o and o['kind'] not in ('void', 'water')]; B = AREA['bounds']
    way = [q['p'] for q in AREA['path']]; body = CFG['walk']['bodyWidthM'] / 2
    def off_way(x, z):
        best = 1e9
        for a, b in zip(way, way[1:]):
            l2 = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2; u = 0 if l2 == 0 else max(0.0, min(1.0, ((x - a[0]) * (b[0] - a[0]) + (z - a[2]) * (b[2] - a[2])) / l2))
            best = min(best, math.hypot(x - (a[0] + u * (b[0] - a[0])), z - (a[2] + u * (b[2] - a[2]))))
        return best
    facts = {'strands': 0, 'leaves': 0, 'notMade': 0, 'longestM': 0.0}; kinds = {k['name']: k for k in K['kinds']}
    rng_l = rng_for('hungVines:lean'); lean_mid = solids[K['leanAwayFrom']]['centre'][0] if 'leanAwayFrom' in K else 0.0
    for place in K['places']:
        s = solids[place['on']]; lo, hi = box_of(s); zf = hi[2]; top = hi[1]
        for kname, count in place['counts'].items():
            kind = kinds[kname]; mat = slug(kind['material']); L = kind.get('leaves')
            for _ in range(count):
                for _try in range(K['tries']):
                    r0 = rng.uniform(*kind['radiusM']); off = r0 + rng.uniform(*K['offM']); g = r0 + K['swayM'] + (max(L['lengthM']) if L else 0.0); zh = zf + off; z_out = zh + K['swayDeepM'] + g
                    x = lerp(lo[0], hi[0], rng.uniform(*place['x01']))
                    if not (lo[0] + r0 + K['swayM'] <= x <= hi[0] - r0 - K['swayM']) or z_out > B['max'][2] or off_way(x, zh) < body + K['offWayM'] + g: continue
                    if any(b0[0] - g < x < b1[0] + g and b0[2] < z_out and zh - r0 < b1[2] and b0[1] < top for b0, b1 in keep): continue
                    under = [b1[1] for o, (b0, b1) in boxes if o is not s and b0[0] <= x <= b1[0] and b0[2] <= zh <= b1[2] and b1[1] < top - 1e-6]
                    if any(o is not s and b0[0] - g < x < b1[0] + g and b0[2] < zh + r0 and zh - r0 < b1[2] and b0[1] < top - 1e-6 and b1[1] > top - 1e-6 for o, (b0, b1) in boxes): continue   # a solid stands where it would hang
                    below = max(under) if under else max(b1[1] for o, (b0, b1) in boxes if o['kind'] == 'floor'); drop = top - below
                    if drop < K['leastDropM']: continue
                    foot = below + r0 + drop * (1 - rng.uniform(*kind['reach01'])); seedv = rng.uniform(0, 1000); back = rng.uniform(*K['backM'])
                    pts = [(x, top + r0, zf - back), (x, top + r0, zf - back * 0.4), (x, top + r0 * 0.8, zf + off * 0.45), (x, top - off * 0.9, zh)]; start = top - off * 0.9
                    m = max(6, round((start - foot) / K['stepM']))
                    # The gate's take 8: a strand may lean as it falls (leanPerM, metres to the side for each metre it hangs, away from the middle of the solid leanAwayFrom names;
                    # a value under nothing leans towards it), so that the strands trail slantwise as the roots they hang among do and not as a curtain of plumb lines. The lean is
                    # drawn from a seed of its own (every other draw stays as it was), and a strand whose lean would take it into a solid, into a box of clearOf or out of the
                    # area's bounds hangs plumb, as before. Without the key as before.
                    lean = (1 if x >= lean_mid else -1) * rng_l.uniform(*kind['leanPerM']) if 'leanPerM' in kind else 0.0
                    def hang(lean):
                        tail = []
                        for i in range(1, m + 1):
                            y = start - (start - foot) * i / m; free = min(1.0, (start - y) / K['swayAfterM']); n = lambda a: max(-1.0, min(1.0, noise.noise(Vector((seedv, y / K['swayScaleM'], a)))))
                            tail.append((x + lean * (start - y) + free * K['swayM'] * n(1.3), y, zh + free * K['swayDeepM'] * abs(n(6.1))))
                        return tail
                    tail = hang(lean)
                    if lean and any(not (B['min'][0] + g <= q[0] <= B['max'][0] - g) or any(b0[0] - g < q[0] < b1[0] + g and b0[2] < z_out and zh - r0 < b1[2] and b0[1] < top for b0, b1 in keep)
                                    or any(o is not s and b0[0] - r0 < q[0] < b1[0] + r0 and b0[1] < q[1] < b1[1] and b0[2] < q[2] + r0 and q[2] - r0 < b1[2] for o, (b0, b1) in boxes) for q in tail):
                        tail = hang(0.0); facts['plumb'] = facts.get('plumb', 0) + 1
                    pts += tail
                    radii = [r0 * lerp(1.0, kind['tip01'], i / (len(pts) - 1)) for i in range(len(pts))]
                    masks = (rng.uniform(*kind['moss01']), rng.uniform(*kind['wet01']), OPEN[2]); lies = lambda p, out, masks=masks: masks
                    tube(shape(part, mat), pts, radii, kind['sides'], K['tileM'], tone=False, lies=lies)
                    if L:
                        # The gate's take 9: a place may name its own bareTopM (the length a leafy strand hangs bare below the edge), so that the leaves of one edge can
                        # start at the edge itself while the others keep the kind's. One draw either way: every other strand stays as it was.
                        bare = rng.uniform(*place.get('bareTopM', L['bareTopM'])) if 'bareTopM' in L else 0.0; bare = min(bare, L['bareTopMost01'] * (start - foot)) if 'bareTopMost01' in L else bare   # the gate's take 6: a strand hangs bare for a length of its own below the edge, so that the green begins at uneven heights; without the key as before
                        step = max(1, round(L['everyM'] / ((start - foot) / m))); J = L.get('scatter')                           # the gate's take 4: leaves in no ladder (some places bare, a leaf anywhere between two points, rolled about its own length); without the key as before
                        for i in range(3 + step, len(pts) - 1, step):
                            if bare and start - pts[i][1] < bare: continue
                            if J and rng.random() < J['skip01']: continue
                            for _l in range(rng.randint(*L['at'])):
                                a = rng.uniform(0, 2 * math.pi); ln = rng.uniform(*L['lengthM']); w = ln * rng.uniform(*L['width01']); dr = rng.uniform(*L['droop01']); p = Vector(pts[i])
                                out = Vector((math.cos(a), 0, abs(math.sin(a)))); side = Vector((-out.z, 0, out.x))
                                if J: p = p.lerp(Vector(pts[i + 1]), rng.random()); roll = rng.uniform(-J['rollRad'], J['rollRad']); side = side * math.cos(roll) + Vector((0, 1, 0)) * math.sin(roll)
                                b = p + out * radii[i]; tip = b + out * ln * (1 - dr) + Vector((0, -ln * dr, 0)); mid = b.lerp(tip, L['widestAt01']) + Vector((0, ln * L['cup01'], 0))
                                nrm = (tip - b).cross(side).normalized(); V = [b, mid - side * w / 2, tip, mid + side * w / 2]; V = V + [v - nrm * L['backBelowM'] for v in V]
                                V = [(v.x, max(below + L['backBelowM'], v.y), max(zf + K['leafOffFaceM'], v.z)) for v in V]                # no leaf goes into the face it hangs before, nor under what the strand ends on
                                shape(part, slug(L['material'])).add(V, [[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6]], [(0.5, 0.0), (0.0, L['widestAt01']), (0.5, 1.0), (1.0, L['widestAt01'])] * 2); facts['leaves'] += 1
                    facts['strands'] += 1; facts['longestM'] = max(facts['longestM'], round(sum((Vector(pts[i + 1]) - Vector(pts[i])).length for i in range(len(pts) - 1)), 3))
                    break
                else: facts['notMade'] += 1
    # The gate's take 11: leaves heaped on top of a solid along its front edge (S05 has them on the lintel's left half and on the edges of the left tiers, where
    # the strands begin; without them a strand's bare top lies on bare stone). crown: the kind whose leaves they are, how far behind the edge a tuft may stand
    # (backM; under nothing is before the edge), its spread, how high over the top its leaves start, how many leaves, their length, how steeply they rise and
    # how far they droop, and overM, how far before the front face a leaf may reach. crowns: the places, each a solid, the share of its width and its count of
    # tufts. All drawn from a seed of their own, after the strands: no strand and no leaf of a strand moves. A leaf with a point in a box of clearOf, in another
    # solid, out of the area's bounds or nearer the walker's way than the strands keep is left out. Without the keys as before.
    if 'crown' in K and K.get('crowns'):
        C = K['crown']; rng_c = rng_for('hungVines:crown'); L = kinds[C['kind']]['leaves']; sh_l = shape(part, slug(L['material'])); facts['crownTufts'] = 0; facts['crownLeaves'] = 0; facts['crownLeftOut'] = 0
        for place in K['crowns']:
            s = solids[place['on']]; lo, hi = box_of(s); zf = hi[2]; top = hi[1]
            for _ in range(place['tufts']):
                cx = lerp(lo[0], hi[0], rng_c.uniform(*place['x01'])); cz = zf - rng_c.uniform(*C['backM']); made = 0
                for _l in range(rng_c.randint(*C['leaves'])):
                    a = rng_c.uniform(0, 2 * math.pi); rise = rng_c.uniform(*C['rise01']); ln = rng_c.uniform(*C['lengthM']); w = ln * rng_c.uniform(*L['width01']); dr = rng_c.uniform(*C['droop01'])
                    b = Vector((cx + rng_c.uniform(-1, 1) * C['spreadM'], top + rng_c.uniform(*C['overTopM']), min(zf + C['overM'] * 0.5, cz + rng_c.uniform(-1, 1) * C['spreadM']))); roll = rng_c.uniform(-C['rollRad'], C['rollRad'])
                    flatv = Vector((math.cos(a), 0, math.sin(a))); out = (flatv * (1 - rise) + Vector((0, rise, 0))).normalized(); side = Vector((-flatv.z, 0, flatv.x)); side = side * math.cos(roll) + Vector((0, 1, 0)) * math.sin(roll)
                    tip = b + out * ln * (1 - dr) + Vector((0, -ln * dr, 0)); mid = b.lerp(tip, L['widestAt01']) + Vector((0, ln * L['cup01'], 0))
                    nrm = (tip - b).cross(side).normalized(); V = [b, mid - side * w / 2, tip, mid + side * w / 2]; V = V + [v - nrm * L['backBelowM'] for v in V]
                    V = [(v.x, max(top + L['backBelowM'], v.y) if lo[2] < v.z < zf and lo[0] < v.x < hi[0] else v.y, min(zf + C['overM'], v.z)) for v in V]   # no leaf goes into the top it lies on, nor far before the face
                    bad = any(not (B['min'][0] <= q[0] <= B['max'][0] and B['min'][2] <= q[2] <= B['max'][2]) or off_way(q[0], q[2]) < body + K['offWayM']
                              or any(all(b0[k] < q[k] < b1[k] for k in range(3)) for b0, b1 in keep)
                              or any(all(b0[k] < q[k] < b1[k] for k in range(3)) for o, (b0, b1) in boxes) for q in V)
                    if bad: facts['crownLeftOut'] += 1; continue
                    sh_l.add(V, [[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6]], [(0.5, 0.0), (0.0, L['widestAt01']), (0.5, 1.0), (1.0, L['widestAt01'])] * 2); facts['crownLeaves'] += 1; made += 1
                facts['crownTufts'] += 1 if made else 0
    if facts['strands']: DRESSING.append({'part': part, 'name': K['name'], 'at': K['places'][0]['on'], 'clearOf': K['clearOf']})
    return facts

def gauze(nu, nv, over, place):
    """One layer of gauze: a net of nu by nv cells with its torn edge cut on the slant. over(i, j) says how far the gauze's cover stands over the layer's own at a
    corner of the net; the gauze stands where that is not under nothing. A cell that the edge crosses keeps the piece on the gauze's side of it, cut where the
    cover crosses along each side: so the outline follows the tear and does not run in steps of whole cells. place(u, v) gives a point of the net and its place
    on the surface's tile, in cells from the net's first corner. Returns the points, the faces, the places on the tile, the cells kept and the cells cut."""
    idx = {}; val = {}; V, F, UV, NET = [], [], [], []; cells = cut = 0
    def stands(i, j):
        if (i, j) not in val: val[(i, j)] = over(i, j)
        return val[(i, j)]
    def point(key, u, v):
        if key not in idx: q, t = place(u, v); idx[key] = len(V); V.append(q); UV.append(t); NET.append((u, v))
        return idx[key]
    def crossing(p, q):
        (i0, j0), (i1, j1) = key = (min(p, q), max(p, q)); t = stands(i0, j0) / (stands(i0, j0) - stands(i1, j1)); return point(key, lerp(i0, i1, t), lerp(j0, j1, t))
    for i in range(nu):
        for j in range(nv):
            ring = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; piece = []
            for k in range(4):
                p, q = ring[k], ring[(k + 1) % 4]
                if stands(*p) >= 0: piece.append(point(p, *p))
                if (stands(*p) >= 0) != (stands(*q) >= 0): piece.append(crossing(p, q))
            if len(piece) < 3: continue
            F += [piece] if len(piece) <= 4 else [[piece[0], piece[k], piece[k + 1]] for k in range(1, len(piece) - 1)]; cells += 1; cut += any(stands(*p) < 0 for p in ring)
    gauze.net = NET   # where on the net each point lies, a corner or a place on the torn edge: for the cover (web_cover)
    return V, F, UV, cells, cut

def web_cover(over_at, where, layer):
    """The cover of a web's gauze at a point, 0 to 1, for the fourth value of the colour the file carries at every point (the lead's note n2310 of Dec 4, 2026,
    3:18 AM MT, point 5: "a cover that is denser along the strands than between them"). Full along strands, which are the lines where a noise of the place turns
    from one side to the other, drawn out along the way the web hangs; thinner between them; and falling to nothing at the torn edge, by how far the gauze's
    cover stands over the layer's own there. over_at is that standing at the point; where is the point across the web and up it, in metres."""
    K = SH['webs']['cover']; n = noise.noise(Vector((where[0] / K['strandOverM'][0] + 13.1 * layer, where[1] / K['strandOverM'][1], 4.9 + 3.3 * layer)))
    strand = max(0.0, 1 - abs(n) / K['strandHalf01']); edge = max(0.0, min(1.0, over_at / K['edgeOver01']))
    return round(edge * lerp(K['between01'], 1.0, strand * strand * (3 - 2 * strand)), 4)
def covered(net, over, where, layer):
    """The colours of a layer of gauze: the look's masks as every web point has them, and the cover as the fourth value."""
    out = []
    for u, v in net:
        on_corner = abs(u - round(u)) < 1e-9 and abs(v - round(v)) < 1e-9
        out.append((OPEN[0], OPEN[1], OPEN[2], web_cover(over(round(u), round(v)) if on_corner else 0.0, where(u, v), layer)))
    return out

def build_webs():
    """The webs of the layout's web solids, as they hang before any hand has cut them (world/inventory.json, area 6: "Webs across the far end", one mass with
    dead leaves caught in it; addendum 009, rule 4: the thick sheet in the middle, thinner sheets and anchor strands from its edges to both walls).
    Gauze in layers, each a net of small cells with ragged holes whose torn edge is cut on the slant through the cells it crosses, and threads from its rim to the walls, the roof side and the floor. All of it stays inside its solid's box."""
    W = SH['webs']; facts = {'cells': 0, 'cut': 0, 'threads': 0, 'leaves': 0}
    if W['material'] not in [m['name'] for m in INV['materials']]: raise SystemExit(f'shapes.json names the material "{W["material"]}" for the webs, which world/inventory.json does not list')
    for s in AREA['solids']:
        G = W['on'].get(s['name'])
        if not G: continue
        lo, hi = box_of(s); part = f'{UNIT}.{slug(s["name"])}'; sh = shape(part, slug(W['material'])); thin = min(range(3), key=lambda a: s['size'][a]); across = 0 if thin == 2 else 2
        mid = (lo[across] + hi[across]) / 2; half = (hi[across] - lo[across]) / 2; deep = (hi[thin] - lo[thin]) / 2 - W['insideM']; cell = W['cellM'] * TIER.get('webCellTimes', 1)
        def at(a, y, d):
            q = [0.0, 0.0, 0.0]; q[across] = a; q[1] = y; q[thin] = (lo[thin] + hi[thin]) / 2 + max(-deep, min(deep, d)); return tuple(q)
        def cover(a, y, layer):
            """How much of the gauze stands at a place, 0 to 1: full in the thick middle sheet, less toward the walls, and torn by holes of the place."""
            m = abs(a - mid); base = 1.0 if m < G['middleHalfM'] else lerp(G['sideCover01'], 0.0, ((m - G['middleHalfM']) / max(half - G['middleHalfM'], 1e-6)) ** 2)
            base *= lerp(G['lowCover01'], 1.0, min(1.0, (y - lo[1]) / G['lowBelowM'])) * lerp(1.0, G['highCover01'], max(0.0, (y - lo[1] - G['highFromM']) / (hi[1] - lo[1] - G['highFromM'])))
            return base - W['tear01'] * (0.5 + 0.5 * noise.noise(Vector((a / W['tearM'] + 31.7 * layer, y / W['tearM'], 7.3 * layer))))
        def drape(a, y, layer):
            return G['layerM'][layer] + W['drapeM'] * noise.noise(Vector((a / W['drapeOverM'], y / W['drapeOverM'], 3.1 + 5.7 * layer)))
        rims = []
        for layer in range(len(G['layerM'])):
            na = max(2, round((hi[across] - lo[across]) / cell)); ny = max(2, round((hi[1] - lo[1]) / cell))
            keep = G['keepOver01'][layer]
            def place(u, v):
                a = lerp(lo[across], hi[across], u / na); y = lerp(lo[1], hi[1], v / ny); return at(a, y, drape(a, y, layer)), ((a - lo[across]) / W['tileM'], (y - lo[1]) / W['tileM'])
            over = lambda i, j: cover(lerp(lo[across], hi[across], i / na), lerp(lo[1], hi[1], j / ny), layer) - keep
            V, F, UV, cells, cut = gauze(na, ny, over, place); facts['cells'] += cells; facts['cut'] += cut
            C = covered(gauze.net, over, lambda u, v: (lerp(lo[across], hi[across], u / na), lerp(lo[1], hi[1], v / ny)), layer); facts['coverMean'] = round(facts.get('coverMean', 0) + sum(c[3] for c in C) / len(C) / len(G['layerM']) / len(W['on']), 4)
            for i in range(na):                                                                    # the threads start where they did: at the cells whose middle stands in the gauze, along its rims
                for j in range(ny):
                    a = lerp(lo[across], hi[across], (i + 0.5) / na); y = lerp(lo[1], hi[1], (j + 0.5) / ny)
                    if cover(a, y, layer) >= keep and (abs(abs(a - mid) - G['middleHalfM']) < cell or y > hi[1] - 2 * cell or y < lo[1] + G['lowBelowM']): rims.append((a, y, drape(a, y, layer)))
            sh.add(V, F, UV, C)
        rng = rng_for(s['name'] + ':threads')
        for _ in range(G['threads']):                                                              # an anchor thread: from the gauze's rim to a wall, to the solid's top or to the floor, sagging
            a, y, d = rng.choice(rims); to = rng.random(); far = rng.uniform(-deep, deep)
            if to < G['toWalls01']: end = at(lo[across] if a < mid else hi[across], min(hi[1], max(lo[1], y + rng.uniform(*G['wallRiseM']))), far)
            elif to < G['toWalls01'] + G['toTop01']: end = at(a + rng.uniform(-1, 1) * G['spreadM'], hi[1], far)
            else: end = at(a + rng.uniform(-1, 1) * G['spreadM'], lo[1], far)
            a0 = Vector(at(a, y, d)); a1 = Vector(end); n = max(2, round((a1 - a0).length / (W['threadStepM'] * TIER.get('webCellTimes', 1)))); sag = rng.uniform(*W['sag01']) * (a1 - a0).length
            pts = [tuple(a0.lerp(a1, k / n) - Vector((0, sag * 4 * (k / n) * (1 - k / n), 0))) for k in range(n + 1)]
            pts = [(q[0], max(lo[1], q[1]), q[2]) for q in pts]; r = rng.uniform(*W['threadRadiusM'])
            tube(sh, pts, [r] * len(pts), W['threadSides'], W['tileM'], both=True, tone=False); facts['threads'] += 1
        count = re.search(r'(\d+) dead leaves', next((f['count'] for f in INV_AREA['fixed'] if f['name'] == s['name']), ''))   # the inventory's own count of the leaves caught in this mass
        if count and 'litter' in SH:
            K = SH['litter']; lf = shape(part, slug(K['material'])); rng = rng_for(s['name'] + ':leaves')
            for _ in range(int(count.group(1))):
                a = mid + rng.uniform(-1, 1) * G['middleHalfM']; y = rng.uniform(lo[1] + G['leavesFromM'], hi[1] - G['leavesBelowTopM']); layer = rng.randrange(len(G['layerM']))
                c = Vector(at(a, y, drape(a, y, layer) + W['leafProudM'])); L = rng.uniform(*W['leafM']) / 2; Wd = L * rng.uniform(*K['widthOfLength'])
                def any_way():
                    while True:
                        v = Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-1, 1)))
                        if 0.05 < v.length <= 1: return v.normalized()
                u = any_way(); v = u.cross(any_way()).normalized(); cup = u.cross(v) * (L * W['leafCup01'])
                P = [c - u * L, c - u * L * 0.25 + v * Wd + cup, c + u * L * 0.45 + v * Wd * 0.7 + cup, c + u * L, c + u * L * 0.45 - v * Wd * 0.7 + cup, c - u * L * 0.25 - v * Wd + cup]
                P = [tuple(max(lo[k], min(hi[k], q[k])) for k in range(3)) for q in P]
                lf.add(P, [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]], [(0.0, 0.5), (0.4, 0.0), (0.7, 0.15), (1.0, 0.5), (0.7, 0.85), (0.4, 1.0)]); facts['leaves'] += 1
    return facts

def build_veil():
    """The veil of web under the hole in the roof above the webs (the lead's note n2290 of Dec 4, 2026, 2:31 AM MT, point 1 (i)): torn, open gauze and threads from
    the hole's rim down to the top of the webs' box, as dressing. No solid of the layout, no state, no cut, no stop of the body. It hangs round the front and the
    two sides of the air under the hole and is open behind; it is as wide as the hole while stone stands beside it, and wider under that stone, down to its foot
    in the webs' box. No point of it lies in stone: its width at every height is held inside the air between the stones beside the hole, read from the layout."""
    W = SH['webs']; K = W['veil']; facts = {'cells': 0, 'cut': 0, 'threads': 0}; solids = {s['name']: s for s in AREA['solids']}
    h_lo, h_hi = box_of(solids[K['under']]); w_lo, w_hi = box_of(solids[K['onto']]); top, foot = h_lo[1], w_hi[1]; cx = (h_lo[0] + h_hi[0]) / 2; cell = W['cellM'] * TIER.get('webCellTimes', 1)
    stones = [box_of(s) for s in AREA['solids'] if s['kind'] in ('wall', 'ceiling')]
    def clear_half(y):
        """Half the width of the air under the hole at a height: to the nearest stone beside the hole's middle line, less the veil's clear distance."""
        return min([min(abs(b[0][0] - cx), abs(b[1][0] - cx)) for b in stones if b[0][1] <= y <= b[1][1] and b[0][2] < h_hi[2] and b[1][2] > h_lo[2] and not b[0][0] < cx < b[1][0]] + [K['footHalfM'] + K['clearM']]) - K['clearM']
    half = (h_hi[0] - h_lo[0]) / 2 - K['clearM']; nv = max(2, round((top - foot) / cell)); free = min(1.0, max([(j + 1) / nv for j in range(nv + 1) if clear_half(lerp(top, foot, j / nv)) <= half + 1e-6] + [0.0]))   # from the rim down to here stone stands beside the veil
    def half_at(t):
        f = max(0.0, (t - free) / max(1 - free, 1e-6)); return min(lerp(half, K['footHalfM'], f * f * (3 - 2 * f)), clear_half(lerp(top, foot, t)))
    span = math.radians(K['spanDegrees']); nu = max(2, round(span * (half + K['footHalfM']) / 2 / cell))
    z_top, z_foot = (h_lo[2] + h_hi[2]) / 2, (w_lo[2] + w_hi[2]) / 2; d_top, d_foot = (h_hi[2] - h_lo[2]) / 2 - K['clearM'], (w_hi[2] - w_lo[2]) / 2 - W['insideM']
    part = f'{UNIT}.{slug(K["name"] + ": " + K["under"])}'; sh = shape(part, slug(W['material'])); DRESSING.append({'part': part, 'name': K['name'] + ': ' + K['under'], 'at': K['under']}); kept = []
    for layer in range(len(K['layerM'])):
        def at(u, v, layer=layer):
            th = lerp(-span / 2, span / 2, u / nu); t = 1 - v / nv; y = lerp(top, foot, t)
            off = K['layerM'][layer] + W['drapeM'] * noise.noise(Vector((u * cell / W['drapeOverM'], v * cell / W['drapeOverM'], 9.7 + 5.7 * layer)))
            x = cx + max(-clear_half(y), min(clear_half(y), (half_at(t) + off) * math.sin(th))); return (x, y, lerp(z_top, z_foot, t) + max(0.0, lerp(d_top, d_foot, t) + off) * math.cos(th))
        def over(i, j, layer=layer):
            return lerp(K['footCover01'], K['topCover01'], j / nv) - W['tear01'] * (0.5 + 0.5 * noise.noise(Vector((i * cell / K['tearM'] + 17.3 * layer, j * cell / K['tearM'], 11.9 + 7.3 * layer)))) - K['keepOver01'][layer]
        V, F, UV, cells, cut = gauze(nu, nv, over, lambda u, v: (at(u, v), (u * cell / W['tileM'], v * cell / W['tileM']))); facts['cells'] += cells; facts['cut'] += cut
        sh.add(V, F, UV, covered(gauze.net, over, lambda u, v: (u * cell, v * cell), layer))
        kept += [at(i + 0.5, j + 0.5) for i in range(nu) for j in range(nv) if over(i, j) >= 0 and over(i + 1, j + 1) >= 0]
    rng = rng_for('veil:threads')
    for _ in range(K['threads'] if kept else 0):                                                   # a thread: up into the hole from the gauze that hangs in its own width, else down to the webs' top
        a0 = Vector(rng.choice(kept)); up = abs(a0[0] - cx) <= half and a0[1] > lerp(top, foot, free) and rng.random() < K['up01']
        if up: a1 = Vector((a0[0], top + rng.uniform(*K['upM']), a0[2]))
        else:                                                                                      # one that starts beside stone stays in the hole's own width all the way down
            reach = half if a0[1] > lerp(top, foot, free) else clear_half(foot)
            a1 = Vector((cx + max(-reach, min(reach, a0[0] - cx + rng.uniform(-1, 1) * K['spreadM'])), foot, rng.uniform(w_lo[2] + W['insideM'], w_hi[2] - W['insideM'])))
        n = max(2, round((a1 - a0).length / (W['threadStepM'] * TIER.get('webCellTimes', 1)))); sag = rng.uniform(*W['sag01']) * (a1 - a0).length
        pts = [tuple(a0.lerp(a1, k / n) - Vector((0, sag * 4 * (k / n) * (1 - k / n), 0))) for k in range(n + 1)]; r = rng.uniform(*W['threadRadiusM'])
        tube(sh, pts, [r] * len(pts), W['threadSides'], W['tileM'], both=True, tone=False); facts['threads'] += 1
    facts['halfTopM'] = round(half, 3); facts['halfFootM'] = round(half_at(1.0), 3); facts['widerFromY'] = round(lerp(top, foot, free), 3)
    return facts

def build_murals():
    """The carved stones of the layout's mural solids (world/inventory.json, area 6: "3 visible: a ripple-ring relief with red in its grooves, a block with a red
    disc above a white crescent, a block with red patches", 0.7 to 1.0 across). Each is one stone set against the wall, inside the layout's box, its carving on the
    face toward the hall's middle line. The paint (the lead's note n2400, point 4) lies on the stones as the look's one surface for it, red where `_TINT`
    is 0 and white where it is 1: red in the grooves of the ring relief, the red disc and the white crescent, and on the third stone the order of the rings."""
    U = SH['murals']; facts = {'stones': 0, 'paint': 'not made: no surface in the look file for "%s"' % U['paint']}
    P = U.get('paintOn'); painted = bool(P) and P['surface'] in LOOK_FILE['surfaces']['byName']
    if painted: facts['paint'] = {'surface': P['surface'], 'triangles': 0}
    full = not TIER.get('folder'); FM = U.get('film', {}) if full else {}; PF = (P or {}).get('film', {}) if full else {}   # the hall's take 54: the full set may have its own numbers of the carving (murals.film) and of the paint (paintOn.film); the smaller set's cell cannot hold them. Absent keys: as before
    RI = {**U['rings'], **FM.get('rings', {})}; FI = {**U['discOverCrescent'], **FM.get('discOverCrescent', {})}; cell_of = lambda X: X.get('filmCellM') or TIER.get('ringCellM', X['cellM'])
    def order_signs():
        """Where the signs of the rings' order stand on their stone (these lines stood in the paint's own lines until the hall's take 54, and are moved here whole, so that the stone can be cut where the paint lies)."""
        O = P['order']; names = ring_order(); rings = []
        for nm in names:
            hit = [(a2, s2) for a2 in LAY['areas'] for s2 in a2['solids'] if s2['name'] == nm and s2.get('moves')]
            if len(hit) != 1: raise SystemExit(f'the walk names the ring "{nm}", which the layout has {len(hit)} times as a moving solid')
            rings.append(hit[0])
        room = rings[0][0]
        if any(a2 is not room for a2, _ in rings): raise SystemExit('the rings of the walk lie in more than one area of the layout')
        start = room['path'][0]['p']; mean = [sum(s2['centre'][k] for _, s2 in rings) / len(rings) for k in range(3)]
        fa = 0 if abs(mean[0] - start[0]) > abs(mean[2] - start[2]) else 2; fs = 1.0 if mean[fa] > start[fa] else -1.0
        Fv = [0.0, 0.0, 0.0]; Fv[fa] = fs; Rv = (-Fv[2], 0.0, Fv[0])       # the right hand of one who comes into that room and faces its far end
        across = [sum(s2['centre'][k] * Rv[k] for k in range(3)) for _, s2 in rings]; high = [s2['centre'][1] for _, s2 in rings] + [room['water_level_y']]
        am, bm = (min(across) + max(across)) / 2, (min(high) + max(high)) / 2
        sa = 2 * O['fieldHalfM'][0] / (max(across) - min(across)); sb = 2 * O['fieldHalfM'][1] / (max(high) - min(high))
        at = [((across[k] - am) * sa, (rings[k][1]['centre'][1] - bm) * sb) for k in range(len(rings))]; r0, r1 = O['markM'][1], O['markM'][0]
        wb = (room['water_level_y'] - bm) * sb
        if O.get('waterAt01') is not None:   # the hall's take 59 (the murals): the water's line lies at waterAt01 of the field's height, from its foot, and the heights are stretched each way from it: what is under the water over the field under the line, what is over it over the field above. So signs as wide as a phone shows them find room one over the other. An absent key: one stretch for all heights, as before
            fb = O['fieldHalfM'][1]; wy = room['water_level_y']; wb = -fb + 2 * fb * O['waterAt01']
            if not (min(high) < wy < max(high)): raise SystemExit('the mural\'s waterAt01 asks for rings over and under the water, and the layout has them on one side of it')
            up_of = lambda y: wb + (y - wy) / (max(high) - wy) * (fb - wb) if y >= wy else wb - (wy - y) / (wy - min(high)) * (wb + fb)
            at = [(a_, up_of(rings[k][1]['centre'][1])) for k, (a_, _) in enumerate(at)]
        if O.get('rowEnds'):   # the hall's take 60 (the murals): two signs that stand at one height stand at the two ends of the field across, the left one left, so that wide signs find room on a narrow stone. An absent key: each where its ring lies across, as before
            rows = {}
            for k, (_, b_) in enumerate(at): rows.setdefault(round(b_, 3), []).append(k)
            for ks in rows.values():
                if len(ks) == 2:
                    left, right_ = sorted(ks, key=lambda k: at[k][0]); at[left] = (-O['fieldHalfM'][0], at[left][1]); at[right_] = (O['fieldHalfM'][0], at[right_][1])
        near = min(math.hypot(at[x][0] - at[y][0], at[x][1] - at[y][1]) for x in range(len(at)) for y in range(x))
        if near < 2 * r1 + O['clearM']: raise SystemExit(f'two ring signs of the mural would lie {near:.3f} m apart, nearer than they are wide')
        d = O['dotOffM']; DOTS = {1: [(0, 0)], 2: [(-d, 0), (d, 0)], 3: [(0, d), (-d, -0.7 * d), (d, -0.7 * d)], 4: [(-0.8 * d, 0.8 * d), (0.8 * d, 0.8 * d), (-0.8 * d, -0.8 * d), (0.8 * d, -0.8 * d)]}
        if len(rings) not in DOTS: raise SystemExit(f'the mural counts a ring\'s turn in 1 to {len(DOTS)} dots; the walk has {len(rings)} rings')
        return {'names': names, 'at': at, 'r0': r0, 'r1': r1, 'DOTS': DOTS, 'room': room, 'bm': bm, 'sb': sb, 'wb': wb}
    def water_line(G2):
        """The hall's take 57: the strokes of the water's wavy line on the stone of the order, (from across, from up, to across, to up) each, none where a ring's sign lies on the line: the numbers the paint's own lines draw."""
        O = P['order']; Wl = O['water']; wb = G2['wb']; half = Wl['acrossM'] / 2 if Wl.get('acrossM') else O['fieldHalfM'][0] + G2['r1']; n = max(2, round(2 * half / (Wl['lengthM'] / 2))); got = []
        # The hall's take 63 (the deputy's note n4825 of Dec 13, 2026: "the wavy bar across the whole slab, plainly water (two or three wavy lines; nothing else on the wall drawn so)"):
        # with upsM the water is as many wavy lines as it names, one over the other, each that far over or under the water's height; with acrossM they run that far across
        # the stone, edge to edge, and not only between the outermost signs; keepM: how far past a sign's rim a line stops, so that its cut does not run into the ring's.
        # Absent keys: one line between the outermost signs, as before.
        SM = Wl.get('strokeM'); KP = G2.get('keepOff', ())   # the hall's take 62 (the deputy's note n4407, point 2: "the wavy sign a white hard-cornered strip like a sticker"): with strokeM the line is a smooth wave, one wave to lengthM, in strokes strokeM long; an absent key: straight strokes up and down, as before. And no stroke lies where the way's doorway stands (keepOff: boxes)
        if SM: n = max(2, round(2 * half / SM))
        for o in Wl.get('upsM', (0.0,)):
            for k in range(n):
                x0, x1 = -half + 2 * half * k / n, -half + 2 * half * (k + 1) / n; y0, y1 = wb + o + Wl['waveM'] * (1 if k % 2 else -1) / 2, wb + o + Wl['waveM'] * (-1 if k % 2 else 1) / 2
                if SM: y0, y1 = (wb + o + Wl['waveM'] / 2 * math.sin(2 * math.pi * (x_ + half) / Wl['lengthM']) for x_ in (x0, x1))
                ym = (y0 + y1) / 2 if Wl.get('upsM') else wb
                if any(math.hypot((x0 + x1) / 2 - ca, ym - cb) < G2['r1'] + O['clearM'] + Wl.get('keepM', 0.0) for ca, cb in G2['at']): continue
                if any(ka0 < (x0 + x1) / 2 < ka1 and kb0 < wb + o < kb1 for ka0, kb0, ka1, kb1 in KP): continue
                got.append((x0, y0, x1, y1))
        return got
    def start_feet(G2, half_a, half_b):
        """The hall's take 63 (the deputy's note n4825 of Dec 13, 2026: "one start sign at the one-dot medallion, no letters or numbers"): a pair of feet that stand
        before the sign of the first turn, their toes toward it (paintOn.order.start): the place to stand at first. They stand at the side `fromDeg` names
        (180: at the stone's left), the toes' tips gapM before the sign's rim, the two feet apartM to each side of the line to the sign's middle. A foot (start.foot)
        is a round heel, a round ball, a neck between them and five toes, each (forward from the heel's back, to the side from the foot's middle line, radius), the
        great toe at the inner side. Returns for each foot its cups (across, up, radius) and its neck (from, to, half width). The turn is the walk's (G2['at'][0]);
        none of it is written here. Nothing may leave the stone (half_a, half_b: its half width and half height) or lie in a sign."""
        Sx = P['order']['start']; Ft = Sx['foot']; ca, cb = G2['at'][0]; t = math.radians(Sx['fromDeg']); ux, uy = math.cos(t), math.sin(t); got = []
        at_ = lambda x, y, k: (ca + ux * (G2['r1'] + Sx['gapM'] + Ft['lengthM'] - x) - uy * k * (Sx['apartM'] + y), cb + uy * (G2['r1'] + Sx['gapM'] + Ft['lengthM'] - x) + ux * k * (Sx['apartM'] + y))
        for k in (-1, 1):
            heel, ball = at_(Ft['heel'][0], Ft['heel'][1], k), at_(Ft['ball'][0], Ft['ball'][1], k)
            got.append({'cups': [heel + (Ft['heel'][2],), ball + (Ft['ball'][2],)] + [at_(x, y, k) + (rr,) for x, y, rr in Ft['toes']], 'neck': heel + ball + (Ft['neckM'],)})
        for foot in got:
            for x, y, rr in foot['cups']:
                if abs(x) + rr + Sx['edgeM'] > half_a - Sx['marginM'] or abs(y) + rr + Sx['edgeM'] > half_b - Sx['marginM']: raise SystemExit(f'the start sign on the stone of the order: a foot\'s cut at ({x:.3f}, {y:.3f}) would leave the stone ({half_a:.3f} by {half_b:.3f} from its middle, margin {Sx["marginM"]})')
                for j, (sa, sb_) in enumerate(G2['at']):
                    if math.hypot(x - sa, y - sb_) < G2['r1'] + rr + Sx['edgeM']: raise SystemExit(f'the start sign on the stone of the order: a foot\'s cut at ({x:.3f}, {y:.3f}) would lie in the sign of turn {j + 1}')
        return got
    def way_shapes(G2, half_a, half_b):
        """The hall's take 62 (the deputy's note n4473, point 1: three new shapes, each a part of the wall; no word, no arrow, no numeral): what the stone of the
        order tells beside the count, cut as the signs are cut (paintOn.film.sunk.way). THE ACT: at the first sign of the order a hand lies closed on the ring,
        its forearm drawn back from it. THE STARTING END: one groove runs from sign to sign in the order of the turns and ends at a doorway standing open, a head
        with no ring over it: the door comes last, so the hand comes first. Returns the strokes (from, to, half width, soft edge), the cups (across, up, radius,
        soft edge) and the rounds (across, up, middle radius, half width) to cut, and the box no stroke of the water's line may lie in (with door.keepWaterOff; without it the water's line runs through the open doorway: the door stands in the water). The order is the walk's
        (G2['at'], in the order of the turns); none of it is written here. half_a, half_b: the stone's half width and half height, which nothing may leave."""
        Wy = PF['sunk']['way']; at = G2['at']; r1 = G2['r1']; lines, cups, rounds = [], [], []; E = Wy['edgeM']
        D = Wy['door']; da, db = D['at']; hw_ = D['wideM'] / 2; top = db + D['highM']; sh_ = D['strokeHalfM']; ns = max(2, math.ceil((D['wideM'] - 2 * sh_) / sh_) + 1)
        for k in range(ns):   # the opening, cut whole: upright strokes side by side
            x = lerp(da - hw_ + sh_, da + hw_ - sh_, k / (ns - 1)); lines.append((x, db + sh_, x, top - sh_, sh_, E))
        F = D['frame']; fo = F['offM']   # the frame: two jambs and a lintel, a thin cut round the opening with stone left standing between
        lines += [(da - hw_ - fo, db, da - hw_ - fo, top + fo, F['halfM'], E), (da + hw_ + fo, db, da + hw_ + fo, top + fo, F['halfM'], E), (da - hw_ - fo - F['overM'], top + fo, da + hw_ + fo + F['overM'], top + fo, F['halfM'], E)]
        H = D['head']; hy = top + fo + H['upM']   # the head over the door: a round face, two eyes and an open mouth with no ring in it
        rounds.append((da, hy, H['roundM'], H['halfM'])); cups += [(da - H['eyeOffM'], hy + H['eyeUpM'], H['eyeM'], E), (da + H['eyeOffM'], hy + H['eyeUpM'], H['eyeM'], E), (da, hy - H['mouthDownM'], H['mouthM'], E)]
        Gv = Wy['groove']; ends = list(at) + [(da, hy)]; reach = [r1] * len(at) + [H['roundM'] + H['halfM']]
        for k in range(len(ends) - 1):   # the groove: from each sign's rim to the rim of the next in the order, and from the last sign to the head over the door
            (xa, ya), (xb, yb) = ends[k], ends[k + 1]; L = math.hypot(xb - xa, yb - ya); ux, uy = (xb - xa) / L, (yb - ya) / L; g0, g1 = reach[k] - Gv['intoM'], L - reach[k + 1] + Gv['intoM']
            if g1 > g0: lines.append((xa + ux * g0, ya + uy * g0, xa + ux * g1, ya + uy * g1, Gv['halfM'], E))
        Hd = Wy['hand']; ca, cb = at[0]; t = math.radians(Hd['atDeg']); pr = r1 + Hd['palmOffM']; pa, pb = ca + pr * math.cos(t), cb + pr * math.sin(t)   # the hand at the first sign: its palm just outside the rim
        cups.append((pa, pb, Hd['palmM'], E)); ta = math.radians(Hd['armDeg']); ea, eb = pa + Hd['armM'] * math.cos(ta), pb + Hd['armM'] * math.sin(ta); ma, mb = (pa + ea) / 2, (pb + eb) / 2
        lines += [(ea, eb, ma, mb, Hd['armHalfM'][0], E), (ma, mb, pa, pb, Hd['armHalfM'][1], E)]   # the forearm, drawn back from the ring, thicker toward the elbow
        for j in range(Hd['fingers']):   # the fingers, over the ring's band and closed on it
            tj = t + math.pi + math.radians(Hd['fanDeg']) * (j - (Hd['fingers'] - 1) / 2); f0, f1 = Hd['palmM'] * 0.5, Hd['palmM'] * 0.5 + Hd['fingerM']
            so = Hd.get('spreadM', 0.0) * (j - (Hd['fingers'] - 1) / 2); oa, ob = pa - so * math.sin(t), pb + so * math.cos(t)   # each finger starts beside the last, across the palm
            lines.append((oa + f0 * math.cos(tj), ob + f0 * math.sin(tj), oa + f1 * math.cos(tj), ob + f1 * math.sin(tj), Hd['fingerHalfM'], E))
        if Hd.get('thumb'):   # the thumb, apart from the fingers, along the outside of the rim
            Tb = Hd['thumb']; tt = t + math.pi + math.radians(Tb['deg']); lines.append((pa, pb, pa + Tb['lengthM'] * math.cos(tt), pb + Tb['lengthM'] * math.sin(tt), Tb['halfM'], E))
        box = (da - hw_ - fo - F['overM'] - D['clearM'], db - D['clearM'], da + hw_ + fo + F['overM'] + D['clearM'], hy + H['roundM'] + H['halfM'] + D['clearM'])
        for x, y, rr in [(l_[0], l_[1], l_[4]) for l_ in lines] + [(l_[2], l_[3], l_[4]) for l_ in lines] + [(c_[0], c_[1], c_[2]) for c_ in cups] + [(da, hy, H['roundM'] + H['halfM'])]:
            if abs(x) + rr > half_a - Wy['marginM'] or abs(y) + rr > half_b - Wy['marginM']: raise SystemExit(f'the way on the stone of the order: a shape at ({x:.3f}, {y:.3f}) would leave the stone ({half_a:.3f} by {half_b:.3f} from its middle, margin {Wy["marginM"]})')
        for x, y in [(box[0], box[1]), (box[2], box[1]), (box[0], box[3]), (box[2], box[3]), (ea, eb)] + [(pa, pb)] * (len(at) > 1):
            for k, (sa, sb_) in enumerate(at):
                if (x, y) == (pa, pb) and k == 0: continue
                if math.hypot(x - sa, y - sb_) < r1: raise SystemExit(f'the way on the stone of the order: a shape at ({x:.3f}, {y:.3f}) would lie in the sign of turn {k + 1}')
        return {'lines': lines, 'cups': cups, 'rounds': rounds, 'keepOff': (box,) if D.get('keepWaterOff') else (), 'facts': {'door': [round(da, 4), round(db, 4)], 'doorWideM': D['wideM'], 'doorHighM': D['highM'], 'head': [round(da, 4), round(hy, 4)], 'palm': [round(pa, 4), round(pb, 4)], 'elbow': [round(ea, 4), round(eb, 4)], 'handAtTurn': 1, 'grooves': len(ends) - 1}}
    for name in (U['material'], U['paint']):
        if name not in [m['name'] for m in INV['materials']]: raise SystemExit(f'shapes.json names the material "{name}" for the murals, which world/inventory.json does not list')
    for s in AREA['solids']:
        G = U['on'].get(s['name'])
        if not G: continue
        lo, hi = box_of(s); part = f'{UNIT}.{slug(s["name"])}'; sh = shape(part, slug(U['material'])); thin = min(range(3), key=lambda a: s['size'][a]); run = 2 if thin == 0 else 0
        inner = -1 if (lo[thin] + hi[thin]) / 2 > MID[thin] else 1
        laid_ = list(G['stones']); BD = U.get('band')
        if BD:   # the hall's take 62 (the deputy's note n4407, point 2, a fault of the murals: 'the carved stones as plates laid before the wall, not cut into its blocks'): the carved stones stand in a band of plain blocks of the same stone, as far before the wall as they and with joints as theirs: a course under them from the foot of the layout's box and a course over them to its top, so that a carved stone is one block among the wall's. Stones side by side with one foot (or one top) share a course, whose joints fall by blockM from a seed of the band's own; a strip lower than leastM is left out. No stone of the murals moves, and each keeps its seed. An absent key: the stones alone, as before
            rects = sorted((max(lo[run], lerp(lo[run], hi[run], K_['along01']) - K_['acrossM'] / 2), min(hi[run], lerp(lo[run], hi[run], K_['along01']) + K_['acrossM'] / 2), max(lo[1], lerp(lo[1], hi[1], K_['up01']) - K_['highM'] / 2), min(hi[1], lerp(lo[1], hi[1], K_['up01']) + K_['highM'] / 2)) for K_ in G['stones'])
            brng = rng_for(f"{s['name']}:band"); jb = BD['jointM'] / 2
            for over in (False, True):
                spans = []
                for r0_, r1_, y0_, y1_ in rects:
                    edge = y1_ if over else y0_
                    if spans and abs(spans[-1][2] - edge) < 1e-6 and r0_ - spans[-1][1] < BD['gapM']: spans[-1][1] = r1_
                    else: spans.append([r0_, r1_, edge])
                for g0, g1, edge in spans:
                    c0, c1 = (edge, hi[1]) if over else (lo[1], edge)
                    if c1 - c0 < BD['leastM']: continue
                    ys = cuts(c0, c1, BD['courseM'], brng)
                    for k0, k1 in zip(ys, ys[1:]):
                        zs = cuts(g0, g1, BD['blockM'], brng)
                        for b0, b1 in zip(zs, zs[1:]): laid_.append({'figure': 'band', 'box': (b0 + jb, b1 - jb, k0 + jb, k1 - jb)})
        for i, K in enumerate(laid_):
            rng = rng_for(f"{s['name']}:stone:{i}"); l2, h2 = list(lo), list(hi)
            if K.get('box'): l2[run], h2[run], l2[1], h2[1] = K['box']
            else: mid = lerp(lo[run], hi[run], K['along01']); up = lerp(lo[1], hi[1], K['up01']); l2[run], h2[run] = max(lo[run], mid - K['acrossM'] / 2), min(hi[run], mid + K['acrossM'] / 2); l2[1], h2[1] = max(lo[1], up - K['highM'] / 2), min(hi[1], up + K['highM'] / 2)
            centre = [0.0, 0.0, 0.0]; centre[run] = (l2[run] + h2[run]) / 2; centre[1] = (l2[1] + h2[1]) / 2
            if U.get('proudM'):   # the hall's take 54b: a stone of the murals stands proudM before the wall's face and no further: its carved face is drawn back toward the wall inside the layout's box. An absent key: the box's whole depth, as before
                if inner > 0: h2[thin] = min(h2[thin], l2[thin] + U['proudM'])
                else: l2[thin] = max(l2[thin], h2[thin] - U['proudM'])
            carve = None
            if K['figure'] == 'rings': carve = {**RI, 'cellM': cell_of(RI), 'axis': thin, 'sgn': inner, 'centre': centre}
            elif K['figure'] == 'disc over crescent':
                F = FI; carve = {'figure': F, 'rings': 1, 'pitchM': F['fieldHalfM'] + F['edgeM'], 'deepM': F['deepM'], 'moss01': F['moss01'], 'cellM': cell_of(F), 'axis': thin, 'sgn': inner, 'centre': centre}
            SG = None
            if K['figure'] == 'patches' and painted and PF.get('sunk'):   # the hall's take 54: in the full set the ring signs of the order are cut into the stone, and their paint lies in the cuts
                SG = order_signs(); S2 = PF['sunk']
                carve = {'signs': {'rings': [(ca, cb, (SG['r0'] + SG['r1']) / 2, abs(SG['r1'] - SG['r0']) / 2) for ca, cb in SG['at']], 'edgeM': S2['edgeM'], 'rs': (-inner if thin == 0 else inner)}, 'rings': 1, 'pitchM': max(P['order']['fieldHalfM']) + max(SG['r0'], SG['r1']) + S2['marginM'], 'deepM': S2['deepM'], 'moss01': S2['moss01'], 'cellM': S2['cellM'], 'axis': thin, 'sgn': inner, 'centre': centre}
                WY = way_shapes(SG, (h2[run] - l2[run]) / 2, (h2[1] - l2[1]) / 2) if S2.get('way') else None   # the hall's take 62: the way (a hand at the first sign, a groove from sign to sign, an open doorway with its head), cut as the signs are; an absent key: the signs alone, as before
                if WY: SG['keepOff'] = WY['keepOff']; SG['way'] = WY['facts']
                if S2.get('mossPatch'): carve['mossPatch'] = S2['mossPatch']
                if S2.get('dots'): carve['signs']['dots'] = [(ca + da, cb + db, S2['dots']['roundM'], S2['dots']['edgeM']) for turn, (ca, cb) in enumerate(SG['at'], 1) for da, db in SG['DOTS'][turn]]   # the hall's take 57: each dot of a ring's turn is a cup cut into the stone, and the water's line a cut (paintOn.film.sunk.dots, .water); absent keys: as before
                if S2.get('water'): carve['signs']['lines'] = [(x0, y0, x1, y1, S2['water']['halfM'], S2['water']['edgeM']) for x0, y0, x1, y1 in water_line(SG)]
                if P['order'].get('start'):   # the hall's take 63: the start sign, a pair of feet before the sign of the first turn, cut as the cups are; an absent key: none, as before
                    Sx = P['order']['start']; SG['start'] = start_feet(SG, (h2[run] - l2[run]) / 2, (h2[1] - l2[1]) / 2)
                    carve['signs']['dots'] = list(carve['signs'].get('dots', [])) + [(x, y, rr, Sx['edgeM']) for foot in SG['start'] for x, y, rr in foot['cups']]
                    carve['signs']['lines'] = list(carve['signs'].get('lines', [])) + [foot['neck'] + (Sx['edgeM'],) for foot in SG['start']]
                if S2.get('clean'): carve['signs']['clean'] = S2['clean']   # the hall's take 63: no green and no pit at the cups and the strokes (block, `marked`)
                if WY: carve['signs']['rings'] = carve['signs']['rings'] + WY['rounds']; carve['signs']['dots'] = list(carve['signs'].get('dots', [])) + WY['cups']; carve['signs']['lines'] = list(carve['signs'].get('lines', [])) + WY['lines']
            if carve and FM.get('mossPatch') and 'mossPatch' not in carve: carve['mossPatch'] = FM['mossPatch']   # the hall's take 62: the full set's carvings hold their green in patches (murals.film.mossPatch)
            if carve and FM.get('pit'): carve['pit'] = FM['pit']   # the hall's take 54b: the full set's carved faces are pitted (murals.film.pit)
            if carve and FM.get('outlineCut'): carve['cutIn'] = FM['outlineCut']   # the hall's take 64 (note n4881, CCC1): in the full set the lines of the cuts are laid into each carved stone's net (murals.film.outlineCut; block, `cutIn`); an absent key: the plain net, as before
            v0 = len(sh.v)
            block(sh, l2, h2, rng, of=U, unseen=((thin, -inner),), seen=((thin, inner), (1, -1), (1, 1), (run, -1), (run, 1)), carve=carve); facts['band' if K.get('box') else 'stones'] = facts.get('band' if K.get('box') else 'stones', 0) + 1
            FL = U.get('flare')
            if FL:   # the hall's take 54: the stone's margin runs out toward the wall. Over the last rimM of the face, the deeper a point lies in the stone the further it stands out, up to outM at the stone's back, and moss gathers on that slope: a block that runs into the wall, not a slab before it. An absent key: as before
                face0 = h2[thin] if inner > 0 else l2[thin]; deep0 = h2[thin] - l2[thin]
                for iv in range(v0, len(sh.v)):
                    p = list(sh.v[iv]); td = max(0.0, min(1.0, (face0 - p[thin]) * inner / deep0)); most = 0.0
                    for a_ in (run, 1):
                        e_ = max(0.0, min(1.0, (abs(p[a_] - centre[a_]) - ((h2[a_] - l2[a_]) / 2 - FL['rimM'])) / FL['rimM'])); p[a_] += (1 if p[a_] > centre[a_] else -1) * FL['outM'] * td * e_; most = max(most, e_)
                    c0 = sh.col[iv]; sh.v[iv] = tuple(p); sh.col[iv] = (min(1.0, c0[0] + FL['moss01'] * td * most), c0[1], c0[2])
            if U.get('tone01'):   # the hall's take 54b, second form: each stone of the murals carries the maker's tone (`_TONE`), one number for the whole stone, drawn after the stone is made: the look then draws no courses of its own across it. An absent key: no tone, as before
                tone0 = rng.uniform(*U['tone01']); TC, CR = U.get('toneCut'), U.get('cracks'); tones = [tone0] * (len(sh.v) - v0)
                if TC or CR:   # the hall's take 56: the tone is darker the further a point lies behind the stone's face (toneCut: a cut lies in its own shade), and along a crack (cracks: wandering lines from the stone's top toward its foot, from a seed of their own; the tone alone, no shape is cut). Both keys absent: one number for the whole stone, as before
                    face0 = h2[thin] if inner > 0 else l2[thin]; segs = []
                    if CR and not K.get('noCracks'):   # the hall's take 63 (the deputy's note n4825: "no root, crack or frame hiding any" dot): a stone named noCracks has none; an absent key: as before
                        rc = rng_for(f"{s['name']}:stone:{i}:cracks")
                        for _ in range(rc.randint(*CR['each'])):
                            cx0 = rc.uniform(l2[run], h2[run]); cx1 = cx0 + rc.uniform(-CR['leanM'], CR['leanM']); cy0 = h2[1]; cy1 = lerp(h2[1], l2[1], rc.uniform(*CR['end01'])); cn = max(2, round((cy0 - cy1) / CR['stepM']))
                            cl = [(lerp(cx0, cx1, ck / cn) + (rc.uniform(-CR['wanderM'], CR['wanderM']) if 0 < ck else 0.0), lerp(cy0, cy1, ck / cn)) for ck in range(cn + 1)]; segs += list(zip(cl, cl[1:]))
                    def crack_off(cpx, cpy, a_, b_):
                        cex, cey = b_[0] - a_[0], b_[1] - a_[1]; cf = max(0.0, min(1.0, ((cpx - a_[0]) * cex + (cpy - a_[1]) * cey) / (cex * cex + cey * cey + 1e-12))); return math.hypot(cpx - a_[0] - cf * cex, cpy - a_[1] - cf * cey)
                    for ck, iv in enumerate(range(v0, len(sh.v))):
                        cp = sh.v[iv]
                        if TC: tones[ck] *= 1.0 - TC['dark01'] * max(0.0, min(1.0, (face0 - cp[thin]) * inner / TC['overM']))
                        if segs: tones[ck] *= 1.0 - CR['dark01'] * max(0.0, 1.0 - min(crack_off(cp[run], cp[1], a_, b_) for a_, b_ in segs) / CR['halfM'])
                sh.tone = getattr(sh, 'tone', []) + tones
            if not painted or K.get('box'): continue
            # The paint: flat pieces in the plane of the stone's carved face, `a` toward the right hand of one who faces the stone, `b` up, from the stone's middle;
            # `out` how far before the face (under 0: behind it, in a groove, where the stone itself hides what does not lie in the groove).
            psh = shape(part, P['surface']); face = h2[thin] if inner > 0 else l2[thin]; rs = (-inner if thin == 0 else inner); prng = rng_for(f"{s['name']}:paint:{i}"); n0 = len(psh.f)
            def tri(q, tint, out, dull=1.0):
                W3 = []
                for a, b in q:
                    w = [0.0, 0.0, 0.0]; w[run] = centre[run] + a * rs; w[1] = centre[1] + b; w[thin] = face + inner * out; W3.append(tuple(w))
                e1 = [W3[1][k] - W3[0][k] for k in range(3)]; e2 = [W3[2][k] - W3[0][k] for k in range(3)]
                nrm = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]
                if nrm[thin] * inner < 0: W3[1], W3[2] = W3[2], W3[1]; q = [q[0], q[2], q[1]]
                if P.get('fade') and tint < 0.5:   # the hall's take 54b: the red is faded in patches: a share of the second tint by a noise of the piece's place (paintOn.fade); no number is drawn for it. An absent key: as before
                    FD = P['fade']; ma, mb = sum(a for a, _ in q) / 3, sum(b_ for _, b_ in q) / 3; tint = lerp(FD['tint01'][0], FD['tint01'][1], max(0.0, min(1.0, 0.5 + 0.8 * noise.noise(Vector((ma / FD['patchM'], mb / FD['patchM'], 5.7 + 17.0 * i))))))
                if P.get('fade', {}).get('tone01'):   # the hall's take 54b, second form: the paint's own tone, by a second noise of the piece's place: duller and darker in patches
                    FD = P['fade']; ma, mb = sum(a for a, _ in q) / 3, sum(b_ for _, b_ in q) / 3; TN_ = FD['whiteTone01'] if (tint >= 0.5 and 'whiteTone01' in FD) else FD['tone01']; pt = dull * lerp(TN_[0], TN_[1], max(0.0, min(1.0, 0.5 + 0.8 * noise.noise(Vector((ma / FD['patchM'] + 31.7, mb / FD['patchM'], 2.3 + 17.0 * i))))))
                    psh.tone = getattr(psh, 'tone', []) + ([pt * (1.0 - FD['fine01'] * max(0.0, min(1.0, 0.5 + 0.8 * noise.noise(Vector((a_ / FD['fineM'] + 3.1, b_ / FD['fineM'], 7.7 + 17.0 * i)))))) for a_, b_ in q] if FD.get('fineM') else [pt] * 3)   # the hall's take 56: with fineM the tone differs from point to point inside a piece, by a fine noise of the place; an absent key: one tone a piece, as before
                psh.add(W3, [[0, 1, 2]], [(a, b) for a, b in q]); psh.tint += [tint] * 3
            FLK = {**P['flake'], **PF.get('flake', {})} if P.get('flake') else None   # the hall's take 57: the full set may flake in its own, finer patches (paintOn.film.flake); a piece may be duller (`dull`, times its tone) and white has its own tone (fade.whiteTone01). Absent keys: as before
            def gone(a, b, fl):
                """The hall's take 54: whether the paint has flaked away at a place of the face: in patches, by a noise of the place, the more the nearer `fl` is to 1. No number is drawn for it."""
                if not FLK or fl <= 0: return False
                val = (1 - FLK['fine01']) * (0.5 + 0.5 * noise.noise(Vector((a / FLK['patchM'], b / FLK['patchM'], 3.3 + 17.0 * i)))) + FLK['fine01'] * (0.5 + 0.5 * noise.noise(Vector((4 * a / FLK['patchM'], 4 * b / FLK['patchM'], 9.1 + 17.0 * i))))
                return val > 1 - (1 - FLK['keep01']) * fl
            def annulus(ca, cb, r0, r1, n, tint, out, worn, fl=0.0, lanes=1, dull=1.0):
                for k in range(n):
                    if prng.random() < worn: continue
                    t0, t1 = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n
                    for j in range(lanes):   # the hall's take 57: a band is laid in `lanes` lanes side by side, each flaking for itself, so that it ends ragged and not on one ruled line; one lane: as before
                        q0, q1 = (r0, r1) if lanes == 1 else (lerp(r0, r1, j / lanes), lerp(r0, r1, (j + 1) / lanes))
                        if gone(ca + (q0 + q1) / 2 * math.cos((t0 + t1) / 2), cb + (q0 + q1) / 2 * math.sin((t0 + t1) / 2), fl): continue
                        A = [(ca + r * math.cos(t), cb + r * math.sin(t)) for t in (t0, t1) for r in (q0, q1)]
                        tri([A[0], A[1], A[3]], tint, out, dull); tri([A[0], A[3], A[2]], tint, out, dull)
            def disc(ca, cb, r, n, tint, out, fl=0.0, dull=1.0):
                for k in range(n):
                    t0, t1 = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n
                    if fl and gone(ca + 0.6 * r * math.cos((t0 + t1) / 2), cb + 0.6 * r * math.sin((t0 + t1) / 2), fl): continue   # the hall's take 57: a dot may flake, piece by piece; 0: whole, as before
                    tri([(ca, cb), (ca + r * math.cos(t0), cb + r * math.sin(t0)), (ca + r * math.cos(t1), cb + r * math.sin(t1))], tint, out, dull)
            def cells(inside, a0, a1, b0, b1, tint, out, worn):
                c = P['cellM']; na = max(1, round((a1 - a0) / c)); nb = max(1, round((b1 - b0) / c))
                for ia in range(na):
                    for ib in range(nb):
                        x0, x1, y0, y1 = a0 + (a1 - a0) * ia / na, a0 + (a1 - a0) * (ia + 1) / na, b0 + (b1 - b0) * ib / nb, b0 + (b1 - b0) * (ib + 1) / nb
                        if not inside((x0 + x1) / 2, (y0 + y1) / 2) or prng.random() < worn: continue
                        tri([(x0, y0), (x1, y0), (x1, y1)], tint, out); tri([(x0, y0), (x1, y1), (x0, y1)], tint, out)
            def strips(lower, upper, a0, a1, tint, out, fl):
                """The hall's take 54: a figure laid in upright strips between a lower and an upper line, so that its edge lies on the true round and not on the steps of square pieces; the smaller set's strips are twice as wide."""
                S_ = P['strips']; wide = 1 if full else 2; na = max(2, round((a1 - a0) / (S_['acrossM'] * wide)))
                for ia in range(na):
                    x0, x1 = a0 + (a1 - a0) * ia / na, a0 + (a1 - a0) * (ia + 1) / na; l0, l1 = lower(x0), lower(x1); u0, u1 = max(l0, upper(x0)), max(l1, upper(x1))
                    nb = max(1, round(max(u0 - l0, u1 - l1) / (S_['upM'] * wide)))
                    for ib in range(nb):
                        q4 = [(x0, lerp(l0, u0, ib / nb)), (x1, lerp(l1, u1, ib / nb)), (x1, lerp(l1, u1, (ib + 1) / nb)), (x0, lerp(l0, u0, (ib + 1) / nb))]
                        if gone((x0 + x1) / 2, sum(q_[1] for q_ in q4) / 4, fl): continue
                        for t3 in ([q4[0], q4[1], q4[2]], [q4[0], q4[2], q4[3]]):
                            if abs((t3[1][0] - t3[0][0]) * (t3[2][1] - t3[0][1]) - (t3[2][0] - t3[0][0]) * (t3[1][1] - t3[0][1])) > 1e-9: tri(t3, tint, out)
            if K['figure'] == 'rings':                                  # red in the grooves: a band in each groove, set behind the face at a share of the groove's depth
                R = RI; Gp = {**P['grooves'], **PF.get('grooves', {})}   # the hall's take 54: in the full set the band lies just over the groove's flat floor (liftM), finer, and flakes in patches
                for k in range(R['rings']): annulus(0.0, 0.0, R.get('fromM', 0.0) + R['pitchM'] * (k + 0.5 - Gp['halfWidthOfPitch']), R.get('fromM', 0.0) + R['pitchM'] * (k + 0.5 + Gp['halfWidthOfPitch']), Gp['segments'], 0.0, (-R['deepM'] + Gp['liftM']) if 'liftM' in Gp else -R['deepM'] * Gp['depth01'], PF.get('worn01', P['worn01']), Gp.get('flake01', 1.0), Gp.get('lanes', 1), Gp.get('dull', 1.0))   # the hall's take 63: the bands begin where the rings do (fromM) and may flake less than wholly (grooves.flake01); absent keys: as before
                facts['paint']['target'] = {'rings': R['rings'], 'fromM': R.get('fromM', 0.0), 'pitchM': R['pitchM'], 'cutM': R['deepM']}
            elif K['figure'] == 'disc over crescent':                   # the red disc and, under it, the white crescent, on the figure that is left standing
                F = FI; rd = F['discM'] - F['edgeM']; ro = F['moonM'] - F['edgeM']; ri = F['moonM'] * F['moonInner01'] + F['edgeM']
                if P.get('strips'):   # the hall's take 54: true round edges; where the figure is cut in (the full set), the paint lies just over the cut's flat floor
                    out_ = (-F['deepM'] + PF['liftM']) if (F.get('sunk') and 'liftM' in PF) else P['proudM']; hd = lambda x, r_: math.sqrt(max(0.0, r_ * r_ - x * x))
                    strips(lambda x: F['discUpM'] - hd(x, rd), lambda x: F['discUpM'] + hd(x, rd), -rd, rd, 0.0, out_, PF.get('discFlake01', 1.0))   # the hall's take 63: the red disc may flake less than wholly (paintOn.film.discFlake01); an absent key: 1, as before
                    strips(lambda x: F['moonUpM'] - hd(x, ro), lambda x: min(F['moonUpM'] + hd(x, ro), F['moonUpM'] + F['moonBiteUpM'] - hd(x, ri)), -ro, ro, 1.0, out_, PF.get('moonFlake01', 1.0))   # the hall's take 62: the crescent's white may flake less than the rest (paintOn.film.moonFlake01); an absent key: 1, as before
                else:
                    cells(lambda a, b: math.hypot(a, b - F['discUpM']) < rd, -rd, rd, F['discUpM'] - rd, F['discUpM'] + rd, 0.0, P['proudM'], P['worn01'])
                    cells(lambda a, b: math.hypot(a, b - F['moonUpM']) < ro and math.hypot(a, b - F['moonUpM'] - F['moonBiteUpM']) > ri, -ro, ro, F['moonUpM'] - ro, F['moonUpM'] + ro, 1.0, P['proudM'], P['worn01'])
            elif K['figure'] == 'patches':                              # the order of the rings, as the walk has it (ORDER: read by code from the walk, never written here)
                O = P['order']; G2 = SG or order_signs(); names, at, r0, r1, DOTS, room, bm, sb = (G2[k_] for k_ in ('names', 'at', 'r0', 'r1', 'DOTS', 'room', 'bm', 'sb'))
                for turn, (ca, cb) in enumerate(at, 1):                 # a red ring for each ring of the room, where one who faces the room's far end sees it; in it, white dots: its turn
                    annulus(ca, cb, r0, r1, PF.get('orderSegments', O['segments']) if SG else O['segments'], 0.0, -PF['sunk']['deepM'] * PF['sunk']['paintDepth01'] if SG else P['proudM'], (PF.get('worn01', P['worn01']) if SG else P['worn01']) * O['wornShare01'], PF.get('orderFlake01', 0.0) if SG else 0.0, PF.get('orderLanes', 1) if SG else 1, PF['sunk'].get('dull', 1.0) if SG else 1.0)   # the hall's take 54: where the sign is cut into the stone (the full set), its red lies in the cut, behind the face
                    for da, db in DOTS[turn]:
                        if SG and PF['sunk'].get('dots'): disc(ca + da, cb + db, O['dotM'], O['dotSides'], 1.0, -PF['sunk']['deepM'] + PF['liftM'], PF['sunk']['dots']['flake01'], PF['sunk']['dots'].get('dull', 1.0))   # the hall's take 57: the dot's white lies in its cup, just over the cup's floor
                        else: disc(ca + da, cb + db, O['dotM'], O['dotSides'], 1.0, P['proudM'])
                Wl = O['water']; wb = G2['wb']; half = O['fieldHalfM'][0] + r1; n = max(2, round(2 * half / (Wl['lengthM'] / 2)))
                if SG and PF['sunk'].get('water'):   # the hall's take 57: the water's line lies in its cut, just over the cut's floor, each stroke in `pieces` pieces that flake for themselves
                    WS = PF['sunk']['water']; dep = -PF['sunk']['deepM'] + PF['liftM']; hw_ = WS.get('widthM', Wl['widthM']) / 2; wd_ = WS.get('dull', 1.0)   # the hall's take 62: the water's paint may be narrower than its cut and duller (widthM, dull); absent keys: as before
                    for x0, y0, x1, y1 in water_line(SG):
                        for j in range(WS['pieces']):
                            xa, ya, xb, yb = lerp(x0, x1, j / WS['pieces']), lerp(y0, y1, j / WS['pieces']), lerp(x0, x1, (j + 1) / WS['pieces']), lerp(y0, y1, (j + 1) / WS['pieces'])
                            if gone((xa + xb) / 2, (ya + yb) / 2, WS['flake01']): continue
                            tri([(xa, ya - hw_), (xb, yb - hw_), (xb, yb + hw_)], 1.0, dep, wd_); tri([(xa, ya - hw_), (xb, yb + hw_), (xa, ya + hw_)], 1.0, dep, wd_)
                elif Wl.get('upsM'):   # the hall's take 63: the smaller set lays the same lines flat on the face
                    for x0, y0, x1, y1 in water_line(G2):
                        tri([(x0, y0 - Wl['widthM'] / 2), (x1, y1 - Wl['widthM'] / 2), (x1, y1 + Wl['widthM'] / 2)], 1.0, P['proudM']); tri([(x0, y0 - Wl['widthM'] / 2), (x1, y1 + Wl['widthM'] / 2), (x0, y0 + Wl['widthM'] / 2)], 1.0, P['proudM'])
                else:
                    for k in range(n):                                      # the water's surface as a white wavy line, broken where a ring's sign lies on it
                        x0, x1 = -half + 2 * half * k / n, -half + 2 * half * (k + 1) / n; y0, y1 = wb + Wl['waveM'] * (1 if k % 2 else -1) / 2, wb + Wl['waveM'] * (-1 if k % 2 else 1) / 2
                        if any(math.hypot((x0 + x1) / 2 - ca, wb - cb) < r1 + O['clearM'] for ca, cb in at): continue
                        tri([(x0, y0 - Wl['widthM'] / 2), (x1, y1 - Wl['widthM'] / 2), (x1, y1 + Wl['widthM'] / 2)], 1.0, P['proudM']); tri([(x0, y0 - Wl['widthM'] / 2), (x1, y1 + Wl['widthM'] / 2), (x0, y0 + Wl['widthM'] / 2)], 1.0, P['proudM'])
                if O.get('start'):   # the hall's take 63: the start sign's red, just over the floors of its cuts in the full set and flat on the face in the smaller one; the neck lies a hair under the rounds, so that no two pieces lie in one plane
                    Sx = O['start']; feet = G2.get('start') or start_feet(G2, (h2[run] - l2[run]) / 2, (h2[1] - l2[1]) / 2); dep = (-PF['sunk']['deepM'] + PF['liftM']) if SG else P['proudM']
                    for foot in feet:
                        for x, y, rr in foot['cups']: disc(x, y, rr - Sx['edgeM'], Sx['sides'], 0.0, dep, 0.0, Sx.get('dull', 1.0))
                        xa, ya, xb, yb, hw = foot['neck']; Ln = math.hypot(xb - xa, yb - ya); nx, ny = -(yb - ya) / Ln * (hw - Sx['edgeM']), (xb - xa) / Ln * (hw - Sx['edgeM'])
                        tri([(xa - nx, ya - ny), (xb - nx, yb - ny), (xb + nx, yb + ny)], 0.0, dep - 0.0005, Sx.get('dull', 1.0)); tri([(xa - nx, ya - ny), (xb + nx, yb + ny), (xa + nx, ya + ny)], 0.0, dep - 0.0005, Sx.get('dull', 1.0))
                    facts['paint']['start'] = {'atTurn': 1, 'feet': [{'heel': [round(v, 4) for v in foot['cups'][0]], 'ball': [round(v, 4) for v in foot['cups'][1]], 'toes': len(foot['cups']) - 2} for foot in feet]}
                if Wl.get('upsM'): facts['paint']['water'] = {'linesUpM': [round(wb + o, 4) for o in Wl['upsM']], 'acrossM': Wl.get('acrossM', 2 * half), 'waveM': Wl['waveM']}
                facts['paint']['order'] = names; facts['paint']['waterLineUpM'] = round(wb, 4)
                if G2.get('way'): facts['paint']['way'] = G2['way']
                facts['paint']['signs'] = [{'ring': names[k], 'turn': k + 1, 'dots': k + 1, 'rightM': round(at[k][0], 4), 'upM': round(at[k][1], 4)} for k in range(len(at))]
                rv = [0.0, 0.0, 0.0]; rv[run] = float(rs); mv = [0.0, 0.0, 0.0]; mv[run] = round(centre[run], 4); mv[1] = round(centre[1], 4); mv[thin] = round(face, 4)
                facts['paint']['stone'] = {'middle': mv, 'right': rv, 'acrossM': round(h2[run] - l2[run], 4), 'highM': round(h2[1] - l2[1], 4), 'signM': round(2 * r1, 4), 'cutM': round(PF['sunk']['deepM'], 4) if SG else 0.0}   # the hall's take 59: where the stone of the order stands (the middle of its carved face, the right hand of one who faces it), so that a reader of the table can find each sign in the made file: a sign's middle is `middle` + rightM * `right` + upM up
            facts['paint']['triangles'] += len(psh.f) - n0
            sv = [0.0, 0.0, 0.0]; sv[run] = round(centre[run], 4); sv[1] = round(centre[1], 4); sv[thin] = round(face, 4); sr = [0.0, 0.0, 0.0]; sr[run] = float(rs)
            facts['paint'].setdefault('stones', []).append({'figure': K['figure'], 'middle': sv, 'right': sr, 'acrossM': round(h2[run] - l2[run], 4), 'highM': round(h2[1] - l2[1], 4)})   # the hall's take 63: where each carved stone stands (the middle of its carved face, the right hand of one who faces it), so that a reader of the table can tell whether a view sees it whole
    return facts

def ring_order():
    """The names of the rings in the order the walk pulls them: the file `--order` names, which pipeline/blender/roots/ring-order.ts prints from the walk's own
    table (src/scenes/flooded/system.ts, ringsOf). The order is written nowhere in this folder."""
    if not flag('order'): raise SystemExit('the murals\' paint shows the order of the rings: give --order <the file ring-order.ts printed> (RECIPE.md)')
    names = json.load(open(flag('order'), encoding='utf8'))
    if not (isinstance(names, list) and names and all(isinstance(nm, str) for nm in names)): raise SystemExit('--order: a list of the rings\' names is expected')
    return names

def build_far_end():
    """Dressing at the hall's far end (the lead's note n2100, point 1 (ii): "an arched head and broken edges on the far wall and round the two roof holes, as dressing"):
    stones of an arch in the head of the opening that lies furthest from the path's first point, broken stones down its two jambs, and broken stones round every
    open place of the roof. No solid of the layout, no state, no stop of the body: the walk's solids stay as the layout has them."""
    W = SH['farEnd']; mat = slug(W['material']); facts = {'archStones': 0, 'jambStones': 0, 'rimStones': 0}; ALL = tuple((a, s) for a in range(3) for s in (-1, 1)); half_j = ST['jointM'][0] / 2
    walls = [s for s in AREA['solids'] if s['kind'] == 'wall']
    # the arch and the jambs
    A = W['arch']; J = A['jamb']; start = AREA['path'][0]['p']; op = max(AREA['openings'], key=lambda o: sum((o['centre'][i] - start[i]) ** 2 for i in range(3)))
    half = op['width'] / 2; y0 = op['centre'][1] - op['height'] / 2; top = y0 + op['height']; mid = op['centre'][0]
    over = min([s for s in walls if abs(box_of(s)[0][1] - top) < 1e-6 and box_of(s)[0][0] <= mid <= box_of(s)[1][0]], key=lambda s: abs(s['centre'][2] - op['centre'][2]))
    if over['size'][2] > over['size'][0]: raise SystemExit('the arch is written for an opening that lies across x; this one does not')
    w_lo, w_hi = box_of(over)[0][2], box_of(over)[1][2]; rise = half * A['rise01']; ys = top - rise; squash = rise / half
    ring = max(A['ringM'], math.hypot(half, half) - half + A['coverM']); n = A['stones']; rng = rng_for('farEnd:arch')
    part = f'{UNIT}.{slug(A["name"] + ": " + op["name"])}'; sh = shape(part, mat); DRESSING.append({'part': part, 'name': A['name'] + ': ' + op['name'], 'at': over['name']})
    for i in range(n):
        t0, t1 = math.pi * i / n, math.pi * (i + 1) / n; tm = (t0 + t1) / 2
        d_in = rng.uniform(*A['brokenInM']) if rng.random() < A['brokenShare01'] else rng.uniform(*A['inM']); d_out = ring + rng.uniform(*A['outM'])
        Rm = half + (d_in + d_out) / 2; w = Rm * (t1 - t0) - 2 * half_j; d = d_out - d_in; ca = mid + Rm * math.cos(tm); yc = ys + squash * Rm * math.sin(tm)
        tmp = Shape(); block(tmp, [ca - w / 2, yc - d / 2, w_lo - rng.uniform(*A['proudM'])], [ca + w / 2, yc + d / 2, w_hi + rng.uniform(*A['proudM'])], rng, of=ST['wall'], seen=ALL)
        V = []
        for v in tmp.v:   # the stone, laid as a box, is bent onto the arch: along the box is along the arc, up the box is away from the arch's middle
            th = tm - (v[0] - ca) / Rm; R = Rm + (v[1] - yc); V.append((mid + R * math.cos(th), ys + squash * R * math.sin(th), v[2]))
        sh.add(V, tmp.f, tmp.uv, tmp.col); facts['archStones'] += 1
    body = CFG['walk']['bodyWidthM'] / 2; facts['archClearM'] = round(ys + squash * math.sqrt((half + A['inM'][0]) ** 2 - body ** 2) - y0, 3)   # the arch's least height over the edge of a body on the opening's middle line
    for side, name in zip((-1, 1), J['names']):
        beside = min([s for s in walls if box_of(s)[0][1] <= y0 + 1e-6 and abs((box_of(s)[1][0] if side < 0 else box_of(s)[0][0]) - (mid + side * half)) < 1e-6], key=lambda s: abs(s['centre'][2] - op['centre'][2]))
        part = f'{UNIT}.{slug(name + ": " + op["name"])}'; sh = shape(part, mat); rng = rng_for('farEnd:jamb:' + name); rows = cuts(y0, ys, J['courseM'], rng); made = 0
        for k in range(len(rows) - 1):
            if rng.random() >= J['share01']: continue
            reach = rng.uniform(*J['reachM']); edge = mid + side * half
            block(sh, [min(edge, edge - side * reach), rows[k] + half_j, w_lo - rng.uniform(*A['proudM'])], [max(edge, edge - side * reach), rows[k + 1] - half_j, w_hi + rng.uniform(*A['proudM'])], rng, of=ST['wall'], seen=ALL)
            made += 1
        if made: DRESSING.append({'part': part, 'name': name + ': ' + op['name'], 'at': beside['name']}); facts['jambStones'] += made
    # the rims of the roof's open places: where no stone of the roof lies over the hall
    R = W['rims']; cell = R['cellM']; roofed = [s for s in AREA['solids'] if s['kind'] in ('wall', 'ceiling')]; boxes = [box_of(s) for s in roofed]
    x0, x1 = min(b[0][0] for b in boxes), max(b[1][0] for b in boxes); z0, z1 = min(b[0][2] for b in boxes), max(b[1][2] for b in boxes)
    roof_from = min(box_of(s)[0][1] for s in AREA['solids'] if s['kind'] == 'ceiling'); wall_top = max(box_of(s)[1][1] for s in walls)
    holes = [s for s in AREA['solids'] if s['kind'] == 'void' and box_of(s)[0][1] >= wall_top - 1e-6]
    nx, nz = round((x1 - x0) / cell), round((z1 - z0) / cell); B = AREA['bounds']
    def column(i, k):
        """The topmost run of stone over one place of the plan, as (underside, top), or None where the roof is open there."""
        x, z = x0 + (i + 0.5) * cell, z0 + (k + 0.5) * cell; runs = [(b[0][1], b[1][1]) for b in boxes if b[0][0] <= x <= b[1][0] and b[0][2] <= z <= b[1][2]]
        for v in VOIDS:
            if v[0][0] <= x <= v[1][0] and v[0][2] <= z <= v[1][2]: runs = [p for a, b in runs for p in ((a, min(b, v[0][1])), (max(a, v[1][1]), b)) if p[1] - p[0] > 1e-6]
        runs.sort(); merged = []
        for a, b in runs:
            if merged and a - merged[-1][1] < R['sameM']: merged[-1] = (merged[-1][0], max(merged[-1][1], b))
            else: merged.append((a, b))
        merged = [m for m in merged if m[1] > roof_from + 1e-6]
        return merged[-1] if merged else None
    col = {(i, k): column(i, k) for i in range(nx) for k in range(nz)}
    is_open = lambda i, k: col.get((i, k), 0) is None and B['min'][0] <= x0 + (i + 0.5) * cell <= B['max'][0] and B['min'][2] <= z0 + (k + 0.5) * cell <= B['max'][2]
    edges = {}   # (the way to the stone beside, the line's index) -> the places along the line where an open place meets stone
    for i in range(nx):
        for k in range(nz):
            if not is_open(i, k): continue
            for di, dk in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if col.get((i + di, k + dk)) is not None: edges.setdefault((di, dk, i if di else k), []).append(k if di else i)
    cells = [(i, k) for i in range(nx) for k in range(nz) if is_open(i, k)]
    facts['openM2'] = round(len(cells) * cell * cell, 3); facts['openX'] = [round(x0 + min(i for i, _ in cells) * cell, 3), round(x0 + (max(i for i, _ in cells) + 1) * cell, 3)]; facts['openZ'] = [round(z0 + min(k for _, k in cells) * cell, 3), round(z0 + (max(k for _, k in cells) + 1) * cell, 3)]
    rng = rng_for('farEnd:rims'); by_hole = {}; Q = R.get('round'); facts['roundStones'] = 0; facts['roundY'] = [1e9, -1e9]
    nearest = lambda c: min(holes, key=lambda h: math.hypot(max(box_of(h)[0][0] - c[0], 0, c[0] - box_of(h)[1][0]), max(box_of(h)[0][2] - c[1], 0, c[1] - box_of(h)[1][2])))
    for (di, dk, line), along in sorted(edges.items()):
        along.sort(); runs = [[along[0], along[0]]]
        for a in along[1:]:
            if a == runs[-1][1] + 1: runs[-1][1] = a
            else: runs.append([a, a])
        t_from = z0 if di else x0; n_from = x0 if di else z0; way = di or dk; at_line = n_from + (line + (1 if way > 0 else 0)) * cell
        for a0, a1 in runs:
            pieces = cuts(t_from + a0 * cell, t_from + (a1 + 1) * cell, R['alongM'], rng)
            for p in range(len(pieces) - 1):
                if rng.random() >= R['share01']: continue
                tm = (pieces[p] + pieces[p + 1]) / 2; it = int((tm - t_from) / cell); under, up_to = col[(line + di, it)] if di else col[(it, line + dk)]
                reach = rng.uniform(*R['brokenReachM']) if rng.random() < R['brokenShare01'] else rng.uniform(*R['reachM'])
                y_lo = max(under, up_to - rng.uniform(*R['deepM'])) - rng.uniform(*R['hangM']); y_hi = up_to + rng.uniform(*R['upM'])
                n_lo, n_hi = sorted((at_line, at_line - way * reach)); t_lo, t_hi = pieces[p] + half_j, pieces[p + 1] - half_j
                if t_hi - t_lo < ST['sliverM']: continue
                lo = [n_lo, y_lo, t_lo] if di else [t_lo, y_lo, n_lo]; hi = [n_hi, y_hi, t_hi] if di else [t_hi, y_hi, n_hi]; c = [(lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2]
                hole = nearest(c)
                if Q and hole['name'] == Q['of']: block(Shape(), lo, hi, rng, of=ST['capstone'], seen=ALL); continue   # this hole's rim is laid round, below: the straight stone is drawn from the seed as before and not kept, so that the other holes' stones stay the stones they were
                part = f'{UNIT}.{slug(R["name"] + ": " + hole["name"])}'; block(shape(part, mat), lo, hi, rng, of=ST['capstone'], seen=ALL); by_hole[hole['name']] = part; facts['rimStones'] += 1
    # the hole whose outline is to read round from below (the lead's note n2290 of Dec 4, 2026, 2:31 AM MT, point 1 (ii)): stones to an oval's line, inside the void's own box only
    rng = rng_for('farEnd:rims:round')
    for (di, dk, line), along in sorted(edges.items()) if Q else ():
        along.sort(); runs = [[along[0], along[0]]]
        for a in along[1:]:
            if a == runs[-1][1] + 1: runs[-1][1] = a
            else: runs.append([a, a])
        t_from = z0 if di else x0; n_from = x0 if di else z0; way = di or dk; at_line = n_from + (line + (1 if way > 0 else 0)) * cell
        for a0, a1 in runs:
            tr = t_from + (a0 + a1 + 1) / 2 * cell; near = nearest((at_line, tr) if di else (tr, at_line))
            if near['name'] != Q['of']: continue
            h_lo, h_hi = box_of(near); na, ta = (0, 2) if di else (2, 0); ra, rb = (h_hi[na] - h_lo[na]) / 2, (h_hi[ta] - h_lo[ta]) / 2; tc = (h_lo[ta] + h_hi[ta]) / 2; ins = Q['insideM']
            gap = lambda t: ra * (1 - math.sqrt(max(0.0, 1 - ((t - tc) / rb) ** 2)))   # from the hole's straight edge in to the oval that touches its four sides
            pieces = cuts(max(t_from + a0 * cell, h_lo[ta] + ins), min(t_from + (a1 + 1) * cell, h_hi[ta] - ins), Q['alongM'], rng)
            for p in range(len(pieces) - 1):
                t_lo, t_hi = pieces[p] + half_j, pieces[p + 1] - half_j
                if t_hi - t_lo < ST['sliverM']: continue
                reach = min(ra, (gap(pieces[p]) + gap(pieces[p + 1])) / 2 + rng.uniform(*Q['offM']))   # the stone ends on the oval's line, a little before it or past it
                if reach < Q['leastM']: continue
                n_lo, n_hi = sorted((at_line - way * ins, at_line - way * reach)); y_lo = h_lo[1] + ins + rng.uniform(*Q['thinM']); y_hi = h_hi[1] - ins - rng.uniform(*Q['thinM'])
                lo = [n_lo, y_lo, t_lo] if di else [t_lo, y_lo, n_lo]; hi = [n_hi, y_hi, t_hi] if di else [t_hi, y_hi, n_hi]
                part = f'{UNIT}.{slug(R["name"] + ": " + near["name"])}'; sh = shape(part, mat); n0 = len(sh.v); block(sh, lo, hi, rng, of=ST['capstone'], seen=ALL); by_hole[near['name']] = part; facts['rimStones'] += 1; facts['roundStones'] += 1; RIM_STONES.append((lo, hi))
                if any(v[i] < h_lo[i] - 1e-6 or v[i] > h_hi[i] + 1e-6 for v in sh.v[n0:] for i in range(3)): raise SystemExit(f'a stone of the round rim leaves the box of "{near["name"]}"')
                facts['roundY'] = [round(min(facts['roundY'][0], y_lo), 3), round(max(facts['roundY'][1], y_hi), 3)]
    for name, part in by_hole.items(): DRESSING.append({'part': part, 'name': R['name'] + ': ' + name, 'at': name})
    return facts

def build_hole_roots():
    """Roots hanging down through the roof's holes, as dressing (the lead's note n2100, point 1 (iii)): they start in the daylight over a hole, most of them along its
    edges, and hang free into the hall. No solid of the layout, no state, no cut, no stop of the body. None ends lower than a clear height over the floor; over a
    thing of the area that hangs or stands under a hole a root ends above it; where a moving solid of another area stands inside this one, none hangs in its way."""
    H = SH['holeRoots']; mat = slug(SH['roots']['material']); floor = AREA['floor_y']; B = AREA['bounds']; grow = H['keepClearM']
    wall_top = max(box_of(s)[1][1] for s in AREA['solids'] if s['kind'] == 'wall')
    holes = [s for s in AREA['solids'] if s['kind'] == 'void' and box_of(s)[0][1] >= wall_top - 1e-6]
    things = [box_of(s) for s in AREA['solids'] if s['kind'] not in ('wall', 'ceiling', 'floor', 'void')]
    movers = [box_of(s) for a in LAY['areas'] if a is not AREA for s in a.get('solids', []) if s.get('moves') and all(B['min'][i] <= s['centre'][i] <= B['max'][i] for i in range(3))]
    inside = lambda b, x, z: b[0][0] - grow < x < b[1][0] + grow and b[0][2] - grow < z < b[1][2] + grow
    facts = {'holes': 0, 'roots': 0, 'notMade': 0, 'leastOverFloorM': None, 'longestM': 0.0}
    for s in holes:
        lo, hi = box_of(s); rng = rng_for('holeRoots:' + s['name']); rng_k = rng_for('holeRoots:' + s['name'] + ':knots'); name = H['name'] + ': ' + s['name']; part = f'{UNIT}.{slug(name)}'; sh = shape(part, mat); made = 0
        for thick in (True, False):
            for _ in range(rng.randint(*H['thick' if thick else 'thin'])):
                r0 = rng.uniform(*H['thickRadiusM' if thick else 'thinRadiusM']); length = rng.uniform(*H['thickLengthM' if thick else 'thinLengthM']); seedv = rng.uniform(0, 1000); up = rng.uniform(*H['aboveM'])
                x, z = rng.uniform(lo[0] + r0, hi[0] - r0), rng.uniform(lo[2] + r0, hi[2] - r0)
                if rng.random() < H['rimShare01']:                                                                  # down along one of the hole's four edges
                    d = rng.uniform(*H['rimInM']); e = rng.randrange(4)
                    if e < 2: x = lo[0] + d if e == 0 else hi[0] - d
                    else: z = lo[2] + d if e == 2 else hi[2] - d
                Q = SH['farEnd']['rims'].get('round')
                if Q and s['name'] == Q['of']:   # this hole's rim is laid round (build_far_end): a root that would pass through its stones hangs inside the oval, by its own thickness and the clear distance
                    cx, cz = (lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2; back = H['roundClearM'] + r0 * (1 + H['gnarl01'])
                    k = math.hypot((x - cx) / max((hi[0] - lo[0]) / 2 - Q['offM'][1] - back, 1e-6), (z - cz) / max((hi[2] - lo[2]) / 2 - Q['offM'][1] - back, 1e-6))
                    moved = k > 1
                    if moved: x, z = cx + (x - cx) / k, cz + (z - cz) / k
                    near = lambda: any(a[0] - back < x < b[0] + back and a[2] - back < z < b[2] + back for a, b in RIM_STONES)   # a stone's straight end stands inside the oval at one of its corners
                    while near() and math.hypot(x - cx, z - cz) > H['roundStepM']:
                        d = math.hypot(x - cx, z - cz); x, z = cx + (x - cx) * (d - H['roundStepM']) / d, cz + (z - cz) * (d - H['roundStepM']) / d; moved = True
                    if near(): raise SystemExit(f'a root through "{s["name"]}" finds no place clear of the rim\'s stones')
                    if moved: facts['broughtIn'] = facts.get('broughtIn', 0) + 1
                if any(inside(b, x, z) for b in movers): facts['notMade'] += 1; continue
                foot = max([hi[1] - length, floor + H['clearOverFloorM']] + [b[1][1] + H['overM'] for b in things if inside(b, x, z)])
                if hi[1] - foot < H['leastLengthM']: facts['notMade'] += 1; continue
                top = hi[1] + up; m = max(3, round((top - foot) / H['stepM'])); pts, radii = [], []
                for i in range(m + 1):
                    t = i / m; y = top - (top - foot) * t; free = min(1.0, max(0.0, (hi[1] - y) / H['swayAfterM']))   # it hangs free below the hole: the further down, the more it sways
                    n = lambda a, scale: max(-1.0, min(1.0, noise.noise(Vector((seedv, y / scale, a)))))
                    r = r0 * lerp(1.0, H['tip01'], t) * (1 + H['gnarl01'] * n(4.4, H['gnarlScaleM']))
                    pts.append([x + free * (n(1.3, H['swayScaleM']) * H['swayM'] + n(8.8, H['kinkScaleM']) * H['kinkM']), y, z + free * (n(6.1, H['swayScaleM']) * H['swayM'] + n(2.7, H['kinkScaleM']) * H['kinkM'])]); radii.append(r)
                tube(sh, pts, radii, sides_for(max(radii)) if thick else H['thinSides'], SH['roots']['tileM'], knot=knot_for(rng_k) if thick else None); made += 1
                over = round(foot - floor, 3); facts['leastOverFloorM'] = over if facts['leastOverFloorM'] is None else min(facts['leastOverFloorM'], over); facts['longestM'] = max(facts['longestM'], round(top - foot, 3))
        if made: DRESSING.append({'part': part, 'name': name, 'at': s['name']}); facts['holes'] += 1; facts['roots'] += made
    return facts

def build_tree(T, seed_of='tree'):
    """A standing tree of the layout as one skin up its two round solids, the root flare and the trunk (a unit's shapes name them: `tree`): rings laid round the
    solids' own middle from the flare's foot to the trunk's top, as wide as each solid is at its foot, with ribs that stand out and furrows cut in between them,
    deepest in the flare (its roots) and shallow up the trunk. Each solid is a part of its own, cut at the ring both share. No point leaves a solid's box by more
    than the skin's own bumps. The same rings in every set; a smaller set has fewer sides and takes every second ring."""
    solids = {s['name']: s for s in AREA['solids']}; mat = slug(T['material']); tr = solids[T['trunk']]; t_lo, t_hi = box_of(tr)
    if 'flare' in T: fl = solids[T['flare']]; f_lo, f_hi = box_of(fl); Rf, Rt = fl['size'][0] / 2, tr['size'][0] / 2
    else: fl = None; f_lo = list(t_lo); f_hi = [t_hi[0], t_lo[1] + T['buttressM'], t_hi[2]]; Rf = tr['size'][0] / 2; Rt = Rf * T['buttressTop01']   # a trunk with no flare of its own in the layout: its own lowest part is its buttress, as wide as the solid at its foot
    cx, cz = tr['centre'][0], tr['centre'][2]; rng = rng_for(seed_of); seed = rng.uniform(0, 1000); turn0 = rng.uniform(0, 2 * math.pi); t_foot = f_hi[1]
    FB = None if TIER.get('treeNoBark') else T.get('fine')   # the heart's take 35 (the lead's note n3047 of Dec 6, 2026, line 5: the trunk is smooth; S12's is furrowed): a second, fine bark in the skin's own shape, see ring(); a set without bark, and a tree that names none, is made as before
    sides = max(8, round((FB['sides'] if FB else T['sides']) * TIER.get('treeSides01', 1))); every = TIER.get('treeEveryRing', 1); H = t_hi[1] - t_foot; smooth = lambda v: v * v * (3 - 2 * v)
    HO = None if TIER.get('treeNoBark') else T.get('hollow')   # the heart's take 72, second form (the deputy's notes n4289, point 3, and n4423, point 2: 'a dark hollow behind the figure so it reads by value', the hollow with the trunk): where the skin faces `atRad` about the middle line, round the height `midYM`, it stands back by `deepM` at the most, in an egg `halfWideM` to either side (narrower upward by `point01`), `upM` up and `downM` down, falling off over `edge01` of that egg from its rim; there the skin is shut (`shut01`, the look's third mask) and its moss thinned (`noMoss01`). No number is drawn for it. A tree that names none, and a set without bark, is made as before
    TN = T.get('tone')   # the heart's take 49 (the deputy's note n3087: the bark behind the idol read as 'big pale green-tan lobes like melted wax'; 12b's is dark furrowed bark): the skin carries the maker's tone (`_TONE`, one number a point, which the look lays onto the surface's own colour): a plate of bark a number by the patch it lies in (plate01), less in a furrow of the bark (furrow01) and between two ribs (rib01). No number is drawn for it. A tree that names none is made as before
    def ring(y):
        if y < f_hi[1] - 1e-9:
            s = (y - f_lo[1]) / (f_hi[1] - f_lo[1]); R = lerp(Rf, Rt, 1 - (1 - s) ** T['flarePower']); A = lerp(T['skirtCut01'], T['flareCut01'], s / T['deepestAt01']) if s < T['deepestAt01'] else lerp(T['flareCut01'], T['trunkCut01'], (s - T['deepestAt01']) / (1 - T['deepestAt01']))
        else:
            h = y - t_foot; R = Rt * lerp(1.0, T['above01'], smooth(min(1.0, h / T['thinsOverM']))) * lerp(1.0, T['top01'], h / H); A = lerp(T['trunkCut01'], T['highCut01'], min(1.0, h / T['ribsFadeOverM']))
        V, UV, C, TNl = [], [], [], []
        for k in range(sides + 1):
            a = 2 * math.pi * (k % sides) / sides; w = T['ribs'] * a + turn0 + T['twistPerM'] * y + T['wander'] * noise.noise(Vector((seed, y / T['wanderScaleM'], math.cos(a) * 2)))
            cut = (0.5 + 0.5 * math.cos(w)) ** T['furrowPower']                                                      # 1 in a furrow, 0 on a rib
            q = Vector((math.cos(a) * R / T['bumpScaleM'], y / T['bumpScaleM'], math.sin(a) * R / T['bumpScaleM'] + seed)); r = R * (1 - A * cut) * (1 + T['bump01'] * noise.noise(q))
            ph = T['barkRibs'] * a + T['barkWander'] * noise.noise(Vector((seed + 7.7, y / T['barkScaleM'], math.sin(a) * 3))) if T.get('barkRibs') else 0.0
            bark = (0.5 + 0.5 * math.cos(ph)) ** T.get('barkPower', 1.0) if T.get('barkRibs') else 0.0   # 1 in a furrow of the bark, 0 on a plate
            if T.get('barkRibs') and T.get('barkFade'): bark *= max(0.0, min(1.0, 0.5 + T['barkFade'] * noise.noise(Vector((round(ph / (2 * math.pi)) % T['barkRibs'] * 1.93 + seed, y / T['barkFadeScaleM'], 6.2)))))   # the heart's take 72 (the trunk's one fault: its ridges run unbroken down it): each furrow of the bark is deep in places and closes in others along itself, at its own heights, as the fine furrows do (barkFade, over barkFadeScaleM; an absent key: as before)
            if T.get('barkRibs') and T.get('barkBreakM'):                                                    # a plate of bark does not run whole up the trunk: a crack lies across it every so often, at its own heights
                idx = math.floor(ph / (2 * math.pi)) % T['barkRibs']; ln = T['barkBreakM'] * (1 + 0.5 * noise.noise(Vector((idx * 2.11 + 0.25, 4.4, seed * 0.01))))
                v = (y / ln + 7.0 * noise.noise(Vector((idx * 1.37 + 0.5, seed * 0.01 + 3.3, 9.1)))) % 1.0; bark = max(bark, T['barkBreak01'] * max(0.0, 1 - min(v, 1 - v) * ln / (T['barkBreakWideM'] / 2)))
            if T.get('barkRibs') and not TIER.get('treeNoBark'): r *= 1 - T['barkCut01'] * bark   # the bark's own furrows, finer, between the ribs
            fine = 0.0
            if FB:   # take 35: fine.ribs narrow furrows round the trunk between plates of bark; each furrow wanders by a noise of its place (two furrows run into one and part again), a crack lies across each plate every fine.breakM or so, at its own heights, and each plate stands in or out in steps along its length (it flakes). No number is drawn for it
                ph2 = FB['ribs'] * a + FB['wander'] * noise.noise(Vector((seed + 3.1 + math.cos(a) * FB['around'], y / FB['scaleM'], math.sin(a) * FB['around'])))
                i2 = math.floor(ph2 / (2 * math.pi)) % FB['ribs']; fine = (0.5 + 0.5 * math.cos(ph2)) ** FB['power']   # 1 in a furrow, 0 on a plate
                fine *= max(0.0, min(1.0, 0.5 + FB['fade'] * noise.noise(Vector((math.cos(a) * 2.3 + seed, y / FB['fadeScaleM'], math.sin(a) * 2.3 + 4.1)))))   # a furrow is deep in places and closes in others
                ln2 = FB['breakM'] * (1 + 0.5 * noise.noise(Vector((i2 * 2.11 + 0.25, 8.8, seed * 0.01)))); v2 = (y / ln2 + 7.0 * noise.noise(Vector((i2 * 1.37 + 0.5, seed * 0.01 + 6.6, 2.3)))) % 1.0
                fine = max(fine, FB['break01'] * max(0.0, 1 - min(v2, 1 - v2) * ln2 / (FB['breakWideM'] / 2)))
                st = min(FB['plateSteps'] - 1, math.floor(max(0.0, min(0.999, noise.noise(Vector((i2 * 5.71 + seed, y / FB['plateM'], 9.9))) * FB['plateGain'] * 0.5 + 0.5)) * FB['plateSteps'])) / max(1, FB['plateSteps'] - 1) - 0.5
                r *= 1 - FB['cut01'] * fine + FB['plate01'] * st * (1 - fine)
            hol = 0.0
            if HO:   # take 72, second form: the hollow behind the figure, see HO above
                da = (a - HO['atRad'] + math.pi) % (2 * math.pi) - math.pi; dy = y - HO['midYM']; tall = HO['upM'] if dy > 0 else HO['downM']
                d = math.hypot(da * R / (HO['halfWideM'] * (1 - HO.get('point01', 0.0) * max(0.0, min(1.0, dy / HO['upM'])))), dy / tall) if abs(dy) < tall else 2.0
                hol = smooth(max(0.0, min(1.0, (1 - d) / HO['edge01']))); r -= HO['deepM'] * hol
            p = (cx + math.cos(a) * r, y, cz + math.sin(a) * r); up = y - f_lo[1]
            if 'mossFullToM' in T:                                                                             # the moss as a cover that is whole low on the tree, broken into patches up the trunk and gone higher up
                env = 1.0 if up <= T['mossFullToM'] else max(0.0, 1 - (up - T['mossFullToM']) / (T['mossGoneByM'] - T['mossFullToM']))
                patch = 0.5 + 0.5 * (0.6 * noise.noise(Vector((p[0] / T['mossScaleM'], y / T['mossScaleM'] + 27.4, p[2] / T['mossScaleM']))) + 0.4 * noise.noise(Vector((p[0] / T['mossFineScaleM'] + 11.3, y / T['mossFineScaleM'], p[2] / T['mossFineScaleM']))))
                patch = smooth(max(0.0, min(1.0, (patch - T['mossPatchFrom01']) / (T['mossPatchTo01'] - T['mossPatchFrom01']))))   # 1 in a patch, 0 between two
                holes = T['mossHoles01'] * max(0.0, min(1.0, (up - (f_hi[1] - f_lo[1])) / T['mossHolesOverM']))   # no bare place on the flare; from its top on the cover breaks
                moss = max(0.0, min(1.0, env * (1 - holes * (1 - patch)) + T['mossHigh01'] * max(0.0, 1 - up / T['mossOverM']) * patch * (1 - env) + T.get('mossInFurrow01', 0.0) * cut * env))
            else:
                moss = max(0.0, min(1.0, T['mossLow01'] * max(0.0, 1 - up / T['mossOverM']) + T['moss01'] * (0.5 + 0.5 * noise.noise(Vector((p[0] / T['mossScaleM'], y / T['mossScaleM'] + 27.4, p[2] / T['mossScaleM'])))) + T.get('mossInFurrow01', 0.0) * cut))   # green low on the trunk, in patches, and in the furrows between the ribs
            shut = max(0.0, min(1.0, T.get('shutInFurrow01', 0.0) * cut + T.get('shutInBark01', 0.0) * (0.0 if TIER.get('treeNoBark') else bark) + (FB['shut01'] * fine if FB else 0.0)))                               # the look's third mask: the skin lies less open in a furrow
            if hol: moss *= 1 - HO.get('noMoss01', 0.0) * hol; shut = max(shut, HO['shut01'] * hol)   # take 72, second form: in the hollow the skin is shut and its moss thinned
            V.append(p); UV.append((T['tilesRound'] * k / sides, up / T['tileM'])); C.append((moss, max(0.0, min(1.0, T['wetLow01'] * (1 - up / T['wetOverM']))), OPEN[2] * (1 - shut)))
            if TN: TNl.append(lerp(TN['plate01'][0], TN['plate01'][1], max(0.0, min(1.0, 0.5 + TN['patchGain'] * noise.noise(Vector((p[0] / TN['patchScaleM'] + 5.3, y / TN['patchScaleM'], p[2] / TN['patchScaleM'] + seed)))))) * (1 - TN['furrow01'] * max(bark, fine)) * (1 - TN['rib01'] * cut) * (lerp(1.0, TN['up']['to'], smooth(max(0.0, min(1.0, (y - TN['up']['fromYM']) / (TN['up']['toYM'] - TN['up']['fromYM']))))) if TN.get('up') else 1.0))   # take 66: `tone.up`: the skin's tone falls with the height, from 1 at fromYM to `to` at toYM and above (the trunk's upper part stands in the sun); without the key as before
            elif HO and 'tone01' in HO: TNl.append(lerp(lerp(1.0, HO['skinAbove']['to'], smooth(max(0.0, min(1.0, (y - HO['skinAbove']['fromYM']) / (HO['skinAbove']['toYM'] - HO['skinAbove']['fromYM']))))) if HO.get('skinAbove') else 1.0, HO['tone01'], hol))   # (take 72, the pass on tone alone, the lead's word in the deputy's note n4508, point 3: `hollow.skinAbove`: the skin's tone falls with the height, from 1 at fromYM to `to` at toYM and above; the form untouched; without the key as before) take 72, second form: the hollow is dark by the maker's tone (`_TONE`): 1 on the skin, `tone01` at the hollow's deepest; the look lays it onto the surface's own colour
        return V, UV, C, TNl
    def loft(part, ys, cap):
        sh = shape(part, mat); V, UV, C, F, TNs = [], [], [], [], []; n = sides + 1
        for y in ys: v, uv, c, tn = ring(y); V += v; UV += uv; C += c; TNs += tn
        for i in range(len(ys) - 1):
            for k in range(sides): a = i * n + k; F.append([a, a + n, a + n + 1, a + 1])
        if cap: V.append((cx, ys[-1], cz)); UV.append((0.5, 0.5)); C.append(OPEN); last = (len(ys) - 1) * n; F += [[last + k, len(V) - 1, last + k + 1] for k in range(sides)]
        if TN: sh.tone = (getattr(sh, 'tone', None) or [1.0] * len(sh.v)) + TNs + [sum(TN['plate01']) / 2] * (len(V) - len(TNs))   # take 49: the skin's tone after what the shape held before it; the cap's middle point: a plate's mean
        elif HO and 'tone01' in HO: sh.tone = (getattr(sh, 'tone', None) or [1.0] * len(sh.v)) + TNs + [(TNs[-1] if TNs else 1.0) if HO.get('skinAbove') else 1.0] * (len(V) - len(TNs))   # take 72, second form: the skin's tone with the hollow's; the cap's middle point: 1 (with `skinAbove`: as the ring under it)
        sh.add(V, F, UV, C); return len(ys)
    def heights(lo, hi, step):
        m = max(2, round((hi - lo) / step)); ys = [lerp(lo, hi, i / m) for i in range(m + 1)]; keep = sorted(set(range(0, m + 1, every)) | {m}); return [ys[i] for i in keep]
    def trunk_heights():   # the heart's take 72 (the deputy's note n4397, point 4: the trunk's one fault, its ridges run unbroken down it): where the eye is the rings may lie closer still, so that a crack across a plate of bark has a ring of its own: `trunkFinestStepM` up to `trunkFinestToM` over the trunk's foot, then as before. A tree that names neither, and a set without bark, is made as before
        if 'trunkFineToM' not in T: return heights(t_lo[1], t_hi[1], T['trunkStepM'])
        if 'trunkFinestToM' in T and not TIER.get('treeNoBark'): low = heights(t_lo[1], t_lo[1] + T['trunkFinestToM'], T['trunkFinestStepM']) + heights(t_lo[1] + T['trunkFinestToM'], t_lo[1] + T['trunkFineToM'], T['trunkFineStepM'])[1:]
        else: low = heights(t_lo[1], t_lo[1] + T['trunkFineToM'], T['trunkFineStepM'])
        return low + heights(t_lo[1] + T['trunkFineToM'], t_hi[1], T['trunkStepM'])[1:]
    if fl: facts = {'sides': sides, 'flareRings': loft(f'{UNIT}.{slug(fl["name"])}', heights(f_lo[1], f_hi[1], T['flareStepM']), False), 'trunkRings': loft(f'{UNIT}.{slug(tr["name"])}', trunk_heights(), True)}
    else: facts = {'sides': sides, 'rings': loft(f'{UNIT}.{slug(tr["name"])}', heights(f_lo[1], f_hi[1], T['flareStepM']) + heights(f_hi[1], t_hi[1], T['trunkStepM'])[1:], True)}
    for name, K in T.get('lying', {}).items():                                                                  # a root of the tree that lies along its own box of the layout: strands side by side, humped where the shapes say
        s = solids[name]; lo, hi = box_of(s); sh = shape(f'{UNIT}.{slug(name)}', mat); rl = rng_for('tree:' + name); zc = s['centre'][2]; half = (hi[2] - lo[2]) / 2; L = hi[0] - lo[0]
        for n, (share, lift) in enumerate(K['strands']):
            r0 = half * share; m = max(4, round(L / K['stepM'])); off = rl.uniform(0, 1000); ph = rl.uniform(0, 2 * math.pi); pts, radii = [], []
            for i in range(m + 1):
                u = i / m; r = r0 * (1 + K['gnarl01'] * noise.noise(Vector((off, u * L / K['gnarlScaleM'], 1.1)))) * lerp(K['end01'], 1.0, math.sin(math.pi * u) ** 0.5)
                hump = 0.5 - 0.5 * math.cos(2 * math.pi * min(1.0, max(0.0, (u - K['humpFrom01']) / (K['humpTo01'] - K['humpFrom01']))))
                if 'courses' in K:   # the heart's take 45, second form: a strand may take another course than a hump (`valley`: up at both ends and low between them; `fall`: from up at the box's low end down to its foot at the high end), and is thinner where it lies low (lowRadius01)
                    way = K['courses'][n]; hump = (1 - hump) ** K['valleyPower'] if way == 'valley' else (0.5 + 0.5 * math.cos(math.pi * u)) if way == 'fall' else hump; r = r * lerp(K['lowRadius01'], 1.0, hump)
                pts.append([lerp(lo[0] + r, hi[0] - r, u), lo[1] + r + (hi[1] - lo[1] - 2 * r) * lift * hump, zc + (half - r0) * math.sin(ph + 2 * math.pi * K['weaves'] * u) * (1 if n else 0)]); radii.append(min(r, half))
            tube(sh, pts, radii, max(6, round(K['sides'] * TIER.get('treeSides01', 1))), T['tileM'], both=True, tone=False, bark=None if TIER.get('treeNoBark') else K.get('bark'))   # take 35: a root of the tree in its own box may carry bark in its shape (cuts only, where its shapes say so); none in a set without bark
        facts['lying'] = facts.get('lying', 0) + len(K['strands'])
    for name, K in T.get('clasp', {}).items():                                                                  # roots that hold a thing before the trunk, inside their own box of the layout: a few that grip across it, and hair roots that hang from its top
        s = solids[name]; lo, hi = box_of(s); sh = shape(f'{UNIT}.{slug(name)}', mat); rl = rng_for('tree:' + name); zc = s['centre'][2]; half = (hi[2] - lo[2]) / 2; L = hi[0] - lo[0]; Hh = hi[1] - lo[1]
        for share, y0, y1, sag in K['grips']:
            r0 = half * share; m = max(4, round(L / K['stepM'])); off = rl.uniform(0, 1000); ph = rl.uniform(0, 2 * math.pi); pts, radii = [], []
            for i in range(m + 1):
                u = i / m; r = min(half, r0 * (1 + K['gnarl01'] * noise.noise(Vector((off, u * L / K['gnarlScaleM'], 1.1)))) * lerp(K['end01'], 1.0, math.sin(math.pi * u) ** 0.5))
                up = min(1.0, max(0.0, lerp(y0, y1, u) - sag * math.sin(math.pi * u)))
                pts.append([lerp(lo[0] + r, hi[0] - r, u), lo[1] + r + (Hh - 2 * r) * up, zc + (half - r) * K['weave01'] * math.sin(ph + 2 * math.pi * K['weaves'] * u)]); radii.append(r)
            tube(sh, pts, radii, max(6, round(K['sides'] * TIER.get('treeSides01', 1))), T['tileM'], both=True, tone=False, bark=None if TIER.get('treeNoBark') else K.get('bark'))   # take 35: a root of the tree in its own box may carry bark in its shape (cuts only, where its shapes say so); none in a set without bark
        hairs = rl.randint(*K['hairs'])
        for _ in range(hairs):
            r0 = rl.uniform(*K['hairRadiusM']); x0 = rl.uniform(lo[0] + r0 + K['hairWanderM'], hi[0] - r0 - K['hairWanderM']); length = rl.uniform(*K['hairLength01']) * (Hh - 2 * r0); off = rl.uniform(0, 1000); z0 = rl.uniform(-1, 1)
            m = max(3, round(length / K['stepM'])); pts, radii = [], []
            for i in range(m + 1):
                t = i / m; y = hi[1] - r0 - length * t; w = max(-1.0, min(1.0, noise.noise(Vector((off, y / K['hairScaleM'], 3.3))))); d = max(-1.0, min(1.0, z0 + noise.noise(Vector((off, y / K['hairScaleM'], 7.7)))))
                pts.append([x0 + K['hairWanderM'] * w * t, y, zc + (half - r0) * d]); radii.append(r0 * lerp(1.0, K['hairTip01'], t))
            tube(sh, pts, radii, K['hairSides'], T['tileM'], both=True, tone=False)
        facts['clasp'] = {'grips': len(K['grips']), 'hairs': hairs}
    if 'roots' in T: facts['roots'] = tree_roots(T, T['roots'], seed_of, solids, mat, (cx, cz), f_lo, f_hi, t_foot, H, Rf, Rt, seed, turn0)
    return facts

def tree_roots(T, K, seed_of, solids, mat, mid, f_lo, f_hi, t_foot, H, Rf, Rt, seed, turn0):
    """Roots of a standing tree that run down its trunk's skin, over its flare and out over the ground, as dressing (the lead's note n2590, point 4a: the flared
    foot with its roots over the altar). Each starts on the trunk at a height, clings to the skin on its way down (the rings' own numbers, without the bark's fine
    furrows), wanders round it, and where it meets the ground or a thing the shapes name (`over`) it runs outward over that, draped down its edge. No root enters
    the box of a thing the shapes say to keep clear of (`clearOf`: what the hands cut and take), none comes nearer to the walker's way than offWayM, none
    leaves the round floor (`within`) or enters a thing that stands on it. No solid of the layout, no state, no cut, no stop of the body. The same roots in every set."""
    cx, cz = mid; smooth = lambda v: v * v * (3 - 2 * v); floor = f_lo[1]
    def skin(a, y):
        if y < f_hi[1] - 1e-9:
            s = max(0.0, (y - f_lo[1]) / (f_hi[1] - f_lo[1])); R = lerp(Rf, Rt, 1 - (1 - s) ** T['flarePower']); A = lerp(T['skirtCut01'], T['flareCut01'], s / T['deepestAt01']) if s < T['deepestAt01'] else lerp(T['flareCut01'], T['trunkCut01'], (s - T['deepestAt01']) / (1 - T['deepestAt01']))
        else:
            h = y - t_foot; R = Rt * lerp(1.0, T['above01'], smooth(min(1.0, h / T['thinsOverM']))) * lerp(1.0, T['top01'], h / H); A = lerp(T['trunkCut01'], T['highCut01'], min(1.0, h / T['ribsFadeOverM']))
        w = T['ribs'] * a + turn0 + T['twistPerM'] * y + T['wander'] * noise.noise(Vector((seed, y / T['wanderScaleM'], math.cos(a) * 2))); cut = (0.5 + 0.5 * math.cos(w)) ** T['furrowPower']
        return R * (1 - A * cut) * (1 + T['bump01'] * noise.noise(Vector((math.cos(a) * R / T['bumpScaleM'], y / T['bumpScaleM'], math.sin(a) * R / T['bumpScaleM'] + seed))))
    part = f'{UNIT}.{slug(K["name"])}'; sh = shape(part, slug(K['material']) if 'material' in K else mat); DRESSING.append({'part': part, 'name': K['name'], 'at': T['trunk'], 'clearOf': K['clearOf']})   # the roots may wear a surface of their own (n2620, point 3: pale cords)
    rr = rng_for(seed_of + ':roots'); raised = [box_of(solids[n]) for n in K['over']]; clear = [box_of(solids[n]) for n in K['clearOf']]; way = [p['p'] for p in AREA['path']]; pav = solids[K['within']]
    stops = [(s['centre'][0], s['centre'][2], math.hypot(s['size'][0], s['size'][2]) / 2) for s in AREA['solids'] if s['kind'] in K['stopAtKinds']]
    def ground(x, z, r):
        h = floor
        for lo, hi in raised:
            d = math.hypot(max(lo[0] - x, 0.0, x - hi[0]), max(lo[2] - z, 0.0, z - hi[2])); h = max(h, floor + (hi[1] - floor) * max(0.0, 1 - max(0.0, d - r) / K['drapeM']))
        return h
    def lies(p, out):
        """The masks of a root's corner: the skin less open where the corner turns to what the root lies on (the trunk's middle line, the ground), open on its back; green in patches."""
        to = Vector((cx - p.x, 0.0, cz - p.z)); to = to.normalized() if to.length > 1e-6 else Vector((0.0, -1.0, 0.0))
        t = max(0.0, min(1.0, (max(out.dot(to), -out.y) - K['shutFrom']) / (K['shutTo'] - K['shutFrom'])))
        moss = max(0.0, min(1.0, K.get('moss01', 0.0) * (0.5 + 0.5 * noise.noise(Vector((p.x / K['mossScaleM'], p.y / K['mossScaleM'] + 27.4, p.z / K['mossScaleM']))))))
        return (moss, 0.0, OPEN[2] * (1 - K['shutAtSkin01'] * smooth(t)))
    def near_way(x, z, r):
        for a, b in zip(way, way[1:]):
            L2 = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2; t = 0.0 if L2 == 0 else max(0.0, min(1.0, ((x - a[0]) * (b[0] - a[0]) + (z - a[2]) * (b[2] - a[2])) / L2))
            if math.hypot(x - (a[0] + t * (b[0] - a[0])), z - (a[2] + t * (b[2] - a[2]))) < K['offWayM'] + r: return True
        return False
    in_clear = lambda p, r: any(all(lo[i] - r - K['clearM'] < p[i] < hi[i] + r + K['clearM'] for i in range(3)) for lo, hi in clear)
    facts = {'thick': 0, 'thin': 0, 'tried': 0, 'longestM': 0.0}; every = TIER.get('treeRootEveryPoint', 1)
    rf = rng_for(seed_of + ':roots:forks')                                                                 # the forks draw from a seed of their own, so that a tree without forks comes out the same bytes
    def one(G, a0, y0, r0, drift, sv, lg, top01, fork=False, lean=0.0):
        """One root from a place on the skin down to the ground and out over it: its points, their radii, and the angle round the trunk of each point on the skin. None where it is too short or enters what is kept clear."""
        pts, radii, angs = [], [], []; y = y0; sway0 = noise.noise(Vector((sv, y0 / K['swayScaleM'], 3.3))) if fork else 0.0   # a fork starts where its root is
        while True:                                                                                             # down the skin
            a = a0 + drift * (y0 - y) + K['swayRad'] * (noise.noise(Vector((sv, y / K['swayScaleM'], 3.3))) - sway0); r = r0 * lerp(top01, 1.0, min(1.0, (y0 - y) / max(1e-9, y0 - floor)))
            d = skin(a, y) + r * K['proud01'] + (lean * min(1.0, (y0 - y) / max(1e-9, y0 - floor)) ** G.get('leanPower', 2.0) if lean else 0.0); x = cx + math.cos(a) * d; z = cz + math.sin(a) * d   # the heart's take 44 (the lead's note n3047, line 5; S12's trunk widens to its foot in roots that stand off it): a kind may lean out from the skin on its way down, by `leanOutM` at the ground, grown in by `leanPower`; a kind without the key clings as before
            if y <= ground(x, z, r) + r * K['sunk01']: break
            pts.append([x, y, z]); radii.append(r); angs.append(a); y -= K['stepM']
        run = 0.0
        while run < lg:                                                                                         # outward over the ground and what lies on it
            r = r0 * lerp(1.0, G['tip01'], run / lg); phi = a + K['turnRad'] * noise.noise(Vector((sv + 5.5, run / K['turnScaleM'], 1.7)))
            x += math.cos(phi) * K['stepM']; z += math.sin(phi) * K['stepM']; run += K['stepM']
            if near_way(x, z, r) or math.hypot(x - pav['centre'][0], z - pav['centre'][2]) > pav['size'][0] / 2 - K['insideM'] or any(math.hypot(x - sx, z - sz) < sr + r for sx, sz, sr in stops): break
            pts.append([x, ground(x, z, r) + r * K['sunk01'], z]); radii.append(r)
        if 'gnarl01' in K: radii = [r * (1.0 - K['gnarl01'] * (0.5 + 0.5 * noise.noise(Vector((sv + 9.1, i * K['stepM'] / K['gnarlScaleM'], 4.7))))) for i, r in enumerate(radii)]   # take 19: a root swells and thins along its length, never over the radius its way was found with; without the key it is made as before
        if len(pts) < K['leastPoints'] or any(in_clear(p, r) for p, r in zip(pts, radii)): return None
        return pts, radii, angs
    BKr = None if 'bark' not in K else ({**K['bark'], 'fromM': 1e9} if TIER.get('treeNoBark') else K['bark'])   # take 35 (the lead's note n3047, line 5: thin smooth roots; S12's are thick and ridged): the roots carry bark in their shape and end in a point, as the gate's do (tube, `bark`); a set without bark keeps the pointed end alone
    def lay(G, pts, radii):
        if every > 1: keep = sorted(set(range(0, len(pts), every)) | {len(pts) - 1}); pts = [pts[i] for i in keep]; radii = [radii[i] for i in keep]
        tube(sh, pts, radii, max(4, round(G['sides'] * TIER.get('treeSides01', 1))), T['tileM'], both=True, tone=False, lies=lies if 'shutAtSkin01' in K else None, bark=BKr, rtone=bool(T.get('tone')))
        facts['longestM'] = max(facts['longestM'], round(sum(math.dist(p, q) for p, q in zip(pts, pts[1:])), 2))
    for kind in K.get('kinds', ('thick', 'thin')):                                                          # take 10: the shapes may name further kinds (stout roots low on the trunk)
        G = K[kind]; facts.setdefault(kind, 0); rl = rng_for(seed_of + ':roots:lean:' + kind) if 'leanOutM' in G else None   # take 44: the lean is drawn from a seed of the kind's own
        while facts[kind] < G['count'] and facts['tried'] < K['tries']:
            facts['tried'] += 1; a0 = rr.uniform(*G['sector']) if 'sector' in G else rr.uniform(0, 2 * math.pi); y0 = floor + rr.uniform(*G['fromM']); r0 = rr.uniform(*G['radiusM']); dr = G.get('driftRadPerM', K['driftRadPerM']); drift = rr.uniform(-dr, dr);   # take 35: a kind may start in a part of the round only (sector, radians about the trunk) and wind less on its way down: the roots that grip the altar
            sv = rr.uniform(0, 1000); lg = rr.uniform(*G['groundM'])
            got = one(G, a0, y0, r0, drift, sv, lg, G['top01'], lean=rl.uniform(*G['leanOutM']) if rl else 0.0)
            if got is None: continue
            pts, radii, angs = got; lay(G, pts, radii); facts[kind] += 1
            for _ in range(rf.randint(*K['fork']['count']) if 'fork' in K and kind in K['fork']['of'] else 0):  # take 8: a root forks on the skin; the fork winds the other way round the trunk and crosses its neighbours
                F = K['fork']; n = len(angs); i = rf.randint(round(n * F['from01'][0]), max(round(n * F['from01'][0]), round(n * F['from01'][1]) - 1))
                if i >= n: continue
                more = one(G, angs[i], pts[i][1], radii[i] * F['radius01'], (-1 if drift > 0 else 1) * rf.uniform(*F['driftRadPerM']), rf.uniform(0, 1000), rf.uniform(*G['groundM']) * F['ground01'], 1.0, fork=True)
                if more is None: continue
                lay(G, more[0], more[1]); facts['forks'] = facts.get('forks', 0) + 1
    return facts

def build_vault_roots(V=None, seed='vaultRoots'):
    """Roots hanging from the vault across the far end, before the webs, as dressing (take 39; the lead's notes n2550, point 4, and n2570, point 2: the roots in front).
    Each starts at the underside of the vault's stone over it (read from the layout by code) and hangs free; none ends lower than the clear height the roots through
    the holes keep over the floor; over a thing of the area a root ends above it. No solid of the layout, no state, no cut, no stop of the body.
    Take 41: a part of `vaultRootsToFloor` hangs at one side of the walker's way (`side`, `offWayM`) and has a clear height of its own (`clearOverFloorM`), so that
    its roots may reach the floor where no way runs; it draws from a seed of its own, and the first part comes out the same bytes."""
    V = V or SH['vaultRoots']; H = SH['holeRoots']; mat = slug(SH['roots']['material']); floor = AREA['floor_y']; solids = {s['name']: s for s in AREA['solids']}; grow = H['keepClearM']
    b_lo, b_hi = box_of(solids[V['before']]); w_lo, w_hi = box_of(solids[V.get('leftWall', V['at'])]); left = w_hi[0]; right = min(box_of(s)[0][0] for s in AREA['solids'] if s['kind'] == 'wall' and s['centre'][0] > MID[0] and box_of(s)[0][2] < b_hi[2] < box_of(s)[1][2] and s['size'][2] > s['size'][0])
    stone = [box_of(s) for s in AREA['solids'] if s['kind'] == 'ceiling']; things = [box_of(s) for s in AREA['solids'] if s['kind'] not in ('wall', 'ceiling', 'floor', 'void')]
    inside = lambda b, x, z, g=0.0: b[0][0] - g < x < b[1][0] + g and b[0][2] - g < z < b[1][2] + g
    x_lo, x_hi = (left, MID[0] - V['offWayM']) if V.get('side') == 'left' else (MID[0] + V['offWayM'], right) if V.get('side') == 'right' else (left, right)   # a part at one side of the walker's way keeps offWayM off the hall's middle line
    rng = rng_for(seed); rng_k = rng_for(seed + ':knots'); part = f'{UNIT}.{slug(V["name"])}'; sh = shape(part, mat); facts = {'roots': 0, 'notMade': 0, 'leastOverFloorM': None, 'longestM': 0.0}
    sway, sway_scale, kink = V.get('swayM', H['swayM']), V.get('swayScaleM', H['swayScaleM']), V.get('kinkM', H['kinkM'])   # take 42: a part may sway and kink by its own numbers
    for thick in (True, False):
        for _ in range(rng.randint(*V['thick' if thick else 'thin'])):
            r0 = rng.uniform(*V['thickRadiusM' if thick else 'thinRadiusM']); length = rng.uniform(*V['thickLengthM' if thick else 'thinLengthM']); seedv = rng.uniform(0, 1000)
            reach = r0 * (1 + H['gnarl01']) + sway + kink + V['offWallM']; x = rng.uniform(max(left + reach, x_lo + reach), min(right - reach, x_hi - reach)); z = b_hi[2] + rng.uniform(*V['beforeM'])
            over = [b[0][1] for b in stone if inside(b, x, z)]
            if not over: facts['notMade'] += 1; continue                                                            # under an open place of the roof: the roots through the holes hang there
            top = min(over); foot = max([top - length, floor + (V['clearOverFloorM'] + r0 * V['tip01'] if 'clearOverFloorM' in V else H['clearOverFloorM'])] + [b[1][1] + H['overM'] for b in things if inside(b, x, z, grow)])
            if top - foot < H['leastLengthM']: facts['notMade'] += 1; continue
            m = max(3, round((top - foot) / H['stepM'])); pts, radii = [], []
            for i in range(m + 1):
                t = i / m; y = top + V['intoStoneM'] - (top + V['intoStoneM'] - foot) * t; free = min(1.0, max(0.0, (top - y) / H['swayAfterM']))
                n = lambda a, scale: max(-1.0, min(1.0, noise.noise(Vector((seedv, y / scale, a)))))
                r = r0 * lerp(1.0, V['tip01'], t) * (1 + H['gnarl01'] * n(4.4, H['gnarlScaleM']))
                pts.append([x + free * (n(1.3, sway_scale) * sway + n(8.8, H['kinkScaleM']) * kink), y, z + free * (n(6.1, sway_scale) * sway + n(2.7, H['kinkScaleM']) * kink)]); radii.append(r)
            tube(sh, pts, radii, sides_for(max(radii)) if thick else H['thinSides'], SH['roots']['tileM'], knot=knot_for(rng_k) if thick else None); facts['roots'] += 1
            o = round(foot - floor, 3); facts['leastOverFloorM'] = o if facts['leastOverFloorM'] is None else min(facts['leastOverFloorM'], o); facts['longestM'] = max(facts['longestM'], round(top - foot, 3))
    if facts['roots']: DRESSING.append({'part': part, 'name': V['name'], 'at': V['at']})
    return facts

def build_wall_growth():
    """Moss on a wall's top and roots down the wall, as dressing (the lead's note n2620, point 3: moss on the wall's top and roots down the wall). For walls that may
    stand turned (the runs of a round chamber): each is read in its own frame, along its length and toward the middle of the floor the shapes name. Pads of moss lie
    on the top at its inner edge and on the face below the edge, fewer further down. Each root starts on the top, comes over the edge and runs down the face, winding,
    to the floor or short of it. Lying on the layout's solid, no solid itself, no state, no cut, no stop of the body. The same growth in every set."""
    K = SH['wallGrowth']; solids = {s['name']: s for s in AREA['solids']}; pav = solids[K['within']]; mid = (pav['centre'][0], pav['centre'][2]); foot = pav['centre'][1] + pav['size'][1] / 2
    part = f'{UNIT}.{slug(K["name"])}'; sh_r = shape(part, slug(K['rootMaterial'])); sh_m = shape(part, slug(K['mossMaterial'])); rng = rng_for('wallGrowth'); R, M = K['roots'], K['moss']
    DRESSING.append({'part': part, 'name': K['name'], 'at': K['walls'][0], 'clearOf': K['clearOf']}); facts = {'walls': 0, 'roots': 0, 'pads': 0, 'longestM': 0.0}
    rgf = rng_for('wallGrowth:forks')                                                                      # the forks draw from a seed of their own: the roots and the pads stay as they were
    FKp = K.get('floorKeep'); pv_lo, pv_hi = box_of(pav)
    def floor_kept(P, R):
        """The gate's take 45 (measured: points of the stout roots' limbs and ends lay beyond the paving's side edge, in the air over the water): where the shapes ask it
        (wallGrowth.floorKeep), a point of a stout root, a limb, an end or a twig that lies on the floor (no higher over it than floorKeep.overFloorM and its own
        thickness) is kept inside the paving's width, its own radius and floorKeep.marginM from the edge. No number is drawn; shapes without the key are made as before."""
        if not FKp: return P
        out = []
        for p, r in zip(P, R):
            x = max(pv_lo[0] + r + FKp['marginM'], min(pv_hi[0] - r - FKp['marginM'], p[0])) if p[1] < foot + FKp['overFloorM'] + 2 * r else p[0]
            out.append(p if x == p[0] else [x, p[1], p[2]])
        return out
    rgb = rng_for('wallGrowth:bunch') if R.get('bunch') else None                                             # the gate's take 50: the thin roots' bunches draw from a seed of their own (only where the key stands)
    rgo = rng_for('wallGrowth:runOn') if K.get('runOn') else None                                        # the gate's take 2: the roots that run on over a step draw from a seed of their own
    def frame_of(s2):
        """A wall's own frame: its centre, its half sizes, the way along it and the way out of its face toward the middle of the floor."""
        c2 = s2['centre']; h2 = [v / 2 for v in s2['size']]; d2 = s2.get('turn_y_deg', 0); a2 = turned((c2[0] + 1, c2[1], c2[2]), c2, d2); l2 = (a2[0] - c2[0], 0.0, a2[2] - c2[2]); z2 = turned((c2[0], c2[1], c2[2] + 1), c2, d2); t2 = (z2[0] - c2[0], 0.0, z2[2] - c2[2])
        if (mid[0] - c2[0]) * t2[0] + (mid[1] - c2[2]) * t2[2] < 0: t2 = (-t2[0], 0.0, -t2[2])
        if l2[2] * t2[0] - l2[0] * t2[2] < 0: l2 = (-l2[0], 0.0, -l2[2])
        return c2, h2, l2, t2
    n = max(3, round(M['sides'] * TIER.get('wallGrowthSides01', 1))); every = TIER.get('treeRootEveryPoint', 1); sides = max(4, round(R['sides'] * TIER.get('treeSides01', 1)))
    def pad(at, nrm, t1, t2, r):
        """One pad of moss: a low uneven dome on a face, bulging along the face's way out. Its corners carry the moss mask full."""
        V, F, UV = [], [], []; own = random.Random(rng.getrandbits(32)); t0 = own.uniform(0, 2 * math.pi)   # a pad's own draws: a set with fewer sides draws the same pads and roots
        def pt(rad, t, out): return tuple(at[i] + t1[i] * math.cos(t) * rad + t2[i] * math.sin(t) * rad + nrm[i] * out for i in range(3))
        for ring, (share, out) in enumerate(((1.0, -0.15), (0.6, 0.75))):
            for k in range(n): V.append(pt(r * share * own.uniform(0.75, 1.25), t0 + 2 * math.pi * (k + 0.5 * ring) / n, r * M['bulge01'] * out))
        V.append(pt(0.0, 0.0, r * M['bulge01']))
        for k in range(n):
            k1 = (k + 1) % n; F.append([k, k1, n + k]); F.append([k1, n + k1, n + k]); F.append([n + k, n + k1, 2 * n])
        for v in V: UV.append(((v[0] * t1[0] + v[1] * t1[1] + v[2] * t1[2]) / M['tileM'], (v[0] * t2[0] + v[1] * t2[1] + v[2] * t2[2]) / M['tileM']))
        sh_m.add(V, F, UV, [(1.0, M['wet01'], M['open01'])] * len(V)); facts['pads'] += 1
    for name in K['walls']:
        s = solids[name]; c = s['centre']; half = [v / 2 for v in s['size']]; deg = s.get('turn_y_deg', 0); facts['walls'] += 1
        ax = turned((c[0] + 1, c[1], c[2]), c, deg); al = (ax[0] - c[0], 0.0, ax[2] - c[2]); tz = turned((c[0], c[1], c[2] + 1), c, deg); th = (tz[0] - c[0], 0.0, tz[2] - c[2])
        if (mid[0] - c[0]) * th[0] + (mid[1] - c[2]) * th[2] < 0: th = (-th[0], 0.0, -th[2])                           # toward the middle of the floor
        cr = (al[1] * th[2] - al[2] * th[1], al[2] * th[0] - al[0] * th[2], al[0] * th[1] - al[1] * th[0])
        if cr[1] < 0: al = (-al[0], 0.0, -al[2])                                                                         # along x toward = up: the pads' faces turn outward
        top = c[1] + half[1]; up = (0.0, 1.0, 0.0)
        def at(u, y, out): return [c[0] + al[0] * u + th[0] * (half[2] + out), y, c[2] + al[2] * u + th[2] * (half[2] + out)]
        # The heart's take 21: where the wall's top is broken away (RUINED, written by build), a pad and a root's start lie on the top that is left there, not in the air over it. A wall whose top is whole: as before.
        def top_of(u, top0=top, ru=RUINED.get(name, ()), sx=-1 if cr[1] < 0 else 1): return min([t for a_lo, a_hi, t in ru if a_lo <= sx * u <= a_hi], default=top0)
        for _ in range(int(M['topPerM'] * s['size'][0] + rng.random())):                                                # on the top, at its inner edge
            r = rng.uniform(*M['radiusM']); u_p = rng.uniform(-half[0] + r, half[0] - r); pad(at(u_p, top_of(u_p) - r * 0.1, -rng.uniform(0.0, M['backM'])), up, th, al, r)
        for _ in range(int(M['facePerM'] * s['size'][0] + rng.random())):                                               # on the face below the edge, fewer further down
            r = rng.uniform(*M['radiusM']) * M['face01']; d = M['downM'] * rng.random() ** M['downPower']; u_p = rng.uniform(-half[0] + r, half[0] - r); pad(at(u_p, top_of(u_p) - d, -r * 0.1), th, al, up, r)
        # The gate's take 50 (seen beside S05: thin roots hung down every tier at even gaps, as a comb, where S05's hang in a few loose bunches and leave stone bare between them): where the shapes ask it (roots.bunch), each wall draws bunch.count places along its length (none: the wall keeps no thin root), and each thin root starts within bunch.spreadM of one of them and leans away from its bunch's middle by up to bunch.fanM on its way down, its own drift counted bunch.drift01 times. Shapes without the key are made as before.
        cbs = [rgb.uniform(-half[0] + R['insideM'], half[0] - R['insideM']) for _ in range(rgb.randint(*R['bunch']['count']))] if rgb is not None else None
        for _ in range(rng.randint(*R['count']) if cbs is None or cbs else 0):
            r0 = rng.uniform(*R['radiusM']); u0 = rng.uniform(-half[0] + R['insideM'], half[0] - R['insideM']); sv = rng.uniform(0, 1000); back = rng.uniform(*R['fromBackM']); drift = rng.uniform(-R['driftM'], R['driftM']); top = top_of(u0)
            if cbs: BN = R['bunch']; off = rgb.uniform(-1, 1); u0 = max(-half[0] + R['insideM'], min(half[0] - R['insideM'], rgb.choice(cbs) + off * BN['spreadM'])); drift = off * BN['fanM'] + drift * BN['drift01']; top = top_of(u0)
            base = c[1] - half[1] if K.get('footOf') == 'wall' else foot                                               # a stepped front: a root ends on the step its own tier stands on, not at the floor
            end = base if rng.random() < R['toFloor01'] else base + rng.uniform(*R['endsUpM']); lift = r0 * R['proud01']; pts, radii, face = [], [], []
            on = None; tip = R['tip01']
            if rgo is not None and end == base and rgo.random() < K['runOn']['share01']:                             # a root that reaches its tier's step may run on over the step and down the face of the tier below
                for name2 in K['walls']:
                    if name2 == name or abs(solids[name2]['centre'][1] + solids[name2]['size'][1] / 2 - base) > K['runOn']['stepTolM']: continue
                    c2, h2, l2, t2 = frame_of(solids[name2]); W0 = at(u0, 0.0, 0.0)                                  # the tier below is the one whose top lies at this root's foot and under where the root starts
                    if abs((W0[0] - c2[0]) * l2[0] + (W0[2] - c2[2]) * l2[2]) <= h2[0] - R['insideM']: on = solids[name2]; tip = K['runOn']['tipFirst01']; break
            k = max(2, round(back / R['stepM']))
            for i in range(k): t = i / k; pts.append(at(u0, top + lift * lerp(0.4, 1.0, t), -back * (1 - t))); radii.append(r0 * lerp(R['top01'], 1.0, t))
            pts.append(at(u0, top + lift * 0.7, lift * 0.7)); radii.append(r0)                                           # round the edge
            m = max(3, round((top - end) / R['stepM']))
            for i in range(1, m + 1):
                t = i / m; y = top - (top - end) * t; r = r0 * lerp(1.0, tip, t)
                u = u0 + drift * t + noise.noise(Vector((sv, y / R['windScaleM'], 1.3))) * R['windM'] * min(1.0, t * 4)
                out = r * R['proud01'] + abs(noise.noise(Vector((sv, y / R['kinkScaleM'], 8.8)))) * R['kinkM']
                pts.append(at(max(-half[0] + r, min(half[0] - r, u)), max(y, end + r), out)); radii.append(r); face.append((max(-half[0] + r, min(half[0] - r, u)), max(y, end + r), r))
            if on is not None:
                c2, h2, l2, t2 = frame_of(on); P = pts[-1]; r1 = radii[-1]; top2 = c2[1] + h2[1]; RO = K['runOn']
                ua = (P[0] - c2[0]) * l2[0] + (P[2] - c2[2]) * l2[2]; da = (P[0] - c2[0]) * t2[0] + (P[2] - c2[2]) * t2[2] - h2[2]   # where the root stands on the lower tier's top: along it, and how far behind its front edge (negative)
                if abs(ua) <= h2[0] - R['insideM'] and -RO['mostStepM'] <= da <= -RO['leastStepM']:
                    def at2(u, y, out): return [c2[0] + l2[0] * u + t2[0] * (h2[2] + out), y, c2[2] + l2[2] * u + t2[2] * (h2[2] + out)]
                    sv2 = rgo.uniform(0, 1000); dr2 = rgo.uniform(-R['driftM'], R['driftM']); lift2 = r1 * R['proud01']
                    end2 = c2[1] - h2[1] if rgo.random() < RO['toFloor01'] else c2[1] - h2[1] + rgo.uniform(*R['endsUpM']); k2 = max(2, round(-da / R['stepM']))
                    def u_at(tt, y): return max(-h2[0] + r1, min(h2[0] - r1, ua + dr2 * tt + (noise.noise(Vector((sv2, y / R['windScaleM'], 1.3))) - noise.noise(Vector((sv2, top2 / R['windScaleM'], 1.3)))) * R['windM']))
                    for i in range(1, k2): tt = i / k2; pts.append(at2(ua + noise.noise(Vector((sv2, tt * -da / R['windScaleM'], 5.1))) * R['windM'] * 0.4 * math.sin(math.pi * tt), top2 + lift2, da * (1 - tt))); radii.append(r1)
                    pts.append(at2(ua, top2 + lift2 * 0.7, lift2 * 0.7)); radii.append(r1)                                   # round the lower tier's edge
                    m2 = max(3, round((top2 - end2) / R['stepM']))
                    for i in range(1, m2 + 1):
                        tt = i / m2; y = top2 - (top2 - end2) * tt; r = r1 * lerp(1.0, RO['tip01'], tt)
                        pts.append(at2(u_at(tt, y), max(y, end2 + r), r * R['proud01'] + abs(noise.noise(Vector((sv2, y / R['kinkScaleM'], 8.8)))) * R['kinkM'])); radii.append(r)
                    facts['runOn'] = facts.get('runOn', 0) + 1
            if every > 1: keep = sorted(set(range(0, len(pts), every)) | {len(pts) - 1}); pts = [pts[i] for i in keep]; radii = [radii[i] for i in keep]
            tube(sh_r, pts, radii, sides, R['tileM'], both=True, tone=False); facts['roots'] += 1
            facts['longestM'] = max(facts['longestM'], round(sum(math.dist(a, b) for a, b in zip(pts, pts[1:])), 2))
            for _ in range(rgf.randint(*R['fork']['count']) if 'fork' in R else 0):                                 # take 3: a root forks on the face; the fork runs off to one side, thinner, and ends short
                F = R['fork']; j = rgf.randint(round(len(face) * F['from01'][0]), max(round(len(face) * F['from01'][0]), round(len(face) * F['from01'][1]) - 1)); uf, yf, rp = face[j]; r1 = rp * F['radius01']
                svf = rgf.uniform(0, 1000); df = rgf.choice((-1, 1)) * rgf.uniform(*F['driftM']); endf = max(base, yf - rgf.uniform(*F['lengthM'])); mf = max(3, round((yf - endf) / R['stepM'])); fp, fr = [], []
                w0 = noise.noise(Vector((svf, yf / R['windScaleM'], 1.3)))                                          # a fork starts where its root is
                for i in range(mf + 1):
                    t = i / mf; y = yf - (yf - endf) * t; r = r1 * lerp(1.0, R['tip01'], t); u = uf + df * t + (noise.noise(Vector((svf, y / R['windScaleM'], 1.3))) - w0) * R['windM']
                    fp.append(at(max(-half[0] + r, min(half[0] - r, u)), max(y, endf + r), r * R['proud01'] + abs(noise.noise(Vector((svf, y / R['kinkScaleM'], 8.8)))) * R['kinkM'] * min(1.0, t * 4))); fr.append(r)
                if every > 1: keep = sorted(set(range(0, len(fp), every)) | {len(fp) - 1}); fp = [fp[i] for i in keep]; fr = [fr[i] for i in keep]
                tube(sh_r, fp, fr, sides, R['tileM'], both=True, tone=False); facts['forks'] = facts.get('forks', 0) + 1
    for G in K.get('stout', []):                                                                                    # the gate's take 3: stout roots that come down over every step of a stepped front, to its foot, and run out over the floor; shapes without the key are made as before
        sh_s = shape(part, slug(G['material'])); rgs = rng_for('wallGrowth:stout:' + G['chain'][0] + G.get('seed', '')); chain = [frame_of(solids[n2]) for n2 in G['chain']]; ss = max(4, round(G['sides'] * TIER.get('treeSides01', 1)))
        O = chain[0][0]; Lw, Tw = chain[0][2], chain[0][3]                                                         # the chain's own frame: along the front and out of it, from the first wall's centre
        rows = [((c2[0] - O[0]) * Lw[0] + (c2[2] - O[2]) * Lw[2], (c2[0] - O[0]) * Tw[0] + (c2[2] - O[2]) * Tw[2] + h2[2], c2[1] + h2[1], c2[1] - h2[1], h2[0]) for c2, h2, l2, t2 in chain]   # each wall: its middle along, its face out, its top, its foot, its half length
        lo = max(a - h for a, d, top, bot, h in rows); hi = min(a + h for a, d, top, bot, h in rows)             # where every wall of the chain stands
        far = (pav['centre'][0] - O[0]) * Tw[0] + (pav['centre'][2] - O[2]) * Tw[2] + pav['size'][2] / 2          # the floor's far edge, out of the front
        rgk = rng_for('wallGrowth:stout:knot:' + G['chain'][0] + G.get('seed', '')) if G.get('knot') else None                        # the gate's take 8: a stout root is no round pipe: cords wind round it and it is lumpy, drawn from a seed of its own
        rgf = rng_for('wallGrowth:stout:forks:' + G['chain'][0] + G.get('seed', '')) if G.get('forks') else None                       # the gate's take 19: the limbs a stout root parts into on its way down draw from a seed of their own
        rga = rng_for('wallGrowth:stout:forks:away:' + G['chain'][0] + G.get('seed', '')) if G.get('forks') and G['forks'].get('away') and G.get('taut') else None   # the gate's take 32: which limbs part to the side away from the door, drawn from a seed of their own (only where the key stands)
        rgb = rng_for('wallGrowth:stout:forks:bend:' + G['chain'][0] + G.get('seed', '')) if G.get('forks') and G['forks'].get('powerRange') else None   # the gate's take 34: each limb sweeps out by a power of its own, drawn from a seed of its own (only where the key stands)
        rgl = rng_for('wallGrowth:stout:forks:floor:' + G['chain'][0] + G.get('seed', '')) if G.get('forks') and G['forks'].get('floorM') else None   # the gate's take 55 (seen beside S05 at twice the frame's size: every limb of a great root ran on over the paving beside its root to the root's own end, a flat fan of long straight strands): a limb may end forks.floorM after it reaches the floor, thinning to its tip there; drawn from a seed of its own; shapes without the key are made as before
        rge = rng_for('wallGrowth:stout:ends:' + G['chain'][0] + G.get('seed', '')) if G.get('ends') else None                         # the gate's take 4: the thin ends a stout root parts into on the floor draw from a seed of their own
        over = G.get('floorOverM')                                                                                 # how far a root may run along the front past the chain's walls once it lies on the floor
        TT = G.get('taut'); lof, hif = (rows[-1][0] - rows[-1][4], rows[-1][0] + rows[-1][4]) if TT else (lo, hi)  # the gate's take 5: a taut root touches only the outer edge of each step and crosses the steps in one slant, fanning away from the door; on the floor it keeps to the lowest wall's length
        CLG = G.get('cling')                                                                                       # the gate's take 36 (seen beside S05: the great root and its limbs, having left the jamb's face, hung free in the jamb's plane before the tiers, where S05's lie on the base tier's face): beside the chain, where a solid the shapes name (cling.on) stands further back, a root's points and its limbs' points on their way down move in onto that solid's face: by how far along they stand past its edge (cling.overM), from the top of the chain's last wall down to the solid's top by a power of the way (cling.power), and out again to where they stood over cling.footM above the solid's foot, so that the root keeps its foot on the floor; no number is drawn for it; the points on the floor stay; shapes without the key are made as before
        if CLG: clg_c, clg_h2, clg_l, clg_t = frame_of(solids[CLG['on']]); clg_a = (clg_c[0] - O[0]) * Lw[0] + (clg_c[2] - O[2]) * Lw[2]; clg_out = (clg_c[0] - O[0]) * Tw[0] + (clg_c[2] - O[2]) * Tw[2] + clg_h2[2]; clg_top = clg_c[1] + clg_h2[1]; clg_bot = clg_c[1] - clg_h2[1]; clg_y0 = rows[-1][2]
        # The gate's take 51 (seen beside S05: the great root's limbs came down as straight ropes in the air before the tiers, where S05's lie on the tiers' faces and
        # bend over their edges): the shapes may list the solids a root's limbs and thin roots lie on (cling.limbsOn, from the top one down). A limb's point then moves in
        # onto the face of the listed solid that stands furthest out among those that reach along to it and whose top is not under the point's foot: the stair of the
        # tiers, each point on the face it is beside. Only a solid that stands on the floor lets the point out again over cling.footM. Above every listed solid the point
        # goes toward the highest one as before. Where the shapes ask it (cling.ledge), a limb that steps out from one face to the next lies across the ledge between
        # them: down the upper face, round the foot of it, out over the ledge, round its edge (a bend of ledge.bend01 of the limb's thickness) and down the lower face.
        # No number is drawn for it; the root itself keeps cling.on; shapes without the keys are made as before.
        CLL = [((c2[0] - O[0]) * Lw[0] + (c2[2] - O[2]) * Lw[2], h2[0], (c2[0] - O[0]) * Tw[0] + (c2[2] - O[2]) * Tw[2] + h2[2], c2[1] + h2[1], c2[1] - h2[1]) for c2, h2, l2, t2 in (frame_of(solids[n2]) for n2 in CLG['limbsOn'])] if CLG and CLG.get('limbsOn') else None
        BKs = K.get('bark') if G.get('bark') else None                                                             # the gate's take 38 (the lead's note n3047, line 1): the bark in the shape itself, for the rows that ask for it (`tube`, `bark`); rows without the key are made as before
        TW = G.get('twigs'); rgt = rng_for('wallGrowth:stout:twigs:' + G['chain'][0] + G.get('seed', '')) if TW else None   # take 38: a root forks down to hair roots: thin roots off the root and off each limb, and hair roots off those, drawn from a seed of their own, so that no root and no limb moves for them
        def sprout(base, brad, ba, bspan, bfloor, depth, cnt=None):
            """Take 38 (n3047, line 1: S05's roots taper and fork down to hair roots): thin roots off a root or a limb. Each leaves it at a place along it, thinner
            (twigs.radius01 of it there), follows its way over the same stone for its own length, parts from it to one side by a power of its way, winds, lies as close to
            the stone as what it left, thins to twigs.tip01 and, by the list twigs.count, bears its own thinner roots in turn. It keeps within the stone's reach as a limb does."""
            for _ in range(rgt.randint(*(cnt or TW['count'][depth]))):
                i0 = rgt.randint(round((len(base) - 1) * TW['from01'][0]), round((len(base) - 1) * TW['from01'][1])); nn = round(rgt.uniform(*TW['lengthM'][depth]) / G['stepM']); rk = rgt.uniform(*TW['radius01']); side = rgt.choice((-1, 1)) * rgt.uniform(*TW['spreadM'][depth]); pw = rgt.uniform(*TW['power']); sv = rgt.uniform(0, 1000)
                i1 = min(len(base) - 1, i0 + nn)
                if i1 - i0 < 3: continue
                tp, tr, ta, ts, tf = [], [], [], [], []; run = 0.0; offv = Vector((Tw[0], 1.0, Tw[2])).normalized()
                for i in range(i0, i1 + 1):
                    t = (i - i0) / (i1 - i0); run += math.dist(base[i], base[i - 1]) if i > i0 else 0.0
                    r = min(brad[i0] * rk * lerp(1.0, TW['tip01'], t), brad[i] * 0.9) * lerp(TW['start01'], 1.0, min(1.0, (i - i0) / 3))
                    a = ba[i] + side * t ** pw + (noise.noise(Vector((sv, run / TW['windScaleM'], 1.3))) - noise.noise(Vector((sv, 0.0, 1.3)))) * TW['windM'] * min(1.0, t * 3)
                    if bspan[i]: a = max(bspan[i][0] + r, min(bspan[i][1] - r, a)) if bspan[i][1] - bspan[i][0] > 2 * r else ba[i]
                    d = (Vector(base[min(i + 1, len(base) - 1)]) - Vector(base[max(i - 1, 0)])).normalized(); nf = offv - d * offv.dot(d); nf = nf.normalized() if nf.length > 1e-6 else Vector((0, 0, 0))
                    q = Vector(base[i]) + Vector((Lw[0], 0.0, Lw[2])) * (a - ba[i]) - nf * (brad[i] - r) * G['proud01'] * min(1.0, t * 6)
                    tp.append(clung([q.x, q.y, q.z], r, True) if CLG and not bfloor[i] else [q.x, q.y, q.z]); tr.append(r); ta.append(a); ts.append(bspan[i]); tf.append(bfloor[i])
                if depth + 1 < len(TW['count']): sprout(tp, tr, ta, ts, tf, depth + 1)
                if every > 1: keep = sorted(set(range(0, len(tp), every)) | {len(tp) - 1}); tp = [tp[i] for i in keep]; tr = [tr[i] for i in keep]
                tp, tr = draped(tp, tr)
                tube(sh_s, floor_kept(tp, tr), tr, max(3, round(TW['sides'][depth] * TIER.get('treeSides01', 1))), G['tileM'], both=True, tone=False, bark=BKs); facts['stoutTwigs'] = facts.get('stoutTwigs', 0) + 1
        def clg_reach(a, s2): return max(0.0, min(1.0, (a - (s2[0] - s2[1])) / CLG['overM'], ((s2[0] + s2[1]) - a) / CLG['overM']))
        def clg_pick(a, y, d):
            """Take 51: of the listed solids, the one that stands furthest out among those that reach along to the point and whose top is not under its foot: (how far it reaches, the solid), or None."""
            best = None
            for s2 in CLL:
                g = clg_reach(a, s2)
                if g > 0 and y - d <= s2[3] and (best is None or s2[2] > best[1][2]): best = (g, s2)
            return best
        def clung_on(q, r):
            a = (q[0] - O[0]) * Lw[0] + (q[2] - O[2]) * Lw[2]; o = (q[0] - O[0]) * Tw[0] + (q[2] - O[2]) * Tw[2]; d = r * G['proud01']; got = clg_pick(a, q[1], d); h = 1.0
            if got is None:
                over = [(clg_reach(a, s2), s2) for s2 in CLL]; over = [gs for gs in over if gs[0] > 0]
                if not over: return q
                got = max(over, key=lambda gs: gs[1][3]); h = max(0.0, (clg_y0 - q[1]) / (clg_y0 - got[1][3])) ** CLG['power'] if clg_y0 > got[1][3] else 0.0
            g, s2 = got; dd = o - (s2[2] + d)
            if dd <= 0: return q
            f = 1.0
            if s2[4] <= rows[-1][3] + 1e-6: f = max(0.0, min(1.0, (q[1] - s2[4] - r) / CLG['footM'])); f = f * f * (3 - 2 * f)
            w = g * h * f; return [q[0] - Tw[0] * dd * w, q[1], q[2] - Tw[2] * dd * w]
        def draped(P, R):
            """Take 51: a limb's points and thicknesses with the way over each ledge laid in (cling.ledge); the same lists where the shapes do not ask it."""
            LD = CLG.get('ledge') if CLL else None
            if not LD: return P, R
            pr = G['proud01']; ao = lambda p: ((p[0] - O[0]) * Lw[0] + (p[2] - O[2]) * Lw[2], (p[0] - O[0]) * Tw[0] + (p[2] - O[2]) * Tw[2]); op, orr = [], []; i = 0
            while i < len(P):
                op.append(list(P[i])); orr.append(R[i]); j = i + 1
                if j < len(P):
                    a0, o0 = ao(P[i]); a1, o1 = ao(P[j]); g0 = clg_pick(a0, P[i][1], R[i] * pr); g1 = clg_pick(a1, P[j][1], R[j] * pr); r = (R[i] + R[j]) / 2; rho = max(r * pr, r * LD['bend01'])
                    if g0 and g1 and g0[1] is not g1[1] and g0[1][2] < g1[1][2] and g1[0] >= 1.0 and o1 - o0 > 2 * rho + LD['leastM']:
                        yl = g1[1][3] + r * pr; c = rho * (1 - math.sqrt(0.5)); quarter = G['stepM'] * 0.25
                        while len(op) > 1 and op[-1][1] < yl + rho: op.pop(); orr.pop()
                        while j < len(P) - 1 and P[j][1] > yl - rho: j += 1
                        last = P[j][1] > yl - rho                                                           # the limb ends on the bend: its tip is the bend's own end
                        nodes = ([(o0, yl + rho)] if op[-1][1] - (yl + rho) > quarter else []) + [(o0 + c, yl + c), (o0 + rho, yl)]
                        nrun = max(0, round((o1 - o0 - 2 * rho) / G['stepM']) - 1); nodes += [(lerp(o0 + rho, o1 - rho, (k + 1) / (nrun + 1)), yl) for k in range(nrun)]
                        nodes += [(o1 - rho, yl), (o1 - c, yl - c)] + ([(o1, yl - rho)] if last or (yl - rho) - P[j][1] > quarter else [])
                        aS, oS = ao(op[-1]); aE = ao(P[j])[0]; way2 = [(oS, op[-1][1])] + nodes + ([] if last else [(ao(P[j])[1], P[j][1])]); cum = [0.0]
                        for p0, p1 in zip(way2, way2[1:]): cum.append(cum[-1] + math.dist(p0, p1))
                        rS = orr[-1]
                        for k, (o2, y2) in enumerate(nodes):
                            t2 = cum[k + 1] / cum[-1] if cum[-1] > 0 else 1.0; a2 = lerp(aS, aE, t2); op.append([O[0] + Lw[0] * a2 + Tw[0] * o2, y2, O[2] + Lw[2] * a2 + Tw[2] * o2]); orr.append(lerp(rS, R[j], t2))
                        if last: break
                i = j
            return op, orr
        def clung(q, r, limb=False):
            if limb and CLL: return clung_on(q, r)
            a = (q[0] - O[0]) * Lw[0] + (q[2] - O[2]) * Lw[2]; d = (q[0] - O[0]) * Tw[0] + (q[2] - O[2]) * Tw[2] - (clg_out + r * G['proud01'])
            if d <= 0: return q
            g = max(0.0, min(1.0, (a - (clg_a - clg_h2[0])) / CLG['overM'], ((clg_a + clg_h2[0]) - a) / CLG['overM']))
            h = 1.0 if q[1] <= clg_top or clg_y0 <= clg_top else max(0.0, (clg_y0 - q[1]) / (clg_y0 - clg_top)) ** CLG['power']
            f = max(0.0, min(1.0, (q[1] - clg_bot - r) / CLG['footM'])); f = f * f * (3 - 2 * f); w = g * h * f
            return [q[0] - Tw[0] * d * w, q[1], q[2] - Tw[2] * d * w]
        for _ in range(G['count']):
            r0 = rgs.uniform(*G['radiusM']); a0 = rgs.uniform(lo + G['insideM'], hi - G['insideM']); sv = rgs.uniform(0, 1000); drift = rgs.uniform(-G['driftM'], G['driftM']); back = rgs.uniform(*G['fromBackM'])
            ground = min(rgs.uniform(*G['groundM']), far - rows[-1][1] - r0); turn = rgs.uniform(-G['groundTurnM'], G['groundTurnM'])
            fo = 0.0; sag = 0.0
            if TT:                                                                                                  # take 5: it starts toward the door's side of the top wall, drifts away from the door as it comes down, and lands on the floor a little way out of the lowest face
                sgn = 1.0 if rows[-1][0] > 0 else -1.0; wide = hi - lo - 2 * G['insideM']; a0 = ((lo + G['insideM']) if sgn > 0 else (hi - G['insideM'])) + sgn * rgs.uniform(*TT['from01']) * wide
                drift = sgn * rgs.uniform(*TT['fanM']); fo = min(rgs.uniform(*TT['footOutM']), (far - rows[-1][1] - r0) * 0.5); ground = min(ground, far - rows[-1][1] - r0 - fo)
                if TT.get('sag01'): sag = rgs.uniform(*TT['sag01'])                                                # take 6: between two edges it sags toward the inner corner, as a root that lies heavy; drawn only where the key stands
                if G.get('floorSplay'): turn = sgn * abs(turn)                                                    # the gate's take 50: a root whose shapes ask it (floorSplay) turns on the floor to the side away from the door, never toward it, as a claw; no number more is drawn; shapes without the key are made as before
            corners = [(rows[0][1] - back, rows[0][2])]                                                             # the root's way in the upright plane, out and up: over each top to its edge, down each face
            for i, (a, d, top, bot, h) in enumerate(rows if not TT else []):
                nxt = rows[i + 1][2] if i + 1 < len(rows) else bot
                b = min(rgs.uniform(*G['bridgeM']), (top - nxt) * 0.45, ((rows[i + 1][1] - d) if i + 1 < len(rows) else ground) * 0.6) if G.get('bridgeM') else 0.0
                corners += [(d, top), (d, nxt + b), (d + b, nxt)] if b > 0 else [(d, top), (d, nxt)]              # take 4: a root leaves the face above the step and comes slanting down onto it, as a root bridges an inner corner
            if TT: corners += [(d, top) for a, d, top, bot, h in rows] + [(rows[-1][1] + fo, rows[-1][3])]         # from edge to edge, then down to the floor
            corners.append((rows[-1][1] + fo + ground, rows[-1][3])); total = sum(math.dist(p0, p1) for p0, p1 in zip(corners, corners[1:])) - ground; pts, radii = [], []; radu = []; s = 0.0; lies = []; slant = False; way = []
            for j, (p0, p1) in enumerate(zip(corners, corners[1:])):
                seg = math.dist(p0, p1); n = max(2, round(seg / G['stepM'])); flat = p0[1] == p1[1]; last = j == len(corners) - 2; was = slant; slant = not flat and p0[0] != p1[0]
                for i in range(0 if flat and not was else 1, n + 1):
                    tt = i / n; sn = s + seg * tt; onfloor = last and flat; tg = tt if onfloor else 0.0
                    r = r0 * (lerp(G['top01'], 1.0, tt) if j == 0 else lerp(1.0, G['foot01'], min(1.0, sn / total)) * lerp(1.0, G['tip01'], tg))
                    KNE = G.get('knee')                                                                             # the gate's take 30: where a stout root comes onto the floor it is no thinning hose: it swells into a foot (knee.swell01 of its radius, over knee.overM of its way to either side of the landing) and its first stretch on the floor arches off it as a knuckle (knee.liftM, over knee.arch01 of its run on the floor); no number is drawn for it; shapes without the key are made as before
                    if KNE: r *= 1 + KNE['swell01'] * math.exp(-((sn - total) / KNE['overM']) ** 2)
                    if G.get('swell'): r *= 1 + G['swell']['amp01'] * noise.noise(Vector((sv + 31.7, sn / G['swell']['scaleM'], 4.4)))   # the gate's take 24: a stout root is no even ribbon: it swells and thins along its way, by its own place in the noise (no number is drawn for it; shapes without the key are made as before)
                    PTo = G.get('partsTo'); ru = r                                                                   # the gate's take 54 (seen beside S05: the great root came down the jamb as a column of one width, 0.32 to 0.46 m across from the lintel to the paving, measured in the baked file, and its limbs were wires, since each limb took its thickness from the root beside it, point for point, and so thinned twice): where the shapes ask it (partsTo), the root thins between two shares of its way (from01, to01) to radius01 of the thickness it would have there, as a root that gives its wood to the limbs it parts into; no number is drawn for it; shapes without the key are made as before
                    if PTo: q01 = max(0.0, min(1.0, (min(1.0, sn / total) - PTo['from01']) / (PTo['to01'] - PTo['from01']))); r *= lerp(1.0, PTo['radius01'], q01 * q01 * (3 - 2 * q01))
                    lift = r * G['proud01']
                    a = a0 + drift * min(1.0, sn / total) + noise.noise(Vector((sv, sn / G['windScaleM'], 1.3))) * G['windM'] * min(1.0, sn * 2) + turn * tg * tg + (-sgn * G['lead']['inM'] * (1 - min(1.0, sn / G['lead']['overM'])) ** G['lead']['power'] if TT and G.get('lead') else 0.0); araw = a   # the gate's take 37 (seen at twice the frame's size beside S05: a stout root came over the lintel's front edge straight at the camera and stood there as a domed post, where S05's roots come from the trunk on a slant and sweep over the corner): a taut root may start lead.inM nearer the door's middle line on the top and come onto its own line over its first lead.overM of way, by lead.power: it crosses the edge on a slant, in line with the root that comes to it from the trunk; kept within the walls' lengths as before; no number is drawn for it; shapes without the key are made as before
                    if TT and not onfloor: i0 = min(max(j - 1, 0), len(rows) - 1); i1 = min(j, len(rows) - 1); a = max(lerp(rows[i0][0] - rows[i0][4], rows[i1][0] - rows[i1][4], tt) + r, min(lerp(rows[i0][0] + rows[i0][4], rows[i1][0] + rows[i1][4], tt) - r, a))   # between two edges it keeps within the two walls' lengths
                    elif not onfloor: a = max(lo + r, min(hi - r, a))
                    elif over is not None: a = max(lof - over, min(hif + over, a))
                    if TT and G.get('sideBow'):                                                                    # the gate's take 26: a root down a narrow wall (a door's jamb) need not stand as a pillar: on its way down it bows to the side away from the door (outM at its foot, by a power of its way) and may wind about that bowed line by room01 of the bow; never nearer the door than before; no number is drawn for it; shapes without the key are made as before
                        SBk = G['sideBow']; sb = sgn * SBk['outM'] * min(1.0, sn / total) ** SBk['power']; wr = SBk['room01'] * abs(sb); wlo = wr + (SBk.get('windRoomM', 0.0) * min(1.0, sn / SBk['windRoomOverM']) if sgn < 0 and SBk.get('windRoomM') else 0.0); whi = wr + (SBk.get('windRoomM', 0.0) * min(1.0, sn / SBk['windRoomOverM']) if sgn > 0 and SBk.get('windRoomM') else 0.0)   # the gate's take 31: on the side away from the door the root has windRoomM more room to wind in, grown in over its first windRoomOverM, so that its winding is not cut flat at the jamb's edges (it stood as a straight band); no number is drawn for it; shapes without the key are made as before
                        a = (max(lerp(rows[i0][0] - rows[i0][4], rows[i1][0] - rows[i1][4], tt) + r - wlo, min(lerp(rows[i0][0] + rows[i0][4], rows[i1][0] + rows[i1][4], tt) - r + whi, araw)) if not onfloor else max(lof - (over or 0.0) - wlo - (G['floorSplay']['awayM'] * tg ** G['floorSplay']['power'] if G.get('floorSplay') and sgn < 0 else 0.0), min(hif + (over or 0.0) + whi + (G['floorSplay']['awayM'] * tg ** G['floorSplay']['power'] if G.get('floorSplay') and sgn > 0 else 0.0), araw))) + sb   # take 50: on the floor a root that splays has floorSplay.awayM more room on the side away from the door, grown in by floorSplay.power of its run on the floor (the first form gave the whole room at the landing: the root sprang sideways there, 0.3 m above the paving, and stood as a curled crest)
                    kink = abs(noise.noise(Vector((sv, sn / G['kinkScaleM'], 8.8)))) * G['kinkM']
                    if slant: out, y = lerp(p0[0] + lift, p1[0], tt), lerp(p0[1], p1[1], tt) + lift              # slanting down over the inner corner, from the face onto the step
                    elif flat and i == n and not last: out, y = p1[0] + lift * 0.7, p1[1] + lift * 0.7            # round the edge
                    elif flat: out, y = max(p0[0] + lerp(0.0, seg, tt), (corners[j - 1][0] + lift) if j > 0 else -1e9), p0[1] + lift + kink * 0.5
                    else: out, y = p0[0] + lift + kink, max(lerp(p0[1], p1[1], tt), p1[1] + lift)
                    if KNE and onfloor: y += KNE['liftM'] * math.sin(math.pi * min(1.0, tg / KNE['arch01']))               # take 30: the knuckle
                    if slant and sag: bow = math.sin(math.pi * tt) * sag; out, y = out + (p0[0] + lift - out) * bow, y + (p1[1] + lift - y) * bow   # take 6: bowed (after the choice above, so that a slant without a sag stays as it was: mended in take 8), toward the corner of the face above and the step below, never into either
                    if slant and TT and TT.get('lie01'):                                                           # the gate's take 51, second form (seen beside S05: the roots over the tiers stood as arcs from edge to edge, a steep fall and then a long flat run to the next edge, where S05's lie on the tiers' faces and wrap their edges): by taut.lie01 a taut root lies on the stone between two edges: down the face under the upper edge and out over the step to the lower edge, at the same share of that longer way; the rounding after it bridges the inner corner; no number is drawn for it; shapes without the key are made as before
                        fall = p0[1] - p1[1]; u = tt * (fall + p1[0] - p0[0] - lift); lo2, ly2 = (p0[0] + lift, p0[1] + lift - u) if u <= fall else (p0[0] + lift + u - fall, p1[1] + lift); out, y = lerp(out, lo2, TT['lie01']), lerp(y, ly2, TT['lie01'])
                    span = ((lerp(rows[i0][0] - rows[i0][4], rows[i1][0] - rows[i1][4], tt), lerp(rows[i0][0] + rows[i0][4], rows[i1][0] + rows[i1][4], tt)) if TT and not onfloor else (lo, hi) if not onfloor else (lof - over, hif + over) if over is not None else (-1e9, 1e9)) if G.get('forks') else None   # the gate's take 19: how far along the front the stone reaches under this point (a limb that forks off keeps within it)
                    if span and TT and G.get('sideBow'): span = (span[0] + sb - (wlo if sgn < 0 else 0.0), span[1] + sb + (whi if sgn > 0 else 0.0))   # take 26: the limbs of a root that bows follow its bowed line, not the wall it left
                    pts.append([O[0] + Lw[0] * a + Tw[0] * out, y, O[2] + Lw[2] * a + Tw[2] * out]); radii.append(r); radu.append(ru); way.append((a, out, y, onfloor, span))
                    if onfloor: lies.append((a, out, r))
                s += seg
            RD = G.get('round')                                                                                     # the gate's take 11: a root bends over a step's edge in a round, not in a knee; shapes without the key are made as before, and no number is drawn for it
            if RD:
                nw = next((i for i, w in enumerate(way) if w[3]), len(way)); first = [(w[1], w[2]) for w in way[:nw]]; S = list(first)   # the root's way down the front, out and up, before it lies on the floor
                sm = lambda Q: [Q[0]] + [((Q[i - 1][0] + 2 * Q[i][0] + Q[i + 1][0]) / 4, (Q[i - 1][1] + 2 * Q[i][1] + Q[i + 1][1]) / 4) for i in range(1, len(Q) - 1)] + [Q[-1]] if len(Q) > 2 else Q
                for _ in range(RD['passes']): S = sm(S)
                D = [(max(f[0] - q[0], 0.0), max(f[1] - q[1], 0.0)) for f, q in zip(first, S)]; rp = RD['reachPts']    # where the rounding would cut into the stone, and by how much: the root is lifted off by that, over a reach, so that it stands off the edge as a bent root does
                E = [(max(d[0] for d in D[max(0, i - rp):i + rp + 1]), max(d[1] for d in D[max(0, i - rp):i + rp + 1])) for i in range(len(D))]
                for _ in range(RD['passes'] // 2): E = sm(E)
                for i in range(nw):                                                                                 # never lower and never farther in than the way it had: the stone lies down and in of every point of that way
                    out, y = max(S[i][0] + E[i][0], first[i][0]), max(S[i][1] + E[i][1], first[i][1]); pts[i] = [O[0] + Lw[0] * way[i][0] + Tw[0] * out, y, O[2] + Lw[2] * way[i][0] + Tw[2] * out]
            if CLG:                                                                                                 # take 36: the root's own way down, onto the named solid's face
                for i in range(next((i for i, w in enumerate(way) if w[3]), len(way))): pts[i] = clung(pts[i], radii[i])
            fp, fr = list(pts), list(radii); fru = list(radu)                                                                         # the root's whole way, before a smaller set thins its points: a limb that forks off follows it
            if every > 1: keep = sorted(set(range(0, len(pts), every)) | {len(pts) - 1}); pts = [pts[i] for i in keep]; radii = [radii[i] for i in keep]
            STOUT_STARTS.append((tuple(pts[0]), radii[0]))
            KN = G.get('knot'); kn = {'cords': rgk.choice(KN['cords']), 'cord01': rgk.uniform(*KN['cord01']), 'turnsPerM': rgk.uniform(*KN['turnsPerM']) * rgk.choice((-1, 1)), 'phase': rgk.uniform(0, 2 * math.pi), 'lump01': KN['lump01'], 'lumpM': KN['lumpM'], 'fromSides': KN['fromSides'], 'least01': KN['least01']} if rgk else None
            FL = G.get('flat')                                                                                      # the gate's take 12: pressed against the stone it lies on (off the stepped front: up and out of it); shapes without the key are made as before
            tube(sh_s, floor_kept(pts, radii), radii, ss, G['tileM'], both=True, tone=False, knot=kn, flat={'off': Vector((Tw[0], 1.0, Tw[2])).normalized(), 'wide01': FL['wide01'], 'thin01': FL['thin01']} if FL else None, bark=BKs); facts['stout'] = facts.get('stout', 0) + 1
            if TW and TW.get('onRoot'): sprout(fp, fr, [w[0] for w in way], [w[4] for w in way], [w[3] for w in way], 0, TW['onRoot'])   # take 38: thin roots off the root's own lower way
            facts['stoutLongestM'] = max(facts.get('stoutLongestM', 0.0), round(sum(math.dist(a, b) for a, b in zip(pts, pts[1:])), 2))
            FK = G.get('forks')                                                                                     # the gate's take 19 (the lead's note n3044 of Dec 5, 2026: the roots read as smooth tubes): a root is no hose of one width: on its way down it parts into thinner limbs that leave it sideways, come down beside it over the same stone, cross their neighbours and thin to a tip; drawn from a seed of their own, so that no root moves for them; shapes without the key are made as before
            for _ in range(rgf.randint(*FK['count']) if FK else 0):
                nfl = next((i for i, w in enumerate(way) if w[3]), len(way)); f0 = max(1, min(len(fp) - 4, round(rgf.uniform(*FK['from01']) * (nfl - 1)))); side = rgf.choice((-1, 1)) * rgf.uniform(*FK['spreadM']); svf = rgf.uniform(0, 1000); rk = rgf.uniform(*FK['radius01'])
                knf = {'cords': rgf.choice(KN['cords']), 'cord01': rgf.uniform(*KN['cord01']), 'turnsPerM': rgf.uniform(*KN['turnsPerM']) * rgf.choice((-1, 1)), 'phase': rgf.uniform(0, 2 * math.pi), 'lump01': KN['lump01'], 'lumpM': KN['lumpM'], 'fromSides': KN['fromSides'], 'least01': KN['least01']} if KN else None
                cp, cr, ca, cs, cf = [], [], [], [], []; run = 0.0; offv = Vector((Tw[0], 1.0, Tw[2])).normalized()
                AWk = FK.get('away') if rga is not None else None                                                   # the gate's take 32 (seen beside S05: the great root at the right jamb kept one width to the paving, its limbs lying against it inside the jamb's width, where S05's parts into a fan of limbs from half its height): a limb may part to the side away from the door (away.share01 of the limbs) and leave the stone's span on that side by away.overM, grown in by away.power of its way, so that the limbs fan out beside the jamb and come down to the floor apart; never nearer the door than before; shapes without the key are made as before
                if AWk and rga.random() < AWk['share01']: side = sgn * abs(side)
                # the gate's take 37 (seen at twice the frame's size: a limb began on its root as a sawn stub, its flat start standing out of the root's side): a limb may start thin, forks.start01 of its thickness, and come to its thickness over its first forks.startPts points, so that it grows out of the root from inside it; no number is drawn for it; shapes without the keys are made as before
                pwf = rgb.uniform(*FK['powerRange']) if rgb is not None else FK['power']                           # the gate's take 34 (seen beside S05: the limbs of the great root came down as straight spokes of one bend): each limb sweeps out by a power of its own (forks.powerRange): one leaves the root early and comes down plumb beside it, another keeps to it and sweeps out late, so that they bend, differ and cross; the bound on the side away from the door grows in by the smaller of its own power and the limb's; shapes without the key are made as before
                iend = len(fp) - 1 if rgl is None else max(f0 + 3, min(len(fp) - 1, nfl - 1 + round(rgl.uniform(*FK['floorM']) / G['stepM'])))
                for i in range(f0, iend + 1):
                    t = (i - f0) / (iend - f0); run += math.dist(fp[i], fp[i - 1]) if i > f0 else 0.0
                    r = (fru[f0] if FK.get('ownTaper') else fr[i]) * rk * lerp(1.0, FK['tip01'], t) * (lerp(FK['start01'], 1.0, min(1.0, (i - f0) / FK['startPts'])) if FK.get('start01') else 1.0); da = side * t ** pwf + (noise.noise(Vector((svf, run / FK['windScaleM'], 1.3))) - noise.noise(Vector((svf, 0.0, 1.3)))) * FK['windM']
                    ex = AWk['overM'] * t ** (min(AWk.get('power', 1.0), pwf) if rgb is not None else AWk.get('power', 1.0)) if AWk else 0.0; slo = way[i][4][0] - (ex if AWk and sgn < 0 else 0.0); shi = way[i][4][1] + (ex if AWk and sgn > 0 else 0.0)
                    a = max(slo + r, min(shi - r, way[i][0] + da)) if shi - slo > 2 * r else way[i][0]
                    d = (Vector(fp[min(i + 1, len(fp) - 1)]) - Vector(fp[max(i - 1, 0)])).normalized(); nf = offv - d * offv.dot(d); nf = nf.normalized() if nf.length > 1e-6 else Vector((0, 0, 0))   # off the stone, as the pressed ring has it: the thinner limb lies as close to the stone as the root it left
                    q = Vector(fp[i]) + Vector((Lw[0], 0.0, Lw[2])) * (a - way[i][0]) - nf * (fr[i] - r) * G['proud01'] * min(1.0, t * 6); cp.append(clung([q.x, q.y, q.z], r, True) if CLG and not way[i][3] else [q.x, q.y, q.z]); cr.append(r); ca.append(a); cs.append((slo, shi)); cf.append(way[i][3])
                if TW: sprout(cp, cr, ca, cs, cf, 0)                                                              # take 38: each limb bears thin roots, and those hair roots
                if every > 1: keep = sorted(set(range(0, len(cp), every)) | {len(cp) - 1}); cp = [cp[i] for i in keep]; cr = [cr[i] for i in keep]
                cp, cr = draped(cp, cr)
                tube(sh_s, floor_kept(cp, cr), cr, max(4, sides_for(max(cr)) if FK.get('sidesByRadius') else ss), G['tileM'], both=True, tone=False, knot=knf, flat={'off': offv, 'wide01': FL['wide01'], 'thin01': FL['thin01']} if FL else None, bark=BKs); facts['stoutForks'] = facts.get('stoutForks', 0) + 1
            for _ in range(rge.randint(*G['ends']['count']) if rge is not None and len(lies) > 2 else 0):         # take 4: on the floor a stout root parts into thin ends that run on, spreading
                E = G['ends']; a1, o1, r1 = lies[rge.randint(0, max(0, round(len(lies) * E['from01']) - 1))]; re = r1 * E['radius01']; length = rge.uniform(*E['lengthM']); side = rge.choice((-1, 1)) * rge.uniform(*E['spreadM']); sve = rge.uniform(0, 1000)
                # The gate's take 22: where the shapes name a thing the ends keep away from (ends.awayFrom, with ends.overM), every end parts to the side away from that
                # thing's middle and may run past the chain's walls on that side by overM: the great root's foot fans over the paving beside the door (S05) and none of
                # its ends turns into the door's opening. The same draws as before: no other end moves. Without the key as before.
                e_lo, e_hi = (lof - over, hif + over) if over is not None else (-1e9, 1e9)
                if E.get('awayFrom'):
                    c3 = solids[E['awayFrom']]['centre']; sgn = -1 if (c3[0] - O[0]) * Lw[0] + (c3[2] - O[2]) * Lw[2] > (lof + hif) / 2 else 1; side = sgn * abs(side)
                    e_lo, e_hi = (e_lo - E['overM'], e_hi) if sgn < 0 else (e_lo, e_hi + E['overM'])
                ne = max(3, round(length / G['stepM'])); ep, er = [], []; w0 = noise.noise(Vector((sve, 0.0, 1.3)))
                for i in range(ne + 1):
                    t = i / ne; r = re * lerp(1.0, E['tip01'], t); a = a1 + side * t ** E.get('power', 1) + (noise.noise(Vector((sve, length * t / E.get('windScaleM', G['windScaleM']), 1.3))) - w0) * E.get('windM', G['windM'])   # the gate's take 23: an end may sweep to its side by a power of its way (ends.power) and wind by its own numbers (ends.windM, ends.windScaleM); without the keys as before
                    if over is not None: a = max(e_lo, min(e_hi, a))
                    out = min(o1 + length * t * E['out01'], far - r); ep.append([O[0] + Lw[0] * a + Tw[0] * out, rows[-1][3] + r * G['proud01'], O[2] + Lw[2] * a + Tw[2] * out]); er.append(r)
                if every > 1: keep = sorted(set(range(0, len(ep), every)) | {len(ep) - 1}); ep = [ep[i] for i in keep]; er = [er[i] for i in keep]
                tube(sh_s, floor_kept(ep, er), er, ss, G['tileM'], both=True, tone=False, bark=BKs); facts['stoutEnds'] = facts.get('stoutEnds', 0) + 1
    JR = K.get('jointRoots')                                                                                        # the gate's take 39 (the lead's note n3047 of Dec 6, 2026, line 1: S05's roots "wrap the tier edges and press into the joints"; the stout roots touch only the outer edge of each step): thin roots that come down a chain of walls in the joints of its stones as they are laid (WALL_STONES): down an upright joint to the bed under the course, along that bed to an upright joint of the course below, and so on to the wall's foot; there out over the ledge of the wall below, over its edge and on down its joints. Half sunk in the joint (proud01 of their radius off the face). A root may end on its way (endShare01 at each bed) and may send a thinner one the other way along a bed (forkShare01, fork01). Drawn from a seed of their own; for walls that stand unturned, their faces along x. Shapes without the key are made as before
    for row in (JR['rows'] if JR else []):
        rj = rng_for('wallGrowth:jointRoots:' + row['chain'][0] + row.get('seed', '')); sh_j = shape(part, slug(JR['material'])); walls = [(solids[n2], sorted(WALL_STONES.get(n2, []), key=lambda b: (-b[0][1], b[0][0]))) for n2 in row['chain']]
        if any(not st or s2.get('turn_y_deg', 0) for s2, st in walls): continue
        def joints_of(course): cs = sorted(course, key=lambda b: b[0][0]); return [(a[1][0] + b[0][0]) / 2 for a, b in zip(cs, cs[1:])]   # the upright joints of a course: the middle of each gap between two of its stones
        def face_at(wi, x, y):
            """The seen face of wall wi of the chain at (x, y), as its stones are laid: the least proud face of the stones within bedM of the point (a root in a joint lies no further out than the stone that stands back most there); the solid's own face where no stone is near."""
            s2, st = walls[wi]; sg = st[0][3]; got = [sg * (b[1][2] if sg > 0 else b[0][2]) for b in st if b[0][0] - JR['bedM'] <= x <= b[1][0] + JR['bedM'] and b[0][1] - JR['bedM'] <= y <= b[1][1] + JR['bedM']]
            return sg * min(got) if got else s2['centre'][2] + sg * s2['size'][2] / 2
        def down(wi, x, y_top, r0, pts, depth, fresh=True):
            """The way of one root from (x, y_top) on wall wi of the chain to where it ends: points [x, y, z] appended to pts. True where it reached the chain's foot."""
            s2, st = walls[wi]; sg = st[0][3]; face = s2['centre'][2] + sg * s2['size'][2] / 2; z = face + sg * r0 * JR['proud01']; foot_y = s2['centre'][1] - s2['size'][1] / 2; y = y_top
            while True:
                course = [b for b in st if b[0][1] - 1e-6 <= y - 1e-3 <= b[1][1] + JR['bedM']]                     # the stones of the course the root stands in
                if not course: break
                joints = joints_of(course); bed = min(b[0][1] for b in course)
                near = [q for q in joints if abs(q - x) <= JR['runM']]
                if not near: break
                xj = min(near, key=lambda q: abs(q - x)) if fresh or rj.random() < 0.5 else rj.choice(near)
                fresh = False
                if pts and abs(xj - x) > 1e-6: pts.append([xj, y, z, wi])                                           # along the bed to the upright joint
                elif not pts: pts.append([xj, y, z, wi])
                x = xj; y = max(bed, foot_y); pts.append([x, y, z, wi])                                                 # down the upright joint to the bed under the course
                if FKj and depth == 0 and rj.random() < JR['forkShare01']: forks.append((wi, x + rj.choice((-1, 1)) * rj.uniform(0.05, JR['runM'] * 0.5), y, [x, y, z, wi]))
                if y <= foot_y + 1e-6: break
                if rj.random() < JR['endShare01']: return False
            if y > foot_y + 1e-6: return False
            if wi + 1 >= len(walls): return True
            s3 = walls[wi + 1][0]; face3 = s3['centre'][2] + sg * s3['size'][2] / 2; top3 = s3['centre'][1] + s3['size'][1] / 2; lift = r0 * JR['proud01']
            if abs(top3 - foot_y) > 0.05 or (face3 - face) * sg <= 0 or not (s3['centre'][0] - s3['size'][0] / 2 + r0 < x < s3['centre'][0] + s3['size'][0] / 2 - r0): return True   # no ledge under it here: it ends at the wall's foot
            st3 = walls[wi + 1][1]; top_course = [b for b in st3 if b[1][1] >= max(c[1][1] for c in st3) - JR['bedM']]; near3 = [q for q in joints_of(top_course) if abs(q - x) <= JR['runM']]; x3 = min(near3, key=lambda q: abs(q - x)) if near3 else x
            pts[-1][1] = top3 + lift; pts[-1][3] = None; pts.append([x3, top3 + lift, face3 - sg * lift, None]); pts.append([x3, top3 + lift * 0.7, face3 + sg * lift * 0.7, None])   # out over the ledge, slanting to the upright joint it goes down next, and round the edge there
            return down(wi + 1, x3, top3 - lift, r0, pts, depth + 1 if depth else 0)
        def lay(path, r0):
            """A way of corners laid as a root: points every stepM, each corner in the face cut round (cornerM), a wobble by a noise of the place, thinner to its end."""
            if len(path) < 2: return 0
            fine = [path[0]]
            for p0, p1 in zip(path, path[1:]):
                n = max(1, round(math.dist(p0[:3], p1[:3]) / JR['stepM'])); fine += [[lerp(p0[i], p1[i], k / n) for i in range(3)] + [p1[3] if p0[3] == p1[3] or k == n else None] for k in range(1, n + 1)]
            fine = [[q[0], q[1], q[2] if q[3] is None else face_at(q[3], q[0], q[1]) + walls[q[3]][1][0][3] * r0 * JR['proud01']] for q in fine]   # on a wall: on the face of the stones as laid there
            for _ in range(JR['roundPasses']): fine = [fine[0]] + [[fine[i][0] * 0.5 + (fine[i - 1][0] + fine[i + 1][0]) * 0.25, fine[i][1] * 0.5 + (fine[i - 1][1] + fine[i + 1][1]) * 0.25, fine[i][2] * 0.5 + (fine[i - 1][2] + fine[i + 1][2]) * 0.25] for i in range(1, len(fine) - 1)] + [fine[-1]]   # the corners cut round, and the steps in depth from stone to stone with them
            total = sum(math.dist(a, b) for a, b in zip(fine, fine[1:])); run = 0.0; out, rad = [], []
            for i, q in enumerate(fine):
                if i: run += math.dist(q, fine[i - 1])
                w = JR['wobbleM'] * min(1.0, run / 0.2); out.append([q[0] + w * noise.noise(Vector((q[0] / JR['wobbleScaleM'], q[1] / JR['wobbleScaleM'], 3.3))), q[1] + w * noise.noise(Vector((q[0] / JR['wobbleScaleM'] + 17.0, q[1] / JR['wobbleScaleM'], 6.1))), q[2]]); rad.append(r0 * lerp(1.0, JR['tip01'], run / total if total > 0 else 1.0))
            if every > 1: keep = sorted(set(range(0, len(out), every)) | {len(out) - 1}); out = [out[i] for i in keep]; rad = [rad[i] for i in keep]
            if len(out) < 3: return 0
            tube(sh_j, out, rad, max(3, round(JR['sides'] * TIER.get('treeSides01', 1))), JR['tileM'], both=True, tone=False); return total
        FKj = JR.get('forkShare01'); s1 = walls[0][0]
        for _ in range(row['count']):
            r0 = rj.uniform(*JR['radiusM']); x0 = rj.uniform(s1['centre'][0] - s1['size'][0] / 2 + 0.1, s1['centre'][0] + s1['size'][0] / 2 - 0.1); forks = []; path = []
            down(0, x0, s1['centre'][1] + s1['size'][1] / 2, r0, path, 0); got = lay(path, r0)
            if got: facts['jointRoots'] = facts.get('jointRoots', 0) + 1; facts['jointRootsLongestM'] = max(facts.get('jointRootsLongestM', 0.0), round(got, 2))
            for wi, xf, yf, at in (forks if got else []):
                fpath = [list(at), [xf, yf, at[2], at[3]]]; down(wi, xf, yf, r0 * JR['fork01'], fpath, 1)
                if lay(fpath, r0 * JR['fork01']): facts['jointForks'] = facts.get('jointForks', 0) + 1
    return facts

def build_top_roots():
    """The roof tree's stout roots over the temple top (the lead's note n3030 of Dec 5, 2026, 11:45 AM MT, point 2: the gate's stout roots are this builder's to remake;
    S05: warm brown twisted roots that grip the stone). Each root leaves the trunk as a buttress, thick, falls steeply at first and lies out over the stone it meets
    (never into it: its middle line stands its radius, less `sunk01` of it, over the highest top it reaches of the blocks named in `over`, rounded over each block's edge;
    before the front face of each block named in `before`, which stands higher than it comes), winding, cords wound round it.
    The first ones come down to where the stout roots of the wall growth begin (STOUT_STARTS) and end there as thick as those begin, so that the eye reads one root
    from the trunk to the floor; `more` others end as tips on the tops named in `endOn`. Made only where the run asks for it (--top-roots 1): the file is handed in
    beside the unit's older dressing, not among the stone's set. No thing of the layout, no stop; every point over the tops it lies on."""
    K = SH['topRoots']; solids = {s['name']: s for s in AREA['solids']}; tree = solids[K['tree']]; c = tree['centre']; Rt = tree['size'][0] / 2; foot = c[1] - tree['size'][1] / 2
    blocks = [box_of(solids[n2]) for n2 in K['over']]; walls = [box_of(solids[n2]) for n2 in K['before']]; part = f'{UNIT}.{slug(K["name"])}'; sh = shape(part, slug(K['material'])); ss = max(4, round(K['sides'] * TIER.get('treeSides01', 1)))
    facts = {'toTheStout': 0, 'more': 0, 'longestM': 0.0, 'lowestM': None}
    def top_at(x, z, r):
        reach = max(r, K['bridgeM']); best = None
        for lo, hi in blocks:
            d = math.hypot(max(lo[0] - x, 0, x - hi[0]), max(lo[2] - z, 0, z - hi[2]))
            if d < reach: y = hi[1] + r * math.sqrt(1 - (d / reach) ** 2); best = y if best is None else max(best, y)
        return best
    def one(rng, rgk, E, re, tip):
        a = math.atan2(E[2] - c[2], E[0] - c[0]) + rng.uniform(-K['startSpreadRad'], K['startSpreadRad']); rs = rng.uniform(*K['radiusM'])
        if K.get('mostOfEnd'): rs = min(rs, re * K['mostOfEnd'])                                                # the gate's take 17: a root that leads to a thin root is itself thin where it leaves the trunk, at most so many times its end's thickness (an absent key: as thick as drawn, as before)
        S = Vector((c[0] + Rt * K['startOfRadius'] * math.cos(a), foot + rng.uniform(*K['leaveTrunkM']), c[2] + Rt * K['startOfRadius'] * math.sin(a))); E = Vector(E)
        flat = Vector((E.x - S.x, 0, E.z - S.z)); L = flat.length; side = Vector((-flat.z, 0, flat.x)).normalized(); bow = rng.uniform(*K['bowM']) * rng.choice((-1, 1)); sv = rng.uniform(0, 1000)
        fall = rng.uniform(*K['fallPower']); n = max(8, round(L / K['stepM'])); pts, radii = [], []
        for i in range(n + 1):
            t = i / n; p = S.lerp(E, t) + side * (bow * 4 * t * (1 - t) + K['windM'] * noise.noise(Vector((sv, t * L / K['windScaleM'], 1.3))) * math.sin(math.pi * t))
            r = re + (rs - re) * (1 - t) ** K['flarePower'] + (K['buttress']['addM'] * max(0.0, 1 - t * L / K['buttress']['overM']) ** K['buttress']['power'] if K.get('buttress') else 0.0); free = E.y + (S.y - E.y) * (1 - t) ** fall   # the top roots' take 4: a buttress: so much thicker where the root leaves the trunk, gone within overM along its way, so that the roots stand together as a flared foot (no number is drawn for it; shapes without the key are made as before)
            for lo, hi in walls:                                                                                   # a block that stands higher than the root comes: the root passes before its front face, lying against it, and does not climb it
                if i < n and lo[0] - r < p.x < hi[0] + r and p.z < hi[2] + r * (1 - K['sunk01']) and free - r < hi[1]: p.z = hi[2] + r * (1 - K['sunk01'])
            g = top_at(p.x, p.z, r)
            pts.append(Vector((p.x, free if g is None else max(free, g - K['sunk01'] * r), p.z))); radii.append(r)
        for _ in range(K['smooth']): pts = [pts[0]] + [(pts[i - 1] + pts[i] * 2 + pts[i + 1]) / 4 for i in range(1, len(pts) - 1)] + [pts[-1]]
        for i, p in enumerate(pts):                                                                                # after the smoothing no point lies lower on the stone than it may
            g = top_at(p.x, p.z, radii[i])
            if g is not None and 0 < i < len(pts) - 1: p.y = max(p.y, g - K['sunk01'] * radii[i])
        RD = K.get('round')                                                                                        # take 2: the root bends over each edge and into each step's foot in a round, not in a knee (a knee folds a thick tube); never lower and never farther back than the way it had, so the stone stays under and behind it
        if RD:
            first = [(p.y, p.z) for p in pts]; S = list(first)
            sm = lambda Q: [Q[0]] + [((Q[i - 1][0] + 2 * Q[i][0] + Q[i + 1][0]) / 4, (Q[i - 1][1] + 2 * Q[i][1] + Q[i + 1][1]) / 4) for i in range(1, len(Q) - 1)] + [Q[-1]]
            for _ in range(RD['passes']): S = sm(S)
            D = [(max(f[0] - q[0], 0.0), max(f[1] - q[1], 0.0)) for f, q in zip(first, S)]; rp = RD['reachPts']
            E2 = [(max(d[0] for d in D[max(0, i - rp):i + rp + 1]), max(d[1] for d in D[max(0, i - rp):i + rp + 1])) for i in range(len(D))]
            for _ in range(RD['passes'] // 2): E2 = sm(E2)
            for i, p in enumerate(pts):
                if 0 < i < len(pts) - 1: p.y = max(S[i][0] + E2[i][0], first[i][0]); p.z = max(S[i][1] + E2[i][1], first[i][1])
                g = top_at(p.x, p.z, radii[i])
                if g is not None and 0 < i < len(pts) - 1: p.y = max(p.y, g - K['sunk01'] * radii[i])
        if tip: radii = [r * lerp(1.0, K['tip01'], max(0.0, (i / n - K['tipFrom01']) / (1 - K['tipFrom01']))) for i, r in enumerate(radii)]
        KN = K['knot']; kn = {'cords': rgk.choice(KN['cords']), 'cord01': rgk.uniform(*KN['cord01']), 'turnsPerM': rgk.uniform(*KN['turnsPerM']) * rgk.choice((-1, 1)), 'phase': rgk.uniform(0, 2 * math.pi), 'lump01': KN['lump01'], 'lumpM': KN['lumpM'], 'fromSides': KN['fromSides'], 'least01': KN['least01']}
        tube(sh, [tuple(p) for p in pts], radii, ss, K['tileM'], both=True, tone=False, knot=kn, bark={**SH['wallGrowth']['bark'], 'tipM': 0, **K.get('barkOver', {})} if K.get('bark') else None)   # take 15: the bark of the wall's stout roots, in the shape, on the roots they come from; no pointed tip: a root of the top ends where a root of the wall begins
        facts['longestM'] = max(facts['longestM'], round(sum((a2 - b2).length for a2, b2 in zip(pts, pts[1:])), 2)); low = round(min(p.y - r for p, r in zip(pts, radii)), 3); facts['lowestM'] = low if facts['lowestM'] is None else min(facts['lowestM'], low)
    rng = rng_for('topRoots'); rgk = rng_for('topRoots:knot')
    for E, re in STOUT_STARTS: one(rng, rgk, E, re, False); facts['toTheStout'] += 1
    ends = [box_of(solids[n2]) for n2 in K['endOn']]
    for k2 in range(K['more']):                                                                                    # the others: each top named in `endOn` in its turn, so that both sides of the door wear them
        lo, hi = ends[k2 % len(ends)]; r = rng.uniform(*K['moreRadiusM']); x = rng.uniform(lo[0] + K['insideM'], hi[0] - K['insideM']); z = rng.uniform(max(lo[2] + K['insideM'], hi[2] - K['fromFrontM'][1]), hi[2] - K['fromFrontM'][0])
        one(rng, rgk, (x, hi[1] + r * (1 - K['sunk01']), z), r, True); facts['more'] += 1
    MD = K.get('middle')                                                                                           # the top roots' take 5: roots down the middle, from the trunk onto one top named in `on`, ending there as tips; drawn after all the others from seeds of their own, so that every other root keeps its way (shapes without the key are made as before)
    if MD:
        rgm = rng_for('topRoots:middle'); rgmk = rng_for('topRoots:middle:knot'); rge = rng_for('topRoots:middle:edge'); lo, hi = box_of(solids[MD['on']])
        for _ in range(MD['count']):
            r = rgm.uniform(*MD['radiusM']); x = (lo[0] + hi[0]) / 2 + rgm.uniform(-MD['halfAcrossM'], MD['halfAcrossM']); z = rgm.uniform(hi[2] - MD['fromFrontM'][1], hi[2] - MD['fromFrontM'][0])
            E = (x, hi[1] + r * (1 - K['sunk01']), z)
            if MD.get('overEdge') and rge.random() < MD['overEdge']['share01']: E = (x, hi[1] - rge.uniform(*MD['overEdge']['downM']), hi[2] + r + MD['overEdge']['offFaceM']); facts['overTheEdge'] = facts.get('overTheEdge', 0) + 1   # the top roots' take 6: some of the middle roots run on over the top's front edge and hang down before its face, drawn from a seed of their own (shapes without the key are made as before)
            one(rgm, rgmk, E, r, True); facts['middle'] = facts.get('middle', 0) + 1
    return facts

def build_clasp_roots():
    """Roots that clasp a standing pier, as dressing (the lead's note n2620, point 3: roots down the wall; S12's right pier). Each starts on the pier's top, comes over
    its edge and winds down round its four faces, standing off the stone, to the floor, and runs a short way out over it. Lying on the layout's solid, no solid itself,
    no state, no cut, no stop of the body; none nearer to the walker's way than offWayM. The same roots in every set."""
    facts = {}; solids = {s['name']: s for s in AREA['solids']}; way = [q['p'] for q in AREA['path']]; every = TIER.get('treeRootEveryPoint', 1)
    def near_way(x, z, d):
        for a, b in zip(way, way[1:]):
            L2 = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2; t = 0.0 if L2 == 0 else max(0.0, min(1.0, ((x - a[0]) * (b[0] - a[0]) + (z - a[2]) * (b[2] - a[2])) / L2))
            if math.hypot(x - (a[0] + t * (b[0] - a[0])), z - (a[2] + t * (b[2] - a[2]))) < d: return True
        return False
    for K in SH['claspRoots']:
        s = solids[K['on']]; c = s['centre']; hx, hy, hz = (v / 2 for v in s['size']); top = c[1] + hy; pav = solids[K['within']]; foot = pav['centre'][1] + pav['size'][1] / 2
        part = f'{UNIT}.{slug(K["name"])}'; sh = shape(part, slug(K['material'])); rng = rng_for('claspRoots:' + K['on']); DRESSING.append({'part': part, 'name': K['name'], 'at': K['on'], 'clearOf': K['clearOf']})
        sides = max(4, round(K['sides'] * TIER.get('treeSides01', 1))); made = 0; longest = 0.0; fingers = 0; rgf = rng_for('claspRoots:' + K['on'] + ':fingers')   # the thin ends draw from a seed of their own
        SK = K.get('strands'); rgs = rng_for('claspRoots:' + K['on'] + ':strands') if SK else None; strands = 0                                  # take 3: a root parts into strands on its way down, from a seed of their own
        def skin(a): return 1.0 / max(abs(math.cos(a)) / hx, abs(math.sin(a)) / hz)                                    # the pier's face, from its middle line, at an angle
        for _ in range(K['count']):
            r0 = rng.uniform(*K['radiusM']); a0 = rng.uniform(0, 2 * math.pi); turn = rng.choice((-1, 1)) * rng.uniform(*K['turnRadPerM']); sv = rng.uniform(0, 1000); lg = rng.uniform(*K['groundM'])
            pts, radii = [], []; n = max(3, round((top - foot) / K['stepM']))
            pts.append([c[0] + math.cos(a0) * skin(a0) * 0.45, top + r0 * 0.6, c[2] + math.sin(a0) * skin(a0) * 0.45]); radii.append(r0 * K['top01'])
            for i in range(n + 1):
                t = i / n; y = top - (top - foot) * t; a = a0 + turn * (top - y) + K['swayRad'] * noise.noise(Vector((sv, y / K['swayScaleM'], 2.2)))
                r = r0 * lerp(K['top01'], 1.0, min(1.0, t * 3)) * ((1.0 + K['knots']['amp01'] * noise.noise(Vector((sv + 9.1, y / K['knots']['scaleM'], 4.4)))) if K.get('knots') else 1.0)   # take 5: knots, the root thicker and thinner along its way; only where the key stands
                d = skin(a) + r * K['proud01'] + (K['flareM'] * max(0.0, 1 - (y - foot) / K['flareOverM']) ** 2)
                if K.get('roundTop') and i == 0: pts.append([c[0] + math.cos(a) * (skin(a) - r * 0.9), top + r * 0.85, c[2] + math.sin(a) * (skin(a) - r * 0.9)]); radii.append(r); d = skin(a) + r * K['proud01'] * 0.45   # take 3: over the top's edge in a round, not a square knee
                pts.append([c[0] + math.cos(a) * d, max(y, foot + r * K['sunk01']) + (r * (0.55 if K.get('roundTop') else 1.0) if i == 0 else 0.0), c[2] + math.sin(a) * d]); radii.append(r)
            run = 0.0; x, z = pts[-1][0], pts[-1][2]; xf, zf, af = x, z, a                                          # where the root comes to the ground
            while run < lg:
                run += K['stepM']; phi = a + K['turnRad'] * noise.noise(Vector((sv + 5.5, run / K['turnScaleM'], 1.7))); x += math.cos(phi) * K['stepM']; z += math.sin(phi) * K['stepM']; r = r0 * lerp(1.0, K['tip01'], run / lg)
                if near_way(x, z, K['offWayM'] + r) or math.hypot(x - pav['centre'][0], z - pav['centre'][2]) > pav['size'][0] / 2 - K['insideM']: break
                pts.append([x, foot + r * K['sunk01'], z]); radii.append(r)
            if every > 1: keep = sorted(set(range(0, len(pts), every)) | {len(pts) - 1}); pts = [pts[i] for i in keep]; radii = [radii[i] for i in keep]
            tube(sh, pts, radii, sides, K['tileM'], both=True, tone=False, bark={**SH['wallGrowth']['bark'], 'tipM': 0, **K.get('barkOver', {})} if K.get('bark') else None); made += 1; longest = max(longest, round(sum(math.dist(p, q) for p, q in zip(pts, pts[1:])), 2))
            for k in range(rgs.randint(*SK['count']) if SK and r0 >= SK['minRadiusM'] else 0):                       # take 3: strands that leave the root part way down, wind about it and each run out over the floor
                m = max(2, k + 1); f = rgs.uniform(*SK['from01']); ys = top - (top - foot) * f; svs = rgs.uniform(0, 1000); side = rgs.choice((-1, 1)) * rgs.uniform(0.35, 1.0); r1 = r0 * SK['radius01']; lgs = rgs.uniform(*SK['groundM']); sp, sr = [], []
                ns = max(3, round((ys - foot) / K['stepM']))
                for i in range(ns + 1):
                    y = ys - (ys - foot) * i / ns; am = a0 + turn * (top - y) + K['swayRad'] * noise.noise(Vector((sv, y / K['swayScaleM'], 2.2))); ramp = min(1.0, (ys - y) / SK['partOverM'])
                    a = am + ramp * SK['spreadM'] * (side + 1.4 * noise.noise(Vector((svs, y / SK['windScaleM'], 3.1)))) / skin(am)
                    d = skin(a) + r1 * (K['proud01'] + ramp * SK['over01'] * (k % 2)) + (K['flareM'] * max(0.0, 1 - (y - foot) / K['flareOverM']) ** 2)
                    sp.append([c[0] + math.cos(a) * d, max(y, foot + r1 * K['sunk01']), c[2] + math.sin(a) * d]); sr.append(r1 * lerp(0.6, 1.0, ramp))
                run = 0.0; x, z = sp[-1][0], sp[-1][2]
                while run < lgs:
                    run += K['stepM']; phi = a + K['turnRad'] * noise.noise(Vector((svs + 5.5, run / K['turnScaleM'], 1.7))); x += math.cos(phi) * K['stepM']; z += math.sin(phi) * K['stepM']; r = r1 * lerp(1.0, SK['tip01'], run / lgs)
                    if near_way(x, z, K['offWayM'] + r) or math.hypot(x - pav['centre'][0], z - pav['centre'][2]) > pav['size'][0] / 2 - K['insideM']: break
                    sp.append([x, foot + r * K['sunk01'], z]); sr.append(r)
                if every > 1: keep = sorted(set(range(0, len(sp), every)) | {len(sp) - 1}); sp = [sp[i] for i in keep]; sr = [sr[i] for i in keep]
                tube(sh, sp, sr, sides, K['tileM'], both=True, tone=False); strands += 1
            for _ in range(rgf.randint(*K['fingers']['count']) if 'fingers' in K else 0):                            # take 2: at the pier's foot a root parts into thin ends that spread over the floor
                F = K['fingers']; phi0 = af + rgf.uniform(-F['spreadRad'], F['spreadRad']); svf = rgf.uniform(0, 1000); lf = rgf.uniform(*F['lengthM']); r1 = r0 * F['radius01']; fx, fz = xf, zf; fp, fr = [[xf, foot + r1 * K['sunk01'], zf]], [r1]; run = 0.0
                while run < lf:
                    run += K['stepM']; phi = phi0 + K['turnRad'] * noise.noise(Vector((svf, run / K['turnScaleM'], 1.7))); fx += math.cos(phi) * K['stepM']; fz += math.sin(phi) * K['stepM']; r = r1 * lerp(1.0, F['tip01'], run / lf)
                    if near_way(fx, fz, K['offWayM'] + r) or math.hypot(fx - pav['centre'][0], fz - pav['centre'][2]) > pav['size'][0] / 2 - K['insideM']: break
                    fp.append([fx, foot + r * K['sunk01'], fz]); fr.append(r)
                if len(fp) < 3: continue
                if every > 1: keep = sorted(set(range(0, len(fp), every)) | {len(fp) - 1}); fp = [fp[i] for i in keep]; fr = [fr[i] for i in keep]
                tube(sh, fp, fr, sides, K['tileM'], both=True, tone=False); fingers += 1
        facts[K['on']] = {'roots': made, 'longestM': longest, 'fingers': fingers}
        if SK: facts[K['on']]['strands'] = strands
    return facts

def build_cut_vines():
    """The vines and roots that hang over a door and are cut by the walker (kit/03-METHOD.md, The hands and the tools, Using: made by script in short lengths, so
    that each parts at the cut, and the cut pieces fall). One thing of the layout, two files of it: `whole`, every strand as it hangs, and `cut`, the same
    strands in pieces, each piece a node of its own: the stub of strand k that still hangs (`hang-<k>`, it swings about the point it hangs from and comes to
    rest) and the lengths below the cut (`fall-<k>`, with a letter after it where there is more than one: each drops on its foot and topples to where it
    lies on the floor). The page draws the whole file before the cut, the nodes of the cut file while they move, the cut file after (src/scenes/gate/).
    A strand hangs from the underside of the stone over it, inside the thing's box; the walk's solid stays the layout's box."""
    K = SH['cutVines']; solids = {s['name']: s for s in AREA['solids']}; thing = solids[K['thing']]; lo, hi = box_of(thing); part = f'{UNIT}.{slug(K["thing"])}'
    whole, cut = part + '#' + K['pieces']['whole'], part + '#' + K['pieces']['cut']
    over = [box_of(s) for s in AREA['solids'] if s is not thing and s['kind'] in K['hangsFromKinds']]; floors = [box_of(s) for s in AREA['solids'] if s['kind'] in K.get('restOnKinds', ('floor',))]   # what a fallen length comes to lie on: the floors, and the kinds the shapes name beside them (an altar)
    inside = lambda b, x, z: b[0][0] <= x <= b[1][0] and b[0][2] <= z <= b[1][2]
    floor_at = lambda x, z: max(b[1][1] for b in floors if inside(b, x, z))
    rgl = rng_for('cutVines:lean') if any(kd.get('leanM') for kd in K['kinds']) else None                          # the heart's take 25: strands that lean and bow draw from a seed of their own; shapes without the key are made as before
    rng = rng_for('cutVines'); F, S = K['fall'], K['swing']; rest_lo = (lo[0] + F['restInM'], lo[2] + F['restInM']); rest_hi = (hi[0] + F['restBesideM'], hi[2] + F['restOutM'])
    facts = {'strands': 0, 'leaves': 0, 'nodes': 0, 'longestLengthM': 0.0, 'cutOverFloorM': [None, None], 'floorM': None}
    def disc(sh, at, r, sides, up, d=None):
        """The bare wood of a cut end: a small round face, a hair off the end it lies on. With `d` (take 48: the way's own direction at the cut) the face lies across the way, where the old one lay flat as a floor."""
        if d is not None:
            nrm = d * -up; u = nrm.cross(Vector((0, 1, 0))); u = (u if u.length > 1e-6 else nrm.cross(Vector((1, 0, 0)))).normalized(); v = nrm.cross(u); c = Vector(at) + nrm * K['cutFaceOffM']
            ring = [c + (u * math.cos(2 * math.pi * i / sides) + v * math.sin(2 * math.pi * i / sides)) * r for i in range(sides)]
            sh.add([tuple(c)] + [tuple(q) for q in ring], [[0, 1 + i, 1 + (i + 1) % sides] for i in range(sides)], [(0.5, 0.5)] + [(0.5 + 0.5 * math.cos(2 * math.pi * i / sides), 0.5 + 0.5 * math.sin(2 * math.pi * i / sides)) for i in range(sides)]); return
        c = (at[0], at[1] + up * K['cutFaceOffM'], at[2]); ring = [(c[0] + r * math.cos(2 * math.pi * i / sides), c[1], c[2] + r * math.sin(2 * math.pi * i / sides)) for i in range(sides)]
        sh.add([c] + ring, [[0, 1 + (i + 1) % sides, 1 + i] if up > 0 else [0, 1 + i, 1 + (i + 1) % sides] for i in range(sides)], [(0.5, 0.5)] + [(0.5 + 0.5 * math.cos(2 * math.pi * i / sides), 0.5 + 0.5 * math.sin(2 * math.pi * i / sides)) for i in range(sides)])
    k = 0
    for kind in K['kinds']:
        mat = slug(kind['material']); L = kind.get('leaves')
        for _ in range(kind['count']):
            r0 = rng.uniform(*kind['radiusM']); seedv = rng.uniform(0, 1000); g = r0 + K['swayM']; gz = r0 + K['swayDeepM']
            x = rng.uniform(lerp(lo[0], hi[0], kind['across01'][0]) + g, lerp(lo[0], hi[0], kind['across01'][1]) - g); z = rng.uniform(lo[2] + gz, hi[2] - gz)
            if kind.get('evenAcross'): xa, xb = lerp(lo[0], hi[0], kind['across01'][0]) + g, lerp(lo[0], hi[0], kind['across01'][1]) - g; x = xa + (_ + (x - xa) / (xb - xa)) / kind['count'] * (xb - xa)   # the gate's cut vines, take 3: the strands of a kind stand spread over its width, each within its own share of it by the place it drew, so that no five of them hang as one bunch; no number is drawn for it; kinds without the key are made as before
            top = min([hi[1]] + [b[0][1] for b in over if inside(b, x, z) and b[0][1] > lo[1]]); foot = lo[1] + rng.uniform(*kind['overFootM']); floor = floor_at(x, z)
            m = max(6, round((top - foot) / K['stepM'])); pts, radii = [], []
            for i in range(m + 1):
                t = i / m; y = top - (top - foot) * t; free = min(1.0, (top - y) / K['swayAfterM']); n = lambda a, scale: max(-1.0, min(1.0, noise.noise(Vector((seedv, y / scale, a)))))
                pts.append((x + free * K['swayM'] * n(1.3, K['swayScaleM']), y, z + free * K['swayDeepM'] * n(6.1, K['swayScaleM']))); radii.append(r0 * lerp(1.0, kind['tip01'], t))
            if kind.get('leanM'):                                                                          # the heart's take 25: a root that grips a thing does not hang plumb: its foot stands to one side of its top (leanM) and it bows on its way (bowM), inside the thing's box; drawn from a seed of its own, so that every other number stays
                ln = rgl.uniform(*kind['leanM']); bw = rgl.uniform(*kind['bowM']); cu = kind.get('curl'); ca, ct, cp = (rgl.uniform(*cu['ampM']), rgl.uniform(*cu['turns']), rgl.uniform(0, 2 * math.pi)) if cu else (0.0, 0.0, 0.0)   # the heart's take 26: a root that winds on its way down (curl: so far to each side, so many turns, from nothing at its top over fromM); kinds without the key draw nothing more
                if kind.get('leanFit'):                                                                    # the gate's cut vines, take 3 (seen beside S05: strands that leaned past the thing's box were cut flat at its side and ran down it together as one bunch): the strand's lean, bow and winding are fitted inside the box instead: mirrored where that fits better, then made smaller by one factor for the whole strand, so that it keeps its form and none runs flat along the box's side; no number is drawn for it; kinds without the key are made as before
                    offs = [ln * (i / m - 0.5) + bw * math.sin(math.pi * i / m) + (ca * min(1.0, (pts[0][1] - p[1]) / cu['fromM']) * math.sin(2 * math.pi * ct * i / m + cp) if cu else 0.0) for i, p in enumerate(pts)]
                    fit = lambda sg: min([1.0] + [((hi[0] - r0 - p[0]) if sg * o > 0 else (p[0] - lo[0] - r0)) / abs(o) for o, p in zip(offs, pts) if abs(o) > 1e-9])
                    sg = 1.0 if fit(1.0) >= fit(-1.0) else -1.0; fk = max(0.0, fit(sg))
                    pts = [(max(lo[0] + r0, min(hi[0] - r0, p[0] + sg * fk * o)), p[1], p[2]) for o, p in zip(offs, pts)]
                else: pts = [(max(lo[0] + r0, min(hi[0] - r0, p[0] + ln * (i / m - 0.5) + bw * math.sin(math.pi * i / m) + (ca * min(1.0, (pts[0][1] - p[1]) / cu['fromM']) * math.sin(2 * math.pi * ct * i / m + cp) if cu else 0.0))), p[1], p[2]) for i, p in enumerate(pts)]
            if kind.get('ways'):                                                                           # the heart's take 47 (the deputy's note n3087: thin strips that hang free before the idol, where 12b's figure is clasped by a few great roots): a kind that names `ways` lays each of its roots on a way of its own inside the thing's box, from one share of the box's width and height to another, sagging on its way, at its own depth and thickness; it runs down all its length, so that it parts at the cut as every strand does; the numbers drawn above stay drawn; kinds without the key are made as before
                wy = kind['ways'][_]; r0 = wy['radiusM']; assert len(kind['ways']) == kind['count'], 'a kind has a way for each of its roots'
                if wy.get('via'):                                                                          # the heart's take 48 (seen beside 12b from the walker's eye: the straight way of take 47 passed under the idol, even as a pipe, its ends flat in the open): a way through places of its own (`via`: across, up and deep in the box, each 0 to 1), a curve through them laid in steps of stepM; it may start and end at the box's foot, so that its ends look down, away from his eye. A way without the key is laid as take 47 laid it
                    P = [Vector((lerp(lo[0] + r0, hi[0] - r0, s[0]), lerp(lo[1] + r0, hi[1] - r0, s[1]), lerp(lo[2] + r0, hi[2] - r0, s[2]))) for s in wy['via']]; assert len(P) >= 3, 'a way through three places at the least'
                    E = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; N = 60 * (len(P) - 1); fine = []
                    for u in range(N + 1):
                        s = u * (len(P) - 1) / N; i = min(int(s), len(P) - 2); t = s - i; a, b_, c, d = E[i], E[i + 1], E[i + 2], E[i + 3]
                        fine.append((b_ * 2 + (c - a) * t + (a * 2 - b_ * 5 + c * 4 - d) * t * t + (b_ * 3 - a - c * 3 + d) * t * t * t) * 0.5)
                    cum = [0.0]
                    for a, b_ in zip(fine, fine[1:]): cum.append(cum[-1] + (b_ - a).length)
                    m = max(6, round(cum[-1] / K['stepM'])); pts = []; j = 0
                    for i in range(m + 1):
                        at = cum[-1] * i / m
                        while j < N - 1 and cum[j + 1] < at: j += 1
                        q = fine[j].lerp(fine[j + 1], (at - cum[j]) / max(1e-12, cum[j + 1] - cum[j])); pts.append((max(lo[0] + r0, min(hi[0] - r0, q.x)), max(lo[1] + r0, min(hi[1] - r0, q.y)), max(lo[2] + r0 - wy.get('backM', 0.0), min(hi[2] - r0, q.z))))   # the heart's take 68 (the deputy's note n3154 of Dec 8, 2026, the lead's order in it: "the idol HELD. Roots as thick as its arm or thicker, touching it behind, at both sides and under it"): a way may name how far behind its thing's box its middle may stand (backM, metres: the thing's box lies before what the roots hold; the page's own rule lets a made file stand out of its box by the config's proudM), and a place of its `via` may then lie under 0 in depth; without the key the box's back holds every point, as before
                    x, z = pts[0][0], pts[0][2]; top, foot = max(p[1] for p in pts), min(p[1] for p in pts); floor = floor_at(x, z)
                else:
                    top, foot = (lerp(lo[1] + r0, hi[1] - r0, s) for s in wy['y01']); xa, xb = (lerp(lo[0] + r0, hi[0] - r0, s) for s in wy['x01']); z = lerp(lo[2] + r0, hi[2] - r0, wy['deep01']); x = (xa + xb) / 2; floor = floor_at(x, z)
                    assert top > foot and wy['sagM'] * math.pi < top - foot, 'a way runs down all its length'
                    m = max(6, round(math.hypot(xb - xa, top - foot) / K['stepM']))
                    pts = [(max(lo[0] + r0, min(hi[0] - r0, xa + (xb - xa) * (i / m) + wy['bowM'] * math.sin(math.pi * i / m))), top - (top - foot) * (i / m) - wy['sagM'] * math.sin(math.pi * i / m), z) for i in range(m + 1)]
                radii = [r0 * lerp(1.0, wy['tip01'], i / m) for i in range(m + 1)]
            masks = (rng.uniform(*kind['moss01']), rng.uniform(*kind['wet01']), OPEN[2]); lies = lambda p, out, masks=masks: masks
            # the heart's take 52: a kind may name a map length of its own (tileM: metres of root to one length of the surface's map); a kind without it takes the thing's, as before
            BKk, MT = kind.get('bark'), kind.get('mossTop')   # the heart's take 50 (the deputy's note n3087: the idol's roots 'rough as sandpaper'; 12b's are 'great cracked roots, grey with moss on their tops'): a kind that names `bark` is made with plates between furrows (as the tree's roots are), thinner by what its plates stand out, so that no point leaves the thing's box; its end thins to a point, and where the blade went through it the stub ends thin and torn (tornM, tornLeast01), not as a sawn face. With `mossTop` the moss lies where a root's skin looks up, in patches. No number is drawn for either; a kind without the keys is made as before
            if MT: lies = lambda p, out, masks=masks, MT=MT: (max(masks[0], MT['gain'] * max(0.0, min(1.0, (out.y - MT['from']) / (MT['to'] - MT['from']))) * max(0.0, min(1.0, (0.5 + 0.5 * noise.noise(Vector((p.x / MT['patchScaleM'] + 3.3, p.y / MT['patchScaleM'], p.z / MT['patchScaleM'] + 8.1))) - MT['patchFrom01']) * MT['patchTimes']))), masks[1], masks[2])
            if BKk: radii = [r / ((1 + BKk['plate01'] / 2) * (1 + BKk['burl01'])) for r in radii]
            leaves = []                                                                                    # each leaf by the point of the strand it grows from: the same leaf in both files
            if L:
                step = max(1, round(L['everyM'] / ((top - foot) / m)))
                for i in range(step, m, step):
                    for _l in range(rng.randint(*L['at'])):
                        a = rng.uniform(0, 2 * math.pi); ln = rng.uniform(*L['lengthM']); w = ln * rng.uniform(*L['width01']); dr = rng.uniform(*L['droop01']); p = Vector(pts[i])
                        out = Vector((math.cos(a), 0, math.sin(a))); side = Vector((-out.z, 0, out.x)); b = p + out * radii[i]; tip = b + out * ln * (1 - dr) + Vector((0, -ln * dr, 0)); mid = b.lerp(tip, L['widestAt01']) + Vector((0, ln * L['cup01'], 0))
                        nrm = (tip - b).cross(side).normalized(); V = [b, mid - side * w / 2, tip, mid + side * w / 2]; back = [v - nrm * L['backBelowM'] for v in V]
                        V = [(max(lo[0], min(hi[0], v.x)), v.y, max(lo[2], min(hi[2], v.z))) for v in V + back]   # no leaf leaves the thing's box
                        if L.get('clump') and (noise.noise(Vector((seedv + 17.3, pts[i][1] / L['clump']['scaleM'], 5.7))) + 1) / 2 >= lerp(L['clump']['top01'], L['clump']['foot01'], i / m): continue   # the gate's cut vines, take 4 (seen beside S05: every strand wore leaves evenly from top to foot, a curtain of beads; S05's vines bear their leaves in bunches, thickest under the lintel, with bare lengths between and below): a leaf is kept where a noise along the strand passes, more toward the top (clump.top01) than toward the foot (clump.foot01); every number is drawn as before, so that no strand, no cut and no other leaf moves; kinds without the key are made as before
                        leaves.append((i, V, [[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6]], [(0.5, 0.0), (0.0, L['widestAt01']), (0.5, 1.0), (1.0, L['widestAt01'])] * 2))
            # The whole strand.
            tube(shape(whole, mat), pts, radii, kind['sides'], kind.get('tileM', K['tileM']), both=bool(kind.get('ways')), tone=False, lies=lies, bark=BKk, way=kind.get('along') or False, rtone=kind.get('ownTone') or False)   # a root on a way of its own starts in the open: closed at its start too
            for _i, V, Fc, UV in leaves: shape(whole, slug(L['material'])).add(V, Fc, UV)
            # The same strand in pieces: where the blade goes through it, and the lengths below.
            want = floor + rng.uniform(*K['cutOverFloorM']); ic = max(2, min(m - 2, next((i for i, q in enumerate(pts) if q[1] <= want), m - 2)))
            wy = kind['ways'][_] if kind.get('ways') else None; dc = None
            if wy and wy.get('cutAt01') is not None: ic = max(2, min(m - 2, round(m * wy['cutAt01']))); dc = (Vector(pts[ic + 1]) - Vector(pts[ic - 1])).normalized()   # take 48: a way may name where the blade goes through it (a share of its length; the draw before it is kept, so that every other root is made as before), and its bare wood lies across the way there
            name = f'hang-{k:02d}'; key = f'{cut}@{name}'; pv = Vector(pts[0]); a = rng.uniform(-S['axisTurnDeg'], S['axisTurnDeg']) * math.pi / 180
            NODES[key] = {'node': name, 'p': pv, 'q': Quaternion((1, 0, 0, 0)), 'pivot': pv, 'moves': {'kind': 'swing', 'startShare': round(rng.uniform(*S['startShare01']), 3), 'axis': [round(math.sin(a), 6), 0.0, round(math.cos(a), 6)], 'deg': round(rng.uniform(*S['deg']) * rng.choice((-1, 1)), 2), 'turns': round(rng.uniform(*S['turns']), 2)}}
            if wy and wy.get('still'): NODES[key]['moves']['deg'] = 0.0   # the heart's take 68: a way may say that its stub holds still after the cut (still): what holds the idol does not swing through it; every number is drawn as before; without the key as before
            tube(shape(key, mat), pts[:ic + 1], radii[:ic + 1], kind['sides'], kind.get('tileM', K['tileM']), both=bool(kind.get('ways')), tone=False, lies=lies, bark={**BKk, 'tipM': BKk['tornM'], 'tipLeast01': BKk['tornLeast01']} if BKk else None, way=kind.get('along') or False, rtone=kind.get('ownTone') or False); disc(shape(key, slug(K['cutMaterial'])), pts[ic], radii[ic] * (BKk['tornLeast01'] ** BKk['tipPower'] if BKk else 1.0), kind['sides'], -1, dc)
            for i, V, Fc, UV in leaves:
                if i < ic: shape(key, slug(L['material'])).add(V, Fc, UV)
            below = sum((Vector(pts[i + 1]) - Vector(pts[i])).length for i in range(ic, m)); count = max(1, math.ceil(below / F['lengthM'])); ends = [ic + round((m - ic) * j / count) for j in range(count + 1)]
            for j in range(count):
                a0, a1 = ends[j], ends[j + 1]
                if a1 - a0 < 1: continue
                name = f'fall-{k:02d}' + (f'-{chr(97 + j)}' if count > 1 else ''); key = f'{cut}@{name}'; sub = pts[a0:a1 + 1]; rad = radii[a0:a1 + 1]; ft = Vector(sub[-1]); length = sum((Vector(sub[i + 1]) - Vector(sub[i])).length for i in range(len(sub) - 1))
                for _try in range(F['tries']):
                    ang = rng.uniform(0, 2 * math.pi); d = Vector((math.cos(ang), 0, math.sin(ang))); rx = rng.uniform(rest_lo[0], rest_hi[0]); rz = rng.uniform(rest_lo[1], rest_hi[1]); hx, hz = rx + d.x * length, rz + d.z * length
                    if rest_lo[0] <= hx <= rest_hi[0] and rest_lo[1] <= hz <= rest_hi[1]: break
                else: d = Vector((0, 0, 1)); rx = max(rest_lo[0], min(rest_hi[0], ft.x)); rz = rest_hi[1] - length
                lift = max(0.0, max((Vector(q) - ft).dot(d) for q in sub)) + max(rad) + (K['leafLiftM'] if L else 0.0); s45 = math.sqrt(0.5)
                NODES[key] = {'node': name, 'p': Vector((rx, floor_at(rx, rz) + lift, rz)), 'q': Quaternion((s45, d.z * s45, 0, -d.x * s45)), 'pivot': ft,
                              'moves': {'kind': 'fall', 'startShare': round(rng.uniform(*F['startShare01']), 3), 'dropShare': round(rng.uniform(*F['dropShare01']), 3), 'from': [round(v, 4) for v in ft], 'drop': [round(ft.x, 4), round(floor + rad[-1], 4), round(ft.z, 4)]}}
                tube(shape(key, mat), sub, rad, kind['sides'], kind.get('tileM', K['tileM']), both=True, tone=False, lies=lies, bark={**BKk, 'tipM': BKk['tipM'] if j == count - 1 else None} if BKk else None, way=kind.get('along') or False, rtone=kind.get('ownTone') or False)
                if j == 0: disc(shape(key, slug(K['cutMaterial'])), sub[0], rad[0], kind['sides'], 1, dc)
                for i, V, Fc, UV in leaves:
                    if a0 <= i < a1 or (j == count - 1 and i == a1): shape(key, slug(L['material'])).add(V, Fc, UV)
                facts['nodes'] += 1; facts['longestLengthM'] = max(facts['longestLengthM'], round(length, 3))
            o = round(pts[ic][1] - floor, 3); c = facts['cutOverFloorM']; facts['cutOverFloorM'] = [o if c[0] is None else min(c[0], o), o if c[1] is None else max(c[1], o)]
            facts['strands'] += 1; facts['nodes'] += 1; facts['leaves'] += len(leaves); facts['floorM'] = round(floor, 4); k += 1
    return {**facts, 'part': part, 'lengthM': F['lengthM']}

def build_fallen_block():
    """A fallen block carved with ripple rings, with the rubble it rests on (the lead's note n3043 of Dec 5, 2026, 3:31 PM MT: 'Build S12's fallen block'): S12 has a block with rings lying low at
    the left, where this camera has the paving beside the passage wall's far end. One slab: its front a net cut with rings about its middle, its outline worn and its corners knocked off, laid back
    on its lower edge by `leanDeg` from upright and turned by `turnDeg`, its lowest point `sunkM` under the floor's top; behind it `rubble` stones of the same making without rings. Dressing: no
    thing of the layout, no state, no stop of the body; off the walker's way by offWayM, in no box of `clearOf`. Every number is the shapes file's; the place is given there in the layout's metres."""
    K = SH['fallenBlock']; solids = {s['name']: s for s in AREA['solids']}; floor_y = box_of(solids[K['on']])[1][1]; part = f'{UNIT}.{slug(K["name"])}'; sh = shape(part, slug(K['material']))
    way = [q['p'] for q in AREA['path']]; body = CFG['walk']['bodyWidthM'] / 2; keep = [box_of(solids[n]) for n in K['clearOf']]; M = K['masks']; facts = {'stones': 0, 'rings': 0, 'points': 0}
    def off_way(x, z):
        best = 1e9
        for a, b in zip(way, way[1:]):
            l2 = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2; t = 0 if l2 == 0 else max(0.0, min(1.0, ((x - a[0]) * (b[0] - a[0]) + (z - a[2]) * (b[2] - a[2])) / l2))
            best = min(best, math.hypot(x - (a[0] + t * (b[0] - a[0])), z - (a[2] + t * (b[2] - a[2]))))
        return best
    def stone(at, half, lean, turn, rings, rng, cell, roll=0.0):
        hx, hy, hz = half; nx, ny = max(2, round(2 * hx / cell)), max(2, round(2 * hy / cell)); seed = rng.uniform(0, 100); cut = [rng.uniform(*K['cornerCut01']) for _ in range(4)]
        CH = K.get('chops') if rings else None; chop = [0.0] * 4                                                   # the fallen block's take 4: corners struck off straight (a broken slab has straight breaks, no round shoulders); shapes without the key are made as before
        if K.get('brokenCorner01') and rings:
            kb = rng.randrange(2) + 2                                                                           # one upper corner broken off
            if CH: chop[kb] = CH['broken01']
            else: cut[kb] = K['brokenCorner01']
        if CH: rgc = rng_for('fallenBlock:chops'); chop = [c if c else rgc.uniform(*CH['others01']) for c in chop]   # the other corners: smaller breaks, drawn from a seed of their own
        if CH and CH.get('byCorner01'): chop = [g if g is not None else c for g, c in zip(CH['byCorner01'], chop)]   # the fallen block's take 6: a corner's break may be given outright (lower left, lower right, upper left, upper right; null: as drawn); without the key as before
        PT = K.get('pits') if rings else None; CK = K.get('crack') if rings else None; pits = []                # the fallen block's take 7 (seen beside S12: the face was smooth between its rings; S12's is pitted and cracked): small round pits over the face and one crack that wanders across it, drawn from a seed of their own; shapes without the keys are made as before
        if PT: rgp = rng_for('fallenBlock:pits'); pits = [(rgp.uniform(-hx, hx) * 0.92, rgp.uniform(-hy, hy) * 0.92, rgp.uniform(*PT['radiusM']), rgp.uniform(*PT['deepM'])) for _ in range(PT['count'])]
        cb, sb = math.cos(math.radians(lean)), math.sin(math.radians(lean)); ct, st = math.cos(math.radians(turn)), math.sin(math.radians(turn))
        cr, sr = math.cos(math.radians(roll)), math.sin(math.radians(roll))
        def place(q):   # turned in its own face by `rollDeg` (an absent key: none), laid back about its own x (its top away, its face up), then turned about the upright
            qx, qy = q[0] * cr - q[1] * sr, q[0] * sr + q[1] * cr
            x, y, z = qx, qy * cb + q[2] * sb, -qy * sb + q[2] * cb
            return (x * ct + z * st, y, -x * st + z * ct)
        def outline(u, v):   # how far the stone reaches at this place of its square, 0 to 1: less at each corner and where it is chipped
            t = max(abs(u), abs(v))
            if t < 1e-9: return 1.0
            k = (u > 0) + 2 * (v > 0); corner = (abs(u * v) / (t * t)) ** K['cornerPower']; ang = math.atan2(v, u)
            chip = K['chip01'] * (0.5 + 0.5 * noise.noise(Vector((math.cos(ang) * K['chipTurns'], math.sin(ang) * K['chipTurns'], seed))))
            s = 1.0 - (cut[k] * corner + chip) * t ** 4
            if chop[k] > 0:                                                                                     # take 4: past the straight line that strikes this corner off, the stone ends on that line
                lim = (2.0 - chop[k]) * t / (abs(u) + abs(v))
                if lim < 1.0: s = min(s, 1.0 - (1.0 - lim) * t ** CH['power'])
            return s
        def front(u, v):
            s = outline(u, v); x, y = u * hx * s, v * hy * s; t = max(abs(u), abs(v)); rho = math.hypot(x - 0.0, y - K['ringsUpM'] * (1 if rings else 0)); g = 0.0
            if rings and rho < rings * K['pitchM']:
                wave = 0.5 - 0.5 * math.cos(2 * math.pi * rho / K['pitchM']); lo, hi = K['groove01']; g = max(0.0, min(1.0, (wave - lo) / (hi - lo)))
            wear = K['wearM'] * (0.5 + 0.5 * noise.noise(Vector((x / K['wearScaleM'], y / K['wearScaleM'], seed + 3.3))))
            z = hz - K['edgeM'] * t ** K['edgePower'] - (K['deepM'] * g if rings else 0.0) - wear
            for px, py, pr, pd in pits: z -= pd * max(0.0, 1.0 - ((x - px) ** 2 + (y - py) ** 2) / (pr * pr)) ** 2   # take 7: a pit, round and shallow
            if CK:                                                                                              # take 7: the crack runs from one place of the square's rim to another and wanders on its way
                ax, ay, bx, by = CK['from01'][0] * hx, CK['from01'][1] * hy, CK['to01'][0] * hx, CK['to01'][1] * hy; ln = math.hypot(bx - ax, by - ay); along = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ln; off = ((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / ln - CK['windM'] * noise.noise(Vector((along / CK['windScaleM'], seed + 5.5, 2.2)))
                z -= CK['deepM'] * math.exp(-(off / CK['widthM']) ** 2)
            return (x, y, z), g, t
        grid = [[front(-1 + 2 * i / nx, -1 + 2 * j / ny) for j in range(ny + 1)] for i in range(nx + 1)]
        ring = [grid[i][0] for i in range(nx + 1)] + [grid[nx][j] for j in range(1, ny + 1)] + [grid[i][ny] for i in range(nx - 1, -1, -1)] + [grid[0][j] for j in range(ny - 1, 0, -1)]
        back = lambda v: (v[0][0] * K['back01'], v[0][1] * K['back01'], -hz + K['wearM'] * noise.noise(Vector((v[0][0] / K['wearScaleM'], v[0][1] / K['wearScaleM'], seed + 9.1))))
        local = [v for line in grid for v in line]; pts = [place(v[0]) for v in local] + [place(back(v)) for v in ring]; low = min(p[1] for p in pts); shift = (at[0], floor_y - K['sunkM'] - low, at[1])
        world = lambda q: tuple(place(q)[a] + shift[a] for a in range(3)); up = sb   # how far the face looks up, 0 to 1
        def mask(q, g, t):
            w = world(q); lowness = max(0.0, 1.0 - (w[1] - floor_y) / M['lowOverM']); n = 0.5 + 0.5 * noise.noise(Vector((w[0] / M['patchM'], w[1] / M['patchM'], w[2] / M['patchM'] + seed)))
            moss = M['moss01'] * up * max(0.0, 2 * n - 0.6) + M['grooveMoss01'] * g * min(1.0, 2 * n) + M['lowMoss01'] * lowness + (M['edgeMoss01'] if t > 0.93 else 0.0)
            return (max(0.0, min(1.0, moss)), max(0.0, min(1.0, M['wet01'] + M['lowWet01'] * lowness)), 1.0 - M['shut01'] * g)
        idx = lambda i, j: i * (ny + 1) + j; P = [world(v[0]) for v in local]
        sh.add(P, [[idx(i, j), idx(i + 1, j), idx(i + 1, j + 1), idx(i, j + 1)] for i in range(nx) for j in range(ny)], [(v[0][0] / K['tileM'], v[0][1] / K['tileM']) for v in local], [mask(*v) for v in local])
        side = lambda v: (max(0.0, min(1.0, M['lowMoss01'] * max(0.0, 1.0 - (world(back(v))[1] - floor_y) / M['lowOverM']) + M['sideMoss01'] * up)), M['wet01'], 1.0 - M['shut01'] * 0.5); run = 0.0
        for e in range(len(ring)):
            a, b = ring[e], ring[(e + 1) % len(ring)]; step = math.dist(a[0], b[0]); deep = (a[0][2] + hz) / K['tileM']
            sh.add([world(a[0]), world(back(a)), world(back(b)), world(b[0])], [[0, 1, 2, 3]], [(run / K['tileM'], deep), (run / K['tileM'], 0.0), ((run + step) / K['tileM'], 0.0), ((run + step) / K['tileM'], deep)], [mask(*a), side(a), side(b), mask(*b)]); run += step
        mid = (0.0, 0.0, -hz); B = [world(mid)] + [world(back(v)) for v in ring]; n = len(ring)
        sh.add(B, [[0, 1 + (e + 1) % n, 1 + e] for e in range(n)], [(0.0, 0.0)] + [(back(v)[0] / K['tileM'], back(v)[1] / K['tileM']) for v in ring], [side(ring[0])] * (n + 1))
        every = P + B
        for q in every:
            if off_way(q[0], q[2]) < body + K['offWayM']: raise SystemExit(f'{K["name"]}: a point {q} nearer the walker\'s way than offWayM (the nearest of this stone at {min(off_way(w[0], w[2]) for w in every):.4f} m, the least allowed {body + K["offWayM"]:.4f} m)')
            if any(all(lo[a] < q[a] < hi[a] for a in range(3)) for lo, hi in keep): raise SystemExit(f'{K["name"]}: a point {q} in a box it keeps clear of')
        facts['stones'] += 1; facts['points'] += len(every); return every
    cell = K['smallerCellM'] if TIER.get('folder') else K['cellM']; rng = rng_for('fallenBlock'); B = K['block']   # the smaller sets: the same block of a coarser net
    pts = stone(B['at'], B['halfM'], B['leanDeg'], B['turnDeg'], K['rings'], rng, cell, B.get('rollDeg', 0.0)); facts['rings'] = K['rings']
    for R in K['rubble']: pts += stone(R['at'], R['halfM'], R['leanDeg'], R['turnDeg'], 0, rng_for('fallenBlock:' + json.dumps(R['at'])), max(cell, K['rubbleCellM']))
    facts['min'] = [round(min(p[a] for p in pts), 3) for a in range(3)]; facts['max'] = [round(max(p[a] for p in pts), 3) for a in range(3)]
    DRESSING.append({'part': part, 'name': K['name'], 'at': K['on'], 'clearOf': K['clearOf']})
    return facts

def build_door_corners():
    """Stone in the corners of the door's opening (the lead's note n3000 of Dec 5, 2026, 7:08 AM MT, point 4: stone as dressing, as S05 has its square recess): the layout's opening
    is square and its door round, so with the door shut each corner stood open. Each corner is two stones behind the door's plane (the door rolls in its own plane): one against the jamb,
    one against the lintel or the sill, their inner edge the round of the door and a play, the joint between them from the round to the opening's corner. `make` names the corners made;
    an upper corner begins at upperFromM over the floor and a lower one ends at lowerToM, so that what is made can be held clear of the walker by data. No thing of the layout, no stop."""
    K = SH['doorCorners']; door = next(s for s in AREA['solids'] if s['name'] == K['door']); op = next(o for o in AREA['openings'] if o['name'] == K['opening'])
    part = f'{UNIT}.{slug(K["name"])}'; sh = shape(part, slug(K['material'])); c = door['centre']; R = door['size'][0] / 2 + K['playM']
    zf = c[2] - door['size'][2] / 2 - K['behindM']; x1 = op['width'] / 2; ys = {1: op['centre'][1] + op['height'] / 2, -1: op['centre'][1] - op['height'] / 2}
    facts = {'corners': 0, 'stones': 0, 'frontZ': round(zf, 4), 'backZ': round(zf - K['thickM'], 4), 'made': [], 'notMade': []}; M = K['masks']; n, k = K['alongSteps'], K['acrossSteps']
    FRONT = OPEN[2] * M.get('front01', 1.0)   # take 48: the fronts stand in a recess behind the door's plane: their open mask may be lowered by data (absent: as before)
    for sy, row in ((1, 'upper'), (-1, 'lower')):
        edge = K['upperFromM'] if sy > 0 else K['lowerToM']; a0 = math.asin(max(-1.0, min(1.0, abs(edge - c[1]) / R))); aD = math.atan2(abs(ys[sy] - c[1]), x1)
        for sx, side in ((-1, 'left'), (1, 'right')):
            if row not in K['make']: facts['notMade'].append(f'{row} {side}'); continue
            rng = rng_for(f'doorCorners:{row}:{side}'); facts['corners'] += 1; facts['made'].append(f'{row} {side}')
            if row == 'lower' and K.get('lowerClearM'):   # the lower corners held clear of the ways through the opening: no stone nearer the door's middle line than lowerClearM of its side
                floor_y = ys[-1]; xk = math.sqrt(max(0.0, R * R - (c[1] - edge) ** 2)); x_in = K['lowerClearM'][side]; j = K['jointM'] / 2
                top_of = lambda q: edge if q >= xk else c[1] - math.sqrt(R * R - q * q)   # under the door's round where the round is lower than lowerToM, level at lowerToM beside it
                spans = [sp for sp in ((x_in, xk - j), (max(x_in, xk + j), x1)) if sp[1] - sp[0] >= K['lowerLeastM']]
                for xa, xb in spans:
                    proud = rng.uniform(*K['backM']); seed = rng.uniform(0, 100); grid = []
                    for i in range(n + 1):
                        q = xa + (xb - xa) * i / n; line = []
                        for m in range(k + 1):
                            x, y = c[0] + sx * q, floor_y + (top_of(q) - floor_y) * m / k; rim = i in (0, n) or m in (0, k)
                            z = zf - proud - (K['edgeM'] if rim else 0.0) - K['wearM'] * (0.5 + 0.5 * noise.noise(Vector((x / K['wearScaleM'], y / K['wearScaleM'], seed))))
                            low = max(0.0, 1 - (y - ys[-1]) / M['mossLowOverM']); line.append(((x, y, z), (x / K['tileM'], y / K['tileM']), (min(1.0, M['moss01'] + M['mossLow01'] * low + (M['mossEdge01'] if rim else 0.0)), M['wet01'], FRONT)))
                        grid.append(line)
                    P = [v for line in grid for v in line]; idx = lambda i, m: i * (k + 1) + m   # the net runs outward from the middle line and up: on the right its faces are wound back so that they look to the walker
                    F = [[idx(i, m), idx(i, m + 1), idx(i + 1, m + 1), idx(i + 1, m)] for i in range(n) for m in range(k)]
                    sh.add([v[0] for v in P], [f[::-1] for f in F] if sx > 0 else F, [v[1] for v in P], [v[2] for v in P])
                    ring = [grid[i][0] for i in range(n + 1)] + [grid[n][m] for m in range(1, k + 1)] + [grid[i][k] for i in range(n - 1, -1, -1)] + [grid[0][m] for m in range(k - 1, 0, -1)]
                    for e in range(len(ring)):
                        a, b = ring[e], ring[(e + 1) % len(ring)]; back = lambda v: (v[0][0], v[0][1], zf - K['thickM']); far = (M['moss01'], M['wet01'], OPEN[2] * (1 - M['shut01']))
                        Q = [a[0], b[0], back(b), back(a)]; uv = [a[1], b[1], (b[1][0], b[1][1] + K['thickM'] / K['tileM']), (a[1][0], a[1][1] + K['thickM'] / K['tileM'])]
                        sh.add(Q, [[0, 1, 2, 3]] if sx < 0 else [[3, 2, 1, 0]], uv, [a[2], b[2], far, far])
                    facts['stones'] += 1; facts.setdefault('lower', []).append({'side': side, 'fromX': round(sx * xa, 3), 'toX': round(sx * xb, 3), 'topM': [round(top_of(xa) - floor_y, 3), round(top_of(xb) - floor_y, 3)]})
                continue
            runs = [((a0, aD), ((x1, abs(edge - c[1])), (x1, abs(ys[sy] - c[1])))), ((aD, math.pi / 2), ((x1, abs(ys[sy] - c[1])), (0.0, abs(ys[sy] - c[1]))))]   # in the corner's own quarter: x outward, y away from the door's middle
            for (aa, ab), (pa, pb) in runs:
                proud = rng.uniform(*K['backM']); j = K['jointM'] / 2; seed = rng.uniform(0, 100); grid = []
                for i in range(n + 1):
                    t = i / n; a = aa + (ab - aa) * t; inner = (R * math.cos(a), R * math.sin(a)); outer = (pa[0] + (pb[0] - pa[0]) * t, pa[1] + (pb[1] - pa[1]) * t)
                    line = []
                    for m in range(k + 1):
                        u = m / k; q = (inner[0] + (outer[0] - inner[0]) * u, inner[1] + (outer[1] - inner[1]) * u)
                        if i == 0 and (aa, ab) != (a0, aD) or i == n and (aa, ab) == (a0, aD):   # the joint between the corner's two stones: each stands half a joint back from it
                            d = (-math.sin(aD), math.cos(aD)); sg = 1 if i == 0 else -1; q = (q[0] + sg * d[0] * j, q[1] + sg * d[1] * j)
                        q = (min(q[0], x1), min(q[1], abs(ys[sy] - c[1])))   # no point past the opening's own edge: the jamb and the lintel or sill begin there
                        x, y = c[0] + sx * q[0], c[1] + sy * q[1]; rim = i in (0, n) or m in (0, k)
                        z = zf - proud - (K['edgeM'] if rim else 0.0) - K['wearM'] * (0.5 + 0.5 * noise.noise(Vector((x / K['wearScaleM'], y / K['wearScaleM'], seed))))
                        low = max(0.0, 1 - (y - ys[-1]) / M['mossLowOverM']); line.append(((x, y, z), (x / K['tileM'], y / K['tileM']), (min(1.0, M['moss01'] + M['mossLow01'] * low + (M['mossEdge01'] if rim else 0.0)), M['wet01'], FRONT)))
                    grid.append(line)
                flip = sx * sy < 0   # a mirrored quarter turns the other way round: its faces are wound back so that they look to the walker
                P = [v for line in grid for v in line]; idx = lambda i, m: i * (k + 1) + m
                F = [[idx(i, m), idx(i, m + 1), idx(i + 1, m + 1), idx(i + 1, m)] for i in range(n) for m in range(k)]
                sh.add([v[0] for v in P], F if not flip else [f[::-1] for f in F], [v[1] for v in P], [v[2] for v in P])   # the gate's stone, take 47: an upper corner's front looks to the walker (it was wound away from him: MEASURED in the handed-in file, all of its front looked -z)
                ring = [grid[i][0] for i in range(n + 1)] + [grid[n][m] for m in range(1, k + 1)] + [grid[i][k] for i in range(n - 1, -1, -1)] + [grid[0][m] for m in range(k - 1, 0, -1)]   # the stone's sides, from its front's rim back to its back
                for e in range(len(ring)):
                    a, b = ring[e], ring[(e + 1) % len(ring)]; back = lambda v: (v[0][0], v[0][1], zf - K['thickM']); far = (M['moss01'], M['wet01'], OPEN[2] * (1 - M['shut01']))
                    Q = [a[0], b[0], back(b), back(a)]; uv = [a[1], b[1], (b[1][0], b[1][1] + K['thickM'] / K['tileM']), (a[1][0], a[1][1] + K['thickM'] / K['tileM'])]
                    sh.add(Q, [[0, 1, 2, 3]] if not flip else [[3, 2, 1, 0]], uv, [a[2], b[2], far, far])
                facts['stones'] += 1
    SD = K.get('sides')   # the gate's stone, take 48 (the lead's note n3047, line 2: S05's disc sits in a recess of dark stone; beside mine the opening stood open between the lower corners' top and the upper corners' foot): stones against each jamb beside the door's round, behind the door's plane as the corners are, never nearer the door's middle line than lowerClearM of its side; a seed of their own, so that no corner's draw moves
    if SD:
        y0, y1 = K['lowerToM'], K['upperFromM']; j = SD.get('jointM', K['jointM']) / 2; ns = SD['steps']; xo = x1 + SD.get('pastM', 0.0)   # a joint of their own and an outer edge pastM inside the jamb's box, so that no light of what lies behind shows in a seam
        for sx, side in ((-1, 'left'), (1, 'right')):
            rng = rng_for(f'doorCorners:side:{side}'); cuts = [y0] + sorted(y0 + (y1 - y0) * rng.uniform(*SD['cut01']) for _ in range(SD['pieces'] - 1)) + [y1]
            inner = lambda y: max(math.sqrt(max(0.0, R * R - (y - c[1]) ** 2)), K['lowerClearM'][side] if K.get('lowerClearM') else 0.0)
            for ya, yb in zip(cuts, cuts[1:]):
                ya, yb = ya + j, yb - j; proud = rng.uniform(*K['backM']); seed = rng.uniform(0, 100); grid = []
                if xo - max(inner(ya + (yb - ya) * i / ns) for i in range(ns + 1)) < SD['leastM']: continue
                for i in range(ns + 1):
                    y = ya + (yb - ya) * i / ns; q0 = inner(y); line = []
                    for m in range(k + 1):
                        x = c[0] + sx * (q0 + (xo - q0) * m / k); rim = i in (0, ns) or m in (0, k)
                        z = zf - proud - (K['edgeM'] if rim else 0.0) - K['wearM'] * (0.5 + 0.5 * noise.noise(Vector((x / K['wearScaleM'], y / K['wearScaleM'], seed))))
                        low = max(0.0, 1 - (y - ys[-1]) / M['mossLowOverM']); line.append(((x, y, z), (x / K['tileM'], y / K['tileM']), (min(1.0, M['moss01'] + M['mossLow01'] * low + (M['mossEdge01'] if rim else 0.0)), M['wet01'], FRONT)))
                    grid.append(line)
                P = [v for line in grid for v in line]; idx = lambda i, m: i * (k + 1) + m   # the net runs up and outward from the door's round: on the left its faces are wound back so that they look to the walker
                F = [[idx(i, m), idx(i, m + 1), idx(i + 1, m + 1), idx(i + 1, m)] for i in range(ns) for m in range(k)]
                sh.add([v[0] for v in P], F if sx > 0 else [f[::-1] for f in F], [v[1] for v in P], [v[2] for v in P])
                ring = [grid[i][0] for i in range(ns + 1)] + [grid[ns][m] for m in range(1, k + 1)] + [grid[i][k] for i in range(ns - 1, -1, -1)] + [grid[0][m] for m in range(k - 1, 0, -1)]
                for e in range(len(ring)):
                    a, b = ring[e], ring[(e + 1) % len(ring)]; back = lambda v: (v[0][0], v[0][1], zf - K['thickM']); far = (M['moss01'], M['wet01'], OPEN[2] * (1 - M['shut01']))
                    Q = [a[0], b[0], back(b), back(a)]; uv = [a[1], b[1], (b[1][0], b[1][1] + K['thickM'] / K['tileM']), (a[1][0], a[1][1] + K['thickM'] / K['tileM'])]
                    sh.add(Q, [[0, 1, 2, 3]] if sx > 0 else [[3, 2, 1, 0]], uv, [a[2], b[2], far, far])
                facts['sideStones'] = facts.get('sideStones', 0) + 1
    if facts['corners']: DRESSING.append({'part': part, 'name': K['name'], 'at': K['at'], 'clearOf': K['clearOf']})
    return facts

def build_round_door():
    """The round stone door as one made file (the lead's notes n2620, point 5, and n2630, point 6): the layout's cylinder, its front carved in rounds as the gate's
    picture has it: a raised band at the rim, a sunk field with fine rings, a raised collar, and in it the carved surround as wide as the layout's disc (the pictured
    hole), with notches; in the surround's floor the socket's inner seat for the ruled disc, with a keyway for each of its lugs. Turned about the door's own axis,
    which lies along z; the front looks toward +z, where the walker stands. Every band of the turning has corners of its own, so that each edge stays sharp."""
    K = SH['roundDoor']; thing = next(s for s in AREA['solids'] if s['name'] == K['thing']); part = f'{UNIT}.{slug(thing["name"])}'; sh = shape(part, slug(K['material']))
    c = thing['centre']; R = thing['size'][0] / 2; t = thing['size'][2]; zf = c[2] + t / 2
    D = CFG['units'][UNIT]['build']['disc']; frm = CFG['units'][D['from']]['build']['things'][D['tool']]
    hole = K['surround']['acrossM'] / 2 if 'acrossM' in K['surround'] else next(o for a in LAY['areas'] for o in a.get('solids', []) if o['name'] == frm)['size'][0] / 2      # the surround, the pictured hole with its notches: surround.acrossM where the shapes give it; without the key it is as wide as the layout's disc, as it was while the layout sized that disc by the pictured hole (until addendum 016 made the disc the size of the socket's seat)
    S, Y, C, B, F, M = K['seat'], K['keyways'], K['collar'], K['band'], K['field'], K['masks']; ch = K['chamferM']; eps = 1e-4
    seat = S['acrossM'] / 2 + S['playM']; d1 = K['surround']['deepM']; d2 = d1 + S['deepM']; N = K['surround']['notches']
    def notched(base, G):
        half = math.asin(min(1.0, G['wideM'] / 2 / base)); at = [math.radians(v) for v in G['atDeg']]
        inside = lambda a: any(abs((a - k + math.pi) % (2 * math.pi) - math.pi) < half for k in at)
        return (lambda a: base + (G['deepM'] if inside(a) else 0.0)), [k + sg * half + e for k in at for sg in (-1, 1) for e in (-eps, eps)]
    r_seat, e1 = notched(seat, Y); r_hole, e2 = notched(hole, N); edges = sorted(a % (2 * math.pi) for a in e1 + e2)
    A = sorted([a for a in (2 * math.pi * i / K['sides'] for i in range(K['sides'])) if all(abs(a - e) > 4 * eps for e in edges)] + edges); n = len(A)
    step = [(A[(i + 1) % n] - A[i]) % (2 * math.pi) < 3 * eps for i in range(n)]
    const = lambda r: (lambda a: r)
    TR = K['surround'].get('trench')   # the door's take 2, second form (the lead's note n3047 of Dec 6, 2026, line 2: 'a round hole'): round the seat's cup the surround's floor is cut down to trench.deepM from the front, lipM out from the seat's wall, so that the pictured hole is a deep ring round the disc under any light; the seat and its depth stay (an absent key: a flat floor, as before)
    r_lip = (lambda a: r_seat(a) + TR['lipM']) if TR else None
    rings = [(r_seat, d2, True), (r_seat, d1, True)] + ([(r_lip, d1, True), (r_lip, TR['deepM'], True), (r_hole, TR['deepM'], True)] if TR else [(r_hole, d1, True)]) + [(r_hole, 0.0, True), (const(C['outerM']), 0.0, False), (const(C['outerM'] + F.get('slopeM', 0.0)), F['deepM'], False)]   # field.slopeM (the door's take 3): the step from the collar down to the field, and from the field up to the rim band, leans over that width; an absent key: upright, as before
    for g in F['rings']: gl = g.get('slopeM', 0.0); rings += [(const(g['atM'] - g['wideM'] / 2), F['deepM'], False, True), (const(g['atM'] - g['wideM'] / 2 + gl), F['deepM'] + g['deepM'], False, True), (const(g['atM'] + g['wideM'] / 2 - gl), F['deepM'] + g['deepM'], False, True), (const(g['atM'] + g['wideM'] / 2), F['deepM'], False, True)]   # a ring's slopeM (take 3): its two walls lean in by that width; the fourth mark names a groove's corners for the masks below; an absent key: upright walls, as before
    CH = K.get('rimChips')   # the door's take 2 (the lead's note n3047 of Dec 6, 2026, line 2: 'a worn, chipped rim'): where a noise round the rim passes rimChips.from01 the front edge is knocked off: the bevel there reaches rimChips.inM further in on the front and rimChips.deepM further down the side; no number is drawn for it; shapes without the key are made as before
    chip = (lambda a: max(0.0, noise.noise(Vector((math.cos(a) * R / CH['scaleM'], math.sin(a) * R / CH['scaleM'], CH['seed']))) - CH['from01']) / (1 - CH['from01'])) if CH else None
    r_rim = (lambda a: R - ch - CH['inM'] * chip(a)) if CH else const(R - ch); d_rim = (lambda a: ch + CH['deepM'] * chip(a)) if CH else ch
    rings += [(const(R - B['wideM'] - F.get('slopeM', 0.0)), F['deepM'], False), (const(R - B['wideM']), 0.0, False), (r_rim, 0.0, False), (const(R), d_rim, False), (const(R), t - ch, False), (const(R - ch), t, False)]
    num = lambda d: d(0.0) if callable(d) else d
    def corner(rf, d, a, wall, inner=False, groove=False):
        d = d(a) if callable(d) else d; hs = M.get('holeShut01') if inner and d > 1e-9 else None; gs = M.get('grooveShut01') if groove and not inner and d > F['deepM'] + 1e-9 else None   # (take 3: under the field, in a ring's groove, the skin shuts by masks.grooveShut01 and is wet by masks.grooveWet01, so that each ring has a dark line at its foot under any light; inside the surround masks.holeMoss01 caps the moss and masks.holeWet01 is the least wet: a dark, damp hole; absent keys: as before) inside the surround the skin shuts by masks.holeShut01, at any depth (an absent key: as before)
        r = rf(a); x, y = c[0] + r * math.cos(a), c[1] + r * math.sin(a); low = max(0.0, 1 - (y - (c[1] - R)) / (M['mossLowOverM']))
        sunk = min(1.0, d / M['sunkAtM']) if d < t / 2 or hs is not None else 0.0
        moss = max(0.0, min(1.0, M['mossSunk01'] * sunk + M['mossLow01'] * low)); wet = max(0.0, min(1.0, M['wetLow01'] * low))
        if hs is not None and 'holeMoss01' in M: moss = min(moss, M['holeMoss01'])
        if hs is not None and 'holeWet01' in M: wet = max(wet, M['holeWet01'])
        if gs is not None and 'grooveWet01' in M: wet = max(wet, M['grooveWet01'])
        return (x, y, zf - d), ((a * r if wall else x) / K['tileM'], (d if wall else y) / K['tileM']), (moss, wet, OPEN[2] * (1 - (gs if gs is not None else M['shut01'] if hs is None else hs) * sunk))
    def band(p, q):
        """The strip between two rings: quads with their own corners; where a wall is notched, each run between two notch edges has corners of its own, and so has each edge."""
        wall = abs(num(p[1]) - num(q[1])) > 1e-9; split = wall and (p[2] or q[2])
        if not split:
            P = [corner(p[0], p[1], a, wall, p[2] and q[2], len(p) > 3 and len(q) > 3) for a in A] + [corner(q[0], q[1], a, wall, p[2] and q[2], len(p) > 3 and len(q) > 3) for a in A]
            sh.add([v[0] for v in P], [[i, n + i, n + (i + 1) % n, (i + 1) % n] for i in range(n)], [v[1] for v in P], [v[2] for v in P]); return
        first = next(i for i in range(n) if step[i]) + 1; run = []
        def close(run):
            if len(run) < 2: return
            P = [corner(p[0], p[1], a, wall, p[2] and q[2], len(p) > 3 and len(q) > 3) for a in run] + [corner(q[0], q[1], a, wall, p[2] and q[2], len(p) > 3 and len(q) > 3) for a in run]; m = len(run)
            sh.add([v[0] for v in P], [[i, m + i, m + i + 1, i + 1] for i in range(m - 1)], [v[1] for v in P], [v[2] for v in P])
        for k in range(n):
            i = (first + k) % n; a0, a1 = A[i], A[(i + 1) % n] + (2 * math.pi if (i + 1) % n == 0 else 0.0)
            if not run: run = [a0]
            if step[i]: close(run); close([a0, a1]); run = []
            else: run.append(a1)
        close(run)
    def fan(rf, d, front):
        P = [corner(const(0.0), d, 0.0, False, front)] + [corner(rf, d, a, False, front) for a in A]
        sh.add([v[0] for v in P], [[0, 1 + i, 1 + (i + 1) % n] if front else [0, 1 + (i + 1) % n, 1 + i] for i in range(n)], [v[1] for v in P], [v[2] for v in P])
    fan(r_seat, d2, True)
    for p, q in zip(rings, rings[1:]): band(p, q)
    fan(const(R - ch), t, False)
    TD = K.get('tone')   # the gate, take 57: the door carries the maker's tone: its face between face01's two numbers by a noise of the place (patchM), darker the deeper a point lies behind the front (dark01 at overM and deeper: the hole, the grooves and the sunk field lie in their own shade under any light; not on the door's round side), darker low (low01, gone at lowOverM over its foot). An absent key: no tone, as before
    if TD:
        def door_tone(p):
            deep = 0.0 if math.hypot(p[0] - c[0], p[1] - c[1]) >= R - 1e-6 else max(0.0, min(1.0, (zf - p[2]) / TD['overM']))
            nn = max(0.0, min(1.0, 0.5 + 0.8 * noise.noise(Vector((p[0] / TD['patchM'] + 3.3, p[1] / TD['patchM'], 9.1)))))
            return lerp(TD['face01'][0], TD['face01'][1], nn) * (1.0 - TD['dark01'] * deep) * (1.0 - TD['low01'] * max(0.0, min(1.0, 1.0 - (p[1] - (c[1] - R)) / TD['lowOverM'])))
        sh.tone = [door_tone(p) for p in sh.v]
    vol = sum(Vector(sh.v[f[0]]).dot(Vector(sh.v[f[k]]).cross(Vector(sh.v[f[k + 1]]))) for f in sh.f for k in range(1, len(f) - 1)) / 6
    return {'part': part, 'acrossM': round(2 * R, 4), 'thickM': round(t, 4), 'surroundAcrossM': round(2 * hole, 4), 'seatAcrossM': round(2 * seat, 4), 'seatDeepM': S['deepM'], 'keyways': len(Y['atDeg']),
            'notches': len(N['atDeg']), 'sides': n, 'triangles': sum(len(f) - 2 for f in sh.f), 'volumeM3': round(vol, 4), 'fullCylinderM3': round(math.pi * R * R * t, 4)}

def build_mushrooms():
    """The pale mushrooms at the foot of the roots (world/inventory.json, area 6; the lead's ruling of note n2380): one part of the dressing, caps and stems,
    no two of one size, in small groups, each standing on the stone of the paving under it as that stone is laid. Placed from seeds of the part's own, the
    same in every set and every run: where one stands hangs on the paving and the layout alone, never on how a set cuts its shapes. None stands on the
    fight's ground, on the walker's path or under the gap's patch (addendum 014, rules 1 and 5), and none in a wall or a pier."""
    K = SH['mushrooms']; part = f'{UNIT}.{slug(K["name"])}'; mat = slug(K['material']); sh = shape(part, mat); rng = rng_for('mushrooms'); C = K['clear']
    total = sum(g['count'] for g in K['groups']); lo_d, hi_d = K['acrossM']
    across = [lo_d + (i + rng.uniform(0.15, 0.85)) * (hi_d - lo_d) / total for i in range(total)]; rng.shuffle(across)       # one from each of as many steps of the range: no two of one size
    stone = [box_of(s) for s in AREA['solids'] if s['kind'] in ('wall', 'pillar', 'plinth', 'statue')]
    S = TIER.get('mushroomSides', K['sides']); rings = TIER.get('mushroomRings', K['rings']); groups, stood, n = [], [], 0
    for gi, G in enumerate(K['groups']):
        g_rng = rng_for(f'mushrooms:{gi}'); mine = []; first = len(sh.v)
        for _ in range(G['count']):
            D = across[n]; R = D / 2; n += 1; m_rng = rng_for(f'mushrooms:{gi}:{len(mine)}')
            rs = D * m_rng.uniform(*K['stemRadiusOfAcross']); h = D * m_rng.uniform(*K['stemHeightOfAcross']); ch = D * m_rng.uniform(*K['capHeightOfAcross'])
            for _try in range(K['tries']):
                x, z = g_rng.uniform(*G['x']), g_rng.uniform(*G['z']); foot = rs * K['footOfStem']
                on = next((b for b in PAVING if b[0][0] + foot < x < b[1][0] - foot and b[0][2] + foot < z < b[1][2] - foot), None)     # its foot stands whole on one stone of the paving
                if on is None: continue
                if abs(x - MID[0]) - R < C['fromMiddleM'] + C['marginM']: continue
                if C['patch']['min'][0] - R < x < C['patch']['max'][0] + R and C['patch']['min'][1] - R < z < C['patch']['max'][1] + R: continue
                if any(lo[0] - R < x < hi[0] + R and lo[2] - R < z < hi[2] + R and lo[1] < on[1][1] + h + ch and hi[1] > on[1][1] for lo, hi in stone): continue
                if any(math.hypot(x - o[0], z - o[1]) < G.get('nearestOfRadii', K['nearestOfRadii']) * (R + o[2]) for o in mine): continue                # a group may stand closer: a cluster (take 37)
                break
            else: raise SystemExit(f'no place for a mushroom of "{G["where"]}"')
            y0 = on[1][1]; mine.append((x, z, R)); stood.append({'at': [round(x, 4), round(y0, 4), round(z, 4)], 'acrossM': round(D, 4), 'tallM': round(h + ch, 4)})
            lean = [m_rng.uniform(-1, 1) * D * K['leanOfAcross'] for _ in range(2)]; tilt = [m_rng.uniform(-1, 1) * K['tilt'] for _ in range(2)]
            wave = m_rng.uniform(*K['rimWave01']); lobes = m_rng.randint(*K['rimLobes']); ph = m_rng.uniform(0, 2 * math.pi); cx, cz = x + lean[0], z + lean[1]
            rim = lambda t: 1 + wave * (math.sin(lobes * t + ph) - 1) / 2                                                           # the widest of a cap is its size across; its rim draws in between
            # the rings of its outline, from the floor up: the stem's foot, the stem under the cap, the cap's rim, the cap's back up to its crown
            prof = [(x, z, rs * K['footOfStem'], y0, False), (cx, cz, rs, y0 + h * 0.92, False), (cx, cz, R, y0 + h, True)]
            prof += [(cx, cz, R * math.cos(math.pi / 2 * j / (rings + 1)), y0 + h + ch * math.sin(math.pi / 2 * j / (rings + 1)), True) for j in range(1, rings + 1)]
            V, F, UV = [], [], []
            for i, (px, pz, r, y, of_cap) in enumerate(prof):
                for k in range(S):
                    t = 2 * math.pi * k / S; rr = r * (rim(t) if of_cap else 1); dx, dz = rr * math.cos(t), rr * math.sin(t)
                    V.append((px + dx, y + ((tilt[0] * dx + tilt[1] * dz) if of_cap else 0.0), pz + dz)); UV.append((k / S, i / (len(prof))))
            for i in range(len(prof) - 1):
                for k in range(S):
                    a, b = i * S + k, i * S + (k + 1) % S; F.append([a, a + S, b + S, b])
            V.append((cx, y0 + h + ch, cz)); UV.append((0.5, 1.0)); last = (len(prof) - 1) * S
            F += [[last + k, len(V) - 1, last + (k + 1) % S] for k in range(S)]
            sh.add(V, F, UV)
        its = sh.v[first:]; groups.append({'where': G['where'], 'min': [round(min(v[a] for v in its), 4) for a in range(3)], 'max': [round(max(v[a] for v in its), 4) for a in range(3)]})
    # how much of the other parts' shapes stands in the round of each cap, between the floor and its crown: a number for the builder's eye, read off the full set
    low = [v for other, by_mat in PARTS.items() if other != part for m, o in by_mat.items() if m != slug(SH['litter']['material']) and not other.endswith(slug(K['on'])) for v in o.v if v[1] < 0.35]
    inside = [sum(1 for v in low if math.hypot(v[0] - s['at'][0], v[2] - s['at'][2]) < s['acrossM'] / 2 and s['at'][1] < v[1] < s['at'][1] + s['tallM']) for s in stood]
    DRESSING.append({'part': part, 'name': K['name'], 'at': K['on'], 'waitsFor': mat, 'groups': groups})
    return {'mushrooms': len(stood), 'groups': len(groups), 'acrossM': [min(s['acrossM'] for s in stood), max(s['acrossM'] for s in stood)], 'sizes': len({s['acrossM'] for s in stood}),
            'pointsOfOtherPartsInside': inside, 'stand': stood}

def build_boards():
    """Things made of boards (`boards` in the shapes: a flat boat): each board one worn box as a stone is (block), every face made, set in its thing's box of the layout
    by shares of that box. A row of boards is one span cut into `count` boards across one axis, a gap between them. A board named `deck` lies with its top at the height
    the layout's path has the walker stand at inside the thing's plan. While a thing's boards are made, the numbers its shapes give over the stone's (`over`: the wear,
    the chips and the edges of a board are finer than a stone's) stand in the stone's place; they are put back after it. The hall of roots names no boards."""
    B = SH['boards']; solids = {s['name']: s for s in AREA['solids']}; facts = {'things': 0, 'boards': 0}
    six = tuple((a, sgn) for a in range(3) for sgn in (-1, 1))
    for name, T in B['things'].items():
        s = solids[name]; lo, hi = box_of(s); rng = rng_for('boards:' + name); sh = shape(f'{UNIT}.{slug(name)}', slug(T['material'])); facts['things'] += 1
        stood = [p['p'][1] for p in AREA.get('path', ()) if lo[0] <= p['p'][0] <= hi[0] and lo[2] <= p['p'][2] <= hi[2]]
        deck = stood[0] if stood else hi[1]
        was = {k: ST[k] for k in T.get('over', {})}; ST.update(T.get('over', {}))
        for row in T['boards']:
            l = [lerp(lo[i], hi[i], row['from01'][i]) for i in range(3)]; h = [lerp(lo[i], hi[i], row['to01'][i]) for i in range(3)]
            if row.get('deck'): h[1] = deck; l[1] = deck - row['thickM']
            n, ax, gap = row.get('count', 1), row.get('across', 0), row.get('gapM', 0.0); w = (h[ax] - l[ax]) / n
            for i in range(n):
                b_lo, b_hi = list(l), list(h); b_lo[ax] = l[ax] + i * w + (gap / 2 if i else 0.0); b_hi[ax] = l[ax] + (i + 1) * w - (gap / 2 if i < n - 1 else 0.0)
                block(sh, b_lo, b_hi, rng, seen=six, of=T.get('of')); facts['boards'] += 1
        ST.update(was)
    return facts

def to_blender():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for m in list(bpy.data.materials): bpy.data.materials.remove(m)                                           # a set made after another keeps the kit's material names: none left over to push a suffix onto a new one
    mats, made = {}, []
    for part, by_mat in PARTS.items():
        nd = NODES.get(part); of = part.split('@')[0]; holder = None
        if nd:                                                                                                # a node of a file in pieces: an empty at its rest, and its shapes about its pivot
            holder = bpy.data.objects.new(nd['node'], None); holder['part'] = of; bpy.context.scene.collection.objects.link(holder); made.append(holder)
            holder.location = (nd['p'].x, -nd['p'].z, nd['p'].y); holder.rotation_mode = 'QUATERNION'; holder.rotation_quaternion = Quaternion((nd['q'].w, nd['q'].x, -nd['q'].z, nd['q'].y))
        for mat, sh in by_mat.items():
            if not sh.f: continue
            pv = nd['pivot'] if nd else None
            me = bpy.data.meshes.new(f'{part}:{mat}'); me.from_pydata([(p[0], -p[2], p[1]) for p in sh.v] if not nd else [(p[0] - pv.x, -(p[2] - pv.z), p[1] - pv.y) for p in sh.v], [], sh.f)
            uv = me.uv_layers.new(name='UVMap'); col = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
            for vi, c in enumerate(sh.col): col.data[vi].color = (c[0], c[1], c[2], c[3] if len(c) > 3 else 1.0)   # the fourth value: a web's cover where the script gives one (web_cover), else 1
            for li, loop in enumerate(me.loops): uv.data[li].uv = sh.uv[loop.vertex_index]
            if sh.tint:
                if len(sh.tint) != len(sh.v): raise SystemExit(f'{part}:{mat}: a tint for {len(sh.tint)} of {len(sh.v)} points')
                tint = me.attributes.new('_TINT', 'FLOAT', 'POINT')
                for vi, tv in enumerate(sh.tint): tint.data[vi].value = tv
            if getattr(sh, 'tone', None):   # the maker's tone, one number a point, as the file's own attribute `_TONE` (the look lays it onto the surface's own colour and draws no courses of its own on such a shape); a shape that gives none has none, as before
                if len(sh.tone) < len(sh.v) and (SH.get('wallGrowth') or {}).get('rootTone'): sh.tone = sh.tone + [SH['wallGrowth']['rootTone']['plain']] * (len(sh.v) - len(sh.tone))   # take 58: points laid after the shape's last root: the plain tone
                if len(sh.tone) != len(sh.v): raise SystemExit(f'{part}:{mat}: a tone for {len(sh.tone)} of {len(sh.v)} points')
                tn = me.attributes.new('_TONE', 'FLOAT', 'POINT')
                for vi, tv in enumerate(sh.tone): tn.data[vi].value = tv
            if sh.along:                                                                                      # the way the thing runs at each point, as the file's own attribute `_ALONG`: written in the layout's frame, which is the file's (the exporter turns the points back to it and leaves an attribute of its own as it stands)
                if len(sh.along) != len(sh.v): raise SystemExit(f'{part}:{mat}: a way along for {len(sh.along)} of {len(sh.v)} points')
                al = me.attributes.new('_ALONG', 'FLOAT_VECTOR', 'POINT')
                for vi, av in enumerate(sh.along): al.data[vi].vector = av
            if sh.flow:                                                                                       # each point's place in the flow, metres across it and metres down it, as the file's own attribute `_FLOW` (the torrents' take 10)
                if len(sh.flow) != len(sh.v): raise SystemExit(f'{part}:{mat}: a place in the flow for {len(sh.flow)} of {len(sh.v)} points')
                fl = me.attributes.new('_FLOW', 'FLOAT2', 'POINT')
                for vi, fv in enumerate(sh.flow): fl.data[vi].vector = fv
            for poly in me.polygons: poly.use_smooth = True
            if mat not in mats: mats[mat] = bpy.data.materials.new(mat)
            me.materials.append(mats[mat]); me.update()
            ob = bpy.data.objects.new(f"{nd['node']}:{mat}" if nd else f'{part}:{mat}', me); ob['part'] = of
            bpy.context.scene.collection.objects.link(ob); made.append(ob)
            if holder: ob.parent = holder
    bpy.context.view_layer.update()
    return made, mats

def nodes_of(part):
    """The nodes of a file in pieces, for the table: each by its name, where it rests in the file (`at`: place and turn in the layout's frame, the turn as x, y, z, w) and how it moves."""
    return [{'node': nd['node'], 'at': {'p': [round(v, 4) for v in nd['p']], 'q': [round(v, 6) for v in (nd['q'].x, nd['q'].y, nd['q'].z, nd['q'].w)]}, 'moves': nd['moves']} for key, nd in NODES.items() if key.split('@')[0] == part]

def round_tangents(file, digits):
    """The tangents of a written file rounded to `digits` places (the lead's note n2680, points 1 and 2). Blender's exporter writes each tangent to four
    places from its own reckoning, and a number that lies at the edge of its fourth place came out one way in one bake and the other way in the next: the
    file's bytes did not repeat. Fewer places leave fewer such edges. Only the three parts of the direction are rounded; the fourth number, the hand, is
    1 or -1 and stays. A rounded nothing is written as +0, never -0. The file keeps its length; every other byte stays."""
    import numpy as np, struct
    b = bytearray(open(file, 'rb').read()); n = struct.unpack_from('<I', b, 12)[0]; J = json.loads(bytes(b[20:20 + n])); base = 20 + n + 8; seen = set(); count = 0
    for m in J['meshes']:
        for p in m['primitives']:
            i = p['attributes'].get('TANGENT')
            if i is None or i in seen: continue
            seen.add(i); a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; assert a['componentType'] == 5126 and a['type'] == 'VEC4' and 'byteStride' not in v, file
            o = base + v.get('byteOffset', 0) + a.get('byteOffset', 0); T = np.frombuffer(bytes(b[o:o + a['count'] * 16]), dtype='<f4').reshape(-1, 4).copy()
            T[:, :3] = (np.round(T[:, :3].astype(np.float64), digits) + 0.0).astype('<f4'); b[o:o + a['count'] * 16] = T.tobytes(); count += a['count']
    open(file, 'wb').write(bytes(b)); print('TANGENTS ROUNDED', os.path.basename(file), count, 'tangents to', digits, 'places')
    return count

def export(objects, out, facts):
    """The set's files and its table. A part with a material that the look file holds no surface for is HELD: the page fails loudly on such a name
    (tests/world/tables.test.ts), so its file is written into `held/` beside the set and not among the set's files, and its row stands under `held` in the
    table, not under `parts`. Once the look holds the surface, the same script writes the file into the set (the lead's note n2380, point 2: pale-fungus)."""
    os.makedirs(out, exist_ok=True); table = []; held = []
    look = set(json.load(open(os.path.join(ROOT, CFG['look']['file']), encoding='utf8'))['surfaces']['byName'])
    for part in sorted({o['part'] for o in objects}):
        bpy.ops.object.select_all(action='DESELECT'); mine = [o for o in objects if o['part'] == part]
        for o in mine: o.select_set(True)
        bpy.context.view_layer.objects.active = mine[0]
        shapes = [o for o in mine if o.type == 'MESH']; nodes = nodes_of(part)
        waits = sorted({o.data.materials[0].name for o in shapes} - look); into = os.path.join(out, 'held') if waits else out; os.makedirs(into, exist_ok=True)
        file = os.path.join(into, part.split('.', 1)[1].replace('#', '.') + '.glb')
        bpy.ops.export_scene.gltf(filepath=file, export_format='GLB', use_selection=True, export_yup=True, export_apply=True, export_tangents=True, export_normals=True,
                                  export_texcoords=True, export_materials='EXPORT', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_attributes=True, export_extras=False, export_animations=False, export_cameras=False, export_lights=False)
        RT = SH.get('roundTangents')
        if RT and os.path.basename(file)[:-4] in RT['files']: round_tangents(file, RT['digits'])
        (held if waits else table).append({'part': part.split('#')[0], **({'piece': part.split('#')[1]} if '#' in part else {}), 'file': os.path.basename(file), 'materials': sorted({o.data.materials[0].name for o in shapes}),
                      'triangles': sum(len(p.vertices) - 2 for o in shapes for p in o.data.polygons), 'bytes': os.path.getsize(file),
                      'sha256': hashlib.sha256(open(file, 'rb').read()).hexdigest(), **({'waitsFor': waits} if waits else {}), **({'nodes': nodes} if nodes else {})})
    dressing = []                                                                                              # where each dressing part lies as built: its box, in the layout's frame
    for d in DRESSING:
        V = [v for sh in PARTS[d['part']].values() for v in sh.v]
        dressing.append({**d, 'min': [round(min(v[a] for v in V), 4) for a in range(3)], 'max': [round(max(v[a] for v in V), 4) for a in range(3)]})
    json.dump({'unit': UNIT, 'seed': SEED, 'blender': bpy.app.version_string, 'frame': 'the frame of world/layout.json, metres, +y up; every file stands at its place with no pose',
               'parts': table, 'held': held, 'maps': {}, 'triangles': sum(r['triangles'] for r in table), 'dressing': dressing, 'stone': facts},
              open(os.path.join(out, 'models.json'), 'w', encoding='utf8'), indent=1)
    for r in held: print('HELD', r['file'], r['triangles'], 'triangles', r['bytes'], 'bytes', 'waits for', r['waitsFor'])
    return table

def render(mats, png, view):
    """A working look at the stone alone, from the camera the layout gives the view's picture. Never the world's own frame."""
    Rr = SH['render']; sc = bpy.context.scene
    cam_of = [c for a in LAY['areas'] for c in a.get('cameras', []) if c['picture'] == CFG['keys'][CFG['views'][view]['beside']]['now']][0]
    p, la = cam_of['p'], cam_of['look_at']
    if flag('eye'): p = [float(v) for v in flag('eye').split(',')]; la = [float(v) for v in flag('at').split(',')]
    for name, m in mats.items():
        m.use_nodes = True; nt = m.node_tree; bsdf = nt.nodes.get('Principled BSDF'); look = Rr['surfaces'].get(name)
        bsdf.inputs['Base Color'].default_value = (*Rr['colours'].get(name, [0.4, 0.4, 0.4]), 1); bsdf.inputs['Roughness'].default_value = look['roughness'] if look else 0.85
        if not look: continue
        # a working stand-in for the material's sheet, which is the look's: its ground colour broken by a second one in patches of the place
        co = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); ramp = nt.nodes.new('ShaderNodeValToRGB'); mix = nt.nodes.new('ShaderNodeMixRGB')
        nz.inputs['Scale'].default_value = 1.0 / look['patchM']; nz.inputs['Detail'].default_value = 8.0; nz.inputs['Roughness'].default_value = 0.65
        ramp.color_ramp.elements[0].position = 0.5 - look['share01'] * 0.25; ramp.color_ramp.elements[1].position = 0.5 + (1 - look['share01']) * 0.25
        mix.inputs['Color1'].default_value = (*Rr['colours'][name], 1); mix.inputs['Color2'].default_value = (*look['second'], 1)
        nt.links.new(co.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], mix.inputs['Fac']); nt.links.new(mix.outputs['Color'], bsdf.inputs['Base Color'])
        if look.get('masks'):
            # and the look's masks, as a working stand-in for what the look lays by them on the page (src/core/draw.ts): moss where the file's red is full,
            # in the look's own moss colour (config/look.json, read by code), and wet where its green is full: darker and smooth, so that it mirrors the light.
            K = look['masks']; vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Color'; sep = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(vc.outputs['Color'], sep.inputs['Color'])
            def times(socket, by):
                m = nt.nodes.new('ShaderNodeMath'); m.operation = 'MULTIPLY'; m.use_clamp = True; m.inputs[1].default_value = by; nt.links.new(socket, m.inputs[0]); return m.outputs['Value']
            damp = nt.nodes.new('ShaderNodeMixRGB'); damp.blend_type = 'MULTIPLY'; damp.inputs['Color2'].default_value = (K['wetDark01'],) * 3 + (1,)
            nt.links.new(times(sep.outputs['Green'], K['wet01']), damp.inputs['Fac']); nt.links.new(mix.outputs['Color'], damp.inputs['Color1'])
            green = nt.nodes.new('ShaderNodeMixRGB'); green.inputs['Color2'].default_value = (*[v * K['mossBright'] for v in LOOK_FILE['surfaces']['mossColour']], 1)
            nt.links.new(times(sep.outputs['Red'], K['moss01']), green.inputs['Fac']); nt.links.new(damp.outputs['Color'], green.inputs['Color1']); nt.links.new(green.outputs['Color'], bsdf.inputs['Base Color'])
            dry = nt.nodes.new('ShaderNodeMapRange'); dry.inputs['To Min'].default_value = look['roughness']; dry.inputs['To Max'].default_value = K['wetRoughness']
            nt.links.new(times(sep.outputs['Green'], K['wet01']), dry.inputs['Value'])
            rough = nt.nodes.new('ShaderNodeMapRange'); rough.inputs['To Max'].default_value = K['mossRoughness']
            nt.links.new(times(sep.outputs['Red'], K['moss01']), rough.inputs['Value']); nt.links.new(dry.outputs['Result'], rough.inputs['To Min']); nt.links.new(rough.outputs['Result'], bsdf.inputs['Roughness'])
        if look.get('grainM'):
            # and its grain, a working stand-in for the sheet's normal map: small pits and ridges, so that a face does not read as poured
            gz = nt.nodes.new('ShaderNodeTexNoise'); bump = nt.nodes.new('ShaderNodeBump'); gz.inputs['Scale'].default_value = 1.0 / look['grainM']; gz.inputs['Detail'].default_value = 10.0; gz.inputs['Roughness'].default_value = 0.7
            bump.inputs['Strength'].default_value = look['grain01']; bump.inputs['Distance'].default_value = look['grainDeepM']
            if look.get('masks') and 'wetGrain01' in look['masks']:
                # standing water lies flat over the stone's grain: where the wet mask is full only wetGrain01 of the grain is left, so that a pool mirrors what is lit beyond it
                flat = nt.nodes.new('ShaderNodeMapRange'); flat.inputs['To Min'].default_value = look['grain01']; flat.inputs['To Max'].default_value = look['grain01'] * look['masks']['wetGrain01']
                nt.links.new(times(sep.outputs['Green'], look['masks']['wet01']), flat.inputs['Value']); nt.links.new(flat.outputs['Result'], bump.inputs['Strength'])
            nt.links.new(co.outputs['Object'], gz.inputs['Vector']); nt.links.new(gz.outputs['Fac'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
            if look.get('fibre'):
                # bark, as a working stand-in for the sheet: the grain runs along the root (by the file's own UV: round it and along it), ridges and dark furrows
                Fb = look['fibre']; mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (Fb['round'], Fb['along'], 1.0); gz.inputs['Scale'].default_value = 1.0; bump.inputs['Distance'].default_value = Fb['deepM']
                nt.links.new(co.outputs['UV'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], gz.inputs['Vector'])
                was = bsdf.inputs['Base Color'].links[0].from_socket; furrow = nt.nodes.new('ShaderNodeMapRange'); furrow.inputs['From Min'].default_value = 0.6; furrow.inputs['From Max'].default_value = 0.35
                dark = nt.nodes.new('ShaderNodeMixRGB'); dark.blend_type = 'MULTIPLY'; dark.inputs['Color2'].default_value = (Fb['dark01'],) * 3 + (1,)
                nt.links.new(gz.outputs['Fac'], furrow.inputs['Value']); nt.links.new(furrow.outputs['Result'], dark.inputs['Fac']); nt.links.new(was, dark.inputs['Color1']); nt.links.new(dark.outputs['Color'], bsdf.inputs['Base Color'])
        if look.get('gauze'):
            # gauze, as a working stand-in for the sheet's own cut-out: the skin is seen through, more in some places than in others, so that what is lit behind it glows through
            Gz = look['gauze']; az = nt.nodes.new('ShaderNodeTexNoise'); thin = nt.nodes.new('ShaderNodeMapRange'); az.inputs['Scale'].default_value = 1.0 / Gz['overM']; az.inputs['Detail'].default_value = 6.0
            thin.inputs['From Min'].default_value = Gz['from01']; thin.inputs['From Max'].default_value = Gz['to01']; thin.inputs['To Min'].default_value = Gz['least01']; thin.inputs['To Max'].default_value = Gz['most01']
            nt.links.new(co.outputs['Object'], az.inputs['Vector']); nt.links.new(az.outputs['Fac'], thin.inputs['Value']); nt.links.new(thin.outputs['Result'], bsdf.inputs['Alpha'])
    cam = bpy.data.cameras.new('view'); ob = bpy.data.objects.new('view', cam); sc.collection.objects.link(ob); sc.camera = ob
    ob.location = (p[0], -p[2], p[1])
    d = Vector((la[0] - p[0], -(la[2] - p[2]), la[1] - p[1])); ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cam.sensor_fit = 'VERTICAL'; cam.angle_y = math.radians(float(flag('vfov', cam_of['vfov_deg']))); cam.clip_start = 0.02; cam.clip_end = 200
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = Rr['sun']; sun.angle = math.radians(2); so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so)
    so.rotation_euler = Vector((SUN.x, -SUN.z, SUN.y)).to_track_quat('Z', 'Y').to_euler()
    lamp = bpy.data.lights.new('lamp at the eye', 'POINT'); lamp.energy = Rr['lampW']; lamp.color = Rr['lampColour']; lamp.shadow_soft_size = 0.1
    lo = bpy.data.objects.new('lamp at the eye', lamp); sc.collection.objects.link(lo); lf = Rr['lampFromEyeM']; lo.location = (p[0] + lf[0], -(p[2] + lf[2]), p[1] + lf[1])
    dark = bpy.data.materials.new('dark beyond'); dark.use_nodes = True; dark.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value = (*Rr['beyondColour'], 1)
    b0, b1 = AREA['bounds']['min'], AREA['bounds']['max']; m = Rr['beyondM']
    def dark_box(lo, hi):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=((lo[0] + hi[0]) / 2, -(lo[2] + hi[2]) / 2, (lo[1] + hi[1]) / 2)); o = bpy.context.object
        o.scale = (hi[0] - lo[0], hi[2] - lo[2], hi[1] - lo[1]); o.data.materials.append(dark)
    dark_box([b0[0] - m, AREA['floor_y'] - m, b0[2] - m], [b1[0] + m, AREA['floor_y'] - Rr['earthBelowFloorM'], b1[2] + m])     # the ground the hall stands in
    inner = min(abs(s['centre'][0]) - s['size'][0] / 2 for s in AREA['solids'] if s['kind'] == 'wall' and s['size'][2] > s['size'][0])   # the side walls' inner faces
    for sx in (-1, 1):                                                                                                       # what stands beyond the hall: the ground beside it, and the mass at its four corners
        x0, x1 = sorted((sx * b1[0], sx * (b1[0] + m)))
        dark_box([x0, AREA['floor_y'] - m, b0[2] - m], [x1, AREA['floor_y'] + Rr['earthBelowFloorM'], b1[2] + m])
        x0, x1 = sorted((sx * inner, sx * (b1[0] + m)))
        dark_box([x0, AREA['floor_y'] - m, b0[2] - m], [x1, b1[1], b0[2]]); dark_box([x0, AREA['floor_y'] - m, b1[2]], [x1, b1[1], b1[2] + m])
    fill = bpy.data.lights.new('working fill', 'POINT'); fill.energy = Rr['fillW']; fill.shadow_soft_size = 0.5
    fo = bpy.data.objects.new('working fill', fill); sc.collection.objects.link(fo)
    fo.location = ((b0[0] + b1[0]) / 2, -(b0[2] + b1[2]) / 2, lerp(AREA['floor_y'], b1[1], Rr['fillHeight01']))
    # The daylight of each opening (kit/03-METHOD.md, Fog and sun shafts: inside, a shaft is the daylight of one opening, with a light of its own).
    # The layout names each in `fires`. The light stands outside, behind the hole of the layout that lies nearest its point, and the hole's own stone cuts its edges.
    Sh = Rr['shafts']; holes = [s for s in AREA['solids'] if s['kind'] == 'void']
    for f in AREA.get('fires', []):
        hole = min(holes, key=lambda s: (Vector(s['centre']) - Vector(f['p'])).length); c = Vector(hole['centre']); thin = min(range(3), key=lambda a: hole['size'][a])
        said = [float(v) for v in re.findall(r'-?\d+(?:\.\d+)?', f['note'].split('(')[-1])] if '(' in f['note'] else None    # a patch the note gives as a point
        to = Vector(said[:3]) if said and len(said) >= 3 else Vector((c.x, AREA['floor_y'], c.z)) if thin == 1 else None
        if f['name'] in Sh.get('lands', {}): to = Vector(Sh['lands'][f['name']]['at'])                                       # a reading newer than the fire's note
        if to is None: continue
        land = Sh.get('lands', {}).get(f['name'], {}); behind = Sh['behindM']; face = land.get('cutOnInnerFace') and thin != 1
        if face:
            # Addendum 014, rules 1 and 3: the edge that cuts this shaft is the void's edge on the wall's inner face; the wall's thickness behind that face cuts nothing.
            # So the light is aimed through the middle of the opening on that face, stands far off so that its rays run nearly side by side, and of the stone
            # only a mask in the plane of that face, with the opening's own hole, stands in its way; what hangs in the hall cuts it as before.
            side = -1 if c[thin] > MID[thin] else 1; c = c.copy(); c[thin] += side * hole['size'][thin] / 2; behind = land['behindM']
        d = (to - c).normalized()
        along = LOOK_FILE.get('inside', {}).get('shaftAlongByFire', {}).get(f['name'], {}).get('along') if isinstance(LOOK_FILE.get('inside', {}).get('shaftAlongByFire', {}).get(f['name']), dict) else None
        if along: d = Vector(along).normalized()                                                                             # the light's direction is the look's number (the lead's note n2170, point 3): read, never set here
        print('SHAFT', f['name'], 'direction', [round(v, 3) for v in d], 'fall %.1f degrees' % math.degrees(math.asin(-d.y)), 'from the look file' if along else 'from the patch of shapes.json or the note')
        at = c - d * behind; far = behind / Sh['behindM']
        sp = bpy.data.lights.new('daylight: ' + f['name'], 'SPOT'); sp.energy = Sh['watts'] * far * far; sp.color = Sh['colour']; sp.shadow_soft_size = Sh['softM'] * far
        sp.spot_size = 2 * math.atan(max(hole['size']) * Sh['coneTimes'] / 2 / behind); sp.spot_blend = 0.3
        so2 = bpy.data.objects.new(sp.name, sp); sc.collection.objects.link(so2); so2.location = (at.x, -at.z, at.y)
        if face:
            o1, o2 = [a for a in range(3) if a != thin]; deep = c[thin] - side * land['maskInM']; big = land['maskM']; V = []
            for half in ((big, big), (hole['size'][o1] / 2, hole['size'][o2] / 2)):
                for s1, s2 in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    q = [0.0, 0.0, 0.0]; q[thin] = deep; q[o1] = hole['centre'][o1] + s1 * half[0]; q[o2] = hole['centre'][o2] + s2 * half[1]; V.append((q[0], -q[2], q[1]))
            me = bpy.data.meshes.new('mask of ' + f['name']); me.from_pydata(V, [], [[k, (k + 1) % 4, 4 + (k + 1) % 4, 4 + k] for k in range(4)]); me.update()
            mask = bpy.data.objects.new(me.name, me); sc.collection.objects.link(mask); mask.visible_camera = False
            kinds = {f'{UNIT}.{slug(o["name"])}': o['kind'] for o in AREA['solids']}; stops = bpy.data.collections.new('what stands in the way of ' + sp.name); stops.objects.link(mask)
            for o in sc.collection.objects:
                if o.type == 'MESH' and 'part' in o.keys() and kinds.get(o['part']) not in ('wall', 'ceiling'): stops.objects.link(o)
            so2.light_linking.blocker_collection = stops
        so2.rotation_euler = Vector((d.x, -d.z, d.y)).to_track_quat('-Z', 'Y').to_euler()
        print('SHAFT', f['name'], 'through', hole['name'], 'toward', [round(v, 2) for v in to], 'direction', [round(v, 3) for v in d], 'fall over the floor, degrees', round(math.degrees(math.asin(-d.y)), 1))
        dust = Sh.get('dust')
        if dust:
            # Dust in the shaft, for the working look only: small pale flecks that hang in the air between the opening and where its light lands.
            # A fleck shows where the daylight meets it and is lost in the dark beside the shaft. Never a file of the hall: nothing of it is exported.
            rng = rng_for('dust: ' + f['name']); side = d.cross(Vector((0, 1, 0))).normalized(); over = side.cross(d); far = (to - c).length; verts = []; faces = []
            def any_way():
                while True:
                    v = Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-1, 1)))
                    if 0.05 < v.length <= 1: return v.normalized()
            for _ in range(int(dust['count'])):
                turn = rng.uniform(0, 2 * math.pi); out = dust['acrossM'] * math.sqrt(rng.random())
                q = c + d * rng.uniform(0, far) + side * (out * math.cos(turn)) + over * (out * math.sin(turn)); size = rng.uniform(*dust['sizeM'])
                e1 = any_way(); e2 = e1.cross(any_way()).normalized()
                for corner in (e1 * size, e2 * size * 0.8 - e1 * size * 0.5, -e2 * size * 0.8 - e1 * size * 0.5):
                    w = q + corner; verts.append((w.x, -w.z, w.y))
                faces.append((len(verts) - 3, len(verts) - 2, len(verts) - 1))
            me = bpy.data.meshes.new('dust: ' + f['name']); me.from_pydata(verts, [], faces); fleck = bpy.data.materials.new('dust'); fleck.use_nodes = True
            fb = fleck.node_tree.nodes.get('Principled BSDF'); fb.inputs['Base Color'].default_value = (*dust['colour'], 1); fb.inputs['Roughness'].default_value = 0.9
            me.materials.append(fleck); sc.collection.objects.link(bpy.data.objects.new(me.name, me))
            print('DUST', f['name'], len(faces), 'flecks within', dust['acrossM'], 'm of the shaft\'s middle line,', round(far, 2), 'm long')
    air = bpy.data.materials.new('mist and dust'); air.use_nodes = True; nt = air.node_tree; nt.nodes.remove(nt.nodes.get('Principled BSDF'))
    vol = nt.nodes.new('ShaderNodeVolumeScatter'); vol.inputs['Density'].default_value = Sh['mistPerM']; vol.inputs['Anisotropy'].default_value = Sh['mistForward01']
    nt.links.new(vol.outputs['Volume'], nt.nodes['Material Output'].inputs['Volume'])
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=((b0[0] + b1[0]) / 2, -(b0[2] + b1[2]) / 2, (AREA['floor_y'] + b1[1]) / 2)); o = bpy.context.object
    o.scale = (b1[0] - b0[0], b1[2] - b0[2], b1[1] - AREA['floor_y']); o.data.materials.append(air)
    for op in AREA['openings']:                                                                                              # a way in or on is a dark threshold
        c = op['centre']; out = -1 if c[2] < (b0[2] + b1[2]) / 2 else 1
        dark_box([c[0] - op['width'], c[1] - op['height'], c[2] + out * m], [c[0] + op['width'], c[1] + op['height'], c[2] + out * (m + 0.2)])
    sc.world = bpy.data.worlds.new('plain sky'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = Rr['skyStrength']
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.8, 0.82, 0.8, 1)
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(flag('samples', Rr['samples'])); sc.cycles.use_denoising = True
    scale = float(flag('scale', Rr['scale']))
    sc.render.resolution_x = int(cam_of['picture_size'][0] * scale); sc.render.resolution_y = int(cam_of['picture_size'][1] * scale); sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = png; sc.view_settings.view_transform = 'Standard'
    bpy.ops.render.render(write_still=True)

def build_torrents():
    """Torrents through the side walls of a hall (world/layout.json, the escape's `changes` for the hall of roots: "torrents burst through both side walls
    2.5 to 3 m up"; S13 has them as broad brown fans of falling water with pale foam at their feet): one part of the dressing, no thing of the layout, no state,
    no stop of the body. Each torrent leaves its wall between the heights the shapes give (`fromYM`, over the hall's floor), through the hole the layout has in
    that wall where the shapes name one (`through`) and at the place along the wall they name where they name none (`atZ`), and falls as thrown water does: out
    at outMps, down by gravityMps2, to the hall's floor. Its body is one sheet, round across, wider and thicker the farther it has fallen, with streaks that run
    along the flow; thin jets leave the same hole beside it; foam boils where it lands. No point of it comes nearer the walker's way than wayClearM. The surface
    is a stand-in until the look holds a water of its own (the lead's note n3000 of Dec 5, 2026, 7:08 AM MT, point 3). The same torrents in every set, cut coarser in a smaller one."""
    K = SH['torrents']; hall = next(a for a in LAY['areas'] if str(a['id']) == str(K['area'])); solids = {s['name']: s for s in hall['solids']}
    part = f'{UNIT}.{slug(K["name"])}'; water = shape(part, slug(K['material'])); foam = shape(part, slug(K['foamMaterial'])); J, FO = K['jets'], K['foam']
    floor = hall['floor_y']; g = K['gravityMps2']; coarse = 2 if TIER.get('folder') else 1; n, k = K['alongSteps'] // coarse, K['acrossSteps'] // coarse
    way = [q['p'] for q in AREA['path']]; body = CFG['walk']['bodyWidthM'] / 2; mid = (hall['bounds']['min'][0] + hall['bounds']['max'][0]) / 2
    def off_way(x, z):
        best = 1e9
        for a, b in zip(way, way[1:]):
            l2 = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2; u = 0 if l2 == 0 else max(0.0, min(1.0, ((x - a[0]) * (b[0] - a[0]) + (z - a[2]) * (b[2] - a[2])) / l2))
            best = min(best, math.hypot(x - (a[0] + u * (b[0] - a[0])), z - (a[2] + u * (b[2] - a[2]))))
        return best
    def faced(P, quad, toward):
        """A face wound so that it looks the way `toward` points."""
        a, b, c = Vector(P[quad[0]]), Vector(P[quad[1]]), Vector(P[quad[2]]); nrm = (b - a).cross(c - a)
        if nrm.length == 0: nrm = (Vector(P[quad[2]]) - a).cross(Vector(P[quad[3]]) - a)
        return quad if nrm.dot(Vector(toward)) >= 0 else quad[::-1]
    FT = K.get('foamTint')   # where the shapes give it, every point says how far it wears the surface's second tint (`_TINT`): the look's torrent water turns to foam there
    AL = K.get('along')   # where the shapes ask for it (the look builder's mail of Dec 5, 2026, 4:55 PM MT: without it the water's streaks follow each face's tangent and turn from face to face), every point says the way the water runs there (`_ALONG`): down its own arc on a sheet, a ribbon and a jet, straight down on foam and froth
    FW = K.get('flow')   # take 10 (the look builder's mail of Dec 5, 2026, 7:17 PM MT: its drawer lays the grain by the place in the world, and a way along that differs from point to point makes the grain swirl into rows): every point says its place in the flow (`_FLOW`), two numbers in metres: across the fall (its place along the wall, the file's z) and down the fall (how far the water has run from the lip along its own arc; for foam and drops how far under the lip's upper edge), running on without a break over each torrent
    flow_top = hall['floor_y'] + K['fromYM'][1]
    SI = K.get('silt')   # take 20 (the deputy's note n3067 of Dec 7, 2026, 10:03 AM MT: brown, dull, no white veins, no gloss): where the shapes give it, a point without foam is marked as deep water (silt.masks) and the mark rises to the one handed in as its share of foam reaches silt.foamAt; without the key the bytes as before
    def lay(sh, P, F, UV, C, t, A=None, FL=None):
        if SI: C = [tuple(lerp(SI['masks'][k], c[k], min(1.0, ti / SI['foamAt'])) for k in range(3)) for c, ti in zip(C, t if isinstance(t, list) else [t] * len(P))]
        sh.add(P, F, UV, C)
        if FT: sh.tint += t if isinstance(t, list) else [t] * len(P)
        if AL: sh.along += A if A is not None else [(0.0, -1.0, 0.0)] * len(P)
        if FW: sh.flow += FL if FL is not None else [(q[2], max(0.0, flow_top - q[1])) for q in P]
    wm, fm = tuple(K['masks']), tuple(FO['masks']); facts = {'torrents': 0, 'jets': 0, 'foam': 0, 'each': []}; nearest = 1e9
    for E in K['each']:
        wall = solids[E['wall']]; lo, hi = box_of(wall); d = 1 if wall['centre'][0] < mid else -1; face = hi[0] if d > 0 else lo[0]   # d: the way into the hall from this wall
        y_lo, y_hi, w0, z0 = floor + K['fromYM'][0], floor + K['fromYM'][1], K['widthM'], E.get('atZ')
        if E.get('through'):
            glo, ghi = box_of(solids[E['through']]); z0 = solids[E['through']]['centre'][2]; y_lo, y_hi, w0 = max(y_lo, glo[1]), min(y_hi, ghi[1]), min(w0, ghi[2] - glo[2])
        rng = rng_for('torrents:' + E['wall']); seed = rng.uniform(0, 100); v = rng.uniform(*K['outMps']); y0, h0 = (y_lo + y_hi) / 2, (y_hi - y_lo) / 2
        x0 = face - d * K['insideM']; T = math.sqrt(2 * (y0 - floor) / g); top, bot, along, was = [], [], 0.0, None; BFQ = {}
        for i in range(n + 1):
            s = i / n; tau = T * s; cx, cy = x0 + d * v * tau, y0 - 0.5 * g * tau * tau; L = math.hypot(v, g * tau); nx, ny = d * g * tau / L, v / L   # the sheet's own up: square to its fall, out into the hall and up
            if was: along += math.hypot(cx - was[0], cy - was[1])
            was = (cx, cy); half = w0 / 2 + K['spreadM'] / 2 * s ** K['spreadPower']; up_m, dn_m = lerp(h0, K['upM'], s), lerp(h0, K['downM'], s); ta, ba = [], []
            RG = K.get('rag'); rag = [0.0, 0.0] if not RG else [RG['edgeM'] * s * noise.noise(Vector((s * RG['along'] + seed, 7.0 * e, seed))) for e in (-1, 1)]   # its two edges torn: tongues that grow as it falls
            for m in range(k + 1):
                u = -1 + 2 * m / k; prof = max(0.0, 1 - u * u) ** K['roundPower']; z = z0 + u * (half + rag[0 if u < 0 else 1] * abs(u))
                streak = K['streakM'] * noise.noise(Vector((u * K['streaks'] + seed, s * K['streakAlong'], seed)))   # streaks run along the flow: fast across it, slow along it
                if RG: streak += RG['lumpM'] * s * noise.noise(Vector((u * RG['lumps'] + seed, s * RG['lumpsAlong'] + seed, 3.0)))   # and its face broken into lumps, more the farther it has fallen
                up = max(0.0, up_m * prof + streak * min(1.0, 3 * prof)); dn = dn_m * prof
                if K.get('underRough'): dn *= 1 + K['underRough']['gain'] * noise.noise(Vector((u * K['underRough']['across'] + seed, s * K['underRough']['along'] + seed, 21.0)))   # take 21: where the shapes give it, the body's under face swells and sinks in lumps; without the key as before
                FY = K.get('fray')   # take 24 (the deputy's line of Dec 7, 2026, 12:12 PM MT: clean outlines, no torn water): where the shapes give it, the body thins to tongues from fray.fromS of its fall on, in patches that run along the flow; without the key as before
                if FY and s > FY['fromS']: fq = max(FY['least01'], 1 - ((s - FY['fromS']) / (1 - FY['fromS'])) ** FY['power'] * min(1.0, max(0.0, FY['bias'] + FY['gain'] * noise.noise(Vector((u * FY['across'] + seed, s * FY['along'] + seed, 31.0)))))); BFQ[(i, m)] = fq; fq = fq if FY.get('cut01') is None else max(FY['least01'], (fq - FY['cut01']) / (1 - FY['cut01'])); up *= fq; dn *= fq   # take 29: where the shapes give it (fray.cut01), the body thins to its least by the time its share falls to cut01, and has no face where all four corners of the face are at or under it (below): holes torn into the fall; without the key the bytes as before
                tw = 0.0 if not FT else min(1.0, max(0.0, max(1 - s / FT['lipS'], (s - FT['footS']) / (1 - FT['footS']), FT.get('edgeGain', 1.0) * (abs(u) - FT['edge01']) / (1 - FT['edge01']), FT['crest'] * s * streak / K['streakM'])
                                                    * (1 + FT['patch01'] * noise.noise(Vector((u * FT['patches'] + seed, s * FT['patchesAlong'], 11.0))))))   # foam at the lip, at the foot, along the torn edges and on the crests, in patches
                for row, off in ((ta, up), (ba, -dn)):
                    x, y = cx + nx * off, max(floor, cy + ny * off)
                    if (x - face) * d > 0: x = face + d * max(0.0, (x - face) * d); x = mid - d * max(K['wayClearM'], (mid - x) * d)   # past the wall's face, no point comes nearer the way than wayClearM
                    row.append(((x, y, z), (z / K['tileM'], along / K['tileM']), tw if row is ta else tw * (FT['under01'] if FT else 0), (d * v / L, -g * tau / L, 0.0))); nearest = min(nearest, off_way(x, z)) if (x - face) * d > 0 else nearest
            top.append(ta); bot.append(ba)
        TR = K.get('torn')   # take 6: the sheet torn into ribbons (S13 has torn white water): one body at the lip, apart the farther they fall, each on its own arc, thinner and whiter as it falls
        sheets = [(top, bot, k)]
        if TR:
            tr = rng_for('torrents-torn:' + E['wall']); kr = max(2, TR['acrossSteps'] // coarse); nr = TR['ribbons']; sheets = [(top, bot, k)] if TR.get('over') else []   # take 17: where the shapes ask for it (`over`) the fall's one body stays under its ribbons; without the key the ribbons alone, as before
            for r in range(nr):
                ur = -1 + 2 * (r + 0.5 + tr.uniform(-TR['jitter01'], TR['jitter01'])) / nr; prof_g = max(TR['least01'], max(0.0, 1 - ur * ur) ** K['roundPower'])
                vr = v * (1 + TR.get('faster01', 0.0) + tr.uniform(-TR['speed01'], TR['speed01'])); yr = y0 + h0 * TR['high01'] * tr.uniform(-1, 1) * prof_g; Tr = math.sqrt(2 * (yr - floor) / g); sd = tr.uniform(0, 100); rt, rb, alr, wasr, gqs = [], [], 0.0, None, []
                SL = TR.get('slow'); slow = bool(SL) and tr.random() < SL['share']; ride = tr.uniform(*TR['ride01']) if TR.get('ride01') and not slow else 0.0; peel = tr.uniform(0.0, TR['peelM']) if TR.get('peelM') and not slow else 0.0   # take 21 (the deputy's note n3067: then the edges): where the shapes give them, a ribbon rides on the body's face (ride01) and peels off it as it falls (peelM), and a share of the ribbons (slow) leaves the lip slower and falls under the arc; without the keys the bytes as before
                WD = TR.get('widths'); wq = tq = 1.0   # take 39 (the deputy's note n3114 of Dec 8, 2026, 12:38 PM MT, the lead's word in it: "break the evenness (strands of unlike width, gaps between them, a few thicker ropes)"): where the shapes give it (torn.widths), each ribbon draws its own width from numbers of its own (so that no other draw moves): a share ropes01 of them are ropes, ropeTimes as wide and ropeThick as thick; the others are thin strands between thinTimes' two ends, as thick as their width to the power thickPower; without the key the bytes as before
                if WD: wdr = rng_for('torrents-widths:' + E['wall'] + ':' + str(r)); rope = wdr.random() < WD['ropes01']; wq = wdr.uniform(*WD['ropeTimes']) if rope else WD['thinTimes'][0] * (WD['thinTimes'][1] / WD['thinTimes'][0]) ** wdr.random(); tq = WD['ropeThick'] if rope else wq ** WD['thickPower']
                if slow: vr = v * tr.uniform(*SL['speed01'])
                for i in range(n + 1):
                    s = i / n; tau = Tr * s; cx, cy = x0 + d * vr * tau, yr - 0.5 * g * tau * tau; L = math.hypot(vr, g * tau); nx, ny = d * g * tau / L, vr / L
                    if wasr: alr += math.hypot(cx - wasr[0], cy - wasr[1])
                    wasr = (cx, cy); half = w0 / 2 + K['spreadM'] / 2 * s ** K['spreadPower']; fill = lerp(1.05, TR['fill01'], min(1.0, s / TR['partS']))
                    zc = z0 + ur * half + TR['wanderM'] * s * noise.noise(Vector((s * TR['wanderAlong'] + sd, sd, 5.0)))
                    wr = half / nr * fill * (1 - TR['narrower01'] * s) * (1 + TR['uneven01'] * noise.noise(Vector((s * 3.0 + sd, 9.0, sd))))
                    GO = TR.get('gouts'); gq = 1.0 if not GO else max(GO['least01'], 1 - GO['deep01'] * min(1.0, s / GO['byS']) * min(1.0, max(0.0, 0.5 + GO['gain'] * noise.noise(Vector((s * GO['along'] + sd * 1.7, sd, 13.0))))))   # take 12: a ribbon pinched and swollen along its fall, torn into gouts (without the key as before)
                    wr *= gq * wq
                    if slow: wr *= SL.get('wider', 1.0)
                    if ride or peel or TR.get('flutterM'): lift = ride * lerp(h0, K['upM'], s) * prof_g + peel * s * s + (TR['flutterM'] * s * noise.noise(Vector((s * TR['flutterAlong'] + sd * 2.3, sd, 17.0))) if TR.get('flutterM') else 0.0); cx += nx * lift; cy += ny * lift   # take 24: where the shapes give it (torn.flutterM), a ribbon swings off its arc as it falls, so that no strand is a straight line; without the key as before
                    thin = (1 - TR['thinner01'] * s) * prof_g * gq ** 0.5 * (SL.get('flat01', 1.0) if slow else TR.get('flat01', 1.0)) * tq; up_m, dn_m = lerp(h0, K['upM'], s) * thin, lerp(h0, K['downM'], s) * thin; ta, ba = [], []
                    for m in range(kr + 1):
                        ul = -1 + 2 * m / kr; prof = max(0.0, 1 - ul * ul) ** 0.5; ug = ur + ul / nr; z = zc + ul * wr
                        streak = K['streakM'] * noise.noise(Vector((ug * K['streaks'] + seed, s * K['streakAlong'], seed)))
                        if RG: streak += RG['lumpM'] * s * noise.noise(Vector((ug * RG['lumps'] + seed, s * RG['lumpsAlong'] + seed, 3.0)))
                        up = max(0.0, up_m * prof + streak * min(1.0, 3 * prof)); dn = dn_m * prof
                        tw = 0.0 if not FT else min(1.0, max(0.0, max(1 - s / FT['lipS'], TR['white01'] * s ** TR['whitePower'], FT.get('edgeGain', 1.0) * (abs(ul) - FT['edge01']) / (1 - FT['edge01']) * min(1.0, s / TR['partS']), FT['crest'] * s * streak / K['streakM'])
                                                            * (1 + FT['patch01'] * noise.noise(Vector((ug * FT['patches'] + seed, s * FT['patchesAlong'], 11.0))))))
                        for row, off in ((ta, up), (ba, -dn)):
                            x, y = cx + nx * off, max(floor, cy + ny * off)
                            if (x - face) * d > 0: x = face + d * max(0.0, (x - face) * d); x = mid - d * max(K['wayClearM'], (mid - x) * d)
                            row.append(((x, y, z), (z / K['tileM'], alr / K['tileM']), tw if row is ta else tw * (FT['under01'] if FT else 0), (d * vr / L, -g * tau / L, 0.0))); nearest = min(nearest, off_way(x, z)) if (x - face) * d > 0 else nearest
                    rt.append(ta); rb.append(ba); gqs.append(gq)
                sheets.append((rt, rb, kr, gqs))
                SPL = TR.get('splash')   # take 48 (the deputy's note n3149 of Dec 8, 2026, the lead's order in it: "a modelled foot where they strike (broken water; no new look key)"): where the shapes give it (torn.splash), each ribbon throws `each` short tatters up from where it strikes the floor: each flies its own small arc (highM high, on01 of the ribbon's speed onward, a share back01 of them thrown back toward the wall, sideMps to either side, flight01 of its whole flight), narrow and thin, torn by gouts of its own and pale with foam; numbers of its own, so that no other draw moves; without the key nothing here, the bytes as before
                if SPL and not slow:
                    sp = rng_for('torrents-splash:' + E['wall'] + ':' + str(r)); ns, ks = max(3, SPL['steps'] // coarse), max(2, SPL['acrossSteps'] // coarse)
                    for b in range(sp.randint(*SPL['each'])):
                        xs = x0 + d * vr * Tr; xs = mid - d * max(K['wayClearM'] + SPL['clearM'], (mid - xs) * d); vy = math.sqrt(2 * g * sp.uniform(*SPL['highM'])); vh = vr * sp.uniform(*SPL['on01']) * (-1 if sp.random() < SPL['back01'] else 1); vz = sp.uniform(-1, 1) * SPL['sideMps']; Ts = 2 * vy / g * sp.uniform(*SPL['flight01'])
                        sd2 = sp.uniform(0, 100); zs = zc + sp.uniform(-1, 1) * SPL['scatterM']; ws = sp.uniform(*SPL['widthM']); st, sb, sg, als, wass = [], [], [], 0.0, None
                        for i in range(ns + 1):
                            s = i / ns; tau = Ts * s; cx, cy, cz = xs + d * vh * tau, floor + vy * tau - 0.5 * g * tau * tau, zs + vz * tau; vyt = vy - g * tau; L = math.hypot(vh, vyt); nx, ny = -d * vyt / L, abs(vh) / L
                            if vh < 0: nx = -nx
                            if wass: als += math.hypot(cx - wass[0], cy - wass[1])
                            wass = (cx, cy); gq = max(SPL['least01'], 1 - SPL['deep01'] * min(1.0, max(0.0, 0.5 + SPL['gain'] * noise.noise(Vector((s * SPL['along'] + sd2 * 1.7, sd2, 23.0))))))
                            wr = ws * (1 - SPL['narrower01'] * s) * gq; th = SPL['thickM'] * (1 - SPL['thinner01'] * s) * gq ** 0.5; ta, ba = [], []
                            for m in range(ks + 1):
                                ul = -1 + 2 * m / ks; prof = max(0.0, 1 - ul * ul) ** 0.5; z = cz + ul * wr; tw = min(1.0, lerp(SPL['tint01'][0], SPL['tint01'][1], s) + SPL['edgeTint'] * abs(ul))
                                for row, off in ((ta, th * prof), (ba, -th * prof)):
                                    x, y = cx + nx * off, max(floor, cy + ny * off)
                                    x = face + d * max(SPL['clearM'], (x - face) * d); x = mid - d * max(K['wayClearM'], (mid - x) * d)   # second form: no point of a tatter behind the wall's face or nearer it than clearM
                                    row.append(((x, y, z), (z / K['tileM'], als / K['tileM']), tw if row is ta else tw * (FT['under01'] if FT else 0), (d * vh / L, vyt / L, 0.0))); nearest = min(nearest, off_way(x, z)) if (x - face) * d > 0 else nearest
                            st.append(ta); sb.append(ba); sg.append(gq)
                        sheets.append((st, sb, ks, sg, 'splash')); facts['splashes'] = facts.get('splashes', 0) + 1
            facts['ribbons'] = facts.get('ribbons', 0) + nr
        bcut = (K.get('fray') or {}).get('cut01')   # take 29: the body's own cut (fray.cut01); None without the key
        for sheet in sheets:
            g_top, g_bot, kk = sheet[:3]; cut = (TR.get('gouts') or {}).get('cut01') if TR and len(sheet) > 3 else None   # take 24: where the shapes give it (torn.gouts.cut01), a ribbon has no face where its gout is thinner than that at both ends of the face: torn into tatters; without the key every face, as before
            for grid, sign in ((g_top, 1), (g_bot, -1)):
                P = [q[0] for line in grid for q in line]; idx = lambda i, m: i * (kk + 1) + m
                F = [faced(P, [idx(i, m), idx(i, m + 1), idx(i + 1, m + 1), idx(i + 1, m)], (sign * d, sign * 0.35, 0.0) if len(sheet) < 5 else (0.0, float(sign), 0.0)) for i in range(len(grid) - 1) for m in range(kk) if (not cut or max(sheet[3][i], sheet[3][i + 1]) > cut) and (bcut is None or len(sheet) > 3 or max(BFQ.get((i, m), 1.0), BFQ.get((i, m + 1), 1.0), BFQ.get((i + 1, m), 1.0), BFQ.get((i + 1, m + 1), 1.0)) > bcut)]
                lay(water, P, F, [q[1] for line in grid for q in line], [wm] * len(P), [q[2] for line in grid for q in line], [q[3] for line in grid for q in line], [(q[1][0] * K['tileM'], q[1][1] * K['tileM']) for line in grid for q in line])
        facts['torrents'] += 1; foot_x, foot_half = x0 + d * v * T, w0 / 2 + K['spreadM'] / 2
        for j in range(J['count']):                                                                                       # thin jets from the same hole, beside the sheet
            vj, a, vy = rng.uniform(*J['outMps']), math.radians(rng.uniform(-J['fanDeg'], J['fanDeg'])), rng.uniform(0, J['upMps'])
            p0 = Vector((x0, rng.uniform(y_lo, y_hi), z0 + rng.uniform(-0.5, 0.5) * w0)); vel = Vector((d * vj * math.cos(a), vy, vj * math.sin(a)))
            tj = (vy + math.sqrt(vy * vy + 2 * g * (p0.y - floor))) / g; steps = max(3, J['steps'] // coarse); rings, tot = [], 0.0
            for i in range(steps + 1):
                tau = tj * i / steps; c = p0 + vel * tau + Vector((0, -0.5 * g * tau * tau, 0)); t = (vel + Vector((0, -g * tau, 0))).normalized()
                if (c.x - face) * d > 0: c.x = mid - d * max(K['wayClearM'] + J['radiusM'][0], (mid - c.x) * d)
                e1 = t.cross(Vector((0, 0, 1))).normalized(); e2 = t.cross(e1); r = lerp(J['radiusM'][0], J['radiusM'][1], i / steps)
                if rings: tot += (c - rings[-1][0]).length
                rings.append((c, [c + (e1 * math.cos(2 * math.pi * q / J['sides']) + e2 * math.sin(2 * math.pi * q / J['sides'])) * r for q in range(J['sides'])], tot))
            P = [tuple(p) for _, ring, _ in rings for p in ring]; UV = [(q / J['sides'], tot / K['tileM']) for _, ring, tot in rings for q in range(len(ring))]; S = J['sides']
            for p in P:
                if (p[0] - face) * d > 0: nearest = min(nearest, off_way(p[0], p[2]))
            F = [faced(P, [i * S + q, i * S + (q + 1) % S, (i + 1) * S + (q + 1) % S, (i + 1) * S + q], Vector(P[i * S + q]) + Vector(P[i * S + (q + 1) % S]) - 2 * rings[i][0]) for i in range(steps) for q in range(S)]
            lay(water, P, F, UV, [wm] * len(P), [lerp(FT['jet01'][0], FT['jet01'][1], i / steps) for i in range(steps + 1) for q in range(S)] if FT else 0.0, [tuple((rings[min(i + 1, steps)][0] - rings[max(i - 1, 0)][0]).normalized()) for i in range(steps + 1) for q in range(S)], [(ring[q][2], tot) for _, ring, tot in rings for q in range(S)]); facts['jets'] += 1
        CL = FO.get('clusters')                                                                                           # take 23: where the shapes give it (foam.clusters), foam stands in masses at the foot: each a mound (a smooth core) under many small round lumps; without the key nothing here, as before
        for j in range(CL['count'] if CL else 0):
            MR, MH = rng.uniform(*CL['radiusM']), rng.uniform(*CL['heightM']); z = z0 + rng.uniform(-1, 1) * foot_half * CL['spread01']; x = foot_x + d * rng.uniform(-FO['alongM'], FO['alongM']) * CL['spread01']
            MZ = MR * rng.uniform(*CL['stretchZ']) if CL.get('stretchZ') else MR                                   # second form: a mound may be longer along the foot line than across it (clusters.stretchZ)
            if CL.get('towardWayM'): x = foot_x + d * rng.uniform(*CL['towardWayM'])                                # and stand from the foot line toward the way (clusters.towardWayM, metres; the rule of the way's clear width below still holds it off)
            EN = CL.get('ends')                                                                                     # and a share of the mounds stands at the two ends of the foot line, beside the fall (clusters.ends)
            if EN and rng.uniform(0, 1) < EN['share01']: z = z0 + rng.choice((-1, 1)) * foot_half * rng.uniform(*EN['at01']); x = foot_x - d * rng.uniform(*EN['backM'])
            reach = MR * (1 + (CL['billow']['gain01'] if CL.get('billow') else 0.0)) + CL['lumpRadiusM'][1] * (1 + FO['rough01'])
            x = mid - d * max(K['wayClearM'] + reach, (mid - x) * d); x = face + d * max(reach * 0.5, (x - face) * d); c0 = Vector((x, floor, z))
            def ball(c, r, h, A, B, tint, lo, rz=None, bil=None):                                  # third form: with `bil` (clusters.billow) the ball's skin swells in rounded heads with creases between them (a sum of the noise's absolute value over octaves), and the heads are paler
                nonlocal nearest
                sd = rng.uniform(0, 100); P, UV, TT = [], [], []
                for a in range(A + 1):
                    ph = lo + (math.pi / 2 - lo) * a / A
                    for bb in range(B):
                        th = 2 * math.pi * bb / B; dirv = Vector((math.cos(ph) * math.cos(th), math.sin(ph), math.cos(ph) * math.sin(th)))
                        bw = sum(abs(noise.noise(dirv * bil['scale'] * 2 ** o + Vector((sd, 7.0 * o, 0)))) ** bil.get('power', 1) / 2 ** o for o in range(bil['octaves'])) if bil else 0.0   # fourth form: billow.power over 1 rounds the creases between the heads
                        rough = 1 + FO['rough01'] * noise.noise(dirv * FO['roughScale'] + Vector((sd, 0, 0))) + (bil['gain01'] * bw if bil else 0.0); q = c + Vector((dirv.x * r * rough, dirv.y * h * rough, dirv.z * (rz or r) * rough))
                        TT.append(min(1.0, max(0.0, lerp(tint[0], tint[1], a / A) + (bil['tintGain'] * (bw - bil['tintMid']) if bil else 0.0))))
                        P.append(tuple(q)); UV.append((bb / B, a / A)); nearest = min(nearest, off_way(q.x, q.z))
                F = [faced(P, [a * B + bb, a * B + (bb + 1) % B, (a + 1) * B + (bb + 1) % B, (a + 1) * B + bb], (Vector(P[a * B + bb]) + Vector(P[(a + 1) * B + (bb + 1) % B])) / 2 - c + Vector((0, 0.01, 0))) for a in range(A) for bb in range(B)]
                lay(foam, P, F, UV, [fm] * len(P), TT); facts['foam'] += 1
            ball(c0, MR * CL['core01'], MH * CL['core01'], max(2, CL['coreRings'] // coarse), max(5, CL['coreAround'] // coarse), CL['coreTint01'], 0.0, MZ * CL['core01'], CL.get('billow'))
            for i in range(rng.randint(*CL['lumps']) // coarse):
                th = rng.uniform(0, 2 * math.pi); up = rng.uniform(0, 1) ** CL['topPower']; ph = math.asin(up); r = rng.uniform(*CL['lumpRadiusM']); t0 = lerp(CL['tint01'][0], CL['tint01'][1], up)
                c = c0 + Vector((math.cos(ph) * math.cos(th) * MR, max(r * 0.5, math.sin(ph) * MH), math.cos(ph) * math.sin(th) * MZ)) * CL['sunk01']
                ball(c, r, r * rng.uniform(*CL['lumpHigh01']), max(3, CL['rings'] // coarse), max(5, CL['around'] // coarse), (t0, min(1.0, t0 + CL['tintUp'])), -math.pi / 2)
        for j in range(FO['count']):                                                                                      # foam where it lands: low rough domes on the floor
            r, h = rng.uniform(*FO['radiusM']), rng.uniform(*FO['heightM']); z = z0 + rng.uniform(-1, 1) * foot_half; x = foot_x + d * rng.uniform(-FO['alongM'], FO['alongM'])
            if FO.get('heap'): hp = 1 + FO['heap'] * max(0.0, 1 - abs(x - foot_x) / FO['alongM']) * max(0.0, 1 - abs(z - z0) / foot_half); r *= hp; h *= hp   # take 21: where the shapes give it (foam.heap), a mound is larger the nearer it lies to the middle of the foot: a heap of foam where the fall lands; without the key as before
            x = mid - d * max(K['wayClearM'] + r * (1 + FO['rough01']), (mid - x) * d); x = face + d * max(r * 0.5, (x - face) * d); c = Vector((x, floor, z)); A, B = max(2, FO['rings'] // coarse), max(5, FO['around'] // coarse); sd = rng.uniform(0, 100)
            P, UV = [], []
            for a in range(A + 1):
                ph = math.pi / 2 * a / A
                for b in range(B):
                    th = 2 * math.pi * b / B; dirv = Vector((math.cos(ph) * math.cos(th), math.sin(ph), math.cos(ph) * math.sin(th)))
                    rough = 1 + FO['rough01'] * noise.noise(dirv * FO['roughScale'] + Vector((sd, 0, 0))); q = c + Vector((dirv.x * r * rough, dirv.y * h * rough, dirv.z * r * rough))
                    P.append(tuple(q)); UV.append((b / B, a / A)); nearest = min(nearest, off_way(q.x, q.z))
            F = [faced(P, [a * B + b, a * B + (b + 1) % B, (a + 1) * B + (b + 1) % B, (a + 1) * B + b], (Vector(P[a * B + b]) + Vector(P[(a + 1) * B + (b + 1) % B])) / 2 - c + Vector((0, 0.01, 0))) for a in range(A) for b in range(B)]
            lay(foam, P, F, UV, [fm] * len(P), [lerp(FO['tint01'][0], FO['tint01'][1], a / A) for a in range(A + 1) for b in range(B)] if FO.get('tint01') else 1.0); facts['foam'] += 1   # take 21: where the shapes give it (foam.tint01), a mound's share of foam runs from its foot to its top; without the key 1 all over, as before
        SP = K.get('spray')
        if SP:                                                                                                            # spray: drops thrown off the sheet as it falls, and thrown up where it lands
            def rad():   # take 24: where the shapes give it (spray.radiusPower), most drops are fine and few are large: the radius runs between its two ends by a power of the one number drawn; without the key evenly, as before
                if not SP.get('radiusPower'): return rng.uniform(*SP['radiusM'])
                return SP['radiusM'][0] * (SP['radiusM'][1] / SP['radiusM'][0]) ** (rng.uniform(0, 1) ** SP['radiusPower'])
            def drop(c, r, vel=None):
                nonlocal nearest
                if (c.x - face) * d <= r: return False
                c.x = mid - d * max(K['wayClearM'] + r, (mid - c.x) * d); c.y = max(floor + r, c.y)
                if (c.x - face) * d <= r: return False
                ST = SP.get('streak')   # take 24 (the deputy's line of Dec 7, 2026, 10:31 AM MT: your drops are sharp dots; S13's water is blurred): where the shapes give it, a drop is a streak along its own flight, as long as it flies in streak.shutterS, its head thick and its tail a point; without the key as before
                if ST and vel is not None and vel.length > 1e-6:
                    t = vel.normalized(); ln = max(ST['leastM'], vel.length * rng.uniform(*ST['shutterS'])); e1 = t.cross(Vector((0, 0, 1))); e1 = e1.normalized() if e1.length > 1e-6 else Vector((1, 0, 0)); e2 = t.cross(e1); hd = c + t * (ln * ST['head01'])
                    Q = [c - t * (ln * (1 - ST['head01']))] + [hd + (e1 * math.cos(2 * math.pi * q / 3) + e2 * math.sin(2 * math.pi * q / 3)) * r for q in range(3)]
                    for q in Q: q.x = mid - d * max(K['wayClearM'], (mid - q.x) * d); q.x = face + d * max(0.001, (q.x - face) * d); q.y = max(floor, q.y)   # no point nearer the way than wayClearM, none in the wall, none under the floor
                    P = [tuple(q) for q in Q]; cen = (Q[0] + Q[1] + Q[2] + Q[3]) / 4; T3 = [[0, 1, 2], [0, 2, 3], [0, 3, 1], [1, 3, 2]]
                    F = [faced(P, t3 + [t3[0]], Vector(P[t3[0]]) + Vector(P[t3[1]]) + Vector(P[t3[2]]) - 3 * cen)[:3] for t3 in T3]
                    lay(foam, P, F, [(0.5, 0.5)] * len(P), [fm] * len(P), rng.uniform(*SP['tint01']) if SP.get('tint01') else 1.0); nearest = min([nearest] + [off_way(q.x, q.z) for q in Q]); facts['drops'] = facts.get('drops', 0) + 1; return True
                ax = [Vector((r, 0, 0)), Vector((0, r * SP['longer'], 0)), Vector((0, 0, r))]
                P = [tuple(c + q) for q in ((ax[1], ax[0], ax[2], -ax[0]) if (coarse > 1 or SP.get('tetra')) else (ax[1], -ax[1], ax[0], ax[2], -ax[0], -ax[2]))]
                T3 = [[0, 1, 2], [0, 2, 3], [0, 3, 1], [1, 3, 2]] if (coarse > 1 or SP.get('tetra')) else [[0, 2, 3], [0, 3, 4], [0, 4, 5], [0, 5, 2], [1, 3, 2], [1, 4, 3], [1, 5, 4], [1, 2, 5]]
                F = [faced(P, t3 + [t3[0]], Vector(P[t3[0]]) + Vector(P[t3[1]]) + Vector(P[t3[2]]) - 3 * c)[:3] for t3 in T3]
                lay(foam, P, F, [(0.5, 0.5)] * len(P), [fm] * len(P), rng.uniform(*SP['tint01']) if SP.get('tint01') else 1.0); nearest = min(nearest, off_way(c.x, c.z) - r); facts['drops'] = facts.get('drops', 0) + 1; return True
            for j in range(SP['offTheSheet'] // (coarse if SP.get('tetra') else 1)):   # where the film's drops have four faces too (spray.tetra), the rough set carries half of them
                s = rng.uniform(SP['fromS'], 1.0); u = rng.uniform(-1, 1) * SP['beside']; tau = T * s; L = math.hypot(v, g * tau); nx, ny = d * g * tau / L, v / L
                half = w0 / 2 + K['spreadM'] / 2 * s ** K['spreadPower']; off = lerp(h0, K['upM'], s) * max(0.0, 1 - min(1.0, u * u)) ** K['roundPower'] + rng.uniform(0.02, SP['offM']) * s
                drop(Vector((x0 + d * v * tau + nx * off, y0 - 0.5 * g * tau * tau + ny * off, z0 + u * half)), rad(), Vector((d * v, -g * tau, u * K['spreadM'] / 2 / T)) if SP.get('streak') else None)
            for j in range(SP['atTheFoot'] // (coarse if SP.get('tetra') else 1)):
                vy, vx, vz = rng.uniform(*SP['upMps']), rng.uniform(-SP['outMps'], SP['outMps']), rng.uniform(-SP['outMps'], SP['outMps']); tau = rng.uniform(0.05, 2 * vy / g)
                drop(Vector((foot_x + d * rng.uniform(-FO['alongM'], FO['alongM']) + vx * tau, floor + vy * tau - 0.5 * g * tau * tau, z0 + rng.uniform(-1, 1) * foot_half + vz * tau)), rad(), Vector((vx, vy - g * tau, vz)) if SP.get('streak') else None)
        FR = K.get('froth')
        if FR:                                                                                                            # froth: pale rough lumps that ride the lower sheet, and low ones run out over the floor toward the middle of the hall
            fr = rng_for('torrents-froth:' + E['wall']); A, B = max(2, FR['rings'] // coarse), max(5, FR['around'] // coarse)
            def lump(c, r, h, ex, ey, ez):
                nonlocal nearest
                sd = fr.uniform(0, 100); P, UV = [], []
                for a in range(A + 1):
                    ph = math.pi / 2 * a / A
                    for b in range(B):
                        th = 2 * math.pi * b / B; dirv = Vector((math.cos(ph) * math.cos(th), math.sin(ph), math.cos(ph) * math.sin(th)))
                        rough = 1 + FR['rough01'] * noise.noise(dirv * FR['roughScale'] + Vector((sd, 0, 0))); q = c + ex * (dirv.x * r * rough) + ey * (dirv.y * h * rough) + ez * (dirv.z * r * rough)
                        if (q.x - face) * d > 0: q.x = mid - d * max(K['wayClearM'], (mid - q.x) * d); nearest = min(nearest, off_way(q.x, q.z))
                        q.y = max(floor, q.y); P.append(tuple(q)); UV.append((b / B, a / A))
                F = [faced(P, [a * B + b, a * B + (b + 1) % B, (a + 1) * B + (b + 1) % B, (a + 1) * B + b], (Vector(P[a * B + b]) + Vector(P[(a + 1) * B + (b + 1) % B])) / 2 - c + ey * 0.01) for a in range(A) for b in range(B)]
                lay(foam, P, F, UV, [fm] * len(P), 1.0); facts['froth'] = facts.get('froth', 0) + 1
            for j in range(FR['onTheSheet']):
                s = fr.uniform(FR['fromS'], 1.0); u = fr.uniform(-0.9, 0.9); r = fr.uniform(*FR['radiusM']) * (0.5 + s); tau = T * s; L = math.hypot(v, g * tau); nx, ny = d * g * tau / L, v / L
                half = w0 / 2 + K['spreadM'] / 2 * s ** K['spreadPower']; off = lerp(h0, K['upM'], s) * max(0.0, 1 - u * u) ** K['roundPower']
                c = Vector((x0 + d * v * tau + nx * off, y0 - 0.5 * g * tau * tau + ny * off, z0 + u * half))
                if (c.x - face) * d <= r: continue
                lump(c - Vector((nx, ny, 0)) * (r * 0.3), r, r * FR['thick01'], Vector((d * v / L, -g * tau / L, 0)), Vector((nx, ny, 0)), Vector((0, 0, 1)))
            for j in range(FR['onTheFloor']):
                r, h = fr.uniform(*FR['floorRadiusM']), fr.uniform(*FR['floorHeightM']); x = foot_x + d * fr.uniform(-0.3, FR['reachM']); z = z0 + fr.uniform(-1, 1) * foot_half * FR['wider']
                x = mid - d * max(K['wayClearM'] + r * (1 + FR['rough01']), (mid - x) * d)
                lump(Vector((x, floor, z)), r, h, Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
        SL = K.get('splash')
        if SL:                                                                                                            # splashes: tongues of water thrown up and out where the fall lands, each a tapering gout on its own arc, drawn from its own seed (an absent key: none, and every other number of the torrents stays)
            sr = rng_for('torrents-splash:' + E['wall']); S = max(3, SL['sides'] // coarse); steps = max(3, SL['steps'] // coarse)
            for j in range(SL['count']):
                vy, a, vo, r0, share = sr.uniform(*SL['upMps']), sr.uniform(0, 2 * math.pi), sr.uniform(*SL['outMps']), sr.uniform(*SL['radiusM']), sr.uniform(*SL['ofRise01'])
                p0 = Vector((foot_x + d * sr.uniform(-SL['alongM'], SL['alongM']), floor, z0 + sr.uniform(-1, 1) * foot_half)); vel = Vector((vo * math.cos(a), vy, vo * math.sin(a))); tj = vy / g * share; rings, tot = [], 0.0
                for i in range(steps + 1):
                    tau = tj * i / steps; c = p0 + vel * tau + Vector((0, -0.5 * g * tau * tau, 0)); t = (vel + Vector((0, -g * tau, 0))).normalized(); r = r0 * lerp(1.0, SL['tip01'], (i / steps) ** SL['tipPower'])
                    if (c.x - face) * d <= r0: c.x = face + d * r0                                                        # never into the wall it came through
                    c.x = mid - d * max(K['wayClearM'] + r0, (mid - c.x) * d)                                             # and never nearer the walker's way than the torrents may come
                    e1 = t.cross(Vector((0, 0, 1))); e1 = e1.normalized() if e1.length > 1e-6 else Vector((1, 0, 0)); e2 = t.cross(e1)
                    if rings: tot += (c - rings[-1][0]).length
                    rings.append((c, [c + (e1 * math.cos(2 * math.pi * q / S) + e2 * math.sin(2 * math.pi * q / S)) * r for q in range(S)], tot))
                P = [tuple(q) for _, ring, _ in rings for q in ring]; UV = [(q / S, tot / K['tileM']) for _, ring, tot in rings for q in range(len(ring))]
                for q in P: nearest = min(nearest, off_way(q[0], q[2]))
                F = [faced(P, [i * S + q, i * S + (q + 1) % S, (i + 1) * S + (q + 1) % S, (i + 1) * S + q], Vector(P[i * S + q]) + Vector(P[i * S + (q + 1) % S]) - 2 * rings[i][0]) for i in range(steps) for q in range(S)]
                lay(foam, P, F, UV, [fm] * len(P), 1.0); facts['splashes'] = facts.get('splashes', 0) + 1
        CH = K.get('churn')   # take 50 (the deputy's note n3228 of Dec 8, 2026, the lead's ruling of 6:07 PM in it: "Churn is far's model (a churned bulk a third as high as the fall, thrown lobes with gaps, foam on the crests alone)"): where the shapes give it (churn), `count` lobes of water are thrown up where each fall strikes: each a rough round tongue on its own arc (as high as a share high01 of the fall, lower toward the two ends of the foot line; outMps along the floor within fanDeg of the way into the hall, a share back01 of them toward the wall; flight01 of its whole flight), flattened (flat01), blunt at its tip, its skin swollen in lumps (rough01), torn where its gout is thin (cut01: no face there, a gap); it wears the torrent's own surface, and the foam's mark lies only where a lobe stands high in its own arc (crestFrom of its height) and on its lumps' heads; numbers from a seed of its own, so that no other draw moves; without the key nothing here, the bytes as before
        if CH:
            cr = rng_for('torrents-churn:' + E['wall']); S = max(4, CH['sides'] // coarse); steps = max(3, CH['steps'] // coarse); fall_m = y0 - floor
            for j in range(CH['count']):
                u = cr.uniform(-1, 1); mdl = lerp(CH['edge01'], 1.0, max(0.0, 1 - abs(u) ** CH['edgePower'])); hgt = fall_m * lerp(CH['high01'][0], CH['high01'][1], cr.uniform(0, 1) ** CH['highPower']) * mdl
                vy = math.sqrt(2 * g * hgt); a = math.radians(cr.uniform(-CH['fanDeg'], CH['fanDeg'])); vo = cr.uniform(*CH['outMps']) * (-1 if cr.random() < CH['back01'] else 1); r0 = cr.uniform(*CH['radiusM']) * mdl ** 0.5; share = cr.uniform(*CH['flight01']); sd = cr.uniform(0, 100)
                p0 = Vector((foot_x + d * cr.uniform(*CH['alongM']), floor, z0 + u * foot_half * CH['spread01'])); vel = Vector((d * vo * math.cos(a), vy, vo * math.sin(a))); tj = 2 * vy / g * share; rings, tot, GQ = [], 0.0, []
                for i in range(steps + 1):
                    sq = i / steps; tau = tj * sq; c = p0 + vel * tau + Vector((0, -0.5 * g * tau * tau, 0)); t = (vel + Vector((0, -g * tau, 0))).normalized()
                    gq = max(CH['least01'], 1 - CH['deep01'] * min(1.0, max(0.0, 0.5 + CH['gain'] * noise.noise(Vector((sq * CH['along'] + sd * 1.7, sd, 31.0)))))); GQ.append(gq)
                    r = r0 * lerp(CH['base01'], 1.0, min(1.0, sq / CH['swellBy'])) * max(CH['tip01'], math.sqrt(max(0.0, 1 - sq ** CH['tipPower']))) * gq
                    e1 = t.cross(Vector((0, 1, 0))); e1 = e1.normalized() if e1.length > 1e-6 else Vector((0, 0, 1)); e2 = t.cross(e1)   # e1 runs along the floor's plane: the tongue is wide across its flight and flat01 as thick
                    if rings: tot += (c - rings[-1][0]).length
                    ring, tin = [], []
                    for q in range(S):
                        dv = e1 * math.cos(2 * math.pi * q / S) + e2 * (math.sin(2 * math.pi * q / S) * CH['flat01']); nz = noise.noise((c + dv * r0) * CH['roughScale'] + Vector((sd, 0, 0))); p = c + dv * (r * (1 + CH['rough01'] * nz))
                        p.x = face + d * max(CH['clearM'], (p.x - face) * d); p.x = mid - d * max(K['wayClearM'], (mid - p.x) * d); p.y = max(floor, p.y)   # no point behind the wall's face, none nearer the way than the torrents may come, none under the floor
                        ring.append(p); tin.append(min(1.0, max(0.0, lerp(CH['tint01'][0], CH['tint01'][1], min(1.0, max(0.0, ((p.y - floor) / hgt - CH['crestFrom']) / (1 - CH['crestFrom'])))) + CH['lumpTint'] * max(0.0, nz))))
                    rings.append((c, ring, tot, tin, t))
                P = [tuple(q) for _, ring, _, _, _ in rings for q in ring]; UV = [(q / S, tot / K['tileM']) for _, ring, tot, _, _ in rings for q in range(S)]
                for q in P: nearest = min(nearest, off_way(q[0], q[2]))
                F = [faced(P, [i * S + q, i * S + (q + 1) % S, (i + 1) * S + (q + 1) % S, (i + 1) * S + q], Vector(P[i * S + q]) + Vector(P[i * S + (q + 1) % S]) - 2 * rings[i][0]) for i in range(steps) for q in range(S) if max(GQ[i], GQ[i + 1]) > CH['cut01']]
                lay(water, P, F, UV, [wm] * len(P), [x for _, _, _, tin, _ in rings for x in tin], [tuple(t) for _, _, _, _, t in rings for q in range(S)], [(ring[q][2], tot) for _, ring, tot, _, _ in rings for q in range(S)]); facts['churn'] = facts.get('churn', 0) + 1
        facts['each'].append({'wall': E['wall'], 'through': E.get('through'), 'into': d, 'atZ': round(z0, 3), 'fromY': [round(y_lo, 3), round(y_hi, 3)], 'widthM': round(w0, 3), 'outMps': round(v, 3), 'fallS': round(T, 3), 'footX': round(foot_x, 3), 'footHalfM': round(foot_half, 3)})
    TOPY = K.get('topYM')   # take 30 (the deputy's note n3086 of Dec 8, 2026: the torrents' top at 3.000 m or under, in both sets): where the shapes give it, no point of the torrents stands higher over the hall's floor than atM less underM: a point higher than kneeM under that is brought down smoothly toward it (never cut flat), and the bake stops if one is left over it; without the key the bytes as before
    if TOPY:
        cap = floor + TOPY['atM'] - TOPY['underM']; knee = cap - TOPY['kneeM']; was_top, now_top, moved = floor, floor, 0
        for sh in {id(water): water, id(foam): foam}.values():
            for i, q in enumerate(sh.v):
                was_top = max(was_top, q[1])
                if q[1] > knee: y = knee + (cap - knee) * (1 - math.exp(-(q[1] - knee) / (cap - knee))); sh.v[i] = (q[0], y, q[2]); moved += 1
                now_top = max(now_top, sh.v[i][1])
        assert now_top <= cap, (now_top, cap)
        facts['top'] = {'wasM': round(was_top - floor, 3), 'isM': round(now_top - floor, 3), 'pointsBroughtDown': moved, 'floorY': round(floor, 3)}
    facts['nearestToTheWayM'] = round(nearest, 3); facts['clearOfTheBodyM'] = round(nearest - body, 3)
    DRESSING.append({'part': part, 'name': K['name'], 'at': K['each'][0]['wall'], 'area': str(K['area']), 'clearOf': K['clearOf']})
    return facts

def build_great_stone():
    """The escape beside S13 (the deputy's notes n3053 and n3063 of Dec 7, 2026; the lead's word of 8:59 AM MT: on the branch agent/scenes-far-s13 alone, with a pair beside S13;
    it reaches main only by the lead's addendum): the great round stone standing before the far arch of the hall of roots, and broken blocks in the air before it. Dressing:
    no thing of the layout, no stop of the body, nothing moves. The stone is as wide as the layout's round door (greatStone.sizeOf, read by its name) and greatStone.thickM thick,
    turned greatStone.turnDeg about the upright so that its rim shows at the right as S13 has it; its front is carved in rounds: a raised band at the rim, a sunk field with
    rings cut round a hub, a cup with a boss in the hub; its rim is chipped. One turning, front to back, the same corners in every band, worn smooth."""
    K = SH['greatStone']; part = f'{UNIT}.{slug(K["name"])}'; sh = shape(part, slug(K['material'])); M, G, H, CH, WR = K['masks'], K['rings'], K['hub'], K['rimChips'], K['wear']
    door = next(o for a in LAY['areas'] for o in a.get('solids', []) if o['name'] == K['sizeOf']); R = door['size'][0] / 2; t = K['thickM']; ch = K['chamferM']
    room = next(a for a in LAY['areas'] if str(a['id']) == str(K['area'])); arch = next(o for o in room['openings'] if o['name'] == K['before']); floor = room['floor_y']
    th = math.radians(K['turnDeg']); ax = Vector((math.cos(th), 0.0, math.sin(th))); up = Vector((0.0, 1.0, 0.0)); nf = Vector((-math.sin(th), 0.0, math.cos(th)))
    c = Vector((arch['centre'][0] + K['asideM'], floor + R - K['sunkM'], arch['centre'][2] + K['inM']))
    n = TIER.get('greatStoneSides', K['sides']); per = TIER.get('greatStonePerRing', K['perRing']); rb = R - K['bandM']
    def depth(r):
        if r >= rb: return 0.0
        d = K['fieldDeepM'] * min(1.0, (rb - r) / K['slopeM'])
        if r > H['radiusM']: d += G['deepM'] * (0.5 - 0.5 * math.cos(2 * math.pi * (r - H['radiusM']) / G['pitchM'])) ** G['power'] * min(1.0, (rb - r) / G['pitchM'])
        else: d += H['deepM'] * math.sin(math.pi * r / H['radiusM']) ** 2
        return d
    deepest = K['fieldDeepM'] + max(G['deepM'], H['deepM'])
    m = max(4, math.ceil(R / (G['pitchM'] / per))); k_rim = TIER.get('greatStoneRimSteps', K['rimSteps'])
    # the turning's outline from the front's middle to the back's: (radius, how far before the stone's middle plane, front or rim or back)
    prof = [((R - ch) * j / m, t / 2, 'front') for j in range(1, m + 1)] + [(R, t / 2 - ch - (t - 2 * ch) * j / k_rim, 'rim') for j in range(k_rim + 1)] + [(R - ch, -t / 2, 'back'), (R * 0.5, -t / 2, 'back')]
    V, UV, C = [], [], []
    def put(x, y, z, uv, col): V.append(tuple(c + ax * x + up * y + nf * z)); UV.append(uv); C.append(col)
    def masks(sunk01, y):
        low = max(0.0, 1 - (c.y + y - floor) / M['mossLowOverM'])
        return (min(1.0, M['mossSunk01'] * sunk01 + M['mossLow01'] * low * low), min(1.0, M['wetLow01'] * low + M['wetSunk01'] * sunk01), 1 - M['shut01'] * sunk01)
    for r, z, kind in prof:
        for k in range(n):
            a = 2 * math.pi * k / n; ca, sa = math.cos(a), math.sin(a)
            chip = max(0.0, noise.noise(Vector((ca * R / CH['scaleM'], sa * R / CH['scaleM'], CH['seed']))) - CH['from01']) / (1 - CH['from01'])
            if kind == 'front':
                d = depth(r); edge = max(0.0, (r - rb) / K['bandM']) ** 2                          # toward the rim the chips bite in
                w = WR['deepM'] * (0.5 + 0.5 * noise.noise(Vector((r * ca / WR['scaleM'] + WR['seed'], r * sa / WR['scaleM'], 0.0))))
                rr = r - CH['inM'] * chip * edge; put(rr * ca, rr * sa, z - d - w - CH['deepM'] * chip * edge, (rr * ca / K['tileM'], rr * sa / K['tileM']), masks(min(1.0, d / deepest), rr * sa))
            elif kind == 'rim':
                front01 = max(0.0, 1 - (t / 2 - z) / (CH['deepM'] * 2)); w = WR['rimM'] * (0.5 + 0.5 * noise.noise(Vector((R * ca / WR['rimScaleM'], R * sa / WR['rimScaleM'], z / WR['rimScaleM'] + WR['seed']))))
                rr = r - w - CH['inM'] * chip * front01; put(rr * ca, rr * sa, z, (a * R / K['tileM'], z / K['tileM']), masks(0.0, rr * sa))
            else: put(r * ca, r * sa, z, (r * ca / K['tileM'], r * sa / K['tileM']), masks(0.0, r * sa))
    rows = len(prof); F = [[i * n + k, (i + 1) * n + k, (i + 1) * n + (k + 1) % n, i * n + (k + 1) % n] for i in range(rows - 1) for k in range(n)]
    put(0.0, 0.0, t / 2 - WR['deepM'] * 0.5, (0.0, 0.0), masks(0.0, 0.0)); F += [[len(V) - 1, k, (k + 1) % n] for k in range(n)]
    put(0.0, 0.0, -t / 2, (0.0, 0.0), masks(0.0, 0.0)); last = (rows - 1) * n; F += [[len(V) - 1, last + (k + 1) % n, last + k] for k in range(n)]
    sh.add(V, F, UV, C)
    lo = [min(v[i] for v in V) for i in range(3)]; hi = [max(v[i] for v in V) for i in range(3)]
    facts = {'part': part, 'acrossM': round(2 * R, 4), 'thickM': t, 'turnDeg': K['turnDeg'], 'centre': [round(v, 4) for v in c], 'min': [round(v, 4) for v in lo], 'max': [round(v, 4) for v in hi], 'sides': n, 'rings': rows,
             'triangles': sum(len(f) - 2 for f in F), 'blocks': []}
    # the broken blocks in the air: each a stone of the hall's walls, broken, turned as it falls; none over the walker's way
    from mathutils import Euler
    B = K['blocks']; bs = shape(part, slug(ST['wall']['material'])); body = CFG['walk']['bodyWidthM'] / 2; ALL = tuple((a, s) for a in range(3) for s in (-1, 1))
    for i, E in enumerate(B['each']):
        tmp = Shape(); h = [v / 2 for v in E['sizeM']]; at = Vector(E['at'])                      # built where it hangs (its masks are counted from its own height), then turned about its middle
        block(tmp, [at[a] - h[a] for a in range(3)], [at[a] + h[a] for a in range(3)], rng_for(f'greatStone:block:{i}'), tile=B['tileM'], seen=ALL, of=B.get('of'))
        e = Euler([math.radians(v) for v in E['turnDeg']], 'XYZ').to_matrix()
        P = [tuple(at + e @ (Vector(v) - at)) for v in tmp.v]; reach = max((Vector(p) - at).length for p in P)
        if min(abs(p[0]) for p in P) < body + B['clearM']: raise SystemExit(f'a block in the air stands over the way: {E}')
        bs.add(P, tmp.f, tmp.uv, tmp.col); facts['blocks'].append({'at': E['at'], 'reachM': round(reach, 3), 'nearestToTheWayM': round(min(abs(p[0]) for p in P), 3)})
    DRESSING.append({'part': part, 'name': K['name'], 'at': K['before'], 'area': str(K['area']), 'clearOf': K['clearOf'], 'onTheWay': K['onTheWay']})
    return facts
def build_wave():
    """The wave (world/layout.json, the escape's solid that the shapes name: "1 to 1.5 m high, across the whole width"; S14 has it as a rolling front of brown water,
    pale foam along its crest and at its foot, with dark shapes in it that the layout rules to be logs and wreckage): one thing of the layout, made inside its box where
    the layout has it; the page moves the file by the layout's travel as the boat goes and draws none of it before the boat leaves the flight. Its body is one skin across
    the whole width: a back that rises from the swamp's height to the crest and a steep front that leans out over its own foot. The crest's height, how far it lies behind
    the front, the foot's line and the lean all wander across the width, drawn from the seed, and the crest is torn. Foam is marked on the points (`_TINT`) along the crest,
    down the upper front and where the foot boils; the streaks run along the flow (`_ALONG`, `_FLOW`). The logs and the wreckage lie half in its body. The foot stands a
    little under the swamp's height. Way one (`crests` in the shapes, Dec 9, 2026): the body is one smooth dark skin fitted to the box; short curled crests lie on it in
    staggered rows; the froth is the mark alone (the lips' edges, ragged tongues under them, a torn line at the foot and along the body's crest), and no lump is made. The foot stands a
    little under the swamp's height, so that no edge shows at the water. The same wave in every set, cut coarser in a smaller one."""
    K = SH['wave']; s = next(x for x in AREA['solids'] if x['name'] == K['name']); lo, hi = box_of(s); part = f'{UNIT}.{slug(K["name"])}'
    water = shape(part, slug(K['material'])); coarse = 2 if TIER.get('folder') else 1; nx, nv = K['acrossSteps'] // coarse, K['aroundSteps'] // coarse
    W, H = hi[2] - lo[2], hi[1] - lo[1]; y0 = lo[1] - K['sunkM']; tb = K['backShare01']; fw = 1 if s['travel'][2] >= 0 else -1; front = hi[2] if fw > 0 else lo[2]
    FO, mask, tile = K['foam'], tuple(K['masks']), K['tileM']; room = K['proudM'] - 0.01; across = K.get('grain') == 'across'   # the grain: along the front, or down it
    def wander(name):
        w = K['wander'][name]; r = rng_for('wave:' + name); terms = [(r.uniform(*w['lengthM']), r.uniform(0, math.tau), 1.0 / (i + 1)) for i in range(w['terms'])]
        tot = sum(t[2] for t in terms); return lambda x: sum(a * math.sin(math.tau * x / L + ph) for L, ph, a in terms) / tot
    def between(pair, w): return lerp(pair[0], pair[1], 0.5 + 0.5 * w)
    w_h, w_c, w_f, w_o, w_lip, w_r, w_p, w_s = (wander(n) for n in ('height', 'crest', 'foot', 'lean', 'lip', 'ripple', 'patch', 'streak'))
    ONE = K.get('crests')                                                                                                                     # way one: one smooth dark body, short curled crests on it, the froth as the mark alone (no lump, no shape of foam)
    def raw(x, t):
        e = min(1.0, max(0.0, min(x - lo[0], hi[0] - x) / K['endM'])); e = lerp(K['end01'], 1.0, 0.5 - 0.5 * math.cos(math.pi * e))    # the two ends: lower
        Hx = H * between(K['height01'], w_h(x)) * e; dc = W * between(K['crestBehind01'], w_c(x)); df = W * between(K['footBehind01'], w_f(x)); over = between(K['leanM'], w_o(x)) * e
        if t <= tb: q = t / tb; d = lerp(W, dc, q); y = y0 + (Hx + K['sunkM']) * (0.5 - 0.5 * math.cos(math.pi * q))
        else: q = (t - tb) / (1 - tb); d = dc + (df - dc) * (1 - (1 - q) ** 2) - over * math.sin(math.pi * q) ** 1.2; y = y0 + (Hx + K['sunkM']) * max(0.0, math.cos(q * math.pi / 2)) ** K['frontPower']
        y += K['lipM'] * e * max(0.0, w_lip(x)) * math.exp(-((t - tb) / K['lipWide01']) ** 2)                                               # the torn crest
        y += K['rippleM'] * w_r(x + 7.3 * t) * math.sin(math.pi * t)                                                                          # a fine swell on the skin, none at the two feet
        return (x, min(y, hi[1] + K['proudM']), front - fw * max(d, -K['proudM']))
    at = raw
    if ONE:                                                                                                                                   # the body fills its thing's box by measure: its highest point stands `topUnderM` under the box's top, its foremost at the box's front
        G = [raw(lerp(lo[0], hi[0], i / nx), j / nv) for i in range(nx + 1) for j in range(nv + 1)]; back = front - fw * W
        sy = (hi[1] - ONE['topUnderM'] - y0) / (max(p[1] for p in G) - y0); sz = W / max(fw * (p[2] - back) for p in G)
        def at(x, t): p = raw(x, t); return (p[0], y0 + (p[1] - y0) * sy, back + (p[2] - back) * sz)
    crests, tongues = [], []
    if ONE:                                                                                                                                   # the crests: short, of unlike length, in staggered rows over the back's top and down the front; under each, ragged tongues of froth
        r = rng_for('wave:crests'); FR = K['froth']; rf = rng_for('wave:froth')
        for k in range(ONE['count']):
            ln = lerp(ONE['lengthM'][0], ONE['lengthM'][1], r.random() ** ONE['shortPower']); x0 = r.uniform(lo[0] + 0.1, hi[0] - 0.1 - ln)
            tc = ONE['rows01'][k % len(ONE['rows01'])] + r.uniform(-1, 1) * ONE['rowSpread01']; crests.append((x0, ln, tc, r.uniform(*ONE['radiusM']), r.uniform(0, math.tau)))
            for _ in range(max(1, int(ln / ONE['tongueEveryM']))): tongues.append((x0 + r.uniform(0, ln), tc, r.uniform(*ONE['tongueWideM']) / 2, r.uniform(*ONE['tongueLong01'])))
    def froth(x, t):
        """The froth of way one, as the mark alone: a ragged line at the foot, a thin torn line along the body's own crest, and the tongues under the lips; single points drop out, so that it is lace and no band."""
        m = t >= FR['footFrom01'] - FR['footWander01'] * (0.5 + 0.5 * w_p(x)) or abs(t - tb - FR['crestAt01']) <= FR['crestHalf01'] * (0.5 + 0.5 * w_s(x))
        if not m: m = any(tc <= t <= tc + long and abs(x - xc) <= hw * (1 - (t - tc) / long) for xc, tc, hw, long in tongues)
        return FR['mark01'] if m and rf.random() >= FR['drop01'] else 0.0
    def foam(x, t):
        crest = math.exp(-((t - tb - FO['crestAt01']) / FO['crestWide01']) ** 2); foot = max(0.0, (t - FO['footFrom01']) / (1 - FO['footFrom01'])) ** 1.5
        back = FO['back01'] * max(0.0, w_s(x)) * (t / tb if t < tb else 0.0)
        whole = FO.get('front01', 0.0) * max(0.0, min(1.0, (t - tb) / 0.05 + 0.5))                                                           # the whole front, from just behind the crest down to the foot
        return max(0.0, min(1.0, max(crest * FO['crest01'] + foot * FO['foot01'], whole) * lerp(1 - FO['patch01'], 1.0, 0.5 + 0.5 * w_p(x + 5.1 * t)) + back))
    def faced(sh, idx, toward):
        a, b, c = (Vector(sh.v[i]) for i in idx[:3]); return list(idx) if (b - a).cross(c - a).dot(Vector(toward)) >= 0 else list(reversed(idx))
    base = len(water.v); col = lambda i, j: base + i * (nv + 1) + j; tops, fronts = [], []
    for i in range(nx + 1):
        x = lerp(lo[0], hi[0], i / nx); P = [at(x, j / nv) for j in range(nv + 1)]; arc = [0.0]
        for j in range(nv): arc.append(arc[-1] + (Vector(P[j + 1]) - Vector(P[j])).length)
        for j in range(nv + 1):
            a, b = Vector(P[max(0, j - 1)]), Vector(P[min(nv, j + 1)]); al = (b - a).normalized()
            water.add([P[j]], [], [((x - lo[0]) / tile, arc[j] / tile)], [mask]); water.tint.append(froth(x, j / nv) if ONE else foam(x, j / nv)); water.along.append((1.0, 0.0, 0.0) if across else (al.x, al.y, al.z)); water.flow.append((x - lo[0], arc[j]))
        tops.append(max(p[1] for p in P)); fronts.append(max(fw * p[2] for p in P) * fw)
    for i in range(nx):
        for j in range(nv):
            q = [col(i, j), col(i, j + 1), col(i + 1, j + 1), col(i + 1, j)]; water.f.append(q if fw > 0 else list(reversed(q)))
    for i, out in ((0, -1), (nx, 1)):                                                                                                         # the two ends closed, with points of their own
        x = lerp(lo[0], hi[0], i / nx); ring = [water.v[col(i, j)] for j in range(nv + 1)]; b0 = len(water.v); mid = (x, y0, (ring[0][2] + ring[-1][2]) / 2)
        for j, p in enumerate([mid] + ring):
            water.add([p], [], [((p[2] - lo[2]) / tile, (p[1] - y0) / tile)], [mask]); water.tint.append(0.0 if j == 0 else water.tint[col(i, j - 1)]); water.along.append((0.0, 0.0, float(fw))); water.flow.append((x - lo[0], 0.0))
        for j in range(nv): water.f.append(faced(water, [b0, b0 + 1 + j, b0 + 2 + j], (out, 0, 0)))
    for x0, ln, tc, rad, ph in crests:                                                                                                        # each crest a small curled lip: a part tube lying along the front on the skin, its back in the body, its edge thrown forward; the mark on its top and its edge alone
        n = max(2, int(ln / (ONE['stepM'] * coarse))); na = max(3, ONE['around'] // coarse); b0 = len(water.v); a0, a1 = (math.radians(a) for a in ONE['arcDeg']); mids = []
        for k in range(n + 1):
            u = k / n; x = x0 + ln * u; t = min(0.97, max(0.03, tc + ONE['wobble01'] * math.sin(math.tau * (x - x0) / ONE['wobbleM'] + ph)))
            P = Vector(at(x, t)); d = (Vector(at(x, min(1.0, t + 0.01))) - Vector(at(x, max(0.0, t - 0.01)))).normalized(); nrm = Vector((1.0, 0.0, 0.0)).cross(d).normalized()
            if nrm.dot(Vector((0.0, 1.0, 0.6 * fw))) < 0: nrm = -nrm
            rr = rad * max(0.02, math.sin(math.pi * u)) ** 0.6 * (1 + ONE['rough01'] * math.sin(9.0 * x + ph)); c = P + nrm * (rr * ONE['seat01']); mids.append(c)
            for m in range(na + 1):
                a = lerp(a0, a1, m / na); p = c + (-d * math.cos(a) + nrm * math.sin(a)) * rr
                p = (min(hi[0], max(lo[0], p.x)), min(hi[1] + room, max(y0, p.y)), min(hi[2] + room, max(lo[2] - room, p.z)))
                water.add([p], [], [((p[0] - lo[0]) / tile, rr * (a - a0) / tile)], [mask]); water.tint.append(ONE['mark01'] if m / na >= ONE['markFrom01'] and rf.random() >= ONE['drop01'] else 0.0)
                water.along.append((1.0, 0.0, 0.0)); water.flow.append((p[0] - lo[0], rr * (a - a0)))
        for k in range(n):
            for m in range(na):
                q = [b0 + k * (na + 1) + m, b0 + k * (na + 1) + m + 1, b0 + (k + 1) * (na + 1) + m + 1, b0 + (k + 1) * (na + 1) + m]; mid = sum((Vector(water.v[i]) for i in q), Vector()) / 4
                water.f.append(faced(water, q, mid - (mids[k] + mids[k + 1]) / 2))
    lumps = {}                                                                                                                                # lumps of foam, standing on the skin along a line of it (the foot, the crest)
    for where, G in K.get('lumps', {}).items():
        r = rng_for('wave:lumps:' + where); n = max(1, int((hi[0] - lo[0]) / G['everyM'])); rings, around = max(4, G['rings'] // coarse), max(6, G['around'] // coarse)
        scattered = isinstance(G['around01'], list); lean = G.get('lean01', 0.0)                                                              # scattered: a field of lumps of unlike size over a stretch of the way round, anywhere along the front, running into one another; else one line of them
        for k in range(n):
            if scattered: x = r.uniform(lo[0], hi[0]); t = r.uniform(*G['around01']); rad = lerp(G['radiusM'][0], G['radiusM'][1], r.random() ** G.get('smallPower', 1.0))
            else: x = lo[0] + (k + r.uniform(0.15, 0.85)) * (hi[0] - lo[0]) / n; t = min(1.0, G['around01'] + r.uniform(-1, 1) * G['spread01']); rad = r.uniform(*G['radiusM'])
            c = Vector(at(x, t)); sx = r.uniform(*G['stretchX']); hy = r.uniform(*G['high01'])
            c.y += rad * hy * G['lift01']; c.z += fw * rad * G['out01']; ph = [r.uniform(0, math.tau) for _ in range(3)]; tint = r.uniform(*G['tint01']); b0 = len(water.v)
            if scattered:                                                                                                                     # a scattered lump keeps whole inside the thing's box: set down and back, never cut flat at the box's side
                reach = 1 + 1.5 * G['rough01']; deep = rad * (1 + abs(lean) * hy) * reach; c.y = min(c.y, hi[1] + room - rad * hy * reach); c.z = min(c.z, hi[2] + room - deep) if fw > 0 else max(c.z, lo[2] - room + deep)
            def put_lump(th, fi):
                bump = 1 + G['rough01'] * (math.sin(3 * fi + ph[0]) * math.sin(2 * th + ph[1]) + 0.5 * math.sin(5 * fi + ph[2]) * math.sin(3 * th))
                p = (c.x + rad * sx * bump * math.sin(th) * math.cos(fi), c.y + rad * hy * bump * math.cos(th), c.z + rad * bump * math.sin(th) * math.sin(fi) + fw * lean * rad * hy * bump * math.cos(th))   # lean: its top thrown forward
                p = (min(hi[0], max(lo[0], p[0])), min(hi[1] + room, max(y0, p[1])), min(hi[2] + room, max(lo[2] - room, p[2])))
                water.add([p], [], [((p[0] - lo[0]) / tile, (p[1] - y0 + p[2] - lo[2]) / tile)], [mask]); water.tint.append(max(0.0, min(1.0, tint + G['tintUp'] * math.cos(th)))); water.along.append((1.0, 0.0, 0.0)); water.flow.append((p[1] - y0, p[0] - lo[0]))
            put_lump(0.0, 0.0)
            for a in range(1, rings):
                for m in range(around): put_lump(math.pi * a / rings, math.tau * m / around)
            put_lump(math.pi, 0.0); ring = lambda a, m: b0 + 1 + (a - 1) * around + m % around; foot_i = b0 + 1 + (rings - 1) * around
            for m in range(around):
                water.f.append(faced(water, [b0, ring(1, m), ring(1, m + 1)], (0, 1, 0))); water.f.append(faced(water, [foot_i, ring(rings - 1, m + 1), ring(rings - 1, m)], (0, -1, 0)))
                for a in range(1, rings - 1):
                    q = [ring(a, m), ring(a, m + 1), ring(a + 1, m + 1), ring(a + 1, m)]; mid = sum((Vector(water.v[i]) for i in q), Vector()) / 4; water.f.append(faced(water, q, mid - c))
        lumps[where] = n
    if across: del water.flow[:]                                                                                                              # no place in the flow on this water: the look's drawer lays a flow's narrow way by the place on the ground plan, which ribs a body that lies across x; the way along (`_ALONG`) leads the grain instead
    wreck = {'logs': 0, 'planks': 0}
    for n, L in enumerate(K['wreckage']):
        sh = shape(part, slug(L['material'])); r = rng_for(f'wave:wreck:{n}'); c = Vector(at(lerp(lo[0], hi[0], L['across01']), L['around01'])); c.y -= L['sunkM']
        yaw, tilt = math.radians(L['turnDeg']), math.radians(L['tiltDeg']); ax = Vector((math.cos(yaw) * math.cos(tilt), math.sin(tilt), math.sin(yaw) * math.cos(tilt))).normalized()
        u = ax.cross(Vector((0, 1, 0))).normalized(); v = u.cross(ax).normalized(); ln = L['lengthM']; start = len(sh.v)
        def put(p, uv):
            sh.add([(p.x, p.y, p.z)], [], [uv], [OPEN]); sh.along.append((ax.x, ax.y, ax.z)); return len(sh.v) - 1
        if L['kind'] == 'log':
            sides, rings = max(7, 14 // coarse), max(3, 8 // coarse); r0, r1 = L['radiusM']; knob = [1 + 0.1 * r.uniform(-1, 1) for _ in range(sides)]; grid = []
            for k in range(rings + 1):
                g = k / rings; rad = lerp(r0, r1, g); bend = 0.04 * math.sin(math.pi * g) * ln / 3; row = []
                for m in range(sides + 1):
                    a = math.tau * m / sides; p = c + ax * ((g - 0.5) * ln) + v * bend + (u * math.cos(a) + v * math.sin(a)) * (rad * knob[m % sides])
                    row.append(put(p, (m / sides * math.tau * r0 / tile, g * ln / tile)))
                grid.append(row)
            for k in range(rings):
                for m in range(sides):
                    q = [grid[k][m], grid[k][m + 1], grid[k + 1][m + 1], grid[k + 1][m]]; mid = sum((Vector(sh.v[i]) for i in q), Vector()) / 4
                    sh.f.append(faced(sh, q, mid - (c + ax * ((k + 0.5) / rings - 0.5) * ln)))
            for k, out in ((0, -1), (rings, 1)):                                                                                              # the cut ends, with points of their own
                g = k / rings; cen = put(c + ax * ((g - 0.5) * ln) + v * (0.04 * math.sin(math.pi * g) * ln / 3), (0.5, 0.5)); rim = [put(Vector(sh.v[grid[k][m]]), (0.5 + 0.5 * math.cos(math.tau * m / sides), 0.5 + 0.5 * math.sin(math.tau * m / sides))) for m in range(sides + 1)]
                for m in range(sides): sh.f.append(faced(sh, [cen, rim[m], rim[m + 1]], ax * out))
            wreck['logs'] += 1
        else:
            hw, ht = L['widthM'] / 2, L['thickM'] / 2; split = r.uniform(0.25, 0.75)
            for nrm, a1, a2, h1, h2, hn in ((v, ax, u, ln / 2, hw, ht), (-v, ax, u, ln / 2, hw, ht), (u, ax, v, ln / 2, ht, hw), (-u, ax, v, ln / 2, ht, hw), (ax, u, v, hw, ht, ln / 2), (-ax, u, v, hw, ht, ln / 2)):
                q = [put(c + nrm * hn + a1 * (sa * h1) + a2 * (sb * h2), ((sa * h1 + split) / tile, (sb * h2 + split) / tile)) for sa, sb in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
                sh.f.append(faced(sh, q, nrm))
            wreck['planks'] += 1
        mine = range(start, len(sh.v)); top = max(sh.v[i][1] for i in mine); z0, z1 = min(sh.v[i][2] for i in mine), max(sh.v[i][2] for i in mine); room = K['proudM'] - 0.01   # a piece that would stand out of the thing's box is set back into it, whole
        dy = min(0.0, hi[1] + room - top); dz = min(0.0, hi[2] + room - z1) if z1 > hi[2] + room else max(0.0, lo[2] - room - z0)
        for i in mine: sh.v[i] = (sh.v[i][0], sh.v[i][1] + dy, sh.v[i][2] + dz)
        for p in sh.v[start:]:
            if any(p[a] < lo[a] - K['proudM'] - 1e-6 or p[a] > hi[a] + K['proudM'] + 1e-6 for a in range(3)): raise SystemExit(f'the wave: the wreckage {n} leaves the box at {[round(q, 3) for q in p]}')
    V = [p for shp in PARTS[part].values() for p in shp.v]
    return {'across': nx, 'around': nv, 'box': {'min': [round(v, 3) for v in lo], 'max': [round(v, 3) for v in hi]}, 'min': [round(min(p[a] for p in V), 3) for a in range(3)], 'max': [round(max(p[a] for p in V), 3) for a in range(3)],
            'crestYM': [round(min(tops), 3), round(max(tops), 3)], 'frontZM': [round(min(fronts), 3), round(max(fronts), 3)], 'foamShare01': round(sum(1 for t in water.tint if t > 0.5) / len(water.tint), 3), **wreck, 'lumps': lumps, 'crests': len(crests), 'tongues': len(tongues)}

def build_set(tier):
    """One set of the unit's models (kit/06-ASSETS.md, Built assets: two sets from one source; the lead's ruling of note n2040, Dec 3, 2026, 8:44 PM MT):
    the same things in the same places, drawn from the same seeds; a set differs only in how its shapes are cut."""
    STOUT_STARTS.clear(); TIER.clear(); TIER.update(SH.get('tiers', {}).get(tier, {})); THIN['seen'] = 0; PARTS.clear(); PAVING.clear(); WALL_STONES.clear(); DRESSING.clear(); RIM_STONES.clear(); NODES.clear()
    facts = build(); print('STONE', tier, json.dumps(facts))
    if 'roots' in SH: facts = {**facts, 'roots': build_roots()}; print('ROOTS', tier, json.dumps(facts['roots']))
    if 'wallStrands' in SH: facts = {**facts, 'wallStrands': build_wall_strands()}; print('STRANDS', tier, json.dumps(facts['wallStrands']))
    if 'litter' in SH: facts = {**facts, 'litter': build_litter()}; print('LITTER', tier, json.dumps(facts['litter']))
    if 'ferns' in SH: facts = {**facts, 'ferns': build_ferns()}; print('FERNS', tier, json.dumps(facts['ferns']))
    if 'stepFerns' in SH: facts = {**facts, 'stepFerns': build_step_ferns()}; print('STEPFERNS', tier, json.dumps(facts['stepFerns']))
    if 'orchids' in SH: facts = {**facts, 'orchids': build_orchids()}; print('ORCHIDS', tier, json.dumps(facts['orchids']))
    if 'fallenBlock' in SH: facts = {**facts, 'fallenBlock': build_fallen_block()}; print('FALLEN BLOCK', tier, json.dumps(facts['fallenBlock']))
    if 'hungVines' in SH: facts = {**facts, 'hungVines': build_hung_vines()}; print('HUNGVINES', tier, json.dumps(facts['hungVines']))
    if 'webs' in SH: facts = {**facts, 'webs': build_webs()}; print('WEBS', tier, json.dumps(facts['webs']))
    if 'veil' in SH.get('webs', {}): facts = {**facts, 'veil': build_veil()}; print('VEIL', tier, json.dumps(facts['veil']))
    if 'murals' in SH: facts = {**facts, 'murals': build_murals()}; print('MURALS', tier, json.dumps(facts['murals']))
    if 'farEnd' in SH: facts = {**facts, 'farEnd': build_far_end()}; print('FAR END', tier, json.dumps(facts['farEnd']))
    if 'holeRoots' in SH: facts = {**facts, 'holeRoots': build_hole_roots()}; print('HOLE ROOTS', tier, json.dumps(facts['holeRoots']))
    if 'tree' in SH: facts = {**facts, 'tree': build_tree(SH['tree'])}; print('TREE', tier, json.dumps(facts['tree']))
    if 'trees' in SH: facts = {**facts, 'trees': [build_tree({**SH['trees']['each'], 'trunk': name}, 'tree:' + name) for name in SH['trees']['trunks']]}; print('TREES', tier, json.dumps(facts['trees']))
    if 'vaultRoots' in SH: facts = {**facts, 'vaultRoots': build_vault_roots()}; print('VAULT ROOTS', tier, json.dumps(facts['vaultRoots']))
    for V in SH.get('vaultRootsToFloor', []): facts = {**facts, 'vaultRoots:' + V['name']: build_vault_roots(V, 'vaultRoots:' + V['name'])}; print('VAULT ROOTS', V['name'], tier, json.dumps(facts['vaultRoots:' + V['name']]))
    if 'wallGrowth' in SH: facts = {**facts, 'wallGrowth': build_wall_growth()}; print('WALL GROWTH', tier, json.dumps(facts['wallGrowth']))
    if 'topRoots' in SH and flag('top-roots'): facts = {**facts, 'topRoots': build_top_roots()}; print('TOP ROOTS', tier, json.dumps(facts['topRoots']))
    if 'claspRoots' in SH: facts = {**facts, 'claspRoots': build_clasp_roots()}; print('CLASP ROOTS', tier, json.dumps(facts['claspRoots']))
    if 'cutVines' in SH: facts = {**facts, 'cutVines': build_cut_vines()}; print('CUT VINES', tier, json.dumps(facts['cutVines']))
    if 'roundDoor' in SH: facts = {**facts, 'roundDoor': build_round_door()}; print('ROUND DOOR', tier, json.dumps(facts['roundDoor']))
    if 'doorCorners' in SH: facts = {**facts, 'doorCorners': build_door_corners()}; print('DOOR CORNERS', tier, json.dumps(facts['doorCorners']))
    if 'torrents' in SH: facts = {**facts, 'torrents': build_torrents()}; print('TORRENTS', tier, json.dumps(facts['torrents']))
    if 'greatStone' in SH: facts = {**facts, 'greatStone': build_great_stone()}; print('GREAT STONE', tier, json.dumps(facts['greatStone']))
    if 'mushrooms' in SH: facts = {**facts, 'mushrooms': build_mushrooms()}; print('MUSHROOMS', tier, json.dumps(facts['mushrooms']))
    if 'boards' in SH: facts = {**facts, 'boards': build_boards()}; print('BOARDS', tier, json.dumps(facts['boards']))
    if 'wave' in SH: facts = {**facts, 'wave': build_wave()}; print('WAVE', tier, json.dumps(facts['wave']))
    objects, mats = to_blender()
    if flag('out'):
        where = TIER.get('folder'); out = os.path.join(flag('out'), where) if where else flag('out')
        for row in export(objects, out, facts): print('MADE', tier, row['file'], row['triangles'], 'triangles', row['bytes'], 'bytes', row['materials'])
    return mats

# The smaller sets first; the full set last, so that the working look is of the full set.
for tier in SH.get('tiers', {}):
    if tier not in CFG['tiers']: raise SystemExit(f'shapes.json names a set for "{tier}", which is no tier of config/showcase.json')
for tier in [t for t in SH.get('tiers', {}) if t != SH.get('fullTier')]: build_set(tier)
mats = build_set(SH.get('fullTier', 'film'))
if flag('render'): render(mats, flag('render'), flag('view', 'roots.test'))
