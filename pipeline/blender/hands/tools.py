# The things the walker's hands hold: the machete, its sheath and the lantern, made by this script. The script is the recipe.
#
#   blender -b --python pipeline/blender/hands/tools.py -- --out <folder> [--render <folder>] [--samples n]
#   blender -b --python pipeline/blender/hands/tools.py -- --things more --out <folder>       the things beside those three alone: the two hooks (the belt's and the mooring post's) and the stone disc
#   blender -b --python pipeline/blender/hands/tools.py -- --things stone --out <folder> [--sheets <folder>]       the loose stone alone, a file and a record of its own (stone.glb, stone.nodes.json)
#
# Shape numbers: tools.json beside this file. Sizes: config/showcase.json, by the paths that file names.
# Frames (Blender X, Y, Z; the exporter turns them into the model file's x, -z, y):
#   machete: its length along +Y (the hand's forward), the edge down, its origin at the middle of the grip, where it is held.
#   sheath:  the same axes, its origin at its mouth.
#   lantern: +Z up, its origin at its top, where it hangs.
import bpy, bmesh, json, math, os, random, sys
from mathutils import Vector, Matrix, Quaternion

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def flag(name, default=None):
    key = '--' + name
    return ARGS[ARGS.index(key) + 1] if key in ARGS else default
CFG = json.load(open(flag('config', os.path.join(ROOT, 'config', 'showcase.json'))))       # --config <file>: the config of the tree the take is handed in to, where it is ahead of this one's
LAYOUT = flag('layout', os.path.join(ROOT, 'world', 'layout.json'))                             # --layout <file>: the layout of the tree the take is handed in to, where it is ahead of this one's (the lead's note n2620 of Dec 4, 2026, point 2: the disc's solid)
T = json.load(open(os.path.join(HERE, 'tools.json')))
def at(path):
    v = CFG
    for k in path.split('.'): v = v[k]
    return v
def rad(d): return math.radians(d)
def lerp(table, x):
    for (x0, y0), (x1, y1) in zip(table, table[1:]):
        if x <= x1: return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return table[-1][1]
X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))
MADE = {}       # what a maker writes down of what it made, for main's record (the lantern's lid ring)

# ---- makers of shapes ----------------------------------------------------------------------------------------

class Shape:
    """Faces gathered under the material each wears; joined into one mesh at the end."""
    def __init__(self): self.bm = bmesh.new(); self.slots = []; self.hard = []       # hard: pairs of points whose edge stays a hard line
    def slot(self, kind):
        if kind not in self.slots: self.slots.append(kind)
        return self.slots.index(kind)
    def loft(self, rings, kind, closed=True, cap=(True, True), worn=None, plain=False, shut=None):
        i = self.slot(kind); bm = self.bm
        lay = bm.verts.layers.float.get('worn') or bm.verts.layers.float.new('worn')       # made before the points: a new layer drops the points made before it
        pl = bm.verts.layers.float.get('plain') or bm.verts.layers.float.new('plain')       # a wire too thin for a place of its own on a sheet (unwrap reads it)
        sl = bm.verts.layers.float.get('shut') or bm.verts.layers.float.new('shut')       # how shut in a point is (0 to 1): soot inside a glass; the look's third mask reads it (mesh below)
        vs = [[bm.verts.new(p) for p in r] for r in rings]; n = len(rings[0])
        if plain:
            for r in vs:
                for v in r: v[pl] = 1.0
        if shut:
            for r in vs:
                for v in r: v[sl] = shut
        if worn:       # how bare each point of a ring is worn: the layers of wear read it by its name; one list for every ring, or a list for each ring
            for j, r in enumerate(vs):
                for v, k in zip(r, worn[j] if isinstance(worn[0], (list, tuple)) else worn): v[lay] = k
        last = n if closed else n - 1
        for a, b in zip(vs, vs[1:]):
            for k in range(last):
                f = bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k])); f.material_index = i; f.smooth = True
        if closed and cap[0]: f = bm.faces.new(list(reversed(vs[0]))); f.material_index = i
        if closed and cap[1]: f = bm.faces.new(vs[-1]); f.material_index = i
    def lathe(self, profile, kind, around, centre=Vector((0, 0, 0)), axis=None, worn=None, shut=None):
        """A profile of (radius, height) turned round the up axis; a point on the axis closes it."""
        rot = Matrix.Identity(3) if axis is None else axis
        rings = [[centre + rot @ Vector((r * math.cos(a), r * math.sin(a), z)) for a in [k / around * 2 * math.pi for k in range(around)]] for r, z in profile]
        self.loft(rings, kind, True, (profile[0][0] > 0 and False, profile[-1][0] > 0 and False), worn=[worn] * around if worn else None, shut=shut)       # worn marks every point of it for the layers of wear, as a tube's does
    def tube(self, path, kind, wide, deep, sides, up=Z, closed_path=False, square=2.0, worn=None, taper=None, plain=False, groove=None):
        """A tube along a path; its section is wide across and deep along `up` (a wire where both are one radius).
        `worn` marks every point of it for the layers of wear (0 to 1), as a loft's does. `taper`, where given, is
        the share of its section at its first point and at its last, even between them along the path's points.
        `groove`, where given, is (how deep in metres, the share of the half width it rises back over): a pressed
        line down the middle of the two faces that stand across `up`. A third number, where given, is the share of
        the half width over which it lies at its whole depth: a pressed channel with a flat floor and a raised rim."""
        rings = []; n = len(path)
        for i, p in enumerate(path):
            a = path[(i - 1) % n] if (closed_path or i > 0) else p; b = path[(i + 1) % n] if (closed_path or i < n - 1) else p
            t = (b - a).normalized(); u = (up - t * up.dot(t)); u = u.normalized() if u.length > 1e-6 else t.orthogonal().normalized(); s = t.cross(u)
            ring = []
            for k in range(sides):
                an = k / sides * 2 * math.pi; c, sn = math.cos(an), math.sin(an)
                e = 2.0 / square; f = (taper[0] + (taper[1] - taper[0]) * i / max(1, n - 1)) if taper else 1.0
                at = p + s * (f * wide * math.copysign(abs(c) ** e, c)) + u * (f * deep * math.copysign(abs(sn) ** e, sn))
                if groove and abs(sn) ** e > 0.9:
                    x = abs(c) ** e; g = max(0.0, 1.0 - x / groove[1]) if len(groove) < 3 else max(0.0, min(1.0, (groove[1] - x) / max(1e-6, groove[1] - groove[2])))
                    at = at - u * (f * math.copysign(groove[0] * g, sn))
                ring.append(at)
            rings.append(ring)
        if closed_path: rings.append(rings[0])
        self.loft(rings, kind, True, (not closed_path, not closed_path), worn=[worn] * sides if worn else None, plain=plain)
    def mesh(self, name):
        bmesh.ops.remove_doubles(self.bm, verts=self.bm.verts, dist=1e-6)
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        key = lambda p: (round(p[0], 6), round(p[1], 6), round(p[2], 6)); where = {key(v.co): v for v in self.bm.verts}
        for a, b in self.hard:
            va, vb = where.get(key(a)), where.get(key(b)); e = self.bm.edges.get((va, vb)) if va and vb and va != vb else None
            if e: e.smooth = False
        bmesh.ops.triangulate(self.bm, faces=[f for f in self.bm.faces if len(f.verts) > 4])       # a tangent is worked out on three or four corners only
        me = bpy.data.meshes.new(name); self.bm.to_mesh(me); self.bm.free()
        for kind in self.slots: me.materials.append(material(kind))
        ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
        e = ob.modifiers.new('edges', 'EDGE_SPLIT'); e.split_angle = rad(40)
        att = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')       # the look's masks: no moss, not wet, open; less open where a shape marked its points shut
        marked = me.attributes.get('shut')
        for k, d in enumerate(att.data): d.color = (0, 0, 1 - (marked.data[k].value if marked else 0.0), 1)
        me.color_attributes.active_color = att
        bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=rad(66), island_margin=0.003); bpy.ops.object.mode_set(mode='OBJECT')
        return ob

MATS = {}
def material(kind):
    if kind in MATS: return MATS[kind]
    s = T['swatches'][kind]; mat = bpy.data.materials.new(T['materials'][kind]); mat.use_nodes = True
    b = mat.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*s['colour'], 1)
    b.inputs['Metallic'].default_value = s.get('metal', 0.0); b.inputs['Roughness'].default_value = s.get('rough', 0.5)
    if s.get('glass'): b.inputs['Transmission Weight'].default_value = 1.0; b.inputs['IOR'].default_value = s.get('ior', 1.45)
    if s.get('glow'): b.inputs['Emission Color'].default_value = (*s['colour'], 1); b.inputs['Emission Strength'].default_value = s['glow']
    MATS[kind] = mat; return mat

HIGH = {}       # by swatch: where the layers' height comes out of the material's nodes, where a layer names one

