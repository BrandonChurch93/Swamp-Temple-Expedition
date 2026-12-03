# Builds the shapes of the unit whose folder this file lies in, from world/layout.json and config/showcase.json,
# and writes them as binary glTF (kit/03-METHOD.md, The places; kit/06-ASSETS.md, Built assets: the script is the recipe).
#   blender -b --python pipeline/blender/<unit>/build.py -- --out <folder> [--render <png>] [--view <view of the config>] [--fog 0]
# Lives only on the bake branch: it imports bpy. What it writes goes onto the unit's branch with this branch and commit named.
# The frame of world/layout.json is +y up, -z into the site; Blender's is +z up: a point (x, y, z) stands at (x, -z, y).
# The form follows scenes_near_builder's pipeline/blender/boardwalk/build.py on agent/scenes-near-bake; no line of it is read from here.
import bpy, hashlib, json, math, os, random, sys
from mathutils import Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
UNIT = os.path.basename(HERE)
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def flag(name, default=None):
    return ARGS[ARGS.index('--' + name) + 1] if '--' + name in ARGS else default

CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
LAY = json.load(open(os.path.join(ROOT, CFG['world']['layout']['path']), encoding='utf8'))
LOOKS = json.load(open(os.path.join(ROOT, 'config', 'look.json'), encoding='utf8'))
SH = json.load(open(flag('shapes') or os.path.join(HERE, 'shapes.json'), encoding='utf8'))
SEED = CFG['seed']
AREA = [a for a in LAY['areas'] if a.get('unit') == UNIT][0]
SUN = Vector(LAY['sun']['on_arrival']['direction_to_sun'])
WATER_Y = LAY['water_level_y']

def rng_for(name): return random.Random(f'{SEED}:{UNIT}:{name}')
def fbm(x, y, z, octaves=4): return noise.fractal(Vector((x, y, z)), 1.0, 2.0, octaves)
def nz(x, y, z): return noise.noise(Vector((x, y, z)))
def slug(name): return ''.join(c.lower() if c.isalnum() else '-' for c in name).strip('-').replace('--', '-').replace('--', '-')
def lerp(a, b, t): return a + (b - a) * t

class Shape:
    """The triangles of one material of one part, gathered in the layout's frame."""
    def __init__(self): self.v, self.f, self.uv = [], [], []
    def add(self, V, F, UV):
        base = len(self.v); self.v += V; self.uv += UV
        self.f += [[base + i for i in f] for f in F]

PARTS = {}  # part id -> material name -> Shape
def shape(part, material): return PARTS.setdefault(part, {}).setdefault(material, Shape())

def ico(steps):
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=steps, radius=1.0)
    V = [tuple(v.co) for v in bm.verts]; F = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
    return V, F

def tube(sh, pts, radii, segs=8, tile=2.0):
    """A round length along points of the layout's frame, each ring with its own radius; closed at its far end."""
    V, F, UV = [], [], []; n = len(pts); along = 0.0; side = None
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        side = (side - d * side.dot(d)).normalized() if side is not None else d.orthogonal().normalized()
        up = d.cross(side)
        if i: along += (p - pts[i - 1]).length
        for k in range(segs + 1):
            a = 2 * math.pi * k / segs
            V.append(tuple(p + (side * math.cos(a) + up * math.sin(a)) * radii[i])); UV.append((k / segs * max(1, round(2 * math.pi * radii[0] / tile)), along / tile))
    for i in range(n - 1):
        for k in range(segs):
            a, b = i * (segs + 1) + k, (i + 1) * (segs + 1) + k
            F.append([a, a + 1, b + 1, b])
    tip = len(V); V.append(tuple(pts[-1])); UV.append((0.5, along / tile))
    F += [[(n - 1) * (segs + 1) + k, (n - 1) * (segs + 1) + k + 1, tip] for k in range(segs)]
    sh.add(V, F, UV)

def look_camera():
    return [c for a in LAY['areas'] for c in a.get('cameras', []) if c['picture'] == CFG['keys']['LOOK']['now']][0]

