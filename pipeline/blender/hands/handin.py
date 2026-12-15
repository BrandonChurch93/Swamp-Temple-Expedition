# The hand-in of a chosen take: the files the bake wrote are copied to where config/showcase.json names them
# (hands.build.models for the two hands, hands.build.toolModels for the things they hold), and the records are
# written beside the code that reads them: src/hands/skin.json (what the rig reads of each hand: the turns of its
# bones open and shut, the grip), src/hands/things.json (what the drawing reads of each built thing: its box in
# its file's own frame, its nodes and its materials) and src/hands/model.json (the record: the branch and the
# commit of the scripts, the commands, the bytes and the sha256 of each file). With the things go their colour
# sheets, into the folder of their files, and that folder's table, the file the unit itself names in the config
# (units.<unit>.build.models, a path from the root of the tree), with the sheets under `maps` by material name,
# as the look reads them (src/world/maps.ts).
# Plain Python: it reads and writes files and never opens Blender.
#   python3 pipeline/blender/hands/handin.py <folder of the hand's take, or -> <folder of the tools' take, or -> <root of the tree that takes them> <the folder of that tree the site is served from> <branch> <commit>
# A side given as - is left as the tree has it: its files, its records and its rows of src/hands/model.json stay.
# Only the files the config names are copied: a thing the config does not name yet stays on its bake branch.
# The lighter files of the hands, one pair for a tier of the page (hands.build.lighterModels, by the tier's name),
# are taken from <folder of the hand's take>/<tier>/, where build.py --tier <tier> and mirror.py wrote them, and
# go in only where each is the same hand as the full file: the same bones, turns and grip, to the last digit.
import hashlib, json, os, shutil, struct, sys

TOOL_FILES = {'blade': 'machete', 'sheath': 'sheath', 'light': 'lantern'}       # the key of hands.build.toolModels, and the name tools.py gives the thing's file and its row of the record
SCRIPTS = ['pipeline/blender/hands/build.py', 'pipeline/blender/hands/proportions.json', 'pipeline/blender/hands/mirror.py', 'pipeline/blender/hands/tools.py', 'pipeline/blender/hands/tools.json',
           'pipeline/blender/hands/check-sheets.py', 'pipeline/blender/hands/handin.py']
NOTE = 'The record of the built hands and of the things they hold (kit/06-ASSETS.md, Built assets: the script is the recipe). The files are written by the scripts named here, which live only on their bake branch and are never merged into main; this record names that branch and its commit, the commands, and the bytes the scripts wrote. The hands and the things may come from two commits of the branch: `commit` is the hands\', `tools.commit` the things\'. To make the files again: check out the commit on its branch, run each command from the root, then the hand-in. The words of the recipe stand in RECIPE.md beside the scripts.'

def facts(path):
    return {'bytes': os.path.getsize(path), 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest()}