def wear(kind):
    """Lays the wear of tools.json over a material, for the working renders: layers of noise in the thing's own space, each a colour,
    a roughness and a share of metal, some held to a band of the lantern's height. Called after the files are written: a model file
    carries no node of this; the sheets that carry it to the page are baked from these same layers."""
    s = T['swatches'][kind]; mat = material(kind); nt = mat.node_tree; b = nt.nodes['Principled BSDF']; link = nt.links.new
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); link(tc.outputs['Object'], sep.inputs[0])
    col = None; cur = {'Base Color': (*s['colour'], 1), 'Roughness': s.get('rough', 0.5), 'Metallic': s.get('metal', 0.0)}; out = {}
    masks = []
    for w in s.get('wear', []):
        mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = w.get('stretch', [1, 1, 1]); link(tc.outputs['Object'], mp.inputs['Vector'])
        nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = w['perMetre']; nz.inputs['Detail'].default_value = w.get('detail', 6.0); link(mp.outputs[0], nz.inputs['Vector'])
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = w['from']; mr.inputs['From Max'].default_value = w['to']; link(nz.outputs['Fac'], mr.inputs['Value'])
        mask = mr.outputs[0]
        if 'vein' in w:       # a thin line where the noise crosses the layer's own value (`from`), half as wide as `vein` on either side: a crack, a vein of the stone
            sub = nt.nodes.new('ShaderNodeMath'); sub.operation = 'SUBTRACT'; link(nz.outputs['Fac'], sub.inputs[0]); sub.inputs[1].default_value = w['from']
            ab = nt.nodes.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; link(sub.outputs[0], ab.inputs[0])
            mr.inputs['From Min'].default_value = 0.0; mr.inputs['From Max'].default_value = w['vein']; mr.inputs['To Min'].default_value = w.get('to', 1.0); mr.inputs['To Max'].default_value = 0.0
            link(ab.outputs[0], mr.inputs['Value'])
        if 'up' in w:       # more of the layer on the faces that look up (or down, with the pair turned round): [from, to, how much] of the face's own direction, added to the noise, so a crust lies on the tops and a stain under the overhangs
            geo = nt.nodes.new('ShaderNodeNewGeometry'); gz = nt.nodes.new('ShaderNodeSeparateXYZ'); link(geo.outputs['Normal'], gz.inputs[0])
            g = nt.nodes.new('ShaderNodeMapRange'); g.inputs['From Min'].default_value = w['up'][0]; g.inputs['From Max'].default_value = w['up'][1]; g.inputs['To Min'].default_value = 0.0; g.inputs['To Max'].default_value = w['up'][2]; link(gz.outputs['Z'], g.inputs['Value'])
            ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'ADD'; link(nz.outputs['Fac'], ad.inputs[0]); link(g.outputs[0], ad.inputs[1]); link(ad.outputs[0], mr.inputs['Value'])
        if 'hollow' in w:       # more of the layer in the hollows of the thing's own shape (between the limbs, under the chin): [how far it looks, in metres; how much], added to what the mask reads, so a stain gathers in the creases and not on the outer planes
            ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.samples = 32; ao.only_local = True; ao.inputs['Distance'].default_value = w['hollow'][0]
            inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1.0; link(ao.outputs['AO'], inv.inputs[1])
            hm = nt.nodes.new('ShaderNodeMath'); hm.operation = 'MULTIPLY'; link(inv.outputs[0], hm.inputs[0]); hm.inputs[1].default_value = w['hollow'][1]
            src = mr.inputs['Value'].links[0].from_socket
            ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'ADD'; link(src, ad.inputs[0]); link(hm.outputs[0], ad.inputs[1]); link(ad.outputs[0], mr.inputs['Value'])
        if 'edge' in w:       # more of the layer on the ridges of the thing's own shape (the edge between two planes, a knuckle): [from, to, how much] of how pointed the skin is there (0.5 is flat, more is a ridge), added to what the mask reads, so a worn pale skin gathers on the edges and not in the planes
            ge = nt.nodes.new('ShaderNodeNewGeometry'); g = nt.nodes.new('ShaderNodeMapRange'); g.inputs['From Min'].default_value = w['edge'][0]; g.inputs['From Max'].default_value = w['edge'][1]; g.inputs['To Min'].default_value = 0.0; g.inputs['To Max'].default_value = w['edge'][2]; link(ge.outputs['Pointiness'], g.inputs['Value'])
            src = mr.inputs['Value'].links[0].from_socket
            ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'ADD'; link(src, ad.inputs[0]); link(g.outputs[0], ad.inputs[1]); link(ad.outputs[0], mr.inputs['Value'])
        if 'by' in w:       # drawn in by a number the shape wrote on its points (the blade's edge), not by noise
            an = nt.nodes.new('ShaderNodeAttribute'); an.attribute_name = w['by']; link(an.outputs['Fac'], mr.inputs['Value'])
            if 'scuff' in w:       # the number is moved up and down by the layer's own noise, so the band's rim is ragged and the band patchy
                sc = nt.nodes.new('ShaderNodeMath'); sc.operation = 'MULTIPLY_ADD'; link(nz.outputs['Fac'], sc.inputs[0]); sc.inputs[1].default_value = w['scuff']; sc.inputs[2].default_value = -w['scuff'] / 2
                ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'ADD'; link(an.outputs['Fac'], ad.inputs[0]); link(sc.outputs[0], ad.inputs[1]); link(ad.outputs[0], mr.inputs['Value'])
        if 'height01' in w:       # a band of the lantern's height, from its foot; the lantern's own origin is at its top
            H = at(T['config']['lantern'])[1]; g = nt.nodes.new('ShaderNodeMapRange')
            g.inputs['From Min'].default_value = (w['height01'][0] - 1) * H; g.inputs['From Max'].default_value = (w['height01'][1] - 1) * H; link(sep.outputs['Z'], g.inputs['Value'])
            mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = w.get('least01', 0.0)
            ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'MAXIMUM'; link(mask, ad.inputs[0]); ad.inputs[1].default_value = w.get('least01', 0.0)
            mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; link(ad.outputs[0], mu.inputs[0]); link(g.outputs[0], mu.inputs[1]); mask = mu.outputs[0]
        if 'band01' in w:       # a band of the lantern's height with both its ends: in from the first pair, out again over the second (a seam, a rim)
            H = at(T['config']['lantern'])[1]; ends = []
            for (lo, hi), (t0, t1) in ((w['band01'][:2], (0.0, 1.0)), (w['band01'][2:], (1.0, 0.0))):
                g = nt.nodes.new('ShaderNodeMapRange'); g.inputs['From Min'].default_value = (lo - 1) * H; g.inputs['From Max'].default_value = (hi - 1) * H
                g.inputs['To Min'].default_value = t0; g.inputs['To Max'].default_value = t1; link(sep.outputs['Z'], g.inputs['Value']); ends.append(g.outputs[0])
            for e in ends:
                mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; link(mask, mu.inputs[0]); link(e, mu.inputs[1]); mask = mu.outputs[0]
        if 'alongBlade01' in w:       # held to a stretch of the blade's length, read from its base: nothing at the first share, whole at the second (the pair turned round: whole near the grip)
            bl = at(T['config']['blade']); gr = at(T['config']['grip']); g = nt.nodes.new('ShaderNodeMapRange')
            g.inputs['From Min'].default_value = gr[2] / 2 + bl[2] * w['alongBlade01'][0]; g.inputs['From Max'].default_value = gr[2] / 2 + bl[2] * w['alongBlade01'][1]; link(sep.outputs['Y'], g.inputs['Value'])
            mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; link(mask, mu.inputs[0]); link(g.outputs[0], mu.inputs[1]); mask = mu.outputs[0]
        if 'notOn' in w:       # held off the points a shape marked by this name (the lantern's ring: a wire the hand rubs holds no rust)
            an = nt.nodes.new('ShaderNodeAttribute'); an.attribute_name = w['notOn']
            off = nt.nodes.new('ShaderNodeMath'); off.operation = 'SUBTRACT'; off.inputs[0].default_value = 1.0; link(an.outputs['Fac'], off.inputs[1])
            mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; link(mask, mu.inputs[0]); link(off.outputs[0], mu.inputs[1]); mask = mu.outputs[0]
        masks.append((w, mask))
    cur['Height'] = s.get('high', 0.5)       # how high the bare swatch stands, 0 the deepest to 1 the highest: a layer that names `high` cuts into it or stands over it
    for name, kind_of, key in (('Base Color', 'RGBA', 'colour'), ('Roughness', 'FLOAT', 'rough'), ('Metallic', 'FLOAT', 'metal'), ('Height', 'FLOAT', 'high')):
        last = None
        for w, mask in masks:
            if key not in w: continue
            mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = kind_of; A, B = ('A', 'B'); ins = [i for i in mx.inputs if i.enabled]
            fa = next(i for i in ins if i.name == 'Factor'); a = next(i for i in ins if i.name == 'A'); bb = next(i for i in ins if i.name == 'B')
            link(mask, fa)
            if last is None: a.default_value = cur[name]
            else: link(last, a)
            bb.default_value = (*w[key], 1) if kind_of == 'RGBA' else w[key]
            last = next(o for o in mx.outputs if o.enabled)
        if last is not None:
            out[name] = last
            if name == 'Height': HIGH[kind] = last       # the surface holds no such input: the height is kept for its own sheet (sheets below)
            else: link(last, b.inputs[name])
    if s.get('glass'):       # the globe as a thin wall for the render: it bends no ray, and its shine is broad, so no bright spot of the sun stands in it like a second flame; soot where the layers say
        tr = nt.nodes.new('ShaderNodeBsdfTransparent'); gl = nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = s.get('shineRough', s.get('rough', 0.05))
        if 'Base Color' in out: link(out['Base Color'], tr.inputs['Color'])
        else: tr.inputs['Color'].default_value = (*s['colour'], 1)
        fr = nt.nodes.new('ShaderNodeFresnel'); fr.inputs['IOR'].default_value = s.get('ior', 1.45)
        mx = nt.nodes.new('ShaderNodeMixShader'); link(fr.outputs[0], mx.inputs[0]); link(tr.outputs[0], mx.inputs[1]); link(gl.outputs[0], mx.inputs[2])
        link(mx.outputs[0], nt.nodes['Material Output'].inputs['Surface'])

def smooth_path(pts, times):
    """Corners of a path cut round (each pass cuts every corner once); its two ends stay."""
    for _ in range(times):
        out = [pts[0]]
        for a, b in zip(pts, pts[1:]): out += [a * 0.75 + b * 0.25, a * 0.25 + b * 0.75]
        out.append(pts[-1]); pts = out
    return pts

# ---- the machete ---------------------------------------------------------------------------------------------

def blade_profile(B, length, height, u, swept=True):
    """The spine's and the edge's height at a share u of the blade's length: broadest past its middle, the edge swept up to the spine at the tip."""
    top = height / 2
    if u > B['spineDropFrom01']: top -= height * B['spineDropAtTip01'] * ((u - B['spineDropFrom01']) / (1 - B['spineDropFrom01'])) ** 2
    full = height * B['bellyOfHeight01'] * (B['heightAtBase01'] + (1 - B['heightAtBase01']) * min(1.0, u / B['fullAt01']) ** 0.8)
    if swept and u > B['sweepFrom01']: full *= max(0.0, 1 - ((u - B['sweepFrom01']) / (1 - B['sweepFrom01'])) ** B['sweepPower'])       # swept False: the height it would have with no sweep to the tip
    return top, top - full

