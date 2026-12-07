# Builds the three spiked logs of the log run and their ropes from world/layout.json and config/showcase.json, as
# binary glTF (kit/03-METHOD.md, The places: by Blender script; kit/06-ASSETS.md, Built assets: the script is the
# recipe). The lead's note n2550 (Dec 4, 2026, 4:07 PM MT), point 5: "the three logs with their ropes and spikes".
#   blender -b --python pipeline/blender/logrun/logs.py -- --out <folder>
# Each log is two files of one part: the log itself (its bark, its cut ends, its spikes, the turns of rope that hold
# it), and its two ropes up to the roof. Both stand in the frame of the layout with the log hanging at its rest; the
# scene moves the log by the walk's state and turns the ropes about the point on the roof the table names (`pivot`).
# The log with its spikes lies inside the box the walk stops the walker with (the log's girth and the spikes' reach,
# `walk.build.logSpikeReachM`), and the ropes end inside the log at every place of its swing.
# The helpers (the sweep of a tube, the masks, the shapes' way into Blender) are the boardwalk's own script, read as a
# module: nothing of it is built. Lives only on the bake branch.
import bpy, json, math, os, random, importlib.util
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
UNIT = os.path.basename(HERE)
_spec = importlib.util.spec_from_file_location('near_bake', os.path.join(HERE, '..', 'boardwalk', 'build.py'))
B = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(B)
flag, CFG, LAY, SEED, nz = B.flag, B.CFG, B.LAY, B.SEED, B.nz
G = json.load(open(flag('logs-shapes') or os.path.join(HERE, 'logs-shapes.json'), encoding='utf8'))
AREA = [a for a in LAY['areas'] if a.get('unit') == UNIT][0]
# A log is a thing of the area that moves along a travel and has a length (src/scenes/logrun/blockout.ts, `swings`).
LOGS = [s for s in AREA['solids'] if s.get('moves') and s.get('travel') is not None and s.get('length') is not None]
REACH = CFG['walk']['build']['logSpikeReachM']
PIVOTS = {}
UP = Vector((0, 1, 0))

def rng_for(name): return random.Random(f'{SEED}:{UNIT}:{name}')

def roof_over(s):
    """The underside of the stone over a log's middle: the lowest foot of the area's solids that lie over it."""
    c = s['centre']; top = c[1] + s['size'][1] / 2
    feet = [o['centre'][1] - o['size'][1] / 2 for o in AREA['solids'] if o is not s and o.get('size') and not o.get('turn_y_deg')
            and abs(c[0] - o['centre'][0]) <= o['size'][0] / 2 and abs(c[2] - o['centre'][2]) <= o['size'][2] / 2 and o['centre'][1] - o['size'][1] / 2 >= top]
    if not feet: raise SystemExit(f"nothing of the layout lies over {s['name']}: its ropes have no roof to hang from")
    return min(feet)