def ray_of(cam, u01, vFromTop01):
    """The eye ray of a camera of world/layout.json through a point of its picture, in the layout's frame."""
    p, la = Vector(cam['p']), Vector(cam['look_at']); f = (la - p).normalized(); r = f.cross(Vector((0, 1, 0))).normalized(); u = r.cross(f)
    t = math.tan(math.radians(cam['vfov_deg']) / 2); aspect = cam['picture_size'][0] / cam['picture_size'][1]
    return p, (f + r * ((2 * u01 - 1) * t * aspect) + u * ((1 - 2 * vFromTop01) * t)).normalized()

def the_trunk():
    return max((s for s in AREA['solids'] if s['kind'] == 'tree'), key=lambda s: s['size'][1])

def crown_frame():
    """Where the crown stands: its top from the layout's trunk, its width and lower edge from LOOK through LOOK's camera."""
    Cn = SH['crown']; t = the_trunk(); cam = look_camera(); axis = Vector(t['centre'])
    top = t['centre'][1] + t['size'][1] / 2
    def at_trunk(u01, v01):
        p, d = ray_of(cam, u01, v01); return p + d * ((axis.z - p.z) / d.z)   # the upright plane through the trunk's axis, across the route
    L, R, E = at_trunk(Cn['inLook']['left01'], Cn['inLook']['lowerEdgeFromTop01']), at_trunk(Cn['inLook']['right01'], Cn['inLook']['lowerEdgeFromTop01']), at_trunk(0.5, Cn['inLook']['lowerEdgeFromTop01'])
    return {'axis': [axis.x, axis.z], 'topM': top, 'boundsTopM': AREA['bounds']['max'][1], 'lowerEdgeM': E.y, 'widthM': R.x - L.x, 'leftM': L.x, 'rightM': R.x,
            'trunkRadiusM': t['size'][0] / 2, 'fromLookCameraM': (Vector((axis.x, 0, axis.z)) - Vector((cam['p'][0], 0, cam['p'][2]))).length,
            'topOfLooksFrameAtTheTrunkM': at_trunk(0.5, 0.0).y}

