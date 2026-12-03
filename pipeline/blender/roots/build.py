# Builds the stone of the unit whose folder this file lies in, from world/layout.json and config/showcase.json,
# and writes it as binary glTF (kit/03-METHOD.md, The places; kit/06-ASSETS.md, Built assets: the script is the recipe).
#   blender -b --python pipeline/blender/<unit>/build.py -- --out <folder> [--render <png>] [--view <view of the config>]
# Lives only on the bake branch: it imports bpy. What it writes goes onto the unit's branch with this branch and commit named.
# The frame of world/layout.json is +y up, -z into the site; Blender's is +z up: a point (x, y, z) stands at (x, -z, y).
# Every solid of the layout keeps its box: the blocks fill it and none stands outside it. A hole of the layout (kind void) is left open.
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
SH = json.load(open(flag('shapes') or os.path.join(HERE, 'shapes.json'), encoding='utf8'))
SEED = CFG['seed']
AREA = [a for a in LAY['areas'] if a.get('unit') == UNIT][0]
SUN = Vector(LAY['sun']['on_arrival']['direction_to_sun'])
ST = SH['stone']

def rng_for(name): return random.Random(f'{SEED}:{UNIT}:{name}')
def lerp(a, b, t): return a + (b - a) * t
def slug(name):
    s = ''.join(c.lower() if c.isalnum() else '-' for c in name)
    while '--' in s: s = s.replace('--', '-')
    return s.strip('-')

class Shape:
    """The triangles of one material of one part, gathered in the layout's frame."""
    def __init__(self): self.v, self.f, self.uv = [], [], []
    def add(self, V, F, UV):
        base = len(self.v); self.v += V; self.uv += UV
        self.f += [[base + i for i in f] for f in F]

PARTS = {}  # part id -> material name -> Shape
def shape(part, material): return PARTS.setdefault(part, {}).setdefault(material, Shape())

def box_of(s): return [s['centre'][i] - s['size'][i] / 2 for i in range(3)], [s['centre'][i] + s['size'][i] / 2 for i in range(3)]
VOIDS = [box_of(s) for s in AREA['solids'] if s['kind'] == 'void']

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

def block(sh, lo, hi, rng, tile=1.0):
    """One stone: a box with worn edges, its faces worn in and out by a field of its place, a corner knocked off here and there."""
    c = [(lo[i] + hi[i]) / 2 for i in range(3)]; h = [(hi[i] - lo[i]) / 2 for i in range(3)]
    r = min(rng.uniform(*ST['edgeM']), min(h) * 0.45); off = rng.uniform(0, 1000)
    chips = {k: rng.uniform(0.3, 1.0) * ST['chipM'] for k in range(8) if rng.random() < ST['chipShare01']}
    def place(q):
        inner = [max(-(h[i] - r), min(h[i] - r, q[i])) for i in range(3)]; d = Vector([q[i] - inner[i] for i in range(3)])
        p = Vector(inner) + (d.normalized() * r if d.length > 1e-9 else Vector((0, 0, 0)))
        k = (q[0] > 0) + 2 * (q[1] > 0) + 4 * (q[2] > 0)
        if k in chips:   # a knocked-off corner: the nearer the corner, the further in
            corner = Vector([h[i] if q[i] > 0 else -h[i] for i in range(3)]); near = max(0.0, 1.0 - (Vector(q) - corner).length / (chips[k] * 4))
            p -= corner.normalized() * chips[k] * near * near
        w = Vector(c) + p; s = ST['wearScaleM']
        n = Vector((noise.noise(Vector((w.x / s, w.y / s, w.z / s + off))), noise.noise(Vector((w.x / s + 31.7, w.y / s, w.z / s + off))), noise.noise(Vector((w.x / s, w.y / s + 17.3, w.z / s + off)))))
        return tuple(w + n * ST['wearM'])
    V, F, UV = [], [], []
    for a in range(3):
        b, d = (a + 1) % 3, (a + 2) % 3; tb, td = ticks(h[b], r, ST['cellM']), ticks(h[d], r, ST['cellM'])
        for sgn in (-1, 1):
            base = len(V)
            for i in tb:
                for j in td:
                    q = [0, 0, 0]; q[a] = sgn * h[a]; q[b] = i; q[d] = j
                    V.append(place(q)); UV.append(((c[b] + i) / tile, (c[d] + j) / tile))
            nb, nd = len(tb), len(td)
            for i in range(nb - 1):
                for j in range(nd - 1):
                    k0, k1, k2, k3 = base + i * nd + j, base + (i + 1) * nd + j, base + (i + 1) * nd + j + 1, base + i * nd + j + 1
                    F.append([k0, k1, k2, k3] if sgn > 0 else [k0, k3, k2, k1])
    sh.add(V, F, UV)

