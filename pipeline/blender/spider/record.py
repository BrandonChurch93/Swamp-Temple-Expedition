# Writes, from what build.py wrote beside the file of the body (spider.skeleton.json), the little the page reads of the
# skeleton: every bone with the bone it hangs on, its length and its turn at rest in the frame of the bone it hangs on;
# which bone is the body, which the abdomen, which the two fangs and where each fang hangs in the body's frame; the two feelers and where each one's root stands; the eight legs in the rig's order (the left side's four
# from the front to the back, then the right side's), each with its hip in the body's frame and its three bones from the
# body outward; the foot's rule the bake stood the ankles by; and what the file's points carry of the coat and of the tone. It imports no bpy.
#   python3 pipeline/blender/spider/record.py <the folder build.py wrote into>
#   python3 pipeline/blender/spider/record.py <the folder build.py wrote into> --thin <the folder build.py --thin wrote into, its record written first>
# With --thin the record also holds, under thin, the bytes of the thinner file (the same skin, skeleton and material with fewer hairs: refused if they differ)
# and the names of the tiers that draw it, read from config/showcase.json.
# Writes <folder>/spider.body.json: what src/creatures/spider/body.json on agent/creatures holds, with the bytes and
# the sha256 of the file of the body for its record.
import hashlib, json, math, os, struct, sys

HERE = os.path.dirname(os.path.abspath(__file__))
UNIT = os.path.basename(HERE) if len(sys.argv) < 3 or sys.argv[2].startswith('--') else sys.argv[2]
THIN = os.path.abspath(sys.argv[sys.argv.index('--thin') + 1]) if '--thin' in sys.argv else None
PR = json.load(open(os.path.join(HERE, 'proportions.json'), encoding='utf8'))
folder = os.path.abspath(sys.argv[1])
made = json.load(open(os.path.join(folder, f'{UNIT}.skeleton.json'), encoding='utf8'))
by_name = {b['name']: b for b in made['bones']}
roots = [b for b in made['bones'] if b['on'] is None]
if len(roots) != 1: raise SystemExit(f'the skeleton has {len(roots)} bones that hang on nothing; the body is the one.')
body = roots[0]
hang = lambda name: [b for b in made['bones'] if b['on'] == name]
# The legs: what hangs on the body and carries a bone that carries a bone, each begun where the one before it ends.
legs, single = [], []
for first in hang(body['name']):
    limb = [first]
    while True:
        nxt = hang(limb[-1]['name'])
        if len(nxt) > 1: raise SystemExit(f"{len(nxt)} bones hang on {limb[-1]['name']}; a leg is one bone after another.")
        if not nxt: break
        if math.dist(nxt[0]['head'], limb[-1]['tail']) >= 1e-4: raise SystemExit(f"{nxt[0]['name']} does not begin where {limb[-1]['name']} ends.")
        limb.append(nxt[0])
    if len(limb) == 3: legs.append(limb)
    elif len(limb) == 1: single.append(first)
    else: raise SystemExit(f"{first['name']} begins a limb of {len(limb)} bones; a leg has three, the abdomen and a fang one.")
if len(legs) != 8: raise SystemExit(f'the skeleton has {len(legs)} legs of three bones; a spider has eight.')
# The rig's order: the left side (x under nought) from the front (the least z) to the back, then the right side.
legs.sort(key=lambda limb: (limb[0]['head'][0] > 0, limb[0]['head'][2]))
# Of the single bones the abdomen is the one on the body's own line behind it; the fangs are the two beside it, the left first.
# The feelers, where the skeleton names them (skeleton.feeler of proportions.json): the two single bones of that name, the left first.
FEELER = PR['skeleton'].get('feeler')
feelers = sorted((b for b in single if FEELER and b['name'].startswith(FEELER)), key=lambda b: b['head'][0])
if FEELER and len(feelers) != 2: raise SystemExit(f'the skeleton names feelers and the body carries {len(feelers)} bones so named; two are asked.')
single = [b for b in single if b not in feelers]
on_line = [b for b in single if abs(b['head'][0]) < 1e-6]
fangs = sorted((b for b in single if abs(b['head'][0]) >= 1e-6), key=lambda b: b['head'][0])
if len(on_line) != 1 or len(fangs) != 2: raise SystemExit(f'beside its legs the body carries {len(on_line)} bones on its own line and {len(fangs)} off it; an abdomen and two fangs are asked.')
glb = open(os.path.join(folder, f'{UNIT}.glb'), 'rb').read()
size = struct.unpack_from('<I', glb, 12)[0]
doc = json.loads(glb[20:20 + size].decode('utf8'))
spans = [doc['accessors'][prim['attributes']['POSITION']] for mesh in doc['meshes'] for prim in mesh['primitives']]
low = [round(min(a['min'][i] for a in spans), 5) for i in range(3)]
high = [round(max(a['max'][i] for a in spans), 5) for i in range(3)]
def floats(name):
    """One float a point under an attribute's name, read out of the file itself; None where the mesh holds none."""
    prim = doc['meshes'][0]['primitives'][0]
    if name not in prim['attributes']: return None
    acc = doc['accessors'][prim['attributes'][name]]
    view = doc['bufferViews'][acc['bufferView']]
    start, step = 20 + size + 8 + view.get('byteOffset', 0) + acc.get('byteOffset', 0), view.get('byteStride', 4)
    return [struct.unpack_from('<f', glb, start + i * step)[0] for i in range(acc['count'])]