def put(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(src, dst); return facts(dst)

def put_sheet(src, dst, grey=False):
    """A sheet as the look reads it (src/world/maps.ts: row 0 of a file is v = 1 of the mesh's TEXCOORD_0). The bake
    writes a sheet as the .glb's own pictures lie (row 0 is v = 0), which is how its own render reads it, so the rows
    are turned top to bottom here, pixel for pixel, and nothing else of the picture changes."""
    from PIL import Image
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    with Image.open(src) as picture: (picture.convert('L') if grey else picture).transpose(Image.FLIP_TOP_BOTTOM).save(dst, format='PNG', optimize=True)       # a height is one grey: it is kept as one channel
    return facts(dst)

def dump(data, path):
    json.dump(data, open(path, 'w'), indent=1); open(path, 'a').write('\n')

FLAME = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tools.json')))['materials']['flame']     # the name of the material the flame wears, as the bake's own table has it

def read_glb(path):
    """What a model file says of itself: its nodes by name, its materials in the order its meshes wear them, and its box in its own frame."""
    raw = open(path, 'rb').read(); size = struct.unpack('<I', raw[12:16])[0]; doc = json.loads(raw[20:20 + size])
    lo = [float('inf')] * 3; hi = [float('-inf')] * 3; names = []; lit = None
    for node in doc['nodes']:
        if any(k in node for k in ('translation', 'rotation', 'scale', 'matrix')): raise SystemExit('%s: the node %s is moved in its file; the box is read with every node at rest at the origin' % (path, node.get('name')))
        if 'mesh' not in node: continue
        for prim in doc['meshes'][node['mesh']]['primitives']:
            acc = doc['accessors'][prim['attributes']['POSITION']]; name = doc['materials'][prim['material']]['name']
            if name not in names: names.append(name)
            lo = [min(a, b) for a, b in zip(lo, acc['min'])]; hi = [max(a, b) for a, b in zip(hi, acc['max'])]
            # The flame: the one shape that wears the material tools.json calls the flame's. Its middle is where the thing's light is.
            if name == FLAME:
                if lit is not None: raise SystemExit('%s: more than one shape wears %s; the light of a thing has one place' % (path, FLAME))
                lit = {'node': node['name'], 'middleM': [round((a + b) / 2, 6) for a, b in zip(acc['min'], acc['max'])]}
    seen = {'nodes': [n['name'] for n in doc['nodes'] if 'mesh' in n], 'materials': names, 'boxM': {'min': [round(v, 6) for v in lo], 'max': [round(v, 6) for v in hi]}}
    if lit is not None: seen['flame'] = lit
    return seen

ARM_BONES = ('palm', 'wrist')     # the forearm's bone and the bone it hangs from, as pipeline/blender/hands/build.py names them
ARM_UPPER = 'upper'                # the upper arm's bone, hanging from the forearm's at the elbow, where the file has one
ARM_END_WITHIN = 0.02              # of the end of the arm: the points of the skin within this share of the forearm's own length of its far end
ARM_END_AROUND = 16                # how many of them are kept: the farthest from the arm's line in each of this many slices round it

def arm_end(path):
    """The end of the forearm of a hand's file, in the file's own frame (the wrist at its origin, the forearm along
    +z): the points of the skin round its far end, and its middle; and the turns at rest of the bones that carry
    it, so that the rig can say where the end stands at a tick."""
    import math
    raw = open(path, 'rb').read(); size = struct.unpack('<I', raw[12:16])[0]; doc = json.loads(raw[20:20 + size]); body = raw[20 + size + 8:]
    points = []
    for mesh in doc['meshes']:
        for prim in mesh['primitives']:
            acc = doc['accessors'][prim['attributes']['POSITION']]; view = doc['bufferViews'][acc['bufferView']]
            if acc['componentType'] != 5126 or acc['type'] != 'VEC3': raise SystemExit('%s: POSITION is not three floats a point' % path)
            start = view.get('byteOffset', 0) + acc.get('byteOffset', 0); stride = view.get('byteStride', 12)
            points += [struct.unpack_from('<3f', body, start + i * stride) for i in range(acc['count'])]
    far = max(p[2] for p in points)
    if far <= 0: raise SystemExit('%s: no point of the skin lies behind the wrist, so the file has no forearm' % path)
    near = [p for p in points if p[2] >= far * (1 - ARM_END_WITHIN)]
    mid = [sum(p[k] for p in near) / len(near) for k in (0, 1)]
    best = {}
    for p in near:
        turn = math.atan2(p[1] - mid[1], p[0] - mid[0]); slot = int((turn + math.pi) / (2 * math.pi) * ARM_END_AROUND) % ARM_END_AROUND
        out = math.hypot(p[0] - mid[0], p[1] - mid[1])
        if slot not in best or out > best[slot][0]: best[slot] = (out, p)
    rest = {n['name']: n.get('rotation', [0, 0, 0, 1]) for n in doc['nodes'] if n.get('name') in ARM_BONES}
    for name in ARM_BONES:
        if name not in rest: raise SystemExit('%s: no bone named %s' % (path, name))
    moved = [n['name'] for n in doc['nodes'] if n.get('name') in ARM_BONES and any(abs(v) > 1e-9 for v in n.get('translation', [0, 0, 0]))]
    if moved: raise SystemExit('%s: %s do not turn about the wrist, the origin of the file' % (path, moved))
    r6 = lambda v: [round(float(x), 6) for x in v]
    out = {'bones': list(ARM_BONES), 'rest': {name: r6(rest[name]) for name in ARM_BONES},
           'end': [r6(best[k][1]) for k in sorted(best)] + [r6([mid[0], mid[1], far])], 'lengthM': round(far, 6)}
    upper = [n for n in doc['nodes'] if n.get('name') == ARM_UPPER]
    if upper:
        # The elbow: where the upper arm's bone hangs from the forearm's, brought into the file's own frame by the turns at rest of the bones before it.
        def times(a, b): return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]
        q = [0.0, 0.0, 0.0, 1.0]
        for name in ARM_BONES: q = times(q, rest[name])
        t = list(upper[0].get('translation', [0, 0, 0])) + [0.0]
        at = times(times(q, t), [-q[0], -q[1], -q[2], q[3]])[:3]
        if at[2] <= 0 or at[2] >= far: raise SystemExit('%s: the elbow does not lie on the arm behind the wrist' % path)
        out['upper'] = ARM_UPPER; out['rest'][ARM_UPPER] = r6(upper[0].get('rotation', [0, 0, 0, 1])); out['elbow'] = r6(at)
    return out

def tone_of(path, name):
    """The tone of a hand's file as the file holds it: one float a point of its one skin under the attribute the bake
    named, read back out of the file's own bytes: how many, the least, the most and the mean."""
    raw = open(path, 'rb').read(); size = struct.unpack('<I', raw[12:16])[0]; doc = json.loads(raw[20:20 + size]); body = raw[20 + size + 8:]
    values = []; points = 0
    for mesh in doc['meshes']:
        for prim in mesh['primitives']:
            points += doc['accessors'][prim['attributes']['POSITION']]['count']
            if name not in prim['attributes']: raise SystemExit('%s: its skin has no %s: the bake wrote no tone into it' % (path, name))
            acc = doc['accessors'][prim['attributes'][name]]; view = doc['bufferViews'][acc['bufferView']]
            if acc['componentType'] != 5126 or acc['type'] != 'SCALAR': raise SystemExit('%s: %s is not one float a point' % (path, name))
            start = view.get('byteOffset', 0) + acc.get('byteOffset', 0); stride = view.get('byteStride', 4)
            values += [struct.unpack_from('<f', body, start + i * stride)[0] for i in range(acc['count'])]
    if len(values) != points: raise SystemExit('%s: %d numbers of %s for %d points' % (path, len(values), name, points))
    return {'attribute': name, 'points': points, 'least': min(values), 'most': max(values), 'mean': sum(values) / len(values)}

