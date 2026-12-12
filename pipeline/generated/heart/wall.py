"""Writes the chamber wall of the heart by code from its made files (RECIPE.md beside this file).

    python3 pipeline/generated/heart/wall.py            writes the files of both sets and their tables' rows
    python3 pipeline/generated/heart/wall.py --check    writes nothing; says what it would change

For every file of a chamber wall's run, and for the dressing the params name: the stone that the file calls
`from` is called `surface`, the heart wall's own row of config/look.json. For the runs that carry a relief of
ripple rings: the look's masks (COLOR_0 of the file: red where moss gathers, green where wet gathers, blue how
open the skin is; src/core/draw.ts) are set in the rings' cuts. No point, no normal and no triangle changes.
A second run writes the same bytes. No number is this script's own: they come from wall.params.json, the
places from world/layout.json. It opens no picture.
"""
import hashlib, json, os, re, struct, sys
import numpy as np
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
PAR = json.load(open(os.path.join(HERE, 'wall.params.json'), encoding='utf8'))
LAYOUT = json.load(open(os.path.join(ROOT, 'world', 'layout.json'), encoding='utf8'))
CHECK = '--check' in sys.argv
TYPES = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
COUNT = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def read_glb(path):
    data = open(path, 'rb').read()
    if data[:4] != b'glTF' or struct.unpack('<I', data[4:8])[0] != 2:
        raise SystemExit(f'{path} is no binary glTF 2.')
    n = struct.unpack('<I', data[12:16])[0]
    doc = json.loads(data[20:20 + n])
    at = 20 + n
    m = struct.unpack('<I', data[at:at + 4])[0]
    if data[at + 4:at + 8] != b'BIN\x00':
        raise SystemExit(f'{path} has no binary part after its JSON.')
    return doc, bytearray(data[at + 8:at + 8 + m])


def glb_bytes(doc, binary):
    text = json.dumps(doc, separators=(',', ':'), ensure_ascii=False).encode('utf8')
    text += b' ' * ((4 - len(text) % 4) % 4)
    body = bytes(binary) + b'\x00' * ((4 - len(binary) % 4) % 4)
    return b'glTF' + struct.pack('<II', 2, 28 + len(text) + len(body)) + struct.pack('<I', len(text)) + b'JSON' + text + struct.pack('<I', len(body)) + b'BIN\x00' + body


def view(doc, binary, index):
    """An accessor of the file as an array that writes through to the file's bytes."""
    a = doc['accessors'][index]
    v = doc['bufferViews'][a['bufferView']]
    kind = np.dtype(TYPES[a['componentType']]).newbyteorder('<')
    n = COUNT[a['type']]
    return np.ndarray((a['count'], n), dtype=kind, buffer=binary, offset=v.get('byteOffset', 0) + a.get('byteOffset', 0), strides=(v.get('byteStride') or kind.itemsize * n, kind.itemsize))