def spiked_log(s):
    Lg, Sp, Rp = G['log'], G['log']['spikes'], G['rope']; rng = rng_for(s['name']); c, ax, az = B.frame_of(s)
    along, across = (az, ax) if s.get('axis') == 'z' else (ax, az)
    r = s['size'][0] / 2; L = s['length']; part = f"{UNIT}.{B.slug(s['name'])}"; body = f"{part}#{G['pieces']['log']}"
    bark = B.shape(body, Lg['material']); wood = B.shape(body, Lg['endMaterial']); spike = B.shape(body, Sp['material']); lash = B.shape(body, Rp['material'])
    # The log: bark over a body that is no true round, its two ends cut and a little torn. It ends short of the
    # solid's ends by what its closed ends and their tear stand out, so that none of it lies outside the solid's length.
    torn = r * Lg['tornOfRadius']; inset = r * Lg['endOutOfRadius'] + 2 * torn + Lg['endInsetM']; n = Lg['rings']; k = rng.random() * 30; span = L - 2 * inset
    # Take 12: a cut close inside each end (endRingOfStep of the step between two cuts), so that the round shading of the edge between bark and cut end
    # stays a thin line on the bark; without the key the cuts are the even ones, as before.
    e = Lg.get('endRingOfStep'); cuts = ([0, e] + list(range(1, n)) + [n - e, n]) if e else list(range(n + 1))
    pts = [c + along * ((j / n - 0.5) * span) + across * (r * Lg['wanderOfRadius'] * nz(k, j * 0.4, 0)) + UP * (r * Lg['wanderOfRadius'] * nz(0, j * 0.4, k)) for j in cuts]
    rad = [r * (1 + Lg['swell'] * nz(k, j * 0.6, 4)) for j in cuts]
    B.tube(bark, pts, rad, segs=Lg['segs'], tile=Lg['tileM'], torn_start=torn, broken_end=torn, end_sh=wood, lump=Lg['lump'], rough=Lg['rough'], skin=Lg.get('skin'), start_out=Lg['endOutOfRadius'], hollow=[Lg.get('deep', 0.0)] * len(pts), face=Lg.get('endFace'))
    # The spikes: rings of thin stakes driven into the log, each a little out of true, none longer than the walk's reach.
    for ring in range(Sp['rings']):
        at = c + along * (((ring + 0.5) / Sp['rings'] - 0.5) * span * Sp['spanOfLength']); a0 = rng.uniform(0, 2 * math.pi)
        for m in range(Sp['perRing']):
            a = a0 + 2 * math.pi * (m + rng.uniform(-Sp['strayOfStep'], Sp['strayOfStep'])) / Sp['perRing']
            d = (across * math.cos(a) + UP * math.sin(a) + along * rng.uniform(-Sp['rake'], Sp['rake'])).normalized()
            foot = r * Sp['footOfRadius']; tip = r + REACH * rng.uniform(*Sp['reachShare']); cuts = Sp['cuts']
            B.tube(spike, [at + d * (foot + (tip - foot) * t / cuts) for t in range(cuts + 1)],
                   [(Sp['baseM'] * (1 - t / cuts) + Sp['tipM'] * (t / cuts)) / 2 for t in range(cuts + 1)], segs=Sp['segs'], tile=Sp['tileM'], skin=Sp.get('skin'), hollow=[Sp.get('deep', 0.0)] * (cuts + 1))
    # The turns of rope round the log where each rope holds it.
    # Take 3 (the lead's note n2590, Dec 4, 2026, 5:14 PM MT, point 2a: "the ropes to the picture's thickness and sag"):
    # the turns lie pressed into the bark and stray along the log, a knot of the same rope sits on the log where the
    # rope comes down to it, and its loose end lies over the log's side and hangs a little.
    rr = Rp['thickM'] / 2; turns = Rp['lashTurns']; m = turns * Rp['lashCuts']; Kn, Tl = Rp['knot'], Rp['tail']
    for sgn in (-1, 1):
        mid = c + along * (sgn * L * Rp['atOfLength']); ph = rng.uniform(0, 30)
        line = [mid + along * ((t / m - 0.5) * turns * 2 * rr * Rp['lashPitch'] + rr * Rp['lashStray'] * nz(ph, t * 0.3, sgn))
                + (across * math.cos(2 * math.pi * turns * t / m) + UP * math.sin(2 * math.pi * turns * t / m)) * (r * Rp['lashOfRadius'] + rr * Rp['lashProud']) for t in range(m + 1)]
        deep = Rp.get('lashDeep', 0.0)  # take 7: how deep the look reads the turns, the knot and the tail (darker than the ropes)
        B.tube(lash, line, [rr * Rp['lashThin']] * (m + 1), segs=Rp['segs'], tile=Rp['tileM'], grain_along=True, skin=Rp.get('lashSkin', Rp.get('skin')), hollow=[deep] * (m + 1))
        kn = Kn['turns'] * Kn['cuts']; foot = r * Rp['lashOfRadius']
        knot = [mid + UP * (foot + rr * (Kn['lowOfRope'] + Kn['riseOfRope'] * t / kn)) + (across * math.cos(ph + 2 * math.pi * Kn['turns'] * t / kn) + along * math.sin(ph + 2 * math.pi * Kn['turns'] * t / kn)) * (rr * Kn['outOfRope']) for t in range(kn + 1)]
        B.tube(lash, knot, [rr * Kn['thin']] * (kn + 1), segs=Rp['segs'], tile=Rp['tileM'], grain_along=True, skin=Rp.get('lashSkin', Rp.get('skin')), hollow=[deep] * (kn + 1))
        side = 1 if rng.random() < 0.5 else -1; a0, a1 = (math.radians(v) for v in Tl['drapeDeg']); drop = rng.uniform(*Tl['dropM']); off = along * (sgn * rr * Tl['asideOfRope'])
        tail = [mid + off + (across * (side * math.cos(a0 + (a1 - a0) * t / Tl['cuts'])) + UP * math.sin(a0 + (a1 - a0) * t / Tl['cuts'])) * (foot + rr * Tl['proud']) for t in range(Tl['cuts'] + 1)]
        tail += [tail[-1] - UP * (drop * t / Tl['hangCuts']) + along * (rr * Tl['swayOfRope'] * nz(ph, t * 0.7, 3)) for t in range(1, Tl['hangCuts'] + 1)]
        B.tube(lash, tail, [rr * Tl['thin'] * (1 - Tl['frayOfThin'] * t / (len(tail) - 1)) for t in range(len(tail))], segs=Rp['segs'], tile=Rp['tileM'], grain_along=True, skin=Rp.get('lashSkin', Rp.get('skin')), hollow=[deep] * len(tail))
    # The two ropes: each two strands twisted, from inside the roof down into the log, past its middle by what the
    # swing asks: turned about the point on the roof over the log's middle, they still end inside the log at the swing's widest.
    roof = roof_over(s); D = roof - c.y; widest = max(abs(v) for v in s['travel']); past = math.hypot(D, widest) - D + Rp['pastM']
    if past >= r * Lg['ropeInsideOfRadius']: raise SystemExit(f"{s['name']}: its ropes would come out under it at the swing's widest ({round(past, 3)} m past its middle)")
    hang = f"{part}#{G['pieces']['ropes']}"; rope = B.shape(hang, Rp['material'])
    for sgn in (-1, 1):
        top = Vector((c.x, roof + Rp['intoRoofM'], c.z)) + along * (sgn * L * Rp['atOfLength']); low = Vector((top.x, c.y - past, top.z))
        length = (top - low).length; m = max(8, int(length * Rp['cutsPerM']))
        # It hangs a little out of true along the log (never across it: it is turned about the roof across the log), nothing at its two ends.
        bow = along * (length * Rp['bowOfLength'] * rng.uniform(-1, 1))
        for strand in range(Rp['strands']):
            ph = 2 * math.pi * strand / Rp['strands']
            line = [top.lerp(low, t / m) + bow * math.sin(math.pi * t / m) + (across * math.cos(ph + 2 * math.pi * Rp['twistPerM'] * length * t / m) + along * math.sin(ph + 2 * math.pi * Rp['twistPerM'] * length * t / m)) * (rr * Rp['strandOff']) for t in range(m + 1)]
            B.tube(rope, line, [rr * Rp['strandOfRope']] * (m + 1), segs=Rp['segs'], tile=Rp['tileM'], grain_along=True, skin=Rp.get('skin'), hollow=[Rp.get('deep', 0.0)] * (m + 1))  # take 14: the long run reads deep too
        # Take 15 (the deputy's note of Dec 7, 2026, 5:29 AM MT: "hangs on pale hemp rope with knots, not straight dark cable"): a knot of the rope's own
        # thickness on each rope, a little over the log's bark: turns of rope wound about the rope's line, widest at their middle. Without the key
        # (rope.highKnot) nothing is drawn and nothing is made: the files come out as before.
        Hk = Rp.get('highKnot')
        if Hk:
            y0 = c.y + r + rng.uniform(*Hk['aboveBarkM']); t0 = (top.y - y0) / (top.y - low.y); at = top.lerp(low, t0) + bow * math.sin(math.pi * t0)
            kn = int(Hk['turns'] * Hk['cuts']); ph = rng.uniform(0, 2 * math.pi)
            coil = [at + UP * (rr * Hk['riseOfRope'] * (t / kn - 0.5)) + (across * math.cos(ph + 2 * math.pi * t / Hk['cuts']) + along * math.sin(ph + 2 * math.pi * t / Hk['cuts'])) * (rr * Hk['outOfRope'] * (0.4 + 0.6 * math.sin(math.pi * t / kn))) for t in range(kn + 1)]
            B.tube(rope, coil, [rr * Hk['thin']] * (kn + 1), segs=Rp['segs'], tile=Rp['tileM'], grain_along=True, skin=Rp.get('skin'), hollow=[Rp.get('deep', 0.0)] * (kn + 1))
    PIVOTS[part] = [round(c.x, 4), round(roof, 4), round(c.z, 4)]
    print('LOG', s['name'], {'roofY': roof, 'ropeM': round(D - r, 3), 'pastMiddleM': round(past, 3), 'spikes': Sp['rings'] * Sp['perRing']})

