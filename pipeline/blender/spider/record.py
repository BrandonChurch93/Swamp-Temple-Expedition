# Writes, from what build.py wrote beside the file of the body (spider.skeleton.json), the little the page reads of the
# skeleton: every bone with the bone it hangs on, its length and its turn at rest in the frame of the bone it hangs on;
# which bone is the body, which the abdomen, which the two fangs and where each fang hangs in the body's frame; the eight legs in the rig's order (the left side's four
# from the front to the back, then the right side's), each with its hip in the body's frame and its three bones from the
# body outward; the foot's rule the bake stood the ankles by; and what the file's points carry of the coat. It imports no bpy.
#   python3 pipeline/blender/spider/record.py <the folder build.py wrote into>
# Writes <folder>/spider.body.json: what src/creatures/spider/body.json on agent/creatures holds, with the bytes and
# the sha256 of the file of the body for its record.
import hashlib, json, math, os, struct, sys

HERE = os.path.dirname(os.path.abspath(__file__))
UNIT = os.path.basename(HERE) if len(sys.argv) < 3 else sys.argv[2]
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
on_line = [b for b in single if abs(b['head'][0]) < 1e-6]
fangs = sorted((b for b in single if abs(b['head'][0]) >= 1e-6), key=lambda b: b['head'][0])
if len(on_line) != 1 or len(fangs) != 2: raise SystemExit(f'beside its legs the body carries {len(on_line)} bones on its own line and {len(fangs)} off it; an abdomen and two fangs are asked.')
glb = open(os.path.join(folder, f'{UNIT}.glb'), 'rb').read()
size = struct.unpack_from('<I', glb, 12)[0]
doc = json.loads(glb[20:20 + size].decode('utf8'))
spans = [doc['accessors'][prim['attributes']['POSITION']] for mesh in doc['meshes'] for prim in mesh['primitives']]
low = [round(min(a['min'][i] for a in spans), 5) for i in range(3)]
high = [round(max(a['max'][i] for a in spans), 5) for i in range(3)]
out = {
    'skin': made['skin'], 'skeleton': made['skeleton'], 'material': made['material'],
    'bytes': len(glb), 'sha256': hashlib.sha256(glb).hexdigest(),
    'bones': [{'name': b['name'], 'on': b['on'], 'lengthM': round(math.dist(b['head'], b['tail']), 5), 'q': b['rest']['q']} for b in made['bones']],
    'body': body['name'], 'abdomen': on_line[0]['name'], 'fangs': [b['name'] for b in fangs], 'fangAt': [b['head'] for b in fangs],
    'legs': [{'hip': limb[0]['head'], 'upper': limb[0]['name'], 'lower': limb[1]['name'], 'foot': limb[2]['name']} for limb in legs],
    'foot': made['foot'],
    'standsOverFloorM': made['standsOverFloorM'],
    'restSpanM': {'low': low, 'high': high},
    # The coat as the file holds it: the name of the attribute that holds one number a point, and its range.
    'coat': {k: made['coat'][k] for k in ('attribute', 'count', 'least', 'most', 'over0')},
}
with open(os.path.join(folder, f'{UNIT}.body.json'), 'w', encoding='utf8') as f:
    json.dump(out, f, indent=1)
    f.write('\n')
print(f"wrote {UNIT}.body.json: {len(out['bones'])} bones, {len(out['legs'])} legs, {out['bytes']} bytes, sha256 {out['sha256']}")