def machete():
    M = T['machete']; bl = at(T['config']['blade']); gr = at(T['config']['grip'])
    height, thick, length = bl[0], bl[1], bl[2]; gh, glen = gr[0], gr[2]
    sh = Shape(); B = M['blade']; rnd = random.Random(B['seed'])
    y0 = glen / 2                                        # the blade's base: the grip's front end; the origin is the grip's middle
    nicks = [(rnd.uniform(0.12, 0.9), rnd.uniform(0.4, 1.0)) for _ in range(B['nicks'])]
    rings = []; worns = []; tang = glen * B['tangIntoGrip01']
    for i in range(B['stations'] + 1):
        u = i / B['stations']; y = y0 - tang + (length + tang) * u; ub = max(0.0, (y - y0) / length)
        top, low = blade_profile(B, length, height, ub)
        clean = low       # the edge before its nicks: the bevel's line is measured from it, so a nick bites the edge alone and the line where the ground band begins stays clean, as T-A has it
        for nu, deep in nicks: low += height * B['nickDeep01'] * deep * math.exp(-((ub - nu) / B['nickLong01']) ** 2)
        low = min(low, top - 1e-4)
        t = thick * B['spineOfThick01'] / 2 * (1 - (1 - B['tipThick01']) * ub ** 2); e = t * B['edge01']
        whole = blade_profile(B, length, height, ub, swept=False)       # the ground band keeps toward the tip the breadth it has on the unswept blade, up to a share of the height left there: the tip is nearly all band
        bev = clean + min((whole[0] - whole[1]) * B['bevelOfHeight01'], (top - clean) * B.get('bevelMostOfLocal01', B['bevelOfHeight01']))
        bev = min(max(bev, low), top)       # never under a nick's own floor, never over the spine
        ground = ub >= B.get('ricasso01', 0.0)       # before this share of the length the edge is left unground: as thick below as at the spine, and no bright band
        if not ground: e = t
        worns.append(B['worn'] if ground else B.get('wornUnground', B['worn']))
        rings.append([Vector((-t, y, top)), Vector((t, y, top)), Vector((t, y, bev)), Vector((e, y, low)), Vector((-e, y, low)), Vector((-t, y, bev))])
    sh.loft(rings, 'steel', worn=worns)
    for r0, r1 in zip(rings, rings[1:]): sh.hard += [(r0[2], r1[2]), (r0[5], r1[5])]       # the line where the bevel meets the flat
    # the grip: two scales of wood round the tang, swelling to the butt, the butt's underside drawn down
    G = M['grip']; rings = []; half = gr[1] * G['halfThickOfBox01']
    def grip_ring(v, grow=1.0, scale=1.0):
        y = y0 - glen * v; hh = gh * lerp(G['height01'], v) / 2; mid = -gh * lerp(G['drop01'], v) / 2; e = 2.0 / G['square']; ring = []
        for k in range(G['around']):
            a = k / G['around'] * 2 * math.pi; c, s = math.cos(a), math.sin(a)
            ring.append(Vector((half * grow * scale * math.copysign(abs(c) ** e, c), y, mid + hh * grow * scale * math.copysign(abs(s) ** e, s))))
        return ring
    for i in range(G['capRings'], 0, -1): rings.append([Vector((p.x, y0 + gh * 0.04 * math.sin(i / G['capRings'] * math.pi / 2) * 0 + 0, p.z)) for p in grip_ring(0.0, 1.0, math.cos(i / (G['capRings'] + 1) * math.pi / 2) * 0.25 + 0.75)])
    for i in range(G['rings'] + 1): rings.append(grip_ring(i / G['rings']))
    for i in range(1, G['capRings'] + 1):
        k = math.cos(i / (G['capRings'] + 0.3) * math.pi / 2); r = grip_ring(1.0, 1.0, k)
        rings.append([Vector((p.x, p.y - gh * 0.12 * math.sin(i / G['capRings'] * math.pi / 2), p.z)) for p in r])
    sh.loft(list(reversed(rings)), 'wood')
    # three pins of brass through the grip
    Pn = M['pins']
    for v in Pn['at01']:
        y = y0 - glen * v; mid = -gh * lerp(G['drop01'], v) / 2; r = gh * Pn['radiusOfHeight01']; x = half + gh * Pn['proud01']
        rot = Matrix.Rotation(math.pi / 2, 3, 'Y')
        sh.lathe([(0, -x), (r * 0.8, -x), (r, -x + gh * 0.02), (r, x - gh * 0.02), (r * 0.8, x), (0, x)], 'brass', Pn['around'], Vector((0, y, mid)), rot)
    # two wraps of copper wire
    W = M['wraps']; wire = gh * W['wireOfHeight01']
    for v in W['at01']:
        path = []
        for i in range(W['turns'] * W['around'] + 1):
            a = i / W['around'] * 2 * math.pi; vv = v + (i / W['around'] - W['turns'] / 2) * wire * 2.05 / glen
            ring = grip_ring(vv, 1.0); hh = gh * lerp(G['height01'], vv) / 2 + wire; mid = -gh * lerp(G['drop01'], vv) / 2; e = 2.0 / G['square']; c, s = math.cos(a), math.sin(a)
            path.append(Vector(((half + wire) * math.copysign(abs(c) ** e, c), y0 - glen * vv, mid + hh * math.copysign(abs(s) ** e, s))))
        sh.tube(path, 'copper', wire, wire, W['sides'], up=Y)
    # the cord of leather through the butt, knotted
    C = M['cord']; cr = gh * C['radiusOfHeight01']
    pts = [Vector((p[0] * gh, y0 + p[1] * glen, p[2] * gh)) for p in C['path']]
    sh.tube(smooth_path(pts, 3), 'leather', cr, cr, C['sides'], up=X)
    k = pts[C['knotAt']]; sh.lathe([(0, -gh * C['knot01'])] + [(gh * C['knot01'] * math.sin(a / 8 * math.pi), -gh * C['knot01'] * math.cos(a / 8 * math.pi)) for a in range(1, 8)] + [(0, gh * C['knot01'])], 'leather', 12, k)
    return sh.mesh('machete')