def crown(part):
    Cn = SH['crown']; fr = crown_frame(); rng = rng_for('crown')
    bark, leaf, moss = shape(part, 'bark-of-the-heart-tree'), shape(part, 'canopy-leaf'), shape(part, 'hanging-moss')
    ax, az = fr['axis']; yl, yt = fr['lowerEdgeM'], min(fr['topM'], fr['boundsTopM']); R = fr['widthM'] / 2; r0 = fr['trunkRadiusM']
    def under(rho): return yl + (yt - yl) * Cn['underDomeRise01'] * (1 - min(rho, 1.0)) ** 1.5     # the underside: lowest at the skirt, higher at the trunk
    def over(rho): return yl + (yt - yl) * math.sqrt(max(0.0, 1 - min(rho, 1.0) ** 2.2))           # the top: a dome that ends at the skirt
    ends = []   # where leaves gather: (point, weight)
    bones = []  # the points of the limbs and the leader: a spray's twig grows from the nearest
    def limb(start, azim, reach, rise_to, radius, name, depth=0):
        n = 14 if depth == 0 else 9; pts, radii = [], []; k = rng.random() * 50
        for i in range(n + 1):
            t = i / n; d = reach * t ** 0.9
            w = Cn['limbWanderM'] * t * (1 if depth == 0 else 0.6)
            p = Vector((start.x + math.cos(azim) * d + w * nz(k, t * 2.3, 0), lerp(start.y, rise_to, t ** 0.62) + w * 0.6 * nz(k, 0, t * 2.1), start.z + math.sin(azim) * d + w * nz(0, k, t * 2.3)))
            pts.append(p); radii.append(lerp(radius, Cn['limbEndRadiusM'], t ** 0.8))
        tube(bark, pts, radii, segs=10 if depth == 0 else 7, tile=Cn['uvTileM'])
        bones.extend(pts[2:])
        for t, wgt in ((0.62, 0.8), (0.82, 1.0), (1.0, 0.9)) if depth == 0 else ((0.7, 0.75), (1.0, 0.85)): ends.append((pts[round(t * n)], wgt))
        if depth == 0:
            for q in range(rng.randint(*Cn['twigs'])):
                t = rng.uniform(0.32, 0.8); at = pts[round(t * n)]; turn = math.radians(rng.uniform(*Cn['twigTurnDeg'])) * rng.choice((-1, 1))
                rho = math.hypot(at.x - ax, at.z - az) / R; length = reach * rng.uniform(*Cn['twigLength01'])
                rho_end = min(1.0, rho + length / R * 0.8)
                limb(at, azim + turn, length, lerp(under(rho_end), over(rho_end), rng.uniform(0.35, 0.75)), radii[round(t * n)] * 0.62, f'{name}.{q}', 1)
    count = rng.randint(*Cn['limbs'])
    for i in range(count):
        azim = 2 * math.pi * (i + rng.uniform(-0.28, 0.28)) / count
        fork = yl - rng.uniform(*Cn['limbForkBelowLowerEdgeM']) + (yt - yl) * 0.5 * (i % 3) / 3     # the limbs leave the trunk at three heights
        reach = R * rng.uniform(*Cn['limbReach01']); rho = reach / R
        start = Vector((ax + math.cos(azim) * r0 * 0.5, fork, az + math.sin(azim) * r0 * 0.5))
        limb(start, azim, reach, lerp(under(rho), over(rho), rng.uniform(0.3, 0.6)), r0 * rng.uniform(*Cn['limbRadiusOfTrunk']), f'limb{i}')
    # The leader: the trunk's own top runs on into the crown and ends under its top.
    lead = [Vector((ax + 0.5 * nz(7, t, 0), lerp(yl - 1.0, yt - 1.2, t), az + 0.5 * nz(0, t, 7))) for t in [i / 8 for i in range(9)]]
    tube(bark, lead, [lerp(r0 * 0.95, 0.12, t ** 1.3) for t in [i / 8 for i in range(9)]], segs=12, tile=Cn['uvTileM'])
    bones.extend(lead[2:])
    for i in range(rng.randint(*Cn['topMasses'])):
        a = rng.uniform(0, 2 * math.pi); rho = rng.uniform(0.0, 0.5)
        ends.append((Vector((ax + math.cos(a) * rho * R, lerp(under(rho), over(rho), rng.uniform(0.6, 0.85)), az + math.sin(a) * rho * R)), 1.15))
    ends.append((Vector((ax, yt, az)), 1.25))                    # one mass over the trunk's own top
    rings = int(Cn['shellRings'])
    for k in range(rings):                                      # the umbrella's own leaves, ring by ring: whole from every side
        rho = (k + 0.5) / rings; n = max(3, round(2 * math.pi * rho * R / Cn['shellSpacingM'])); a0 = rng.uniform(0, 2 * math.pi)
        for i in range(n):
            a = a0 + 2 * math.pi * (i + rng.uniform(-0.3, 0.3)) / n; q = min(1.0, max(0.0, rho + rng.uniform(-0.4, 0.4) / rings))
            ends.append((Vector((ax + math.cos(a) * q * R, lerp(under(q), over(q), rng.uniform(*Cn['shellHeight01'])), az + math.sin(a) * q * R)), rng.uniform(0.7, 1.0)))
    masses = []; pieces = 0; twigs = 0
    def piece(at, out, up, length, width):
        """One small flat leaf piece: a lozenge that lies along `out`, flat to `up`."""
        side = out.cross(up).normalized(); tip = out.normalized() * length / 2
        V = [at - tip, at + side * width / 2, at + tip, at - side * width / 2]
        leaf.add([(min(max(v.x, fr['leftM']), fr['rightM']), min(max(v.y, yl), yt), v.z) for v in V], [(0, 1, 2), (0, 2, 3)], [(0.0, 0.5), (0.5, 0.0), (1.0, 0.5), (0.5, 1.0)])
    for c, wgt in ends:
        r = rng.uniform(*Cn['massRadiusM']) * wgt; sq = Cn['massSquash']
        rho = math.hypot(c.x - ax, c.z - az) / R; tall = r * sq
        cy = min(max(c.y + r * sq * 0.35, under(rho) + r * sq * 0.5), yt - tall)
        if rho > 0.7: cy -= rng.uniform(*Cn['skirtDropM']) * (rho - 0.7) / 0.3      # the skirt hangs
        cy = max(cy, yl + tall)                                                       # and no leaf hangs under the lower edge read off LOOK
        far = math.hypot(c.x - ax, c.z - az); most = R - r                            # no spray passes the width read off LOOK
        if far > most > 0: c = Vector((ax + (c.x - ax) * most / far, c.y, az + (c.z - az) * most / far))
        c = Vector((c.x, cy, c.z)); masses.append((c, r))
        # The spray's own twigs: one from the nearest limb to its middle, then a few outward; the pieces sit along and about them.
        near = min(bones, key=lambda b: (b - c).length_squared)
        if (near - c).length > 0.3:
            tube(bark, [near.lerp(c, t) + Vector((0, -0.12 * math.sin(math.pi * t), 0)) for t in (0, 0.33, 0.66, 1)], [Cn['twigRadiusM'][1], Cn['twigRadiusM'][1], Cn['twigRadiusM'][0], Cn['twigRadiusM'][0]], segs=4, tile=Cn['uvTileM']); twigs += 1
        arms = []
        for q in range(rng.randint(*Cn['sprayTwigs'])):
            d = Vector((rng.gauss(0, 1), rng.gauss(0.15, 0.45), rng.gauss(0, 1))).normalized(); end = c + Vector((d.x * r, d.y * r * sq, d.z * r)) * rng.uniform(0.7, 1.0)
            tube(bark, [c, c.lerp(end, 0.5) + Vector((0, 0.06 * r, 0)), end], [Cn['twigRadiusM'][0], Cn['twigRadiusM'][0] * 0.7, Cn['twigRadiusM'][0] * 0.35], segs=3, tile=Cn['uvTileM']); twigs += 1
            arms.append((d, end))
        for q in range(round(rng.uniform(*Cn['leafPiecesPerM2']) * r * r)):
            d, end = rng.choice(arms); t = rng.uniform(0.25, 1.05) ** 0.7
            at = c.lerp(end, t) + Vector((rng.gauss(0, 1), rng.gauss(0, 0.5), rng.gauss(0, 1))) * (Cn['leafScatterOfRadius'] * r * (0.4 + 0.6 * t))
            tilt = math.radians(Cn['leafTiltDeg']); up = Vector((math.sin(tilt) * rng.gauss(0, 1), 1.0, math.sin(tilt) * rng.gauss(0, 1))).normalized()
            out = Vector((d.x + rng.gauss(0, 0.5), 0.0, d.z + rng.gauss(0, 0.5)))
            if out.length < 1e-3: out = Vector((1, 0, 0))
            out = (out - up * out.dot(up)).normalized(); length = rng.uniform(*Cn['leafPieceM'])
            piece(at, out, up, length, length * rng.uniform(*Cn['leafPieceWidthOfLength'])); pieces += 1
    # Moss hangs from the undersides of the masses, thick at the skirt (kit/03-METHOD.md, The places: thick where it would gather).
    strands = 0
    for c, r in masses:
        rho = math.hypot(c.x - ax, c.z - az) / R
        for q in range(rng.randint(*Cn['mossPerMass']) if rho > 0.35 else 0):
            a = rng.uniform(0, 2 * math.pi); d = rng.uniform(0.1, 0.75) * r; length = rng.uniform(*Cn['mossLengthM']) * (0.6 + 0.6 * rho); rad = rng.uniform(*Cn['mossRadiusM']); k = rng.random() * 40
            top = Vector((c.x + math.cos(a) * d, c.y - r * Cn['massSquash'] * 0.55, c.z + math.sin(a) * d))
            pts = [top + Vector((0.12 * nz(k, t * 3, 0) * t, -length * t, 0.12 * nz(0, t * 3, k) * t)) for t in [i / 6 for i in range(7)]]
            tube(moss, pts, [rad * (0.55 + 0.9 * math.sin(math.pi * min(1.0, t * 1.15)) ** 0.7) * (1 - 0.75 * t ** 3) for t in [i / 6 for i in range(7)]], segs=5, tile=Cn['uvTileM']); strands += 1
    lo = min(v[1] for sh in (leaf, moss) for v in sh.v); hi = max(v[1] for v in leaf.v); xs = [v[0] for v in leaf.v]
    return {**fr, 'limbs': count, 'sprays': len(masses), 'leafPieces': pieces, 'twigs': twigs, 'mossStrands': strands, 'built': {'lowestM': lo, 'highestM': hi, 'leftM': min(xs), 'rightM': max(xs)}}