LIGHTER_SAME = ('unit', 'side', 'bones', 'poses', 'turns', 'rest', 'grip', 'hook')     # what the record of a lighter file must hold exactly as the full file's record does

def hook_of(path, turns, finger, reach=0.003):
    """The hollow of a finger's last joint on the skin of a hand's file in a pose, in the frame of the file: the
    place on the skin where the two outer bones of the finger meet on the palm's side (`at`), the way out of the
    skin there (`into`: midway between the two bones' palm sides) and the way across the finger there (`across`).
    The skin is carried by its bones as the page carries it, each point by the bones and weights the file gives it."""
    import numpy as np
    raw = open(path, 'rb').read(); size = struct.unpack('<I', raw[12:16])[0]; doc = json.loads(raw[20:20 + size]); body = raw[20 + size + 8:]
    def numbers(i, kind, per):
        acc = doc['accessors'][i]; view = doc['bufferViews'][acc['bufferView']]
        if 'byteStride' in view and view['byteStride'] != np.dtype(kind).itemsize * per: raise SystemExit('%s: accessor %d lies in strides this script does not read' % (path, i))
        return np.frombuffer(body, dtype=kind, count=acc['count'] * per, offset=view.get('byteOffset', 0) + acc.get('byteOffset', 0)).reshape(acc['count'], per).astype(float)
    kinds = {5126: '<f4', 5123: '<u2', 5121: 'u1'}
    skin = doc['skins'][0]; joints = skin['joints']; names = [doc['nodes'][i]['name'] for i in joints]
    bind = numbers(skin['inverseBindMatrices'], '<f4', 16).reshape(-1, 4, 4).transpose(0, 2, 1)
    parent = {c: i for i, n in enumerate(doc['nodes']) for c in n.get('children', [])}
    def turn(q):
        x, y, z, w = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    def stands(posed):
        seen = {}
        def of(i):
            if i not in seen:
                n = doc['nodes'][i]; own = np.eye(4); own[:3, :3] = turn(posed.get(n.get('name'), n.get('rotation', [0, 0, 0, 1])) if posed is not None else n.get('rotation', [0, 0, 0, 1])) * np.array(n.get('scale', [1, 1, 1]))[None, :]; own[:3, 3] = n.get('translation', [0, 0, 0])
                seen[i] = (of(parent[i]) if i in parent else np.eye(4)) @ own
            return seen[i]
        return [of(i) for i in joints]
    rest = stands(None); now = stands(turns)
    places = []; bones = []; weights = []
    for mesh in doc['meshes']:
        for part in mesh['primitives']:
            a = part['attributes']
            places.append(numbers(a['POSITION'], '<f4', 3)); bones.append(numbers(a['JOINTS_0'], kinds[doc['accessors'][a['JOINTS_0']]['componentType']], 4).astype(int)); weights.append(numbers(a['WEIGHTS_0'], kinds[doc['accessors'][a['WEIGHTS_0']]['componentType']], 4))
    places = np.concatenate(places); bones = np.concatenate(bones); weights = np.concatenate(weights); weights = weights / weights.sum(1)[:, None]
    two = [names.index(finger + '_2'), names.index(finger + '_3')]
    of_finger = np.isin(bones[np.arange(len(places)), weights.argmax(1)], two)
    carry = np.stack([now[k] @ bind[k] for k in range(len(joints))]); whole = np.c_[places[of_finger], np.ones(of_finger.sum())]; skinned = np.zeros((of_finger.sum(), 3))
    for c in range(4): skinned += weights[of_finger, c:c + 1] * np.einsum('nij,nj->ni', carry[bones[of_finger, c]], whole)[:, :3]
    palm_side = lambda k: now[k][:3, :3] @ np.linalg.inv(rest[k][:3, :3]) @ np.array([0.0, -1.0, 0.0])       # at rest the back of the hand is up, so the palm's side of a bone is down
    joint = now[two[1]][:3, 3]; into = palm_side(two[0]) + palm_side(two[1]); into = into / np.linalg.norm(into)
    across = now[two[1]][:3, :3] @ np.linalg.inv(rest[two[1]][:3, :3]) @ np.array([1.0, 0.0, 0.0])
    rel = skinned - joint; along = rel @ into; beside = np.linalg.norm(rel - np.outer(along, into), axis=1); near = (beside < reach) & (along > 0)
    if not near.any(): raise SystemExit('%s: no skin of the finger %s stands over its last joint on the palm\'s side' % (path, finger))
    r6 = lambda v: [round(float(x), 6) for x in v]
    return {'at': r6(joint + into * along[near].max()), 'into': r6(into), 'across': r6(across)}

