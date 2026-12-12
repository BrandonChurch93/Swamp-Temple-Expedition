# Builds the shapes of the unit whose folder this file lies in, from world/layout.json and config/showcase.json,
# and writes them as binary glTF (kit/03-METHOD.md, The places; kit/06-ASSETS.md, Built assets: the script is the recipe).
#   blender -b --python pipeline/blender/<unit>/build.py -- --out <folder> [--render <png>] [--view <view of the config>]
# Lives only on the bake branch: it imports bpy. What it writes goes onto the unit's branch with this branch and commit named.
# The frame of world/layout.json is +y up, -z into the site; Blender's is +z up: a point (x, y, z) stands at (x, -z, y).
import bpy, json, math, os, random, sys
from mathutils import Quaternion, Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
UNIT = os.path.basename(HERE)
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def flag(name, default=None):
    return ARGS[ARGS.index('--' + name) + 1] if '--' + name in ARGS else default

# --config: the config of the tree the files are laid in, where that tree holds a key of this unit that this branch does not (a trial).
CFG = json.load(open(flag('config') or os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
LAY = json.load(open(os.path.join(ROOT, CFG['world']['layout']['path']), encoding='utf8'))
SH = json.load(open(flag('shapes') or os.path.join(HERE, 'shapes.json'), encoding='utf8'))
# The sheets made out of generated pictures (pipeline/generated/<unit>/sheets.py on agent/scenes-near), where a folder of them is named.
SHEETS = json.load(open(os.path.join(flag('sheets'), 'sheets.json'), encoding='utf8')) if flag('sheets') else {'tiles': {}, 'cards': {}}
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
FACES = {}  # part id -> the faces of a squared post as it is made: where each stands and which way it looks (written into the part's row of its table)
NODES = {}  # part id of a node of a file ('<part>#<piece>@<node>') -> its name, its pivot, where it rests and how it moves
def shape(part, material): return PARTS.setdefault(part, {}).setdefault(material, Shape())
ENDS = {}  # by a shape of the deck's wood: the shape of the same part that wears the surface of its break faces and cut ends
def planks(part, wood='dock-and-boardwalk-wood'):
    """The wood of the deck for one part. Where the deck names a surface for break faces and cut ends (deck.endMaterial), the part has a second shape for them:
    the ends of its boards and beams and the torn tops of its posts go there, so that the look can dress the bare wood apart from the weathered face."""
    sh = shape(part, wood); name = SH['deck'].get('endMaterial')
    if name and name != wood: ENDS[id(sh)] = shape(part, name)
    return sh
def ends_of(sh): return ENDS.get(id(sh))

def mask(p, normal, extra_moss=0.0, skin=None, hollow=0.0):
    """Vertex colour (look_builder's masks): red where moss gathers (up-facing, north side, low), green where wet gathers (the water line); the third number is how deep in a hollow (0: open), written to the file as blue = 1 - it."""
    t = p[1] - WATER_Y
    up = clamp(normal[1]); north = clamp(0.5 + 0.5 * Vector(normal).dot(NORTH))
    patch = clamp(0.5 + 0.9 * fbm(p[0] * 0.7, p[1] * 0.5, p[2] * 0.7))
    moss = clamp((0.55 * up + 0.45 * north * math.exp(-max(t, 0) / 4.0)) * patch * 1.6 + extra_moss) if t > 0 else 0.0
    wet = 1.0 if t <= 0 else math.exp(-(t / 0.45) ** 2)
    if skin:
        # A thick hanging stem (look_builder, Dec 3, 2026, 3:10 PM MT): moss on its upper and north sides, none underneath; wet along the whole of it.
        lo, hi = skin['moss']; side = clamp(0.5 + skin['upGain'] * normal[1] + skin['northGain'] * (north - 0.5))
        moss = clamp(max(moss, side * (lo + (hi - lo) * clamp(0.5 + 0.9 * fbm(p[0] * 2.3 + 11, p[1] * 1.1, p[2] * 2.3)))) + extra_moss)
        wl, wh = skin['wet']; wet = max(wet, wl + (wh - wl) * clamp(0.5 + 0.9 * fbm(p[0] * 1.7, p[1] * 0.8 + 5, p[2] * 1.7)))
        # A thing that wears less moss than the swamp gives everything that lies face up (the fallen branch; the lead's note n2430, point 3).
        moss *= skin.get('mossGain', 1.0)
    return (moss, wet, hollow)

def tube(sh, pts, radii, segs=8, tile=1.0, broken_end=0.0, rng=None, moss=0.0, grain_along=False, torn_start=0.0, end_sh=None, lump=0.0, skin=None, hollow=None, core=-0.6, shut=0.02, heart=None, rough=None, start_out=0.3, face=None, flutes=None):
    """A round sweep along points, closed at both ends; a broken end is torn, not cut square.
    flutes: ribs that run along the stem and turn slowly round it, with grooves between them (a root's fibres): count round the girth, deep as a part of
    the girth, turnsPerM, sharp (1: a sine; more: narrow ribs), dark (how deep in a hollow the look reads a groove's floor), phase.
    heart: a broken end with a hollow heart (LOOK's cut stubs): a rim of bare wood round a hole that narrows up into the stem, darker the deeper."""
    pts = [Vector(p) for p in pts]
    n = len(pts)
    tang = [((pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()) for i in range(n)]
    ref = Vector((0, 1, 0)) if abs(tang[0].y) < 0.9 else Vector((1, 0, 0))
    side = tang[0].cross(ref).normalized()
    P, UV, C = [], [], []
    run = 0.0
    grain = (skin or {}).get('grain')
    # The sheet's ribs do not run straight down a stem (LOOK): they turn slowly round it and wander, by the skin's own key.
    def turn(at): return (grain['turnsPerM'] * at + grain['wander'] * nz(at / grain['everyM'] + 3.1, pts[0].x * 0.7, pts[0].z * 0.7)) if grain else 0.0
    rings = [(-1, shut)] + [(i, 1.0) for i in range(n)] + [(n, shut)]
    if face and not heart:
        # A cut end with a face of its own (the log run's logs, take 8): rings from the rim in to the middle at both ends, the sheet laid flat across the cut
        # (no fan of lines from the rim to the middle), each ring read a little deeper or less deep by the look, as the rings of end grain, the heart deepest.
        fr = list(face['rings']); rings = [(-1, shut)] + [(-1, s_) for s_ in reversed(fr)] + [(i, 1.0) for i in range(n)] + [(n, s_) for s_ in fr] + [(n, shut)]
    ef = (heart or {}).get('edgePerM', 40.0) if broken_end else 40.0  # how fast the torn edge's rise changes round the end: slower on an end with a heart, so that it does not step from side to side
    solid = bool(heart and heart.get('solid') and broken_end)
    if solid:
        # A closed face of torn wood (the lead's note n2150, point 2(a)): rings from the rim in to the middle, each a part of the girth.
        rings = rings[:-1] + [(n, s_) for s_ in heart['faceRings']] + [(n, shut)]
    elif heart and broken_end:
        # rim, mouth of the hole, its wall, its floor: each ring as (place, part of the girth, how far back into the stem in girths, how deep in the hollow)
        rings = rings[:-1] + [(n, heart['rimOfRadius'], 0.0, heart['rimDeep']), (n, heart['rimOfRadius'] * heart['mouthOfRim'], heart['mouthBackOfRadius'], heart['mouthDeep']),
                              (n, heart['floorOfRadius'], heart['backOfRadius'], 1.0), (n, shut, heart['backOfRadius'] * heart['floorBack'], 1.0)]
    for k, ring in enumerate(rings):
        i, scale = ring[0], ring[1]
        ii = clamp(i, 0, n - 1)
        if 0 < i < n: run += (pts[i] - pts[i - 1]).length
        side = (side - tang[ii] * side.dot(tang[ii])).normalized()
        up = tang[ii].cross(side)
        row, uvr, cr = [], [], []
        for j in range(segs + 1):
            a = 2 * math.pi * j / segs
            dirn = side * math.cos(a) + up * math.sin(a)
            r = radii[ii] * scale
            if len(ring) > 2 and heart.get('ragged') and ring[2] <= heart['mouthBackOfRadius']:
                # The rim's inner edge is torn, not turned: its width changes round the end.
                r *= 1 + heart['ragged'] * nz(pts[ii].x * 9 + dirn.x * 6.5, pts[ii].y * 9 + dirn.y * 6.5, pts[ii].z * 9 + dirn.z * 6.5)
            if lump: r *= 1 + lump * nz(pts[ii].x * 2.3 + dirn.x * 1.7, pts[ii].y * 2.3 + dirn.y * 1.7, pts[ii].z * 2.3 + dirn.z * 1.7)  # no true round: knots and flats
            if rough: r *= 1 + rough[0] * nz(pts[ii].x * rough[1] + dirn.x * 3.1 + 11, pts[ii].y * rough[1] + dirn.y * 3.1, pts[ii].z * rough[1] + dirn.z * 3.1)  # the bark's relief in the model: (how deep, as a part of the girth; how many to the metre along)
            groove = 0.0
            if flutes:
                rib = (0.5 + 0.5 * math.cos(flutes['count'] * a + 2 * math.pi * flutes['turnsPerM'] * run + flutes.get('phase', 0.0))) ** flutes.get('sharp', 1.0)  # 1 on a rib, 0 on a groove's floor
                groove = 1 - rib; r *= 1 - flutes['deep'] * groove
            p = pts[ii] + dirn * r
            if len(ring) > 2:
                # The hollow heart: the rim keeps the torn edge's own line, the hole goes back into the stem from it.
                q = pts[ii] + dirn * radii[ii]; edge = broken_end * (0.5 + nz(q.x * ef, q.y * ef, q.z * ef))
                p += tang[ii] * (edge * (1 - heart['evenBack'] * clamp(ring[2] / max(1e-6, heart['backOfRadius']))) - ring[2] * radii[ii])
                uv_ = ((j / segs + turn(run)) * max(1, round(2 * math.pi * radii[ii] / tile)) if tile else j / segs, (run + ring[2] * radii[ii]) / (tile or 1.0))
                row.append(tuple(p)); uvr.append((uv_[1], uv_[0]) if grain_along else uv_); cr.append((0.0, heart['wet'], ring[3])); continue
            if solid and i == n:
                # The face keeps the torn edge's own line at the rim and lies a little dished toward its middle, rough all over: no hole.
                q = pts[ii] + dirn * radii[ii]; edge = broken_end * (0.5 + nz(q.x * ef, q.y * ef, q.z * ef)); fp = heart['facePerM']
                p = pts[ii] + dirn * (radii[ii] * scale * (1 + (heart['faceRagged'] * nz(q.x * 9 + scale * 5, q.y * 9, q.z * 9) if scale > shut else 0.0)))
                p += tang[ii] * (edge * scale ** heart['faceEdgePow'] - heart['faceBack'] * radii[ii] * (1 - scale) + heart['faceRough'] * radii[ii] * nz(p.x * fp, p.y * fp + 3.3, p.z * fp))
                uv_ = ((j / segs + turn(run)) * max(1, round(2 * math.pi * radii[ii] / tile)) if tile else j / segs, (run + (1 - scale) * radii[ii]) / (tile or 1.0))
                row.append(tuple(p)); uvr.append((uv_[1], uv_[0]) if grain_along else uv_); cr.append((0.0, heart['wet'], heart['faceDark'] * (1 - scale))); continue
            out_ = (1 - scale) / (1 - shut)  # 1 at the middle of a closed end; less on the rings of a cut face, which lies as a flat cone
            if i == n: p += tang[ii] * (radii[ii] * start_out * out_)  # the closed end stands out as the closed start does
            if i == -1: p -= tang[ii] * (radii[ii] * start_out * out_)  # how far the closed start stands out, in girths' halves (0.3 as ever; a cut log's end is nearly flat)
            if broken_end and i >= n - 1:
                q = (pts[ii] + dirn * radii[ii]) if heart else p; p += tang[ii] * (broken_end * (0.5 + nz(q.x * ef, q.y * ef, q.z * ef)) * (1.0 if i == n - 1 or (face and not heart) else core))  # a cut face keeps the rim's own line all over: no bevel round it
            if torn_start and i <= 0:
                p -= tang[ii] * (torn_start * (0.5 + nz(p.x * 40 + 7, p.y * 40, p.z * 40)) * (1.0 if i == 0 or (face and not heart) else core))
            if face and not heart and (i == -1 or i == n):
                at_ = fr.index(scale) if scale in fr else len(fr); d0, d1 = face['deep']
                # sheetShare: the face's rim lies at this share of the sheet's side from the sheet's middle (a sheet of one cut end, its heart in the middle); else the sheet is laid flat by its tile.
                uvr.append((0.5 + face['sheetShare'] * scale * math.cos(a), 0.5 + face['sheetShare'] * scale * math.sin(a)) if face.get('sheetShare') else (0.5 + r * math.cos(a) / face['tileM'], 0.5 + r * math.sin(a) / face['tileM']))
                row.append(tuple(p))
                cr.append((0.0, face['wet'], clamp(d0 + (d1 - d0) * (1 - scale) - (face['ringDeep'] if at_ % 2 else 0.0)))); continue
            uv_ = ((j / segs + turn(run)) * max(1, round(2 * math.pi * radii[ii] / tile)) if tile else j / segs, run / (tile or 1.0))
            row.append(tuple(p)); uvr.append((uv_[1], uv_[0]) if grain_along else uv_)
            cr.append(mask(p, dirn, moss[ii] if isinstance(moss, (list, tuple)) else moss, skin=skin, hollow=(hollow[ii] if hollow else 0.0) if not flutes else max(flutes['dark'] * groove, hollow[ii] if hollow else 0.0)))
        P.append(row); UV.append(uvr); C.append(cr)
    for k in range(len(P) - 1):
        # The torn face of an end is its own surface where one is named: the bare wood inside the bark.
        torn = end_sh is not None and ((broken_end and rings[k + 1][0] == n) or (torn_start and rings[k][0] == -1))
        inner = tuple(pts[clamp(rings[k][0], 0, n - 1)].lerp(pts[clamp(rings[k + 1][0], 0, n - 1)], 0.5))
        if face and not heart and ((rings[k][0] == -1 and rings[k][1] == 1.0) or (rings[k + 1][0] == n and rings[k + 1][1] == 1.0)): continue  # the face's rim ring lies on the bark's last ring: nothing between them
        if face and not heart and rings[k + 1][0] == n: inner = tuple(pts[n - 1] - tang[n - 1] * 1000.0)  # a cut face looks out of its end
        if face and not heart and rings[k][0] == -1: inner = tuple(pts[0] + tang[0] * 1000.0)
        if len(rings[k + 1]) > 2 or (solid and rings[k + 1][0] == n): inner = tuple(pts[n - 1] - tang[n - 1] * 1000.0)  # the rim and the hole's wall face out of the end, toward who looks into it
        # The hole's wall and floor are dark old wood, not the bare bright wood of the rim (LOOK: a dark heart), where the heart says so.
        if len(rings[k + 1]) > 2 and heart.get('wallOfSkin') and rings[k + 1][2] > heart['mouthBackOfRadius']: torn = False
        (end_sh if torn else sh).grid(P[k:k + 2], UV[k:k + 2], C[k:k + 2], inner)

def box(sh, f, nu=8, nv=2, nw=1, tile=1.0, size=(1, 1, 1), moss=0.0, dry_top=0.0, face_moss=1.0, top_skin=None, end_sh=None, inside=None):
    """A bent box: f(u, v, w) gives the point for u, v, w in 0..1 (length, width, thickness). Six sides, hard edges between them."""
    # The point every side is wound away from. A board's f knows two depths alone (its top, and all else its underside), so its f(0.5, 0.5, 0.5) lies on the
    # underside and that side winds as chance has it: nobody sees under a deck, but a post is seen from every side, so a caller may hand the point in.
    inside = inside or f(0.5, 0.5, 0.5)
    def side(g, na, nb, sa, sb, dry=0.0, fm=1.0, top=None, to=None):
        P = [[g(a / na, b / nb) for b in range(nb + 1)] for a in range(na + 1)]
        UV = [[(a / na * sa / tile, b / nb * sb / tile) for b in range(nb + 1)] for a in range(na + 1)]
        C = []
        for a in range(na + 1):
            row = []
            for b in range(nb + 1):
                normal = (Vector(P[a][b]) - Vector(inside)).normalized()
                m = mask(P[a][b], normal, moss)
                if top:
                    # The top of a board of the deck (look_builder, Dec 3, 2026, 3:10 PM MT): moss in the seams, at the board's ends and in broken patches on its face;
                    # wet over the whole of it, most in its hollows and at its ends; the seams lie deep.
                    p = P[a][b]; seam = b in (0, nb); end = a in (0, na)
                    n1 = clamp(0.5 + 0.9 * fbm(p[0] * top['patchPerM'] + 3, 7, p[2] * top['patchPerM'])); n2 = clamp(0.5 + 0.9 * fbm(p[0] * 5.1 + 40, 2, p[2] * 5.1))
                    lo, hi = top['seamMoss'] if (seam or end) else top['patchMoss'] if n1 > top['patchOver'] else top['bareMoss']
                    hollow = clamp(0.5 + 0.9 * fbm(p[0] * 1.9 + 17, 4, p[2] * 1.9)); wl, wh = top['wet']
                    # The lead's note n3044 (Dec 5, 2026): "planks too clean". Stains: the face of a board reads dark in broad blotches (rot, dirt, old wet), by the points' blue.
                    St = top.get('stain'); stain = (St['deep'][0] + (St['deep'][1] - St['deep'][0]) * clamp(0.5 + 0.9 * fbm(p[0] * St['perM'] + 71, 9, p[2] * St['perM']))) if St else 0.0
                    row.append((lo + (hi - lo) * n2, 1.0 if end else wl + (wh - wl) * (top['seamWet'] if seam else hollow), top['seamDeep'] if seam else top['endDeep'] if end else stain)); continue
                # The face of a board sheds the wet and holds less moss; both stay in the seams and at the ends (dry: how much of the wet the face sheds; fm: the share of the moss it keeps).
                row.append((m[0] * fm, m[1] * (1 - dry), m[2]) if 0 < a < na and 0 < b < nb else m)
            C.append(row)
        (sh if to is None else to).grid(P, UV, C, inside)
    L, W, T = size
    side(lambda a, b: f(a, b, 1), nu, nv, L, W, dry_top, face_moss, top_skin); side(lambda a, b: f(a, b, 0), nu, nv, L, W)
    side(lambda a, b: f(a, 0, b), nu, nw, L, T); side(lambda a, b: f(a, 1, b), nu, nw, L, T)
    # The two ends of the length: on a surface of their own where one is given (end_sh).
    side(lambda a, b: f(0, a, b), nv, nw, W, T, to=end_sh); side(lambda a, b: f(1, a, b), nv, nw, W, T, to=end_sh)

def frame_of(s):
    """The axes of a solid of the layout: its centre, its own x and z seen from above, turned about +y."""
    a = math.radians(s.get('turn_y_deg') or 0)
    return Vector(s['centre']), Vector((math.cos(a), 0, -math.sin(a))), Vector((math.sin(a), 0, math.cos(a)))

def plank(sh, c, ax, az, length, width, thick, rng, ragged=0.012, sag=0.0, tilt=(0, 0), ends=(0, 0), up=None, jag=(0, 0), top_skin=None, nu=10, nv=3, whole=False, moss=0.0, slant=(0, 0), worn=None, edge=None):
    """One board: c the middle of its top, ax along it, az across it. Never straight, never square at its ends. whole: it is seen from every side (a post), so
    its sides are wound away from its true middle, the underside too. worn (take 117): a squared timber that has stood long in the weather: one more column
    of points near each long edge of each side, the edge itself drawn in by a depth that changes along it, and the rim of its far end (a post's top) worn down;
    the middle of every side stays where it was."""
    k = rng.random() * 100
    up = up or Vector((0, 1, 0))
    if worn:
        e = worn['edgeOfWidth']; VP = [0.0, e] + [j / nv for j in range(1, nv)] + [1.0 - e, 1.0]; WP = [0.0, e, 1.0 - e, 1.0]
        def knot(t, K):
            if t <= 0: return K[0]
            if t >= 1: return K[-1]
            q = t * (len(K) - 1); i = min(int(q + 1e-9), len(K) - 2); return K[i] + (K[i + 1] - K[i]) * (q - i)
    def f(u, v, w):
        if worn: v = knot(v, VP); w = knot(w, WP)
        x = (u - 0.5) * length; z = (v - 0.5) * width
        if u == 0: x -= ends[0] + ragged * (1 + nz(k, v * 9, w * 3)) + (ragged * 6 * abs(nz(k + 5, v * 4, 0)) if ends[0] < 0 else 0)
        if u == 1: x += ends[1] + ragged * (1 + nz(k + 9, v * 9, w * 3)) + (-ragged * 6 * abs(nz(k + 7, v * 4, 0)) if ends[1] < 0 else 0)
        # A broken end: the board is snapped off there, each fibre at its own length.
        if u == 0 and jag[0]: x += jag[0] * (0.25 + 1.5 * abs(nz(k + 21, v * 3.3, 0)))
        if u == 1 and jag[1]: x -= jag[1] * (0.25 + 1.5 * abs(nz(k + 27, v * 3.3, 0)))
        # slant (take 107): an end snapped off aslant: shorter across the board, by this much at its far edge (take 108: below 0, at its near edge).
        if u == 0 and slant[0]: x += slant[0] * v if slant[0] > 0 else -slant[0] * (1 - v)
        if u == 1 and slant[1]: x -= slant[1] * v if slant[1] > 0 else -slant[1] * (1 - v)
        if worn and u == 1 and (v in (0.0, 1.0) or w in (0.0, 1.0)):
            # the rim of the top is worn down, its corners most
            x -= (worn['topM'][0] + (worn['topM'][1] - worn['topM'][0]) * clamp(0.5 + 0.9 * nz(worn['k'] + 31, v * 2.7, w * 2.7))) * (1.6 if v in (0.0, 1.0) and w in (0.0, 1.0) else 1.0)
        y = -sag * (1 - (2 * u - 1) ** 2) + tilt[0] * x + tilt[1] * z
        yt = y + 0.003 * (2 * v - 1) ** 2 + 0.0025 * nz(k + x * 2.5, z * 70, 0) + 0.004 * nz(k + x * 0.8, z * 6, 3)
        yb = y - thick * (1 + 0.15 * nz(k + x, z * 5, 7))
        y = yt if w == 1 else yb if (w == 0 or not worn) else yb + (yt - yb) * w
        if worn and v in (0.0, 1.0) and w in (0.0, 1.0):
            # a long edge: drawn in toward the timber's heart, by a depth that changes along it
            d = worn['deepM'][0] + (worn['deepM'][1] - worn['deepM'][0]) * clamp(0.5 + 0.9 * nz(worn['k'] + (2 if v else 0) * 7.3 + (1 if w else 0) * 3.1, x * worn['perM'], 1.9))
            z += d if v == 0.0 else -d; y += d if w == 0.0 else -d
        if edge and v in (0.0, 1.0):
            # take 120, a board of the deck: each long edge is eaten in toward the board's middle by a depth that changes along it (top and underside alike,
            # so the side stays upright); the board's heights and its ends stay as they were, and an edge is a seam of the top's masks as before.
            d = edge['deepM'][0] + (edge['deepM'][1] - edge['deepM'][0]) * clamp(0.5 + 0.9 * nz(edge['k'] + (7.3 if v else 0.0), x * edge['perM'], 1.9))
            z += d if v == 0.0 else -d
        return tuple(c + ax * x + az * (z * (1 + 0.04 * nz(k, x * 1.5, 1)) + 0.006 * nz(k + 3, x * 2, 0)) + up * y)
    box(sh, f, nu=nu, nv=nv + 2 if worn else nv, nw=3 if worn else 1, tile=SH['trunk']['uvTileM'] / 2, size=(length, width, thick), moss=moss, dry_top=SH['deck']['dryFace'], face_moss=SH['deck']['mossFace'], top_skin=top_skin, end_sh=ends_of(sh),
        inside=tuple((Vector(f(0.5, 0.5, 1)) + Vector(f(0.5, 0.5, 0))) / 2) if whole else None)

def deck_litter(s, part, boards, K):
    """Dead leaves on the boards of this unit's decks (LOOK: the deck is strewn; the lead's note n3044 of Dec 5, 2026: "planks too clean"; the look builder,
    6:28 PM MT that day: what the deck still lacks beside LOOK is litter). Each leaf lies whole on the top of one board as that board is laid (its lift, its
    sag, its tilt), and they gather in drifts. From a stream of their own: no board changes by them. They stop nobody and are no solid of the layout."""
    lsh = shape(part, slug(K['material'])); rl = rng_for(s['name'] + ':litter'); up = Vector((0, 1, 0)); col = tuple(K['mask']); n = 0
    for at, pax, paz, L, pw, sag, tilt, ends, jag in boards:
        for _ in range(round(K['perSquareM'] * L * pw)):
            ln = rl.uniform(*K['pieceM']); wd = ln * rl.uniform(*K['widthOfLength']); t = rl.uniform(0, 2 * math.pi); curl = rl.uniform(*K['curlM']); over = rl.uniform(*K['overBoardM'])
            x = rl.random(); z = rl.random() - 0.5; keep = rl.random()
            lo = -L / 2 + K['fromEndM'] + 1.75 * jag[0] - ends[0] + ln / 2; hi = L / 2 - K['fromEndM'] - 1.75 * jag[1] + ends[1] - ln / 2
            if hi <= lo or pw <= ln: continue
            x = lo + (hi - lo) * x; z = z * (pw - ln); p = at + pax * x + paz * z
            d = clamp(0.5 + 0.9 * fbm(p.x / K['driftM'], 0.0, p.z / K['driftM']))
            if keep > K['thin01'] + (1 - K['thin01']) * d ** K['driftPower']: continue
            du = (math.cos(t) * ln / 2, math.sin(t) * ln / 2); dv = (-math.sin(t) * wd / 2, math.cos(t) * wd / 2)
            # no leaf lies flat: it leans on its own curl, one end or one side up (flat ones all glint at once toward who looks into the sun)
            lean = math.tan(math.radians(K['leanDeg'])); su = rl.uniform(-1, 1) * lean * ln / 2; sv = rl.uniform(-1, 1) * lean * wd / 2
            def on(ku, kv, c):
                xx = x + ku * du[0] + kv * dv[0]; zz = z + ku * du[1] + kv * dv[1]; u = xx / L + 0.5
                return at + pax * xx + paz * zz + up * (-sag * (1 - (2 * u - 1) ** 2) + tilt[0] * xx + tilt[1] * zz + over + curl * c + su * ku + sv * kv + abs(su) + abs(sv))
            # a leaf: pointed at both ends, widest before its middle, its rim curled up a little; a fan of four triangles round its stalk end (as the hall of roots' leaves)
            V = [on(ku, kv, c) for ku, kv, c in ((-1, 0, 0), (-0.25, 1, 1), (0.45, 0.7, 1), (1, 0, 0.5), (0.45, -0.7, 1), (-0.25, -1, 1))]
            F = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]]
            if (V[1] - V[0]).cross(V[2] - V[0]).y < 0: F = [f[::-1] for f in F]
            lsh.tris([tuple(v) for v in V], F, [(0.0, 0.5), (0.4, 0.0), (0.7, 0.15), (1.0, 0.5), (0.7, 0.85), (0.4, 1.0)], [col] * 6); n += 1
    print('DECK LITTER', part, 'leaves', n, 'boards', len(boards))

def deck(s, part, rng, break_at=None):
    D = SH['deck']; sh = planks(part)
    c, ax, az = frame_of(s); w, _, length = s['size']
    top = Vector((c.x, DECK_Y, c.z)); rb = rng_for(s['name'] + ':ends'); boards = []
    # Take 120 (deck.wornEdge): the long edges of the boards eaten in, from a stream of its own, so that no other draw of the deck changes.
    We = D.get('wornEdge'); re_ = rng_for(s['name'] + ':wornEdge') if We else None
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
        # Some boards are snapped off at an end (LOOK: uneven lengths, broken ends). From a stream of their own.
        jag = [rb.uniform(*D['brokenEndM']) if rb.random() < D['brokenEndShare'] else 0.0 for _ in (0, 1)]
        if keep:
            L = w + ends[0] + ends[1]
            # The same draws in the same order as before the litter came (thickness, then sag), so that no board changes.
            thick_ = D['plankThickM'] * rng.uniform(0.85, 1.2); sag_ = D['sagM'] * rng.random(); at_ = mid + pax * ((ends[1] - ends[0]) / 2) + Vector((0, lift, 0)); ends_ = (min(ends[0], 0), min(ends[1], 0))
            plank(sh, at_, pax, paz, L, pw, thick_, rng,
                  sag=sag_, tilt=tilt, ends=ends_, jag=jag, top_skin=D['topSkin'], nu=D['topCuts'][0], nv=D['topCuts'][1],
                  edge=dict(We, k=re_.random() * 100) if We else None)
            boards.append((at_, pax, paz, L, pw, sag_, tilt, ends_, jag))
        z += pw + rng.uniform(*D['gapM'])
    if (D.get('litter') or {}).get('on') and part.startswith(UNIT + '.'): deck_litter(s, part, boards, D['litter'])  # off since take 105: see the note of deck.litter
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
            # Take 107 (deck.atBreak.risenPost): a post that stands over the deck leans out of it, about the deck's height (LOOK: the broken timbers at the
            # deck's end lean); by noise of its place, so that no draw of the deck's stream changes. Without the key no post changes.
            Rp = (D.get('atBreak') or {}).get('risenPost'); out = Vector((0, 0, 0))
            if Rp and rise > 0.2:
                out = ax * (sx * Rp['outOfHeight'] * (0.6 + 0.8 * abs(nz(foot.x * 7, 3, foot.z * 7)))) + az * (Rp['alongOfHeight'] * nz(foot.z * 7, 5, foot.x * 7))
                print('RISEN POST', part, {'at': [round(foot.x, 3), round(foot.z, 3)], 'riseM': round(rise, 3), 'leanDeg': round(math.degrees(math.atan(out.length)), 2)})
            pts = [Vector((foot.x, y0 + (y1 - y0) * i / n, foot.z)) + lean * ((y0 + (y1 - y0) * i / n) - y0) + out * ((y0 + (y1 - y0) * i / n) - DECK_Y) + Vector((0.012 * nz(foot.x, i * 0.4, foot.z), 0, 0.012 * nz(foot.z, i * 0.4, foot.x))) for i in range(n + 1)]
            tube(sh, pts, [r0 * (1.08 - 0.12 * i / n) * (1 + 0.05 * nz(foot.x * 3, i * 0.7, 2)) for i in range(n + 1)], segs=10, tile=0.5, broken_end=D['postTornM'] if rise > 0.2 else 0.008, grain_along=True, end_sh=ends_of(sh))
            if rise > 0.2: splinters(ends_of(sh) or sh, pts[-1], (pts[-1] - pts[-2]).normalized(), r0 * 0.96, f"{s['name']}:post:{zq:.3f}:{sx}", of=D['postSplinters'])

def trunk(s, part, rng):
    T = SH['trunk']; sh = shape(part, 'swamp-trunk-bark')
    cx, cy, cz = s['centre']; d, h, _ = s['size']
    y_top, y_bot = cy + h / 2, BED_Y - T['belowBedM']
    R = d / 2; Rt = R * T['aboveButtressOfWidth']
    Hb = rng.uniform(*T['buttressHeightM']); nfl = rng.randint(*T['flutes'])
    lobes = []
    for i in range(nfl):
        lobes.append((2 * math.pi * (i + rng.uniform(-0.3, 0.3)) / nfl, rng.uniform(*T['fluteWidthRad']), rng.uniform(0.6, 1.0), rng.uniform(-0.05, 0.05), rng.uniform(0.75, 1.25)))
    lobes[rng.randrange(nfl)] = lobes[0][:2] + (1.0,) + lobes[0][3:]
    # Some flutes are roots: they run out past the trunk's width at the water line and die fast above it.
    for i in rng.sample(range(nfl), rng.randint(*T['roots'])):
        lobes[i] = (lobes[i][0], lobes[i][1] * 0.7, rng.uniform(*T['rootReach']), lobes[i][3], rng.uniform(0.45, 0.75))
    # One root runs towards the walk: the foot of a trunk spreads widest on the side the walker sees (LOOK).
    near = min((pt['p'] for pt in AREA.get('path') or [{'p': [cx + 1, 0, cz]}]), key=lambda p_: math.hypot(p_[0] - cx, p_[2] - cz)); to_walk = math.atan2(near[2] - cz, near[0] - cx)
    i = min(range(nfl), key=lambda i_: abs((lobes[i_][0] - to_walk + math.pi) % (2 * math.pi) - math.pi))
    lobes[i] = (to_walk, lobes[i][1] * T['rootToWalkWidth'], T['rootReach'][1], lobes[i][3] * 0.3, T['rootToWalkFall'])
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
        L = 0.0; Lup = 0.0
        for a0, wd, amp, tw, reach in lobes:
            dth = (th - a0 - tw * t + math.pi) % (2 * math.pi) - math.pi
            fall = clamp(1 - t / (Hb * T['flareOverButtress'] * reach)) ** T['flareBow'] if t >= 0 else 1 + (-t) * T['rootSpreadPerM'] * reach
            wide = wd * (1 + 0.35 * clamp(t / Hb))
            g = math.exp(-abs(dth / wide) ** T['fluteSharp']); L = max(L, amp * fall * g); Lup = max(Lup, g)
        body = clamp(1 - t / (Hb * T['flareOverButtress'])) ** T['flareBow'] if t >= 0 else 1.0
        r = Rt * (1 - 0.15 * clamp(t / (y_top - WATER_Y))) + (R - Rt) * (T['valley'] * body + (1 - T['valley']) * L)
        r += Rt * T['fluteUpOfRadius'] * (Lup - 0.5) * math.exp(-max(t, 0) / T['fluteUpM'])
        # The bark's long ridges, cut into the form; the fine grain is the map's.
        px, pz = math.cos(th) * 2.2, math.sin(th) * 2.2
        ridge = abs(fbm(px * 2.4 + k, y * 0.22, pz * 2.4, 3)) - 0.25
        r += T['ridgeM'] * ridge * (1 + r) + 0.03 * fbm(px * 0.6, y * 0.4 + k, pz * 0.6, 3)
        return r
    def hollow(y, th):
        # How deep in a hollow the skin is: the valleys between the flutes, deepest at the foot, none above the buttress.
        t = y - WATER_Y
        if t >= Hb: return 0.0
        g = max(math.exp(-abs(((th - a0 - tw * t + math.pi) % (2 * math.pi) - math.pi) / (wd * (1 + 0.35 * clamp(t / Hb)))) ** T['fluteSharp']) for a0, wd, amp, tw, reach in lobes)
        return T['hollowDeep'] * (1 - g) * clamp(1 - max(t, 0) / Hb)
    def point(y, th):
        c = centre(y); r = radius(y, th)
        return Vector((c.x + r * math.cos(th), y, c.z + r * math.sin(th)))
    U = max(2, round(2 * math.pi * Rt * T['uvRound'] / T['uvTileM']))
    if flag('debug'): print('RADII', part, 'Hb', round(Hb, 2), [(t_, [round(radius(WATER_Y + t_, 2 * math.pi * j / 24), 2) for j in range(24)]) for t_ in (0.0, 1.0, 2.5)])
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
            row.append(tuple(p)); uvr.append((j / segs * U, (y - y_bot) / T['uvTileM'])); cr.append(mask(p, n, T['rootMoss'] * clamp(n.y * 2.0) * clamp(1 - (y - WATER_Y) / Hb))[:2] + (hollow(y, th),))
        P.append(row); UV.append(uvr); C.append(cr)
    for i in range(len(P) - 1): sh.grid(P[i:i + 2], UV[i:i + 2], C[i:i + 2], tuple(centre((ys[i] + ys[i + 1]) / 2)))
    if T.get('limbShape'): print('TRUNKLINE', json.dumps({'part': part, 'pts': [[round(v, 4) for v in centre(y_)] for y_ in ys if y_ >= WATER_Y], 'rad': round(Rt, 4)}))  # for the same measure: the trunk's middle line and its least girth
    # Limbs, and what hangs from them.
    M = SH['moss']; msh = shape(part.rsplit('.', 1)[0] + '.hanging-moss', 'hanging-moss')
    mcards = SHEETS['cards'].get('hanging-moss', {}).get('cards') if M['cards'] else None
    if M['cards'] and not mcards: raise SystemExit('moss.cards is set and no sheet of cards is given for hanging-moss (--sheets)')
    for li in range(rng.randint(*T['limbs'])):
        y0 = WATER_Y + rng.uniform(*T['limbHeightM']); a = rng.uniform(0, 2 * math.pi); Ln = rng.uniform(*T['limbLengthM'])
        if li == 0 and DOOR:
            # The first limb reaches towards the walk before the break and stops short of it, low enough that what hangs from it shows from the walk.
            reach = math.hypot(DOOR[0] - cx, DOOR[2] + 1.0 - cz); a = math.atan2(DOOR[2] + 1.0 - cz, DOOR[0] - cx) + rng.uniform(-0.2, 0.2)
            Ln = max(T['limbLengthM'][0], min(T['limbLengthM'][1], reach - Rt * 0.7 - rng.uniform(*T['limbShortOfWalkM']))); y0 = WATER_Y + T['limbHeightM'][0] + rng.uniform(0, 0.8)
        dirn = Vector((math.cos(a), 0, math.sin(a))); bend = rng.uniform(-0.5, 0.5); n = T.get('limbRings', 18)
        pts, rad = [], []
        for i in range(n + 1):
            q = i / n; out = Rt * 0.7 + Ln * q
            dd = Vector((math.cos(a + bend * q), 0, math.sin(a + bend * q)))
            c = centre(y0)
            pts.append(Vector((c.x, y0 + Ln * (0.28 * q - 0.42 * q * q) + 0.1 * nz(k + li, q * 3, 0), c.z)) + dd * out + Vector((0.12 * nz(q * 3, k, li), 0, 0.12 * nz(li, q * 3, k))))
            rad.append(T['limbRadiusM'][0] + (T['limbRadiusM'][1] - T['limbRadiusM'][0]) * q ** 0.7)
        LS = T.get('limbShape')
        if LS:
            # The lead's note n2450 (Dec 4, 2026, 11:46 AM MT), point 3: the shape of a limb of a trunk of another unit, what a still from the walker's place
            # can show of it. It leaves the trunk in a thick collar, turns at a few crooks with a knot at each, thins to its end, and forks; where it forks it
            # turns away from the branch it gives off. All by draws of its own stream, so that nothing else of the trunk changes; no colour is touched.
            lr = rng_for(f'{part}:limb shape:{li}')
            # The lead's note n2480 (Dec 4, 2026, 1:21 PM MT), point 4: the limbs of take 64 read straight as sticks. The limb's line wanders between its
            # crooks, a branch has crooks of its own and sinks more, and twigs leave the limb and its branches. Draws of a second stream, so that the
            # crooks and the forks stay those of take 64.
            lt = rng_for(f'{part}:limb bends:{li}'); wk = lt.random() * 71; W = LS.get('wander'); FC = LS.get('forkCrooks'); TW = LS.get('twigs'); limb_moss = LS.get('moss', 0.35)
            def twigs(line, radii_, count):
                mm = len(line) - 1
                for _ in range(count):
                    j0 = min(mm - 1, max(1, int(round(lt.uniform(*TW['atOfLength']) * mm))))
                    al = (line[j0 + 1] - line[j0 - 1]).normalized(); fl = Vector((-al.z, 0, al.x)); fl = fl.normalized() if fl.length > 1e-6 else Vector((1, 0, 0))
                    an = math.radians(lt.uniform(*TW['deg'])); sd_ = lt.choice((-1, 1)); lf = math.tan(math.radians(lt.uniform(*TW['upDeg'])))
                    g0 = (al * math.cos(an) + fl * (sd_ * math.sin(an)) + Vector((0, lf, 0))).normalized()
                    Lt = lt.uniform(*TW['lengthM']); r0 = radii_[j0] * TW['radiusOfStem']; tr = TW['rings']; bt = math.tan(math.radians(lt.uniform(*TW['bendDeg']) * lt.choice((-1, 1))))
                    ts = Vector((-g0.z, 0, g0.x)); ts = ts.normalized() if ts.length > 1e-6 else fl
                    tp = [line[j0] + g0 * (Lt * t / tr) + ts * (bt * Lt * max(0.0, t / tr - TW['bendAtOfLength'])) + Vector((0, -TW['droop'] * Lt * (t / tr) ** 2, 0)) for t in range(tr + 1)]
                    # The lead's note n2490 (Dec 4, 2026, 2:14 PM MT), point 3: a bend in the thinnest twigs, which read straight as needles in take 65.
                    # A twig wavers along its length, more toward its tip; from what it has drawn already, so that no draw of the stream is added.
                    wv = TW.get('waver')
                    if wv:
                        tk = j0 * 7.3 + Lt * 11.1
                        tp = [p_ + (ts * nz(tk, t * wv['waves'] / tr, 0.2) + Vector((0, nz(0.4, tk, t * wv['waves'] / tr), 0))) * (wv['ofLength'] * Lt * t / tr) for t, p_ in enumerate(tp)]
                    trd = [max(TW['leastRadiusM'], r0 * (1 - (1 - TW['tipOfBase']) * t / tr)) for t in range(tr + 1)]
                    tube(sh, tp, trd, segs=TW['around'], tile=T['uvTileM'], moss=limb_moss)
                    print('LIMB', json.dumps({'part': part, 'fork': True, 'twig': True, 'pts': [[round(v, 4) for v in p] for p in tp], 'rad': [round(r_, 4) for r_ in trd]}))
            # The same note, point 3: moss tresses on the limbs, as the crossing's picture hangs them. The limb's own line had them already; here they hang
            # from its branches too, by a stream of their own (no draw of another stream moves), each a card as under the limb, and under the same rule:
            # none where it would hang from nothing that a judged frame sees.
            FT = LS.get('forkTresses')
            def fork_tresses(line, radii_, tag):
                r = rng_for(f'{part}:fork tresses:{li}:{tag}'); mm = len(line) - 1
                for _ in range(r.randint(*FT['clumps'])):
                    j = min(mm, max(1, int(round(r.uniform(*FT['atOfLength']) * mm)))); base = line[j]
                    for ti in range(r.randint(*FT['tresses'])):
                        card = mcards[r.randrange(len(mcards))]; u0, v0, u1, v1 = card['uv']
                        Hc = r.uniform(*FT['lengthM']); Wc = Hc * card['px'][0] / card['px'][1] * r.uniform(*M['tressWide'])
                        if r.random() < 0.5: u0, u1 = u1, u0
                        ya = r.uniform(0, math.pi); side = Vector((math.cos(ya), 0, math.sin(ya))); across = Vector((-side.z, 0, side.x)); kk = r.random() * 99
                        o = base + Vector((r.uniform(-0.5, 0.5) * radii_[j], 0, r.uniform(-0.5, 0.5) * radii_[j]))  # its top inside the branch
                        if M.get('whereALimbIsSeen') and hangs_from_nothing(o, o + Vector((0, -Hc, 0))): MOSS['left'] += 1; MOSS['leftBy'][part] = MOSS['leftBy'].get(part, 0) + 1; continue
                        MOSS['laid'] += 1; MOSS['laidBy'][part] = MOSS['laidBy'].get(part, 0) + 1; tip = M.get('tressTip01', 1.0)
                        Pm, UVm, Cm = [], [], []
                        for st in range(M['tressRows'] + 1):
                            g = st / M['tressRows']; cen = o + Vector((0, -Hc * g, 0)) + across * (M['tressBowM'] * g * nz(kk, g * 2, 0)) + side * (M['tressBowM'] * g * nz(0, g * 2, kk))
                            half = Wc / 2 * (1 - (1 - tip) * g ** 1.5)
                            Pm.append([tuple(cen - side * half), tuple(cen + side * half)]); UVm.append([(u0, v1 + (v0 - v1) * g), (u1, v1 + (v0 - v1) * g)]); Cm.append([(1, 0, 0), (1, 0, 0)])
                        msh.grid(Pm, UVm, Cm, tuple(o + across))
            crooks = [(lr.uniform(*LS['crookAtOfLength']), math.tan(math.radians(lr.uniform(*LS['crookDeg']) * lr.choice((-1, 1)))), math.tan(math.radians(lr.uniform(*LS['crookUpDeg'])))) for _ in range(lr.randint(*LS['crooks']))]
            forks = sorted(lr.uniform(*LS['forkAtOfLength']) for _ in range(lr.randint(*LS['forks']))); fork_side = [lr.choice((-1, 1)) for _ in forks]
            crooks += [(qf, -sd * math.tan(math.radians(LS['forkTurnsLimbDeg'])), 0.0) for qf, sd in zip(forks, fork_side)]
            for i in range(n + 1):
                q = i / n; aside = Vector((-math.sin(a + bend * q), 0, math.cos(a + bend * q)))
                for at_, s_, u_ in crooks:
                    past = max(0.0, q - at_) * Ln; pts[i] += aside * (s_ * past) + Vector((0, u_ * past, 0))
                if W: pts[i] += (aside * nz(wk, q * W['waves'], 0.3) + Vector((0, W['upOfAside'] * nz(0.7, wk, q * W['waves']), 0))) * (W['ofLength'] * Ln * min(1.0, q / W['fullAtOfLength']))
                knot = min(1.0, sum(math.exp(-((q - at_) / LS['knotOverOfLength']) ** 2) for at_, _, _ in crooks))
                rad[i] *= (1 + LS['collar'] * clamp(1 - q / LS['collarOverOfLength']) ** 2) * (1 + LS['knot'] * knot) * (1 - LS['tipThin'] * q ** 3)
            for qf, sd in zip(forks, fork_side):
                i0 = min(n - 1, max(1, int(round(qf * n)))); along = (pts[i0 + 1] - pts[i0 - 1]).normalized(); flat = Vector((-along.z, 0, along.x)).normalized()
                ang = math.radians(lr.uniform(*LS['forkDeg'])); lift = math.tan(math.radians(lr.uniform(*LS['forkUpDeg'])))
                go = (along * math.cos(ang) + flat * (sd * math.sin(ang)) + Vector((0, lift, 0))).normalized()
                Lf = Ln * (1 - qf) * lr.uniform(*LS['forkLengthOfRest']); m = LS['forkRings']; kf = lr.random() * 53
                fp = [pts[i0] + go * (Lf * j / m) + Vector((0, -LS['forkDroop'] * Lf * (j / m) ** 2, 0)) + Vector((0.08 * nz(kf, j * 0.4, 1), 0.06 * nz(1, kf, j * 0.4), 0.08 * nz(j * 0.4, 2, kf))) * (j / m) for j in range(m + 1)]
                fr = [rad[i0] * LS['forkRadiusOfLimb'] * (1 - (1 - LS['forkTipOfBase']) * (j / m) ** 0.8) for j in range(m + 1)]
                if FC:
                    fs = Vector((-go.z, 0, go.x)); fs = fs.normalized() if fs.length > 1e-6 else flat
                    for at_, s_, u_ in [(lt.uniform(*FC['atOfLength']), math.tan(math.radians(lt.uniform(*FC['deg']) * lt.choice((-1, 1)))), math.tan(math.radians(lt.uniform(*FC['upDeg'])))) for _ in range(lt.randint(*FC['count']))]:
                        for j in range(m + 1):
                            past = max(0.0, j / m - at_) * Lf; fp[j] += fs * (s_ * past) + Vector((0, u_ * past - FC['droop'] * Lf * max(0.0, j / m - at_) ** 2, 0))
                tube(sh, fp, fr, segs=T.get('limbAround', 10), tile=T['uvTileM'], moss=limb_moss, lump=T.get('limbLump', 0.0), rough=LS.get('bark'))
                if TW: twigs(fp, fr, lt.randint(*TW['perFork']))
                if FT and mcards: fork_tresses(fp, fr, round(qf, 4))
                print('LIMB', json.dumps({'part': part, 'fork': True, 'pts': [[round(v, 4) for v in p] for p in fp], 'rad': [round(r_, 4) for r_ in fr]}))  # for a measure by code (look_builder, Dec 4, 2026, 11:40 AM MT): where a limb lies
        # limbLump (a trunk of another unit, the lead's note n2440, point 4): a limb is no true round, it has the knots and flats of the trunk it grows from.
        if LS: print('LIMB', json.dumps({'part': part, 'fork': False, 'pts': [[round(v, 4) for v in p] for p in pts], 'rad': [round(r_, 4) for r_ in rad]}))
        if LS and LS.get('twigs'): twigs(pts, rad, lt.randint(*LS['twigs']['perLimb']))
        tube(sh, pts, rad, segs=T.get('limbAround', 10), tile=T['uvTileM'], moss=(LS or {}).get('moss', 0.35), lump=T.get('limbLump', 0.0), rough=(LS or {}).get('bark')); LIMB_ENDS.append(pts[int(n * rng.uniform(0.35, 0.8))].copy())
        run = rng.uniform(0.5, 1.0)
        while run < Ln:
            q = run / Ln; i = min(n - 1, int(q * n)); base = pts[i].lerp(pts[i + 1], q * n - i)
            hang = (0.35 + 0.65 * math.sin(math.pi * clamp(q))) * rng.uniform(0.6, 1.0)
            for si in range(rng.randint(*M['strands'])):
                if mcards: [rng.random() for _ in range(6)]; continue  # the draws of a strand, so that the limbs and the lianas after it are those of a take without cards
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
            if mcards:
                # Tresses: each a card that wears one tress of the moss sheet, hung by its top from the underside of the limb, turned its own way, a little out of flat down its length. One face; the look shows a card from both sides.
                r = rng_for(f"{part}:tresses:{li}:{round(run, 4)}")
                for ti in range(r.randint(*M['tresses'])):
                    card = mcards[r.randrange(len(mcards))]; u0, v0, u1, v1 = card['uv']
                    Hc = M['lengthM'][0] + (M['lengthM'][1] - M['lengthM'][0]) * hang * r.random() ** 0.6
                    Wc = Hc * card['px'][0] / card['px'][1] * r.uniform(*M['tressWide'])
                    if r.random() < 0.5: u0, u1 = u1, u0
                    ya = r.uniform(0, math.pi); side = Vector((math.cos(ya), 0, math.sin(ya))); across = Vector((-side.z, 0, side.x)); kk = r.random() * 99
                    o = base + Vector((r.uniform(-0.5, 0.5) * rad[i], 0, r.uniform(-0.5, 0.5) * rad[i]))  # its top inside the limb, so that no tress starts in open air
                    if M.get('whereALimbIsSeen') and hangs_from_nothing(o, o + Vector((0, -Hc, 0))): MOSS['left'] += 1; MOSS['leftBy'][part] = MOSS['leftBy'].get(part, 0) + 1; continue
                    MOSS['laid'] += 1; tip = M.get('tressTip01', 1.0)
                    Pm, UVm, Cm = [], [], []
                    for st in range(M['tressRows'] + 1):
                        g = st / M['tressRows']; cen = o + Vector((0, -Hc * g, 0)) + across * (M['tressBowM'] * g * nz(kk, g * 2, 0)) + side * (M['tressBowM'] * g * nz(0, g * 2, kk))
                        half = Wc / 2 * (1 - (1 - tip) * g ** 1.5)  # a tress narrows to its lower end
                        Pm.append([tuple(cen - side * half), tuple(cen + side * half)]); UVm.append([(u0, v1 + (v0 - v1) * g), (u1, v1 + (v0 - v1) * g)]); Cm.append([(1, 0, 0), (1, 0, 0)])
                    msh.grid(Pm, UVm, Cm, tuple(o + across))
            run += rng.uniform(*M['clumpEveryM'])
    # The look limb, where this trunk stands nearest ahead of the look camera on its side: after the trunk's own limbs, with draws of its own, and no liana hangs from it.
    if LL and s['name'] in LOOK_TRUNKS.values(): look_limb(s, part, sh, msh, mcards, centre, Rt * 0.7)
    # Lianas: one or two wind up the trunk, others hang from the limbs to the water.
    Lz = SH['liana']; vsh = shape(part.rsplit('.', 1)[0] + '.lianas', 'leafy-door-vines')
    # Take 127 (the lead's note n3045): a trunk whose liana keys hold notLaid wears no liana. Every draw of its lianas is made all the same, into a shape that is
    # laid nowhere, so that the knees and the fungi after them are drawn from the same numbers as before.
    if Lz.get('notLaid'): vsh = Shape()
    for vi in range(rng.randint(*Lz['wraps'])):
        a = rng.uniform(0, 2 * math.pi); topy = WATER_Y + rng.uniform(*Lz['topM']); r0 = rng.uniform(*Lz['radiusM']); turns = rng.uniform(*Lz['turns']) * rng.choice((-1, 1)); n = Lz.get('wrapRings', 70); kk = rng.random() * 77
        pts = []
        for i in range(n + 1):
            q = i / n; y = WATER_Y - 0.6 + (topy - WATER_Y + 0.6) * q; th = a + turns * 2 * math.pi * q + 0.25 * nz(kk, q * 7, 0)
            c = centre(y); rr = radius(y, th) + r0 * 0.6
            pts.append(Vector((c.x + rr * math.cos(th), y, c.z + rr * math.sin(th))))
        tube(vsh, pts, [r0 * (1.3 - 0.6 * i / n) * (0.85 + 0.3 * abs(nz(kk, i * 0.3, 2))) for i in range(n + 1)], segs=8, tile=0.5, skin=Lz.get('skin'))
    # Take 128 (the lead's note n3045): a hung liana of this unit's own trunks is one woody stem that thins toward its lower end and wears little moss
    # (the keys hungShape and skin of the liana), where it was one or two thick strands side by side, mossed like a thing that lies face up. No draw is added or left out.
    Hs = Lz.get('hungShape') or {}
    for li, A in enumerate(LIMB_ENDS):
      for hv in range(rng.randint(*Lz['hung'])):
        A = A + Vector((rng.uniform(-0.5, 0.5), 0, rng.uniform(-0.5, 0.5))); ha = rng.uniform(0, 2 * math.pi); hd = rng.uniform(*Lz['footOutM'])
        h_b = Vector((A.x + hd * math.cos(ha), BED_Y, A.z + hd * math.sin(ha))); h_sag = rng.uniform(0.0, 0.5); h_r = rng.uniform(*Lz['radiusM']) * 0.8; h_n = rng.choice((1, 1, 2)); h_at = (False, False)
        if Lz.get('hungToTrunkM'):
            # A trunk of another unit (the lead's note n2440, point 4): each liana hangs slack in a curve, one strand, from its limb down to the trunk's own skin
            # on the limb's side, its lowest place a part of its length under the straight line. The same draws of the stream as the plumb run to the bed takes.
            lo_, hi_ = Lz['hungToTrunkM']; y_ = WATER_Y + lo_ + (hi_ - lo_) * clamp(hd / max(1e-6, Lz['footOutM'][1])); c_ = centre(y_)
            h_b = point(y_, math.atan2(A.z - c_.z, A.x - c_.x) + (ha - math.pi) * Lz['hungAsideOfTurn']); lo_, hi_ = Lz['hungSlackOfLength']
            h_sag = (h_b - A).length * (lo_ + (hi_ - lo_) * h_sag / 0.5); h_n = 1; h_at = (False, True)
        if Hs: h_n = Hs.get('strands', h_n); h_r *= Hs.get('radiusOf', 1.0)
        # Take 170 (hungShape.twist, wave, bowM; the deputy's note n4263, point 4b): a hung liana stood as one straight strand from its limb to the bed, a pole to the eye.
        # With the keys its strands are twisted round each other, it wanders more, and its middle hangs aside as a slack rope's does, by a draw of its own stream
        # (away from the walker's way where the other side is clear). No draw of the trunk's stream is added or left out.
        h_bow = None
        if Hs.get('bowM'):
            rb = rng_for(f'{part}:hung bow:{li}:{hv}'); ba = rb.uniform(0, 2 * math.pi); h_bow = Vector((math.cos(ba), 0, math.sin(ba))) * rb.uniform(*Hs['bowM']); mid = A.lerp(h_b, 0.5)
            if in_the_way(mid.x + h_bow.x, mid.z + h_bow.z, Hs['bowClearM']) and not in_the_way(mid.x - h_bow.x, mid.z - h_bow.z, Hs['bowClearM']): h_bow = -h_bow
            print('HUNG', json.dumps({'part': part, 'from': [round(v, 2) for v in A], 'to': [round(v, 2) for v in h_b], 'bow': [round(v, 2) for v in h_bow], 'strands': h_n}))
        vine_run(vsh, A, h_b, h_sag, h_r, rng, strands=h_n, n=Hs.get('rings') or Lz.get('hungRings', 48), at_trunk=h_at, skin=Lz.get('skin'), tip=Hs.get('tipOfBase'), twist=Hs.get('twist'), wave=Hs.get('wave'), bow=h_bow,
                 segs=Hs.get('segs', 8), lumps_of=Lz.get('hungRings', 48) if Hs.get('rings') else None)
    del LIMB_ENDS[:]
    # Knees round the foot, out of the walker's way.
    for ki in range(rng.randint(*T['knees'])):
        a = rng.uniform(0, 2 * math.pi); dist = R * rng.uniform(*T['kneeOutOfRadius']); kx, kz = cx + dist * math.cos(a), cz + dist * math.sin(a)
        hgt = rng.uniform(*T['kneeHeightM']); r0 = rng.uniform(*T['kneeRadiusM'])
        if in_the_way(kx, kz): continue
        # A knee: a cone that widens down to the water and on into the bed, with a blunt round head; it leans a little and is never straight.
        la = rng.uniform(0, 2 * math.pi); ln = hgt * rng.uniform(*T['kneeLean']); top = WATER_Y + hgt; low = BED_Y - 0.1; head = T['kneeHeadOfRadius'] * r0
        # Take 111 (trunk.kneesClearOf: by a trunk's name, boxes [x0, x1, z0, z1] of the world): no knee of that trunk stands in such a box (LOOK shows open
        # water between the near left trunk and the deck's end; ours stood there in a row, like posts). Its draws are made all the same, so that every
        # number drawn after it is the one of the takes before. Without the key: as before.
        clear_of = (T.get('kneesClearOf') or {}).get(s['name']) or []; left_out = any(x0 <= kx <= x1 and z0 <= kz <= z1 for x0, x1, z0, z1 in clear_of)
        if clear_of: print('KNEE', s['name'], 'x', round(kx, 2), 'z', round(kz, 2), 'overWaterM', round(hgt, 2), 'left out' if left_out else 'stands')
        if left_out: continue
        ys_ = [low + (top - head - low) * i / 8 for i in range(9)] + [top - head * (1 - math.sin(math.pi / 2 * i / 6)) for i in range(1, 7)]
        def knee_c(y): q = clamp((y - low) / (top - low)); return Vector((kx + math.cos(la) * ln * q * q + 0.03 * nz(kx, y * 3, 0), y, kz + math.sin(la) * ln * q * q + 0.03 * nz(0, y * 3, kz)))
        def knee_r(y):
            body = r0 * (1 + T['kneeFoot'] * clamp((top - head - y) / max(0.05, hgt)) + 0.1 * nz(kx * 3, y * 6, kz * 3))
            return body if y <= top - head else body * math.sqrt(max(0.02, 1 - ((y - (top - head)) / head) ** 2))
        tube(sh, [knee_c(y) for y in ys_], [knee_r(y) for y in ys_], segs=10, tile=0.5)
    # Bracket fungus on the foot, in tiers.
    F = SH['fungus']; fsh = shape(part.rsplit('.', 1)[0] + '.bracket-fungus', 'bracket-fungus')
    # Take 124 (fungus.awayFromTheAreasCameras, by a trunk's name): the shelves of such a trunk grow on the side turned away from the camera of its area's picture
    # (the landing's picture has no shelf on its trunks; ours showed as pale discs stuck on the bark). The draws are the same; a shelf drawn nearer than awayFromDeg
    # round the trunk from the side that faces the camera is turned into the span beyond it, on its own side.
    cams = [Vector(c['p']) for c in (AREA.get('cameras') or [])] if F.get('awayFromTheAreasCameras') else []
    for fi in range(rng.randint(*F['perTrunk'])):
        th = rng.uniform(0, 2 * math.pi); y = WATER_Y + rng.uniform(*F['heightM'])
        if cams:
            to = min(cams, key=lambda c_: math.hypot(c_.x - cx, c_.z - cz)); a0 = math.atan2(to.z - cz, to.x - cx); a_ = (th - a0 + math.pi) % (2 * math.pi) - math.pi; m_ = math.radians(F['awayFromDeg'])
            if abs(a_) < m_: th = a0 + math.copysign(m_ + abs(a_) * (math.pi - m_) / m_, a_)
        for tier in range(rng.randint(1, 3)):
            yy = y + tier * rng.uniform(0.07, 0.14); tt = th + rng.uniform(-0.12, 0.12); base = point(yy, tt); out = Vector((math.cos(tt), 0, math.sin(tt))); tan = Vector((-math.sin(tt), 0, math.cos(tt)))
            wd = rng.uniform(*F['widthM']); dp = wd * rng.uniform(0.45, 0.7); tk = wd * rng.uniform(0.18, 0.3); kk = rng.random() * 50; base = base - out * 0.04
            na, nr = 10, 4
            def at(i, j, top):
                phi = -math.pi / 2 + math.pi * i / na; rho = j / nr; edge = 1 + 0.12 * nz(kk, i * 0.9, 0)
                yv = (tk * 0.35 * (1 - rho) + 0.012 * nz(kk, i, j)) if top else (-tk * (1 - rho) ** 0.7)
                return tuple(base + out * (rho * math.cos(phi) * dp * edge) + tan * (rho * math.sin(phi) * wd / 2 * edge) + Vector((0, yv - 0.02 * rho, 0)))
            for top in (True, False):
                fsh.grid([[at(i, j, top) for j in range(nr + 1)] for i in range(na + 1)], [[(i / na, j / nr) for j in range(nr + 1)] for i in range(na + 1)],
                         [[(0, 0, 0)] * (nr + 1)] * (na + 1), tuple(base + out * (dp * 0.4) + Vector((0, tk * 0.1 if not top else -tk * 0.3, 0))))

def judged_cameras(unit=None, area=None):
    """The cameras of the pictures a unit is judged beside (config/showcase.json, views of the unit; world/layout.json, the camera of the key's picture). Without a unit: this one."""
    out = []
    for view in CFG['views'].values():
        if not isinstance(view, dict) or view.get('unit') != (unit or UNIT) or view.get('beside') not in CFG['keys']: continue
        for c in (area or AREA).get('cameras') or []:
            if c['picture'] != CFG['keys'][view['beside']]['now']: continue
            ahead = (Vector(c['look_at']) - Vector(c['p'])).normalized(); right = ahead.cross(Vector((0, 1, 0))).normalized()
            out.append((Vector(c['p']), ahead, right, right.cross(ahead), math.tan(math.radians(c['vfov_deg']) / 2), c['picture_size'][0] / c['picture_size'][1]))
    return out
def in_frame(cam, p):
    at, ahead, right, up, tv, aspect = cam; v = Vector(p) - at; depth = v.dot(ahead)
    return depth > 0.1 and abs(v.dot(right)) <= depth * tv * aspect and abs(v.dot(up)) <= depth * tv
def hangs_from_nothing(top, low):
    """A tress that shows in a judged frame while the point of the limb it hangs from lies outside that frame: there it would hang from nothing that is seen."""
    return any(not in_frame(cam, top) and any(in_frame(cam, top.lerp(low, t)) for t in (0.25, 0.5, 0.75, 1.0)) for cam in JUDGED)
JUDGED = judged_cameras(); MOSS = {'laid': 0, 'left': 0, 'leftBy': {}, 'laidBy': {}}
# Take 118: the trunks of another unit named in `moss.whereALimbIsSeenInUnits` are judged by that unit's own pictures too (its cameras are added while its trunks are made).
JUDGED_OF_OTHER_UNITS = {}

# The look limbs (the lead's note n2340, Dec 4, 2026, 3:55 AM MT, point 4: thin limbs with moss at the top edge of the look picture's frame).
# Read from `units.<unit>.build.lookLimbs` of the config; where the key is not there, nothing of this is built.
LL = ((CFG['units'][UNIT].get('build') or {}).get('lookLimbs')) if isinstance(CFG['units'].get(UNIT), dict) else None
def look_camera():
    """The layout's camera of the view the key names, as judged_cameras gives one."""
    view = CFG['views'][LL['view']]
    for a in LAY['areas']:
        if a.get('unit') != view['unit']: continue
        for c in a.get('cameras') or []:
            if c['picture'] != CFG['keys'][view['beside']]['now']: continue
            ahead = (Vector(c['look_at']) - Vector(c['p'])).normalized(); right = ahead.cross(Vector((0, 1, 0))).normalized()
            return (Vector(c['p']), ahead, right, right.cross(ahead), math.tan(math.radians(c['vfov_deg']) / 2), c['picture_size'][0] / c['picture_size'][1])
    raise SystemExit(f"the view {LL['view']} has no camera in the layout")
LOOK = look_camera() if LL else None
def look_from(s):
    """How far ahead of the look camera a solid's middle stands, and how far to its right."""
    v = Vector(s['centre']) - LOOK[0]; return v.dot(LOOK[1]), v.dot(LOOK[2])
def look_point(across, down, depth):
    """The point the look camera sees at a place of its frame (each from 0 to 1), that far ahead."""
    at, ahead, right, up, tv, aspect = LOOK
    return at + (ahead + right * ((across - 0.5) * 2 * tv * aspect) + up * ((0.5 - down) * 2 * tv)) * depth
def look_seen(p):
    """Where the look camera sees a point: across and down its frame, each from 0 to 1 inside it."""
    at, ahead, right, up, tv, aspect = LOOK; v = Vector(p) - at; depth = v.dot(ahead)
    return 0.5 + v.dot(right) / (depth * tv * aspect) / 2, 0.5 - v.dot(up) / (depth * tv) / 2
def look_trunks():
    """The trunk of this unit that stands nearest ahead of the look camera on each side of its line: its name by the side (-1 left, 1 right)."""
    out = {}
    for side in (-1, 1):
        there = [s for s in AREA['solids'] if s['kind'] == 'tree' and look_from(s)[0] > 0 and look_from(s)[1] * side > 0]
        if there: out[side] = min(there, key=lambda s: look_from(s)[0])['name']
    return out
LOOK_TRUNKS = look_trunks() if LL else {}
def look_limb(s, part, sh, msh, mcards, root_at, bark_out):
    """One thin bare limb from a trunk beside the look camera's line to a place just under the top edge of its frame, and moss hung from the length of it that the camera sees.
    root_at(y): the trunk's middle at a height; bark_out: how far from it the limb leaves the trunk. Its own draws: nothing else of the trunk changes."""
    side = [k for k, v in LOOK_TRUNKS.items() if v == s['name']][0]; r = rng_for(f'{part}:look limb'); M = SH['moss']
    across = LL['ends01'][0 if side < 0 else 1]; cx, _, cz = s['centre']
    # The end: on the camera's line through that place of the frame, where it stands lengthM from the trunk's bark.
    depth = look_from(s)[0]; E = look_point(across, LL['endDown01'], depth)
    while math.hypot(E.x - cx, E.z - cz) < bark_out + LL['lengthM']:
        depth += 0.02; E = look_point(across, LL['endDown01'], depth)
        if depth > look_from(s)[0] + 4 * LL['lengthM']: raise SystemExit(f'the look limb of {part} finds no end')
    y0 = E.y + LL['rootOverEndM']; c0 = root_at(y0); out = Vector((E.x - c0.x, 0, E.z - c0.z)).normalized(); A = c0 + out * bark_out; A.y = y0
    n = 22; kk = r.random() * 99; pts, rad = [], []
    for i in range(n + 1):
        q = i / n; p = A.lerp(E, q); p.y += LL['bowM'] * math.sin(math.pi * q)
        p += Vector((-out.z, 0, out.x)) * (LL['wanderM'] * math.sin(math.pi * q) * nz(kk, q * 3, 0)) + Vector((0, LL['wanderM'] * 0.5 * math.sin(math.pi * q) * nz(0, q * 4, kk), 0))
        pts.append(p); rad.append(LL['radiusM'][0] + (LL['radiusM'][1] - LL['radiusM'][0]) * q ** 0.7)
    tube(sh, pts, rad, segs=8, tile=SH['trunk']['uvTileM'], moss=0.35)
    L = sum((pts[i + 1] - pts[i]).length for i in range(n)); seen = [in_frame(LOOK, p) for p in pts]; laid = 0; lowest = None
    run = L * LL['mossFromOfLength']
    while mcards and run < L:
        q = run / L; i = min(n - 1, int(q * n)); base = pts[i].lerp(pts[i + 1], q * n - i); run += r.uniform(*LL['clumpEveryM'])
        if not in_frame(LOOK, base) or in_the_way(base.x, base.z): continue  # moss only where the camera sees the limb it hangs from, and none over the walker's way
        for ti in range(r.randint(*LL['tresses'])):
            card = mcards[r.randrange(len(mcards))]; u0, v0, u1, v1 = card['uv']
            Hc = min(r.uniform(*LL['mossLengthM']), base.y - (WATER_Y + LL['endAboveWaterM']))
            Wc = Hc * card['px'][0] / card['px'][1] * r.uniform(*M['tressWide'])
            if r.random() < 0.5: u0, u1 = u1, u0
            ya = r.uniform(0, math.pi); sd = Vector((math.cos(ya), 0, math.sin(ya))); ac = Vector((-sd.z, 0, sd.x)); k2 = r.random() * 99
            o = base + Vector((r.uniform(-0.5, 0.5) * rad[i], 0, r.uniform(-0.5, 0.5) * rad[i]))
            if Hc < LL['mossLengthM'][0] / 2 or hangs_from_nothing(o, o + Vector((0, -Hc, 0))): continue
            tip = M.get('tressTip01', 1.0); Pm, UVm, Cm = [], [], []
            for st in range(M['tressRows'] + 1):
                g = st / M['tressRows']; cen = o + Vector((0, -Hc * g, 0)) + ac * (M['tressBowM'] * g * nz(k2, g * 2, 0)) + sd * (M['tressBowM'] * g * nz(0, g * 2, k2))
                half = Wc / 2 * (1 - (1 - tip) * g ** 1.5)
                Pm.append([tuple(cen - sd * half), tuple(cen + sd * half)]); UVm.append([(u0, v1 + (v0 - v1) * g), (u1, v1 + (v0 - v1) * g)]); Cm.append([(1, 0, 0), (1, 0, 0)])
            msh.grid(Pm, UVm, Cm, tuple(o + ac)); laid += 1; lowest = o.y - Hc if lowest is None else min(lowest, o.y - Hc)
    print('LOOK LIMB', json.dumps({'part': part, 'trunk': s['name'], 'side': side, 'from': [round(v, 3) for v in pts[0]], 'to': [round(v, 3) for v in pts[-1]], 'lengthM': round(L, 3),
                                   'endSeenAt': [round(v, 4) for v in look_seen(pts[-1])], 'pointsSeenOf': [sum(seen), len(seen)], 'tresses': laid,
                                   'lowestTressOverWaterM': None if lowest is None else round(lowest - WATER_Y, 3)}))
    if laid == 0 and mcards: raise SystemExit(f'the look limb of {part} carries no moss: the camera sees none of it')
LIMB_ENDS = []
DOOR = AREA['doors'][0]['p'] if AREA.get('doors') else None
def in_the_way(x, z, clear=1.3):
    """Whether a place lies on a deck or near a point of the walker's path, in any area of world/layout.json."""
    for a in LAY['areas']:
        for pt in a.get('path') or []:
            if math.hypot(x - pt['p'][0], z - pt['p'][2]) < clear: return True
        for s_ in a['solids']:
            if s_['kind'] != 'platform': continue
            c, ax, az = frame_of(s_); d = Vector((x, 0, z)) - Vector((c.x, 0, c.z))
            if abs(d.dot(ax)) < s_['size'][0] / 2 + 0.45 and abs(d.dot(az)) < s_['size'][2] / 2 + 0.45: return True
    return False

def vine_run(vsh, A, B, sag, r0, rng, strands=2, n=48, broken_end=0.0, at_trunk=(False, False), skin=None, tip=None, twist=None, wave=None, bow=None, segs=8, lumps_of=None):
    """A vine from A to B, sagging; two strands wind round each other. skin: the masks of a hanging stem (take 128); tip: its girth at B as a part of its girth at A.
    Take 170 (the deputy's note n4263, point 4b): twist: the strands stand evenly round the middle line and turn turnsPerM times a metre, outOfGirth of a strand's girth out of it;
    wave: how far the line wanders (m, metres) and how often (perM); bow: how far its middle hangs aside of the straight line, a slack rope's belly. Without them: as before.
    Take 171 (the first pair of take 170 at `alligator.test`: the rope bends in straight runs with corners between them, 48 rings on 6 to 9 m): segs: corners round a strand;
    lumps_of: the count of rings the girth's lumps were laid by, so that more rings (n) make the line rounder and leave the lumps as long as they were."""
    kk = rng.random() * 77; d = (B - A); ln = d.length; d = d.normalized()
    e1 = d.cross(Vector((0, 1, 0))); e1 = e1.normalized() if e1.length > 1e-3 else Vector((1, 0, 0)); e2 = d.cross(e1)
    wob = (wave['m'] if wave else SH['liana']['waveM']) * min(1.0, ln / 4); every = wave['perM'] if wave else 0.8
    for sidx in range(strands):
        pts = []
        for i in range(n + 1):
            q = i / n; p = A.lerp(B, q); p.y -= sag * 4 * q * (1 - q); ends = math.sin(math.pi * q) if not broken_end else math.sin(math.pi * q / 2)
            p += (e1 * nz(kk, q * ln * every, 0) + e2 * nz(0, q * ln * every, kk)) * (wob * ends)
            if bow is not None: p += bow * (4 * q * (1 - q))
            if strands > 1 and twist: tw = 2 * math.pi * (sidx / strands + q * ln * twist['turnsPerM']); p += (e1 * math.cos(tw) + e2 * math.sin(tw)) * (r0 * twist['outOfGirth'])
            elif strands > 1: tw = sidx * math.pi + q * ln * 2.4; p += (e1 * math.cos(tw) + e2 * math.sin(tw)) * (r0 * 1.05)
            pts.append(p)
        # Moss gathers on a vine where it meets its trunk.
        Cu = SH['curtain']; near = [min((q_ * ln) if at_trunk[0] else 1e9, ((1 - q_) * ln) if at_trunk[1] else 1e9) for q_ in (i / n for i in range(n + 1))]
        girths = [r0 * (0.8 + 0.4 * abs(nz(kk, i * 0.3 * ((lumps_of / n) if lumps_of else 1.0), sidx))) for i in range(n + 1)]
        if tip is not None: girths = [g_ * (1 - (1 - tip) * i / n) for i, g_ in enumerate(girths)]
        tube(vsh, pts, girths, segs=segs, tile=0.5, broken_end=broken_end, moss=[Cu['mossAtTrunk'] * clamp(1 - d_ / Cu['mossAtTrunkM']) for d_ in near], skin=skin)

def sweep_line(s, side, trees):
    """The middle line of one heavy liana that sweeps from a trunk beside the walk up across the walker's way to the far top corner of the curtain
    (LOOK: two of them cross the top of the view, and a thick cut stub hangs from each). From a stream of its own."""
    Sw = SH['curtain']['sweep']; c, ax, az = frame_of(s); w, h, _ = s['size']; rs = rng_for(f"{s['name']}:sweep:{side}")
    t = min(trees, key=lambda t: (Vector(t['centre']) - c).length + (0 if (t['centre'][0] - c.x) * side > 0 else 1e6)); tc = Vector((t['centre'][0], 0, t['centre'][2]))
    inward = (Vector((c.x, 0, c.z)) - tc).normalized(); off = az * (side * Sw['apartM'])
    def at(x, over, k=1.0): p = c + ax * x + off * k; p.y = DECK_Y + over; return p
    P0 = tc + inward * (t['size'][0] * Sw['intoTrunk']); P0.y = WATER_Y + rs.uniform(*Sw['onTrunkM'])
    ctrl = [P0, at(side * rs.uniform(*Sw['lowXM']), rs.uniform(*Sw['lowOverDeckM'])), at(side * (Sw['hangBySideM'][0 if side < 0 else 1][0] if Sw.get('hangBySideM') else Sw['hangXM']), Sw['hangBySideM'][0 if side < 0 else 1][1] if Sw.get('hangBySideM') else Sw['hangOverDeckM']),
            at(-side * rs.uniform(*Sw['overWayXM']), rs.uniform(*Sw['overWayM'])), at(-side * w / 2, c.y + h / 2 - DECK_Y, 0.3)]
    print('SWEEP', json.dumps({'side': side, 'through': [[round(v, 3) for v in p] for p in ctrl]}))
    ext = [ctrl[0]] + ctrl + [ctrl[-1]]; line = []
    for k in range(1, len(ext) - 2):
        p0, p1, p2, p3 = ext[k - 1], ext[k], ext[k + 1], ext[k + 2]; steps = max(Sw['steps'], int((p2 - p1).length / Sw['stepM']))
        for j in range(steps + (1 if k == len(ext) - 3 else 0)):
            u = j / steps
            line.append(0.5 * ((2 * p1) + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u ** 3))
    if Sw.get('even'):
        # LOOK's lianas run in long curves: the line is laid at even steps and eased (each point toward the middle of its neighbours, the two ends held), then it wanders a little, so that no length of it is straight and none turns at a point.
        Ev = Sw['even']; runs = [0.0]
        for i in range(1, len(line)): runs.append(runs[-1] + (line[i] - line[i - 1]).length)
        m = max(8, int(runs[-1] / Ev['stepM'])); even = []; k = 0
        for j in range(m + 1):
            d = runs[-1] * j / m
            while k < len(line) - 2 and runs[k + 1] < d: k += 1
            even.append(line[k].lerp(line[k + 1], clamp((d - runs[k]) / max(1e-9, runs[k + 1] - runs[k]))))
        for _ in range(Ev['passes']): even = [even[0]] + [even[i] * 0.5 + (even[i - 1] + even[i + 1]) * 0.25 for i in range(1, m)] + [even[m]]
        kk = rs.random() * 60; line = []
        for j, p_ in enumerate(even):
            d = runs[-1] * j / m; ease = clamp(d / Ev['wanderEaseM']) * clamp((runs[-1] - d) / Ev['wanderEaseM'])
            line.append(p_ + Vector((nz(kk, d / Ev['wanderEveryM'], 0), nz(0, d / Ev['wanderEveryM'], kk), nz(kk, 7, d / Ev['wanderEveryM']))) * (Ev['wanderM'] * ease))
    return {'tree': t, 'line': line, 'r': rs.uniform(*Sw['strandRadiusM']) * (Sw['radiusBySide'][0 if side < 0 else 1] if Sw.get('radiusBySide') else 1.0), 'turnsPerM': rs.uniform(*Sw['turnsPerM']), 'k': rs.random() * 50}

def winds(sw, side, hold, s):
    """A heavy liana's middle line, wound (the lead's note n2150, point 2(b): LOOK's lianas wind in bends round the stub and on round the trunk;
    the sixth run's ran straight as poles). Three things, by the keys of `sweep.winds`: from the water it climbs round its trunk, skin to skin
    with the bark as the trunk is built, and leaves it where the line left it; between the trunk and the curtain's top it runs in bends; and it
    lays one loop round the stub it holds. `hold`: the stub's place, its line there and its girth, or None. The stub's own place is not moved."""
    Sw = SH['curtain']['sweep']; Wd = Sw['winds']; line = sw['line']; t = sw['tree']; girth = sw['r'] * (1 + Sw['windOfRadius']); rs = rng_for(f"{s['name']}:winds:{side}")
    up = Vector((0, 1, 0)); tc = Vector((t['centre'][0], 0, t['centre'][2])); part = f"{UNIT}.{slug(t['name'])}"
    # The trunk as built: its widest reach from its middle, by height and by the way round.
    NA, DH = 72, 0.1; reach = {}
    for shp in PARTS.get(part, {}).values():
        for v in shp.v:
            d = math.hypot(v[0] - tc.x, v[2] - tc.z)
            if d > t['size'][0] * Wd['trunkWithinOfWidth']: continue
            key = (int(math.floor(v[1] / DH)), int(math.floor((math.atan2(v[2] - tc.z, v[0] - tc.x) % (2 * math.pi)) / (2 * math.pi) * NA)) % NA)
            if d > reach.get(key, 0.0): reach[key] = d
    def bark(h, a):
        kh = int(math.floor(h / DH)); ka = int(math.floor((a % (2 * math.pi)) / (2 * math.pi) * NA))
        found = [reach[(kh + i, (ka + j) % NA)] for i in (-1, 0, 1) for j in (-2, -1, 0, 1, 2) if (kh + i, (ka + j) % NA) in reach]
        return max(found) if found else t['size'][0] / 2
    def flat(p): return math.hypot(p.x - tc.x, p.z - tc.z)
    def ang(p): return math.atan2(p.z - tc.z, p.x - tc.x)
    # Take 170 (winds.held; the deputy's note n4263, point 4b): `bark` is the widest reach of the trunk over a patch of it, so round a trunk with ribs and hollows
    # the liana ran from rib to rib and stood off the hollows between them, a loop of wire off the trunk to the eye (MEASURED by this take's line WINDS, insideTheWidestReachM:
    # round the near trunk right of the break the line held to the skin runs 0.03 to 0.83 m inside the line the widest reach gave; round the trunk at the boardwalk's left, 0.01 to 0.64 m).
    # With the key the trunk's skin is met by a ray toward its middle at each step's own height and way round, never further out than `bark` says, and the line
    # is eased by the key's own count of passes: it lies on the skin it winds round. Where it leaves the trunk, and every draw, stay. Without the key: as before.
    Hd = Wd.get('held'); skin_at = bark
    if Hd:
        from mathutils.bvhtree import BVHTree
        V_, F_ = [], []
        for shp in PARTS.get(part, {}).values():
            base = len(V_); V_ += [Vector(v) for v in shp.v]; F_ += [[base + i for i in f] for f in shp.f]
        skin_tree = BVHTree.FromPolygons(V_, F_); far_ = t['size'][0] * Wd['trunkWithinOfWidth']
        def skin_at(h, a):
            dirn = Vector((math.cos(a), 0, math.sin(a))); hit = skin_tree.ray_cast(Vector((tc.x, h, tc.z)) + dirn * far_, -dirn, far_)
            return min(bark(h, a), far_ - hit[3]) if hit[0] is not None else bark(h, a)
    # 1. Round the trunk: the line is taken up where it first stands clear of the bark, and before that it climbs round the trunk.
    out_at = next((i for i, p_ in enumerate(line) if flat(p_) > bark(p_.y, ang(p_)) + girth + Wd['clearM']), None)
    if out_at is not None and out_at < len(line) - 6:
        X = line[out_at]; aX = ang(X); dX = flat(X); phi = Vector((-math.sin(aX), 0, math.cos(aX))); sg = 1.0 if (line[out_at + 4] - X).dot(phi) >= 0 else -1.0
        turns = rs.uniform(*Wd['trunkTurns']); rise = rs.uniform(*Wd['trunkRiseM']); m = max(24, int(2 * math.pi * turns * dX / Wd['stepM'])); rho = []
        for j in range(m + 1):
            q = j / m; a = aX - sg * 2 * math.pi * turns * (1 - q); h = max(WATER_Y + Wd['overWaterM'], X.y - rise * turns * (1 - q)); rho.append((a, h, skin_at(h, a) + girth * Wd['onBarkOfGirth']))
        for _ in range(Hd['even'] if Hd else Wd['trunkEven']): rho = [rho[0]] + [(rho[j][0], rho[j][1], rho[j][2] * 0.5 + (rho[j - 1][2] + rho[j + 1][2]) * 0.25) for j in range(1, m)] + [rho[m]]
        helix = []
        for j, (a, h, d) in enumerate(rho):
            q = j / m; w = clamp((q - (1 - Wd['blend'])) / Wd['blend']); w = w * w * (3 - 2 * w); g = clamp(q / Wd['blend']); d = (d * (1 - w) + dX * w) - Wd['trunkSinkM'] * (1 - g * g * (3 - 2 * g))
            helix.append(Vector((tc.x + math.cos(a) * d, h, tc.z + math.sin(a) * d)))
        line = helix + line[out_at + 1:]; j0 = len(helix) - 1; lo, hi = max(1, j0 - Wd['joinPoints']), min(len(line) - 2, j0 + Wd['joinPoints'])
        for _ in range(Wd['joinPasses']):  # where it leaves the bark it turns in a curve, not at a point
            line = line[:lo] + [line[i] * 0.5 + (line[i - 1] + line[i + 1]) * 0.25 for i in range(lo, hi + 1)] + line[hi + 1:]
        first_free = j0
        print('WINDS', json.dumps({'side': side, 'trunk': t['name'], 'turns': round(turns, 2), 'riseM': round(rise, 2), 'leavesAtM': round(X.y - WATER_Y, 2), 'fromM': round(helix[0].y - WATER_Y, 2), 'atRadiusM': [round(min(r_[2] for r_ in rho), 3), round(max(r_[2] for r_ in rho), 3)], 'insideTheWidestReachM': [round(min(bark(r_[1], r_[0]) + girth * Wd['onBarkOfGirth'] - r_[2] for r_ in rho), 3), round(max(bark(r_[1], r_[0]) + girth * Wd['onBarkOfGirth'] - r_[2] for r_ in rho), 3)]}))
    else: first_free = 0
    runs = [0.0]
    for i in range(1, len(line)): runs.append(runs[-1] + (line[i] - line[i - 1]).length)
    held = min(range(len(line)), key=lambda i: (line[i] - hold['at']).length) if hold else None
    # 2. Bends between the trunk and the curtain's top: none where it lies on the bark, none at the stub's place, none at its far end.
    kk = rs.random() * 70
    for i in range(first_free, len(line)):
        ease = clamp((runs[i] - runs[first_free]) / Wd['bendEaseM']) * clamp((runs[-1] - runs[i]) / Wd['bendEaseM']) * (clamp(abs(runs[i] - runs[held]) / Wd['bendEaseM']) if held is not None else 1.0)
        d = runs[i] / Wd['bendEveryM']; line[i] = line[i] + Vector((nz(kk, d, 0), nz(0, d, kk) * Wd['bendUpShare'], nz(kk, 5, d))) * (Wd['bendM'] * ease)
    # 3. One loop round the stub it holds.
    if hold:
        i0 = max(first_free + 1, next(i for i in range(len(line)) if runs[i] >= runs[held] - Wd['stubReachM'])); i1 = min(len(line) - 2, next((i for i in range(len(line)) if runs[i] >= runs[held] + Wd['stubReachM']), len(line) - 2))
        O = hold['at']; ax_ = hold['along'].normalized(); e1 = ax_.cross(Vector((0, 0, 1))); e1 = e1.normalized() if e1.length > 1e-3 else Vector((1, 0, 0)); e2 = ax_.cross(e1)
        def polar(P): d = P - O; h = d.dot(ax_); rv = d - ax_ * h; return h, math.atan2(rv.dot(e2), rv.dot(e1)), rv.length
        hE, aE, dE = polar(line[i0]); hX, aX, dX = polar(line[i1]); da = (aX - aE + math.pi) % (2 * math.pi) - math.pi; total = da + (1.0 if da >= 0 else -1.0) * 2 * math.pi * Wd['stubTurns']
        rad = hold['r'] * (1 + Wd['stubLumpShare']) + girth * Wd['onBarkOfGirth']; m = max(12, int(abs(total) * rad / Wd['stepM'])); loop = []
        for j in range(m + 1):
            q = j / m; w = clamp(min(q, 1 - q) / Wd['blend']); w = w * w * (3 - 2 * w); d = rad * w + (dE + (dX - dE) * q) * (1 - w); a = aE + total * q; h = hE + (hX - hE) * q - Wd['stubUpM'] * w  # the loop lies up the stem from where it is held, clear of the cut end
            loop.append(O + ax_ * h + (e1 * math.cos(a) + e2 * math.sin(a)) * d)
        line = line[:i0] + loop + line[i1 + 1:]
        for at_ in (i0, i0 + len(loop) - 1):  # it comes into its loop and leaves it in a curve
            lo, hi = max(1, at_ - Wd['loopJoinPoints']), min(len(line) - 2, at_ + Wd['loopJoinPoints'])
            for _ in range(Wd['loopJoinPasses']): line = line[:lo] + [line[i] * 0.5 + (line[i - 1] + line[i + 1]) * 0.25 for i in range(lo, hi + 1)] + line[hi + 1:]
        print('LOOP', json.dumps({'side': side, 'roundM': round(rad, 3), 'turns': round(total / (2 * math.pi), 2), 'alongM': [round(hE, 3), round(hX, 3)]}))
    sw['line'] = line

def sweep(vsh, sw):
    """One heavy liana as strands wound round each other along its middle line; moss on its upper side, wet along it."""
    Sw = SH['curtain']['sweep']; line = sw['line']; n = len(line); run = 0.0
    tang = [(line[min(i + 1, n - 1)] - line[max(i - 1, 0)]).normalized() for i in range(n)]
    e1 = tang[0].cross(Vector((0, 1, 0))); e1 = e1.normalized() if e1.length > 1e-3 else Vector((1, 0, 0)); strands = [[] for _ in range(Sw['strands'])]; radii = []
    for i in range(n):
        if i: run += (line[i] - line[i - 1]).length
        e1 = (e1 - tang[i] * e1.dot(tang[i])).normalized(); e2 = tang[i].cross(e1)
        rr = sw['r'] * (1 + Sw['swell'] * nz(sw['k'], run * 1.3, 0)); radii.append(rr)
        for j in range(Sw['strands']):
            tw = 2 * math.pi * (j / Sw['strands'] + run * sw['turnsPerM'])
            strands[j].append(line[i] + (e1 * math.cos(tw) + e2 * math.sin(tw)) * (rr * Sw['windOfRadius']))
    for pts in strands: tube(vsh, pts, radii, segs=Sw['segs'], tile=0.5, lump=Sw['lump'], skin=Sw['skin'])

def curtain(s, part, rng, trees):
    """The vine curtain across the boardwalk, in two pieces of one part: whole, and cut with what fell. The mechanism says which stands."""
    Cu = SH['curtain']; c, ax, az = frame_of(s); w, h, _ = s['size']; top = c.y + h / 2; bottom = c.y - h / 2
    left = c - ax * (w / 2); right = c + ax * (w / 2); left.y = right.y = top
    def trunk_at(side):
        t = min(trees, key=lambda t: (Vector(t['centre']) - c).length + (0 if (t['centre'][0] - c.x) * side > 0 else 1e6))
        y = WATER_Y + rng.uniform(*Cu['carrierOnTrunkM']); return Vector((t['centre'][0], y, t['centre'][2]))
    sweeps = {side: sweep_line(s, side, trees) for side in (-1, 1)} if Cu.get('sweep') else {}
    # The stems of the curtain, made once: a few thick ones beside the walker's way, more of middle girth, many thin ones with leaves.
    # Each hangs from the carrier, wanders, turns at its knots and ends at its own height; none is like its neighbour.
    stems = []
    # Where the two stubs hang, across the curtain: each one's foot beside the way (LOOK: beside a stub hangs its liana and nothing else).
    stub_bands = []; stub_clear = []  # and round each, the stretch across in which every other stem is parted high, over the view, as those over the way are
    for cls in Cu['classes']:
        if cls.get('fromTopThroughSweep') and cls.get('wayXBySideM') and cls.get('leanBySide'):
            for k_, side in enumerate((-1, 1)):
                near, far = min(cls['wayXBySideM'][k_]), max(cls['wayXBySideM'][k_]); stub_bands.append((min(side * near, side * far), max(side * near, side * far)))
                near, far = near - Cu['stubClearM'], far + Cu['stubClearM'] + cls['leanBySide'][k_] * Cu['stubShowsM']; stub_clear.append((min(side * near, side * far), max(side * near, side * far)))
    print('STUB BANDS', [[round(v, 2) for v in b_] for b_ in stub_bands], 'of a curtain', round(w, 2), 'm wide')
    for cls in Cu['classes']:
        for i in range(cls['count']):
            key = f"{s['name']}:stem:{cls['name']}:{i}"; r = rng_for(key)
            u = (i + r.uniform(0.1, 0.9)) / cls['count']; x = (u - 0.5) * w
            if cls.get('apartM'):
                # Parted (the lead's note n2150, point 2(d)): no stem of this class hangs side by side with a stem as thick as it or thicker; its place across is drawn again until it stands apart.
                for _ in range(cls['apartTries']):
                    if all(abs(x - st_['x']) >= cls['apartM'] for st_ in stems if st_['r'] >= cls['apartFromRadiusM']) and not any(lo - cls['apartM'] < x < hi + cls['apartM'] for lo, hi in stub_bands): break
                    x = (r.uniform(0.0, 1.0) - 0.5) * w
            if cls.get('besideWay'): side = -1 if i % 2 == 0 else 1; x = side * r.uniform(*((cls['wayXBySideM'][0 if side < 0 else 1] if cls.get('wayXBySideM') else cls.get('wayXM')) or (Cu['wayHalfM'] + 0.08, w / 2)))
            rr = r.uniform(*cls['radiusM']) * (cls['girthBySide'][0 if x < 0 else 1] if cls.get('girthBySide') else 1.0); zz = r.uniform(-1, 1) * s['size'][2] / 2
            A = c + ax * (x + (math.copysign(r.uniform(*Cu['slantM']), x) if cls.get('besideWay') else 0.0)) + az * zz; A.y = top - 0.12 * 4 * clamp(u) * (1 - clamp(u))
            end_y = bottom + r.uniform(*cls['overDeckM']); B = c + ax * (x + r.uniform(-1, 1) * cls.get('leanM', 0.08)) + az * (zz + r.uniform(-0.08, 0.08)); B.y = end_y
            bend = None
            if cls.get('hangsFromSweep') and sweeps:
                # It hangs from the heavy liana that sweeps across on its side, where that passes over its place.
                sw = sweeps[1 if x > 0 else -1]; H = min(sw['line'], key=lambda p_: abs((p_ - c).dot(ax) - x) + (0 if p_.y < DECK_Y + Cu['sweep']['overWayM'][0] else 1e6))
                A = H - Vector((0, sw['r'] * Cu['sweep']['hangsUnder'], 0)); B = c + ax * ((A - c).dot(ax) - math.copysign((cls['leanBySide'][0 if x < 0 else 1] if cls.get('leanBySide') else Cu['sweep']['stubLean']) * (A.y - end_y), x)) + az * (A - c).dot(az); B.y = end_y
                # Its lower end leans to the side the walker comes from, so that he sees the pale face of the cut (LOOK).
                came = Vector(AREA['path'][0]['p']) - c
                if cls.get('behindSweep'):
                    # LOOK: the liana winds past each log in front of it. The log stands behind its liana, on the side away from where the walker comes from, skin to skin.
                    A = A - (az if az.dot(came) > 0 else -az) * (rr + sw['r'] * (1 + Cu['sweep']['windOfRadius'])); B = c + ax * (B - c).dot(ax) + az * (A - c).dot(az); B.y = end_y
                B += (az if az.dot(came) > 0 else -az) * (cls.get('towardWalker', 0.0) * (A.y - end_y))
                if cls.get('fromTopThroughSweep'):
                    # LOOK: the stub is the lower end of a thick stem that comes down from over the top of the view, and the liana winds past it. From the curtain's top it comes down
                    # in the curtain's own plane, leaning as its stub leans, to the place where its liana passes; there it turns toward the walker.
                    bend = A.copy(); A = bend + ax * math.copysign((cls['leanBySide'][0 if x < 0 else 1] if cls.get('leanBySide') else Cu['sweep']['stubLean']) * (top - bend.y), x); A.y = top
            way = [A, B]
            if bend is not None:
                # Under the stroke of the blade it hangs plumb again: its lean is the stub's, and the length that falls starts on its own side of the way.
                yc = DECK_Y + cls['cutM'][0] - cls.get('plumbUnderCutM', 0.0); C = bend.lerp(B, clamp((bend.y - yc) / max(1e-6, bend.y - end_y))); B = Vector((C.x, end_y, C.z)); way = [A, bend, C, B]
            if bend is not None: print('STEM', json.dumps({'x': round(x, 3), 'way': [[round(v, 3) for v in p] for p in way]}))
            runs = [0.0]
            for j in range(1, len(way)): runs.append(runs[-1] + (way[j] - way[j - 1]).length)
            ln = runs[-1]; qb = None if bend is None else runs[1] / ln
            def on_way(q):
                d = q * ln; k = max(k_ for k_ in range(len(way) - 1) if runs[k_] <= d + 1e-12); return way[k].lerp(way[k + 1], clamp((d - runs[k]) / max(1e-9, runs[k + 1] - runs[k])))
            n = max(10, int(ln / cls['stepM'])); kk = r.random() * 99
            knots = [(0.0, 0.0, 0.0)] + sorted((r.uniform(0.08, 0.95), r.uniform(-1, 1), r.uniform(-1, 1)) for _ in range(r.randint(*cls['kinks']))) + [(1.0, r.uniform(-0.5, 0.5), r.uniform(-0.5, 0.5))]
            pts, rad = [], []
            for j in range(n + 1):
                q = j / n; k1 = max(k_ for k_ in range(len(knots) - 1) if knots[k_][0] <= q); a_, b_ = knots[k1], knots[k1 + 1]; f = (q - a_[0]) / max(1e-6, b_[0] - a_[0])
                ox = a_[1] + (b_[1] - a_[1]) * f + 0.35 * nz(kk, q * ln * 1.6, 0); oz = a_[2] + (b_[2] - a_[2]) * f + 0.35 * nz(0, q * ln * 1.6, kk)
                pts.append(on_way(q) + (ax * ox + az * (oz * 0.5)) * (cls['wanderM'] * min(1.0, q * 4)))
                rad.append(rr * (1 - (1 - cls['tipOfRadius']) * q ** 1.5) * (0.88 + 0.3 * abs(nz(kk, q * ln * 2.2, 3))))
            # The lead's note n2440 (Dec 4, 2026, 10:24 AM MT), point 3: a strand in the way is cut inside the band the carried tool's tip crosses at the swing
            # that takes it (`cutByTake`: measured from the performer's take), unlike from strand to strand. The same one draw of the stream as before.
            in_way = abs(x) < Cu['wayHalfM'] or any(lo < x < hi for lo, hi in stub_clear); by_take = Cu.get('cutByTake'); took = (by_take or {}).get('takenBy', {}).get(f'{len(stems):02d}')
            # One draw of the stream either way (as `uniform` takes one). A strand whose stub, cut inside the band, would hang wood lower than the walker's eyes nearer to the
            # middle line of his path than half his body, at rest or anywhere in the widest swing the table may give it, stays cut over his eyes (the lead's note of
            # Dec 3, 2026, 12:56 PM MT, point 3(a), and `models.test.ts`): `cutHighM`, as before take 61.
            u = r.random(); span = lambda b_: b_[0] + (b_[1] - b_[0]) * u; kept_high = False
            if cls.get('cutM'): cut_y = DECK_Y + span(cls['cutM'])
            elif not in_way: cut_y = DECK_Y + span(Cu['cutLowM'])
            elif took is None: cut_y = DECK_Y + span(Cu['cutHighM'])
            else:
                cut_y = DECK_Y + span(by_take['bandM'][took]); eyes = DECK_Y + CFG['walk']['eyeHeightM']; Mv_ = Cu['moves']
                reach = math.sin(math.radians(max(abs(v) for v in Mv_['swingDeg']))) * math.sin(math.radians(Mv_['swingYawDeg'])); line = [(q_['p'][0], q_['p'][2]) for q_ in AREA['path']]
                def off_line(px, pz):
                    least = float('inf')
                    for j_ in range(len(line) - 1):
                        dx_, dz_ = line[j_ + 1][0] - line[j_][0], line[j_ + 1][1] - line[j_][1]; t_ = clamp(((px - line[j_][0]) * dx_ + (pz - line[j_][1]) * dz_) / (dx_ * dx_ + dz_ * dz_))
                        least = min(least, math.hypot(px - line[j_][0] - t_ * dx_, pz - line[j_][1] - t_ * dz_))
                    return least
                for p_, rd_ in zip(pts, rad):
                    if p_.y < cut_y - by_take['clearBelowCutM'] or p_.y > eyes + by_take['clearOverEyesM']: continue
                    if off_line(p_.x, p_.z) - rd_ * by_take['clearOfRadius'] - (pts[0].y - p_.y) * reach - by_take['clearMarginM'] <= CFG['walk']['bodyWidthM'] / 2: kept_high = True; break
                if kept_high: cut_y = DECK_Y + span(Cu['cutHighM'])
            if in_way and not cls.get('cutM'): print('CUT', json.dumps({'strand': len(stems), 'x': round(x, 3), 'swing': took, 'overPlanksM': round(cut_y - DECK_Y, 3), 'cls': cls['name'], 'keptHigh': kept_high}))
            if cls.get('stubTaper'):
                # A stub that tapers to its cut end (LOOK): from its full girth where it hangs to a part of it where the blade parts it; below the cut it keeps that girth.
                for j in range(len(pts)): rad[j] *= 1 - cls['stubTaper'] * clamp((pts[0].y - pts[j].y) / max(1e-6, pts[0].y - cut_y))
            if cls.get('neckM'):
                # The liana grown into its top (LOOK): where it hangs it is as thin as a part of its girth and swells to the whole within neckM.
                for j in range(len(pts)):
                    g = clamp((pts[0] - pts[j]).length / cls['neckM']); rad[j] *= cls['neckOfRadius'] + (1 - cls['neckOfRadius']) * g * g * (3 - 2 * g)
            lie = 0
            if i < cls.get('liesOnPlanks', 0) and rr <= cls.get('liesUpToRadiusM', rr):
                # A stem whose cut length lies single on the planks: that length hangs in a bow, as LOOK's lengths lie bent. From a stream of its own.
                Ly = Cu['lying']; rb = rng_for(key + ':lies'); last = len(pts) - 1; over = [j for j, p_ in enumerate(pts) if p_.y >= cut_y]
                if len(over) >= 3:
                    a_ = over[-1]; m_ = max(3, round(rb.uniform(*Ly['lengthM']) / cls['stepM'])); b_ = a_ + m_ if a_ + m_ < last - 3 else last
                    amp = rb.uniform(*Ly['bowOfLength']); skew = rb.uniform(*Ly['bowSkew']); phi = rb.uniform(0, 2 * math.pi); bow = ax * math.cos(phi) + az * math.sin(phi)
                    if b_ - a_ >= 3:
                        ln_ = sum((pts[j + 1] - pts[j]).length for j in range(a_, b_))
                        for j in range(a_, b_ + 1): pts[j] = pts[j] + bow * (amp * ln_ * math.sin(math.pi * ((j - a_) / (b_ - a_)) ** skew) ** 2)
                        lie = b_ - a_
            if cls.get('apartM'): print('PARTED', cls['name'], i, 'x', round(x, 2), 'r', round(rr, 3))
            stems.append({'lie': lie, 'bark': 'material' in cls, 'key': key, 'pts': pts, 'rad': rad, 'r': rr, 'segs': cls['segs'], 'twin': (r.uniform(0.45, 0.8) if r.random() < cls['twin'] else 0.0), 'twinAt': r.uniform(0, 6.28), 'twinTurnsPerM': r.uniform(0.5, 1.4),
                          'leafy': cls['leaves'] * (1.0 if r.random() < cls['leafyShare'] else 0.0), 'cutY': cut_y, 'material': cls.get('material', 'leafy-door-vines'), 'outward': bool(cls.get('fallsOutward')), 'cls': cls['name'], 'x': x, 'step': cls['stepM'], 'short': cls.get('shortM'), 'fibres': cls.get('fibres'), 'endCore': cls.get('endCore'), 'heart': cls.get('heart'), 'faceFibres': cls.get('faceFibres'), 'sweepSide': ((1 if x > 0 else -1) if cls.get('hangsFromSweep') and sweeps else 0), 'skinOf': cls.get('skin'), 'holdAt': 0 if bend is None else next(j for j in range(n + 1) if j / n >= qb)})
    if sweeps and Cu['sweep'].get('winds'):
        for side in sweeps:
            st = next((st for st in stems if st.get('sweepSide') == side and st['holdAt']), None); h0 = st['holdAt'] if st else 0
            winds(sweeps[side], side, {'at': st['pts'][h0].copy(), 'along': st['pts'][min(h0 + 4, len(st['pts']) - 1)] - st['pts'][max(h0 - 4, 0)], 'r': st['rad'][h0]} if st else None, s)
    for piece in ('whole', 'cut'):
        # The whole curtain is one shape. The cut one is a file of nodes: what stays still, each stub that hangs and swings, each length that falls.
        own = f'{part}#{piece}' if piece == 'whole' else f'{part}#{piece}@still'
        if piece == 'cut': NODES[own] = {'node': 'still', 'pivot': Vector((0, 0, 0)), 'p': Vector((0, 0, 0)), 'q': Quaternion()}
        vsh = shape(own, 'leafy-door-vines'); r2 = rng_for(s['name'] + ':carrier')
        r0 = r2.uniform(*Cu['carrierRadiusM'])
        vine_run(vsh, trunk_at(-1), left, r2.uniform(0.3, 0.7), r0, r2, at_trunk=(True, False)); vine_run(vsh, left, right, 0.12, r0, r2, n=16); vine_run(vsh, right, trunk_at(1), r2.uniform(0.3, 0.7), r0, r2, at_trunk=(False, True))
        for side in sweeps: sweep(vsh, sweeps[side])
        # From the curtain's top, beside the walker's way, stems swing ahead to the trunk on their side and sag across the corner of the view.
        r4 = rng_for(s['name'] + ':ahead'); door = Vector(AREA['doors'][0]['p']) if AREA.get('doors') else c
        for side in (-1, 1):
            ahead = [t for t in trees if (t['centre'][0] - c.x) * side > 0 and (Vector(t['centre']) - c).dot(door - c) > 0]
            if not ahead: continue
            t = min(ahead, key=lambda t: (Vector(t['centre']) - c).length); tc = Vector((t['centre'][0], 0, t['centre'][2])); inward = (Vector((c.x, 0, c.z)) - tc).normalized()
            for k in range(Cu['aheadStems']):
                B = tc + inward * (t['size'][0] * Cu['aheadIntoTrunk']); B.y = WATER_Y + r4.uniform(*Cu['aheadOnTrunkM'])
                A = c + ax * (side * (Cu['wayHalfM'] + r4.uniform(*Cu['aheadFromWayM']))); A.y = top - r4.uniform(0.0, 0.3)
                vine_run(vsh, A, B, r4.uniform(*Cu['aheadSagM']), r0 * r4.uniform(0.9, 1.4), r4, strands=r4.choice((1, 2)), at_trunk=(False, True))
        if piece == 'cut':
            # Chips of the cut stems on the boards under the cut.
            r5 = rng_for(s['name'] + ':chips')
            # The lead's note n2430 (Dec 4, 2026, 7:35 AM MT), point 4: chips with each swing. Each chip is a node of its own, of the strand it was struck from
            # (`chip-<strand>-<word>`): until that strand is cut it sits inside the strand's cut end, and with the swing that takes the strand it flies to where it lies.
            # Its strand: of the stems that keep a stub, the nearest across to where the chip lies among those thick enough at the cut to hold it unseen.
            hung = [(k_, st_, max(i_ for i_, p_ in enumerate(st_['pts']) if p_.y >= st_['cutY'])) for k_, st_ in enumerate(stems) if sum(1 for p_ in st_['pts'] if p_.y >= st_['cutY']) >= 3]
            words = {}
            for k in range(Cu['chips']):
                o = Vector((c.x + r5.uniform(-0.6, 0.6), DECK_Y + 0.004, c.z - r5.uniform(0.0, Cu['chipsUpToM']))); ya = r5.uniform(0, math.pi); ca = Vector((math.cos(ya), 0, math.sin(ya))); cb = Vector((-ca.z, 0, ca.x))
                ln = r5.uniform(*Cu['chipM']); wd = ln * r5.uniform(0.35, 0.6); th = ln * r5.uniform(*Cu['chipThickShare']); tip = r5.uniform(0.2, 0.8)
                def chip(u, v, w, o=o, ca=ca, cb=cb, ln=ln, wd=wd, th=th, tip=tip):
                    taper = 1 - tip * u
                    return tuple(o + ca * ((u - 0.5) * ln) + cb * ((v - 0.5) * wd * taper) + Vector((0, w * th * taper, 0)))
                fit = [h for h in hung if h[1]['rad'][h[2]] >= ln / 2] or [max(hung, key=lambda h: h[1]['rad'][h[2]])]
                k_, st_, at_ = min(fit, key=lambda h: abs((h[1]['pts'][h[2]] - o).dot(ax)))
                w_ = words[k_] = words.get(k_, -1) + 1; word = chr(97 + w_ // 26) + chr(97 + w_ % 26); mine = f'{part}#cut@chip-{k_:02d}-{word}'; struck = [round(v, 4) for v in st_['pts'][at_]]
                NODES[mine] = {'node': f'chip-{k_:02d}-{word}', 'pivot': o.copy(), 'p': o.copy(), 'q': Quaternion(), 'moves': {'kind': 'fall', 'startShare': 0.0, 'dropShare': 0.0, 'from': struck, 'drop': struck}}
                print('CHIP', mine, 'cls', st_['cls'], 'r', round(st_['rad'][at_], 3), 'len', round(ln, 3), 'cutOverDeck', round(st_['pts'][at_].y - DECK_Y, 2))
                box(shape(mine, Cu['cutEndMaterial']), chip, nu=1, nv=1, nw=1, tile=Cu['chipTileM'], size=(ln, wd, th))  # a chip is bare wood all round
        if piece == 'whole':
            ends = shape(own, Cu['cutEndMaterial']); lsh = shape(own, Cu['leafMaterial'])
            for st in stems:
                woody(shape(own, st['material']), st['pts'], st['rad'], st, ends)
                if st['lie']:
                    # The length that will lie single on the planks hangs bare, as it lies.
                    a_ = max(j for j, p_ in enumerate(st['pts']) if p_.y >= st['cutY'])
                    leaves(lsh, st['pts'], st['rad'], st, only=(0, a_)); leaves(lsh, st['pts'], st['rad'], st, only=(a_ + st['lie'] + 1, len(st['pts']) - 1))
                else: leaves(lsh, st['pts'], st['rad'], st)
        else: cut_stems(s, part, stems, c, ax, w, door)

def cut_stems(s, part, stems, c, ax, w, door):
    """The cut curtain's stems as pieces that move, each a node of the cut file with its origin at its pivot. A stub hangs from its top and
    swings; the length under the cut drops on its foot and topples to where it lies. The file holds each at its rest; the table says how it came there."""
    Cu = SH['curtain']; Mv = Cu['moves']; fall_s = CFG['units'][UNIT]['build']['cut']['fallSeconds']
    r = rng_for(s['name'] + ':moves'); to_break = Vector((door.x - c.x, 0, door.z - c.z)).length; fwd = Vector((door.x - c.x, 0, door.z - c.z)).normalized(); up = Vector((0, 1, 0))
    def shapes(own, st): return shape(own, st['material']), shape(own, Cu['cutEndMaterial']), shape(own, Cu['leafMaterial'])
    Ly = Cu['lying']; brk = (door - c).dot(fwd)
    # What already lies or stands low over the planks before the lengths fall (the fallen branch, the torn planks), and the planks' own tops.
    decks = {f"{UNIT}.{slug(o['name'])}" for o in AREA['solids'] if o['kind'] == 'platform'}
    near = lambda v: abs((Vector(v) - c).dot(ax)) < w and -0.6 < (Vector(v) - c).dot(fwd) < to_break + 0.6
    low = [(v[0], v[2]) for pn, mats in PARTS.items() if pn not in decks and not pn.startswith(part) for shp in mats.values() for v in shp.v if DECK_Y - 0.05 < v[1] < DECK_Y + Ly['lowM'] and near(v)]
    tops = [v for pn in decks for shp in PARTS.get(pn, {}).values() for v in shp.v if v[1] > DECK_Y - 0.04 and near(v)]
    def top_at(x, z):
        ys = [v[1] for v in tops if (v[0] - x) ** 2 + (v[2] - z) ** 2 < Ly['topWithinM'] ** 2]
        return max(ys) if ys else DECK_Y
    laid = []  # the points of every length that lies on the planks: (x, z, radius)
    short = set(); r_short = {}
    for cls in Cu['classes']:
        of = [k for k, st in enumerate(stems) if st['cls'] == cls['name'] and st['x'] * Mv['shortSide'] > 0]
        for k in of[:cls.get('shortOnPlanks', 0)]: short.add(k); r_short[k] = rng_for(f"{s['name']}:short:{k}")
    for k, st in enumerate(stems):
        pts, rad = st['pts'], st['rad']; n = len(pts)
        keep = [i for i, p_ in enumerate(pts) if p_.y >= st['cutY']]
        if len(keep) < 3: continue
        at = keep[-1]; start = r.uniform(0, Mv['startShare'])
        own = f'{part}#cut@hang-{k:02d}'; vsh, ends, lsh = shapes(own, st)
        h0 = st.get('holdAt', 0) if st.get('holdAt', 0) < at - 2 else 0
        if h0:
            # A stem that its liana holds: what is over the liana stays still with the curtain; only the stub under it hangs and swings, about the place where it is held.
            ssh, sends, _ = shapes(f'{part}#cut@still', st); woody(ssh, pts, rad, st, sends, only=(0, h0))
        woody(vsh, pts, rad, st, ends, torn=rad[at] * torn_of(rad[at], st.get('fibres')), only=(h0, at)); leaves(lsh, pts, rad, st, only=(h0, at))
        axis = Quaternion(up, math.radians(r.uniform(-Mv['swingYawDeg'], Mv['swingYawDeg']))) @ ax
        NODES[own] = {'node': f'hang-{k:02d}', 'pivot': pts[h0].copy(), 'p': pts[h0].copy(), 'q': Quaternion(),
                      'moves': {'kind': 'swing', 'startShare': round(start, 3), 'axis': [round(v, 4) for v in axis], 'deg': round(r.uniform(*Mv['swingDeg']) * r.choice((-1, 1)), 2), 'turns': round(r.uniform(*Mv['swingTurns']), 2)}}
        if n - at < 3 or pts[at].y - pts[-1].y < Mv['leastM']: continue
        # A stem falls as one length. A thick one that takes two strokes falls as two: the short length between the strokes
        # onto the planks beside the walker's way, the long one under it outward. The short one draws from numbers of its own.
        lengths = [(at, n - 1, f'fall-{k:02d}', r, None)]
        if k in short:
            m = max(2, round(r_short[k].uniform(*st['short']) / st['step']))
            if at + m < n - 3: lengths = [(at, at + m, f'fall-{k:02d}-short', r_short[k], True), (at + m, n - 1, f'fall-{k:02d}', r, None)]
        elif st['lie'] and at + st['lie'] < n - 1: lengths = [(at, at + st['lie'], f'fall-{k:02d}-single', rng_for(f"{st['key']}:single"), 'single'), (at + st['lie'], n - 1, f'fall-{k:02d}', r, None)]
        elif st['lie']: lengths = [(at, n - 1, f'fall-{k:02d}', r, 'single')]
        for a, b, node, r, lies_short in lengths:
            own = f'{part}#cut@{node}'; vsh, ends, lsh = shapes(own, st)
            woody(vsh, pts, rad, st, ends, torn=(rad[b] * torn_of(rad[b], st.get('fibres')) if b < n - 1 else 0.0), torn_start=rad[a] * torn_of(rad[a], st.get('fibres')), only=(a, b))
            foot = pts[b]; local = [pts[i] - foot for i in range(a, b + 1)]; chord = local[0]; ln = chord.length
            lr = [r_ * max(1.0, 0.95 + 1.95 * st['twin']) for r_ in rad[a:b + 1]]  # as thick as it lies: with the strand wound round it
            x = (foot - c).dot(ax); side = 1.0 if x >= 0 else -1.0; half = w / 2
            on_deck = abs(x) < Cu['wayHalfM'] + Mv['wayMarginM'] or r.random() < Mv['outerOnPlanks']
            # From take 41 only the single bent lengths and the one short thick length lie on the planks; every other length topples outward,
            # into the water (the draw above stays, so that every number drawn after it is the one of the takes before).
            on_deck = bool(lies_short); q_laid = None
            # The planks under the curtain (the platform of the layout) and how far from the way's middle their edge lies.
            planks = [o for o in AREA['solids'] if o['kind'] == 'platform' and abs(c.x - o['centre'][0]) < o['size'][0] / 2 and abs(c.z - o['centre'][2]) < o['size'][2] / 2]
            edge = (planks[0]['size'][0] / 2 if planks else half)
            if lies_short == 'single':
                # A single bent length: it comes to lie apart from every other, clear of what lies on the planks already, wholly over the planks.
                r.uniform(*Mv['flungM']); r.uniform(-Mv['spreadDeg'], Mv['spreadDeg'])  # the two draws of the takes before, unused
                rs = rng_for(f"{st['key']}:laid"); room = edge - Mv['edgeM']; on_deck = False
                for attempt in range(Ly['tries']):
                    ahead = rs.uniform(Ly['fromBreakM'], Ly['inViewM'] if attempt < Ly['tries'] // 2 else to_break - Ly['fromCurtainM']); across = rs.uniform(-room, room); th = rs.uniform(0, 2 * math.pi)
                    h = fwd * math.cos(th) + ax * math.sin(th); align = chord.normalized().rotation_difference(h); best = None
                    for j in range(24):
                        q = Quaternion(h, 2 * math.pi * j / 24) @ align; ys = [(q @ p_).y for p_ in local]
                        lo = min(y - r_ for y, r_ in zip(ys, lr)); hi = max(y + r_ for y, r_ in zip(ys, lr))
                        if best is None or hi - lo < best[0]: best = (hi - lo, q, lo)
                    q = best[1]; mid = q @ local[len(local) // 2]; at_ = c + fwd * (to_break - ahead) + ax * across - Vector((mid.x, 0, mid.z))
                    here = [(at_.x + (q @ p_).x, at_.z + (q @ p_).z, r_) for p_, r_ in zip(local, lr)]
                    here += [((a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2, max(a_[2], b_[2])) for a_, b_ in zip(here[:-1], here[1:])]
                    def fits(px, pz, pr):
                        u = (Vector((px, 0, pz)) - c).dot(ax); f_ = to_break - (Vector((px, 0, pz)) - c).dot(fwd)
                        if abs(u) + pr > room or f_ - pr < Ly['fromBreakM'] or f_ + pr > to_break - Ly['fromCurtainM']: return False
                        if any((px - lx) ** 2 + (pz - lz) ** 2 < (pr + Ly['clearM']) ** 2 for lx, lz in low): return False
                        return not any((px - lx) ** 2 + (pz - lz) ** 2 < (pr + lr_ + Ly['clearM']) ** 2 for lx, lz, lr_ in laid)
                    if all(fits(*pt) for pt in here):
                        on_deck = True; q_laid = q; rest = Vector((at_.x, 0, at_.z)); laid += here; break
                print('LIES', st['cls'], node, 'on the planks' if on_deck else 'into the water', 'lengthM', round(sum((local[j + 1] - local[j]).length for j in range(len(local) - 1)), 2), 'girthM', round(2 * max(lr), 3), 'material', st['material'])
                if not on_deck:
                    # No room left for it on the planks: it goes into the water like the others.
                    rest = foot + ax * (side * (half + rs.uniform(*Mv['offEdgeM']) - abs(x))); th = math.radians(rs.uniform(*Mv['outwardDeg']))
                    h = fwd * math.cos(th) + ax * (side * math.sin(th))
            elif lies_short:
                # On the planks beside the middle of the walker's way, flung ahead, lying nearly along the way: its whole girth on the planks.
                girth = max(lr); lo_x = min(max(Mv['shortClearM'], CFG['walk']['bodyWidthM'] / 2) + girth, edge - girth); hi_x = max(lo_x, edge - girth)
                flung = clamp(r.uniform(*Mv['shortFlungM']), 0.0, max(0.0, to_break - ln - Mv['edgeM']))
                rest = foot + ax * (side * (r.uniform(lo_x, hi_x) - abs(x))) + fwd * flung; spread = math.radians(r.uniform(-Mv['shortSpreadDeg'], Mv['shortSpreadDeg']))
                for attempt in range(12):
                    h = Quaternion(up, spread) @ fwd; end = (rest + h * ln - c).dot(ax) * side
                    if lo_x - 1e-6 <= end <= hi_x + 1e-6: break
                    spread *= 0.6
                else: h = fwd
                laid += [(rest.x + h.x * ln * j / 8, rest.z + h.z * ln * j / 8, girth) for j in range(9)]
            elif on_deck:
                # It topples ahead, towards the break, and stays on the planks.
                # The blade flings it ahead as it cuts: no farther than the planks reach before the break.
                flung = clamp(r.uniform(*Mv['flungM']), 0.0, max(0.0, to_break - ln - Mv['edgeM']))
                # Where its foot comes to lie across the planks: strewn to either side of where it hung, from a stream of its own, never past the planks' edge.
                rs = rng_for(f"{s['name']}:strewn:{k}"); room = edge - Mv['edgeM']; across = clamp(clamp(x, -room, room) + rs.uniform(-Mv['strewM'], Mv['strewM']), -room, room)
                rest = foot + ax * (across - x) + fwd * flung; spread = math.radians(r.uniform(-Mv['spreadDeg'], Mv['spreadDeg']))
                # Its far end comes to lie anywhere across the planks, so that the lengths cross each other and do not lie side by side
                # (the draw above stays, unused, so that every number drawn after it is the one of the takes before).
                turn = math.asin(clamp((rs.uniform(-room, room) - across) / max(ln, 1e-6), -1.0, 1.0)); lim = math.radians(Mv['spreadDeg'])
                spread = clamp(turn, -lim, lim) * (1.0 if (Quaternion(up, 0.1) @ fwd).dot(ax) > 0 else -1.0)
                for attempt in range(12):
                    h = Quaternion(up, spread) @ fwd
                    if abs((rest + h * ln - c).dot(ax)) < room: break
                    spread *= 0.7
            else:
                # It topples outward and lies in the water beside the planks.
                rest = foot + ax * (side * (half + r.uniform(*Mv['offEdgeM']) - abs(x))); th = math.radians(r.uniform(*Mv['outwardDeg']))
                h = fwd * math.cos(th) + ax * (side * math.sin(th))
            align = chord.normalized().rotation_difference(h); best = None
            for j in range(24):
                q = Quaternion(h, 2 * math.pi * j / 24) @ align; ys = [(q @ p_).y for p_ in local]
                lo = min(y - r_ for y, r_ in zip(ys, lr)); hi = max(y + r_ for y, r_ in zip(ys, lr))
                if best is None or hi - lo < best[0]: best = (hi - lo, q, lo)
            _, q, lo = best
            if q_laid is not None: q = q_laid; lo = min((q @ p_).y - r_ for p_, r_ in zip(local, lr))
            base = (DECK_Y + r.uniform(0, Mv['liftM'])) if on_deck else (WATER_Y - Mv['sunkOfRadius'] * st['r'])
            rest = Vector((rest.x, base - lo, rest.z)); under = DECK_Y if abs(x) < half else WATER_Y
            if q_laid is not None:
                # It rests on the planks as they are built, uneven: lifted until no point of its skin is under the top of a plank.
                rest.y += max(0.0, max(top_at(rest.x + (q @ p_).x, rest.z + (q @ p_).z) - (rest.y + (q @ p_).y - r_) for p_, r_ in zip(local, lr)))
            # Its leaves are the stem's own; one that would lie under the planks is left out.
            if lies_short != 'single': leaves(lsh, pts, rad, st, only=(a + 1, b), keep=(lambda V, q=q, rest=rest, foot=foot: all((q @ (Vector(v) - foot)).y + rest.y >= DECK_Y for v in V)) if on_deck else None)
            drop = Vector((foot.x, min(foot.y, under + lr[-1]), foot.z)); share = clamp(math.sqrt(2 * max(0.0, foot.y - drop.y) / Mv['gravityMps2']) / fall_s, Mv['dropShare'][0], Mv['dropShare'][1])
            NODES[own] = {'node': node, 'pivot': foot.copy(), 'p': rest, 'q': q,
                          'moves': {'kind': 'fall', 'startShare': round(start, 3), 'dropShare': round(share, 3), 'from': [round(v, 4) for v in foot], 'drop': [round(v, 4) for v in drop]}}

def torn_of(radius, of=None):
    """How deep an end is torn, as a part of its girth: a thick stem breaks nearly square and frays, a thin one tears long.
    of: the numbers of a class's own fibres, over the curtain's (as in splinters)."""
    Cu = dict(SH['curtain'], **of) if of else SH['curtain']
    return Cu['tornOfRadiusThick'] if radius >= Cu['splinterFromRadiusM'] else Cu['tornOfRadius']

def splinters(ends, centre, along, radius, key, of=None):
    """The fibres of a torn end of a thick stem: thin slivers of bare wood that stand out of the end along the stem, each its own length,
    none wider out than the stem's own skin. They draw from a stream of their own."""
    Cu = dict(SH['curtain'], **of) if of else SH['curtain']  # of: the numbers of another thing's fibres (a post of the deck), over the curtain's
    if ends is None or radius < Cu['splinterFromRadiusM']: return
    r = rng_for(key)
    e1 = along.cross(Vector((0, 1, 0))); e1 = e1.normalized() if e1.length > 1e-3 else Vector((1, 0, 0)); e2 = along.cross(e1)
    for k in range(r.randint(*Cu['splinters'])):
        ang = r.uniform(0, 2 * math.pi); rho = r.uniform(*Cu['splinterAtRadius']); radial = e1 * math.cos(ang) + e2 * math.sin(ang)
        ln = radius * r.uniform(*Cu['splinterOfRadius']); wd = radius * r.uniform(*Cu['splinterWideOfRadius']); th = wd * r.uniform(*Cu['splinterThickShare'])
        lean = min(r.uniform(0, Cu['splinterLean']), max(0.0, (Cu['splinterAtRadius'][1] - rho) * radius / ln))
        d = (along + radial * lean).normalized(); across = d.cross(radial).normalized(); base = centre + radial * (rho * radius) - d * (Cu['splinterSunk'] * ln)
        def sliver(u, v, w, base=base, d=d, across=across, radial=radial, ln=ln, wd=wd, th=th):
            taper = 1 - Cu['splinterTip'] * u
            return tuple(base + d * (u * ln) + across * ((v - 0.5) * wd * taper) + radial * ((w - 0.5) * th * taper))
        box(ends, sliver, nu=1, nv=1, nw=1, tile=Cu['chipTileM'], size=(ln, wd, th))

def woody(vsh, pts, rad, st, ends, torn=0.0, torn_start=0.0, only=None):
    """One stem of the curtain, and the strand that winds round it where it has one. `only` names the first and last point of the length that is made."""
    a, b = only or (0, len(pts) - 1); skin = (dict(SH['curtain']['stemSkin'], **st['skinOf']) if st.get('skinOf') else SH['curtain']['stemSkin']) if st.get('bark') else None; more = {}
    if skin:
        # Where it leaves the limb: moss thick, the skin deep in the fork. Measured along the whole stem, so a length of it wears what the stem wore there.
        run = [0.0]
        for i in range(1, len(pts)): run.append(run[-1] + (pts[i] - pts[i - 1]).length)
        top = [math.exp(-d / skin['topM']) for d in run]
        more = {'skin': skin, 'moss': [skin['topMoss'] * t for t in top[a:b + 1]], 'hollow': [max(skin.get('dark', 0.0), skin['hollowAtTop'] * t) for t in top[a:b + 1]], 'lump': skin.get('lump', 0.0)}
    tube(vsh, pts[a:b + 1], rad[a:b + 1], segs=st['segs'], tile=(skin or {}).get('tileM', 0.5), broken_end=torn, torn_start=torn_start, end_sh=ends, core=SH['curtain']['endCore'] if st.get('endCore') is None else st['endCore'], shut=SH['curtain']['endShut'], heart=st.get('heart') if torn else None, **more)
    if torn: splinters(ends, pts[b], (pts[b] - pts[b - 1]).normalized(), rad[b], f"{st['key']}:splinters:end:{a}:{b}", of=st.get('fibres'))
    # The fibres of the face itself, of unlike length, across the whole end (a class that names them): from a stream of their own.
    if torn and st.get('faceFibres'): splinters(ends, pts[b], (pts[b] - pts[b - 1]).normalized(), rad[b], f"{st['key']}:splinters:face:{a}:{b}", of=dict(st.get('fibres') or {}, **st['faceFibres']))
    if torn_start: splinters(ends, pts[a], (pts[a] - pts[a + 1]).normalized(), rad[a], f"{st['key']}:splinters:start:{a}:{b}", of=st.get('fibres'))
    if st['twin']:
        n = len(pts); run = 0.0; second = []
        for i, p_ in enumerate(pts):
            if i: run += (pts[i] - pts[i - 1]).length
            t = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized(); e1 = t.cross(Vector((0, 0, 1))); e1 = e1.normalized() if e1.length > 1e-3 else Vector((1, 0, 0)); e2 = t.cross(e1)
            tw = st['twinAt'] + run * st['twinTurnsPerM'] * 2 * math.pi
            second.append(p_ + (e1 * math.cos(tw) + e2 * math.sin(tw)) * (rad[i] * (1 + st['twin']) * 0.95))
        tube(vsh, second[a:b + 1], [r_ * st['twin'] for r_ in rad[a:b + 1]], segs=max(5, st['segs'] - 3), tile=0.5, broken_end=torn * st['twin'], torn_start=torn_start * st['twin'], end_sh=ends, core=SH['curtain']['endCore'] if st.get('endCore') is None else st['endCore'], shut=SH['curtain']['endShut'], **more)

def leaves(lsh, pts, rad, st, only=None, keep=None):
    """The leaves of a stem: small, in ones and twos and threes, each on its own short stalk, folded along its rib; both faces are made. `only` names the first and last point of the length whose leaves are made; `keep` says of a leaf's corners whether it is made."""
    Cu = SH['curtain']
    if not st['leafy']: return
    cards = SHEETS['cards'].get(Cu['leafMaterial'], {}).get('cards') if Cu['leafCards'] else None
    if Cu['leafCards'] and not cards: raise SystemExit(f"curtain.leafCards is set and no sheet of cards is given for {Cu['leafMaterial']} (--sheets)")
    if cards:
        # Sprigs: each a card that wears one sprig of the leaf sheet, hanging out and down from the stem, turned its own way. One face; the look shows a card from both sides.
        r = rng_for(st['key'] + ':sprigs'); run = 0.0; nxt = r.uniform(*Cu['sprigEveryM']); upv = Vector((0, 1, 0))
        for i in range(1, len(pts)):
            run += (pts[i] - pts[i - 1]).length
            while run >= nxt:
                nxt += r.uniform(*Cu['sprigEveryM']) / st['leafy']
                for k in range(r.choice(Cu['sprigsAtOnce'])):
                    card = cards[r.randrange(len(cards))]; u0, v0, u1, v1 = card['uv']; H = r.uniform(*Cu['sprigM']) * st.get('sprigScale', 1.0); W = H * card['px'][0] / card['px'][1]
                    a = r.uniform(0, 2 * math.pi); out = Vector((math.cos(a), 0, math.sin(a))); down = (out * r.uniform(*Cu['sprigOut']) - upv).normalized()
                    side = Quaternion(down, r.uniform(-Cu['sprigTwistRad'], Cu['sprigTwistRad'])) @ out.cross(upv).normalized()
                    if r.random() < 0.5: v0, v1 = v1, v0
                    if r.random() < 0.5: u0, u1 = u1, u0
                    mid = pts[i] + out * rad[i] + down * (H * r.uniform(*Cu['sprigHangs']))
                    V = [tuple(mid - down * (H / 2) - side * (W / 2)), tuple(mid - down * (H / 2) + side * (W / 2)), tuple(mid + down * (H / 2) + side * (W / 2)), tuple(mid + down * (H / 2) - side * (W / 2))]
                    if only and not only[0] <= i <= only[1]: continue  # the same sprigs on the whole stem and on its lengths
                    if keep and not keep(V): continue
                    lsh.tris(V, [[0, 1, 2], [0, 2, 3]], [(u0, v1), (u1, v1), (u1, v0), (u0, v0)], [(0.0, 0.0, 0.0)] * 4)
        return
    r = rng_for(st['key'] + ':leaves'); run = 0.0; nxt = r.uniform(*Cu['leafEveryM'])
    for i in range(1, len(pts)):
        run += (pts[i] - pts[i - 1]).length
        while run >= nxt:
            nxt += r.uniform(*Cu['leafEveryM']) / st['leafy']
            for k in range(r.choice((1, 1, 2, 3))):
                a = r.uniform(0, 2 * math.pi); out = Vector((math.cos(a), 0, math.sin(a))); L = r.uniform(*Cu['leafM']); W = L * Cu['leafWide'] * r.uniform(0.8, 1.2)
                ld = (out + Vector((0, r.uniform(-1.1, 0.1), 0))).normalized(); ls = ld.cross(Vector((0, 1, 0))); ls = ls.normalized() if ls.length > 1e-3 else Vector((1, 0, 0)); nrm = ls.cross(ld)
                ls = (ls + nrm * r.uniform(-0.5, 0.5)).normalized(); nrm = ls.cross(ld)
                base = pts[i] + out * (rad[i] + L * 0.25)
                # An ovate leaf: widest before its middle, a point at the tip, folded along the rib, drooping towards the tip.
                def at(t, side):
                    half = W / 2 * math.sin(math.pi * t ** 0.7) ** 0.8
                    return tuple(base + ld * (L * t) + ls * (side * half) + nrm * ((0.16 * abs(side) - 0.08) * W - 0.22 * L * t * t))
                V = [at(0, 0), at(1, 0)] + [at(t, 1) for t in LEAF_T] + [at(t, -1) for t in LEAF_T] + [at(t, 0) for t in LEAF_T]
                UV = [(0.5, 0.0), (0.5, 1.0)] + [(0.5 - 0.5 * math.sin(math.pi * t ** 0.7) ** 0.8, t) for t in LEAF_T] + [(0.5 + 0.5 * math.sin(math.pi * t ** 0.7) ** 0.8, t) for t in LEAF_T] + [(0.5, t) for t in LEAF_T]
                k_ = len(LEAF_T); Lf, Rt, Rb = 2, 2 + k_, 2 + 2 * k_
                F = [[0, Lf, Rb], [0, Rb, Rt], [Rb + k_ - 1, Lf + k_ - 1, 1], [Rb + k_ - 1, 1, Rt + k_ - 1]]
                for j in range(k_ - 1): F += [[Rb + j, Lf + j, Lf + j + 1], [Rb + j, Lf + j + 1, Rb + j + 1], [Rb + j, Rb + j + 1, Rt + j + 1], [Rb + j, Rt + j + 1, Rt + j]]
                C = [(0.0, 0.0, 0.0)] * len(V)
                if only and not only[0] <= i <= only[1]: continue  # the same leaves on the whole stem and on its lengths
                if keep and not keep(V): continue
                lsh.tris(V, F, UV, C); lsh.tris(V, [f[::-1] for f in F], UV, C)

LEAF_T = (0.22, 0.5, 0.78)

def reeds(part, trees, door):
    Rd = SH['reeds']; sh = shape(part, Rd['material']); rng = rng_for('reeds'); spots = []; St = Rd.get('stems'); tufts = 0; stems = 0
    for t in trees:
        for ci in range(rng.randint(*Rd['clumpsPerTrunk'])):
            a = rng.uniform(0, 2 * math.pi); dist = t['size'][0] / 2 * rng.uniform(*Rd['outOfRadius']); spots.append((t['centre'][0] + dist * math.cos(a), t['centre'][2] + dist * math.sin(a), 1.3))
    # Clumps in the water beside the walk, placed from the door point as the torn planks are.
    spots += [(door[0] + x, door[2] + z, Rd['besideTheWalkClearM']) for x, z in Rd['besideTheWalk']]
    for bx, bz, clear in spots:
            if in_the_way(bx, bz, clear): continue
            if St:
                # Take 169 (reeds.stems; the deputy's note n4263, point 4a): a blade was one flat sheet and a spot's blades fanned out of one point, so a clump read as flat cards
                # in a fan. With the key a spot holds several tufts, each with a foot, a lean and a spread of its own, and a stem is a thin tube of a few sides round that
                # tapers to its tip and arches out of its tuft. The spots are drawn as before, from the same stream. Without the key: one sheet a blade, as before.
                for ti in range(rng.randint(*St['tuftsPerSpot'])):
                    ta = rng.uniform(0, 2 * math.pi); td = rng.uniform(*St['tuftOutM']); tx = bx + td * math.cos(ta); tz = bz + td * math.sin(ta)
                    la = rng.uniform(0, 2 * math.pi); lean = Vector((math.cos(la), 0, math.sin(la))) * rng.uniform(*St['tuftLeanOfHeight'])
                    spread = rng.uniform(*St['spreadM']); tall = rng.uniform(*St['tuftHeightGain']); count = rng.randint(*St['stemsPerTuft'])
                    skip = in_the_way(tx, tz, clear); tufts += not skip
                    for bi in range(count):
                        dx, dz = rng.gauss(0, spread), rng.gauss(0, spread); hgt = rng.uniform(*Rd['heightM']) * tall; r0 = rng.uniform(*St['radiusM'])
                        bend = rng.uniform(*St['bendOfHeight']) * hgt; ph = rng.uniform(0, 2 * math.pi); far = math.hypot(dx, dz)
                        if skip: continue
                        o = Vector((tx + dx, WATER_Y - 0.25, tz + dz)); out = Vector((dx / far, 0, dz / far)) if far > 1e-6 else Vector((1, 0, 0))
                        tip = lean * hgt + out * bend; rise = hgt + 0.25; steps = St['steps']; sides = St['sides']; P, UV, C, cens = [], [], [], []
                        for st in range(steps + 1):
                            g = st / steps; cen = o + Vector((0, rise * g, 0)) + tip * (g * g); tang = (Vector((0, rise, 0)) + tip * (2 * g)).normalized()
                            u = tang.cross(Vector((1, 0, 0))).normalized(); v = tang.cross(u); rad = r0 * (St['tipOf'] + (1 - St['tipOf']) * (1 - g) ** St['taper'])
                            P.append([tuple(cen + (u * math.cos(ph + 2 * math.pi * j / sides) + v * math.sin(ph + 2 * math.pi * j / sides)) * rad) for j in range(sides + 1)])
                            UV.append([(j / sides, g) for j in range(sides + 1)]); C.append([(0, 1.0 if g < 0.2 else 0.0, 0)] * (sides + 1)); cens.append(cen)
                        mid = (steps) // 2; sh.grid(P, UV, C, tuple((cens[mid] + cens[mid + 1]) / 2)); stems += 1
                continue
            for bi in range(rng.randint(*Rd['blades'])):
                o = Vector((bx + rng.gauss(0, Rd['spreadM']), WATER_Y - 0.25, bz + rng.gauss(0, Rd['spreadM']))); hgt = rng.uniform(*Rd['heightM']); wd = rng.uniform(*Rd['widthM'])
                ya = rng.uniform(0, 2 * math.pi); out = Vector((math.cos(ya), 0, math.sin(ya))); sidev = Vector((-out.z, 0, out.x)); bend = rng.uniform(*(Rd.get('bendOfHeight') or (0.05, 0.45))) * hgt; steps = 7  # take 113 (reeds.bendOfHeight): how far a blade's tip leans out, as a part of its height; without the key as before
                # Take 113, second run (reeds.twistDeg, reeds.bothSides): a blade's flat side lay square to its lean, so one that leans across the eye's line was seen on edge, as a line;
                # twistDeg turns the flat side out of that square by a draw of its own per blade. A blade is one sheet whose surface is drawn from its front alone, so about half
                # the blades of a clump were not drawn from any one side; bothSides lays the sheet a second time, facing the other way. Without the keys: no draw more, one sheet, as before.
                if Rd.get('twistDeg'): tw_ = math.radians(rng.uniform(*Rd['twistDeg'])); sidev = (sidev * math.cos(tw_) + out * math.sin(tw_)).normalized()
                P, UV, C = [], [], []
                for st in range(steps + 1):
                    g = st / steps; cen = o + Vector((0, (hgt + 0.25) * g, 0)) + out * (bend * g * g); half = wd * (1 - g) ** 0.6 + 0.001
                    P.append([tuple(cen - sidev * half), tuple(cen + sidev * half)]); UV.append([(0, g), (1, g)]); C.append([(0, 1.0 if g < 0.2 else 0.0, 0)] * 2)
                sh.grid(P, UV, C, tuple(o - out))
                if Rd.get('bothSides'): sh.grid(P, UV, C, tuple(o + out * 3))
    if St: print('REEDS', {'spots': len(spots), 'tufts': tufts, 'stems': stems})

def torn_planks(part, door, rng):
    """At the break: boards that stand on end beside it, and boards that float (the outline asks for both; world/layout.json, the note of the loose plank)."""
    Tp = SH['tornPlanks']; sh = planks(part); D = SH['deck']; d = Vector(door)
    # Take 108 (tornPlanks.standingLean, standingSlantM): each board on end has its own lean, about the deck's height, and its top snapped off aslant (LOOK:
    # of the two at the left of the deck's end one stands near plumb and one leans far to the right). The draws stay, so that nothing after them changes.
    Ln = Tp.get('standingLean'); Sl = Tp.get('standingSlantM')
    for j, (x, z) in enumerate(Tp['standing']):
        lean = Vector((rng.uniform(-0.12, 0.12), 1, rng.uniform(-0.1, 0.1))).normalized(); across = Vector((1, 0, 0)); thick = lean.cross(across).normalized()
        hgt = rng.uniform(*Tp['standM']); foot = Vector((d.x + x, DECK_Y - 0.5, d.z + z))
        if Ln:
            lean = Vector((Ln[j][0], 1, Ln[j][1])).normalized(); across = (Vector((1, 0, 0)) - lean * lean.x).normalized(); thick = lean.cross(across).normalized()
            foot = foot - Vector((Ln[j][0], 0, Ln[j][1])) * 0.5
        wdt = rng.uniform(*D['plankWidthM'])
        # Take 110 (tornPlanks.standingOverDeckM, standingWidthM, standingAcross, standingRaggedM): how far each board on end stands over the deck before
        # its top is torn (the board runs from 0.25 m under its foot to hgt + 0.25 m over it, the foot 0.5 m under the deck), its width (a board split
        # down its length), the columns across its top and how ragged its ends are. The draws stay as they were. Without the keys: as before.
        if Tp.get('standingOverDeckM'): hgt = (Tp['standingOverDeckM'][j] + 0.5) / lean.y - 0.25
        if Tp.get('standingWidthM'): wdt = Tp['standingWidthM'][j]
        if Ln: print('TORN STANDING', j, {'leanDeg': round(math.degrees(math.atan(math.hypot(Ln[j][0], Ln[j][1]))), 2), 'overDeckM': round(lean.y * (hgt + 0.25) - 0.5, 3), 'widthM': round(wdt, 3)})
        plank(sh, foot + lean * (hgt / 2) + thick * 0.02, lean, across, hgt + 0.5, wdt, D['plankThickM'] * 1.4, rng, ragged=Tp.get('standingRaggedM', 0.035), ends=(0, -0.03), up=thick, slant=(0, Sl[j] if Sl else 0), whole=True, nv=Tp.get('standingAcross', 3))  # whole (take 109): a board on end is seen from both sides
    # Take 110 (tornPlanks.lying): boards torn loose that lie askew on the deck's end (LOOK: the deck ends in boards that lie across one another). Each:
    # x and z from the door as the others, its length, how far it is turned out of the deck boards' line (degrees), how far the middle of its top
    # lies over the deck, its slope along its length. From a stream of their own, so that no other board changes. They stop nobody and are no solid.
    r3 = rng_for('lying planks')
    for x, z, ln, yaw_deg, over, slope in Tp.get('lying') or []:
        yaw = math.radians(yaw_deg); ax = Vector((math.cos(yaw), 0, math.sin(yaw))); az = Vector((-ax.z, 0, ax.x))
        plank(sh, Vector((d.x + x, DECK_Y + over, d.z + z)), ax, az, ln, r3.uniform(*D['plankWidthM']), D['plankThickM'], r3, ragged=0.02, tilt=(slope, r3.uniform(-0.02, 0.02)), jag=(r3.uniform(0.03, 0.09), r3.uniform(0.03, 0.09)), whole=True, nv=5)
    for x, z, ln in Tp['floating']:
        yaw = rng.uniform(0, math.pi); ax = Vector((math.cos(yaw), 0, math.sin(yaw))); az = Vector((-ax.z, 0, ax.x))
        if in_the_way(d.x + x, d.z + z, 0.9): continue
        plank(sh, Vector((d.x + x, WATER_Y + 0.018, d.z + z)), ax, az, ln, rng.uniform(*D['plankWidthM']), D['plankThickM'], rng, ragged=0.03, tilt=(rng.uniform(-0.01, 0.01), rng.uniform(-0.03, 0.03)), ends=(-0.02, -0.02))
    # Boards that sank: they lie on the bed beside the break, one end a little up (kit/02-SUBJECT.md names sunken planks among the things of the swamp).
    r2 = rng_for('sunken planks')
    for x, z, ln in Tp['sunken']:
        yaw = r2.uniform(0, math.pi); ax = Vector((math.cos(yaw), 0, math.sin(yaw))); az = Vector((-ax.z, 0, ax.x))
        plank(sh, Vector((d.x + x, BED_Y + r2.uniform(*Tp['sunkenOverBedM']), d.z + z)), ax, az, ln, r2.uniform(*D['plankWidthM']), D['plankThickM'], r2, ragged=0.03, tilt=(r2.uniform(-0.12, 0.12), r2.uniform(-0.05, 0.05)), ends=(-0.02, -0.02))

def ways_down(door, width):
    """The ways of steps a unit lays off this unit's opening (config/showcase.json, units.<unit>.build.stairs), read as src/scenes/area.ts reads them
    (routeOf, lineOf, stairsOf): a stretch between two path points of the route, counted from the first point of the unit's own area, its ends trimmed,
    in `rises` rises of one height. Each with its part id (src/scenes/standins.ts, stairPart), its upper end and its lower end."""
    points, first = [], {}
    for area in LAY['areas']:
        if area.get('unit') is not None: first.setdefault(area['unit'], len(points))
        for at in area.get('path') or []: points.append(Vector(at['p']))
    out = []
    for unit, U in CFG['units'].items():
        if not isinstance(U, dict) or unit not in first: continue
        for key, s in ((U.get('build') or {}).get('stairs') or {}).items():
            i0, i1 = s['path']
            if i1 - i0 != 1 or first[unit] + i0 < 0: continue
            a, b = points[first[unit] + i0].copy(), points[first[unit] + i1].copy(); d = Vector((b.x - a.x, 0, b.z - a.z))
            if d.length > 0: d.normalize(); a += d * s.get('trimStartM', 0); b -= d * s.get('trimEndM', 0)
            if a.y > b.y and abs(a.y - DECK_Y) < 1e-6 and math.hypot(a.x - door[0], a.z - door[2]) <= width: out.append((f'{unit}.{key}', a, b, s))
    return out

def climb(door, width):
    """The way down off the broken end, where a unit lays one at this unit's opening: broken boards that slant from under the deck's edge into the water and down to the bed
    (the lead's note n2260, Dec 4, 2026, 2:11 AM MT, point 2), in place of plain steps. The walk's footing stays the steps the config gives; no board is higher than it anywhere,
    and none lies beside the steps: checked here on every point of the boards, and the bake stops where one is."""
    Cl = SH['climb']; D = SH['deck']
    for part, a, b, s in ways_down(door, width):
        rng = rng_for(f'climb:{part}'); sh = planks(part); rises = s['rises']; steps = rises - 1; drop = b.y - a.y
        d = Vector((b.x - a.x, 0, b.z - a.z)); run = d.length; d.normalize(); across = Vector((-d.z, 0, d.x))
        def along_of(p): return (p[0] - a.x) * d.x + (p[2] - a.z) * d.z
        def footing(p):
            t = along_of(p) / run
            return a.y if t < 0 else b.y if t >= 1 else a.y + drop * (min(steps - 1, int(t * steps)) + 1) / rises
        # The line no board may pass: from one rise under the upper floor, at the upper edge of the first step, to the lower floor at the far edge of the last.
        # It meets each step at its upper edge and lies under it everywhere else; a board over it by h would stand h over a tread at that tread's upper edge.
        P0 = Vector((a.x, a.y + drop / rises, a.z)); P1 = b.copy(); L = (P1 - P0).length; along = (P1 - P0).normalized(); up = across.cross(along)
        if up.y < 0: up = -up
        n = Cl['boards']; w = (s['widthM'] - 2 * Cl['edgeM'] - (n - 1) * Cl['gapM']) / n
        for i in range(n):
            off = -s['widthM'] / 2 + Cl['edgeM'] + w / 2 + i * (w + Cl['gapM']); roll = math.tan(math.radians(rng.uniform(-Cl['rollDeg'], Cl['rollDeg'])))
            under = Cl['underFootM'] + abs(roll) * w / 2 + rng.uniform(0, Cl['dropM']); s0 = L * rng.uniform(*Cl['snappedFrom01']); s1 = L + Cl['intoBedM']
            plank(sh, P0 + along * ((s0 + s1) / 2) + across * off - up * under, along, across, s1 - s0, w, D['plankThickM'], rng, ragged=Cl['raggedM'], tilt=(0, roll), up=up,
                  jag=(rng.uniform(*Cl['snappedM']), 0), nu=Cl['rows'])
        pts = [p for shp in PARTS[part].values() for p in shp.v]
        over = max(pts, key=lambda p: p[1] - footing(p)); wide = max(abs((p[0] - a.x) * across.x + (p[2] - a.z) * across.z) for p in pts); top = max(p[1] for p in pts)
        print('CLIMB', json.dumps({'part': part, 'boards': n, 'boardWidthM': round(w, 3), 'slantDeg': round(math.degrees(math.asin(-along.y)), 1), 'lengthOfTheLineM': round(L, 3),
                                   'nearestUnderTheFootingM': round(footing(over) - over[1], 4), 'there': [round(v, 3) for v in over], 'widestFromTheMiddleM': round(wide, 3), 'halfTheStepsWidthM': s['widthM'] / 2,
                                   'highestM': round(top, 3), 'waterM': WATER_Y, 'upperFloorM': a.y, 'lowerFloorM': b.y}))
        if over[1] - footing(over) >= 0 or wide > s['widthM'] / 2: raise SystemExit(f'a board of {part} lies over the footing or beside the steps')

def branch(s, part, rng):
    """The fallen branch across the deck: bark over a body that is no true round and turns at its knots, a broken end with bare old wood and its fibres,
    the stub of a limb, broken stubs of twigs, moss on its upper side (the lead, Dec 3, 2026, 3:21 PM MT: a fallen branch, not a smooth pipe)."""
    Br = SH['branch']; sh = shape(part, 'swamp-trunk-bark'); wood = shape(part, Br['endMaterial']); c, ax, az = frame_of(s); L = s['size'][0]; r = s['size'][1] / 2; n = Br['rings']; k = rng.random() * 30
    # Thinner than its solid (the lead's note n2430, point 3): the solid of the layout stands; the wood is a share of its girth and lies as much lower, on the planks.
    thin = Br.get('girthOfSolid', 1.0); sunk = Vector((0, r * (1 - thin), 0)); r *= thin
    Ft = Br.get('foot')
    knots = sorted(rng.uniform(0.12, 0.9) for _ in range(rng.randint(*Br['knots']))); turns = [rng.uniform(-1, 1) * Br['turnM'] for _ in knots]
    def aside(q): return sum(t * max(0.0, q - kq) for kq, t in zip(knots, turns)) * L
    pts = [c - sunk + ax * ((i / n - 0.5) * L) + az * (0.22 * math.sin(i / n * 2.6 + 0.4) - 0.1 + 0.05 * nz(k, i * 0.3, 0) + aside(i / n) - aside(0.5)) + Vector((0, 0.035 * nz(0, i * 0.3, k) + (0.0 if Ft and i / n < 0.5 else -(r * 2.2) * clamp((abs(i / n - 0.5) * 2 - 0.55) / 0.45) ** 2), 0)) for i in range(n + 1)]
    swell = lambda q: 1 + Br['knotSwell'] * sum(math.exp(-((q - kq) / 0.025) ** 2) for kq in knots)
    rad = [r * (1.25 - 0.7 * i / n) * (1 + 0.12 * nz(k, i * 0.5, 4)) * swell(i / n) for i in range(n + 1)]
    # The foot (addendum 012, rule 1; the lead's note n1845, point 6): the thick end lies at the deck's side edge; from it the branch goes on over the edge and down
    # through the water to the bed, as the picture of the broken end shows it. It lies outside the layout's box and beside the deck, never over the planks; it stops no body.
    allp, allr = pts, rad
    if Ft:
        out = pts[0] - pts[-1]; out.y = 0; out.normalize(); t0 = (pts[0] - pts[1]).normalized(); m = Ft['rings']
        B = Vector((pts[0].x, BED_Y, pts[0].z)) + out * (Ft['outM'] + Ft['underOutM'])
        C1 = pts[0] + t0 * (Ft['outM'] * Ft['lead']); C2 = B + Vector((0, Ft['riseM'], 0)) - out * Ft['underOutM']
        def bez(q): return pts[0] * (1 - q) ** 3 + C1 * (3 * q * (1 - q) ** 2) + C2 * (3 * q * q * (1 - q)) + B * q ** 3
        fp = [bez(j / m) + az * (Ft['strayM'] * nz(k, j * 0.4, 7)) for j in range(m, 0, -1)]
        fr = [rad[0] * (1 + (Ft['swell'] - 1) * (j / m)) * (1 + 0.1 * nz(k, j * 0.5, 9)) for j in range(m, 0, -1)]
        allp, allr = fp + pts, fr + rad
        wet = next((q for q in fp[::-1] if q.y < WATER_Y), fp[0])
        print('FOOT', {'rings': m, 'meetsTheWaterAt': [round(v, 3) for v in wet], 'bedAt': [round(v, 3) for v in fp[0]], 'girthAtBedM': round(fr[0] * 2, 3)})
    tube(sh, allp, allr, segs=Br['segs'], tile=0.5, torn_start=allr[0] * Br['tornOfRadius'], broken_end=rad[-1] * Br['tornOfRadius'], end_sh=wood, lump=Br['lump'], skin=Br['skin'], core=Br['endCore'], shut=Br['endShut'])
    if not Ft: splinters(wood, pts[0], (pts[0] - pts[1]).normalized(), rad[0], f"{s['name']}:splinters:thick end")
    # The stub of a limb that broke off: short, thick, standing up and aside, its end bare.
    i = int(n * rng.uniform(*Br['stubAt'])); a = rng.uniform(-0.9, 0.9); ln = rng.uniform(*Br['stubM']); rs = rad[i] * rng.uniform(*Br['stubOfRadius'])
    d = (ax * (0.35 * rng.choice((-1, 1))) + az * math.sin(a) + Vector((0, math.cos(a), 0))).normalized()
    Sl = Br.get('stubLow')
    if Sl:
        # Bent and lying low, as the break picture's side limb (the lead's note n2430, point 3): it leaves the branch at its side, turns along it
        # and comes down onto the planks, where its end lies; none of it under the planks.
        m = Sl['rings']; sd = az * Sl['side']; al = ax * (1.0 if i / n < 0.5 else -1.0); root = pts[i] + sd * (rad[i] * 0.5); low = []
        for j in range(m + 1):
            q = j / m; rq = rs * (1 - Sl['taper'] * q); g = clamp(q / Sl['downBy']); g = g * g * (3 - 2 * g)
            p_ = root + sd * (ln * Sl['asideOfLength'] * math.sin(q * math.pi / 2)) + al * (ln * Sl['alongOfLength'] * q ** Sl['bendPow'])
            p_.y = max(DECK_Y + rq + Sl['liftM'], root.y + (DECK_Y + rq + Sl['liftM'] - root.y) * g + Sl['humpM'] * math.sin(math.pi * q) * (1 - g))
            low.append((p_, rq))
        tube(sh, [p_ for p_, _ in low], [rq for _, rq in low], segs=8, tile=0.5, broken_end=low[-1][1] * Br['tornOfRadius'], end_sh=wood, lump=Br['lump'], skin=Br['skin'], core=Br['endCore'], shut=Br['endShut'])
        print('LIMB', {'lengthM': round(sum((low[j + 1][0] - low[j][0]).length for j in range(m)), 3), 'girthM': [round(2 * low[0][1], 3), round(2 * low[-1][1], 3)], 'endOverPlanksM': round(low[-1][0].y - low[-1][1] - DECK_Y, 3), 'branchGirthM': [round(2 * rad[0], 3), round(2 * rad[-1], 3)]})
    else:
        tube(sh, [pts[i] + d * (rad[i] * 0.5 + ln * q / 4) for q in range(5)], [rs * (1 - 0.12 * q) for q in range(5)], segs=8, tile=0.5, broken_end=rs * Br['tornOfRadius'], end_sh=wood, lump=Br['lump'], skin=Br['skin'], core=Br['endCore'], shut=Br['endShut'])
    # Stubs of twigs, each broken off short, at the knots and between them: none lies under the planks.
    for t in range(rng.randint(*Br['twigs'])):
        i = min(n - 2, max(2, int(n * (knots[t] if t < len(knots) else rng.uniform(0.15, 0.92))))); a = rng.uniform(-1.3, 1.3); ln = rng.uniform(*Br['twigM']); rt = rad[i] / thin * rng.uniform(*Br['twigOfRadius'])  # the twigs stay as thick as they were
        d = (ax * rng.uniform(-0.5, 0.5) + az * math.sin(a) + Vector((0, max(0.25, math.cos(a)), 0))).normalized()
        # A twig, not a peg (the lead's note n2380, point 4): thin, bent aside and a little down along its length, drawn out to a fine tip that wears the bark; no bare broken end.
        Tw = Br['twigShape']; m = Tw['rings']; aside = rng.uniform(-1, 1)
        tw = [pts[i] + d * (rad[i] * 0.6 + ln * q / m) + az * (Tw['bendOfLength'] * ln * aside * (q / m) ** 2) - Vector((0, Tw['sagOfLength'] * ln * (q / m) ** 2, 0)) for q in range(m + 1)]
        tube(sh, tw, [rt * (1 - (1 - Tw['tipOfRoot']) * (q / m) ** Tw['taperPow']) for q in range(m + 1)], segs=Tw['segs'], tile=0.5, lump=Br['lump'], skin=Br['skin'], core=Br['endCore'], shut=Br['endShut'])

def standing_plank(s, part, rng):
    sh = planks(part); c, ax, az = frame_of(s); w, hgt, th = s['size']
    # Take 107 (deck.atBreak.standing): it leans as LOOK's broken timber at the deck's end does, about the deck's height, so that it stands where the
    # layout has it there; its top is snapped off aslant, over more columns. Without the key it is made as before.
    St = (SH['deck'].get('atBreak') or {}).get('standing')
    if St:
        lx, lz = St['leanOfHeight']; lean = Vector((lx, 1, lz)).normalized(); across = (ax - lean * ax.dot(lean)).normalized(); thick = lean.cross(across).normalized()
        mid = c + Vector((lx, 0, lz)) * (c.y - DECK_Y)
        plank(sh, mid + thick * (th / 2), lean, across, hgt, w, th, rng, ragged=0.03, ends=(0, -0.02), up=thick, jag=(0, SH['deck']['standingTornM']), nv=St['across'], slant=(0, St['slantM']), whole=True)
        print('STANDING', part, {'leanDeg': round(math.degrees(math.atan(math.hypot(lx, lz))), 2), 'topAsideM': [round(lx * (c.y + hgt / 2 - DECK_Y), 3), round(lz * (c.y + hgt / 2 - DECK_Y), 3)], 'slantM': St['slantM']})
        return
    lean = Vector((0.07, 1, -0.05)).normalized(); across = ax; thick = lean.cross(across).normalized()
    plank(sh, c + thick * (th / 2), lean, across, hgt, w, th, rng, ragged=0.03, ends=(0, -0.02), up=thick, jag=(0, SH['deck']['standingTornM']), nv=5)

def snapped_post(s, part, rng):
    sh = planks(part); c = Vector(s['centre']); r = s['size'][0] / 2; hgt = s['size'][1]; n = 12
    # Take 107 (deck.atBreak.snapped): each of the two leans its own way, about the middle of the layout's solid, so that it stays where the layout has
    # it (LOOK: the broken posts in the water before the deck's end lean). Without the key they stand as before.
    Sn = (SH['deck'].get('atBreak') or {}).get('snapped')
    for j, off in enumerate((Vector((0, 0, 0)), Vector((1.35, 0, 0.05)))):
        lx, lz = Sn['leanOfHeight'][j] if Sn else (0, 0)
        if Sn: print('SNAPPED POST', part, j, {'leanDeg': round(math.degrees(math.atan(math.hypot(lx, lz))), 2), 'topAsideM': [round(lx * (hgt / 2 + (0.25 if off.x else 0)), 3), round(lz * (hgt / 2 + (0.25 if off.x else 0)), 3)]})
        pts = [c + off + Vector((0.02 * nz(i * 0.4, off.x, 0), -hgt / 2 - 0.3 + (hgt + 0.3 + (0.25 if off.x else 0)) * i / n, 0.03 * i / n)) + Vector((lx, 0, lz)) * (-hgt / 2 - 0.3 + (hgt + 0.3 + (0.25 if off.x else 0)) * i / n) for i in range(n + 1)]
        tube(sh, pts, [r * (1.1 - 0.1 * i / n) for i in range(n + 1)], segs=10, tile=0.5, broken_end=SH['deck']['postTornM'], grain_along=True, end_sh=ends_of(sh))
        splinters(ends_of(sh) or sh, pts[-1], (pts[-1] - pts[-2]).normalized(), r, f"{s['name']}:top:{off.x}", of=SH['deck']['postSplinters'])

def dock_post(s, part, rng, about=None):
    """A post of a dock that stands whole (the lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 2: the landing's posts; its picture shows squared timbers, each taller
    than the deck, mossy, their tops worn): one squared timber of the deck's wood from under the bed to its top in the layout, never plumb and never square to the
    dock, its top a little torn. A post whose name says it leans, leans more. A post the shapes name (byName) has its own numbers over those of all of them: the near
    mooring post is made to the post of the landing's picture, measured there by code (the lead's note n2570, Dec 4, 2026, 4:38 PM MT, point 1)."""
    P = {**SH['dockPost'], **(SH['dockPost'].get('byName') or {}).get(s['name'], {})}; sh = planks(part, P.get('material') or 'dock-and-boardwalk-wood'); c = Vector(s['centre']); w, hgt, d = s['size']; g = rng.uniform(*P['girth']); thin = P['thinOfWide']
    y0, y1 = BED_Y - P['belowBedM'], c.y + hgt / 2 + rng.uniform(*P['topM'])
    a = rng.uniform(0, 2 * math.pi); lean = math.tan(math.radians(rng.uniform(*(P['leaningDeg'] if 'leaning' in s['name'].lower() else P['leanDeg']))))
    # Take 125 (leanWayDeg, by a post's name): the way a post leans, in plan (0: toward +x, 90: toward +z), where the picture shows it; the draw above is made all the same.
    if P.get('leanWayDeg') is not None: a = math.radians(P['leanWayDeg'])
    way = Vector((math.cos(a), 0, math.sin(a))); along = (Vector((0, 1, 0)) + way * lean).normalized()
    yaw = math.radians((s.get('turn_y_deg') or 0) + rng.uniform(*P['yawDeg'])); across = Vector((math.cos(yaw), 0, -math.sin(yaw)))
    across = (across - along * across.dot(along)).normalized(); thick = along.cross(across).normalized()
    # It leans about the deck's height, so that it stands where the layout has it there.
    mid = Vector((c.x, (y0 + y1) / 2, c.z)) + way * (lean * ((y0 + y1) / 2 - (DECK_Y if about is None else about)))
    # Take 117 (dockPost.worn, for the units it names): the post's long edges and the rim of its top are worn, from a stream of its own, so that no other draw of the post changes.
    Wn = P.get('worn'); Wn = dict(Wn, k=rng_for(part + ':worn').random() * 100) if Wn and part.split('.')[0] in Wn['units'] else None
    plank(sh, mid + thick * (d * g * thin / 2), along, across, (y1 - y0) / along.y, w * g, d * g * thin, rng, ragged=P['raggedM'], up=thick, jag=(0, rng.uniform(*P['topTornM'])), whole=True, moss=P.get('moss', 0.0), nu=Wn['cuts'] if Wn else P['cuts'], nv=P.get('across', 3), slant=(0, rng_for(s['name'] + ':slant').uniform(*P['topSlantM']) if P.get('topSlantM') else 0), worn=Wn)
    if P.get('faces'):
        # The post's four drawn faces, for what hangs on one (the lead's note n2610, Dec 4, 2026, 6:51 PM MT, point 5: the lantern's hook): the middle of each face
        # at the height of the solid's top, the way the face looks (out of the wood), and the way the post runs up, so that a place lower on a face is found along it.
        top = c.y + hgt / 2; on_axis = mid + along * ((top - mid.y) / along.y)
        FACES[part] = {'along': [round(v, 6) for v in along], 'topM': round(y1, 6), 'faces': [
            {'at': [round(v, 6) for v in on_axis + n * half], 'facing': [round(v, 6) for v in n]}
            for n, half in ((across, w * g / 2), (-across, w * g / 2), (thick, d * g * thin / 2), (-thick, d * g * thin / 2))]}
        print('FACES', part, json.dumps(FACES[part]))

def flat_boat(s, part, rng, floor_y):
    """The flat boat at its rest in the layout (the same note; its picture shows grey boards along its floor, sides that lean out, a square bow with a board across it
    to sit on): the floor's boards with their tops at the height the walker stands at, two sides of strakes out to the rim at the layout's width, a raked board
    across each end and a seat over it. The scene moves the whole file along the boat's line."""
    B = SH['flatBoat']; sh = planks(part); c, ax, az = frame_of(s); w, hgt, L = s['size']; up = Vector((0, 1, 0))
    f = math.radians(B['flareDeg']); r = math.radians(B['rakeDeg']); th = B['boardThickM']; rim = c.y + hgt / 2
    half = w / 2 - (rim - floor_y) * math.tan(f) - th / math.cos(f); n = B['floorBoards']; bw = 2 * half / n
    for i in range(n):
        plank(sh, Vector((c.x, floor_y - B['underFeetM'], c.z)) + ax * (-half + bw * (i + 0.5)), az, ax, L - 2 * th - 2 * (rim - floor_y) * math.tan(r), bw - B['seamM'], th, rng, ragged=B['raggedM'], nu=B['cuts'], nv=2)
    wide = hgt / math.cos(f); m = B['strakes']
    for sx in (-1, 1):
        out = (ax * (sx * math.cos(f)) - up * math.sin(f)).normalized(); rise = (up * math.cos(f) + ax * (sx * math.sin(f))).normalized()
        mid = c + ax * (sx * (w / 2 - hgt * math.tan(f) / 2))
        for k in range(m):
            plank(sh, mid + rise * (wide * ((k + 0.5) / m - 0.5)), az, rise, L + rng.uniform(-0.02, 0.02), wide / m - B['seamM'], th, rng, ragged=B['raggedM'], up=out, nu=B['cuts'], nv=2)
    for sz in (-1, 1):
        out = (az * (sz * math.cos(r)) - up * math.sin(r)).normalized(); rise = (up * math.cos(r) + az * (sz * math.sin(r))).normalized()
        plank(sh, c + az * (sz * (L / 2 - hgt * math.tan(r) / 2)), ax, rise, w - hgt * math.tan(f), hgt / math.cos(r), th, rng, ragged=B['raggedM'], up=out, nu=4, nv=3)
        plank(sh, Vector((c.x, rim + B['seatOverRimM'], c.z)) + az * (sz * (L / 2 - B['endSeatM'] / 2)), ax, az, w + B['seatOverhangM'], B['endSeatM'], th * B['seatThick'], rng, ragged=B['raggedM'], nu=6, nv=3)

def boat_dressing(s, part, rng, floor_y, toward):
    """What lies in the flat boat at the landing (the lead's note n2620, Dec 4, 2026, 7:54 PM MT, point 3: the bow, the thwart and the coil of rope in the walker's
    first view). The boat itself is the escape's one made file (the lead's note n2570: build no second boat); this file holds no board of the hull: a thwart across
    the boat near its bow end (the end toward `toward`, the dock), a coil of rope on the floor behind it, and the rope's loose end up over the thwart. It is made in
    the boat's box of the layout, at its rest; the scene moves it with the boat."""
    T = SH['boatDressing']; Th, R = T['thwart'], T['rope']; sh = planks(part); c, ax, az = frame_of(s); w, hgt, L = s['size']; up = Vector((0, 1, 0)); rim = c.y + hgt / 2
    bow = 1 if (Vector(toward) - c).dot(az) > 0 else -1
    at = c + az * (bow * (L / 2 - Th['fromBowM'])); seat = rim - Th['underRimM']
    plank(sh, Vector((at.x, seat, at.z)), ax, az, w * Th['ofWidth'], Th['wideM'], Th['thickM'], rng, ragged=Th['raggedM'], nu=6, nv=3)
    rope = shape(part, R['material']); rr = R['thickM'] / 2; m = R['turns'] * R['cuts']; ph = rng.uniform(0, 30)
    mid = c + az * (bow * (L / 2 - R['fromBowM'])) + ax * (w * R['asideOfWidth'])
    line = []
    for t in range(m + 1):
        a = ph + 2 * math.pi * t / R['cuts']; rad = R['radiusM'] * (1 + R['wobble'] * nz(ph, t * 0.21, 1.7)) - R['narrowM'] * t / m
        p = mid + (ax * math.cos(a) + az * math.sin(a)) * rad + ax * (rr * 1.5 * nz(t * 0.05, ph, 4.1))
        line.append(Vector((p.x, floor_y + rr + 2 * rr * R['stackOfRope'] * t / R['cuts'], p.z)))
    # The loose end: from the coil's top up to the thwart, over it, and a little down its bow side.
    last = line[-1]; over = Vector((at.x + (last - at).dot(ax) * 0.5, seat + Th['thickM'] / 2 + rr, at.z)) - az * (bow * Th['wideM'] * 0.3)
    for u in range(1, R['endCuts'] + 1):
        f = u / R['endCuts']; p = last.lerp(over, f); line.append(Vector((p.x, last.y + (over.y - last.y) * f ** 1.6, p.z)))
    line.append(over + az * (bow * Th['wideM'] * 0.6)); line.append(over + az * (bow * (Th['wideM'] * 0.8 + rr)) - up * (rr * 1.5)); line.append(line[-1] - up * R['hangM'] + ax * (rr * 0.8))
    tube(rope, line, [rr] * len(line), segs=R['segs'], tile=R['tileM'], grain_along=True, skin=R.get('skin'))
    pts = [p for shp in PARTS[part].values() for p in shp.v]; low = min(p[1] for p in pts); high = max(p[1] for p in pts)
    wide = max(abs((Vector(p) - c).dot(ax)) for p in pts); far = max(abs((Vector(p) - c).dot(az)) for p in pts)
    print('BOAT DRESSING', json.dumps({'part': part, 'bowIsToward': bow, 'rimM': round(rim, 4), 'floorM': floor_y, 'thwartFromBowM': Th['fromBowM'], 'coilFromBowM': R['fromBowM'],
                                      'lowestM': round(low, 4), 'highestM': round(high, 4), 'widestFromTheMiddleM': round(wide, 3), 'halfTheBoatsWidthM': w / 2, 'farthestAlongM': round(far, 3), 'halfTheBoatsLengthM': L / 2}))
    if low < floor_y - 0.002 or high > rim + T['overRimAtMostM'] or wide > w / 2 or far > L / 2: raise SystemExit(f'{part}: a thing in the boat lies out of the boat')

def sunken_plank(s, part, rng, deck_top=False):
    """A board that lies sunk beside a dock (the same note): one board of the deck's wood where the layout has it, long as the solid's longest side, a little askew and tipped, a torn end.
    deck_top: its top wears the moss and the wet of a deck board's top (the shapes' deck.topSkin). A board made under the water line gets no moss from the
    swamp's own mask; one that is lifted into sight afterwards then shows the wood's bare sheet (MEASURED Dec 5, 2026, 3:47 PM MT: red 0 at every corner)."""
    sh = planks(part); c, ax, az = frame_of(s); w, th, length = s['size']
    along, across = (az, ax) if length >= w else (ax, az); L, Wd = max(length, w), min(length, w)
    yaw = math.radians(rng.uniform(-6, 6)); al = (along * math.cos(yaw) + across * math.sin(yaw)).normalized(); ac = Vector((0, 1, 0)).cross(al).normalized()
    plank(sh, c + Vector((0, th / 2, 0)), al, ac, L, Wd, th, rng, ragged=0.02, sag=0.02, tilt=(math.radians(rng.uniform(-4, 4)), math.radians(rng.uniform(-6, 6))), whole=True, jag=(0, SH['deck']['standingTornM']), nv=4, top_skin=SH['deck']['topSkin'] if deck_top else None)

def pale_roots(s, part, rng):
    """Pale roots that lie under the water beside a dock (the lead's note n2550, Dec 4, 2026, 4:07 PM MT, point 5: the landing's pale roots out of their stand-in):
    a few long roots that run the length of the layout's solid, each wandering and thinning to its tip, with shorter roots forking from them; every point is held
    inside the solid, which is where the layout has them. They wear the look's surface for the temple tree's pale roots, which has no sheet in this folder."""
    # Take 115 (the walker's own view of the crossing, 3.6 m on from where he steps down, beside S03, Dec 6, 2026: the roots read as a raft of long straight grey
    # slats side by side): byUnit: a unit's own numbers over the common ones, so that the roots of another unit stay as they are.
    R = SH['paleRoots']; R = {**R, **(R.get('byUnit') or {}).get(part.split('.')[0], {})}
    sh = shape(part, R['material']); c, ax, az = frame_of(s); w, hgt, d = s['size']; up = Vector((0, 1, 0))
    along, across, L, W = (ax, az, w, d) if w >= d else (az, ax, d, w); Sw = R.get('sway')
    def held(p, r):
        q = p - c; lim = lambda v, half: max(-(half - r), min(half - r, v))
        # softHold (take 115): across the solid and in its height a point nears the solid's side and never lies along it (a root that was cut off straight
        # where it met the side lay flat and straight there); along the solid it is held as before. Still every point lies inside the solid.
        soft = (lambda v, half: (half - r) * math.tanh(v / (half - r)) if half - r > 1e-6 else 0.0) if R.get('softHold') else lim
        return c + along * lim(q.dot(along), L / 2) + across * soft(q.dot(across), W / 2) + up * soft(q.y, hgt / 2)
    def root(start, way, length, r0, cuts, main=False):
        k = rng.random() * 40; side = up.cross(way).normalized(); pts, rad = [], []; St = R.get('start') if main else None; ease = lambda v: v * v * (3 - 2 * v)
        # sway (take 115): a root bows aside in long curves and dips and rises along its length, each by its own draw; a short root bows less (fullAtOfSolid).
        sw = (rng.uniform(*Sw['M']) * min(1.0, length / (L * Sw['fullAtOfSolid'])), rng.uniform(*Sw['turns']), rng.uniform(0, 2 * math.pi), rng.uniform(*Sw['riseM']), rng.uniform(*Sw['riseTurns']), rng.uniform(0, 2 * math.pi)) if Sw else None
        for j in range(cuts + 1):
            t = j / cuts; r = r0 * (1 - (1 - R['tipOfBase']) * t)
            p = start + way * (length * t) + side * (R['wanderM'] * nz(k, t * R['bends'], 1.7)) + up * (R['riseM'] * nz(3.3, t * R['bends'], k))
            if sw: p = p + side * (sw[0] * math.sin(2 * math.pi * sw[1] * t + sw[2])) + up * (sw[3] * math.sin(2 * math.pi * sw[4] * t + sw[5]))
            # start (take 115, second run: the first run's thick roots began with a blunt cut end on the water): a long root begins thinner and lower, down in the
            # water, and comes up to its girth and its height within a share of its length.
            if St: e = ease(min(1.0, t / St['share'])); r *= St['thinOf'] + (1 - St['thinOf']) * e; p = p - up * (St['dipM'] * (1 - e))
            pts.append(held(p, r * (1 + R['lump']) + R['skinM'])); rad.append(r)
        tube(sh, pts, rad, segs=R['segs'], tile=R['tileM'], lump=R['lump'], grain_along=True)
        return pts, rad, side
    n = R['roots']
    for i in range(n):
        sgn = 1 if i % 2 == 0 else -1; r0 = rng.uniform(*R['radiusM'])
        start = c - along * (sgn * L / 2) + across * (W * ((i + 0.5 + rng.uniform(-R['strayOfStep'], R['strayOfStep'])) / n - 0.5)) + up * (hgt * rng.uniform(-0.25, 0.25))
        way = (along * sgn + across * rng.uniform(-R['skew'], R['skew'])).normalized()
        pts, rad, side = root(start, way, L * rng.uniform(*R['lengthOfSolid']), r0, R['cuts'], main=True)
        for _ in range(rng.randint(*R['forks'])):
            j = rng.randint(1, len(pts) - 3); a = math.radians(rng.uniform(*R['forkDeg'])) * rng.choice((-1, 1))
            root(pts[j], (way * math.cos(a) + side * math.sin(a)).normalized(), L * rng.uniform(*R['forkLengthOfSolid']), rad[j] * R['forkOfRoot'], max(4, R['cuts'] // 2))

def way_vines(s, part, rng):
    """Thick vines that close a way of another unit (the lead's note n2630, Dec 4, 2026, 8:10 PM MT, point 1: the causeway's thick vines out of their grey slab). A FIRST
    TAKE, WHOLE ONLY: stems of three girths that hang from the top of the layout's solid down to its foot, each wandering across and in depth and thinning to its foot,
    the thick ones with a strand wound round them, made as the boardwalk curtain's stems are (woody) and wearing their skin; every middle line is held inside the solid,
    which is where the layout has them. The cut piece (wayVines.cutOpen, Dec 9, 2026): at this function's end, a file of nodes as the boardwalk curtain's cut file is (take 164).
    Take 80: the heavy stems sweep across from the two sides and the lesser ones hang from them (shapes.json, wayVines.sweeps and its note)."""
    V = SH['wayVines']; sh = shape(part, V['material']); c, ax, az = frame_of(s); w, h, d = s['size']; up = Vector((0, 1, 0)); top = c.y + h / 2; made = {}
    def held(p, r):
        q = p - c; lim = lambda v, half: max(-max(half - r, 0.0), min(max(half - r, 0.0), v))
        return c + ax * lim(q.dot(ax), w / 2) + az * lim(q.dot(az), d / 2) + up * q.y
    def eased(p, r):
        # Take 85 (the two pairs of take 84: where a stem that bows aside over the solid's top comes down to that top it is drawn into the solid at once, a sharp
        # bend): over the top it is drawn in little by little, from holdEaseM over the top down to the top; at and under the top it is held as before.
        if p.y <= top: return held(p, r)
        e = V.get('holdEaseM', 0.0)
        return p.lerp(held(p, r), (lambda v: v * v * (3 - 2 * v))(1 - (p.y - top) / e)) if e and p.y < top + e else p
    # The stems' own skin over the curtain's (take 85: read deeper by the look along their whole length, so darker; the colour itself is the look's).
    stem_skin = {'skinOf': V['stemSkin']} if V.get('stemSkin') else {}
    # Every stem as it is made, in the order it is made, for the cut piece at this function's end: its middle line, its radii, what woody was told of it and,
    # of a stem that hangs from another, the line it hangs from and where. line_of: which stem each of `lines` is.
    made_stems = []; line_of = []
    def woody_(vsh, pts_, rad_, st_, ends_):
        woody(vsh, pts_, rad_, st_, ends_); made_stems.append({'pts': pts_, 'rad': rad_, 'st': st_, 'hung': None})
    # Take 80 (the pair of take 78 beside S04: a straight, even row that begins at a level top in mid air, light between its stems) and the lead's note n2690
    # (Dec 4, 2026, 9:38 PM MT, points 1 to 3: the stems may rise over the top of the layout's solid; they hang from something, drawn only; curves and uneven spacing):
    # a LIMB of the tree the shapes name reaches from its trunk out over the way, over the frame of the unit's test view; the heavy stems come down from it in curves,
    # at uneven places, and cross one another down to the paving; the lesser stems hang from the limb or from a heavy stem that passes over their place, and lean.
    # Under the solid's top every middle line is held inside the solid; over it nothing is held (no solid is there, none is added).
    lines = []; ups = []; Sw = V.get('sweeps'); Li = V.get('limb'); smooth = lambda v: v * v * (3 - 2 * v)
    def dense(pts_, rad_, by=5):
        # The line between its rings too, so that what hangs from it hangs at a place of its own, not at a ring.
        return ([pts_[i_].lerp(pts_[i_ + 1], f_ / by) for i_ in range(len(pts_) - 1) for f_ in range(by)] + [pts_[-1]], [rad_[i_] + (rad_[i_ + 1] - rad_[i_]) * f_ / by for i_ in range(len(pts_) - 1) for f_ in range(by)] + [rad_[-1]])
    if Li:
        tree = next(t for a_ in LAY['areas'] for t in a_['solids'] if t['name'] == Li['tree']); tc = Vector(tree['centre']); key = f"{part}:way-vine:limb"; r = rng_for(key); k = r.random() * 40
        y0 = c.y - h / 2 + Li['fromTrunkOverPavingM']; y1 = c.y - h / 2 + Li['overWayOverPavingM']; to = (c - tc); to.y = 0; reach = to.length + w / 2 + Li['pastWayM']; to.normalize()
        x_end = c + ax * (w / 2 + Li['pastWayM']) * (1 if to.dot(ax) > 0 else -1); start = tc + to * (tree['size'][0] / 2 * Li['inTrunk']); pts, rad = [], []
        for j in range(Li['cuts'] + 1):
            t = j / Li['cuts']; p = start.lerp(x_end, t); q = smooth(min(1.0, t / Li['turnsInBy']))
            p = p + az * ((c - start).dot(az) * (q - t)); p.y = y0 + (y1 - y0) * q - Li['droopM'] * t * t + Li['wanderM'] * math.sin(math.pi * t) * nz(k, t * Li['bends'], 0.7)
            pts.append(p); rad.append(Li['radiusM'][0] + (Li['radiusM'][1] - Li['radiusM'][0]) * t)
        woody_(sh, pts, rad, {'key': key, 'bark': True, 'segs': Li['segs'], 'twin': 0.0, 'twinAt': 0.0, 'twinTurnsPerM': 1.0, **({'skinOf': Li['skinOf']} if Li.get('skinOf') else {})}, None)
        limb = dense(pts, rad); made['limb'] = 1; ups.append((key, pts, rad))
        for f_ in Li.get('forks') or []:
            # Take 81 (the lead's note n2720, Dec 4, 2026, 10:06 PM MT, point 2: a grown limb, thick at the trunk, tapering, bent, forked, mossed, its end lost in
            # the leaves): a fork leaves the limb at a share of its length and rises aside into the leaves, thinner than the limb is there.
            j0 = round(f_['at'] * Li['cuts']); kf = f"{key}:fork:{j0}"; rf = rng_for(kf); kk = rf.random() * 40; dir_ = (pts[min(j0 + 1, len(pts) - 1)] - pts[j0 - 1]).normalized(); fp, fr = [], []
            for q_ in range(f_['cuts'] + 1):
                t = q_ / f_['cuts']; p = pts[j0] + dir_ * (f_['lengthM'] * t * f_['along']) + az * (f_['asideM'] * smooth(t)) + up * (f_['riseM'] * t ** 1.4) + ax * (f_['wanderM'] * math.sin(math.pi * t) * nz(kk, t * 2, 0.4))
                fp.append(p); fr.append(rad[j0] * f_['girth'] * (1 - 0.75 * t))
            woody_(sh, fp, fr, {'key': kf, 'bark': True, 'segs': Li['segs'], 'twin': 0.0, 'twinAt': 0.0, 'twinTurnsPerM': 1.0, **({'skinOf': Li['skinOf']} if Li.get('skinOf') else {})}, None)
            ups.append((kf, fp, fr)); made['fork'] = made.get('fork', 0) + 1
        print('WAY VINES LIMB', json.dumps({'tree': Li['tree'], 'fromY': round(pts[0].y, 3), 'overWayY': [round(min(p_.y for p_ in pts if abs((p_ - c).dot(ax)) <= w / 2), 3), round(max(p_.y for p_ in pts if abs((p_ - c).dot(ax)) <= w / 2), 3)], 'lengthM': round(sum((pts[i_ + 1] - pts[i_]).length for i_ in range(len(pts) - 1)), 2), 'solidTopY': top}))
    def on_limb(x):
        pts_, rad_ = limb; j_ = min(range(len(pts_)), key=lambda q: abs((pts_[q] - c).dot(ax) - x)); return pts_[j_] - up * (rad_[j_] * V['hangsUnder'])
    for i in range(Sw['count'] if Sw else 0):
        side = -1 if i % 2 == 0 else 1; key = f"{part}:way-vine:sweep:{i}"; r = rng_for(key); r0 = r.uniform(*Sw['radiusM']); k = r.random() * 40
        twin = r.uniform(*Sw['twin']) if r.random() < Sw['twinShare'] else 0.0; fall = r.uniform(*Sw['fall']); n = Sw['cuts']
        if Li:
            # From the limb, at a place of its own across the way; its foot at another: the first two stand at the two sides, so that the way is closed from side to side.
            # Take 86 (the pair of take 85 beside S04: the heavy stems cross the whole way and one another, a lattice; the picture's vines hang, in long loose
            # bows): footWithinM: a heavy stem's foot stands no farther than this across the way from where it leaves the limb, and the first two leave the limb
            # over their own side; its bow aside stays. Without the key, as before: a foot anywhere across the way.
            fw = Sw.get('footWithinM')
            A = on_limb((side * r.uniform(0.2, 0.5) if fw and i < 2 else r.uniform(-0.5, 0.5)) * w); xs = (A - c).dot(ax); zs = (A - c).dot(az); ys = A.y
            xe = side * (w / 2 - r0 * 2) if i < 2 else (max(-w / 2, min(w / 2, xs + r.uniform(-1, 1) * fw)) if fw else r.uniform(-0.5, 0.5) * w)
        else:
            xs = side * w / 2; xe = side * w * (0.5 - r.uniform(*Sw['footAcross'])); zs = r.uniform(-1, 1) * d / 2; ys = top - h * (0.0 if i < 2 else r.uniform(*Sw['fromTopOfHigh']))
        z1 = r.uniform(-1, 1) * d / 2; bow = r.uniform(*Sw['bowM']) * r.choice((-1, 1)); pts, rad = [], []
        for j in range(n + 1):
            t = j / n; rr = r0 * (1 - (1 - Sw['tipOfBase']) * t); env = math.sin(math.pi * t)
            p = c + ax * (xs + (xe - xs) * smooth(t) + math.sin(math.pi * t ** Sw.get('bowAt', 1.0)) * bow + env * Sw['wanderM'] * nz(k, t * Sw['bends'], 0.3)) + az * (zs + (z1 - zs) * smooth(t) + V['depthWanderM'] * env * nz(1.9, t * Sw['bends'], k)); p.y = ys - (ys - (top - h)) * t ** fall
            pts.append(eased(p, rr * (1 + 2 * twin) + V['skinM'])); rad.append(rr)
        woody_(sh, pts, rad, {'key': key, 'bark': True, 'segs': Sw['segs'], 'twin': twin, 'twinAt': r.uniform(0, 6.28), 'twinTurnsPerM': r.uniform(*V['twinTurnsPerM']), **stem_skin}, None)
        lines.append(dense(pts, rad)); line_of.append(len(made_stems) - 1); made['sweep'] = made.get('sweep', 0) + 1; ups.append((key, pts, rad))
    Sg = V.get('swags') if Li else None
    for i in range(Sg['count'] if Sg else 0):
        # Take 81 (the pair of take 80 beside S04: near-straight leaning stems; the picture's hang in long loose bows): a long loose bow, both its ends on the limb,
        # the vine sagging between them to a depth of its own under it; under the solid's top it is held in the solid as every stem is.
        key = f"{part}:way-vine:swag:{i}"; r = rng_for(key); r0 = r.uniform(*Sg['radiusM']); k = r.random() * 40; x1 = r.uniform(-0.5, 0.5) * w; span = r.uniform(*Sg['spanM']) * (-1 if x1 > 0 else 1)
        A = on_limb(x1); B = on_limb(max(-w / 2, min(w / 2, x1 + span))); sag = r.uniform(*Sg['sagM']); zb = r.uniform(-1, 1) * d / 2; n = Sg['cuts']; pts, rad = [], []
        for j in range(n + 1):
            t = j / n; p = A.lerp(B, t); env = 4 * t * (1 - t)
            p = p + az * ((zb - (p - c).dot(az)) * env) + ax * (Sg['wanderM'] * env * nz(k, t * Sg['bends'], 0.3)); p.y = A.y + (B.y - A.y) * t - sag * env
            pts.append(eased(p, r0 + V['skinM'])); rad.append(r0)
        woody_(sh, pts, rad, {'key': key, 'bark': True, 'segs': Sg['segs'], 'twin': 0.0, 'twinAt': 0.0, 'twinTurnsPerM': 1.0, **stem_skin}, None)
        lines.append(dense(pts, rad)); line_of.append(len(made_stems) - 1); made['swag'] = made.get('swag', 0) + 1; ups.append((key, pts, rad))
    if Li: lines.append(limb); line_of.append(0)
    for cls in V['classes']:
        for i in range(cls['count']):
            key = f"{part}:way-vine:{cls['name']}:{i}"; r = rng_for(key); r0 = r.uniform(*cls['radiusM']); k = r.random() * 40
            twin = r.uniform(*cls['twin']) if cls.get('twin') and r.random() < cls['twinShare'] else 0.0
            x = (r.uniform(-0.5, 0.5) if cls.get('uneven') else (i + r.uniform(0.15, 0.85)) / cls['count'] - 0.5) * w; z0 = r.uniform(-1, 1) * d / 2; lean = r.uniform(-1, 1) * cls['leanM']; y0 = top; hung = None; pts, rad = [], []
            if lines and cls.get('hangs'):
                # From under the sweep that passes over its place: one of those that do, by its own stream; never from one that is as low as hangMinM over the paving there.
                for li_, (pts_, rad_) in enumerate(lines):
                    j_ = min(range(2, len(pts_) - 2), key=lambda q: abs((pts_[q] - c).dot(ax) - x)); score = abs((pts_[j_] - c).dot(ax) - x) + r.random() * V['hangPickM']
                    if pts_[j_].y - (top - h) < V['hangMinM']: score += 1e3
                    if hung is None or score < hung[0]: hung = (score, pts_[j_], rad_[j_], li_, j_)
                a = hung[1] - up * (hung[2] * V['hangsUnder']); x = (a - c).dot(ax); z0 = (a - c).dot(az); y0 = a.y
            n = max(6, min(V.get('cutsAtMost', 10 ** 6), round(V['cuts'] * (y0 - (top - h)) / h)))
            for j in range(n + 1):
                t = j / n; rr = r0 * (1 - (1 - cls['tipOfBase']) * t); env = min(1.0, 3 * t) if hung else 1.0
                p = c + ax * (x + env * (lean * t + cls['wanderM'] * nz(k, t * cls['bends'], 0.3))) + az * (z0 + env * V['depthWanderM'] * nz(1.9, t * cls['bends'], k)); p.y = y0 - (y0 - (top - h)) * t
                pts.append(eased(p, rr * (1 + 2 * twin) + V['skinM'])); rad.append(rr)
            woody_(sh, pts, rad, {'key': key, 'bark': True, 'segs': cls['segs'], 'twin': twin, 'twinAt': r.uniform(0, 6.28), 'twinTurnsPerM': r.uniform(*V['twinTurnsPerM']), **stem_skin}, None)
            made[cls['name']] = made.get(cls['name'], 0) + 1; made_stems[-1]['hung'] = hung
    Lv = V.get('leaves') if Li else None
    if Lv:
        # Take 81 (the lead's note n2720, point 2: "the leaves, not a 10 m limb. Carry the stems up into leaves over the way: a mass of leaves that also closes the top
        # of the view there"): crown masses of the canopy's leaf, made as the canopy's crowns are, about the limb over the way and to both its sides, none of them
        # lower than clearM over the top of the layout's solid (drawn only: no solid is there, none is added); under them and along every stem, fork and limb over
        # that top, sprigs of the vine's leaf, as the boardwalk curtain's stems wear them.
        # Take 91 (the lead's note n3010, point 5: "flat dark triangles against the sky" in the look view): from the boardwalk the masses are seen from their
        # side, 25 to 32 m off, where no fringe hangs: balls of 80 faces pushed about by noise, whose edge stands against the bright haze in straight lengths
        # with sharp corners (MEASURED: with the masses hidden the frame shows leaves alone; with the sprigs hidden, dark flat slabs). massOf: the ball is made
        # at this share of its radius, about the same middle, a dark heart inside the leaves and no longer their edge; rough: how far the noise pushes it (less:
        # a rounder lump, no spike); massSteps: how fine the ball is cut; shell: lines of sprigs round each mass at its whole radius, at every height, so that
        # its edge is leaves. The shell draws from a source of its own: the masses stand where they stood.
        csh = shape(part, Lv['material']); lsh = shape(part, SH['curtain']['leafMaterial']); V2, F2 = ico(Lv.get('massSteps', 2)); r = rng_for(f"{part}:way-vine:leaves"); lp, _lr = limb; floor = top + Lv['clearM']; low = 1e9; hi_ = -1e9
        Sl = Lv.get('shell'); rs = rng_for(f"{part}:way-vine:shell")
        over = [p_ for p_ in lp if abs((p_ - c).dot(ax)) <= w / 2 + Lv['pastWayM']]; keep = lambda q_: min(v_[1] for v_ in q_) > top + Lv['sprigClearM']
        floor0 = floor
        for i in range(Lv['count']):
            a = over[r.randrange(len(over))]; R = r.uniform(*Lv['radiusM']); k = r.random() * 100
            # Take 95 (the lead's note n3043 of Dec 5, 2026, 3:31 PM MT, point d: "thin the vines' leaf masses, break their under-edge, lift them off the two
            # great heads, the middle open"): underM: each mass has a floor of its own, the masses' floor raised by a height drawn from this span (a source of
            # its own, so that the masses stand where they stood along the limb). With one floor for all, the masses that the open way pushed down and aside
            # lay on it side by side: two slabs with one straight under-edge, low on the heads at the way's two sides. All that follows reads `floor` as this
            # mass's own.
            floor = floor0 + (rng_for(f"{part}:way-vine:under:{i}").uniform(*Lv['underM']) if Lv.get('underM') else 0.0)
            m = a + az * r.uniform(*Lv['depthM']) + ax * (r.uniform(-1, 1) * Lv['asideM']); m.y = max(a.y + r.uniform(*Lv['aboutLimbM']), floor + R * Lv['squash'] * Lv.get('liftedBy', 0.0)); out = []
            # Take 92 (the lead's note n3030, point 4, the boardwalk's canopy; the pair LOOK beside the frame of take 91: the leaves are one flat roof that
            # stands before the temple's top and its roof tree): openOverWay: a mass whose middle lies within withinM of the way's middle line reaches no
            # higher than topOverFloorM over the masses' floor (it is made flatter, and lies on the floor); from there out to withinM + easeM the height it
            # may reach grows to what it had. Seen from the boardwalk the leaves then hang thin over the way and thick to its two sides; from the causeway's
            # view, whose top lies lower, they close the top as before. sq, fw: this mass's own squash and its own share of floorWanderM.
            # Take 93: topOverFloorM is a span, and each mass draws its own height from it (a source of its own, so that the masses stand where they stood):
            # with one height for all, take 92's leaves over the way were one flat bar.
            # Take 94 (the lead's note n3040 of Dec 5, 2026, 1:16 PM MT: the leaves over the causeway's middle open, yes; run 1:36 PM MT):
            # gapOverWay: a mass whose edge would come nearer than halfM to the way's middle line is moved aside, to the side it leans to, until ofRadius of its
            # radius stands halfM off that line, so that the sky stays open over the way's middle and the leaves stand at its two sides. Nothing is drawn from
            # a source for it: the masses keep their sizes and their order.
            Gp = Lv.get('gapOverWay')
            if Gp:
                off_ = (m - c).dot(ax); need_ = Gp['halfM'] + R * Gp['ofRadius']
                if abs(off_) < need_: m = m + ax * ((need_ if off_ >= 0 else -need_) - off_)
            sq = Lv['squash']; fw = Lv['floorWanderM']; Ow = Lv.get('openOverWay'); ro = rng_for(f"{part}:way-vine:open:{i}")
            if Ow:
                t_o = min(1.0, max(0.0, (abs((m - c).dot(ax)) - Ow['withinM']) / Ow['easeM'])); cap = floor + ro.uniform(*Ow['topOverFloorM']) + t_o * t_o * Ow['riseM']
                if m.y + R * sq > cap:
                    m.y = max(min(m.y, cap - R * sq), floor + R * sq * Lv.get('liftedBy', 0.0))
                    if m.y + R * sq > cap: sq = max(Ow['squashAtLeast'], (cap - floor) / (2 * R)); m.y = floor + R * sq; fw = fw * Ow['floorWanderOf']
            for v in V2:
                g = (1 + Lv['rough'] * fbm(v[0] * 1.6 + k, v[1] * 1.6, v[2] * 1.6, 3)) * Lv.get('massOf', 1.0); x_, z_ = m.x + v[0] * R * g, m.z - v[1] * R * g
                out.append((x_, max(m.y + v[2] * R * g * sq, floor + fw * (1 + nz(x_ * 1.3, k, z_ * 1.3))), z_))
            csh.tris(out, [f[::-1] for f in F2], [(0.5 + math.atan2(v[1], v[0]) / (2 * math.pi), 0.5 + v[2] / 2) for v in V2], [(0, 0, 0)] * len(V2)); made['leafMass'] = made.get('leafMass', 0) + 1
            low = min(low, min(q_[1] for q_ in out)); hi_ = max(hi_, max(q_[1] for q_ in out))
            for q in range(Lv['fringes']):
                # A fringe under the mass: a line across its underside, a little under it, in full leaf.
                ang = r.uniform(0, math.pi); dirf = ax * math.cos(ang) + az * math.sin(ang); yb = max(m.y - R * sq * r.uniform(0.5, 0.95), floor) + r.uniform(0.0, 0.15); zf = r.uniform(-0.6, 0.6) * R
                fpts = [Vector((m.x, yb, m.z)) + dirf * (R * 0.85 * (2 * j_ / 10 - 1)) + dirf.cross(up) * zf + up * (0.12 * nz(k + q, j_ * 0.4, 0.2)) for j_ in range(11)]
                leaves(lsh, fpts, [0.0] * 11, {'leafy': Lv['fringeLeafy'], 'sprigScale': Lv['fringeSprigScale'], 'key': f"{part}:way-vine:fringe:{i}:{q}"}, keep=keep)
            for q in range(Sl['lines'] if Sl else 0):
                # A line of the shell: an arc round the mass at one height of it, a little outside its skin, in full leaf.
                t_ = rs.uniform(*Sl['heights']); rho = R * math.sqrt(max(0.0, 1 - t_ * t_)) * Sl['out']; a0 = rs.uniform(0, 2 * math.pi); arc = rs.uniform(*Sl['arcRad']); ks = rs.random() * 100
                spts = [Vector((m.x + rho * math.cos(a0 + arc * j_ / 10), max(m.y + t_ * R * sq * Sl['out'], floor) + 0.1 * nz(ks, j_ * 0.4, 0.7), m.z + rho * math.sin(a0 + arc * j_ / 10))) for j_ in range(11)]
                leaves(lsh, spts, [0.0] * 11, {'leafy': Sl['leafy'], 'sprigScale': Sl['sprigScale'], 'key': f"{part}:way-vine:shell:{i}:{q}"}, keep=keep)
        for key_, pts_, rad_ in ups: leaves(lsh, pts_, rad_, {'leafy': Lv['stemLeafy'], 'sprigScale': Lv['stemSprigScale'], 'key': key_}, keep=keep)
        print('WAY VINES LEAVES', json.dumps({'masses': made.get('leafMass', 0), 'lowestOverPavingM': round(low - (top - h), 3), 'highestOverPavingM': round(hi_ - (top - h), 3), 'solidTopOverPavingM': h, 'sprigTriangles': len(lsh.f), 'massTriangles': len(csh.f)}))
    Co = V.get('cutOpen')
    if Co:
        # THE CUT PIECE (the lead's word of Dec 9, 2026, 2:05 PM MT, and his ruling of 2:28 PM MT: with the fall; the deputy's notes n3517, n3540 and n3545):
        # a file of its own beside the whole one. Take 163 made it at rest, in one shape; take 164 makes it a file of nodes, as the boardwalk curtain's cut
        # file is, so that the page lets the lengths fall by the ticks of the unit's slot (src/scenes/boardwalk/moves.ts reads the rows).
        # kit/02-SUBJECT.md, line 97: "Cut through with machete swings; cut pieces fall and float"; line 229: "Cut pieces fall, and float where there is
        # water"; line 63: "in the picture vines hang at both sides and do not close it" (S04). The same stems from the same streams: the limb, its forks,
        # the leaves (all of them over the solid's top) and every stem that hangs clear of the way stand as in the whole piece. A stem is cut where its middle
        # line passes through the opening: nearer than halfM (and up to halfMoreM more, each stem its own) across from the way's middle line, and lower than
        # a height of its own out of cutOverPavingM over the paving. What still hangs from the limb, or from a stem at a place that still hangs, stays, its
        # end torn and of the curtain's cut wood: the node `still`, which does not move. Everything else of the stem is cut into lengths out of lengthM, each
        # a node `length-NN`: made where it hung (so the fall begins in the whole vines' own place), it drops on its lowest point (the curtain's gravity and
        # shares of the fall's time, its start out of startShare) and topples to its rest: lying as flat as it can (it is stiff: it keeps the bow it hung
        # in) on the paving, near where it hung (within spreadM across of it, its middle no farther than withinHalfM from the way's middle line and up to
        # alongM before or behind the vines, no point of it farther than edgeHalfM across: the kerbs), turned its own way, at the place out of `tries` that
        # lies farthest from the lengths laid before it. onWater (take 168; before it a count, 0 in the takes laid): the lengths the stroke of the cut meets
        # in the take go where the tip's speed carries them: over the kerb of the side the tip flies to and onto the water beside the deck, half sunk
        # (sunkOfRadius), where the layout has water (clear of the kerbs and of the wings of the head platforms), or, stopped by the paving, along it.
        # The cut piece draws from streams of its own and is made after the whole piece is whole, so the whole piece is made as before.
        unit_ = part.split('.', 1)[0]; cut = f'{part}#cut'; still = f'{cut}@still'; NODES[still] = {'node': 'still', 'pivot': Vector((0, 0, 0)), 'p': Vector((0, 0, 0)), 'q': Quaternion()}
        bsh = shape(still, V['material']); ends = shape(still, SH['curtain']['cutEndMaterial']); paving = top - h; laid = []; kept = {}; pieces = []
        Mv = SH['curtain']['moves']; fall_s = CFG['units'][unit_]['build']['cut']['fallSeconds']; Ow = Co['onWater']
        there = next(a_ for a_ in LAY['areas'] if a_.get('unit') == unit_); water = there.get('water_level_y', LAY.get('water_level_y'))
        kerbs = [t_ for t_ in there['solids'] if t_['name'] in Ow['kerbs']]; wings = [t_ for t_ in there['solids'] if t_['name'] in Ow['wings']]
        if len(kerbs) != len(Ow['kerbs']) or len(wings) != len(Ow['wings']) or water is None: raise SystemExit(f'{unit_}: the kerbs, the wings or the water of wayVines.cutOpen.onWater are not in the layout')
        kerb_out = max(abs((Vector(t_['centre']) - c).dot(ax)) + t_['size'][0] / 2 for t_ in kerbs); kerb_top = max(t_['centre'][1] + t_['size'][1] / 2 for t_ in kerbs)
        # Where a wing stands, in the solid's frame: from how far across, and between which places along the way.
        wing_at = [((Vector(t_['centre']) - c).dot(ax), t_['size'][0] / 2, (Vector(t_['centre']) - c).dot(az), t_['size'][2] / 2) for t_ in wings]
        tally = {'whole': 0, 'stubs': 0, 'lengths': 0, 'onWater': 0, 'lyingM': 0.0, 'shortestM': 1e9, 'longestM': 0.0, 'highestRestM': 0.0, 'lowestDownM': 1e9}
        for mat_, shp_ in list(PARTS[part].items()):
            if mat_ == V['material']: continue
            t_ = shape(still, mat_); t_.v, t_.f, t_.uv, t_.col = list(shp_.v), list(shp_.f), list(shp_.uv), list(shp_.col)
        torn_at = lambda m_, q_: m_['rad'][q_] * torn_of(m_['rad'][q_], m_['st'].get('fibres'))
        def lay(k_, m_, a_, b_, met_):
            """One length of a stem, from its point a_ to its point b_: a node made where it hung, with its rest and its fall. met_: None, or the tick at which
            the stroke of the cut met it and the tip's speed across the way then (take 168)."""
            pts_, rad_, st_ = m_['pts'], m_['rad'], m_['st']; n_ = len(pts_) - 1; own = f'{cut}@length-{k_:02d}'; r_ = rng_for(f"{st_['key']}:cut:lay:{a_}:{b_}")
            nsh = shape(own, V['material']); nends = shape(own, SH['curtain']['cutEndMaterial'])
            woody(nsh, pts_, rad_, st_, nends, torn=(torn_at(m_, b_) if b_ < n_ else 0.0), torn_start=torn_at(m_, a_), only=(a_, b_))
            # Take 167 (take 166: a length that hung in a bow went 0.237 m under the paving on its way down, standing and turning on its lower end): it stands
            # and turns on its lowest point, which for a length that hung in a bow lies between its ends.
            lo_end, hi_end = (b_, a_) if pts_[b_].y <= pts_[a_].y else (a_, b_)
            fi = min(range(b_ - a_ + 1), key=lambda q_: pts_[a_ + q_].y - rad_[a_ + q_] * (1 + 2 * st_['twin'])); foot = pts_[a_ + fi].copy()
            local = [p_ - foot for p_ in pts_[a_:b_ + 1]]; lr = [rad_[q_] * (1 + 2 * st_['twin']) for q_ in range(a_, b_ + 1)]; girth = max(lr)
            chord = pts_[hi_end] - pts_[lo_end]; long_ = sum((pts_[q_ + 1] - pts_[q_]).length for q_ in range(a_, b_))
            mid = sum((p_ - c).dot(ax) for p_ in pts_[a_:b_ + 1]) / len(local); side = 1.0 if mid >= 0 else -1.0
            # Take 168: a length the stroke of the cut met leaves with the tip's speed across the way and falls by the curtain's gravity. It is over the kerb of
            # the side it flies to if its lowest point, when that passes the kerb's outer face (its own girth and clearM beyond it), is still higher than the
            # kerb's top by its girth and clearM; then it comes down on the water where that speed carries its middle until its lowest point is at the water's
            # level. Otherwise the paving stops it, as far across as the speed carries it until its lowest point is on the paving (never past withinHalfM).
            wet_ = False; mid_c = mid; over = None; midz = sum((p_ - c).dot(az) for p_ in pts_[a_:b_ + 1]) / len(local); grav = Mv['gravityMps2']
            if met_ is not None and abs(met_[1]) > 1e-6:
                vx = met_[1]; fly = 1.0 if vx > 0 else -1.0; t_k = (kerb_out + girth + Ow['clearM'] - fly * (foot - c).dot(ax)) / abs(vx); y_k = foot.y - grav * t_k * t_k / 2
                if y_k >= kerb_top + girth + Ow['clearM']:
                    wet_ = True; side = fly; over = (t_k, y_k, mid + vx * math.sqrt(2 * max(0.0, foot.y - water) / grav))
                else: mid_c = mid + vx * math.sqrt(2 * max(0.0, foot.y - paving) / grav)
            def short(q_):
                s_ = q_.copy()
                if s_.w < 0: s_.negate()
                return s_
            def down(q_, lo_):
                """The lowest its skin comes over the paving on its way from standing on its lower end to its rest, as the page turns it
                (src/scenes/boardwalk/moves.ts, poseOfNode: the place by s(2 - s), the turn by s * s of its angle, the short way round). A length for the water: 0."""
                if wet_: return 0.0
                axis_, angle_ = short(q_).to_axis_angle(); y0 = min(foot.y, paving + lr[fi]); y1 = paving + Co['overPavingM'] - lo_
                return min(y0 + (y1 - y0) * t_ * (2 - t_) + min((Quaternion(axis_, angle_ * t_ * t_) @ p_).y - g_ for p_, g_ in zip(local, lr)) for t_ in (u_ / 12 for u_ in range(13))) - paving
            def turned(th, x0, z0):
                """Laid along the heading th with its middle at x0 across and z0 along: the turn (rolled about the heading until it lies as flat as it can),
                how low its skin reaches under its lower end, and where its points lie across and along."""
                h_ = ax * math.cos(th) + az * math.sin(th); align = chord.normalized().rotation_difference(h_); rolls = []
                for j_ in range(24):
                    q_ = Quaternion(h_, 2 * math.pi * j_ / 24) @ align; ys = [(q_ @ p_).y for p_ in local]
                    lo_ = min(y_ - g_ for y_, g_ in zip(ys, lr)); hi_ = max(y_ + g_ for y_, g_ in zip(ys, lr)); rolls.append((hi_ - lo_, q_, lo_))
                # Take 166 (take 165: a length went up to 0.216 m under the paving while it toppled, found by tests/scenes/causeway-vines.test.ts): a bowed
                # length lies flat two ways round, and the longer way round swings it through the paving. Of the rolls at which it lies as flat as the flattest
                # (to flatWithinM), the one on whose way down its skin stays highest over the paving, then the one with the least turn.
                least = min(o_[0] for o_ in rolls); near_ = [(o_, down(o_[1], o_[2])) for o_ in rolls if o_[0] <= least + Co['flatWithinM']]
                best_, dip_ = min(near_, key=lambda o_: (-round(min(0.0, o_[1]), 3), short(o_[0][1]).angle))
                _, q_, lo_ = best_; flat = [((q_ @ p_).dot(ax), (q_ @ p_).dot(az)) for p_ in local]
                mx = sum(o_[0] for o_ in flat) / len(flat); mz = sum(o_[1] for o_ in flat) / len(flat)
                return q_, lo_, [(o_[0] - mx + x0, o_[1] - mz + z0) for o_ in flat], best_[0], dip_
            def fits(flat):
                if not wet_: return max(abs(o_[0]) for o_ in flat) <= Co['edgeHalfM']
                if min(side * o_[0] for o_ in flat) - girth < kerb_out + Ow['clearM']: return False
                # Not where a wing of a head platform stands: there is no water there.
                return not any(abs(o_[0] - wx) < wh + girth + Ow['clearM'] and abs(o_[1] - wz) < wd + girth + Ow['clearM'] for o_ in flat for wx, wh, wz, wd in wing_at)
            best = None
            for _try in range(Co['tries'] * (4 if wet_ else 1)):
                # On the water: where the throw carries its middle, across; along, where it hung; turned its own way.
                if wet_: got = turned(r_.uniform(0, 2 * math.pi), over[2], midz)
                else: got = turned(r_.uniform(0, 2 * math.pi), max(-Co['withinHalfM'], min(Co['withinHalfM'], mid_c + r_.uniform(-1, 1) * Co['spreadM'])), r_.uniform(-1, 1) * Co['alongM'])
                if not fits(got[2]): continue
                score = min((math.hypot(o_[0] - g_[0], o_[1] - g_[1]) for o_ in got[2] for g_ in laid), default=1e9)
                if best is None or score > best[0]: best = (score, got)
            if best is None and wet_:
                # No room on the water where the throw ends (a wing of a head platform stands there, at every turn tried): said in the log, and it lies on the
                # paving, as far across as the kerb lets it.
                print('WAY VINES NO ROOM ON THE WATER', f'length-{k_:02d}', 'thrownToAcrossM', round(over[2], 2), 'alongM', round(midz, 2))
                wet_ = False; mid_c = fly * Co['withinHalfM']; side = 1.0 if mid >= 0 else -1.0
                for _try in range(Co['tries']):
                    got = turned(r_.uniform(0, 2 * math.pi), max(-Co['withinHalfM'], min(Co['withinHalfM'], mid_c + r_.uniform(-1, 1) * Co['spreadM'])), r_.uniform(-1, 1) * Co['alongM'])
                    if not fits(got[2]): continue
                    score = min((math.hypot(o_[0] - g_[0], o_[1] - g_[1]) for o_ in got[2] for g_ in laid), default=1e9)
                    if best is None or score > best[0]: best = (score, got)
            # No room found at any turn: along the way, under where it hung.
            q_, lo_, flat, tall, dip_ = best[1] if best else turned(math.pi / 2, max(-Co['withinHalfM'], min(Co['withinHalfM'], mid_c)), 0.0)
            base = (water - Ow['sunkOfRadius'] * girth) if wet_ else (paving + Co['overPavingM'])
            rest = c + ax * flat[fi][0] + az * flat[fi][1]; rest.y = base - lo_
            if wet_:
                # Over the kerb of its side, where the throw has its lowest point when that passes the kerb's outer face, then down to the water.
                drop = foot + ax * (side * (kerb_out + girth + Ow['clearM']) - (foot - c).dot(ax)); drop.y = over[1]
            else: drop = Vector((foot.x, min(foot.y, paving + lr[fi]), foot.z))
            share = max(Mv['dropShare'][0], min(Mv['dropShare'][1], (over[0] if wet_ else math.sqrt(2 * max(0.0, foot.y - drop.y) / Mv['gravityMps2'])) / fall_s))
            # A length the stroke met begins to fall at the tick the stroke met it; every other, at a share of its own out of startShare, as before.
            starts = round(r_.uniform(*Co['startShare']), 3)
            if met_ is not None: starts = round(max(0, met_[0] - Bl['cutTick']) / (fall_s * Bl['tickHz']), 3)
            NODES[own] = {'node': f'length-{k_:02d}', 'pivot': foot, 'p': rest, 'q': q_,
                          'moves': {'kind': 'fall', 'startShare': starts, 'dropShare': round(share, 3), 'from': [round(v_, 4) for v_ in foot], 'drop': [round(v_, 4) for v_ in drop]}}
            laid.extend(flat); tally['lengths'] += 1; tally['onWater'] += 1 if wet_ else 0; tally['lyingM'] += long_; tally['shortestM'] = min(tally['shortestM'], long_); tally['longestM'] = max(tally['longestM'], long_)
            if not wet_: tally['highestRestM'] = max(tally['highestRestM'], tall + Co['overPavingM']); tally['lowestDownM'] = min(tally['lowestDownM'], dip_)
            print('WAY VINES LIES', f'length-{k_:02d}', 'on the water' if wet_ else 'on the paving', 'lengthM', round(long_, 2), 'girthM', round(2 * girth, 3), 'hungAcrossM', round(mid, 2), 'footFromM', round(foot.y - paving, 2), 'restAcrossM', [round(min(o_[0] for o_ in flat), 2), round(max(o_[0] for o_ in flat), 2)], 'restAlongM', [round(min(o_[1] for o_ in flat), 2), round(max(o_[1] for o_ in flat), 2)],
                  'metAtTick', met_[0] if met_ is not None else None, 'tipAcrossMps', round(met_[1], 2) if met_ is not None else None, 'lowestSkinY', round(rest.y + lo_, 4), 'lowestSkinOverWaterM', round(rest.y + lo_ - water, 4), 'highestSkinOverWaterM', round(rest.y + lo_ + tall - water, 4))
            return True
        for i_, m_ in enumerate(made_stems):
            pts_, rad_, st_ = m_['pts'], m_['rad'], m_['st']; n_ = len(pts_) - 1; key_ = st_['key']
            if ':way-vine:limb' in key_:
                woody(bsh, pts_, rad_, st_, None); kept[i_] = [(0, n_)]; tally['whole'] += 1; continue  # the limb and its forks: over the way, whole
            r_ = rng_for(f"{key_}:cut"); half_ = Co['halfM'] + r_.uniform(0.0, Co['halfMoreM']); high_ = paving + r_.uniform(*Co['cutOverPavingM'])
            inside = [abs((p_ - c).dot(ax)) < half_ and p_.y < high_ for p_ in pts_]; hung_ = m_['hung']; runs = []
            # Does its head still hang? On the limb: yes. From another stem: where that stem still hangs at the place (the line between its rings is cut by 5).
            head = True if hung_ is None else any(a_ <= hung_[4] / 5 <= b_ for a_, b_ in kept.get(line_of[hung_[3]], []))
            if head and not inside[0]:
                b_ = 0
                while b_ < n_ and not inside[b_ + 1]: b_ += 1
                if b_ >= 1: runs.append((0, b_))
            if ':way-vine:swag:' in key_ and not inside[n_] and not (runs and runs[0][1] == n_):
                a_ = n_  # a swag's other end hangs from the limb too
                while a_ > 0 and not inside[a_ - 1]: a_ -= 1
                if a_ <= n_ - 1: runs.append((a_, n_))
            kept[i_] = runs
            if runs == [(0, n_)]:
                woody(bsh, pts_, rad_, st_, None); tally['whole'] += 1; continue  # clear of the opening: as in the whole piece
            for a_, b_ in runs:
                woody(bsh, pts_, rad_, st_, ends, torn=(torn_at(m_, b_) if b_ < n_ else 0.0), torn_start=(torn_at(m_, a_) if a_ > 0 else 0.0), only=(a_, b_)); tally['stubs'] += 1
            gone = []; at_ = 0
            for a_, b_ in runs:
                if a_ > at_: gone.append((at_, a_))
                at_ = b_
            if at_ < n_: gone.append((at_, n_))
            seg = [(pts_[q_ + 1] - pts_[q_]).length for q_ in range(n_)]
            for a_, b_ in gone:
                j_ = a_
                while j_ < b_:
                    want = r_.uniform(*Co['lengthM']); e_ = j_ + 1
                    while e_ < b_ and sum(seg[j_:e_]) < want: e_ += 1
                    if sum(seg[e_:b_]) < Co['lengthM'][0]: e_ = b_  # what would be left is too short for a length of its own: it stays on this one
                    pieces.append((m_, j_, e_)); j_ = e_
        # Take 168 (the deputy's note n3584, Dec 9, 2026, 4:02 PM MT, piece 2: "Which lengths lie over the kerbs follows from the cut and from the tip of the carried
        # tool in the take; none is picked to reach a count"). No count: the take's own stroke says it. onWater.blade names a file beside this one, written by
        # way_vines_blade.mjs from the performer's whole take: the swings the unit's cut counted (the slot's passes) and, tick by tick, the blade's two ends in
        # the hands' slot. The lengths begin to fall at the tick of the cut, so the stroke under way at that tick (the last counted) is the one that sends them.
        # The cut's own rule reads a swing in the vines' plane (src/scenes/cut.ts, acrossOf: across the vines; their depth is not asked), and so does this one:
        # seen along the way (across, height), a length is met at the first tick of that stroke at which the tip's path comes within the length's own skin
        # of its middle line, and it leaves with the tip's speed across the way at that tick (the tip's own speed: nothing slower is measured; STATED).
        # What that does to it is in lay(): over the kerb and onto the water, or stopped by the paving. A length the stroke does not meet lies as before.
        Bl = json.load(open(os.path.join(HERE, Ow['blade']), encoding='utf8'))
        if Bl['unit'] != unit_ or not Bl['strokes'] or Bl['strokes'][-1]['countedAtTick'] != Bl['cutTick']: raise SystemExit(f"{unit_}: {Ow['blade']} is not of this unit's cut")
        stroke = Bl['strokes'][-1]['ticks']; plane = lambda v_: ((Vector(v_) - c).dot(ax), v_[1])
        def pt_seg(p_, s0, s1):
            dx, dy = s1[0] - s0[0], s1[1] - s0[1]; l2 = dx * dx + dy * dy; t_ = 0.0 if l2 < 1e-12 else max(0.0, min(1.0, ((p_[0] - s0[0]) * dx + (p_[1] - s0[1]) * dy) / l2))
            return math.hypot(p_[0] - s0[0] - t_ * dx, p_[1] - s0[1] - t_ * dy)
        def seg_seg(s0, s1, u0, u1):
            turn = lambda o_, p_, q_: (p_[0] - o_[0]) * (q_[1] - o_[1]) - (p_[1] - o_[1]) * (q_[0] - o_[0])
            if turn(s0, s1, u0) * turn(s0, s1, u1) < 0 and turn(u0, u1, s0) * turn(u0, u1, s1) < 0: return 0.0
            return min(pt_seg(s0, u0, u1), pt_seg(s1, u0, u1), pt_seg(u0, s0, s1), pt_seg(u1, s0, s1))
        def met_by(m_, a_, b_):
            pts_, rad_, st_ = m_['pts'], m_['rad'], m_['st']
            for u_ in range(len(stroke) - 1):
                t0, t1 = plane(stroke[u_]['tip']), plane(stroke[u_ + 1]['tip'])
                if any(seg_seg(t0, t1, plane(pts_[q_]), plane(pts_[q_ + 1])) <= max(rad_[q_], rad_[q_ + 1]) * (1 + 2 * st_['twin']) for q_ in range(a_, b_)):
                    return stroke[u_ + 1]['tick'], (t1[0] - t0[0]) * Bl['tickHz']
            return None
        for k_, (m_, a_, b_) in enumerate(pieces): lay(k_, m_, a_, b_, met_by(m_, a_, b_))
        print('WAY VINES STROKE', json.dumps({'take': Bl['take'], 'cutTick': Bl['cutTick'], 'strokeTicks': [stroke[0]['tick'], stroke[-1]['tick']], 'tipAcrossM': [round(plane(stroke[0]['tip'])[0], 3), round(plane(stroke[-1]['tip'])[0], 3)], 'tipHeightOverPavingM': [round(stroke[0]['tip'][1] - paving, 3), round(stroke[-1]['tip'][1] - paving, 3)]}))
        box = sum(1 for i_, m_ in enumerate(made_stems) for a_, b_ in kept[i_] for p_ in m_['pts'][a_:b_ + 1] if abs((p_ - c).dot(ax)) < Co['halfM'] and p_.y < paving + Co['cutOverPavingM'][0])
        print('WAY VINES CUT', json.dumps({'part': cut, 'stemsWhole': tally['whole'], 'stubs': tally['stubs'], 'lengths': tally['lengths'], 'onTheWater': tally['onWater'], 'lyingM': round(tally['lyingM'], 2), 'shortestM': round(tally['shortestM'], 3), 'longestM': round(tally['longestM'], 3),
              'highestSkinOfALyingLengthOverPavingM': round(tally['highestRestM'], 3), 'lowestSkinOfALengthOnItsWayDownOverPavingM': round(tally['lowestDownM'], 4), 'pointsOfHangingStemsInTheOpening': box, 'kerbOuterFaceM': round(kerb_out, 3), 'kerbTopY': round(kerb_top, 3), 'waterY': water, 'fallSeconds': fall_s,
              'nodes': 1 + tally['lengths'], 'stillBarkTriangles': len(bsh.f), 'stillEndTriangles': len(ends.f)}))
    print('WAY VINES', json.dumps({'part': part, 'stems': made, 'wideM': w, 'highM': h, 'deepM': d}))

def lift_into_sight(part):
    """A thing that lies under the water where its picture shows it through the water (the lead's note n2610, Dec 4, 2026, 6:51 PM MT, point 4: the kit's sight into
    the water, a hand's depth, holds; what is drawn is raised to within it; no solid of world/layout.json moves): the whole made thing is raised, straight up, until
    its highest point lies a share of the look's sight into the water under the surface. A thing that lies there already is left as it is."""
    see = json.load(open(os.path.join(ROOT, CFG['look']['file']), encoding='utf8'))['water']['seeIntoM']; U = SH['underWater']
    top = max(p[1] for shp in PARTS[part].values() for p in shp.v); dy = WATER_Y - see * U['topOfSight'] - top
    # Take 75 (the lead's note n2620, Dec 4, 2026, 7:54 PM MT, point 1: "raise further. The plank's top and the crowns of the pale roots break the water by 0.03 to
    # 0.06 m, their sides under it"): where the shapes name it, the highest point stands that far over the water, drawn between the two numbers from the part's own stream.
    if U.get('overWaterM'): dy = WATER_Y + rng_for(f'lift:{part}').uniform(*U['overWaterM']) - top
    if dy > 0:
        for shp in PARTS[part].values(): shp.v = [type(p)((p[0], p[1] + dy, p[2])) for p in shp.v]
    # Take 78 (the same note, point 1: "dark and wet at the waterline"): a lifted thing was made under the water, so its whole skin is wet already; here its skin is
    # read deep by the look (the third number of its colour, as the log run's logs) at the water and under it, and less and less up to bandM over the water.
    W = U.get('waterline')
    if W and U.get('overWaterM'):
        for shp in PARTS[part].values():
            # Take 90: under the water the reading goes out again within underM (where the shapes name it): the water itself takes the light there (the look's sight into
            # it), and a skin read deep all the way down was darkened twice over, so that the pale roots stood as dark as the water about them.
            shp.col = [(c_[0], c_[1], max(c_[2], W['deep'] * clamp(1.0 - (p[1] - WATER_Y) / W['bandM']) * (clamp(1.0 - (WATER_Y - p[1]) / W['underM']) if W.get('underM') else 1.0)))
                       for p, c_ in zip(shp.v, shp.col)]
    print('LIFTED', json.dumps({'part': part, 'byM': round(max(dy, 0.0), 4), 'topM': round(top + max(dy, 0.0), 4), 'waterM': WATER_Y, 'sightM': see}))

def step_boards(unit, key):
    """A way of steps of another unit as boards (the lead's note n2610, the same, point 2: the landing's bow step): the stretch the config gives it
    (units.<unit>.build.stairs.<key>), read as src/scenes/area.ts reads it (lineOf, stairsOf), each step a few short boards side by side along the way, their tops just
    under the step's footing and no wider than it. The walk's footing stays the steps the config gives."""
    St = SH['stepBoards']; D = SH['deck']; s = CFG['units'][unit]['build']['stairs'][key]; part = f'{unit}.{key}'; sh = planks(part); rng = rng_for(f'steps:{part}')
    points, first = [], {}
    for area in LAY['areas']:
        if area.get('unit') is not None: first.setdefault(area['unit'], len(points))
        for at in area.get('path') or []: points.append(Vector(at['p']))
    i0, i1 = s['path']; a, b = points[first[unit] + i0].copy(), points[first[unit] + i1].copy(); d = Vector((b.x - a.x, 0, b.z - a.z)); d.normalize()
    a += d * s.get('trimStartM', 0); b -= d * s.get('trimEndM', 0); across = Vector((-d.z, 0, d.x)); steps = s['rises'] - 1; run = Vector((b.x - a.x, 0, b.z - a.z)).length
    n = St['boards']; w = (s['widthM'] - 2 * St['edgeM'] - (n - 1) * St['gapM']) / n; tops = []
    for i in range(steps):
        top = a.y + (b.y - a.y) * (i + 1) / s['rises']; mid = Vector((a.x, 0, a.z)) + d * (run * (i + 0.5) / steps); tops.append(top)
        for k in range(n):
            off = -s['widthM'] / 2 + St['edgeM'] + w / 2 + k * (w + St['gapM']); short = rng.uniform(*St['shortM'])
            plank(sh, Vector((mid.x, top - St['underFootM'], mid.z)) + across * off - d * (short / 2), d, across, run / steps - short - 2 * St['edgeM'], w, D['plankThickM'], rng, ragged=St['raggedM'], nu=St['rows'])
    pts = [p for shp in PARTS[part].values() for p in shp.v]; wide = max(abs((p[0] - a.x) * across.x + (p[2] - a.z) * across.z) for p in pts); high = max(p[1] for p in pts)
    print('STEP BOARDS', json.dumps({'part': part, 'steps': steps, 'boards': n, 'boardWidthM': round(w, 3), 'topsM': tops, 'highestM': round(high, 4), 'widestFromTheMiddleM': round(wide, 3), 'halfTheStepsWidthM': s['widthM'] / 2}))
    if high > max(tops) or wide > s['widthM'] / 2: raise SystemExit(f'a board of {part} lies over the footing or beside the steps')

def bed(s, part, trees):
    sh = shape(part, 'silt-floor'); c = Vector(s['centre']); sx, _, sz = s['size']; cell = SH['bed']['cellM']
    nx, nzz = int(sx / cell), int(sz / cell); P, UV, C = [], [], []
    mound = SH['bed'].get('moundMByName', {}).get(s['name'], SH['bed']['moundM'])
    for i in range(nzz + 1):
        row, uvr, cr = [], [], []
        for j in range(nx + 1):
            x = c.x - sx / 2 + sx * j / nx; z = c.z - sz / 2 + sz * i / nzz
            edge = min(j, nx - j, i, nzz - i) > 0
            y = BED_Y + (SH['bed']['bumpM'] * fbm(x * 0.35, 0, z * 0.35) if edge else 0)
            for t in trees:
                dd = math.hypot(x - t['centre'][0], z - t['centre'][2]); y += (mound * math.exp(-(dd / (t['size'][0] * 0.9)) ** 2) if edge else 0)
            row.append((x, y, z)); uvr.append((x / 2, z / 2)); cr.append((0, 1, 0))
        P.append(row); UV.append(uvr); C.append(cr)
    sh.grid(P, UV, C, (c.x, BED_Y - 5, c.z))

def ico(steps):
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=steps, radius=1.0)
    V = [tuple(v.co) for v in bm.verts]; F = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
    return V, F

def solids_mesh(passing, skip=()):
    """The plain solids of the outside areas of world/layout.json, in the layout's frame, for rays."""
    V, F = [], []
    for a in LAY['areas']:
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


def maps(out):
    """The relief of each surface kind as a height map and the normal map of that height, both linear, each tiling.
    The height is written here by rule (ridges, furrows, grain, checks), by the seed; it is not sculpted by a hand."""
    import numpy as np, zlib, struct
    def png(path, arr):
        arr = arr[::-1]  # row 0 of the file is v = 1, as Blender saves a picture
        h, w = arr.shape[:2]; ch = 1 if arr.ndim == 2 else 3; a3 = arr.reshape(h, w, ch)
        sub = a3.copy(); sub[:, 1:] = a3[:, 1:] - a3[:, :-1]
        raw = np.concatenate([np.ones((h, 1), np.uint8), sub.reshape(h, w * ch)], axis=1).tobytes()
        def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
        open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 0 if ch == 1 else 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b''))
    def field(n, beta, ax, ay, r):
        """Noise that tiles: large ax draws it out along u, large ay along v."""
        fx = np.fft.fftfreq(n) * n; kx, ky = np.meshgrid(fx, fx); k = np.sqrt((kx * ax) ** 2 + (ky * ay) ** 2); k[0, 0] = 1e9
        f = np.fft.ifft2(np.exp(2j * np.pi * r.random((n, n))) / k ** beta).real
        return (f - f.mean()) / f.std()
    import shutil
    table = {}
    worn = {mat for by_mat in PARTS.values() for mat, sh_ in by_mat.items() if sh_.f}
    # A sheet made out of a generated picture stands in for the map by rule of the same material; only what a shape wears is laid beside the models.
    for kind in ('tiles', 'cards'):
        for name, T_ in SHEETS[kind].items():
            if name not in worn: continue
            for key in ('colour', 'normal', 'height'):
                if key in T_: shutil.copyfile(os.path.join(flag('sheets'), T_[key]), os.path.join(out, T_[key]))
            table[name] = T_; print('SHEET', name, T_['bytes'])
    for name, M in SH['maps'].items():
        if name == 'note' or name in table or name not in worn: continue
        n = M['sizePx']; r = np.random.default_rng(int(rng_for('map:' + name).random() * 2 ** 31)); u, v = np.meshgrid(np.arange(n) / n, np.arange(n) / n)
        if M['kind'] == 'bark':
            ridge = np.abs(np.sin(np.pi * (M['ridges'] * u + M['wander'] * field(n, 2.2, 1, 5, r)))) ** 0.55
            h = 0.62 * ridge + 0.22 * (0.5 + 0.25 * field(n, 1.9, 1, 3, r)) + 0.16 * (0.5 + 0.25 * field(n, 1.7, 1, 8, r))
        elif M['kind'] == 'board':
            soft = field(n, 1.6, 6, 1, r); grain = 0.5 + 0.5 * np.sin(2 * np.pi * (M['lines'] * v + M['wander'] * field(n, 2.0, 8, 1, r)))
            checks = np.clip(field(n, 1.0, 14, 1, r) - M['checksOver'], 0, None)
            h = 0.45 * grain ** 1.5 * (0.6 + 0.2 * soft) + 0.4 * (0.5 + 0.22 * soft) - 0.6 * np.clip(checks * 1.2, 0, 1)
        else:
            h = (0.5 + 0.5 * np.sin(2 * np.pi * (M['strands'] * u + M['twist'] * v + M['wander'] * field(n, 2.0, 1, 4, r)))) ** 0.7 + 0.25 * field(n, 1.4, 1, 3, r)
        lo, hi = np.percentile(h, 0.5), np.percentile(h, 99.5); h = np.clip((h - lo) / (hi - lo), 0, 1)
        du = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2 * n / M['tileM'][0] * M['reliefM']; dv = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2 * n / M['tileM'][1] * M['reliefM']
        ln = np.sqrt(du * du + dv * dv + 1); nrm = np.stack([-du / ln, -dv / ln, 1 / ln], axis=2)
        files = {'normal': f'{name}.normal.png', 'height': f'{name}.height.png'}
        png(os.path.join(out, files['normal']), np.round(127.5 + 127.5 * nrm).astype(np.uint8)); png(os.path.join(out, files['height']), np.round(h * 255).astype(np.uint8))
        table[name] = {**files, 'sizePx': n, 'tileM': M['tileM'], 'reliefM': M['reliefM'], 'bytes': {k: os.path.getsize(os.path.join(out, f)) for k, f in files.items()},
                       'reads': 'linear, 8 bits a channel; the normal map has +y up in the map (the green of OpenGL), in the tangent frame of the mesh; the height is 0 at the deepest and 1 at the highest, reliefM metres between; row 0 of the file is v = 1; each map tiles; made by rule and by the seed, not sculpted by a hand'}
        print('MAP', name, table[name]['bytes'])
    # A surface that wears another's sheets (maps.sameSheets): its row names the same files, so that no picture is made twice and the look dresses the two apart by their names.
    for name, of in SH['maps'].get('sameSheets', {}).items():
        if name in worn and name not in table and of in table: table[name] = dict(table[of], sheetsOf=of); print('SHEET', name, 'wears the sheets of', of)
    return table

GAPS = None
def build():
    global GAPS, AREA, DOOR, JUDGED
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
        # The water's sheet is look_builder's.
    if door: torn_planks(f'{UNIT}.torn-planks-at-the-break', door, rng_for('torn planks'))
    # The lead's note n2430 (Dec 4, 2026, 7:35 AM MT), point 5: the grey stand-ins of another unit whose table lies in this folder, beginning with one trunk.
    # A trunk of that unit is the trunk of this one, stood where the layout has it: its water and its bed are that area's, and its widest root runs toward that area's walk.
    # Its first limb reaches toward that area's door. What hangs from it or grows on it (its moss, its lianas, its bracket fungus) is laid into the trunk's own file, since that unit's table has no row for them.
    for unit_, names in (SH.get('trunksOfOtherUnits') or {}).items():
        if unit_.lower().endswith('note'): continue
        there = [a for a in LAY['areas'] if a.get('unit') == unit_][0]
        if there['water_level_y'] != WATER_Y or there['bed_y'] != BED_Y: raise SystemExit(f'the water or the bed of {unit_} is not this unit\'s: its trunks need their own heights')
        here, AREA, door_here, DOOR = AREA, there, DOOR, (there['doors'][0]['p'] if there.get('doors') else None)
        # The lead's note n2440 (Dec 4, 2026, 10:24 AM MT), point 4: such a trunk is lighter than this unit's and its limbs and lianas are its own (`trunksOfOtherUnitsBuild`):
        # the keys named there stand in for the trunk's and the liana's while it is made, and this unit's own trunks, made before, keep every byte.
        Ov = SH.get('trunksOfOtherUnitsBuild') or {}; own_trunk, own_liana, own_fungus = SH['trunk'], SH['liana'], SH['fungus']
        SH['trunk'] = {**own_trunk, **(Ov.get('trunk') or {})}; SH['liana'] = {**own_liana, **(Ov.get('liana') or {})}
        own_judged = JUDGED
        if unit_ in (SH['moss'].get('whereALimbIsSeenInUnits') or []):
            JUDGED_OF_OTHER_UNITS[unit_] = judged_cameras(unit_, there); JUDGED = own_judged + JUDGED_OF_OTHER_UNITS[unit_]
        try:
            for s in there['solids']:
                if s['kind'] != 'tree' or s['name'] not in names: continue
                By = (Ov.get('byName') or {}).get(s['name']) or {}  # the keys of one trunk alone, over those of all of them
                SH['trunk'] = {**own_trunk, **(Ov.get('trunk') or {}), **(By.get('trunk') or {})}; SH['liana'] = {**own_liana, **(Ov.get('liana') or {}), **(By.get('liana') or {})}; SH['fungus'] = {**own_fungus, **(By.get('fungus') or {})}
                part_ = f"{unit_}.{slug(s['name'])}"; trunk(s, part_, rng_for(s['name']))
                for hung in ('hanging-moss', 'lianas', 'bracket-fungus'):
                    for material, sh_ in (PARTS.pop(f'{unit_}.{hung}', None) or {}).items():
                        if not sh_.f: continue
                        if material in PARTS[part_]: raise SystemExit(f'{part_} wears {material} already')
                        PARTS[part_][material] = sh_
                print('TRUNK OF', unit_, s['name'], sorted(PARTS[part_]))
        finally: AREA, DOOR = here, door_here; SH['trunk'], SH['liana'], SH['fungus'] = own_trunk, own_liana, own_fungus; JUDGED = own_judged
    # The lead's note n2500 (Dec 4, 2026, 2:38 PM MT), point 2: a first built pass over another unit whose things are this unit's kinds of thing (the landing: its dock,
    # its posts, its sunken plank, its bed), by the names world/layout.json gives them; each is made by this bake's own way for its kind, from a stream of its own
    # (the unit's name stands in the stream's name, so that no thing reads as a copy of a thing of this unit), and lies in this folder with a row in that unit's table.
    for unit_, of in (SH.get('partsOfOtherUnits') or {}).items():
        if unit_.lower().endswith('note'): continue
        there = [a for a in LAY['areas'] if a.get('unit') == unit_][0]
        # A unit whose floor is not a deck (the crossing: its floor is the bed, waded) has no deck made here; its posts lean about the water's height.
        on_deck = there.get('floor_y', DECK_Y) == DECK_Y
        if there['water_level_y'] != WATER_Y or there['bed_y'] != BED_Y or (of.get('decks') and not on_deck): raise SystemExit(f'the water, the bed or the deck of {unit_} is not at this unit\'s height')
        here, AREA = AREA, there
        try:
            trees_ = [s for s in there['solids'] if s['kind'] == 'tree']; known = {s['name'] for s in there['solids']}
            for kind_, names_ in of.items():
                for name_ in (names_ if kind_ != 'steps' else []):
                    if name_ not in known: raise SystemExit(f'{unit_} has no solid named {name_}')
            for s in there['solids']:
                part_ = f"{unit_}.{slug(s['name'])}"; r_ = rng_for(f"{unit_}:{s['name']}")
                if s['name'] in (of.get('decks') or []): deck(s, part_, r_)
                elif s['name'] in (of.get('posts') or []): dock_post(s, part_, r_, about=DECK_Y if on_deck else WATER_Y)
                elif s['name'] in (of.get('planks') or []): sunken_plank(s, part_, r_, deck_top=s['name'] in (of.get('planksWithDeckTop') or []))
                elif s['name'] in (of.get('beds') or []): bed(s, part_, trees_)
                elif s['name'] in (of.get('roots') or []): pale_roots(s, part_, r_)
                elif s['name'] in (of.get('boats') or []): flat_boat(s, part_, r_, there['path'][CFG['units'][unit_]['build']['boatFloorPoint']]['p'][1])
                elif s['name'] in (of.get('boatDressing') or []):
                    part_ += '#' + SH['boatDressing']['piece']
                    boat_dressing(s, part_, r_, there['path'][CFG['units'][unit_]['build']['boatFloorPoint']]['p'][1], next(x for x in there['solids'] if x['name'] == of['decks'][0])['centre'])
                else: continue
                if s['name'] in (of.get('liftedIntoSight') or []): lift_into_sight(part_)
                print('PART OF', unit_, s['name'], sorted(PARTS[part_]))
            for key_ in (of.get('steps') or []): step_boards(unit_, key_)
        finally: AREA = here
    # The lead's note n2630 (Dec 4, 2026, 8:10 PM MT), point 1: the thick vines that close the way of another unit, by the name world/layout.json gives them; they
    # lie in this folder with a row in a table of that unit's (export). Their unit's water and floor need not be at this unit's height: nothing of them hangs on it.
    for unit_, names_ in (SH.get('wayVinesOfOtherUnits') or {}).items():
        if unit_.lower().endswith('note'): continue
        there = [a for a in LAY['areas'] if a.get('unit') == unit_][0]
        for name_ in names_:
            s = next((x for x in there['solids'] if x['name'] == name_), None)
            if s is None: raise SystemExit(f'{unit_} has no solid named {name_}')
            part_ = f"{unit_}.{slug(name_)}"; way_vines(s, part_, rng_for(f'{unit_}:{name_}')); print('PART OF', unit_, name_, sorted(PARTS[part_]))
    if door and SH.get('climb'): climb(door, AREA['doors'][0]['width'])
    # The curtain last: its cut lengths lie clear of what lies on the planks, so that must be made before them.
    for s in solids:
        if s['kind'] == 'prop' and 'curtain' in s['name'].lower(): curtain(s, f"{UNIT}.{slug(s['name'])}", rng_for(s['name']), trees)
    reeds(f'{UNIT}.reeds', trees, door or [AREA['solids'][0]['centre'][0], 0, AREA['solids'][0]['centre'][2]])
    print('MOSS', json.dumps({'tressesLaid': MOSS['laid'], 'leftOutWhereNoLimbIsSeen': MOSS['left'], 'leftOutByPart': MOSS['leftBy'], 'laidUnderForksByPart': MOSS['laidBy'], 'judgedCameras': len(JUDGED),
                              'judgedCamerasOfOtherUnits': {k: len(v) for k, v in JUDGED_OF_OTHER_UNITS.items()}}))

def to_blender():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    mats = {}
    made = []
    for part, by_mat in PARTS.items():
        nd = NODES.get(part); base = part.split('@')[0]; pv = nd['pivot'] if nd else Vector((0, 0, 0)); holder = None
        if nd:
            # A node of a file: an empty at its rest, and its shapes about its pivot.
            holder = bpy.data.objects.new(nd['node'], None); holder['part'] = base; holder['wanted'] = nd['node']; bpy.context.scene.collection.objects.link(holder); made.append(holder)
            holder.location = (nd['p'].x, -nd['p'].z, nd['p'].y); holder.rotation_mode = 'QUATERNION'; holder.rotation_quaternion = Quaternion((nd['q'].w, nd['q'].x, -nd['q'].z, nd['q'].y))
        for mat, sh in by_mat.items():
            if not sh.f: continue
            me = bpy.data.meshes.new(f'{part}:{mat}')
            me.from_pydata([(p[0] - pv.x, -(p[2] - pv.z), p[1] - pv.y) for p in sh.v], [], sh.f)
            uv = me.uv_layers.new(name='UVMap'); col = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
            for li, loop in enumerate(me.loops): uv.data[li].uv = sh.uv[loop.vertex_index]
            for vi, cc in enumerate(sh.col): col.data[vi].color = (cc[0], cc[1], 1.0 - cc[2], 1.0)  # the third number of a shape is how deep in a hollow; the file's blue is how open
            for poly in me.polygons: poly.use_smooth = True
            if mat not in mats:
                mats[mat] = bpy.data.materials.new(mat); mats[mat].use_backface_culling = mat != 'hanging-moss' and mat not in SHEETS['cards']
            me.materials.append(mats[mat]); me.update()
            ob = bpy.data.objects.new(f"{nd['node']}:{mat}" if nd else f'{part}:{mat}', me); ob['part'] = base; ob['wanted'] = f"{nd['node']}:{mat}" if nd else f'{part}:{mat}'
            bpy.context.scene.collection.objects.link(ob); made.append(ob)
            if holder: ob.parent = holder
    bpy.context.view_layer.update()
    return made, mats

def nodes_of(part):
    """The nodes of a file, for the table: each by its name, where it rests in the file (`at`: place and turn, the layout's frame, the turn as x, y, z, w) and how it moves."""
    return [{'node': nd['node'], 'at': {'p': [round(v, 4) for v in nd['p']], 'q': [round(v, 6) for v in (nd['q'].x, nd['q'].y, nd['q'].z, nd['q'].w)]}, **({'moves': nd['moves']} if 'moves' in nd else {})}
            for key, nd in NODES.items() if key.split('@')[0] == part]

def export(objects, out):
    os.makedirs(out, exist_ok=True)
    table = []; others = {}
    for part in sorted({o['part'] for o in objects}):
        bpy.ops.object.select_all(action='DESELECT')
        mine = [o for o in objects if o['part'] == part]
        # Take 170: a node bears in its file the name its row gives it. Two files of one run may each hold a node of one name (`still`: the boardwalk's cut curtain and the
        # causeway's cut vines, since take 167), and Blender names the second `still.001`: the table then named a node its file did not hold (MEASURED on takes 167 to 169:
        # the curtain's cut file, never laid from them). Before a file is written each of its objects takes its wanted name; whatever else bears it stands aside until its own turn.
        for o in mine:
            w = o.get('wanted') or ''
            if len(w) > 63: continue  # Blender keeps 63 characters of a name: a longer one stays as Blender cut it, as in every take before
            if w and o.name != w:
                other = bpy.data.objects.get(w)
                if other is not None and other != o: other.name = '~' + w
                o.name = w
            assert not w or o.name == w, (o.name, w)
        for o in mine: o.select_set(True)
        bpy.context.view_layer.objects.active = mine[0]
        own = part.split('.', 1)[0] == UNIT  # a part of another unit that this bake makes (the way down off the broken end) goes into a table of that unit's, beside this one
        file = os.path.join(out, (part.split('.', 1)[1] if own else part.replace('.', '-')).replace('#', '.') + '.glb')
        bpy.ops.export_scene.gltf(filepath=file, export_format='GLB', use_selection=True, export_yup=True, export_apply=True, export_tangents=True,
                                  export_normals=True, export_texcoords=True, export_materials='EXPORT', export_vertex_color='ACTIVE', export_all_vertex_colors=True,
                                  export_active_vertex_color_when_no_material=True, export_extras=False, export_animations=False, export_cameras=False, export_lights=False)
        (table if own else others.setdefault(part.split('.', 1)[0], [])).append({'part': part.split('#')[0], **({'piece': part.split('#')[1]} if '#' in part else {}), 'file': os.path.basename(file), 'materials': sorted({o.data.materials[0].name for o in mine if o.type == 'MESH'}),
                      'triangles': sum(len(p.vertices) - 2 for o in mine if o.type == 'MESH' for p in o.data.polygons), 'bytes': os.path.getsize(file),
                      **({'nodes': nodes_of(part)} if nodes_of(part) else {}), **({'post': FACES[part]} if part in FACES else {})})
    made_maps = maps(out) if flag('maps') else json.load(open(os.path.join(out, 'models.json'), encoding='utf8')).get('maps', {}) if os.path.exists(os.path.join(out, 'models.json')) else {}
    json.dump({'unit': UNIT, 'seed': SEED, 'blender': bpy.app.version_string, 'frame': "the frame of world/layout.json, metres, +y up; every file stands at its place with no pose", 'vertexColour': 'red: where moss gathers; green: where wet gathers; blue: how open the skin is (1 open, 0 deep in a hollow): below 1 only in the valleys between the flutes of the trunks, from the bed up to the top of the buttress, and there no lower than 1 less trunk.hollowDeep of shapes.json of the bake; 1 at every other vertex', 'parts': table, 'maps': made_maps}, open(os.path.join(out, 'models.json'), 'w', encoding='utf8'), indent=1)
    for unit, rows in others.items():
        json.dump({'unit': unit, 'seed': SEED, 'blender': bpy.app.version_string, 'frame': "the frame of world/layout.json, metres, +y up; every file stands at its place with no pose",
                   'vertexColour': 'red: where moss gathers; green: where wet gathers; blue: how open the skin is (1 open); as in models.json beside this table',
                   'note': f'The files of the unit {unit} that the bake of the unit {UNIT} makes, and that lie in its folder: their sheets are those of models.json beside this table, by the names of their materials.',
                   'parts': rows, 'maps': {}}, open(os.path.join(out, f'{unit}.models.json'), 'w', encoding='utf8'), indent=1)
    json.dump(GAPS, open(os.path.join(out, 'canopy-gaps.json'), 'w', encoding='utf8'), indent=1)
    return table + [row for rows in others.values() for row in rows]

def render(mats, png, view):
    """A working look at the shapes alone: one sun at the layout's own direction over a plain even ground. Never the world's own frame."""
    Rr = SH['render']; sc = bpy.context.scene
    key = CFG['views'][view]['beside']; cam_of = [c for c in AREA['cameras'] if c['picture'] == CFG['keys'][key]['now']][0]
    for name, m in mats.items():
        m.use_nodes = True; bsdf = m.node_tree.nodes.get('Principled BSDF'); cc = Rr['colours'].get(name, [0.4, 0.4, 0.4])
        bsdf.inputs['Base Color'].default_value = (cc[0], cc[1], cc[2], 1); bsdf.inputs['Roughness'].default_value = 0.85
        name_ = SH['maps'].get('sameSheets', {}).get(name, name)  # a surface that wears another's sheets wears them in the working look too
        colour = os.path.join(flag('out') or '', f'{name_}.colour.png')
        if os.path.exists(colour):
            # Where a colour sheet lies beside the models the working look wears it, cut by its alpha where it is a card.
            cimg = bpy.data.images.load(colour); ctex = m.node_tree.nodes.new('ShaderNodeTexImage'); ctex.image = cimg
            m.node_tree.links.new(ctex.outputs['Color'], bsdf.inputs['Base Color'])
            if name in SHEETS['cards']: m.node_tree.links.new(ctex.outputs['Alpha'], bsdf.inputs['Alpha'])
            elif Rr.get('masks'):
                # The shapes' own masks, shown in the working look as the look reads them on the page, roughly: moss where the red says (the look's moss colour, by a share),
                # darker where the blue says the skin lies deep in a hollow (by the look's own hollowDarken01). The numbers of the look are read from its file, none is written here.
                Lk = json.load(open(os.path.join(ROOT, CFG['look']['file']), encoding='utf8'))['surfaces']; nt = m.node_tree
                vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Color'; sep = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(vc.outputs['Color'], sep.inputs['Color'])
                moss = nt.nodes.new('ShaderNodeMath'); moss.operation = 'MULTIPLY'; moss.inputs[1].default_value = Rr['masks']['mossShown01']; nt.links.new(sep.outputs['Red'], moss.inputs[0])
                mix = nt.nodes.new('ShaderNodeMixRGB'); mix.blend_type = 'MIX'; mix.inputs['Color2'].default_value = (*Lk['mossColour'], 1); nt.links.new(moss.outputs[0], mix.inputs['Fac']); nt.links.new(ctex.outputs['Color'], mix.inputs['Color1'])
                deep = nt.nodes.new('ShaderNodeMath'); deep.operation = 'MULTIPLY_ADD'; deep.inputs[1].default_value = Lk['hollowDarken01']; deep.inputs[2].default_value = 1 - Lk['hollowDarken01']; nt.links.new(sep.outputs['Blue'], deep.inputs[0])
                dark = nt.nodes.new('ShaderNodeVectorMath'); dark.operation = 'SCALE'; nt.links.new(mix.outputs['Color'], dark.inputs[0]); nt.links.new(deep.outputs[0], dark.inputs['Scale'])
                nt.links.new(dark.outputs['Vector'], bsdf.inputs['Base Color'])
        relief = os.path.join(flag('out') or '', f'{name_}.normal.png')
        if os.path.exists(relief):
            # The shapes carry their own relief maps in this look, nothing else.
            img = bpy.data.images.load(relief); img.colorspace_settings.name = 'Non-Color'
            tex = m.node_tree.nodes.new('ShaderNodeTexImage'); tex.image = img; nm = m.node_tree.nodes.new('ShaderNodeNormalMap')
            m.node_tree.links.new(tex.outputs['Color'], nm.inputs['Color']); m.node_tree.links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
    for o in bpy.data.objects:
        part = o.get('part') or ''
        # The state of the view (config/showcase.json, the note of boardwalk.look): the vine curtain is cut.
        if part.endswith('#cut' if flag('piece') == 'whole' else '#whole'): o.hide_render = True
        # The canopy stands beyond the fog's end from here and is the sun's caster only: it throws its shadow and is not seen, and the even ground light passes it.
        if part.endswith('.canopy'): o.visible_camera = False; o.visible_diffuse = False; o.visible_glossy = False; o.hide_render = bool(flag('eye'))
    w = [s for s in AREA['solids'] if s['kind'] == 'water'][0]
    bpy.ops.mesh.primitive_plane_add(size=1, location=(w['centre'][0], -w['centre'][2], WATER_Y)); pl = bpy.context.object; pl.scale = (w['size'][0] * 6, w['size'][2] * 6, 1)
    wm = bpy.data.materials.new('black-swamp-water'); wm.use_nodes = True; b = wm.node_tree.nodes['Principled BSDF']; cc = Rr['colours']['black-swamp-water']
    b.inputs['Base Color'].default_value = (cc[0], cc[1], cc[2], 1); b.inputs['Roughness'].default_value = Rr['waterRoughness']; pl.data.materials.append(wm)
    cam = bpy.data.cameras.new('view'); ob = bpy.data.objects.new('view', cam); sc.collection.objects.link(ob); sc.camera = ob
    p, la = cam_of['p'], cam_of['look_at']
    if flag('eye'): p = [float(v) for v in flag('eye').split(',')]; la = [float(v) for v in flag('at').split(',')]  # a working eye, to judge one shape close
    ob.location = (p[0], -p[2], p[1])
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
        if o.type != 'MESH': continue
        base = len(V); V += [tuple(o.matrix_world @ v.co) for v in o.data.vertices]; F += [[base + i for i in p.vertices] for p in o.data.polygons]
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
    rng = rng_for('sun-check'); b = GAPS['bounds']; n = 4000; seen = 0; stray = 0; strays = []
    for i in range(n):
        p = Vector((rng.uniform(b['x'][0] + 6, b['x'][1] - 6), rng.uniform(WATER_Y, 6.0), rng.uniform(b['z'][0] + 6, b['z'][1] - 6)))
        if lit(p):
            seen += 1
            near = min((((p - Vector((sf['lands'][0], WATER_Y, sf['lands'][1]))) - SUN.normalized() * (p - Vector((sf['lands'][0], WATER_Y, sf['lands'][1]))).dot(SUN.normalized())).length - sf['radiusM'] - 1.5) for sf in GAPS['shafts'])
            stray += near > 0
            if near > 0: strays.append([round(v, 1) for v in p])
    GAPS['check'] = {'points': n, 'seeTheSun': seen, 'ofThoseOutsideEveryShaft': stray, 'note': 'points by the seed between the water and 6 m over the outside areas; rays against the shapes of this script and the plain solids of the other outside things of world/layout.json; outside means more than a shaft radius and 1.5 m from every axis'}
    print('SUNCHECK', GAPS['check']); print('STRAYS', strays)

# Run as the script it is, it bakes; read as a module by another unit's script (pipeline/blender/gate/build.py), it only lends its helpers.
if __name__ == '__main__':
    build()
    objects, mats = to_blender()
    sun_check(objects)
    if flag('out'):
        for row in export(objects, flag('out')): print('MADE', row['file'], row['triangles'], 'triangles', row['bytes'], 'bytes', row['materials'])
    if flag('render'): render(mats, flag('render'), flag('view', f'{UNIT}.look'))