def build():
    t = the_trunk()
    return crown(f"{UNIT}.{slug(t['name'].replace(', trunk', ''))}-crown")

def to_blender():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    mats, made = {}, []
    for part, by_mat in PARTS.items():
        for mat, sh in by_mat.items():
            if not sh.f: continue
            me = bpy.data.meshes.new(f'{part}:{mat}'); me.from_pydata([(p[0], -p[2], p[1]) for p in sh.v], [], sh.f)
            uv = me.uv_layers.new(name='UVMap')
            for li, loop in enumerate(me.loops): uv.data[li].uv = sh.uv[loop.vertex_index]
            for poly in me.polygons: poly.use_smooth = True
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
                      'triangles': sum(len(p.vertices) - 2 for o in mine for p in o.data.polygons), 'bytes': os.path.getsize(file),
                      'sha256': hashlib.sha256(open(file, 'rb').read()).hexdigest()})
    json.dump({'unit': UNIT, 'seed': SEED, 'blender': bpy.app.version_string, 'frame': 'the frame of world/layout.json, metres, +y up; every file stands at its place with no pose',
               'parts': table, 'maps': {}, 'crown': facts}, open(os.path.join(out, 'models.json'), 'w', encoding='utf8'), indent=1)
    return table

def rough_solids(trunk_only=False):
    """The layout's own rough solids of the areas under the fog, as plain shapes, for the working look only."""
    made = []
    for a in LAY['areas']:
        if trunk_only or not a.get('fog_end_m'): continue
        for s in a['solids']:
            if s['kind'] in ('water', 'void') or s.get('moves'): continue     # what a state takes away is left out: the cut curtain stands before LOOK's camera
            c, z = s['centre'], s['size']
            if s.get('shape') == 'cylinder': bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.5, depth=1.0, location=(c[0], -c[2], c[1]))
            else: bpy.ops.mesh.primitive_cube_add(size=1.0, location=(c[0], -c[2], c[1]))
            ob = bpy.context.object; ob.scale = (z[0], z[2], z[1]); ob.rotation_euler = (0, 0, math.radians(s.get('turn_y_deg', 0))); made.append(ob)
    t = the_trunk(); c, z = t['centre'], t['size']
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.5, depth=1.0, location=(c[0], -c[2], c[1])); ob = bpy.context.object; ob.scale = (z[0], z[2], z[1]); made.append(ob)
    return made

