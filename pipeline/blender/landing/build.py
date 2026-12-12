# Builds the landing's own two near-edge files from world/layout.json and config/showcase.json and writes them as
# binary glTF (kit/03-METHOD.md, The places; kit/06-ASSETS.md, Built assets: the script is the recipe):
#   the dock's low step under the footing of the bow step (units.landing.build.stairs.step-off), and
#   what lies in the flat boat (a piece of the boat's part: the bow board and the coil of rope).
#   blender -b --python pipeline/blender/landing/build.py -- --root <the tree the files are laid in> --out <folder> [--table <the landing's table>]
# --root: the tree whose config/showcase.json and world/layout.json are read (the unit's branch, where the files are laid); without it, this tree's.
# With --table the rows of the two files in that table take the triangles, bytes and materials of what was written.
# Lives only on the bake branch: it imports bpy (addendum 004, rule 13). What it writes goes onto the unit's branch with this branch and commit named.
# The shapes of a board and of its masks are those of the bake that made the landing's other files
# (pipeline/blender/boardwalk/build.py on agent/scenes-near-bake, d1565f3ba69e: Shape, mask, box, plank; copied, so
# that a board of this script reads as a board of that one to the look), cut down to what these two files need.
# The frame of world/layout.json is +y up, -z into the site; Blender's is +z up: a point (x, y, z) stands at (x, -z, y).
# Nothing here is random but through the config's seed, and nothing reads a clock.
import bpy, json, math, os, random, sys
from mathutils import Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))
UNIT = os.path.basename(HERE)
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def flag(name, default=None):
    return ARGS[ARGS.index('--' + name) + 1] if '--' + name in ARGS else default
ROOT = os.path.abspath(flag('root') or os.path.join(HERE, '..', '..', '..'))

CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
LAY = json.load(open(os.path.join(ROOT, CFG['world']['layout']['path']), encoding='utf8'))
SH = json.load(open(flag('shapes') or os.path.join(HERE, 'shapes.json'), encoding='utf8'))
SEED = CFG['seed']
AREA = [a for a in LAY['areas'] if a.get('unit') == UNIT][0]
BUILD = CFG['units'][UNIT]['build']
WATER_Y = AREA['water_level_y']
NORTH = Vector((1, 0, 0))  # world/layout.json, compass: +x is north

def rng_for(name): return random.Random(f'{SEED}:{UNIT}:{name}')
def clamp(v, a=0.0, b=1.0): return max(a, min(b, v))
def nz(x, y, z): return noise.noise(Vector((x, y, z)))
def fbm(x, y, z, octaves=4): return noise.fractal(Vector((x, y, z)), 1.0, 2.0, octaves)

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

PARTS = {}  # part id -> material name -> Shape
def shape(part, material): return PARTS.setdefault(part, {}).setdefault(material, Shape())

def mask(p, normal, extra_moss=0.0):
    """Vertex colour (the look's masks): red where moss gathers (up-facing, north side, low), green where wet gathers (the water line); the third number is how deep in a hollow (0: open), written to the file as blue = 1 - it."""
    t = p[1] - WATER_Y
    up = clamp(normal[1]); north = clamp(0.5 + 0.5 * Vector(normal).dot(NORTH))
    patch = clamp(0.5 + 0.9 * fbm(p[0] * 0.7, p[1] * 0.5, p[2] * 0.7))
    moss = clamp((0.55 * up + 0.45 * north * math.exp(-max(t, 0) / 4.0)) * patch * 1.6 + extra_moss) if t > 0 else 0.0
    wet = 1.0 if t <= 0 else math.exp(-(t / 0.45) ** 2)
    return (moss, wet, 0.0)