def smooth(lo, hi, x):
    t = np.clip((x - lo) / (hi - lo), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


AREA = next(a for a in LAYOUT['areas'] if any(re.match(PAR['wall'], s.get('name', '')) for s in a.get('solids', [])))
WALLS = {int(re.match(PAR['wall'], s['name']).group(1)): s for s in AREA['solids'] if re.match(PAR['wall'], s['name'])}
MIDDLE = [sum(s['centre'][axis] for s in WALLS.values()) / len(WALLS) for axis in (0, 2)]
FLOOR = AREA['floor_y']


def cut_of(run, points):
    """How far each point of a run lies in a cut of its relief, 0 to 1: its depth under the face's own level near it."""
    r = PAR['rings']
    t = -np.radians(run.get('turn_y_deg', 0))
    back = lambda x, z: (x * np.cos(t) + z * np.sin(t), -x * np.sin(t) + z * np.cos(t))
    inward = np.sign(back(MIDDLE[0] - run['centre'][0], MIDDLE[1] - run['centre'][2])[1])
    along, thick = back(points[:, 0].astype(np.float64) - run['centre'][0], points[:, 2].astype(np.float64) - run['centre'][2])
    up = points[:, 1].astype(np.float64) - (FLOOR + r['centreOverFloorM'])
    depth = run['size'][2] / 2 - thick * inward
    skin = (depth >= r['skinM'][0]) & (depth <= r['skinM'][1])
    reach = r['rings'] * r['pitchM']
    out = np.zeros(len(points))
    if not skin.any():
        return out
    flat = np.stack([along[skin], up[skin]], axis=1)
    tree = cKDTree(flat)
    level = np.array([depth[skin][near].min() for near in tree.query_ball_point(flat, r['nearM'])])
    inside = smooth(reach + r['pitchM'] / 2, reach, np.hypot(flat[:, 0], flat[:, 1]))
    out[skin] = smooth(r['cutM'][0], r['cutM'][1], depth[skin] - level) * inside
    return out


def remake(path, solid_run):
    """The file's new bytes: the stone's name, and for a run with a relief the masks in its cuts."""
    doc, binary = read_glb(path)
    said = {'renamed': 0, 'points': 0, 'cut': 0}
    for material in doc.get('materials', []):
        if material.get('name') == PAR['from']:
            material['name'] = PAR['surface']
            said['renamed'] += 1
    if solid_run is not None and solid_run in PAR['rings']['runs']:
        r = PAR['rings']
        for mesh in doc['meshes']:
            for prim in mesh['primitives']:
                if doc['materials'][prim['material']]['name'] != PAR['surface']:
                    continue
                points = view(doc, binary, prim['attributes']['POSITION'])
                colour = view(doc, binary, prim['attributes']['COLOR_0'])
                top = float(np.iinfo(colour.dtype).max) if colour.dtype.kind == 'u' else 1.0
                cut = cut_of(WALLS[solid_run], np.array(points))
                was = colour.astype(np.float64) / top
                new = was.copy()
                new[:, 0] = np.maximum(was[:, 0], cut * r['moss01'])
                new[:, 1] = np.maximum(was[:, 1], cut * r['wet01'])
                new[:, 2] = np.minimum(was[:, 2], 1.0 - cut * (1.0 - r['open01']))
                colour[:, :3] = (np.round(new[:, :3] * top) if colour.dtype.kind == 'u' else new[:, :3]).astype(colour.dtype)
                said['points'] += len(points)
                said['cut'] += int((cut > 0.5).sum())
    return glb_bytes(doc, binary), said


for table_path in PAR['sets']:
    table_file = os.path.join(ROOT, table_path)
    text = open(table_file, encoding='utf8').read()
    table = json.loads(text)
    if json.dumps(table, indent=1, ensure_ascii=False) != text:
        raise SystemExit(f'{table_path} is not written as this script writes a table (one space a step); nothing is written.')
    unit = table['unit']
    names = {f"{unit}.{re.sub('[^a-z0-9]+', '-', s['name'].lower()).strip('-')}": k for k, s in WALLS.items()}
    dressing = {d['part'] for d in table.get('dressing', []) if d['name'] in PAR['dressing']}
    changed = 0
    for row in table['parts']:
        if row['part'] not in names and row['part'] not in dressing:
            continue
        path = os.path.join(os.path.dirname(table_file), row['file'])
        data, said = remake(path, names.get(row['part']))
        new = {'materials': sorted(PAR['surface'] if m == PAR['from'] else m for m in row['materials']) if said['renamed'] else row['materials'], 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
        same = new['sha256'] == row['sha256']
        print(f"{table_path}: {row['file']}: {'the same bytes' if same else 'new bytes'}; stone renamed {said['renamed']}; points {said['points']}, in a cut {said['cut']}")
        if same:
            continue
        changed += 1
        if CHECK:
            continue
        open(path, 'wb').write(data)
        row.update(new)
    if changed and not CHECK:
        open(table_file, 'w', encoding='utf8').write(json.dumps(table, indent=1, ensure_ascii=False))
    print(f"{table_path}: {changed} file(s) {'would change' if CHECK else 'written'}")
