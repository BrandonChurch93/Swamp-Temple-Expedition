# Builds the stone of the log run (the floor slabs, the two walls, the roof slabs, the two wall piers and the beam
# between them) from world/layout.json and config/showcase.json, as binary glTF
# (kit/03-METHOD.md, The places: by Blender script; kit/06-ASSETS.md, Built assets: the script is the recipe).
#   blender -b --python pipeline/blender/logrun/stone.py -- --out <folder>
# It is the hall of roots' script (pipeline/blender/roots/build.py, scenes_far_builder's, merged here from
# agent/scenes-far-bake), run for this unit with this folder's stone-shapes.json: one way of laying stone for
# every room of the temple. Lives only on the bake branch. The three spiked logs and their ropes are not made
# here: they are pipeline/blender/logrun/logs.py's.
# Take 2: where a row of `stone.faces` gives ripple rings by shares of its solid's own face (`of.rings.at`), this
# file reads the solid's box from world/layout.json and writes for the hall's script the points the rings stand
# about (`centres`), the solid's thin way (`axis`) and the side of it that looks into the hall (`sgn`), into a copy
# of the shapes in a folder of the machine's own; the hall's script reads that copy. No place of the layout is
# copied into the shapes.
import json, os, re, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
HALL = os.path.abspath(os.path.join(HERE, '..', 'roots', 'build.py'))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))

def with_ring_places(shapes):
    """The shapes with every `of.rings.at` of a faced solid turned into the points of the layout's frame."""
    cfg = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
    lay = json.load(open(os.path.join(ROOT, cfg['world']['layout']['path']), encoding='utf8'))
    area = [a for a in lay['areas'] if a.get('unit') == os.path.basename(HERE)][0]
    mid = [(area['bounds']['min'][a] + area['bounds']['max'][a]) / 2 for a in range(3)]
    for row in shapes['stone'].get('faces', ()):
        rings = row.get('of', {}).get('rings')
        if not rings or 'at' not in rings: continue
        solids = [s for s in area['solids'] if re.search(row['match'], s['name'])]
        if len(solids) != 1: raise SystemExit(f"{row['match']}: {len(solids)} solids of the layout bear that name; the rings want one")
        s = solids[0]; lo = [s['centre'][a] - s['size'][a] / 2 for a in range(3)]; hi = [s['centre'][a] + s['size'][a] / 2 for a in range(3)]
        thin = min(range(3), key=lambda a: hi[a] - lo[a])
        if thin == 1: raise SystemExit(f"{s['name']}: its thin way is up; the rings are cut into a standing face")
        sgn = -1 if (lo[thin] + hi[thin]) / 2 > mid[thin] else 1          # the side that looks toward the middle of the hall
        along = 2 - thin
        centres = []
        for at in rings['at']:
            c = [0.0, 0.0, 0.0]
            c[thin] = hi[thin] if sgn > 0 else lo[thin]
            c[1] = lo[1] + at['up01'] * (hi[1] - lo[1])
            c[along] = lo[along] + at['along01'] * (hi[along] - lo[along])
            centres.append(c)
        rings['axis'] = thin; rings['sgn'] = sgn; rings['centres'] = centres
        print('RINGS', s['name'], 'axis', thin, 'side', sgn, [[round(v, 3) for v in c] for c in centres])
    return shapes

if '--shapes' not in sys.argv:
    made = with_ring_places(json.load(open(os.path.join(HERE, 'stone-shapes.json'), encoding='utf8')))
    copy = os.path.join(tempfile.mkdtemp(prefix='logrun-stone-'), 'stone-shapes.json')
    json.dump(made, open(copy, 'w', encoding='utf8'), indent=1)
    sys.argv += ['--shapes', copy]
# The hall's script takes its unit from the folder of the file it runs as: it runs as a file of this folder.
# Take 4: where the shapes hold `holeRoots`, the hall's own function makes the roots through the roof's hole, and
# this file folds them into the made file of the solid that `holeRoots.into` names: the page draws the log run's
# made files only in the place of a thing of the layout (src/scenes/logrun/stone.ts), and the unit has no row of
# dressing yet. For that the hall's script is run in two halves, cut at the line where it begins to build its
# sets: its functions first, then the fold laid over its function, then its sets. Not a line of the hall's file
# is changed. The hall's function reads how one of the hall's holes is rimmed (`farEnd.rims`); the log run has no
# such rim, so it is handed an empty one for the length of its run and the hall's far end is not built here.
SOURCE = open(HALL, encoding='utf8').read()
SETS = '\n# The smaller sets first'
if SOURCE.count(SETS) != 1: raise SystemExit('the hall\'s script does not hold the line its sets begin at once: ' + SETS.strip())
FUNCTIONS, BUILDS = SOURCE.split(SETS)
G = {'__file__': os.path.join(HERE, 'stone.py'), '__name__': '__main__'}
exec(compile(FUNCTIONS, HALL, 'exec'), G)

# Take 20 (the deputy's note n3068 of Dec 7, 2026, 10:14 AM MT: "a few big dark blocks, each a different height
# ... the ring carvings cut deep into single blocks"; written 10:26 AM MT beside a four, NOT RUN when written).
# The hall's script cuts a wall into courses and each course into blocks by chance, and its rings run on over the
# joints. Where a row of `stone.faces` holds `ringBlocks`, this file hands the hall's script the wall's joints
# instead: the courses' joints stand at the shares of the wall's height that the row names (`rowsUp01`), and in
# the course a ring's middle stands in, the two joints beside it stand at the ring's reach and a margin
# (`marginM`) to each side, so that one block bears the whole ring; a joint that would fall inside that block is
# left out, and one that would leave a stone shorter than `leastM` beside it too. A ring whose middle stands on
# a course's joint belongs to the course over it: its upper half rises from that joint, as S06's arch does.
# Done by laying a function of this file over the hall's `cuts`; not a line of the hall's file is changed. The
# ranges the row would have had stay what they are (the hall's `wall`), so the other blocks are cut as before.
class Joints(list):
    """A range of the hall's (least, most), which also bears what `ringBlocks` asks of one wall and which way it is cut."""
    def __init__(self, between, ask, way): super().__init__(between); self.ask = ask; self.way = way

HALL_CUTS = G['cuts']

def cuts_about_rings(a0, a1, between, rng, first=None):
    """The hall's joints along a length, or, for a wall with `ringBlocks`, those that leave each ring on one block."""
    if not isinstance(between, Joints): return HALL_CUTS(a0, a1, between, rng, first)
    A = between.ask
    if between.way == 'up':
        A['rows'] = [a0] + [a0 + u * (a1 - a0) for u in A['rowsUp01']] + [a1]; A['row'] = 0
        if any(A['rows'][i + 1] <= A['rows'][i] for i in range(len(A['rows']) - 1)): raise SystemExit('ringBlocks.rowsUp01: the shares do not rise from 0 to 1')
        return A['rows']
    if A.get('rows') is None or A['row'] >= len(A['rows']) - 1: raise SystemExit('ringBlocks: a course\'s blocks were asked for before the wall\'s courses, or for more courses than the wall has')
    lo, hi = A['rows'][A['row']], A['rows'][A['row'] + 1]; A['row'] += 1
    at = HALL_CUTS(a0, a1, between, rng, first)
    half = A['reachM'] + A['marginM']
    spans = sorted((max(a0, c[1] - half), min(a1, c[1] + half)) for c in A['centres'] if lo - 1e-6 <= c[0] < hi - 1e-6)
    spans = [s for k, s in enumerate(spans) if k == 0 or s != spans[k - 1]]
    for k in range(len(spans) - 1):
        if spans[k + 1][0] < spans[k][1]: raise SystemExit(f'ringBlocks: two rings of one course stand nearer than their blocks are long, at {spans[k]} and {spans[k + 1]}')
    ends = sorted({v for s in spans for v in s if a0 + 1e-6 < v < a1 - 1e-6})
    free = [p for p in at[1:-1] if not any(s[0] - 1e-6 <= p <= s[1] + 1e-6 for s in spans)]
    out = [a0]
    for p in sorted(free + ends):
        if p in ends:
            while len(out) > 1 and p - out[-1] < A['leastM'] and out[-1] not in ends: out.pop()
            out.append(p)
        elif p - out[-1] >= A['leastM']: out.append(p)
    while len(out) > 1 and a1 - out[-1] < A['leastM'] and out[-1] not in ends: out.pop()
    A['made'] = A.get('made', 0) + len(spans)
    return out + [a1]