def box(sh, f, nu=8, nv=2, nw=1, tile=1.0, size=(1, 1, 1), moss=0.0, dry_top=0.0, face_moss=1.0, top_skin=None, end_sh=None, side_gain=(1.0, 1.0)):
    """A bent box: f(u, v, w) gives the point for u, v, w in 0..1 (length, width, thickness). Six sides, hard edges between them.
    side_gain: the share of the moss and of the wet that every side but the top keeps (a board that lies in a boat, not at the water)."""
    inside = f(0.5, 0.5, 0.5)
    def side(g, na, nb, sa, sb, dry=0.0, fm=1.0, top=None, to=None):
        P = [[g(a / na, b / nb) for b in range(nb + 1)] for a in range(na + 1)]
        UV = [[(a / na * sa / tile, b / nb * sb / tile) for b in range(nb + 1)] for a in range(na + 1)]
        C = []
        for a in range(na + 1):
            row = []
            for b in range(nb + 1):
                normal = (Vector(P[a][b]) - Vector(inside)).normalized()
                m = mask(P[a][b], normal, moss); m = (m[0] * side_gain[0], m[1] * side_gain[1], m[2])
                if top:
                    # The top of a board: moss in the seams, at the board's ends and in broken patches on its face; wet most in its hollows and at its ends; the seams lie deep; stains by the points' blue.
                    p = P[a][b]; seam = b in (0, nb); end = a in (0, na)
                    n1 = clamp(0.5 + 0.9 * fbm(p[0] * top['patchPerM'] + 3, 7, p[2] * top['patchPerM'])); n2 = clamp(0.5 + 0.9 * fbm(p[0] * 5.1 + 40, 2, p[2] * 5.1))
                    lo, hi = top['seamMoss'] if (seam or end) else top['patchMoss'] if n1 > top['patchOver'] else top['bareMoss']
                    hollow = clamp(0.5 + 0.9 * fbm(p[0] * 1.9 + 17, 4, p[2] * 1.9)); wl, wh = top['wet']
                    St = top.get('stain'); stain = (St['deep'][0] + (St['deep'][1] - St['deep'][0]) * clamp(0.5 + 0.9 * fbm(p[0] * St['perM'] + 71, 9, p[2] * St['perM']))) if St else 0.0
                    row.append((lo + (hi - lo) * n2, (top.get('endWet', 1.0) if end else wl + (wh - wl) * (top['seamWet'] if seam else hollow)), top['seamDeep'] if seam else top['endDeep'] if end else stain)); continue
                row.append((m[0] * fm, m[1] * (1 - dry), m[2]) if 0 < a < na and 0 < b < nb else m)
            C.append(row)
        (sh if to is None else to).grid(P, UV, C, inside)
    L, W, T = size
    side(lambda a, b: f(a, b, 1), nu, nv, L, W, dry_top, face_moss, top_skin); side(lambda a, b: f(a, b, 0), nu, nv, L, W)
    side(lambda a, b: f(a, 0, b), nu, nw, L, T); side(lambda a, b: f(a, 1, b), nu, nw, L, T)
    side(lambda a, b: f(0, a, b), nv, nw, W, T, to=end_sh); side(lambda a, b: f(1, a, b), nv, nw, W, T, to=end_sh)

def plank(sh, end_sh, c, ax, az, length, width, thick, rng, ragged=0.012, nu=10, nv=3, moss=0.0, top_skin=None, dry_top=0.8, face_moss=0.45, side_gain=(1.0, 1.0)):
    """One board: c the middle of its top, ax along it, az across it. Never straight, never square at its ends."""
    k = rng.random() * 100
    up = Vector((0, 1, 0))
    def f(u, v, w):
        x = (u - 0.5) * length; z = (v - 0.5) * width
        if u == 0: x -= ragged * (1 + nz(k, v * 9, w * 3))
        if u == 1: x += ragged * (1 + nz(k + 9, v * 9, w * 3))
        yt = 0.003 * (2 * v - 1) ** 2 + 0.0025 * nz(k + x * 2.5, z * 70, 0) + 0.004 * nz(k + x * 0.8, z * 6, 3)
        yb = -thick * (1 + 0.15 * nz(k + x, z * 5, 7))
        y = yt if w == 1 else yb
        return tuple(c + ax * x + az * (z * (1 + 0.04 * nz(k, x * 1.5, 1)) + 0.006 * nz(k + 3, x * 2, 0)) + up * y)
    box(sh, f, nu=nu, nv=nv, nw=1, tile=SH['uvTileM'], size=(length, width, thick), moss=moss, dry_top=dry_top, face_moss=face_moss, top_skin=top_skin, end_sh=end_sh, side_gain=side_gain)

