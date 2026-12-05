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
exec(compile('\n' * FUNCTIONS.count('\n') + SETS + BUILDS, HALL, 'exec'), G)