def sheath():
    S = T['sheath']; box = at(T['config']['sheath']); bl = at(T['config']['blade'])
    wide, length, thick = box[0], bl[2] * S['lengthOfBlade01'], box[2]; sh = Shape()       # as long as the blade it holds, and a little more
    def section(u, grow=1.0, inner=False):
        """The sheath at a share u of its length from its mouth (at the origin) to its tip: a flat pocket that follows the blade."""
        full = wide * (S['mouthHeight01'] + (S['bellyOfWide01'] - S['mouthHeight01']) * min(1.0, u / S['fullAt01']))
        top = wide * S['mouthHeight01'] / 2; low = top - full
        if u > S['sweepFrom01']:
            k = ((u - S['sweepFrom01']) / (1 - S['sweepFrom01'])) ** S['sweepPower']; low = low + (full - wide * S['tipHeight01']) * k
        hz = (top - low) / 2 * grow; mid = (top + low) / 2; hx = thick * S['halfThick01'] / 2 * grow * (1 - 0.45 * u)
        if inner: hz -= wide * S['wall01']; hx -= wide * S['wall01'] * 0.6
        e = 2.0 / S['square']; ring = []
        for k in range(S['around']):
            a = k / S['around'] * 2 * math.pi; c, s = math.cos(a), math.sin(a)
            ring.append(Vector((hx * math.copysign(abs(c) ** e, c), length * u, mid + hz * math.copysign(abs(s) ** e, s))))
        return ring
    n = S['stations']; us = [i / n for i in range(n + 1)]
    body = [section(u) for u in us if u <= S['chape']['from01'] + 1e-9]
    inner = [section(u, 1.0, True) for u in (0.12, 0.0)]
    sh.loft(inner + body, 'leather', True, (True, True))                 # a mouth that is open: the wall turns in at the origin
    ch = S['chape']; tip = [section(u, ch['grow01']) for u in us if u >= ch['from01'] - 1e-9]
    last = section(1.0, ch['grow01']); mid = sum(last, Vector()) / len(last)
    tip += [[mid + (p - mid) * k + Y * (length * 0.012 * (1 - k)) for p in last] for k in (0.7, 0.35, 0.05)]
    sh.loft(tip, 'brass')
    for part, kind in ((S['band'], 'brass'), (S['strap'], 'leather')):
        sh.loft([section(u, part['grow01']) for u in (part['from01'], (part['from01'] + part['to01']) / 2, part['to01'])], kind)
    # the loop for the belt: a strap of leather folded back over the mouth
    L = S['loop']; hw = wide * L['wide01'] / 2; th = thick * L['thick01'] / 2; x0 = thick * S['halfThick01'] / 2
    turn = [Vector((x0 + th + thick * L['rise01'] * (0.5 - 0.5 * math.cos(a)), -length * L['long01'] - thick * L['rise01'] * 0.5 * math.sin(a), 0)) for a in [k / 8 * math.pi for k in range(1, 8)]]
    flat = [Vector((x0 + th, length * S['band']['from01'] - (length * (S['band']['from01'] + L['long01'])) * (i / L['points']), 0)) for i in range(L['points'] + 1)]
    bow = lambda i: thick * L['rise01'] * L.get('bow01', 0.0) * math.sin(i / L['points'] * math.pi)       # the strap is no slab: it bows off the sheath between its ends
    back = [Vector((x0 + th + thick * L['rise01'] + bow(i), p.y, 0)) for i, p in enumerate(reversed(flat))]
    sh.tube([Vector((p.x * L['side'], p.y, p.z)) for p in flat + turn + back], 'leather', hw, th, 10, up=X, square=6.0)
    # the welt along the edge's side, where the two leathers are sewn
    We = S['welt']; r = wide * We['radius01']
    sh.tube([min(section(u), key=lambda p: p.z) + Vector((0, 0, -r * 0.2)) for u in us if 0.02 <= u <= S['chape']['from01']], 'leather', r, r, We['sides'], up=X)
    # the seam: a row of stitches on each face, just inside the welt
    St = S['stitch']; sr = wide * St['radius01']; u = St['from01']; quarter = S['around'] * 3 // 4
    def on_face(u, side):
        """A point on one face of the sheath (side 1 or -1), a little inside its sewn edge, lifted off the leather by a share of the thread."""
        p = section(u)[(quarter + side * max(1, S['around'] // 10)) % S['around']]
        return p + Vector((math.copysign(sr * 0.6, p.x), 0, 0))
    while u + St['gap01'] * St['long01'] <= S['chape']['from01']:
        for side in (1, -1): sh.tube([on_face(u, side), on_face(u + St['gap01'] * St['long01'], side)], 'leather', sr, sr, St['sides'], up=X)
        u += St['gap01']
    # the cord wound round the sheath beside its band
    La = S['lacing']; lr = wide * La['radius01']; path = []
    for i in range(La['turns'] * La['around'] + 1):
        u = La['from01'] + (La['to01'] - La['from01']) * i / (La['turns'] * La['around']); ring = section(u, La['grow01'])
        path.append(ring[i % La['around'] * S['around'] // La['around']].copy())
    sh.tube(smooth_path(path, 1), 'leather', lr, lr, La['sides'], up=Y)
    return sh.mesh('sheath')

# ---- the lantern ---------------------------------------------------------------------------------------------

def lantern():
    N = T['lantern']; box = at(T['config']['lantern']); Rcfg = box[0] / 2; R = Rcfg * N.get('radiusShare01', 1.0); H = box[1]; n = N['around']       # radiusShare01: the body's radius as a share of the config's; the ring it hangs by keeps the config's (Rcfg), as the rig's record has it
    sh = Shape(); fl = Shape(); base = Vector((0, 0, -H))                # the origin at the top: where it hangs
    def prof(key): return [(r * R, z * H) for r, z in N[key]]
    sh.lathe(prof('tank'), 'tin', n, base); sh.lathe(prof('burner'), 'brass', n, base); sh.lathe(prof('plate'), 'tin', n, base)
    g = prof('globe'); w = N['globeWall01'] * R       # a wall of 0 is one skin: the page draws the glass see-through face by face, and every skin a line of sight crosses lays its pale cover on once more
    sh.lathe(g + [(r - w, z) for r, z in reversed(g)] + [g[0]] if w > 0 else g, 'glass', n, base)
    Sk = N.get('globeSkins')
    if Sk:       # more skins inside the first, a gap apart: whole ones (the glass's body) and ones that begin part of the way up and are marked shut (soot under the hood)
        for k, (z0, shut) in enumerate([(None, None)] * Sk['whole'] + [(z, Sk['sootShut01']) for z in Sk['sootFrom01']]):
            skin = [(r - (k + 1) * Sk['gap01'] * R, z) for r, z in g]
            if z0 is not None:
                i = next(j for j, at_ in enumerate(skin) if at_[1] > z0 * H); a, b = skin[i - 1], skin[i]
                skin = [(a[0] + (b[0] - a[0]) * (z0 * H - a[1]) / (b[1] - a[1]), z0 * H)] + skin[i:]
            sh.lathe(skin, 'glass', n, base, shut=shut)
    sh.lathe(prof('gallery'), 'tin', n, base, worn=N.get('galleryMarked')); sh.lathe(prof('hood'), 'tin', n, base); sh.lathe(prof('wick'), N.get('wickKind', 'brass'), N.get('wickAround', 12), base)
    sh.lathe(prof('neck'), 'rust', n, base); sh.lathe(prof('top'), N.get('topKind', 'tin'), n, base)       # the cap stands clear of the chimney: dark between, posts round it
    Po = N['posts']
    for k in range(Po['count']):
        a = (k + 0.5) / Po['count'] * 2 * math.pi; d = Vector((math.cos(a), math.sin(a), 0)) * (Po['at01'] * R)
        sh.tube([base + d + Z * (Po['from01'] * H), base + d + Z * (Po['to01'] * H)], 'tin', Po['radius01'] * R, Po['radius01'] * R, Po['sides'], up=X)
    Ho = N['holes']
    for z in Ho['rows']:                                                  # the holes of the chimney, as dark plugs of rusted tin
        for k in range(Ho['count']):
            a = (k + (0.5 if len(Ho['rows']) > 1 and z == Ho['rows'][1] else 0)) / Ho['count'] * 2 * math.pi; d = Vector((math.cos(a), math.sin(a), 0))
            rot = Quaternion(Z, a).to_matrix() @ Matrix.Rotation(math.pi / 2, 3, 'Y')
            sh.lathe([(0, -0.004 * R), (Ho['radius01'] * R, -0.004 * R), (Ho['radius01'] * R, 0.012 * R), (0, 0.012 * R)], 'rust', 8, base + d * (Ho['at01'] * R) + Z * (z * H), rot)
    Rg = N['ring']; c = base + Z * (Rg['at01'] * H + Rg['radius01'] * Rcfg * 0.8)
    Bl = N.get('bail'); rr = Rg['radius01'] * Rcfg; wr = Rg['wire01'] * Rcfg
    if Bl:       # the wire bail: from each tube's shoulder up and in over the cap, its top the ring's upper half, an eye for the hook and the finger
        c = c + Z * (Bl.get('rise01', 0) * H)                             # a tall bail: its eye stands that share of the lantern's height over where the ring stood
        half = Rg['around'] // 2; eye = [c + Vector((math.cos(a) * rr, 0, math.sin(a) * rr)) for a in [k / half * math.pi for k in range(half + 1)]]
        for side in (1, -1):
            leg = smooth_path([base + Vector((side * x * R, 0, z * H)) for x, z in Bl['path']] + [eye[0 if side > 0 else -1]], Bl['smooth'])
            sh.tube(leg, 'tin', wr, wr, Rg['sides'], up=Y)
            sh.lathe([(0, -wr * Bl['pin01']), (wr * Bl['pin01'], -wr * Bl['pin01']), (wr * Bl['pin01'], wr * Bl['pin01']), (0, wr * Bl['pin01'])], 'tin', 8, leg[0], Matrix.Rotation(math.pi / 2, 3, 'X'))
        sh.tube(eye, 'tin', wr, wr, Rg['sides'], up=Y, worn=Rg['handled'])
    else:
        sh.tube([c + Vector((math.cos(a) * rr, 0, math.sin(a) * rr)) for a in [k / Rg['around'] * 2 * math.pi for k in range(Rg['around'])]], 'tin', wr, wr, Rg['sides'], up=Y, closed_path=True, worn=Rg['handled'])
    Tu = N['tubes']
    for side in (1, -1):                                                  # the two tubes at its sides, from the tank up to the hood
        path = smooth_path([base + Vector((side * r * R, 0, z * H)) for r, z in Tu['path']], Tu['smooth'])
        sh.tube(path, 'tin', Tu['deep01'] * R, Tu['wide01'] * R, Tu['sides'], up=Y, square=Tu.get('square', 2.6), groove=((Tu['groove']['deep01'] * R, Tu['groove']['wide01']) + ((Tu['groove']['flat01'],) if 'flat01' in Tu['groove'] else ())) if Tu.get('groove') else None)
    Gd = N['guard']; wr = Gd['wire01'] * R
    for (r, z), _ in zip(Gd['rings'], range(2)):
        sh.tube([base + Vector((math.cos(a) * r * R, math.sin(a) * r * R, z * H)) for a in [k / n * 2 * math.pi for k in range(n)]], 'tin', wr, wr, Gd['sides'], up=Z, closed_path=True, worn=Gd.get('bare'))       # bare: the wire holds no rust of the patches, the specks or the creases
    for k in range(Gd['cross']):
        for way in (1, -1):                                               # the wires of the guard, crossed before the glass
            a0 = k / Gd['cross'] * 2 * math.pi; path = []
            for i in range(Gd['steps'] + 1):
                t = i / Gd['steps']; a = a0 + way * rad(Gd['crossSweepDeg']) * t; z = Gd['crossFrom01'] + (Gd['crossTo01'] - Gd['crossFrom01']) * t
                r = lerp([(0.0, Gd['rings'][0][0]), (0.5, Gd['ringR01'][1]), (1.0, Gd['rings'][1][0])], t)
                path.append(base + Vector((math.cos(a) * r * R, math.sin(a) * r * R, z * H)))
            sh.tube(path, 'tin', wr, wr, Gd['sides'], up=Z, worn=Gd.get('bare'))
            Tw = Gd.get('twist')
            if Tw and way in Tw.get('ways', (1, -1)):                     # the wire's end wound round itself in a twist; ways: on the wires that turn that way alone
                m0 = int(len(path) * (1 - Tw['share01'])); coil = []; rr = wr * Tw['radiusOfWire01']
                for i in range(Tw['points'] + 1):
                    t = i / Tw['points']; f = m0 + (len(path) - 1 - m0) * t; i0 = min(int(f), len(path) - 2); p = path[i0].lerp(path[i0 + 1], f - i0)
                    along = (path[i0 + 1] - path[i0]).normalized(); out = Vector((p.x, p.y, 0)).normalized(); side = along.cross(out).normalized(); ph = t * Tw['turns'] * 2 * math.pi
                    coil.append(p + (out * math.cos(ph) + side * math.sin(ph)) * rr)
                sh.tube(coil, Tw.get('kind', 'tin'), wr * 0.8, wr * 0.8, Tw.get('sides', 5), up=Z, plain=bool(Tw.get('plain')))
    Cp = N['cap']; rot = Matrix.Rotation(-rad(Cp['tiltDeg']), 3, 'X'); cr = Cp['radius01'] * R; chh = Cp['high01'] * H
    ring = lambda r, z: [base + Vector((Cp['at'][0] * R, Cp['at'][1] * R, Cp['at'][2] * H)) + rot @ Vector((r * (1 + (Cp['knurl01'] if k % 2 else 0)) * math.cos(k / (Cp['around'] * 2) * 2 * math.pi), r * (1 + (Cp['knurl01'] if k % 2 else 0)) * math.sin(k / (Cp['around'] * 2) * 2 * math.pi), z)) for k in range(Cp['around'] * 2)]
    sh.loft([ring(cr * 0.75, -chh * 0.6), ring(cr * 0.75, 0), ring(cr, 0), ring(cr, chh), ring(cr * 0.8, chh * 1.15)], 'brass', worn=[Cp['worn01']] * (Cp['around'] * 2) if Cp.get('worn01') else None)
    Wk = N['wickKnob']; pts = [base + Vector((r * R, -0.25 * R, z * H)) for r, z in Wk['path']]
    sh.tube(pts, 'tin', Wk['wire01'] * R, Wk['wire01'] * R, 6, up=Z)
    c = pts[-1] + X * (Wk['ring01'] * R)
    sh.tube([c + Vector((math.cos(a) * Wk['ring01'] * R, 0, math.sin(a) * Wk['ring01'] * R)) for a in [k / 16 * 2 * math.pi for k in range(16)]], 'tin', Wk['wire01'] * R, Wk['wire01'] * R, 6, up=Y, closed_path=True)
    Hk = N['hook']
    sh.tube(smooth_path([base + Vector((r * R, 0, z * H)) for r, z in Hk['path']], Hk['smooth']), 'tin', Hk['thick01'] * R, Hk['wide01'] * R, 8, up=Y, square=5.0)
    fl.lathe(prof('flame'), 'flame', 16, base)
    Lc = N.get('lidCap')
    if Lc:       # the cap's form as it was made, for main's record: its width, its height from the rim's under edge to the crown's top, its rim (the points at or beyond rimFrom01 of the widest radius) and the aim it was given
        tp = prof('top'); wide = max(r for r, z in tp); low = min(z for r, z in tp); high = max(z for r, z in tp)
        MADE['lid'] = {'material': T['materials'][N.get('topKind', 'tin')], 'wideM': round(2 * wide, 6), 'highM': round(high - low, 6), 'rimM': round(max(z for r, z in tp if r >= Lc['rimFrom01'] * wide) - low, 6), 'rimFrom01': Lc['rimFrom01'], 'crownM': round(-(base.z + high), 6), 'aimHighOfWide': Lc['highOfWide']}
    Lr = N.get('lidRing')
    if Lr:       # the wire ring that lies down on the lid's crown, the loop a finger lifts the lid by, held at one end by a tab of the lid's metal folded over it; its numbers are shares of the lid's width; made last, so that no face made before it changes its number
        top = prof('top'); k0 = max(range(len(top)), key=lambda k: top[k][0]); W = 2 * top[k0][0]; side = sorted(top[k0:])       # the lid's upper side, from the axis out: (radius, height over the foot)
        def crown(d): return lerp(side, min(abs(d), side[-1][0]))
        wr = Lr['wire01'] * W / 2; a = Lr['across01'] * W / 2 - wr; cx = -Lr['left01'] * W; lift = math.tan(rad(Lr['liftDeg']))
        z0, z1 = crown(cx + a), crown(cx - a)                               # the crown under its two ends: it lies along the crown's slope from one to the other
        loop = [Vector((cx + a * math.cos(t), a * math.sin(t), z1 + (z0 - z1) * (math.cos(t) + 1) / 2 + (math.sin(t) + 1) * a * lift)) for t in [k / Lr['around'] * 2 * math.pi for k in range(Lr['around'])]]       # liftDeg: its far side lifted off the lid, hinged on its near side
        rise = max(crown(math.hypot(q.x, q.y)) + wr - q.z for q in loop)       # raised until the wire lies on the crown and nowhere in it
        turn = Matrix.Rotation(rad(Lr.get('turnDeg', 0)), 3, 'Z')       # turnDeg: which way round the lantern its left is: made with its left at -x and its far side at +y, then turned about the lantern's axis
        loop = [q + Z * rise for q in loop]
        sh.tube([base + turn @ q for q in loop], Lr['kind'], wr, wr, Lr['sides'], up=Z, closed_path=True, plain=bool(Lr.get('plain')))
        Tb = Lr['tab']; e = loop[0]; th = Tb['thick01'] * W / 2; d = wr + th; hi = e.z + d       # the tab at its right end, the end nearest the lid's middle: up from the lid, over the wire where the wire is, down again
        strap = smooth_path([Vector((e.x - d, 0, crown(e.x - d) - th)), Vector((e.x - d, 0, hi)), Vector((e.x + d, 0, hi)), Vector((e.x + d, 0, crown(e.x + d) - th))], Tb['smooth'])
        sh.tube([base + turn @ q for q in strap], Lr['kind'], th, Tb['wide01'] * W / 2, Tb['sides'], up=turn @ Y, square=Tb['square'], plain=bool(Lr.get('plain')))
        high = max(max(q.z for q in loop) + wr, hi + th) - crown(0); mid = turn @ Vector((cx, 0, 0))
        MADE['lidRing'] = {'material': T['materials'][Lr['kind']], 'wireM': round(2 * wr, 6), 'outerM': round(2 * (a + wr), 6), 'leftM': round(-cx, 6), 'middleM': [round(mid.x, 6) + 0.0, round(-mid.y, 6) + 0.0], 'lidM': round(W, 6), 'crownM': round(-(base.z + crown(0)), 6), 'highM': round(high, 6)}       # as it was made, for the record: the lid's width, the crown's top under the place the lantern hangs by, the ring's highest point over that top; middleM: its middle off the lantern's axis, in the built file's frame (x, z)
    return sh.mesh('lantern'), fl.mesh('lantern-flame')

# ---- the hooks -----------------------------------------------------------------------------------------------

def belt_hook():
    """The hook on the walker's belt, where the lantern rides: a strap of leather looped over the belt, a rivet on
    each of its faces, a hook of brass wire under it. Inside the box the config gives it, its origin the box's middle."""
    N = T['beltHook']; bx, by, bz = at(T['config']['beltHook']); sh = Shape()
    S = N['strap']; top = S['top01'] * by / 2; bottom = S['bottom01'] * by / 2; mid = (top + bottom) / 2; half = (top - bottom) / 2; deep = S['deep01'] * bz / 2; e = 2.0 / S['square']
    bend = lambda v: math.copysign(abs(v) ** e, v)
    loop = [Vector((0, deep * bend(math.cos(a)), mid + half * bend(math.sin(a)))) for a in [k / S['around'] * 2 * math.pi for k in range(S['around'])]]
    sh.tube(loop, 'leather', S['thick01'] * bx / 2, S['wide01'] * bx / 2, S['sides'], up=X, closed_path=True, square=6.0)
    Rv = N['rivet']; r = Rv['radius01'] * bx; h = Rv['high01'] * bx
    for side in (1, -1):                                                  # a rivet on each face of the strap
        rot = Matrix.Rotation(-side * math.pi / 2, 3, 'X')
        sh.lathe([(0, 0), (r, 0), (r * 0.7, h * 0.8), (0, h)], 'brass', Rv['around'], Vector((0, side * (deep + S['thick01'] * bx / 2), Rv['at01'] * by / 2)), rot)
    W = N['wire']; wr = W['radius01'] * bx / 2
    sh.tube(smooth_path([Vector((x * bx / 2, 0, z * by / 2)) for x, z in W['path']], W['smooth']), 'brass', wr, wr, W['sides'], up=Y)
    return sh.mesh('belt-hook')

def post_hook():
    """The hook on the mooring post, where the lantern hangs (the landing's picture, the lead's note n2560): a short
    stout forged hook lying flat down the post's face, an eye with a nail at its top over a forged pad with two
    rivets, its foot bent out and up as a J. The
    post's face is the box's inner end; out is +Y (the file's -z). The foot's lowest point lies as far out as the
    config hangs the lantern (hands.build.postHookOutM) and as high as the hole of the lantern's ring, so that the
    ring hangs in the crook."""
    N = T['postHook']; bx, by, bz = at(T['config']['postHook']); out_m = at(T['config']['postHookOut']); sh = Shape()
    box = at(T['config']['lantern']); R = box[0] / 2; H = box[1]; Rg = T['lantern']['ring']
    B = N['bar']; thick = B['thick01'] * bx / 2; across = B['across01'] * bx / 2
    hole = (Rg['at01'] - 1) * H + (1.8 * Rg['radius01'] - Rg['wire01']) * R       # the top of the hole of the lantern's ring over the lantern's own top, as lantern() makes the ring
    zc = hole - thick - by / 2                                             # the box's underside is the lantern's top; the bar's upper side in the crook is the hole's top
    yf = -bz / 2; ys = yf + thick; yc = yf + out_m                         # the post's face, the shank's middle line on it, the crook
    if yc - ys < 4 * thick: raise SystemExit('the lantern hangs %.4f m out, too near the post for a hook %.4f m thick' % (out_m, 2 * thick))
    E = N['eye']; er = E['radius01'] * bx; ze = zc + N['shank01'] * bz     # the eye at the shank's top
    r = N['crook01'] * bz; rise = N['rise01'] * bz; lift = N['lift01'] * bz; span = yc - ys
    pts = [(ys, ze - er), (ys, zc + lift), (ys + N['footFrom01'] * span, zc + N['dip01'] * lift), (yc - 0.4 * r, zc), (yc + 0.4 * r, zc), (yc + r, zc + 0.35 * rise), (yc + 0.9 * r, zc + rise)]
    path = smooth_path([Vector((0, y, z)) for y, z in pts], N['smooth'])    # the middle of the short flat stretch stays where it is: the crook's lowest point
    sh.tube(path, 'hookIron', thick, across, N['sides'], up=X, square=N['square'])
    ring = [Vector((er * math.cos(a), ys, ze + er * math.sin(a))) for a in [k / E['around'] * 2 * math.pi for k in range(E['around'])]]
    sh.tube(ring, 'hookIron', thick, thick * E['flat01'], N['sides'], up=Y, closed_path=True, square=N['square'])       # the eye, flat on the face
    nr = E['nail01'] * er; nh = E['nailHigh01'] * thick                    # the nail's head, through the eye into the wood
    sh.lathe([(0, 0), (nr, 0), (nr, nh * 0.45), (nr * 0.62, nh * 0.9), (0, nh)], 'hookIron', E['around'], Vector((0, yf, ze)), Matrix.Rotation(-math.pi / 2, 3, 'X'))
    P = N['pad']; pt = P['thick01'] * thick; zp = ze - P['below01'] * er   # the pad: a forged plate on the post's face behind the eye and the shank's top, as the landing's picture has it
    sh.tube([Vector((0, yf, zp)), Vector((0, yf + pt, zp))], 'hookIron', P['halfWide01'] * er, P['halfHigh01'] * er, P['sides'], up=Z, square=P['square'])
    rr = P['rivet01'] * er                                                 # two rivets through the pad's lower corners
    for side in (-1, 1):
        sh.lathe([(0, 0), (rr, 0), (rr * 0.8, rr * 0.5), (0, rr * 0.7)], 'hookIron', E['around'], Vector((side * P['rivetAt01'][0] * er, yf + pt, ze - P['rivetAt01'][1] * er)), Matrix.Rotation(-math.pi / 2, 3, 'X'))
    return sh.mesh('post-hook'), {'ringHoleTopM': round(hole, 6), 'barAxisM': round(zc, 6), 'barHalfM': round(thick, 6), 'barAcrossM': round(2 * across, 6), 'crookOutM': round(out_m, 6), 'eyeAtM': round(ze, 6), 'eyeRadiusM': round(er, 6), 'tipRiseM': round(rise, 6), 'crookM': round(r, 6)}

# ---- the stone disc ------------------------------------------------------------------------------------------

def disc_size():
    """The size of the stone disc: that of its solid in world/layout.json, found by the name the config gives the thing."""
    trial = flag('disc-size')       # --disc-size <across>,<high>: a trial's size in metres in the place of the layout's (the lead's note n2610 of Dec 4, 2026, point 3); the caller reads the two from the trial's key of the config
    if trial:
        across, high = [float(v) for v in trial.split(',')]
        return [across, high, across]
    name = at(T['config']['discName']).lower()
    for area in json.load(open(LAYOUT))['areas']:
        for solid in area.get('solids', []):
            if solid['name'].lower().startswith(name): return solid['size']
    raise SystemExit('world/layout.json holds no solid whose name begins with "%s"' % name)

def disc():
    """The stone disc the walker carries in two hands and fits into the round door: a round slab, on its upper face a
    boss in the middle, ripple rings round it and pits between them, and on that face at the rim the lugs that go into the door's
    keyways, as its approved picture has them. One skin: the upper face is a field of heights over rings of points, so the rings and the pits are cut
    into the stone and not laid on it. +Z up, its origin at its middle; it fills the box of its solid in the layout."""
    N = T['disc']; sx, H, sz = disc_size(); R = min(sx, sz) / 2; sh = Shape(); A = N['around']
    L = N['lug']; n = L['count']
    def step(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
    def lug(r01, a):                                                      # 0 to 1: how far a lug stands over the face at this share of the radius and this angle
        d = abs((a * n / (2 * math.pi) + 0.5) % 1.0 - 0.5) * 2 * math.pi / n       # the angle off the nearest lug's own line
        across = abs(r01 * math.sin(d)); along = r01 * math.cos(d)
        return step((L['halfWide01'] - across) / (L['halfWide01'] * L['soft01'])) * step((along - L['from01']) / L['end01'])
    F = N['face']; Bo = N['boss']; Rg = N['rings']; P = N['pits']; Ro = N.get('rolls'); face = H / 2 - F['under01'] * H
    C = N.get('chips'); chips = []                                        # the rim's chips: where a piece of the upper edge is broken away, between the lugs
    if C:
        rnd = random.Random(C['seed']); span = 2 * math.pi / n
        for k in range(C['count']):
            chips.append((k % n * span + rad(C['clearDeg']) + rnd.random() * (span - 2 * rad(C['clearDeg'])), rad(rnd.uniform(*C['halfWideDeg'])), rnd.uniform(*C['deep01']) * H))
    def chip(r01, a):                                                     # how far the upper face is broken down at a share of the radius and an angle: whole at the edge, none a little way in
        down = 0.0
        for a0, w, d in chips:
            off = abs((a - a0 + math.pi) % (2 * math.pi) - math.pi)
            down = max(down, d * min(1.0, C['steep'] * max(0.0, 1 - off / w)))
        return down * step((r01 - (1 - C['reach01'])) / C['reach01']) if down else 0.0
    def top(r01, a):                                                      # how high the upper face is at a share of the radius and an angle
        z = face + (H / 2 - face) * (max(0.0, 1 - (r01 / Bo['radius01']) ** 2) ** Bo['dome'] if Bo.get('dome') else step((Bo['radius01'] - r01) / (Bo['radius01'] * Bo['soft01'])))       # dome: a round knob, a half ball at 0.5; without it a flat top with a soft shoulder
        for at01 in Rg['at01']: z -= Rg['deep01'] * H * math.exp(-((r01 - at01) / Rg['wide01']) ** 2)
        for lo, hi in Ro['bands01'] if Ro else ():                        # the rolls: round bands that stand over the face between the grooves
            if lo < r01 < hi: z += Ro['high01'] * H * math.sin(math.pi * (r01 - lo) / (hi - lo)) ** Ro['round']
        for k in range(P['count']):
            b = rad(P['turnDeg']) + k * 2 * math.pi / P['count']
            d = math.hypot(r01 * math.cos(a) - P['at01'] * math.cos(b), r01 * math.sin(a) - P['at01'] * math.sin(b))
            z -= P['deep01'] * H * math.exp(-(d / P['radius01']) ** 2)
        z += (H / 2 - face) * F['rim01'] * step((r01 - F['rimFrom01']) / (1 - F['rimFrom01']))       # a raised rim round the face, where the table asks one
        z -= chip(r01, a)
        return z + (H / 2 - z) * lug(r01, a)                              # a lug rises from the face to the top of the box
    angles = [k / A * 2 * math.pi for k in range(A)]; bev = F['bevel01'] * H; inner = 1 - bev / R
    ring = lambda radius, z: [Vector((radius * math.cos(a), radius * math.sin(a), z(a))) for a in angles]
    rings = [ring(r * R, (lambda a, r=r: top(r, a))) for r in [(k + 0.25) / N['across'] * inner for k in range(N['across'])]]
    high = max(v.z for r in rings for v in r)
    if high > H / 2 + 1e-9: raise SystemExit('the disc stands %.5f over its box' % (high - H / 2))
    edge_top = lambda a: top(1.0, a)
    rings += [ring(R - bev, edge_top), ring(R, lambda a: edge_top(a) - bev), ring(R, lambda a: -H / 2 + bev), ring(R - bev, lambda a: -H / 2)]
    rings += [ring(r * R, lambda a: -H / 2) for r in N['under01']]
    sh.loft(rings, 'stone', True, (True, True))
    return sh.mesh('disc'), {'lugs': n, 'pits': P['count'], 'rings': len(Rg['at01']), 'radiusM': round(R, 6), 'bodyRadiusM': round(R, 6), 'highM': round(H, 6), 'faceM': round(face, 6), 'ringDeepM': round(Rg['deep01'] * H, 6), 'rollHighM': round(Ro['high01'] * H, 6) if Ro else 0.0, 'pitDeepM': round(P['deep01'] * H, 6), 'lugFromM': round(L['from01'] * R, 6), 'lugHighM': round(H / 2 - face, 6), 'lugHalfWideM': round(L['halfWide01'] * R, 6), 'chips': len(chips)}

# ---- the idol ------------------------------------------------------------------------------------------------

def solid_size(name):
    """The size of a thing's solid in world/layout.json, found by the name the config gives the thing."""
    name = name.lower(); last = name.split()[-1]
    solids = [solid for area in json.load(open(LAYOUT))['areas'] for solid in area.get('solids', [])]
    for test in (lambda s: s.startswith(name), lambda s: name in s, lambda s: s.startswith(last), lambda s: last in s):       # as src/hands/places.ts finds it: by the whole name, then by its last word
        for solid in solids:
            if test(solid['name'].lower()): return solid['size']
    raise SystemExit('world/layout.json holds no solid named as "%s"' % name)

def idol():
    """The idol the walker lifts out of the roots at the heart and carries out in a hand: its first built form. A
    squat figure crouched with its head bowed on its knees: a hunched body, the head, a knob on the crown, a
    ring on each side of the head, two arms down to the knees, two legs folded with the feet out in front. Closed
    forms set into one another, one material. +Z up, facing -Y (the file's +z), its origin the middle of the box
    of its solid in the layout, which it stands inside."""
    N = T['idol']; sx, sy, sz = solid_size(at(T['config']['idolName'])); hx, hy, hz = sx / 2, sz / 2, sy / 2; sh = Shape(); A = N['around']
    def tilt_of(part):
        """A part's `tilt`, where it has one: its rings, built upright one over the other, are turned about the axis
        across the figure by `deg` (a crown goes forward and down) round the point `at`, and that point is set at `to`
        (both as depth and height, shares of half the box). Gives the turn of a point and the turn alone."""
        t = part.get('tilt')
        if not t: return (lambda v: v), None
        m = Matrix.Rotation(rad(t['deg']), 3, 'X'); a = Vector((0, t['at'][0] * hy, t['at'][1] * hz)); b = Vector((0, t['to'][0] * hy, t['to'][1] * hz))
        return (lambda v: m @ (v - a) + b), m
    def rings_of(part):
        e = 2.0 / part['square']; bend = lambda v: math.copysign(abs(v) ** e, v); turn, _ = tilt_of(part)
        return [[turn(Vector((hx * rx * bend(math.cos(a)), hy * (cy + ry * bend(math.sin(a))), hz * z))) for a in [k / A * 2 * math.pi for k in range(A)]] for z, rx, ry, cy in part['rings']]
    head_turn, head_axis = tilt_of(N['head'])                           # what rides on the head (the knobs on its crown, the rings on its sides) turns with it
    sh.loft(rings_of(N['body']), 'jade'); sh.loft(rings_of(N['head']), 'jade')
    C = N['cap']; r = C['radius01'] * hx; h = C['high01'] * hz
    for side in ((1, -1) if C.get('side01') else (0,)):                    # one knob in the middle, or an ear on each side of the crown
        lump = [(0, 0)] + [(r * math.cos(k / C['round'] * math.pi / 2), h * math.sin(k / C['round'] * math.pi / 2)) for k in range(C['round'])] + [(0, h)] if C.get('round') else [(0, 0), (r, 0), (r, h * 0.8), (r * 0.8, h), (0, h)]       # round: a lump, a dome of that many steps, in the place of a flat plate
        sh.lathe(lump, 'jade', A, head_turn(Vector((side * C.get('side01', 0) * hx, C['at'][0] * hy, C['at'][1] * hz))), head_axis)
    E = N['ear']; wire = E['wire01'] * hx; side_x = max(rx for z, rx, ry, cy in N['head']['rings']) * hx
    mids = []; plain = 1.0 if E.get('plainOut01') is not None else None       # plainOut01: the rings and the skin round them are marked, and the layers that name notOn stay off the mark (the ring in the stone's own colour)
    skin = sh; sh = Shape() if N.get('oneStone') else sh                # one stone: the rings on the head's sides are no part of the melted skin; they are laid onto it after
    for side in (1, -1):
        mid = head_turn(Vector((side * (side_x - E.get('sink01', 0.0) * hx), E['at'][0] * hy, E['at'][1] * hz)))       # sink01: the rings sunk that far into the head's side, so that they read as cut into it and not laid on it
        for r01 in E['radii01']:
            ring = [mid + Vector((0, r01 * hy * math.cos(a), r01 * hz * math.sin(a))) for a in [k / E['around'] * 2 * math.pi for k in range(E['around'])]]
            sh.tube(ring, 'jade', wire, wire, E['sides'], up=X, closed_path=True, worn=plain)
        d = E['dot01'] * hx
        sh.lathe([(0, 0), (d, 0), (d * 0.7, wire * 0.8), (0, wire)], 'jade', E['sides'] * 2, mid, Matrix.Rotation(side * math.pi / 2, 3, 'Y'), worn=plain); mids.append(mid)
        for name in [n for n in ('arm', 'hand', 'thigh', 'shin', 'foot') if n in N]:
            L = N[name]; pts = [Vector((side * x * hx, y * hy, z * hz)) for x, y, z in L['path']]
            skin.tube(smooth_path(pts, L['smooth']) if L['smooth'] else pts, 'jade', L['wide01'] * hx, L['deep01'] * hz, L['sides'], up=Z if L.get('up') == 'z' else X, square=L['square'], taper=L.get('taper'))
    ob = skin.mesh('idol'); O = N.get('oneStone')
    if O:                                                                 # one stone: the forms melted into one skin, softened, thinned, and fitted back to the box they stood in
        me = ob.data; was = [(min(v.co[i] for v in me.vertices), max(v.co[i] for v in me.vertices)) for i in range(3)]
        for m in list(ob.modifiers): ob.modifiers.remove(m)
        bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
        m = ob.modifiers.new('one', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = O['voxel01'] * hx; m.use_smooth_shade = True
        m = ob.modifiers.new('soft', 'SMOOTH'); m.factor = O['smoothBy']; m.iterations = O['smoothTimes']
        for name in ('one', 'soft'): bpy.ops.object.modifier_apply(modifier=name)
        me = ob.data; me.calc_loop_triangles(); have = len(me.loop_triangles)
        if have > O['triangles']:
            m = ob.modifiers.new('thin', 'DECIMATE'); m.ratio = O['triangles'] / have; bpy.ops.object.modifier_apply(modifier='thin')
        me = ob.data; now = [(min(v.co[i] for v in me.vertices), max(v.co[i] for v in me.vertices)) for i in range(3)]
        for v in me.vertices:
            for i in range(3): v.co[i] = was[i][0] + (v.co[i] - now[i][0]) * (was[i][1] - was[i][0]) / (now[i][1] - now[i][0])
        for f in me.polygons: f.use_smooth = True; f.material_index = 0
        for a in list(me.color_attributes): me.color_attributes.remove(a)
        att = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')   # the look's masks, as every shape's: no moss, not wet, open
        for d in att.data: d.color = (0, 0, 1, 1)
        me.color_attributes.active_color = att
        cut = sh.mesh('idol-rings')                                      # the rings, laid onto the skin
        for m in list(cut.modifiers): cut.modifiers.remove(m)
        bpy.ops.object.select_all(action='DESELECT'); cut.select_set(True); ob.select_set(True); bpy.context.view_layer.objects.active = ob; bpy.ops.object.join()
        for f in ob.data.polygons: f.use_smooth = True; f.material_index = 0
        if plain:                                                         # the skin round each ring is marked too, whole up to the outer ring and fading out past it: no stain between the rings, none under them
            wa = ob.data.attributes.get('worn')
            if wa is None or wa.domain != 'POINT' or len(wa.data) != len(ob.data.vertices): raise SystemExit('the idol: the mark of its rings did not come through the joining')
            ring = sum(1 for a in wa.data if a.value > 0.5); R = max(E['radii01']); far = 1.0 + E['plainOut01']; round_it = 0
            if not ring: raise SystemExit('the idol: no point of its rings is marked')
            for k, v in enumerate(ob.data.vertices):
                for mid in mids:
                    dv = v.co - mid
                    if abs(dv.x) > side_x: continue       # this ring's own side of the head alone
                    m = max(0.0, min(1.0, (far - math.hypot(dv.y / (R * hy), dv.z / (R * hz))) / (far - 1.0)))
                    if m > wa.data[k].value: wa.data[k].value = m; round_it += 1
            print('the idol: %d points of its rings marked, %d points of the skin round them' % (ring, round_it))
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=rad(66), island_margin=0.003); bpy.ops.object.mode_set(mode='OBJECT')
    lo = [min(v.co[i] for v in ob.data.vertices) for i in range(3)]; hi = [max(v.co[i] for v in ob.data.vertices) for i in range(3)]
    for i, half in enumerate((hx, hy, hz)):
        if lo[i] < -half - 1e-9 or hi[i] > half + 1e-9: raise SystemExit('the idol stands out of its box on axis %d: %.5f to %.5f of %.5f' % (i, lo[i], hi[i], half))
    return ob, {'boxM': [round(sx, 6), round(sy, 6), round(sz, 6)], 'leastM': [round(v, 6) for v in lo], 'mostM': [round(v, 6) for v in hi], 'ears': 2, 'rings': 2 * len(E['radii01']), 'limbs': 2 * len([n for n in ('arm', 'hand', 'thigh', 'shin', 'foot') if n in N])}

def more(out):
    """The things beside the machete, its sheath and the lantern, each a file of its own beside one record: --things
    more. The three are not made again by it. The belt's hook has no sheet: it wears the look's own surfaces by
    their names. The post's hook wears the lantern's tin by its name and, with --sheets, a dark sheet of its own. With --sheets <folder> the stone disc and the idol get a colour sheet each, baked from the
    layers of wear of their swatches as the three tools' are: the pattern of the stone is the maker's, how dark it
    stands is the look's (the lead's note n2940, point 5: which stone)."""
    bh = belt_hook(); ph, bar = post_hook(); di, carved = disc(); ido, figure = idol()
    record = {'unit': 'hands', 'belt-hook': count(bh), 'post-hook': dict(count(ph), bar=bar), 'disc': dict(count(di), carved=carved), 'idol': dict(count(ido), figure=figure)}
    os.makedirs(out, exist_ok=True); sheet = flag('sheets')
    if sheet: unwrap([di, ido, ph])
    for name, ob in (('belt-hook', bh), ('post-hook', ph), ('disc', di), ('idol', ido)): record[name]['bytes'] = write([ob], os.path.join(out, name + '.glb'))
    if sheet: record['maps'] = sheets([di, ido, ph], sheet, worn_only=True)       # the post's hook too: a sheet of its own under its material's name (sheets.fileOf)
    json.dump(record, open(os.path.join(out, 'more.nodes.json'), 'w'), indent=1)
    print('MORE', json.dumps(record))

# ---- the loose stone -------------------------------------------------------------------------------------------

def stone():
    """The loose stone the walker picks up and throws (addendum 008, rule 15; the lead's ruling LR-12 of Dec 14, 2026,
    points 8 and 9): a river stone made by rule alone. A ball of few faces, pressed flatter and a little narrower one
    way, its underside flatter than its top and cut to a flat it rests on, dented by a few hollows whose places, widths
    and depths come from one seed (tools.json, looseStone). No picture is read. +Z up; its widest measure, across X, is
    the config's (hands.build.stones.acrossM). Its origin is the middle of the box the walk measures a stone with, that
    measure on every side, as each hook's origin is the middle of its box: the stone stands inside that box, in its
    middle across, on its floor, so the file is laid on the place the state gives the stone as it is, and a stone that
    lies rests on the floor it lies on. It wears the look's surface of the disc's stone by that name, and with --sheets
    a colour sheet of its own under its file's name."""
    N = T['looseStone']; across = at(T['config']['stoneAcross']); A = N['around']; rows = N['rows']; D = N['dents']; rnd = random.Random(N['seed'])
    def step(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
    dents = []
    for _ in range(D['count']):                                           # each hollow: a direction from the middle, how wide to its rim, how deep at its middle
        a = rnd.uniform(0.0, 2 * math.pi); h = rnd.uniform(*D['height01']); wide = rad(rnd.uniform(*D['wideDeg'])); deep = rnd.uniform(*D['deep01'])
        flat = math.sqrt(max(0.0, 1 - h * h)); dents.append((Vector((flat * math.cos(a), flat * math.sin(a), h)), wide, deep))
    half = (0.5, 0.5 * N['deep01'], 0.5 * N['high01']); cut = -N['rest01'] * N['under01'] * half[2]       # shares of the width: the three half measures, and the height of the flat it rests on
    rings = []
    for j in range(rows):
        lat = (-0.5 + (j + 0.5) / rows) * math.pi; ring = []
        for k in range(A):
            a = k / A * 2 * math.pi; d = Vector((math.cos(lat) * math.cos(a), math.cos(lat) * math.sin(a), math.sin(lat)))
            r = 1.0 - sum(deep * step(1.0 - d.angle(to) / wide) for to, wide, deep in dents)
            z = r * d.z * half[2] * (N['under01'] if d.z < 0 else 1.0)
            ring.append(Vector((r * d.x * half[0], r * d.y * half[1], max(cut, z))))
        rings.append(ring)
    pts = [p for ring in rings for p in ring]
    lo = [min(p[i] for p in pts) for i in range(3)]; hi = [max(p[i] for p in pts) for i in range(3)]
    grow = across / (hi[0] - lo[0])                                       # as wide as the config says, whatever the hollows took
    mid = Vector(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2] + across / grow / 2))       # the origin: the middle across, and half the measure over its underside
    rings = [[(p - mid) * grow for p in ring] for ring in rings]
    sh = Shape(); sh.loft(rings, 'looseStone'); ob = sh.mesh('stone')
    lo = [min(v.co[i] for v in ob.data.vertices) for i in range(3)]; hi = [max(v.co[i] for v in ob.data.vertices) for i in range(3)]
    if abs((hi[0] - lo[0]) - across) > 1e-6: raise SystemExit('the stone is %.6f m across, not the %.6f m of the config' % (hi[0] - lo[0], across))
    for i in (1, 2):
        if hi[i] - lo[i] > across + 1e-9: raise SystemExit('the stone is wider on axis %d (%.6f m) than across (%.6f m)' % (i, hi[i] - lo[i], across))
    for i in (0, 1):
        if abs(lo[i] + hi[i]) > 1e-6: raise SystemExit('the stone does not stand in the middle of its box on axis %d: %.6f to %.6f' % (i, lo[i], hi[i]))
    if abs(lo[2] + across / 2) > 1e-6: raise SystemExit('the stone\'s underside lies at %.6f m, not on the floor of its box, %.6f m' % (lo[2], -across / 2))
    rest = [v.co for v in ob.data.vertices if v.co.z - lo[2] < 1e-7]       # the flat it rests on: the points at its lowest height
    rlo = [min(p[i] for p in rest) for i in range(2)]; rhi = [max(p[i] for p in rest) for i in range(2)]
    mean = [sum(v.co[i] for v in ob.data.vertices) / len(ob.data.vertices) for i in range(2)]
    if len(rest) < 3 or any(not (rlo[i] < mean[i] < rhi[i]) for i in range(2)): raise SystemExit('the stone does not rest: %d points at its lowest height, from %s to %s, its middle over %s' % (len(rest), rlo, rhi, mean))
    return ob, {'acrossM': round(across, 6), 'leastM': [round(v, 6) for v in lo], 'mostM': [round(v, 6) for v in hi], 'seed': N['seed'], 'dents': len(dents),
                'rest': {'points': len(rest), 'leastM': [round(v, 6) for v in rlo], 'mostM': [round(v, 6) for v in rhi]}}

def stone_out(out):
    """The loose stone alone, a file of its own beside its own record: --things stone. No other thing is made again by
    it. With --sheets <folder> it gets a colour sheet of its own, baked from the layers of wear of its swatch as the
    other things' are, under its file's name (sheets.fileOf): the disc's sheet stands under the material's name."""
    if not out: raise SystemExit('--things stone: --out <folder> is needed')
    st, form = stone(); record = {'unit': 'hands', 'stone': dict(count(st), form=form)}
    os.makedirs(out, exist_ok=True); sheet = flag('sheets')
    if sheet: unwrap([st])
    record['stone']['bytes'] = write([st], os.path.join(out, 'stone.glb'))
    if sheet: record['maps'] = sheets([st], sheet, worn_only=True)
    json.dump(record, open(os.path.join(out, 'stone.nodes.json'), 'w'), indent=1)
    print('STONE', json.dumps(record))

# ---- files and working renders ---------------------------------------------------------------------------------

def unwrap(objs):
    """Lays the faces of each material out anew, over every thing that wears it, in one square of its own: a sheet is found by
    the name of its material alone (the look's rule), so what wears one name shares one sheet and no two faces share a place."""
    S = T['sheets']
    for kind, mat in MATS.items():
        s = T['swatches'][kind]
        if s.get('glass') or s.get('glow'): continue
        bpy.ops.object.select_all(action='DESELECT'); wears = []
        for o in objs:
            mats = [k.material for k in o.material_slots]
            if mat not in mats: continue
            i = mats.index(mat); me = o.data; wears.append(o); o.select_set(True)
            on = set()
            for f in me.polygons:
                f.select = f.material_index == i
                if f.select: on.update(f.vertices)
            for v in me.vertices: v.select = v.index in on
            for e in me.edges: e.select = e.vertices[0] in on and e.vertices[1] in on
        if not wears: continue
        bpy.context.view_layer.objects.active = wears[0]
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE')
        bpy.ops.uv.smart_project(angle_limit=rad(S['angleDeg']), island_margin=S['islandGap01']); bpy.ops.object.mode_set(mode='OBJECT')
        m = S['marginPx'] / S['px'].get(kind, S['px']['default'])       # every place is drawn in from the sheet's rim by the margin: a sheet is read with its far rim beside its near one
        for o in wears:
            i = [k.material for k in o.material_slots].index(mat); uv = o.data.uv_layers.active.data
            for f in o.data.polygons:
                if f.material_index != i: continue
                for li in f.loop_indices: uv[li].uv = (m + uv[li].uv[0] * (1 - 2 * m), m + uv[li].uv[1] * (1 - 2 * m))
        # A wire marked plain is too thin for places of its own: its faces would lie under a pixel and the bake would draw nothing on
        # them. All its faces are drawn together, very small, onto the middle of the material's broadest other face, so every corner
        # of it reads a drawn place of its own material.
        # The face is the broadest one whose place, with the sheet turned over, is the sheet's empty ground (no face within the
        # bake's margin of it): a sheet handed in the other way up then shows on the wire as it does on every other thing.
        thin = []; faces = []; px = S['px'].get(kind, S['px']['default']); near = S['marginPx'] + S['plainClearPx']
        taken = [bytearray(px) for _ in range(px)]
        for o in wears:
            i = [k.material for k in o.material_slots].index(mat); uv = o.data.uv_layers.active.data; mark = o.data.attributes.get('plain')
            for f in o.data.polygons:
                if f.material_index != i: continue
                if mark and all(mark.data[v].value > 0.5 for v in f.vertices): thin.append((uv, f)); continue
                pts = [Vector(uv[li].uv) for li in f.loop_indices]; mid = sum(pts, Vector((0.0, 0.0))) / len(pts)
                area = abs(sum(pts[k].x * pts[(k + 1) % len(pts)].y - pts[(k + 1) % len(pts)].x * pts[k].y for k in range(len(pts)))) / 2
                faces.append((area, mid))
                x0 = max(0, int(min(q.x for q in pts) * px) - near); x1 = min(px, int(max(q.x for q in pts) * px) + near + 1)
                for y in range(max(0, int(min(q.y for q in pts) * px) - near), min(px, int(max(q.y for q in pts) * px) + near + 1)): taken[y][x0:x1] = b'\x01' * (x1 - x0)
        if thin and faces:
            faces.sort(key=lambda k: -k[0])
            free = [mid for area, mid in faces if not taken[min(px - 1, int((1 - mid.y) * px))][min(px - 1, int(mid.x * px))]]
            print('PLAIN', kind, len(thin), 'faces of thin wire;', len(free), 'of', len(faces), 'other faces lie over empty ground with the sheet turned over')
            at = free[0] if free else faces[0][1]
            for uv, f in thin:
                for li in f.loop_indices: uv[li].uv = at + (Vector(uv[li].uv) - Vector((0.5, 0.5))) * S['plainPlace01']

def sheets(objs, folder, worn_only=False):
    """Bakes the layers of wear into one colour sheet for each material, by the faces' own places in it, and writes each beside
    the model files as a PNG under its material's name. Returns the table's rows (maps, by material name). The colour alone: the
    look gives each surface its roughness and its metal by its name."""
    S = T['sheets']; sc = bpy.context.scene; made = {}; images = {}
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 1; sc.cycles.use_denoising = False
    sc.render.bake.margin = S['marginPx']; sc.render.bake.use_clear = False
    undo = []
    for kind, mat in MATS.items():
        if worn_only and not any(mat in [k.material for k in o.material_slots] for o in objs): continue       # a material none of these things wears gets no sheet from them
        s = T['swatches'][kind]; flat = bool(s.get('glass') or s.get('glow')); nt = mat.node_tree; b = nt.nodes['Principled BSDF']; outn = nt.nodes['Material Output']
        if not flat: wear(kind)
        px = 8 if flat else S['px'].get(kind, S['px']['default'])
        img = bpy.data.images.new(T['materials'][kind] + '.colour', px, px, alpha=False); img.colorspace_settings.name = 'sRGB'
        e = nt.nodes.new('ShaderNodeEmission'); i = b.inputs['Base Color']
        if i.is_linked: nt.links.new(i.links[0].from_socket, e.inputs['Color'])
        else: e.inputs['Color'].default_value = tuple(i.default_value)
        was = outn.inputs['Surface'].links[0].from_socket; nt.links.new(e.outputs[0], outn.inputs['Surface'])
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = img; nt.nodes.active = t
        undo.append((nt, e, t, was, outn, b, flat)); images[kind] = (img, flat)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.bake(type='EMIT')
    os.makedirs(folder, exist_ok=True)
    for nt, e, t, was, outn, b, flat in undo:
        nt.links.new(was, outn.inputs['Surface']); nt.nodes.remove(e)
        if flat: nt.nodes.remove(t); continue
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])       # the working render reads the sheet from here on: what it shows is what the sheet carries
        for name in ('Roughness', 'Metallic'):
            for l in list(b.inputs[name].links): nt.links.remove(l)
    for kind, (img, flat) in images.items():
        if flat: continue
        name = T['materials'][kind]; file = S.get('fileOf', {}).get(kind, name) + '.colour.png'       # fileOf: a sheet that is not its material's own (the post's hook)
        img.filepath_raw = os.path.join(os.path.abspath(folder), file); img.file_format = 'PNG'; img.save()
        made[name] = {'colour': file, 'sizePx': img.size[0], 'bytes': {'colour': os.path.getsize(img.filepath_raw)}, 'wornBy': [o.name for o in objs if MATS[kind] in [k.material for k in o.material_slots]],
                      'reads': S['reads']}
    high = [kind for kind, (img, flat) in images.items() if not flat and kind in HIGH]
    if high:       # the height sheet of a material whose layers name a height (`high`): baked as the colour is, on the same places, linear grey, 0 the deepest; the page bends the light by it (src/world/maps.ts, height)
        mine = [o for o in objs if o.material_slots and all(any(MATS[k] == sl.material for k in high) for sl in o.material_slots)]; undo = []
        for kind in high:
            nt = MATS[kind].node_tree; outn = nt.nodes['Material Output']; px = S['px'].get(kind, S['px']['default'])
            img = bpy.data.images.new(T['materials'][kind] + '.height', px, px, alpha=False); img.colorspace_settings.name = 'Non-Color'
            e = nt.nodes.new('ShaderNodeEmission'); nt.links.new(HIGH[kind], e.inputs['Color'])
            was = outn.inputs['Surface'].links[0].from_socket; nt.links.new(e.outputs[0], outn.inputs['Surface'])
            t = nt.nodes.new('ShaderNodeTexImage'); t.image = img; nt.nodes.active = t; undo.append((kind, nt, e, t, was, outn, img))
        if mine:
            bpy.ops.object.select_all(action='DESELECT')
            for o in mine: o.select_set(True)
            bpy.context.view_layer.objects.active = mine[0]
            bpy.ops.object.bake(type='EMIT')
        for kind, nt, e, t, was, outn, img in undo:
            nt.links.new(was, outn.inputs['Surface']); nt.nodes.remove(e); nt.nodes.remove(t)
            if not mine: continue
            name = T['materials'][kind]; file = S.get('fileOf', {}).get(kind, name) + '.height.png'
            img.filepath_raw = os.path.join(os.path.abspath(folder), file); img.file_format = 'PNG'; img.save()
            made[name]['height'] = file; made[name]['bytes']['height'] = os.path.getsize(img.filepath_raw)
    return made

def write(objs, file):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(filepath=file, export_format='GLB', use_selection=True, export_yup=True, export_apply=True, export_tangents=True,
                              export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_active_vertex_color_when_no_material=True,
                              export_extras=False, export_animations=False, export_cameras=False, export_lights=False)
    return os.path.getsize(file)

def count(o):
    dg = bpy.context.evaluated_depsgraph_get(); me = o.evaluated_get(dg).to_mesh(); me.calc_loop_triangles()
    lo = [min(v.co[i] for v in me.vertices) for i in range(3)]; hi = [max(v.co[i] for v in me.vertices) for i in range(3)]
    return {'triangles': len(me.loop_triangles), 'boxM': [round(hi[i] - lo[i], 4) for i in range(3)], 'materials': [m.name for m in o.data.materials]}

def aim(ob, eye, target, up=Z):
    f = (target - eye).normalized(); r = f.cross(up).normalized(); u = r.cross(f)
    M = Matrix((r, u, -f)).transposed().to_4x4(); M.translation = eye; ob.matrix_world = M

def stage():
    R = T['render']; sc = bpy.context.scene
    cam = bpy.data.cameras.new('view'); cam.sensor_fit = 'VERTICAL'; cam.clip_start = 0.01
    co = bpy.data.objects.new('view', cam); sc.collection.objects.link(co); sc.camera = co
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = R['sunStrength']; sun.angle = rad(R['sunWideDeg'])
    so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); so.rotation_euler = (rad(35), rad(-20), rad(25))
    world = bpy.data.worlds.new('sky'); world.use_nodes = True; sc.world = world
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (*R['skyColour'], 1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = R['sky']
    me = bpy.data.meshes.new('ground'); bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=6); bm.to_mesh(me); bm.free()
    mat = bpy.data.materials.new('ground'); mat.use_nodes = True; b = mat.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*R['ground'], 1); b.inputs['Roughness'].default_value = R['groundRough']; me.materials.append(mat)
    ground = bpy.data.objects.new('ground', me); sc.collection.objects.link(ground)
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(flag('samples', R['samples'])); sc.cycles.use_denoising = True
    sc.render.image_settings.file_format = 'PNG'; sc.view_settings.view_transform = 'Standard'
    sc.render.resolution_y = R['height']; sc.render.resolution_x = R['height'] * 16 // 9; sc.render.resolution_percentage = 100
    return co, ground

def shoot(co, v, png):
    co.data.angle_y = rad(v['fovDeg']); aim(co, Vector(v['eye']), Vector(v['target']))
    bpy.context.scene.render.filepath = os.path.abspath(png); bpy.ops.render.render(write_still=True)

def main():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    if flag('things') == 'more': return more(flag('out'))
    if flag('things') == 'stone': return stone_out(flag('out'))
    mach = machete(); she = sheath(); lan, flame = lantern()
    record = {'unit': 'hands', 'machete': count(mach), 'sheath': count(she), 'lantern': count(lan), 'lantern-flame': count(flame)}
    Rg = T['lantern']['ring']; Rl = at(T['config']['lantern'])[0] / 2       # the ring of wire the lantern hangs by, as it was made: the rig lays the wire in the hook of the forefinger
    record['lantern']['ring'] = {'wireM': round(2 * Rg['wire01'] * Rl, 6), 'outerM': round(2 * (Rg['radius01'] + Rg['wire01']) * Rl, 6), 'innerM': round(2 * (Rg['radius01'] - Rg['wire01']) * Rl, 6)}
    rise = (T['lantern'].get('bail') or {}).get('rise01', 0) * at(T['config']['lantern'])[1]
    if rise: record['lantern']['ring']['riseM'] = round(rise, 6)       # a tall bail: how far the place the lantern hangs by stands over where the ring had it, on the cap
    if 'lid' in MADE: record['lantern']['lid'] = MADE['lid']       # the cap's form, as lantern() made it (tests/hands/lid-ring.test.mjs holds the file to it)
    if 'lidRing' in MADE: record['lantern']['lidRing'] = MADE['lidRing']       # the wire ring on the lid's crown, as lantern() made it (tests/hands/lid-ring.test.mjs holds the file to it)
    out = flag('out'); sheet = flag('sheets')       # --sheets <folder>: the wear as one colour sheet for each material, beside the model files
    if sheet: unwrap([mach, she, lan])
    if out:
        os.makedirs(out, exist_ok=True)
        record['machete']['bytes'] = write([mach], os.path.join(out, 'machete.glb')); record['sheath']['bytes'] = write([she], os.path.join(out, 'sheath.glb'))
        record['lantern']['bytes'] = write([lan, flame], os.path.join(out, 'lantern.glb'))
    if sheet: record['maps'] = sheets([mach, she, lan], sheet)
    if out: json.dump(record, open(os.path.join(out, T['sheets']['record']), 'w'), indent=1)
    print('TOOLS', json.dumps(record))
    shots = flag('render')
    if shots:
        for kind in list(MATS):
            if not sheet or T['swatches'][kind].get('glass') or T['swatches'][kind].get('glow'): wear(kind)
        os.makedirs(shots, exist_ok=True); cam, ground = stage(); R = T['render']; gr = at(T['config']['grip']); box = at(T['config']['lantern'])
        # the machete and its sheath lying on their flats, as the picture has them
        lan.hide_render = flame.hide_render = True; v = R['machete']; lay = Matrix.Rotation(math.pi / 2, 4, 'Y')
        mach.matrix_world = Matrix.Translation(Vector(v['macheteAt']) + Z * gr[1] * 0.5) @ Matrix.Rotation(rad(v['macheteTurnDeg']), 4, 'Z') @ lay
        she.matrix_world = Matrix.Translation(Vector(v['sheathAt']) + Z * gr[1] * 0.45) @ Matrix.Rotation(rad(v['sheathTurnDeg']), 4, 'Z') @ lay
        shoot(cam, v, os.path.join(shots, 'machete.png'))
        mach.hide_render = she.hide_render = True; lan.hide_render = flame.hide_render = False
        lan.matrix_world = flame.matrix_world = Matrix.Translation((0, 0, box[1]))
        flame.visible_glossy = False       # one flame: the globe and the tin show no second one in their shine
        shoot(cam, R['lantern'], os.path.join(shots, 'lantern.png'))

main()
