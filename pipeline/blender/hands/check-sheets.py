"""Checks the sheets of the tools against the files that wear them, with no Blender (plain Python):
    python3 pipeline/blender/hands/check-sheets.py <folder of the model files and their sheets>
For every model file of the folder's record (tools.nodes.json): every face of a material that carries wear has its
own place in the sheet (TEXCOORD_0 of every point, read from the file's own bytes, inside one tile), and that material
has a row under `maps`. For every row: the name is a plain file name of the folder, the file is a PNG, square, of the
side the record says and of the side tools.json asks for, 8 bits a channel, and of the bytes the record says. No file
is larger than tools.json allows for a file that is handed in. Prints one line of what it measured; ends with 1 and
the faults where one is found."""
import json, os, re, struct, sys

HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, 'tools.json')))
S = T['sheets']
PLAIN = re.compile(S['plainName'])

def model(path):
    """The JSON and the bytes of a .glb file."""
    raw = open(path, 'rb').read(); magic, _, total = struct.unpack_from('<4sII', raw, 0)
    if magic != b'glTF' or total != len(raw): raise ValueError(path + ' is no whole .glb file')
    at = struct.calcsize('<4sII'); doc = None; blob = b''
    while at < total:
        size, kind = struct.unpack_from('<I4s', raw, at); at += struct.calcsize('<I4s'); body = raw[at:at + size]; at += size
        if kind == b'JSON': doc = json.loads(body)
        elif kind.startswith(b'BIN'): blob = body
    return doc, blob

def places(doc, blob, index):
    """Every pair of an accessor of two floats, read from the bytes."""
    a = doc['accessors'][index]; v = doc['bufferViews'][a['bufferView']]; pair = struct.Struct('<2f')
    start = v.get('byteOffset', 0) + a.get('byteOffset', 0); step = v.get('byteStride', pair.size)
    return [pair.unpack_from(blob, start + i * step) for i in range(a['count'])]

def png(path):
    """Side, side, bits a channel and kind of colour of a PNG, from its first block."""
    head = open(path, 'rb').read(struct.calcsize('>8sI4sIIBB'))
    mark, _, name, wide, high, bits, kind = struct.unpack('>8sI4sIIBB', head)
    if mark != b'\x89PNG\r\n\x1a\n' or name != b'IHDR': raise ValueError(path + ' is no PNG')
    return wide, high, bits, kind

def main(folder):
    faults = []; record = json.load(open(os.path.join(folder, S['record']))); maps = record.get('maps', {})
    flat = {T['materials'][k] for k, s in T['swatches'].items() if isinstance(s, dict) and (s.get('glass') or s.get('glow'))}
    name_of = {v: k for k, v in T['materials'].items()}
    seen = {}; most = S['handInMostBytes']; sizes = {}
    for file in sorted(f for f in os.listdir(folder) if f.endswith('.glb')):
        path = os.path.join(folder, file); sizes[file] = os.path.getsize(path); doc, blob = model(path)
        for mesh in doc['meshes']:
            for prim in mesh['primitives']:
                material = doc['materials'][prim['material']]['name']
                if material in flat: continue
                if material not in maps: faults.append(f'{file}: "{material}" has no row under maps'); continue
                if 'TEXCOORD_0' not in prim['attributes']: faults.append(f'{file}: faces of "{material}" have no place in a sheet'); continue
                uv = places(doc, blob, prim['attributes']['TEXCOORD_0'])
                lo = [min(p[i] for p in uv) for i in (0, 1)]; hi = [max(p[i] for p in uv) for i in (0, 1)]
                was = seen.setdefault(material, [lo, hi, 0]); was[0] = [min(a, b) for a, b in zip(was[0], lo)]; was[1] = [max(a, b) for a, b in zip(was[1], hi)]; was[2] += len(uv)
                if min(lo) < 0 or max(hi) > 1: faults.append(f'{file}: a place of "{material}" leaves the tile: {lo} to {hi}')
    for material, row in maps.items():
        if material not in seen: faults.append(f'maps names "{material}", and no face of a model file wears it')
        file = row.get('colour')
        if not isinstance(file, str) or not PLAIN.match(file): faults.append(f'"{material}": {file!r} is no plain file name of the folder'); continue
        path = os.path.join(folder, file)
        if not os.path.exists(path): faults.append(f'"{material}": the sheet {file} is not there'); continue
        sizes[file] = os.path.getsize(path); wide, high, bits, kind = png(path)
        asked = S['px'].get(name_of.get(material), S['px']['default'])
        if wide != high or wide != row['sizePx'] or wide != asked: faults.append(f'"{material}": {file} is {wide} by {high}; the record says {row["sizePx"]}, tools.json asks {asked}')
        if bits != S['bitsAChannel']: faults.append(f'"{material}": {file} has {bits} bits a channel')
        if sizes[file] != row['bytes']['colour']: faults.append(f'"{material}": {file} has {sizes[file]} bytes; the record says {row["bytes"]["colour"]}')
    for file, size in sizes.items():
        if size > most: faults.append(f'{file} has {size} bytes, more than {most}')
    print('SHEETS ' + json.dumps({'folder': folder, 'files': len(sizes), 'bytes': sum(sizes.values()), 'largest': max(sizes.items(), key=lambda kv: kv[1]),
                                  'places': {k: {'from': [round(x, 4) for x in v[0]], 'to': [round(x, 4) for x in v[1]], 'points': v[2]} for k, v in seen.items()}, 'faults': faults}))
    return 1 if faults else 0

if __name__ == '__main__':
    sys.exit(main(sys.argv[1]))