def plain(sh, lo, hi):
    V = [(x, y, z) for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]
    sh.add(V, [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]], [(0, 0)] * 8)

def laid(s):
    """How a solid of the layout is laid up: which axis its courses run along, which its blocks, and from which ranges."""
    k, z = s['kind'], s['size']; run = 2 if z[2] >= z[0] else 0
    if k == 'wall': return 'wall', 1, run, ST['wall']['courseM'], ST['wall']['blockM']
    if k == 'pillar': return 'pier', 1, None, ST['pier']['courseM'], None
    if k == 'floor': return 'floor', 0, 2, ST['floor']['acrossM'], ST['floor']['blockM']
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

def build():
    facts = {'solids': 0, 'blocks': 0, 'leftOpen': [s['name'] for s in AREA['solids'] if s['kind'] == 'void']}
    for s in AREA['solids']:
        how = laid(s)
        if not how: continue
        kind, course, run, course_r, run_r = how; part = f'{UNIT}.{slug(s["name"])}'; rng = rng_for(s['name']); lo, hi = box_of(s)
        sh = shape(part, slug(ST[kind]['material'])); facts['solids'] += 1
        boxes = []
        for s_lo, s_hi in steps_of(s) if kind == 'vault' else [(lo, hi)]:
            rows = cuts(s_lo[course], s_hi[course], course_r, rng) if course_r else [s_lo[course], s_hi[course]]
            for i in range(len(rows) - 1):
                runs = cuts(s_lo[run], s_hi[run], run_r, rng, first=rng.uniform(run_r[0] * 0.5, run_r[1])) if run_r else ([s_lo[run], s_hi[run]] if run is not None else [None, None])
                for j in range(len(runs) - 1):
                    b_lo, b_hi = list(s_lo), list(s_hi); b_lo[course], b_hi[course] = rows[i], rows[i + 1]
                    if run is not None: b_lo[run], b_hi[run] = runs[j], runs[j + 1]
                    boxes.append((b_lo, b_hi))
        for v in VOIDS: boxes = [piece for b in boxes for piece in without(b[0], b[1], v[0], v[1])]
        for b_lo, b_hi in boxes:
            if min(b_hi[a] - b_lo[a] for a in range(3)) < ST['sliverM']: continue
            j = rng.uniform(*ST['jointM']) / 2; proud = rng.uniform(*ST['proudM'])
            thin = min(range(3), key=lambda a: hi[a] - lo[a])       # the solid's thin way: its face. A block stands back from it or up to it, never past the solid's box
            l2, h2 = list(b_lo), list(b_hi)
            for a in range(3):
                if a == thin: l2[a] += max(0.0, -proud) ; h2[a] -= max(0.0, -proud)
                else: l2[a] += j; h2[a] -= j
            block(sh, l2, h2, rng); facts['blocks'] += 1
        core = [(list(lo), list(hi))]
        for v in VOIDS: core = [piece for b in core for piece in without(b[0], b[1], v[0], v[1])]
        for c_lo, c_hi in core:
            l2 = [c_lo[a] + ST['backM'] for a in range(3)]; h2 = [c_hi[a] - ST['backM'] for a in range(3)]
            if all(h2[a] > l2[a] for a in range(3)): plain(shape(part, 'core'), l2, h2)
    return facts