def lighter_in(hand, under, lighter):
    """The lighter files of the two hands for each tier the config names: copied to where the config names them, each
    only if it is the same hand as the full file (its bones, the turns of every bone open, shut and at rest, and the
    grip, as build.py wrote them beside each file) with fewer triangles."""
    out = {}
    for tier, models in lighter.items():
        folder = os.path.join(hand, tier); rows = {}
        for side, key in (('right', 'handRight'), ('left', 'handLeft')):
            full = json.load(open(os.path.join(hand, 'hand-%s.nodes.json' % side))); light = json.load(open(os.path.join(folder, 'hand-%s.nodes.json' % side)))
            differ = [k for k in LIGHTER_SAME if full[k] != light[k]]
            if differ: raise SystemExit('%s: the %s hand of the tier %s is not the full file\'s hand: %s differ' % (folder, side, tier, differ))
            if not light['triangles'] < full['triangles']: raise SystemExit('%s: the %s hand of the tier %s has %d triangles, the full file %d: it is no lighter' % (folder, side, tier, light['triangles'], full['triangles']))
            if light['tone']['attribute'] != full['tone']['attribute']: raise SystemExit('%s: the %s hand of the tier %s names its tone %s, the full file %s' % (folder, side, tier, light['tone']['attribute'], full['tone']['attribute']))
            rows[key] = dict(put(os.path.join(folder, 'hand-%s.glb' % side), os.path.join(under, models[key])), vertices=light['vertices'], triangles=light['triangles'], tone=tone_of(os.path.join(folder, 'hand-%s.glb' % side), light['tone']['attribute']))
        out[tier] = rows
    return out

SKIN_SHEETS = ('colour', 'height')     # the pictures of the skin's one sheet, as build.py names them in its record and as the look reads them
OF_HAND = 'hand'                       # how a row of the folder's table says that it is the hands' own, so that a hand-in of the things keeps it

def skins_of(path):
    """The names of the nodes of a hand's file that carry a mesh: what wears the skin."""
    raw = open(path, 'rb').read(); size = struct.unpack('<I', raw[12:16])[0]
    return [n['name'] for n in json.loads(raw[20:20 + size])['nodes'] if 'mesh' in n]

def skin_sheet(hand, root, under, models, lighter, config):
    """The skin's own sheet: its pictures to the folder of the hands' files, its row into that folder's table under
    `maps` by the material's name, as the look reads sheets (src/world/maps.ts), and what the record says of it:
    each picture's bytes and sha256, and how much of the sheet's square the faces of every file of the hand fill."""
    right = json.load(open(os.path.join(hand, 'hand-right.nodes.json'))); row = right.get('sheet')
    if not row: raise SystemExit('%s: the take of the hand holds no sheet of the skin (build.py writes it with the full file)' % hand)
    folder = os.path.join(under, os.path.dirname(models['handRight']))
    named = ((config.get('units', {}).get(right['unit']) or {}).get('build') or {}).get('models')
    if not isinstance(named, str) or os.path.normpath(os.path.dirname(os.path.join(root, named))) != os.path.normpath(folder):
        raise SystemExit('units.%s.build.models names %s, which is not a table in the folder of the hands\' files (%s)' % (right['unit'], named, folder))
    if row['material'] not in json.load(open(os.path.join(root, 'config', 'look.json')))['surfaces']['byName']:
        raise SystemExit('the skin is named %s, which config/look.json (surfaces.byName) does not hold' % row['material'])
    path = os.path.join(root, named)
    if not os.path.exists(path): raise SystemExit('%s: the table of the folder does not stand yet; the hand-in of the things writes it' % path)
    files = {k: dict(put_sheet(os.path.join(hand, row[k]), os.path.join(folder, row[k]), grey=k == 'height'), file=row[k]) for k in SKIN_SHEETS}
    fills = {}
    for tier, under_take in [(None, hand)] + [(t, os.path.join(hand, t)) for t in lighter]:
        for side, key in (('right', 'handRight'), ('left', 'handLeft')):
            rec = json.load(open(os.path.join(under_take, 'hand-%s.nodes.json' % side)))
            if 'unwrap' not in rec: raise SystemExit('%s: the record of the %s hand says nothing of its unwrapping' % (under_take, side))
            (fills if tier is None else fills.setdefault(tier, {}))[key] = rec['unwrap']['fill01']
    table = json.load(open(path))
    # The smaller copies a tier of the page reads (the record's lighterPx, by the tier's name): made from the sheet itself as it
    # lies in the folder, and named in the folder's table for the tier's own files alone (mapsByFile, src/world/maps.ts).
    from PIL import Image
    smaller = {}; by_file = {name: rows for name, rows in table.get('mapsByFile', {}).items() if row['material'] not in rows}
    for tier, px in (row.get('lighterPx') or {}).items():
        if tier not in lighter: raise SystemExit('the sheet names a smaller copy for the tier %s, for which hands.build.lighterModels names no file' % tier)
        if not px < row['sizePx']: raise SystemExit('the copy of the sheet for the tier %s is %d px a side, the sheet %d: it is no smaller' % (tier, px, row['sizePx']))
        copies = {}
        for k in SKIN_SHEETS:
            name = row[k].replace('.png', '.%s.png' % tier)
            with Image.open(os.path.join(folder, row[k])) as picture: picture.resize((px, px), Image.LANCZOS).save(os.path.join(folder, name), format='PNG', optimize=True)
            copies[k] = dict(facts(os.path.join(folder, name)), file=name)
        smaller[tier] = {'sizePx': px, 'files': copies}
        for key in ('handRight', 'handLeft'):
            by_file.setdefault(os.path.basename(lighter[tier][key]), {})[row['material']] = dict({k: copies[k]['file'] for k in SKIN_SHEETS}, sizePx=px, bytes={k: copies[k]['bytes'] for k in SKIN_SHEETS}, of=OF_HAND)
    if by_file: table['mapsByFile'] = by_file
    elif 'mapsByFile' in table: del table['mapsByFile']
    table['maps'][row['material']] = dict({k: row[k] for k in SKIN_SHEETS}, sizePx=row['sizePx'], bytes={k: files[k]['bytes'] for k in SKIN_SHEETS},
                                         wornBy=skins_of(os.path.join(hand, 'hand-right.glb')), of=OF_HAND, reads=row['reads'])
    dump(table, path)
    return {'material': row['material'], 'sizePx': row['sizePx'], 'files': files, 'smaller': smaller, 'fill01': fills,
            'note': 'The skin\'s own sheet (the lead\'s ruling of Dec 3, 2026, 5:38 PM MT, note n1740, point 4 (b)): its colour and its height, made by rule by build.py with the full file, one sheet for every file of the two hands, which all lie on the same places of it. files: each picture as it lies in the folder of the hands\' files; its row stands in that folder\'s table under maps, by the material\'s name, and the look reads it there. fill01: the share of the sheet\'s square the faces of each file fill, as the bake measured it.'}