for ROW in G['ST'].get('faces', ()):
    ASK = ROW.get('ringBlocks'); RINGS = ROW.get('of', {}).get('rings', {})
    if not ASK: continue
    if 'centres' not in RINGS: raise SystemExit(f"{ROW['match']}: `ringBlocks` without rings that name their places (`of.rings.at`)")
    ALONG = 2 - RINGS['axis']
    ASK = {**ASK, 'reachM': RINGS['rings'] * RINGS['pitchM'], 'centres': [(c[1], c[ALONG]) for c in RINGS['centres']], 'rows': None, 'row': 0}
    ROW['courseM'] = Joints(ROW.get('courseM', G['ST']['wall']['courseM']), ASK, 'up')
    ROW['blockM'] = Joints(ROW.get('blockM', G['ST']['wall']['blockM']), ASK, 'along')
    print('RING BLOCKS', ROW['match'], 'courses at', [round(u, 4) for u in ASK['rowsUp01']], 'of the height; a ring\'s block', round(2 * (ASK['reachM'] + ASK['marginM']), 3), 'm long')
G['cuts'] = cuts_about_rings

# Take 20, second part (written 10:31 AM MT, Dec 7, 2026, beside a four, NOT RUN when written). The look draws
# courses of its own over a wall's surface (config/look.json, surfaces.coursesByName: for the log run's walls 0.6 m
# by 1.05 m, the small even bricks of the deputy's note n3068), except on a shape whose file carries laid stones
# of its own: one that has the maker's tone, one number a point, as the attribute `_TONE` (src/world/surfaces.ts,
# drawnCourseM and TONE_ATTRIBUTE, read only: "its joints are the maker's, and drawn ones over them read as new
# brick"). The look multiplies the surface's own colour by that number. So, where a solid's own numbers
# (`stone.faces`, `of.tone01`) name it, every stone of that solid gets one tone of its own, drawn from `block` by
# the stone's own box (the hall's chances are not touched), and what else lies in the same shape (what grows in
# the joints) gets `behind`. Done by laying two functions of this file over the hall's `block` and `to_blender`;
# not a line of the hall's file is changed. (The walk's builder has a key `stone.tone` in its own copy of the
# hall's script, origin/main:pipeline/blender/flooded/RECIPE.md; this branch's copy of that script has none.)
import random
HALL_BLOCK = G['block']; HALL_TO_BLENDER = G['to_blender']

def block_toned(sh, lo, hi, rng, *rest, **named):
    """The hall's stone, and for a solid with `tone01` the stone's one tone on every point it adds to the shape."""
    T = (named.get('of') or {}).get('tone01'); before = len(sh.v)
    out = HALL_BLOCK(sh, lo, hi, rng, *rest, **named)
    if T:
        if not hasattr(sh, 'tone'): sh.tone = []; sh.toneBehind = T['behind']
        sh.tone += [T['behind']] * (before - len(sh.tone))
        sh.tone += [random.Random('tone:' + ','.join(f'{v:.3f}' for v in list(lo) + list(hi))).uniform(*T['block'])] * (len(sh.v) - before)
    return out

def to_blender_toned():
    """The hall's meshes, and on each whose shape bears tones the attribute `_TONE`, one float a point."""
    made, mats = HALL_TO_BLENDER(); toned = 0
    for ob in made:
        sh = G['PARTS'][ob['part']].get(ob.data.materials[0].name)
        if sh is None or not hasattr(sh, 'tone'): continue
        sh.tone += [sh.toneBehind] * (len(sh.v) - len(sh.tone))
        if len(sh.tone) != len(ob.data.vertices): raise SystemExit(f"{ob.name}: tones for {len(sh.tone)} of {len(ob.data.vertices)} points")
        tone = ob.data.attributes.new('_TONE', 'FLOAT', 'POINT')
        for vi, tv in enumerate(sh.tone): tone.data[vi].value = tv
        toned += 1; print('TONED', ob['part'], ob.data.materials[0].name, len(sh.tone), 'points', round(min(sh.tone), 3), 'to', round(max(sh.tone), 3))
    return made, mats

G['block'] = block_toned; G['to_blender'] = to_blender_toned

if 'holeRoots' in G['SH']:
    hall_hole_roots = G['build_hole_roots']
    def hole_roots_folded():
        SH = G['SH']; H = SH['holeRoots']; before = {d['part'] for d in G['DRESSING']}
        if 'farEnd' in SH: raise SystemExit('the log run\'s shapes hold a far end: the fold is written for a unit without one')
        SH['farEnd'] = {'rims': {}}
        try: facts = hall_hole_roots()
        finally: del SH['farEnd']
        # Take 5 (the lead's note n3043 of Dec 5, 2026, 3:31 PM MT, point a): with no `into` in the shapes the
        # roots stay a part of their own with a file of their own, as the hall's dressing is, and nothing is
        # folded: the table names them under `dressing`, and the page draws them by a row of their own.
        if not H.get('into'): return facts
        into = f"{G['UNIT']}.{G['slug'](H['into'])}"
        if into not in G['PARTS']: raise SystemExit(f'"{H["into"]}": no made part of the unit bears that name; the roots through the hole are folded into one')
        for d in [d for d in G['DRESSING'] if d['part'] not in before]:
            for mat, sh in G['PARTS'].pop(d['part']).items():
                if sh.tint: raise SystemExit(f'{d["part"]}: its shape carries a tint, which the fold does not carry over')
                G['shape'](into, mat).add(sh.v, sh.f, sh.uv, sh.col)
            G['DRESSING'].remove(d)
        return {**facts, 'into': H['into']}
    G['build_hole_roots'] = hole_roots_folded

# Take 7 (the lead's note n3045 of Dec 5, 2026, 6:26 PM MT: the worst fault of the part beside its approved
# picture). Two rows of the inventory's area of the log run had nothing built for them: "Bracket fungi on the
# walls" and "Hanging rootlets and cobweb strands from the roof". Both are dressing and no thing of the layout:
# no solid, no state, no cut, no stop of the body. This file's own two functions make them, with the hall's
# `shape`, `tube` and seeds, after the roots through the hole; not a line of the hall's file is changed. Each
# wall's fungi and each roof's rootlets are a part of their own with a file of their own, named in the table's
# `dressing` with the entry of the layout they grow on. Where they may stand is read from the layout: over the
# walker's eyes (the config's), over the highest a swinging log comes, clear of the ropes' sweep, of the piers
# and the beam, and off the carved rings.
import math

def swings_of():
    """What swings in the area, as the layout has it: each moving solid's box at rest, how far it travels to each side across the hall,
    the length it hangs on (from the walls' top down to its centre) and how far it rises at the end of its travel."""
    AREA = G['AREA']; box_of = G['box_of']; top = max(box_of(s)[1][1] for s in AREA['solids'] if s['kind'] == 'wall'); out = []
    for s in AREA['solids']:
        if not s.get('moves'): continue
        lo, hi = box_of(s); travel = abs((s.get('travel') or [0, 0, 0])[0]); hang = top - s['centre'][1]
        rise = hang - math.sqrt(hang * hang - travel * travel) if hang > travel else travel
        out.append({'lo': lo, 'hi': hi, 'travel': travel, 'hang': hang, 'rise': rise, 'top': top})
    return out

