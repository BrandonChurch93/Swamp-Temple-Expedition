# Builds the flooded room's three joined floors (area 7), each as one plain block of the wall's stone: where the layout
# lists no floor under the room's way, the blockout joins the floors on both sides with a box, and that box is laid here
# as the ten steps are laid (the lead's rulings a and b of Dec 11, 2026, 12:33 AM MT, in the deputy's note n4005).
# The script is the hall's: pipeline/blender/roots/build.py is run as a file of this folder with joined-shapes.json as
# its shapes (it names no solid of the layout, so the hall's own pass builds nothing), and then once more for each set
# with the three boxes laid in the place of the layout's solids. The table is written as joined.json beside the files.
#   blender -b --python pipeline/blender/flooded/joined.py -- --out <folder>
# No render, no picture. Lives only on the bake branch: it imports bpy.
import bpy, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
HALLS = os.path.join(HERE, '..', 'roots', 'build.py')
if '--' not in sys.argv: sys.argv.append('--')
if '--shapes' not in sys.argv: sys.argv += ['--shapes', os.path.join(HERE, 'joined-shapes.json')]
G = {'__file__': os.path.abspath(__file__), '__name__': '__main__'}
exec(compile(open(HALLS, encoding='utf8').read(), HALLS, 'exec'), G)

def joined():
    """The three boxes as plain blocks, each face its own corners and the sheet in metres, as the hall's script lays a step."""
    SH, ST = G['SH'], G['ST']; facts = {'solids': 0, 'blocks': 0, 'leftOpen': [], 'plain': 0, 'joined': []}
    masks = (ST.get('plain') or {}).get('masks', ST['behind']['masks'])
    for j in SH['joined']:
        lo = [j['centre'][a] - j['size'][a] / 2 for a in range(3)]; hi = [j['centre'][a] + j['size'][a] / 2 for a in range(3)]
        G['plain'](G['shape'](f"{G['UNIT']}.{G['slug'](j['name'])}", G['slug'](ST['wall']['material'])), lo, hi, masks)
        facts['plain'] += 1; facts['joined'].append({'name': j['name'], 'centre': j['centre'], 'size': j['size']})
    return facts

G['build'] = joined
for tier in [t for t in G['SH'].get('tiers', {}) if t != G['SH'].get('fullTier')]: G['build_set'](tier)
G['build_set'](G['SH'].get('fullTier', 'film'))
if G['flag']('out'):
    for tier, T in G['SH'].get('tiers', {}).items():
        out = os.path.join(G['flag']('out'), T['folder']) if T.get('folder') else G['flag']('out')
        os.replace(os.path.join(out, 'models.json'), os.path.join(out, 'joined.json')); print('TABLE', tier, os.path.join(out, 'joined.json'))