def hand_in(hand, root, under, models, lighter, branch, commit, was, config):
    made = {'handRight': os.path.join(hand, 'hand-right.glb'), 'handLeft': os.path.join(hand, 'hand-left.glb')}
    files = {key: put(src, os.path.join(under, models[key])) for key, src in made.items() if key in models}
    r6 = lambda v: [round(float(x), 6) for x in v]
    hands = {}
    for side in ('right', 'left'):
        rec = json.load(open(os.path.join(hand, 'hand-%s.nodes.json' % side)))
        hands[side] = {'open': {k: r6(q) for k, q in rec['turns']['open'].items()}, 'closed': {k: r6(q) for k, q in rec['turns']['closed'].items()},
                       'hook': {k: r6(q) for k, q in rec['turns'][rec['hook']['pose']].items() if q != rec['turns'][rec['hook']['as']][k]},
                       'grip': {'centre': r6(rec['grip']['centre']), 'axis': r6(rec['grip']['axis']), 'radiusM': rec['grip']['radiusM'],
                                'hook': hook_of(os.path.join(hand, 'hand-%s.glb' % side), rec['turns'][rec['hook']['pose']], rec['hook']['finger'])},
                       'arm': arm_end(os.path.join(hand, 'hand-%s.glb' % side))}
    right = json.load(open(os.path.join(hand, 'hand-right.nodes.json')))
    skin = {'note': 'What the rig (./rig.ts) reads of the two built hands, and nothing else: this file goes onto the page, its record ./model.json does not. Written by the hand-in script from what the bake wrote beside each file (hand-right.nodes.json, hand-left.nodes.json); ./model.json names the scripts and their commit. No path of a file stands here: the paths are the config\'s, hands.build.models.',
            'turnsNote': 'For each hand, the turn of every bone of its skin with the hand open and with the hand shut round a grip of hands.build.macheteGripM, each as [x, y, z, w] in the frame of the bone\'s parent, as the file holds a node (the turn at rest is inside it). The left hand is the right one mirrored: a file of its own, with its own turns.',
            'gripNote': right['grip']['note'] + ' hook: the hollow of the last joint of the finger that carries a ring of wire, on the skin of the full file with the hand in the pose `hook` of the bake\'s table: `at`, the place on the skin there, on the palm\'s side; `into`, the way out of the skin there; `across`, the way across the finger there, along which the wire lies. The rig lays the wire of the lantern\'s ring there.',
            'hookNote': 'For each hand under `hook`: the turn of each bone that the hand carrying a ring of wire holds otherwise than the shut hand does (the forefinger\'s three, bent to the hook, and the thumb\'s, laid beside it and out from under the fist), as the turns of `closed` are written; every other bone is as `closed` has it.',
            'armNote': 'In the frame of the file: the far end of the forearm, as the points of the skin round it and its middle last; the two bones that carry the forearm, the second hanging from the first, both turning about the wrist; `upper`, the bone of the upper arm, which hangs from the forearm\'s and turns about the elbow, whose place is `elbow`; and the turn of each at rest, as [x, y, z, w] in its parent\'s frame. The rig says from these where the end of the arm stands at a tick, and tests/hands holds it outside the walker\'s view.',
            'hands': hands}
    dump(skin, os.path.join(root, 'src', 'hands', 'skin.json'))
    lighter_files = lighter_in(hand, under, lighter)
    return {'note': NOTE, 'branch': branch, 'commit': commit, 'scripts': SCRIPTS,
            'commands': ['<blender 4.5.17> -b --python pipeline/blender/hands/build.py -- --out <take>/model', 'python3 pipeline/blender/hands/mirror.py <take>/model']
                        + [c for tier in lighter_files for c in ('<blender 4.5.17> -b --python pipeline/blender/hands/build.py -- --out <take>/model/%s --tier %s' % (tier, tier), 'python3 pipeline/blender/hands/mirror.py <take>/model/%s' % tier)]
                        + ['python3 pipeline/blender/hands/handin.py <take>/model - <root> <served folder> <branch> <commit>'],
            'files': files, 'lighter': lighter_files,
            'tone': dict({key: tone_of(src, right['tone']['attribute']) for key, src in made.items() if key in models},
                         note='The skin\'s own tone as each full file holds it (the lead\'s ruling of Dec 3, 2026, 5:38 PM MT, note n1740, point 4 (a)): one float a point under the attribute named, read back out of the file\'s bytes by the hand-in script. 1 leaves the surface\'s own colour as it is, less is darker (a crease, a hollow, the wrinkled skin over a knuckle), more is paler (the nail\'s plate, the palm\'s side). The lighter files hold theirs under lighter.'),
            'thin': dict({key: tone_of(os.path.join(under, models[key]), right['thin']['attribute']) for key in made if key in models},
                         lighter={tier: {key: tone_of(os.path.join(under, path), right['thin']['attribute']) for key, path in of.items()} for tier, of in lighter.items() if tier in lighter_files},
                         note='How thin the body is under each point of the skin, as each file holds it (the lead\'s note n2500 of Dec 4, 2026, 2:38 PM MT, point 1): one float a point under the attribute named, read back out of the file\'s bytes by the hand-in script. 0 is thick, 1 is thin: the fingers\' edges, the web of the thumb, the ear of the fist. The look\'s skin reads it for the carried light passing through the thin parts. The lighter files hold theirs under lighter, by the tier\'s name.'),
            'hand': {k: right[k] for k in ('vertices', 'triangles', 'boxM', 'handBoxM', 'masks')}, 'bones': [b['name'] for b in right['bones']],
            'skinSheet': skin_sheet(hand, root, under, models, lighter, config),
            'tools': was.get('tools', {})}