out = {
    'skin': made['skin'], 'skeleton': made['skeleton'], 'material': made['material'],
    'bytes': len(glb), 'sha256': hashlib.sha256(glb).hexdigest(),
    'bones': [{'name': b['name'], 'on': b['on'], 'lengthM': round(math.dist(b['head'], b['tail']), 5), 'q': b['rest']['q']} for b in made['bones']],
    'body': body['name'], 'abdomen': on_line[0]['name'], 'fangs': [b['name'] for b in fangs], 'fangAt': [b['head'] for b in fangs],
    'legs': [{'hip': limb[0]['head'], 'upper': limb[0]['name'], 'lower': limb[1]['name'], 'foot': limb[2]['name']} for limb in legs],
    # The feelers: each a bone of its own on the body's bone, and where its root stands in the body's frame (none where the skeleton names none).
    'feelers': [b['name'] for b in feelers], 'feelerAt': [b['head'] for b in feelers],
    'foot': made['foot'],
    'standsOverFloorM': made['standsOverFloorM'],
    'restSpanM': {'low': low, 'high': high},
    # The coat as the file holds it: the name of the attribute that holds one number a point, and its range.
    'coat': {k: made['coat'][k] for k in ('attribute', 'count', 'least', 'most', 'over0')},
}
# The tone as the file holds it (tone of proportions.json): the name of the attribute that holds one number a point, how many, the least and the most.
tone = floats(PR['tone']['attribute']) if PR.get('tone') else None
if tone is not None: out['tone'] = {'attribute': PR['tone']['attribute'], 'count': len(tone), 'least': round(min(tone), 5), 'most': round(max(tone), 5)}
# The thinner file, where one is named: the same skin, skeleton and material; what differs is its bytes, its span and what its points carry.
if THIN:
    thin = json.load(open(os.path.join(THIN, f'{UNIT}.body.json'), encoding='utf8'))
    for k in ('skin', 'skeleton', 'material', 'bones', 'body', 'abdomen', 'fangs', 'fangAt', 'legs', 'feelers', 'feelerAt', 'foot', 'standsOverFloorM'):
        if thin[k] != out[k]: raise SystemExit(f'the thinner file differs from the full one in {k}; the two differ in how fine they are and in nothing else.')
    out['thin'] = {k: thin[k] for k in ('bytes', 'sha256', 'restSpanM', 'coat', 'tone') if k in thin}
    # The tiers that draw the thinner file: every tier of the config that takes fewer samples than its fullest, the fewest
    # first. The page carries a cut of the config without its tiers, so the record holds their names, read here by code.
    CONFIG = json.load(open(os.path.join(HERE, '..', '..', '..', 'config', 'showcase.json'), encoding='utf8'))
    by = sorted(((t['samples'], n) for n, t in CONFIG['tiers'].items() if isinstance(t, dict) and isinstance(t.get('samples'), (int, float))), key=lambda p: p[0])
    out['thin']['tiers'] = [n for samples, n in by if samples < by[-1][0]]
with open(os.path.join(folder, f'{UNIT}.body.json'), 'w', encoding='utf8') as f:
    json.dump(out, f, indent=1)
    f.write('\n')
print(f"wrote {UNIT}.body.json: {len(out['bones'])} bones, {len(out['legs'])} legs, {out['bytes']} bytes, sha256 {out['sha256']}")