def fogged(m, colour, cam_p, with_fog):
    """A plain surface behind the fog of config/look.json: what the fog lets through of it, and the fog's own glow for the rest."""
    F = LOOKS['fog']; S = LOOKS['sky']; m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    bsdf = N.get('Principled BSDF'); bsdf.inputs['Base Color'].default_value = (*colour, 1); bsdf.inputs['Roughness'].default_value = 0.9
    if not with_fog: return
    def math_(op, a, b=None):
        n = N.new('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[0]
    geo = N.new('ShaderNodeNewGeometry'); sep = N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Position'], sep.inputs[0])
    dist = N.new('ShaderNodeVectorMath'); dist.operation = 'DISTANCE'; L.new(geo.outputs['Position'], dist.inputs[0]); dist.inputs[1].default_value = (cam_p[0], -cam_p[2], cam_p[1])
    h0 = max(cam_p[1] - WATER_Y, 0.0); f = F['lowFalloffM']; hi = F['highShare01']; mid = F['noiseFloor01'] + F['noiseGain'] * 0.5
    h1 = math_('MAXIMUM', math_('SUBTRACT', sep.outputs['Z'], WATER_Y), 0.0)
    dh = math_('SUBTRACT', h1, h0); safe = math_('ADD', math_('ABSOLUTE', dh), 0.001)
    e0 = math.exp(-h0 / f); e1 = math_('EXPONENT', math_('DIVIDE', math_('MULTIPLY', h1, -1.0), f))
    low = math_('DIVIDE', math_('MULTIPLY', math_('ABSOLUTE', math_('SUBTRACT', e0, e1)), f), safe)          # the mean of exp(-h/f) along the ray
    mean = math_('ADD', math_('MULTIPLY', low, 1 - hi), hi)
    depth = math_('MULTIPLY', math_('MULTIPLY', math_('MINIMUM', dist.outputs['Value'], F['maxDistanceM']), mean), F['densityPerM'] * mid)
    through = math_('EXPONENT', math_('MULTIPLY', depth, -1.0))
    glow = N.new('ShaderNodeEmission'); glow.inputs['Color'].default_value = (*S['horizonColour'], 1); glow.inputs['Strength'].default_value = SH['render']['skyStrength']
    mix = N.new('ShaderNodeMixShader'); L.new(through, mix.inputs[0]); L.new(glow.outputs[0], mix.inputs[1]); L.new(bsdf.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], N.get('Material Output').inputs['Surface'])