def tools_in(tools, root, under, served, config, branch, commit):
    """The things: their files to where hands.build.toolModels names them, their sheets beside them, the folder's table, and what the drawing reads of them."""
    build = config['hands']['build']; models = build.get('toolModels')
    if not models: return {}
    look = json.load(open(os.path.join(root, 'config', 'look.json')))['surfaces']
    known = look['byName']
    rec = json.load(open(os.path.join(tools, 'tools.nodes.json')))
    named = ((config.get('units', {}).get(rec['unit']) or {}).get('build') or {}).get('models')
    if not isinstance(named, str): raise SystemExit('config/showcase.json holds no units.%s.build.models: the unit names the table of its built files there, and the look asks for it by that key' % rec['unit'])
    folders = {os.path.dirname(models[k]) for k in TOOL_FILES}
    if len(folders) != 1: raise SystemExit('hands.build.toolModels names files in more than one folder: %s; the sheets and their table lie in one' % sorted(folders))
    folder = os.path.join(under, folders.pop()); files = {}; things = {}; rows = []
    if os.path.normpath(os.path.dirname(os.path.join(root, named))) != os.path.normpath(folder): raise SystemExit('units.%s.build.models names %s, which does not lie in the folder of the files hands.build.toolModels names (%s)' % (rec['unit'], named, folder))
    table_name = os.path.basename(named)
    for key, name in TOOL_FILES.items():
        files[key] = put(os.path.join(tools, name + '.glb'), os.path.join(under, models[key]))
        seen = read_glb(os.path.join(under, models[key]))
        strange = [m for m in seen['materials'] if m not in known]
        if strange: raise SystemExit('%s wears %s, which config/look.json (surfaces.byName) does not hold: the look draws nothing for a name it does not know' % (name, strange))
        if 'ring' in rec.get(name, {}): seen = dict(seen, ring=rec[name]['ring'])       # the ring of wire a thing hangs by, as tools.py made it: the rig lays its wire in the hook of the forefinger
        things[key] = seen
        rows.append({'thing': key, 'file': os.path.basename(models[key]), 'nodes': seen['nodes'], 'materials': seen['materials'],
                     'triangles': sum(rec[n]['triangles'] for n in seen['nodes']), 'bytes': files[key]['bytes']})
    maps = {}; sheets = {}; path = os.path.join(folder, table_name)
    if os.path.exists(path): maps = {material: row for material, row in json.load(open(path)).get('maps', {}).items() if row.get('of') == OF_HAND}     # the hands' own row stays
    by_file = json.load(open(path)).get('mapsByFile') if os.path.exists(path) else None       # the rows a file has of its own (the smaller sheet of a tier's hands, a hook's none) stay too
    for material, row in rec['maps'].items():
        sheets[row['colour']] = put_sheet(os.path.join(tools, row['colour']), os.path.join(folder, row['colour']))
        row = dict(row, bytes=dict(row.get('bytes', {}), colour=sheets[row['colour']]['bytes']))
        maps[material] = row
    table = {'unit': rec['unit'],
             'note': 'The table of the things the walker\'s hands hold: the files of this folder that pipeline/blender/hands/tools.py wrote on its bake branch (src/hands/model.json names the branch and its commit), and under maps the colour sheet of each material, by the material\'s name, as the look reads sheets (src/world/maps.ts). The two hands lie in this folder too: the row of the sheet of their skin (of: hand) is written by the hand-in of the hands and kept by the hand-in of the things.',
             'frame': 'metres, +y up. The machete: its length along -z (the hand\'s forward), its edge toward -y, its origin at the middle of the grip, where it is held. The sheath: the same axes, its origin at its mouth. The lantern: its origin at its top, where it hangs; its flame is a node of its own in the same file.',
             'parts': rows, 'maps': maps}
    if by_file: table['mapsByFile'] = by_file
    dump(table, os.path.join(folder, table_name))
    dump({'note': 'What the drawing (./built.ts) reads of the built things the hands hold, and nothing else: this file goes onto the page, its record ./model.json does not. Written by the hand-in script from each file\'s own bytes. No path of a file stands here: the paths are the config\'s, hands.build.toolModels.',
          'frameNote': table['frame'] + ' boxM is the box of a file in that frame: its least and its greatest [x, y, z]. flame, where a file has one, names the shape that wears the flame\'s material and gives the middle of its box in that frame: where the thing\'s light is. ring, where a file has one, is the ring of wire the thing hangs by, as the bake made it: how thick its wire is and how wide the ring is outside and inside; it stands in the plane of the file\'s x and y, its top the top of the box.',
          'things': things}, os.path.join(root, 'src', 'hands', 'things.json'))
    return {'branch': branch, 'commit': commit,
            'commands': ['sh pipeline/blender/hands/render-tools.sh <blender 4.5.17> <tools take> --sheets <tools take>/model',
                         'python3 pipeline/blender/hands/handin.py - <tools take>/model <root> <served folder> <branch> <commit>'],
            'files': files, 'sheets': sheets, 'table': dict(facts(os.path.join(folder, table_name)), file=os.path.join(served, os.path.relpath(os.path.join(folder, table_name), under)).replace(os.sep, '/')),
            'record': {k: v for k, v in rec.items() if k != 'unit'}}

