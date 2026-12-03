# Writes, from what build.py wrote beside the file of the body (alligator.skeleton.json), the little the page reads of
# the skeleton: the spine as one chain from the nose to the tip of the tail (each bone's name, its length and its turn at
# rest in the frame of the bone it hangs on) and how high each joint lies in the rest pose afloat. It imports no bpy.
#   python3 pipeline/blender/alligator/record.py <the folder build.py wrote into>
# Writes <folder>/alligator.body.json: what src/creatures/alligator/body.json on agent/creatures holds, with the bytes
# and the sha256 of the file of the body for its record.
import hashlib, json, math, os, struct, sys

HERE = os.path.dirname(os.path.abspath(__file__))
UNIT = os.path.basename(HERE)
folder = os.path.abspath(sys.argv[1])
made = json.load(open(os.path.join(folder, f'{UNIT}.skeleton.json'), encoding='utf8'))
by_name = {b['name']: b for b in made['bones']}
roots = [b for b in made['bones'] if b['on'] is None]
if len(roots) != 1: raise SystemExit(f'the skeleton has {len(roots)} bones that hang on nothing; the chain starts at the one.')
# The chain: from the bone that hangs on nothing, at each step the one bone that hangs on the last and begins where it ends.
chain = [roots[0]]
while True:
    nxt = [b for b in made['bones'] if b['on'] == chain[-1]['name'] and math.dist(b['head'], chain[-1]['tail']) < 1e-4]
    if len(nxt) > 1: raise SystemExit(f"{len(nxt)} bones begin where {chain[-1]['name']} ends; the chain is one.")
    if not nxt: break
    chain.append(nxt[0])
ups = made['afloat']['jointsUpM']
if len(ups) != len(chain) + 1: raise SystemExit(f'the rest pose afloat gives {len(ups)} joints, a chain of {len(chain)} bones has {len(chain) + 1}.')
glb = open(os.path.join(folder, f'{UNIT}.glb'), 'rb').read()
# What the file's own text says of its points at rest: the lowest and the highest of them on each axis (the layout's frame: +y up, the nose toward -z).
size = struct.unpack_from('<I', glb, 12)[0]
doc = json.loads(glb[20:20 + size].decode('utf8'))
spans = [doc['accessors'][prim['attributes']['POSITION']] for mesh in doc['meshes'] for prim in mesh['primitives']]
low = [round(min(a['min'][i] for a in spans), 5) for i in range(3)]
high = [round(max(a['max'][i] for a in spans), 5) for i in range(3)]
out = {
    'skin': made['skin'], 'skeleton': made['skeleton'], 'material': made['material'],
    'bytes': len(glb), 'sha256': hashlib.sha256(glb).hexdigest(),
    'bones': [b['name'] for b in made['bones']],
    'nose': chain[0]['head'],
    'spine': [{'name': b['name'], 'lengthM': round(math.dist(b['head'], b['tail']), 5), 'q': b['rest']['q']} for b in chain],
    'jointsUpM': ups,
    'restSpanM': {'low': low, 'high': high},
    'waterOverMiddleM': made['afloat']['waterOverMiddleM'],
}
path = os.path.join(folder, f'{UNIT}.body.json')
json.dump(out, open(path, 'w', encoding='utf8'), indent=2)
print(f"{UNIT}: {path}: a chain of {len(chain)} bones ({', '.join(b['name'] for b in chain)}), {sum(s['lengthM'] for s in out['spine']):.4f} m from the nose to the tip of the tail; {len(out['bones']) - len(chain)} bones more ride it at the file's rest; its points at rest span {low} to {high} m; the file {out['bytes']} bytes, sha256 {out['sha256']}")