def export(objects, out):
    """One file a piece, in the frame of the layout, and their rows beside them, as the boardwalk's bake writes its own; a row of ropes names its pivot."""
    os.makedirs(out, exist_ok=True); rows = []
    for part in sorted({o['part'] for o in objects}):
        bpy.ops.object.select_all(action='DESELECT'); mine = [o for o in objects if o['part'] == part]
        for o in mine: o.select_set(True)
        bpy.context.view_layer.objects.active = mine[0]
        name, piece = part.split('#'); file = os.path.join(out, f"{name.replace('.', '-')}.{piece}.glb")
        bpy.ops.export_scene.gltf(filepath=file, export_format='GLB', use_selection=True, export_yup=True, export_apply=True, export_tangents=True,
                                  export_normals=True, export_texcoords=True, export_materials='EXPORT', export_vertex_color='ACTIVE', export_all_vertex_colors=True,
                                  export_active_vertex_color_when_no_material=True, export_extras=False, export_animations=False, export_cameras=False, export_lights=False)
        rows.append({'part': name, 'piece': piece, 'file': os.path.basename(file), 'materials': sorted({o.data.materials[0].name for o in mine if o.type == 'MESH'}),
                     'triangles': sum(len(p.vertices) - 2 for o in mine if o.type == 'MESH' for p in o.data.polygons), 'bytes': os.path.getsize(file),
                     **({'pivot': PIVOTS[name]} if piece == G['pieces']['ropes'] else {})})
    json.dump({'unit': UNIT, 'seed': SEED, 'blender': bpy.app.version_string, 'pieces': G['pieces'],
               'note': 'The spiked logs of the unit and their ropes (pipeline/blender/logrun/logs.py on the bake branch): two files of each log, in the frame of world/layout.json with the log hanging at its rest; pivot: the point on the roof over the log\'s middle that its ropes turn about.',
               'parts': rows}, open(os.path.join(out, 'logs.models.json'), 'w', encoding='utf8'), indent=1)
    return rows

for s in LOGS: spiked_log(s)
objects, mats = B.to_blender()
if flag('out'):
    for row in export(objects, flag('out')): print('MADE', row['file'], row['triangles'], 'triangles', row['bytes'], 'bytes', row['materials'], row.get('pivot', ''))