def build_wall_fungi():
    """Bracket fungi on the walls (world/inventory.json, the log run): shelves that stand out of a wall's face, no two of one size on a wall, some in tiers
    one over another. A shelf is a half round, thick at the wall and thin at its rim, its back inside the wall's box so that it stays rooted where a block
    stands back. None stands lower than the walker's eyes or than a swinging log comes, none on a pier or a carved ring."""
    SH = G['SH']; K = SH['wallFungi']; AREA = G['AREA']; box_of = G['box_of']; Vector = G['Vector']; noise = G['noise']; lerp = G['lerp']; slug = G['slug']; M = K['masks']
    mat = slug(K['material']); floor = AREA['floor_y']; eyes = G['CFG']['walk']['eyeHeightM']
    low = max([floor + K['leastOverFloorM'], floor + eyes + K['overEyesM']] + [w['hi'][1] + w['rise'] + K['overMoversM'] for w in swings_of()])
    piers = [box_of(s) for s in AREA['solids'] if s['kind'] in ('pillar', 'plinth', 'statue')]
    carved = [(row['match'], c, row['of']['rings']['rings'] * row['of']['rings']['pitchM']) for row in SH['stone'].get('faces', ()) if 'centres' in row.get('of', {}).get('rings', {}) for c in row['of']['rings']['centres']]
    facts = {'walls': 0, 'shelves': 0, 'lowestOverFloorM': None, 'acrossM': [None, None]}; na, nr = K['around'], K['rings']
    for name in K['walls']:
        found = [s for s in AREA['solids'] if s['name'] == name]
        if len(found) != 1: raise SystemExit(f'"{name}": {len(found)} solids of the layout bear that name; the fungi want one wall')
        lo, hi = box_of(found[0]); inw = 1 if found[0]['centre'][0] < G['MID'][0] else -1; face = hi[0] if inw > 0 else lo[0]; top = hi[1] - K['underRoofM']
        rng = G['rng_for']('wallFungi:' + name); part = f"{G['UNIT']}.{slug(K['name'] + ': ' + name)}"; sh = G['shape'](part, mat)
        n = K['perWall']; a0, a1 = K['acrossM']; across = [a0 + (i + rng.uniform(0.15, 0.85)) * (a1 - a0) / n for i in range(n)]; rng.shuffle(across); mine = []
        LY = K.get('layers'); queue = [(D, None) for D in across]                                             # take 14: (across, None) a shelf that seeks its place; (across, (y, z, out, thick)) a smaller shelf laid over one that has it
        while queue:
            D, lay = queue.pop(0)
            half = D / 2; dp = D * rng.uniform(*K['outOfAcross']); tk = D * rng.uniform(*K['thickOfAcross']); seedv = rng.uniform(0, 1000)
            if lay is not None: dp, tk = lay[2], lay[3]
            z0, z1 = lo[2] + K['fromEndM'] + half, hi[2] - K['fromEndM'] - half
            for _try in range(K['tries']):
                if lay is not None: y, z = lay[0], lay[1]; break
                if mine and rng.random() < K['tierShare01']:                                                    # just over or under the one before, a little aside: they grow in tiers
                    py, pz, ph = mine[-1]; y = py + rng.choice((-1, 1)) * (ph + half) * rng.uniform(*K['tierStepOfAcross']); z = pz + rng.uniform(-1, 1) * (ph + half) * K['tierAsideOfAcross']
                else: y = rng.uniform(low + tk, top); z = rng.uniform(z0, z1)
                if not (low + tk <= y <= top and z0 <= z <= z1): continue
                if any(b[0][2] - half - K['clearM'] < z < b[1][2] + half + K['clearM'] and b[0][1] < y < b[1][1] for b in piers): continue
                if any(re.search(m, name) and math.hypot(z - c[2], y - c[1]) < reach + K['clearM'] for m, c, reach in carved): continue
                if any(abs(z - oz) < (half + oh) * K['nearestOfWidths'] and abs(y - oy) < (half + oh) * K['nearestUpOfWidths'] for oy, oz, oh in mine): continue
                break
            else: raise SystemExit(f'no place for a bracket fungus on "{name}"')
            if lay is None and LY:                                                                          # take 14: bracket fungi grow in layers: over this shelf one or two smaller ones, each close over the one under it and a little aside
                py, pz, pD, pdp, ptk = y, z, D, dp, tk; more = []
                for _l in range(rng.randint(*LY['count'])):
                    f = rng.uniform(*LY['ofAcross']); lD, ldp, ltk = pD * f, pdp * f, ptk * f
                    ly = py + ltk * rng.uniform(*LY['stepOfThick']); lz = pz + rng.uniform(-1, 1) * (pD - lD) / 2 * LY['aside01']
                    if ly > top or any(re.search(m, name) and math.hypot(lz - c[2], ly - c[1]) < ring + K['clearM'] for m, c, ring in carved): break
                    if any(b[0][2] - lD / 2 - K['clearM'] < lz < b[1][2] + lD / 2 + K['clearM'] and b[0][1] < ly < b[1][1] for b in piers): break
                    more.append((lD, (ly, lz, ldp, ltk))); py, pz, pD, pdp, ptk = ly, lz, lD, ldp, ltk
                queue[0:0] = more
            if lay is not None: facts['layers'] = facts.get('layers', 0) + 1
            mine.append((y, z, half)); bx = face - inw * K['intoWallM']; reach = dp + K['intoWallM']
            def at(i, j, up):
                phi = -math.pi / 2 + math.pi * i / na; rho = j / nr; edge = 1 + K['wave01'] * noise.noise(Vector((seedv, i * 0.9, 0.0)))
                if up: yv = tk * K['crownOfThick'] * (1 - rho ** K.get('crownPow', 1.0)) * (1 + K['bumpOfThick'] * noise.noise(Vector((seedv, i * 1.0, j * 1.0))))   # take 14: crownPow over 1 domes the top (it stays high and falls to the rim late), where 1 was a flat cone
                else:                                                                                            # take 8: a blunt lip: the under side keeps a share of the thickness out to its last ring but one, which stands close under the rim
                    rim = K.get('rimOfThick', 0.0)
                    if j < nr: rho = 1 - (1 - rho) ** 2; yv = -tk * (rim + (1 - rim) * (1 - rho) ** 0.7)
                    else: yv = 0.0
                return (bx + inw * rho * math.cos(phi) * reach * edge, y + yv - K['droopOfAcross'] * D * rho, z + inw * rho * math.sin(phi) * half * edge)
            def masks(j, up):
                rho = j / nr
                if not up: return (0.0, M.get('wetUnder01', M['wet01']), M['openUnder01'])                      # take 13: the under side may be wetter, so darker, than the top
                band = 1 - M['band01'] * (0.5 + 0.5 * math.sin(rho * M['bands'] * 2 * math.pi + seedv))
                return (M['mossAtWall01'] * (1 - rho), M['wet01'], max(0.0, min(1.0, lerp(M['openAtWall01'], 1.0, rho ** M.get('openPow', 1.0)) * band)))   # take 12: openPow keeps the top dark out to its last ring, the rim alone pale
            for up in (True, False):
                V = [at(0, 0, up)] + [at(i, j, up) for j in range(1, nr + 1) for i in range(na + 1)]; UV = [(0.5, 0.0)] + [(i / na, j / nr) for j in range(1, nr + 1) for i in range(na + 1)]
                C = [masks(0, up)] + [masks(j, up) for j in range(1, nr + 1) for i in range(na + 1)]; ix = lambda i, j: 1 + (j - 1) * (na + 1) + i
                F = [[0, ix(i + 1, 1), ix(i, 1)] for i in range(na)] + [[ix(i, j), ix(i + 1, j), ix(i + 1, j + 1), ix(i, j + 1)] for j in range(1, nr) for i in range(na)]
                if not up: F = [f[::-1] for f in F]                                                              # the under side looks down
                sh.add(V, F, UV, C)
            facts['shelves'] += 1; over = round(y - tk - K['droopOfAcross'] * D - floor, 3); facts['lowestOverFloorM'] = over if facts['lowestOverFloorM'] is None else min(facts['lowestOverFloorM'], over)
            facts['acrossM'] = [round(D, 4) if facts['acrossM'][0] is None else min(facts['acrossM'][0], round(D, 4)), round(D, 4) if facts['acrossM'][1] is None else max(facts['acrossM'][1], round(D, 4))]
        G['DRESSING'].append({'part': part, 'name': K['name'] + ': ' + name, 'at': name}); facts['walls'] += 1
    return facts