MORE_FILES = {'beltHook': 'belt-hook', 'postHook': 'post-hook', 'disc': 'disc', 'idol': 'idol'}       # the key of hands.build.toolModels, and the name tools.py --things more gives the thing's file and its row of the record

MORE_TAKE = {'record': 'more.nodes.json', 'key': 'more', 'commands': ['<blender 4.5.17> -b --python pipeline/blender/hands/tools.py -- --things more --out <take> --sheets <take>', 'python3 pipeline/blender/hands/handin.py - <take> <root> <served folder> <branch> <commit>'],
             'note': 'The things named here (the two hooks, the stone disc, the idol) are of this commit of the bake branch; the machete, the sheath and the lantern stay of the commit named above.'}
STONE_FILES = {'stone': 'stone'}       # the loose stone: the key of hands.build.toolModels, and the name tools.py --things stone gives its file and its row of its record
STONE_TAKE = {'record': 'stone.nodes.json', 'key': 'stone', 'commands': ['<blender 4.5.17> -b --python pipeline/blender/hands/tools.py -- --things stone --config <the config of the tree handed in to> --out <take> --sheets <take>', 'python3 pipeline/blender/hands/handin.py - <take> <root> <served folder> <branch> <commit>'],
              'note': 'The loose stone is of this commit of its own bake branch, cut from the head of the things\' bake branch and never merged into main; the other things stay of the commits named above.'}