def render(mats, png, view):
    """A working look at the shapes: the crown and the layout's rough solids, the layout's sun, the fog of config/look.json by distance and height. Never the world's own frame."""
    Rr = SH['render']; sc = bpy.context.scene; with_fog = flag('fog', '1') != '0'
    cam_of = look_camera() if CFG['views'][view]['beside'] == 'LOOK' else [c for a in LAY['areas'] for c in a.get('cameras', []) if c['picture'] == CFG['keys'][CFG['views'][view]['beside']]['now']][0]
    p, la = cam_of['p'], cam_of['look_at']
    if flag('eye'): p = [float(v) for v in flag('eye').split(',')]; la = [float(v) for v in flag('at').split(',')]   # a working eye, to judge the shape whole
    for name, m in mats.items(): fogged(m, Rr['colours'].get(name, [0.4, 0.4, 0.4]), p, with_fog)
    grey = bpy.data.materials.new('rough-solid'); fogged(grey, Rr['colours']['rough-solid'], p, with_fog)
    for ob in rough_solids(bool(flag('alone'))): ob.data.materials.append(grey)
    if not flag('alone'):
        w = [a for a in LAY['areas'] if a.get('fog_end_m')]; x0 = min(a['bounds']['min'][0] for a in w); x1 = max(a['bounds']['max'][0] for a in w)
        bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, WATER_Y)); pl = bpy.context.object; pl.scale = ((x1 - x0) * 12, (x1 - x0) * 12, 1)
        wm = bpy.data.materials.new('black-swamp-water'); fogged(wm, Rr['colours']['black-swamp-water'], p, with_fog); pl.data.materials.append(wm)
    cam = bpy.data.cameras.new('view'); ob = bpy.data.objects.new('view', cam); sc.collection.objects.link(ob); sc.camera = ob
    ob.location = (p[0], -p[2], p[1])
    d = Vector((la[0] - p[0], -(la[2] - p[2]), la[1] - p[1])); ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cam.sensor_fit = 'VERTICAL'; cam.angle_y = math.radians(float(flag('vfov', cam_of['vfov_deg']))); cam.clip_start = 0.05; cam.clip_end = 600
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = Rr['sun']; sun.angle = math.radians(2); so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so)
    so.rotation_euler = Vector((SUN.x, -SUN.z, SUN.y)).to_track_quat('Z', 'Y').to_euler()
    S = LOOKS['sky']; sc.world = bpy.data.worlds.new('fog bank'); sc.world.use_nodes = True; nt = sc.world.node_tree; bg = nt.nodes['Background']
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'], sp.inputs[0])
    ramp = nt.nodes.new('ShaderNodeMapRange'); ramp.inputs['From Min'].default_value = 0.0; ramp.inputs['From Max'].default_value = S['zenithAtUp01']; nt.links.new(sp.outputs['Z'], ramp.inputs['Value'])
    mixc = nt.nodes.new('ShaderNodeMixRGB'); mixc.inputs[1].default_value = (*S['horizonColour'], 1); mixc.inputs[2].default_value = (*S['zenithColour'], 1); nt.links.new(ramp.outputs[0], mixc.inputs[0])
    nt.links.new(mixc.outputs[0], bg.inputs['Color']); bg.inputs['Strength'].default_value = Rr['skyStrength']
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(flag('samples', Rr['samples'])); sc.cycles.use_denoising = True
    scale = float(flag('scale', Rr['scale']))
    sc.render.resolution_x = int(cam_of['picture_size'][0] * scale); sc.render.resolution_y = int(cam_of['picture_size'][1] * scale); sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = png; sc.view_settings.view_transform = 'Standard'
    bpy.ops.render.render(write_still=True)

facts = build()
print('CROWN', json.dumps(facts))
objects, mats = to_blender()
if flag('out'):
    for row in export(objects, flag('out'), facts): print('MADE', row['file'], row['triangles'], 'triangles', row['bytes'], 'bytes', row['materials'])
if flag('render'): render(mats, flag('render'), flag('view', 'boardwalk.look'))