def rope_tube(sh, pts, r, R):
    """A laid rope along points: a round sweep closed at both ends, its strands as ribs that turn round it with grooves between them; the sheet's grain runs along it."""
    pts = [Vector(p) for p in pts]; n = len(pts); segs = R['segs']; tile = R['tileM']; shut = 0.02
    tang = [((pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()) for i in range(n)]
    ref = Vector((0, 1, 0)) if abs(tang[0].y) < 0.9 else Vector((1, 0, 0))
    side = tang[0].cross(ref).normalized()
    P, UV, C = [], [], []; run = 0.0
    rings = [(-1, shut)] + [(i, 1.0) for i in range(n)] + [(n, shut)]
    for i, scale in rings:
        ii = clamp(i, 0, n - 1)
        if 0 < i < n: run += (pts[i] - pts[i - 1]).length
        side = (side - tang[ii] * side.dot(tang[ii])).normalized(); upv = tang[ii].cross(side)
        row, uvr, cr = [], [], []
        for j in range(segs + 1):
            a = 2 * math.pi * j / segs; dirn = side * math.cos(a) + upv * math.sin(a)
            rib = 0.5 + 0.5 * math.cos(R['strands'] * a + 2 * math.pi * R['strandTurnsPerM'] * run); groove = 1 - rib
            p = pts[ii] + dirn * (r * scale * (1 - R['strandDeep'] * groove))
            if i == n: p += tang[ii] * (r * 0.3)
            if i == -1: p -= tang[ii] * (r * 0.3)
            wl, wh = R['wet']; wet = wl + (wh - wl) * clamp(0.5 + 0.9 * fbm(p.x * 1.7, p.y * 0.8 + 5, p.z * 1.7))
            row.append(tuple(p)); uvr.append((run / tile, j / segs * max(1, round(2 * math.pi * r / tile)))); cr.append((R['moss'], wet, R['strandDark'] * groove))
        P.append(row); UV.append(uvr); C.append(cr)
    for k in range(len(P) - 1):
        inner = tuple(pts[clamp(rings[k][0], 0, n - 1)].lerp(pts[clamp(rings[k + 1][0], 0, n - 1)], 0.5))
        sh.grid(P[k:k + 2], UV[k:k + 2], C[k:k + 2], inner)

def solid_named(word):
    return next(s for s in AREA['solids'] if s['name'].startswith(word))

def step_box(key):
    """The box of a way of steps as src/scenes/area.ts reads it (lineOf, stairsOf) for a way of one step: its two ends on the path, trimmed, the footing's height, its width."""
    s = BUILD['stairs'][key]; i0, i1 = s['path']; a, b = Vector(AREA['path'][i0]['p']), Vector(AREA['path'][i1]['p'])
    d = Vector((b.x - a.x, 0, b.z - a.z)); d.normalize(); a = a + d * s.get('trimStartM', 0); b = b - d * s.get('trimEndM', 0)
    if s['rises'] != 2: raise SystemExit(f'{key}: this script lays one step; the config gives {s["rises"] - 1}')
    return {'a': a, 'b': b, 'd': d, 'across': Vector((-d.z, 0, d.x)), 'run': Vector((b.x - a.x, 0, b.z - a.z)).length, 'top': a.y + (b.y - a.y) / 2, 'low': min(a.y, b.y), 'half': s['widthM'] / 2}

def low_step(key):
    """The bow step as a low step of the dock: boards square to the dock's edge on two bearers, between the dock and the bow of the boat at its rest. Every point lies
    inside the step's own box (under its footing, over the lower floor, no wider and no longer than it): the walk's footing stays the step the config gives."""
    T = SH['lowStep']; part = f'{UNIT}.{key}'; sh = shape(part, SH['wood']); ends = shape(part, SH['endMaterial']); rng = rng_for(f'low-step:{part}'); B = step_box(key)
    ax, az = Vector((1, 0, 0)), Vector((0, 0, 1)); top = B['top'] - T['topUnderFootM']
    for bd in T['boards']:
        plank(sh, ends, Vector((bd['x'], top, bd['z'] + bd['widthM'] / 2)), ax, az, bd['lengthM'], bd['widthM'], T['thickM'], rng, ragged=T['raggedM'], nu=T['rows'], nv=3, top_skin=T['topSkin'], dry_top=T['dryFace'], face_moss=T['mossFace'])
    for br in T['bearers']:
        z0, z1 = br['z']; under = top - T['thickM'] * 1.15 - T['bearerUnderM']
        plank(sh, ends, Vector((br['x'], under, (z0 + z1) / 2)), az, ax, z1 - z0, br['wideM'], br['thickM'], rng, ragged=T['raggedM'], nu=6, nv=2, dry_top=T['dryFace'], face_moss=T['mossFace'])
    pts = [p for shp in PARTS[part].values() for p in shp.v]; mid = (B['a'] + B['b']) / 2; m = T['insideM']
    along = max(abs((p[0] - mid.x) * B['d'].x + (p[2] - mid.z) * B['d'].z) for p in pts); wide = max(abs((p[0] - mid.x) * B['across'].x + (p[2] - mid.z) * B['across'].z) for p in pts)
    high = max(p[1] for p in pts); low = min(p[1] for p in pts)
    print('LOW STEP', json.dumps({'part': part, 'footingM': B['top'], 'highestM': round(high, 4), 'lowestM': round(low, 4), 'lowerFloorM': B['low'], 'widestFromTheMiddleM': round(wide, 4), 'halfTheStepsWidthM': B['half'],
                                  'farthestAlongM': round(along, 4), 'halfTheStepsRunM': round(B['run'] / 2, 4), 'nearestTheBoatZ': round(max(p[2] for p in pts), 4)}))
    if high > B['top'] - m or low < B['low'] + m or wide > B['half'] - m or along > B['run'] / 2 - m: raise SystemExit(f'a point of {part} lies out of the step\'s box')

def boat_dressing():
    """What lies in the flat boat at the landing: boards across its bow end, laid over the rim, and a coil of rope on them with its loose end across the boards (S01).
    Made in the boat's box of the layout at its rest; the scene moves it with the boat. The boat itself is the escape's one made file: this file holds no board of the hull."""
    T = SH['boatDressing']; Bb, R = T['bowBoard'], T['rope']; s = solid_named('Flat boat'); part = f"{UNIT}.{'-'.join(s['name'].lower().split())}#{T['piece']}"
    sh = shape(part, Bb.get('material', SH['wood'])); ends = shape(part, Bb.get('endMaterial', SH['endMaterial'])); rng = rng_for(f'dressing:{part}')
    c = Vector(s['centre']); w, hgt, L = s['size']; ax, az = Vector((1, 0, 0)), Vector((0, 0, 1))
    if s.get('turn_y_deg'): raise SystemExit('the boat is turned in the layout: this script lays it square')
    toward = Vector(AREA['path'][BUILD['stairs']['step-off']['path'][1]]['p']); bow = 1 if (toward - c).dot(az) > 0 else -1
    rim = c.y + hgt / 2; top = rim + Bb['topOverRimM']; front = c.z + bow * (L / 2 + Bb['frontOverBowM']); at = front
    for i, wd in enumerate(Bb['boards']):
        mid = at - bow * wd / 2
        plank(sh, ends, Vector((c.x, top - 0.0015 * i, mid)), ax, az, w + 2 * Bb['overhangM'] - rng.uniform(0, 0.02), wd, Bb['thickM'], rng, ragged=Bb['raggedM'], nu=Bb['rows'], nv=3, top_skin=Bb['topSkin'], dry_top=Bb['dryFace'], face_moss=Bb['mossFace'], side_gain=(0.25, 0.5))
        at = at - bow * (wd + Bb['seamM'])
    rope = shape(part, R['material']); rr = R['thickM'] / 2; m = R['turns'] * R['cuts']; ph = rng.uniform(0, 30)
    mid = Vector((c.x + R['asideM'], 0, c.z + bow * (L / 2 - R['fromBowM'])))
    line = []
    for t in range(m + 1):
        a = ph + 2 * math.pi * t / R['cuts']; rad = R['radiusM'] * (1 + R['wobble'] * nz(ph, t * 0.21, 1.7)) - R['narrowM'] * t / m
        p = mid + (ax * math.cos(a) + az * math.sin(a)) * rad
        line.append(Vector((p.x, top + 0.006 + rr + 2 * rr * R['stackOfRope'] * t / R['cuts'], p.z)))
    # The loose end: off the coil's first turn, down onto the boards and across them in a slack line.
    Tl = R['tail']; first = line[0]; way = (ax * math.cos(math.radians(Tl['toDeg'])) + az * math.sin(math.radians(Tl['toDeg']))); sidew = Vector((-way.z, 0, way.x)); tail = []
    for u in range(1, Tl['cuts'] + 1):
        q = u / Tl['cuts']; p = first + way * (Tl['lengthM'] * q) + sidew * (Tl['waveM'] * math.sin(2 * math.pi * Tl['wavePerM'] * Tl['lengthM'] * q / (2 * math.pi)) * q)
        tail.append(Vector((p.x, top + 0.006 + rr, p.z)))
    line = list(reversed(tail)) + line
    rope_tube(rope, line, rr, R)
    pts = [p for shp in PARTS[part].values() for p in shp.v]; low = min(p[1] for p in pts); high = max(p[1] for p in pts)
    wide = max(abs(p[0] - c.x) for p in pts); far = max(abs(p[2] - c.z) for p in pts); proud = CFG['units']['escape']['build']['stone']['proudM']
    print('BOAT DRESSING', json.dumps({'part': part, 'bowIsToward': bow, 'rimM': round(rim, 4), 'boardsTopM': round(top, 4), 'lowestM': round(low, 4), 'highestM': round(high, 4), 'overRimAtMostM': T['overRimAtMostM'],
                                      'widestFromTheMiddleM': round(wide, 4), 'halfTheBoatsWidthM': w / 2, 'farthestAlongM': round(far, 4), 'halfTheBoatsLengthM': L / 2, 'proudM': proud,
                                      'reachesAcrossM': round(max(p[0] for p in pts) - min(p[0] for p in pts), 4)}))
    if high > rim + T['overRimAtMostM'] or low < c.y - hgt / 2 or wide > w / 2 + proud - 0.005 or far > L / 2 + proud - 0.005: raise SystemExit(f'{part}: a thing in the boat lies out of the boat\'s box by more than the config allows')

def to_blender():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    mats = {}; made = []
    for part, by_mat in PARTS.items():
        for mat, sh in by_mat.items():
            if not sh.f: continue
            me = bpy.data.meshes.new(f'{part}:{mat}')
            me.from_pydata([(p[0], -p[2], p[1]) for p in sh.v], [], sh.f)
            uv = me.uv_layers.new(name='UVMap'); col = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
            for li, loop in enumerate(me.loops): uv.data[li].uv = sh.uv[loop.vertex_index]
            for vi, cc in enumerate(sh.col): col.data[vi].color = (cc[0], cc[1], 1.0 - cc[2], 1.0)  # the third number of a shape is how deep in a hollow; the file's blue is how open
            for poly in me.polygons: poly.use_smooth = True
            if mat not in mats: mats[mat] = bpy.data.materials.new(mat); mats[mat].use_backface_culling = True
            me.materials.append(mats[mat]); me.update()
            ob = bpy.data.objects.new(f'{part}:{mat}', me); ob['part'] = part; bpy.context.scene.collection.objects.link(ob); made.append(ob)
    bpy.context.view_layer.update()
    return made

def export(objects, out):
    os.makedirs(out, exist_ok=True); rows = []
    for part in sorted({o['part'] for o in objects}):
        bpy.ops.object.select_all(action='DESELECT')
        mine = [o for o in objects if o['part'] == part]
        for o in mine: o.select_set(True)
        bpy.context.view_layer.objects.active = mine[0]
        file = os.path.join(out, part.replace('.', '-').replace('#', '.') + '.glb')
        bpy.ops.export_scene.gltf(filepath=file, export_format='GLB', use_selection=True, export_yup=True, export_apply=True, export_tangents=True,
                                  export_normals=True, export_texcoords=True, export_materials='EXPORT', export_vertex_color='ACTIVE', export_all_vertex_colors=True,
                                  export_active_vertex_color_when_no_material=True, export_extras=False, export_animations=False, export_cameras=False, export_lights=False)
        rows.append({'part': part.split('#')[0], **({'piece': part.split('#')[1]} if '#' in part else {}), 'file': os.path.basename(file), 'materials': sorted({o.data.materials[0].name for o in mine}),
                     'triangles': sum(len(p.vertices) - 2 for o in mine for p in o.data.polygons), 'bytes': os.path.getsize(file)})
    return rows

def lay_rows(table_path, rows):
    """The rows of the written files in the landing's table: each keeps its place and takes what was written; a row the table lacks stops the script."""
    table = json.load(open(table_path, encoding='utf8'))
    for row in rows:
        at = [i for i, r in enumerate(table['parts']) if r['part'] == row['part'] and r.get('piece') == row.get('piece')]
        if len(at) != 1: raise SystemExit(f"{row['file']}: {len(at)} rows of the table for it")
        table['parts'][at[0]] = {**table['parts'][at[0]], **row}
    json.dump(table, open(table_path, 'w', encoding='utf8'), indent=1)

if __name__ == '__main__':
    low_step('step-off')
    boat_dressing()
    if flag('out'):
        rows = export(to_blender(), flag('out'))
        for row in rows: print('MADE', row['file'], row['triangles'], 'triangles', row['bytes'], 'bytes', row['materials'])
        if flag('table'): lay_rows(flag('table'), rows)