def to_blender():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    mats, made = {}, []
    for part, by_mat in PARTS.items():
        for mat, sh in by_mat.items():
            if not sh.f: continue
            me = bpy.data.meshes.new(f'{part}:{mat}'); me.from_pydata([(p[0], -p[2], p[1]) for p in sh.v], [], sh.f)
            uv = me.uv_layers.new(name='UVMap')
            for li, loop in enumerate(me.loops): uv.data[li].uv = sh.uv[loop.vertex_index]
            for poly in me.polygons: poly.use_smooth = mat != 'core'
            if mat not in mats: mats[mat] = bpy.data.materials.new(mat)
            me.materials.append(mats[mat]); me.update()
            ob = bpy.data.objects.new(f'{part}:{mat}', me); ob['part'] = part
            bpy.context.scene.collection.objects.link(ob); made.append(ob)
    bpy.context.view_layer.update()
    return made, mats

def export(objects, out, facts):
    os.makedirs(out, exist_ok=True); table = []
    for part in sorted({o['part'] for o in objects}):
        bpy.ops.object.select_all(action='DESELECT'); mine = [o for o in objects if o['part'] == part]
        for o in mine: o.select_set(True)
        bpy.context.view_layer.objects.active = mine[0]
        file = os.path.join(out, part.split('.', 1)[1] + '.glb')
        bpy.ops.export_scene.gltf(filepath=file, export_format='GLB', use_selection=True, export_yup=True, export_apply=True, export_tangents=True, export_normals=True,
                                  export_texcoords=True, export_materials='EXPORT', export_extras=False, export_animations=False, export_cameras=False, export_lights=False)
        table.append({'part': part, 'file': os.path.basename(file), 'materials': sorted({o.data.materials[0].name for o in mine}),
                      'triangles': sum(len(p.vertices) - 2 for o in mine for p in o.data.polygons), 'bytes': os.path.getsize(file)})
    json.dump({'unit': UNIT, 'seed': SEED, 'blender': bpy.app.version_string, 'frame': 'the frame of world/layout.json, metres, +y up; every file stands at its place with no pose',
               'parts': table, 'stone': facts}, open(os.path.join(out, 'models.json'), 'w', encoding='utf8'), indent=1)
    return table

def render(mats, png, view):
    """A working look at the stone alone, from the camera the layout gives the view's picture. Never the world's own frame."""
    Rr = SH['render']; sc = bpy.context.scene
    cam_of = [c for a in LAY['areas'] for c in a.get('cameras', []) if c['picture'] == CFG['keys'][CFG['views'][view]['beside']]['now']][0]
    p, la = cam_of['p'], cam_of['look_at']
    if flag('eye'): p = [float(v) for v in flag('eye').split(',')]; la = [float(v) for v in flag('at').split(',')]
    for name, m in mats.items():
        m.use_nodes = True; bsdf = m.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value = (*Rr['colours'].get(name, [0.4, 0.4, 0.4]), 1); bsdf.inputs['Roughness'].default_value = 0.85
    cam = bpy.data.cameras.new('view'); ob = bpy.data.objects.new('view', cam); sc.collection.objects.link(ob); sc.camera = ob
    ob.location = (p[0], -p[2], p[1])
    d = Vector((la[0] - p[0], -(la[2] - p[2]), la[1] - p[1])); ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cam.sensor_fit = 'VERTICAL'; cam.angle_y = math.radians(float(flag('vfov', cam_of['vfov_deg']))); cam.clip_start = 0.02; cam.clip_end = 200
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = Rr['sun']; sun.angle = math.radians(2); so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so)
    so.rotation_euler = Vector((SUN.x, -SUN.z, SUN.y)).to_track_quat('Z', 'Y').to_euler()
    lamp = bpy.data.lights.new('lamp at the eye', 'POINT'); lamp.energy = Rr['lampW']; lamp.color = Rr['lampColour']; lamp.shadow_soft_size = 0.1
    lo = bpy.data.objects.new('lamp at the eye', lamp); sc.collection.objects.link(lo); lo.location = (p[0], -p[2], p[1] + 0.3)
    dark = bpy.data.materials.new('dark beyond'); dark.use_nodes = True; dark.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value = (*Rr['colours']['core'], 1)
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

facts = build()
print('STONE', json.dumps(facts))
objects, mats = to_blender()
if flag('out'):
    for row in export(objects, flag('out'), facts): print('MADE', row['file'], row['triangles'], 'triangles', row['bytes'], 'bytes', row['materials'])
if flag('render'): render(mats, flag('render'), flag('view', 'roots.test'))