def build_low_fungi():
    """Take 11. Bracket fungi lower than the walker's eyes, as picture S06 has them down its walls. They stand only where no swinging thing comes at any
    height (the gaps along the wall between the things that swing, and the wall beyond the last of them), never on a pier, on a carved ring or in the gap
    the climbing roots stand in, and no further out of the wall than half the walker's body is wide less `insideBodyM`, so that his eyes never come to
    one. A part of their own a wall: the page holds a part that stands lower than his eyes closer to its wall than one that stays over them. The shelf
    is the shelf of `build_wall_fungi`, written out here a second time so that not a byte of the shelves over his eyes moves."""
    SH = G['SH']; K = SH['wallFungi']; L = K['low']; AREA = G['AREA']; box_of = G['box_of']; Vector = G['Vector']; noise = G['noise']; lerp = G['lerp']; slug = G['slug']; M = K['masks']
    mat = slug(K['material']); floor = AREA['floor_y']; swings = swings_of(); start = AREA['path'][0]['p']; body = G['CFG']['walk']['bodyWidthM'] / 2
    piers = [box_of(s) for s in AREA['solids'] if s['kind'] in ('pillar', 'plinth', 'statue')]
    carved = [(row['match'], c, row['of']['rings']['rings'] * row['of']['rings']['pitchM']) for row in SH['stone'].get('faces', ()) if 'centres' in row.get('of', {}).get('rings', {}) for c in row['of']['rings']['centres']]
    R = SH.get('wallRoots'); na, nr = K['around'], K['rings']
    dpmax = (body - L['insideBodyM'] + K['intoWallM']) / (1 + K['wave01']) - K['intoWallM']                # the furthest a low shelf may stand out, its waved rim counted
    if dpmax <= 0: raise SystemExit('the low bracket fungi have no room between the wall and half the walker\'s body')
    facts = {'walls': 0, 'shelves': 0, 'overFloorM': [None, None], 'acrossM': [None, None], 'mostOutOfWallM': 0.0, 'atZ': []}
    for name in L['walls']:
        found = [s for s in AREA['solids'] if s['name'] == name]
        if len(found) != 1: raise SystemExit(f'"{name}": {len(found)} solids of the layout bear that name; the low fungi want one wall')
        lo, hi = box_of(found[0]); inw = 1 if found[0]['centre'][0] < G['MID'][0] else -1; face = hi[0] if inw > 0 else lo[0]
        spans = sorted((w['lo'][2] - L['asideM'], w['hi'][2] + L['asideM']) for w in swings); free = []; zc = lo[2] + L['fromEndM']
        for s0, s1 in spans:                                                                                   # the lengths of the wall no swinging thing passes
            if s0 > zc: free.append((zc, s0))
            zc = max(zc, s1)
        if hi[2] - L['fromEndM'] > zc: free.append((zc, hi[2] - L['fromEndM']))
        if R and R['wall'] == name:                                                                            # the gap the climbing roots stand in is theirs
            order = sorted(swings, key=lambda w: abs((w['lo'][2] + w['hi'][2]) / 2 - start[2])); a, b = order[R['afterMover'] - 1], order[R['afterMover']]
            g0, g1 = sorted((a['lo'][2], a['hi'][2], b['lo'][2], b['hi'][2]))[1:3]; free = [f for f in free if f[1] <= g0 or f[0] >= g1]
        free.sort(key=lambda f: abs((f[0] + f[1]) / 2 - start[2]))                                             # the nearest to the path's first point first
        rng = G['rng_for']('wallFungi:low:' + name); part = f"{G['UNIT']}.{slug(L['name'] + ': ' + name)}"; sh = G['shape'](part, mat)
        n = L['perWall']; a0, a1 = L['acrossM']; across = [a0 + (i + rng.uniform(0.15, 0.85)) * (a1 - a0) / n for i in range(n)]; rng.shuffle(across); mine = []
        LY = K.get('layers'); queue = [(k, D, None) for k, D in enumerate(across)]                            # take 14: as over the eyes: (gap's turn, across, None) seeks its place; (.., .., (y, z, out, thick)) is laid over a shelf that has it
        while queue:
            k, D, lay = queue.pop(0)
            half = D / 2; wide = half * (1 + K['wave01']); dp = min(D * rng.uniform(*K['outOfAcross']), dpmax); tk = D * rng.uniform(*K['thickOfAcross']); seedv = rng.uniform(0, 1000)
            if lay is not None: dp, tk = lay[2], lay[3]
            fits = [f for f in free if f[1] - f[0] >= 2 * wide]
            if not fits: raise SystemExit(f'no length of "{name}" that the logs leave alone is wide enough for a low bracket fungus {round(D, 3)} m across')
            for _try in range(K['tries']):
                if lay is not None: y, z = lay[0], lay[1]; break
                f = fits[(k + _try // L['triesAGap']) % len(fits)]                                             # one gap after another, the nearest first
                near, far = (f[1] - wide, f[0] + wide) if abs(f[1] - start[2]) < abs(f[0] - start[2]) else (f[0] + wide, f[1] - wide)
                z = near + (far - near) * rng.random() ** L['nearPow']; y = rng.uniform(floor + L['overFloorM'][0] + tk, floor + L['overFloorM'][1])
                if any(b[0][2] - half - K['clearM'] < z < b[1][2] + half + K['clearM'] and b[0][1] < y < b[1][1] for b in piers): continue
                if any(re.search(m, name) and math.hypot(z - c[2], y - c[1]) < ring + K['clearM'] for m, c, ring in carved): continue
                if any(abs(z - oz) < (half + oh) * K['nearestOfWidths'] and abs(y - oy) < (half + oh) * L['nearestUpOfWidths'] for oy, oz, oh in mine): continue
                break
            else: raise SystemExit(f'no place for a low bracket fungus on "{name}"')
            if lay is None and LY:                                                                          # take 14: the layers; a layer is narrower than the shelf under it and stands within its width, so it keeps to the length the logs leave alone
                py, pz, pD, pdp, ptk = y, z, D, dp, tk; more = []
                for _l in range(rng.randint(*LY['count'])):
                    f = rng.uniform(*LY['ofAcross']); lD, ldp, ltk = pD * f, pdp * f, ptk * f
                    ly = py + ltk * rng.uniform(*LY['stepOfThick']); lz = pz + rng.uniform(-1, 1) * (pD - lD) / 2 * LY['aside01']
                    if ly > floor + L['overFloorM'][1] or any(re.search(m, name) and math.hypot(lz - c[2], ly - c[1]) < ring + K['clearM'] for m, c, ring in carved): break
                    if any(b[0][2] - lD / 2 - K['clearM'] < lz < b[1][2] + lD / 2 + K['clearM'] and b[0][1] < ly < b[1][1] for b in piers): break
                    more.append((k, lD, (ly, lz, ldp, ltk))); py, pz, pD, pdp, ptk = ly, lz, lD, ldp, ltk
                queue[0:0] = more
            if lay is not None: facts['layers'] = facts.get('layers', 0) + 1
            mine.append((y, z, half)); bx = face - inw * K['intoWallM']; reach = dp + K['intoWallM']
            def at(i, j, up):
                phi = -math.pi / 2 + math.pi * i / na; rho = j / nr; edge = 1 + K['wave01'] * noise.noise(Vector((seedv, i * 0.9, 0.0)))
                if up: yv = tk * K['crownOfThick'] * (1 - rho ** K.get('crownPow', 1.0)) * (1 + K['bumpOfThick'] * noise.noise(Vector((seedv, i * 1.0, j * 1.0))))   # take 14: the dome, as over the eyes
                else:
                    rim = K.get('rimOfThick', 0.0)
                    if j < nr: rho = 1 - (1 - rho) ** 2; yv = -tk * (rim + (1 - rim) * (1 - rho) ** 0.7)
                    else: yv = 0.0
                return (bx + inw * rho * math.cos(phi) * reach * edge, y + yv - K['droopOfAcross'] * D * rho, z + inw * rho * math.sin(phi) * half * edge)
            def masks(j, up):
                rho = j / nr
                if not up: return (0.0, M.get('wetUnder01', M['wet01']), M['openUnder01'])                      # take 13: the under side may be wetter, so darker, than the top
                band = 1 - M['band01'] * (0.5 + 0.5 * math.sin(rho * M['bands'] * 2 * math.pi + seedv))
                return (M['mossAtWall01'] * (1 - rho), M['wet01'], max(0.0, min(1.0, lerp(M['openAtWall01'], 1.0, rho ** M.get('openPow', 1.0)) * band)))   # take 12: openPow keeps the top dark out to its last ring, the rim alone pale
            for up in (True, False):
                V = [at(0, 0, up)] + [at(i, j, up) for j in range(1, nr + 1) for i in range(na + 1)]; UV = [(0.5, 0.0)] + [(i / na, j / nr) for j in range(1, nr + 1) for i in range(na + 1)]
                C = [masks(0, up)] + [masks(j, up) for j in range(1, nr + 1) for i in range(na + 1)]; ix = lambda i, j: 1 + (j - 1) * (na + 1) + i
                F = [[0, ix(i + 1, 1), ix(i, 1)] for i in range(na)] + [[ix(i, j), ix(i + 1, j), ix(i + 1, j + 1), ix(i, j + 1)] for j in range(1, nr) for i in range(na)]
                if not up: F = [fc[::-1] for fc in F]                                                            # the under side looks down
                out = max(inw * (v[0] - face) for v in V); span = [min(v[2] for v in V), max(v[2] for v in V)]
                if out > body - 1e-6: raise SystemExit(f'{L["name"]}: {name}: a shelf stands {round(out, 3)} m out of the wall, further than half the walker\'s body is wide')
                if any(w['lo'][2] - L['asideM'] + 1e-6 < span[1] and span[0] < w['hi'][2] + L['asideM'] - 1e-6 for w in swings): raise SystemExit(f'{L["name"]}: {name}: a shelf at z {round(z, 3)} stands where a log swings')
                facts['mostOutOfWallM'] = max(facts['mostOutOfWallM'], round(out, 3)); sh.add(V, F, UV, C)
            facts['shelves'] += 1; under = round(y - tk - K['droopOfAcross'] * D - floor, 3); facts['atZ'].append(round(z, 2))
            facts['overFloorM'] = [under if facts['overFloorM'][0] is None else min(facts['overFloorM'][0], under), round(y - floor, 3) if facts['overFloorM'][1] is None else max(facts['overFloorM'][1], round(y - floor, 3))]
            facts['acrossM'] = [round(D, 4) if facts['acrossM'][0] is None else min(facts['acrossM'][0], round(D, 4)), round(D, 4) if facts['acrossM'][1] is None else max(facts['acrossM'][1], round(D, 4))]
        G['DRESSING'].append({'part': part, 'name': L['name'] + ': ' + name, 'at': name}); facts['walls'] += 1
    return facts

def build_roof_rootlets():
    """Rootlets that hang from the roof (world/inventory.json, the log run): thin roots through the joints of the slabs, most of them along the walls' tops,
    each ending over the walker's eyes. None hangs in the sweep of a rope or over a log lower than the log comes; none starts in the beam or a pier."""
    SH = G['SH']; K = SH['roofRootlets']; AREA = G['AREA']; box_of = G['box_of']; Vector = G['Vector']; noise = G['noise']; lerp = G['lerp']; slug = G['slug']
    mat = slug(SH['roots']['material']); floor = AREA['floor_y']; swings = swings_of(); lowest = floor + max(K['clearOverFloorM'], G['CFG']['walk']['eyeHeightM'] + K['overEyesM'])
    walls = [box_of(s) for s in AREA['solids'] if s['kind'] == 'wall']; x0 = max(b[1][0] for b in walls if (b[0][0] + b[1][0]) / 2 < G['MID'][0]); x1 = min(b[0][0] for b in walls if (b[0][0] + b[1][0]) / 2 > G['MID'][0])
    roofs = []
    for name in K['under']:
        found = [s for s in AREA['solids'] if s['name'] == name]
        if len(found) != 1: raise SystemExit(f'"{name}": {len(found)} solids of the layout bear that name; the rootlets want one roof')
        roofs.append(found[0])
    spans = [box_of(s)[1][2] - box_of(s)[0][2] for s in roofs]; facts = {'roofs': 0, 'rootlets': 0, 'notMade': 0, 'leastOverFloorM': None, 'longestM': 0.0}
    for s, span in zip(roofs, spans):
        lo, hi = box_of(s); under = lo[1]; rng = G['rng_for']('roofRootlets:' + s['name']); name = K['name'] + ': ' + s['name']; part = f"{G['UNIT']}.{slug(name)}"; sh = G['shape'](part, mat); made = 0
        still = [box_of(o) for o in AREA['solids'] if o is not s and o['kind'] not in ('void', 'floor') and not o.get('moves')]
        for _ in range(round(K['count'] * span / sum(spans))):
            for _try in range(K['tries']):
                length = rng.uniform(*K['lengthM']); r0 = rng.uniform(*K['radiusM']); seedv = rng.uniform(0, 1000); z = rng.uniform(lo[2] + K['fromEndM'], hi[2] - K['fromEndM'])
                if rng.random() < K['wallShare01']: d = rng.uniform(*K['fromWallM']); x = x0 + d if rng.random() < 0.5 else x1 - d                # along a wall's top
                else: x = rng.uniform(x0 + K['fromWallM'][0], x1 - K['fromWallM'][0])
                c = K['keepClearM']
                if any(b[0][0] - c < x < b[1][0] + c and b[0][2] - c < z < b[1][2] + c and b[0][1] < under - c and b[1][1] > under - length for b in still): continue   # a pier or the beam stands there
                foot = max(under - length, lowest)
                for w in swings:                                                                                    # a rope runs from the roof to its log, and the log comes up as it swings
                    if not (w['lo'][2] - K['clearOfSwingM'] < z < w['hi'][2] + K['clearOfSwingM']): continue
                    foot = max(foot, w['hi'][1] + w['rise'] + K['clearOfSwingM'])
                    if w['travel'] > 0: foot = max(foot, under - max(0.0, abs(x - G['MID'][0]) - K['swayM'] - K['kinkM'] - r0 - K['clearOfSwingM']) * w['hang'] / w['travel'])
                if under - foot < K['leastLengthM']: continue
                break
            else: facts['notMade'] += 1; continue
            top = under + K['intoRoofM']; m = max(3, round((top - foot) / K['stepM'])); pts, radii = [], []
            for i in range(m + 1):
                t = i / m; y = top - (top - foot) * t; free = min(1.0, max(0.0, (under - y) / K['swayAfterM']))
                n = lambda a, scale: max(-1.0, min(1.0, noise.noise(Vector((seedv, y / scale, a))))); r = r0 * lerp(1.0, K['tip01'], t)
                px = x + free * (n(1.3, K['swayScaleM']) * K['swayM'] + n(8.8, K['kinkScaleM']) * K['kinkM']); pz = z + free * (n(6.1, K['swayScaleM']) * K['swayM'] + n(2.7, K['kinkScaleM']) * K['kinkM'])
                pts.append([min(max(px, x0 + r), x1 - r), y, pz]); radii.append(r)
            G['tube'](sh, pts, radii, K['sides'], SH['roots']['tileM']); made += 1
            over = round(foot - floor, 3); facts['leastOverFloorM'] = over if facts['leastOverFloorM'] is None else min(facts['leastOverFloorM'], over); facts['longestM'] = max(facts['longestM'], round(top - foot, 3))
        if made: G['DRESSING'].append({'part': part, 'name': name, 'at': s['name']}); facts['roofs'] += 1; facts['rootlets'] += made
    return facts

# Take 10 (the same note n3045). One more row of the inventory's area had nothing built: "Roots climbing the near
# left wall, and a fallen branch on the floor at the left" (about 4, ESTIMATED 0.03 to 0.08 thick, up to 3 long,
# brown root and dead branch). Dressing again: no solid, no state, no cut, no stop of the body. The roots climb a
# wall from the floor's joint to under the roof. Where a log swings they keep to the gap between two logs, and
# they fan out only under and over what a log can reach; the branch lies at the wall's foot, lower than a log
# comes and aside of where a log lies once its ropes are cut. All of that is read from the layout.
def build_wall_roots():
    """Roots that climb a wall, and a fallen branch on the floor at its foot (world/inventory.json, the log run). Each root is one tube of the hall's
    own (`tube`), from inside the floor to its tip. Between `band0` and `band1` over the floor (what a swinging thing can reach, with room) every point
    of a root lies in the gap between two of the things that swing; under and over that band the roots spread along the wall. A point that would stand
    where a log comes, on a pier or on a carved ring stops the run with its name: nothing is cut to fit."""
    SH = G['SH']; K = SH['wallRoots']; AREA = G['AREA']; box_of = G['box_of']; Vector = G['Vector']; noise = G['noise']; lerp = G['lerp']; slug = G['slug']
    floor = AREA['floor_y']; swings = swings_of(); start = AREA['path'][0]['p']; body = G['CFG']['walk']['bodyWidthM'] / 2
    found = [s for s in AREA['solids'] if s['name'] == K['wall']]
    if len(found) != 1: raise SystemExit(f'"{K["wall"]}": {len(found)} solids of the layout bear that name; the climbing roots want one wall')
    lo, hi = box_of(found[0]); inw = 1 if found[0]['centre'][0] < G['MID'][0] else -1; face = hi[0] if inw > 0 else lo[0]; top = hi[1] - K['underRoofM']
    order = sorted(swings, key=lambda w: abs((w['lo'][2] + w['hi'][2]) / 2 - start[2]))                     # the things that swing, the nearest to the path's first point first
    if len(order) <= K['afterMover']: raise SystemExit('the climbing roots stand between two of the things that swing, and the layout has too few of them')
    a, b = order[K['afterMover'] - 1], order[K['afterMover']]
    g0, g1 = sorted((a['lo'][2], a['hi'][2], b['lo'][2], b['hi'][2]))[1:3]; g0 += K['asideM']; g1 -= K['asideM']   # the gap between the two, along the wall
    if g1 - g0 < 2 * K['radiusM'][1]: raise SystemExit(f'the gap between the two things that swing is {round(g1 - g0 + 2 * K["asideM"], 3)} m: too narrow for a root')
    band0 = min(w['lo'][1] for w in swings) - K['underMoversM']; band1 = max(w['hi'][1] + w['rise'] for w in swings) + K['overMoversM']
    if not floor < band0 < band1 < top: raise SystemExit('the band a swinging thing can reach does not lie between the floor and the wall\'s top')
    piers = [box_of(s) for s in AREA['solids'] if s['kind'] in ('pillar', 'plinth', 'statue')]
    carved = [(c, row['of']['rings']['rings'] * row['of']['rings']['pitchM']) for row in SH['stone'].get('faces', ()) if re.search(row['match'], K['wall']) and 'centres' in row.get('of', {}).get('rings', {}) for c in row['of']['rings']['centres']]
    def held(y, z, r, what):
        """Stops the run where a point of a root or of the branch stands where it may not."""
        if band0 < y < band1 and any(w['lo'][2] - K['asideM'] - r + 1e-6 < z < w['hi'][2] + K['asideM'] + r - 1e-6 for w in swings): raise SystemExit(f'{what}: a point at {round(y - floor, 3)} m over the floor, z {round(z, 3)}, stands where a log swings')
        if any(p[0][2] - r - K['clearM'] < z < p[1][2] + r + K['clearM'] and p[0][1] < y < p[1][1] for p in piers): raise SystemExit(f'{what}: a point at z {round(z, 3)} stands on a pier')
        if any(math.hypot(z - c[2], y - c[1]) < reach + K['clearM'] for c, reach in carved): raise SystemExit(f'{what}: a point at {round(y - floor, 3)} m over the floor, z {round(z, 3)}, stands on a carved ring')
    n = K['count']; rng = G['rng_for']('wallRoots:' + K['wall']); rng_k = G['rng_for']('wallRoots:knots:' + K['wall']); name = K['name'] + ': ' + K['wall']; part = f"{G['UNIT']}.{slug(name)}"; sh = G['shape'](part, slug(SH['roots']['material']))
    facts = {'roots': 0, 'longestM': 0.0, 'thickM': [None, None], 'gapZ': [round(g0, 3), round(g1, 3)], 'bandOverFloorM': [round(band0 - floor, 3), round(band1 - floor, 3)], 'mostOutOfWallM': 0.0}
    for i in range(n):
        r0 = K['radiusM'][0] + (i + rng.uniform(0.2, 0.8)) / n * (K['radiusM'][1] - K['radiusM'][0])           # no two of one thickness
        zc = g0 + r0 + rng.uniform(0.0, 1.0) * max(0.0, g1 - g0 - 2 * r0); length = rng.uniform(*K['lengthM']); y0 = floor - K['intoFloorM']; y1 = min(top, floor + length)
        fan = rng.uniform(-1, 1) * K['fanM']; foot = rng.uniform(-1, 1) * K['footFanM']; seedv = rng.uniform(0, 1000); m = max(4, round((y1 - y0) / K['stepM'])); pts, radii = [], []
        for j in range(m + 1):
            t = j / m; y = y0 + (y1 - y0) * t; r = r0 * lerp(1.0, K['tip01'], t ** K['taper'])
            if y >= band1: out = min(1.0, (y - band1) / K['fanRiseM']); z = zc + fan * out * out * (3 - 2 * out)
            elif y <= band0: out = min(1.0, (band0 - y) / (band0 - floor)); z = zc + foot * out * out
            else: out = 0.0; z = zc
            nz = lambda at, scale: max(-1.0, min(1.0, noise.noise(Vector((seedv, y / scale, at)))))
            z += K['wanderM'] * nz(3.1, K['wanderScaleM']) * lerp(K['wanderInGap01'], 1.0, out)
            if band0 < y < band1: z = min(max(z, g0 + r), g1 - r)                                               # in the band a root keeps to the gap
            z = min(max(z, lo[2] + K['fromEndM']), hi[2] - K['fromEndM'])
            off = r * K['outOfRadius'] + K['liftM'] * (0.5 + 0.5 * nz(7.7, K['liftScaleM'])) * min(1.0, (y - y0) / K['liftRiseM'])   # how far its middle stands before the wall's face: the roots cross over one another; at its foot a root lies in the face, so the part meets its wall
            if off + r > body: raise SystemExit(f'{name}: a root stands {round(off + r, 3)} m out of the wall, further than half the walker\'s body is wide')
            held(y, z, r, name); pts.append([face + inw * off, y, z]); radii.append(r); facts['mostOutOfWallM'] = max(facts['mostOutOfWallM'], round(off + r, 3))
        G['tube'](sh, pts, radii, G['sides_for'](r0), SH['roots']['tileM'], knot=G['knot_for'](rng_k) if r0 >= K['knotFromM'] else None); facts['roots'] += 1; facts['longestM'] = max(facts['longestM'], round(y1 - y0, 3))
        facts['thickM'] = [round(2 * r0, 4) if facts['thickM'][0] is None else min(facts['thickM'][0], round(2 * r0, 4)), round(2 * r0, 4) if facts['thickM'][1] is None else max(facts['thickM'][1], round(2 * r0, 4))]
    G['DRESSING'].append({'part': part, 'name': name, 'at': K['wall']})
    B = K.get('branch')
    if B:
        on = [s for s in AREA['solids'] if s['name'] == B['on']]
        if len(on) != 1: raise SystemExit(f'"{B["on"]}": {len(on)} solids of the layout bear that name; the fallen branch lies on one')
        ground = box_of(on[0])[1][1]; step = G['CFG']['walk']['build']['stepRiseM']; brng = G['rng_for']('wallRoots:branch'); bpart = f"{G['UNIT']}.{slug(B['name'])}"; bsh = G['shape'](bpart, slug(B['material']))
        away = -1.0 if (lo[2] + hi[2]) / 2 < start[2] else 1.0                                                  # along the wall, away from the path's first point
        L = brng.uniform(*B['lengthM']); zs = (g0 if away < 0 else g1) + away * B['fromGapM']; d0 = brng.uniform(*B['fromWallM']); d1 = brng.uniform(*B['fromWallM']); bend = brng.uniform(-1, 1) * B['bendM']; seedb = brng.uniform(0, 1000)
        rb0, rb1 = B['radiusM']; mb = max(4, round(L / B['stepM'])); stem = []
        def lies(p, r, what):
            """Stops the run where a point of the branch stands higher than a log comes, in the wall, or where a log lies once its ropes are cut."""
            if p[1] + r > band0: raise SystemExit(f'{what}: a point stands {round(p[1] + r - floor, 3)} m over the floor, as high as a log comes')
            if p[1] + r - ground > step: raise SystemExit(f'{what}: a point stands {round(p[1] + r - ground, 3)} m over "{B["on"]}", higher than a step the walker takes ({step} m, walk.build.stepRiseM)')
            if inw * (p[0] - face) < r - 1e-6: raise SystemExit(f'{what}: a point stands in the wall')
            for w in swings:
                if w['lo'][2] - K['asideM'] < p[2] < w['hi'][2] + K['asideM'] and abs(p[0] - (w['lo'][0] + w['hi'][0]) / 2) < (w['hi'][0] - w['lo'][0]) / 2 + B['clearOfFallenM'] + r: raise SystemExit(f'{what}: a point at x {round(p[0], 3)}, z {round(p[2], 3)} lies where a log falls')
            if any(q[0][0] - r < p[0] < q[1][0] + r and q[0][2] - r < p[2] < q[1][2] + r for q in piers): raise SystemExit(f'{what}: a point lies in a pier')
        for j in range(mb + 1):
            t = j / mb; r = lerp(rb0, rb1, t); d = lerp(d0, d1, t) + bend * math.sin(math.pi * t)
            hump = B['humpM'] * max(0.0, noise.noise(Vector((seedb, t * L / B['humpScaleM'], 1.7))))
            p = [face + inw * max(d, r + 0.005), ground + r + B['overFloorM'] + hump, zs + away * L * t]; lies(p, r, B['name']); stem.append((p, r))
        G['tube'](bsh, [p for p, _ in stem], [r for _, r in stem], G['sides_for'](rb0), SH['roots']['tileM'], both=True)
        facts['branch'] = {'longM': round(L, 3), 'thickM': [round(2 * rb1, 4), round(2 * rb0, 4)], 'twigs': 0, 'highestOverFloorM': round(max(p[1] + r for p, r in stem) - floor, 3)}
        for k in range(B['twigs']):
            j = min(mb - 1, max(1, round((k + brng.uniform(0.25, 0.75)) / B['twigs'] * mb))); (p, r) = stem[j]; q = stem[j + 1][0]
            ahead = Vector((q[0] - p[0], 0.0, q[2] - p[2])).normalized(); side = brng.choice((-1, 1)); turn = math.radians(brng.uniform(*B['twigTurnDeg'])) * side
            way = Vector((ahead.x * math.cos(turn) - ahead.z * math.sin(turn), 0.0, ahead.x * math.sin(turn) + ahead.z * math.cos(turn)))
            lt = brng.uniform(*B['twigLengthM']); up = brng.uniform(*B['twigUpM']); rt = r * B['twigOfStem']; tp, tr = [], []
            for i in range(B['twigPoints'] + 1):
                s = i / B['twigPoints']; rr = rt * lerp(1.0, B['twigTip01'], s)
                x = p[0] + way.x * lt * s; x = face + inw * max(inw * (x - face), rr + 0.005)                       # a twig that would run into the wall lies along it
                pt = [x, p[1] + up * s * s, p[2] + way.z * lt * s]; lies(pt, rr, B['name'] + ', a twig'); tp.append(pt); tr.append(rr)
            G['tube'](bsh, tp, tr, G['sides_for'](rt), SH['roots']['tileM']); facts['branch']['twigs'] += 1
            facts['branch']['highestOverFloorM'] = max(facts['branch']['highestOverFloorM'], round(max(pt[1] + rr for pt, rr in zip(tp, tr)) - floor, 3))
        G['DRESSING'].append({'part': bpart, 'name': B['name'], 'at': B['on']})
    return facts

def build_floor_wood():
    """Broken wood on the floor (world/inventory.json, the log run: "Broken wood and fallen leaves on the floor", about 10 pieces of wood, 0.3 to 1.0 long):
    flat splintered lengths of board with slanted broken ends, no two of one length, each lying on the paving as it is laid. The leaves and the thin twigs
    are the hall's own litter in the floor's file; these are a part of their own. None lies in a wall or a pier, none higher than a step the walker takes,
    none on the line of the path (`clearOfPathM`). They stop nobody and are no solid of the layout."""
    SH = G['SH']; K = SH['floorWood']; AREA = G['AREA']; box_of = G['box_of']; Vector = G['Vector']; noise = G['noise']; lerp = G['lerp']; slug = G['slug']
    on = [s for s in AREA['solids'] if s['name'] == K['on']]
    if len(on) != 1: raise SystemExit(f'"{K["on"]}": {len(on)} solids of the layout bear that name; the broken wood lies on one')
    lo, hi = box_of(on[0]); step = G['CFG']['walk']['build']['stepRiseM']; start = AREA['path'][0]['p']; faces = []
    for wall in K['walls']:
        found = [s for s in AREA['solids'] if s['name'] == wall]
        if len(found) != 1: raise SystemExit(f'"{wall}": {len(found)} solids of the layout bear that name; the broken wood lies between two walls')
        wl, wh = box_of(found[0]); faces.append(wh[0] if found[0]['centre'][0] < G['MID'][0] else wl[0])
    xl, xr = min(faces), max(faces); piers = [box_of(s) for s in AREA['solids'] if s['kind'] in ('pillar', 'plinth', 'statue')]; path = [(q['p'][0], q['p'][2]) for q in AREA['path']]
    def off_path(x, z):
        """How far a point of the floor lies from the line of the path, seen from above."""
        best = float('inf')
        for (ax, az), (bx, bz) in zip(path, path[1:]):
            dx, dz = bx - ax, bz - az; l2 = dx * dx + dz * dz; t = 0.0 if l2 == 0 else max(0.0, min(1.0, ((x - ax) * dx + (z - az) * dz) / l2)); best = min(best, math.hypot(x - ax - dx * t, z - az - dz * t))
        return best
    n = K['count']; rng = G['rng_for']('floorWood:' + K['on']); name = K['name'] + ': ' + K['on']; part = f"{G['UNIT']}.{slug(name)}"; sh = G['shape'](part, slug(K['material']))
    L0, L1 = K['lengthM']; lengths = [L0 + (i + rng.uniform(0.15, 0.85)) * (L1 - L0) / n for i in range(n)]; rng.shuffle(lengths); mine = []
    near, far = (hi[2], lo[2]) if abs(hi[2] - start[2]) < abs(lo[2] - start[2]) else (lo[2], hi[2])        # the floor's end at the path's first point, and its other end
    facts = {'pieces': 0, 'longM': [None, None], 'highestOverFloorM': 0.0, 'at': []}
    for L in lengths:
        w = rng.uniform(*K['widthM']); tk = rng.uniform(*K['thickM']); m = max(2, round(L / K['stepM'])); seedv = rng.uniform(0, 1000); reach = w / 2 * (1 + K['wave01'])
        for _try in range(K['tries']):
            th = rng.uniform(0, math.pi); a = (math.cos(th), math.sin(th)); u = (-math.sin(th), math.cos(th)); bend = rng.uniform(-1, 1) * K['bendOfLength'] * L
            x = rng.uniform(xl + K['fromWallM'], xr - K['fromWallM']); z = lerp(near, far, rng.random() ** K['nearPow'])
            mid = [(x + a[0] * L * (i / m - 0.5) + u[0] * bend * math.sin(math.pi * i / m), z + a[1] * L * (i / m - 0.5) + u[1] * bend * math.sin(math.pi * i / m)) for i in range(m + 1)]
            if any(not (xl + K['fromWallM'] + reach < px < xr - K['fromWallM'] - reach and lo[2] + K['fromEndM'] + reach < pz < hi[2] - K['fromEndM'] - reach) for px, pz in mid): continue
            if any(p[0][0] - reach - K['clearM'] < px < p[1][0] + reach + K['clearM'] and p[0][2] - reach - K['clearM'] < pz < p[1][2] + reach + K['clearM'] for p in piers for px, pz in mid): continue
            if any(off_path(px, pz) < K['clearOfPathM'] + reach for px, pz in mid): continue
            if any(math.hypot(x - ox, z - oz) < (L + ol) / 2 * K['nearestOfLengths'] for ox, oz, ol in mine): continue
            tops = [b[1][1] for px, pz in mid for b in G['PAVING'] if b[0][0] <= px <= b[1][0] and b[0][2] <= pz <= b[1][2]]
            if tops: break
        else: raise SystemExit(f'no place for a piece of broken wood on "{K["on"]}"')
        mine.append((x, z, L)); ground = max(tops); y0 = ground - K['intoFloorM']; lift = rng.uniform(0, K['liftM'])
        if ground + tk + lift - hi[1] > step: raise SystemExit(f'{name}: a piece stands {round(ground + tk + lift - hi[1], 3)} m over the floor, higher than a step the walker takes ({step} m, walk.build.stepRiseM)')
        cut = [[rng.uniform(0, 1) * min(w * K['breakOfWidth'], L / m * 0.8) for _ in range(2)] for _ in range(2)]   # how far each corner of each end stands back: a slanted break
        def P(i, su, sn):
            t = i / m; along = L * (t - 0.5) + (cut[0][su > 0] if i == 0 else -cut[1][su > 0] if i == m else 0.0)
            side = bend * math.sin(math.pi * t) + su * w / 2 * (1 + K['wave01'] * noise.noise(Vector((seedv, i * 1.3, su * 0.7))))
            return (x + a[0] * along + u[0] * side, y0 if sn < 0 else ground + tk + lift * t, z + a[1] * along + u[1] * side)
        tile = K['tileM']; wv, tv = w / tile, tk / tile
        def quad(c, uv): sh.add(c, [[0, 1, 2, 3]], uv)                                                           # a face with corners of its own: its edges stay hard
        for i in range(m):
            s0, s1 = L * i / m / tile, L * (i + 1) / m / tile
            quad([P(i, -1, 1), P(i, 1, 1), P(i + 1, 1, 1), P(i + 1, -1, 1)], [(s0, 0.0), (s0, wv), (s1, wv), (s1, 0.0)])                # the top
            quad([P(i, 1, -1), P(i + 1, 1, -1), P(i + 1, 1, 1), P(i, 1, 1)], [(s0, wv), (s1, wv), (s1, wv + tv), (s0, wv + tv)])        # one long side
            quad([P(i, -1, -1), P(i, -1, 1), P(i + 1, -1, 1), P(i + 1, -1, -1)], [(s0, -tv), (s0, 0.0), (s1, 0.0), (s1, -tv)])          # the other; no under side: it lies on the stone
        quad([P(0, -1, -1), P(0, 1, -1), P(0, 1, 1), P(0, -1, 1)], [(0.0, 0.0), (wv, 0.0), (wv, tv), (0.0, tv)])                        # the two broken ends
        quad([P(m, -1, -1), P(m, -1, 1), P(m, 1, 1), P(m, 1, -1)], [(0.0, 0.0), (0.0, tv), (wv, tv), (wv, 0.0)])
        facts['pieces'] += 1; facts['at'].append([round(x, 2), round(z, 2)]); facts['highestOverFloorM'] = max(facts['highestOverFloorM'], round(ground + tk + lift - hi[1], 3))
        facts['longM'] = [round(L, 3) if facts['longM'][0] is None else min(facts['longM'][0], round(L, 3)), round(L, 3) if facts['longM'][1] is None else max(facts['longM'][1], round(L, 3))]
    G['DRESSING'].append({'part': part, 'name': name, 'at': K['on']})
    return facts

if 'wallFungi' in G['SH'] or 'roofRootlets' in G['SH'] or 'wallRoots' in G['SH'] or 'floorWood' in G['SH']:
    if 'holeRoots' not in G['SH']: raise SystemExit('the fungi, the rootlets and the climbing roots are made after the roots through the hole, and the shapes hold no `holeRoots`')
    roots_alone = G['build_hole_roots']
    def roots_and_growth():
        facts = roots_alone()
        if 'wallFungi' in G['SH']: facts = {**facts, 'wallFungi': build_wall_fungi()}
        if 'low' in G['SH'].get('wallFungi', {}): facts = {**facts, 'lowFungi': build_low_fungi()}
        if 'roofRootlets' in G['SH']: facts = {**facts, 'roofRootlets': build_roof_rootlets()}
        if 'wallRoots' in G['SH']: facts = {**facts, 'wallRoots': build_wall_roots()}
        if 'floorWood' in G['SH']: facts = {**facts, 'floorWood': build_floor_wood()}
        return facts
    G['build_hole_roots'] = roots_and_growth
exec(compile('\n' * FUNCTIONS.count('\n') + SETS + BUILDS, HALL, 'exec'), G)