def more_in(tools, root, under, served, config, branch, commit, was, kinds=None, take=None):
    """The things beside the three (tools.py --things more: the two hooks, the stone disc, the idol): their files to where
    hands.build.toolModels names them, their rows into the folder's table and into src/hands/things.json. A thing
    the config names no file for is left out, and said. The other things, their sheets and their rows stay as the
    tree has them. Under mapsByFile each file has a row for each material it wears. The belt hook's rows name no sheet,
    so the look draws its own surface on it by the material's name and lays no other thing's sheet on it; the post
    hook's row names the sheet the bake made for it, under its file's name alone, since the lantern's sheet stands
    under that material's name in maps. Where the
    bake made a colour sheet for a material (more.nodes.json, maps: the stone disc's, the idol's), the sheet goes
    into the folder, turned as the look reads it, and its row stands under maps and under the file's own name.
    kinds and take, where given, name another such take in the place of these four: the loose stone's (STONE_FILES, STONE_TAKE), a file and a record
    of its own, so that these four, their sheets and their rows stay as the tree has them when the stone comes in."""
    kinds = kinds or MORE_FILES; take = take or MORE_TAKE
    models = config['hands']['build'].get('toolModels') or {}
    given = {k: name for k, name in kinds.items() if k in models}
    for k in kinds:
        if k not in given: print('hands.build.toolModels names no file for %s: left out' % k)
    if not given: raise SystemExit('hands.build.toolModels names no file for any of %s' % list(kinds))
    if not was.get('table'): raise SystemExit('the things are not handed in yet: these go into their table')
    known = json.load(open(os.path.join(root, 'config', 'look.json')))['surfaces']['byName']
    rec = json.load(open(os.path.join(tools, take['record'])))
    table_path = os.path.join(root, was['table']['file']); table = json.load(open(table_path))
    things_path = os.path.join(root, 'src', 'hands', 'things.json'); things = json.load(open(things_path))
    files = dict(was['files']); record = dict(was['record']); by_file = dict(table.get('mapsByFile', {}))
    made = rec.get('maps', {}); sheets = dict(was.get('sheets', {})); folder = os.path.dirname(table_path)
    for material in [m for m, row in table['maps'].items() if row.get('of') in kinds]:       # the sheets these things had before go: each take brings its own
        for k in ('colour', 'height'): sheets.pop(table['maps'][material].get(k), None)
        del table['maps'][material]
    rows = [row for row in table['parts'] if row['thing'] not in kinds]
    for key in kinds:
        for row in by_file.get(os.path.basename(models.get(key, kinds[key] + '.glb')), {}).values(): sheets.pop(row.get('colour'), None); sheets.pop(row.get('height'), None)       # a sheet a file had of its own goes with its row
        things['things'].pop(key, None); files.pop(key, None); record.pop(kinds[key], None); by_file.pop(os.path.basename(models.get(key, kinds[key] + '.glb')), None)
    for key, name in given.items():
        dst = os.path.join(under, models[key])
        if os.path.dirname(dst) != os.path.dirname(table_path): raise SystemExit('%s does not lie in the folder of the table %s' % (models[key], was['table']['file']))
        files[key] = put(os.path.join(tools, name + '.glb'), dst); seen = read_glb(dst)
        strange = [m for m in seen['materials'] if m not in known]
        if strange: raise SystemExit('%s wears %s, which config/look.json (surfaces.byName) does not hold: the look draws nothing for a name it does not know' % (name, strange))
        things['things'][key] = seen; record[name] = rec[name]
        rows.append({'thing': key, 'file': os.path.basename(models[key]), 'nodes': seen['nodes'], 'materials': seen['materials'], 'triangles': sum(rec[n]['triangles'] for n in seen['nodes']), 'bytes': files[key]['bytes']})
        own = {}
        for m in seen['materials']:
            if m in made:
                row = made[m]; sheets[row['colour']] = put_sheet(os.path.join(tools, row['colour']), os.path.join(folder, row['colour']))
                if row.get('height'): sheets[row['height']] = put_sheet(os.path.join(tools, row['height']), os.path.join(folder, row['height']), grey=True)       # the height sheet, where the bake made one: beside the colour, under the same row
                if m not in table['maps']: table['maps'][m] = dict(row, bytes=dict(row.get('bytes', {}), **{k: sheets[row[k]]['bytes'] for k in ('colour', 'height') if row.get(k)}), of=key)       # a name another thing's sheet stands under keeps that sheet: this one stands under the file's own name alone
                own[m] = dict({k: row[k] for k in ('colour', 'height') if row.get(k)}, sizePx=row['sizePx'], bytes={k: sheets[row[k]]['bytes'] for k in ('colour', 'height') if row.get(k)}, of=key)
            else: own[m] = {'of': key}
        by_file[os.path.basename(models[key])] = own
    table['parts'] = rows; table['mapsByFile'] = by_file
    dump(table, table_path); dump(things, things_path)
    return dict(was, files=files, sheets=sheets, record=record, table=dict(facts(table_path), file=was['table']['file']),
                **{take['key']: {'branch': branch, 'commit': commit, 'things': list(given), 'commands': take['commands'], 'note': take['note']}})

def main(hand, tools, root, served, branch, commit):
    hand = None if hand == '-' else hand; tools = None if tools == '-' else tools
    config = json.load(open(os.path.join(root, 'config', 'showcase.json'))); under = os.path.join(root, served)
    path = os.path.join(root, 'src', 'hands', 'model.json'); was = json.load(open(path)) if os.path.exists(path) else {}
    record = hand_in(hand, root, under, config['hands']['build']['models'], config['hands']['build'].get('lighterModels', {}), branch, commit, was, config) if hand else was
    if not record: raise SystemExit('no record of the hands stands at %s, and no take of the hand was given' % path)
    record['note'] = NOTE
    if tools and os.path.exists(os.path.join(tools, STONE_TAKE['record'])): record['tools'] = more_in(tools, root, under, served, config, branch, commit, record.get('tools', {}), STONE_FILES, STONE_TAKE)       # the loose stone's take: a record of its own
    elif tools and os.path.exists(os.path.join(tools, MORE_TAKE['record'])): record['tools'] = more_in(tools, root, under, served, config, branch, commit, record.get('tools', {}))
    elif tools: record['tools'] = tools_in(tools, root, under, served, config, branch, commit)
    elif record.get('tools', {}).get('table'):       # the table as it lies now, with the hands' row in it
        record['tools']['table'].update(facts(os.path.join(root, record['tools']['table']['file'])))
    dump(record, path)
    print('HANDIN', json.dumps({'files': record['files'], 'lighter': record.get('lighter', {}), 'skinSheet': record.get('skinSheet', {}), 'tools': {k: record['tools'].get(k) for k in ('files', 'sheets', 'table')} if record.get('tools') else {}}))

main(*sys.argv[1:7])
