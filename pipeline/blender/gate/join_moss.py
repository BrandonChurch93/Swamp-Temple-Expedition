"""The gate's hanging moss with the moss of new limbs joined to it (take 158; WRITTEN, NOT RUN: reword as it stands after the run).

The gate's moss as it is laid is not the bake's file: it is the bake's file of long ago, narrowed by narrow_moss.py
(takes 136 to 149). narrow_moss.py draws its numbers for all tresses of a file at once, so a file with more tresses in
it would come out with every old tress changed. This step keeps the old ones as they lie, in two moves:

  python3 pipeline/blender/gate/join_moss.py tail <moss of a bake without the new limbs> <moss of the bake with them> <tail.glb>
      writes the new tresses alone: the tresses the second file has after those of the first. Asserted: the second
      file begins with the first, list by list and number by number, so nothing but the new tresses differs.
  python3 pipeline/blender/gate/narrow_moss.py <tail.glb> <tail-narrowed.glb> <tree>
      the step as it stands, on the new tresses alone.
  python3 pipeline/blender/gate/join_moss.py join <the moss as it lies> <tail-narrowed.glb> <hanging-moss.glb>
      the lists of the second file after the lists of the first; no number of the first file changes.

The moss as it lies is made by narrow_moss.py from the file of the commit before the first narrowing, never from an
output of this step: joined twice, the new tresses would hang twice. No bpy: the files are read and written as binary
glTF by hand, as narrow_moss.py does. No point of world/layout.json is read or moved.
"""
import copy, json, os, struct, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SHAPES = json.load(open(os.path.join(HERE, 'shapes.json'), encoding='utf8'))
MOSS = SHAPES['moss']['material']; ROWS = SHAPES['moss']['tressRows'] + 1; PER = 2 * ROWS
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1'}
WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
NAMES = ('POSITION', 'NORMAL', 'TEXCOORD_0', 'TANGENT', 'COLOR_0')

def read(path):
    """A file of moss: its header, its one list of triangles, the five lists of its points and the triangles' corners."""
    b = open(path, 'rb').read(); assert b[:4] == b'glTF' and struct.unpack('<I', b[8:12])[0] == len(b), path
    n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    assert len(g['buffers']) == 1 and 'images' not in g, 'one buffer and no picture inside is read'
    prims = [pr for mesh in g['meshes'] for pr in mesh['primitives']]
    assert len(prims) == 1 and g['materials'][prims[0]['material']]['name'] == MOSS, 'one list of triangles, and it wears ' + MOSS
    pr = prims[0]; assert set(pr['attributes']) == set(NAMES), list(pr['attributes']); assert len(g['accessors']) == len(NAMES) + 1, len(g['accessors'])
    def arr(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; k = WIDE[a['type']]; assert v.get('byteStride') in (None, 0)
        return np.array(np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k))
    lists = {name: arr(pr['attributes'][name]) for name in NAMES}; I = arr(pr['indices']).reshape(-1, 3).astype(np.int64)
    assert len(lists['POSITION']) % PER == 0 and all(len(lists[name]) == len(lists['POSITION']) for name in NAMES), 'the points are not whole tresses'
    assert (I // PER == (I // PER)[:, :1]).all(), 'a triangle joins two tresses'
    return g, pr, lists, I

def write(g, pr, lists, I, out):
    """The file again, as narrow_moss.py writes it: every list in the file's order, each in a stretch of its own."""
    acc = g['accessors']; target = [g['bufferViews'][a['bufferView']].get('target') for a in acc]; points = int(len(lists['POSITION']))
    data = {pr['attributes'][name]: lists[name] for name in NAMES}
    for name in NAMES: acc[pr['attributes'][name]]['count'] = points
    pa = acc[pr['attributes']['POSITION']]; pa['min'] = [float(v) for v in lists['POSITION'].min(axis=0)]; pa['max'] = [float(v) for v in lists['POSITION'].max(axis=0)]
    ia = acc[pr['indices']]; ia['componentType'] = 5123 if points <= 65535 else 5125
    data[pr['indices']] = I.astype(KIND[ia['componentType']]).reshape(-1, 1); ia['count'] = int(I.size)
    blob = bytearray(); views = []
    for i, a in enumerate(acc):
        while len(blob) % 4: blob.append(0)
        raw = np.ascontiguousarray(data[i]).tobytes(); view = {'buffer': 0, 'byteLength': len(raw), 'byteOffset': len(blob)}
        if target[i] is not None: view['target'] = target[i]
        views.append(view); blob.extend(raw); a['bufferView'] = i; a.pop('byteOffset', None)
    while len(blob) % 4: blob.append(0)
    g['bufferViews'] = views; g['buffers'][0]['byteLength'] = len(blob)
    js = json.dumps(g, separators=(',', ':')).encode('utf8'); js += b' ' * (-len(js) % 4)
    total = 12 + 8 + len(js) + 8 + len(blob)
    open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, total) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(blob)) + b'BIN\0' + bytes(blob))
    return total

def r3(v): return round(float(v), 3)

def tail(without, with_, out):
    ga, pra, A, IA = read(without); gb, prb, Bl, IB = read(with_); na = len(A['POSITION']); nb = len(Bl['POSITION'])
    assert nb > na, 'the second file holds no more tresses than the first'
    for name in NAMES:
        assert A[name].dtype == Bl[name].dtype and np.array_equal(Bl[name][:na], A[name]), 'the second file does not begin with the first: ' + name
    new = (IB // PER)[:, 0] >= na // PER
    assert np.array_equal(IB[~new], IA), 'the triangles of the old tresses are not those of the first file'
    lists = {name: np.ascontiguousarray(Bl[name][na:]) for name in NAMES}; I = IB[new] - na
    count = (nb - na) // PER; assert len(I) == count * (ROWS - 1) * 2 and I.min() == 0 and I.max() == nb - na - 1, (len(I), count)
    total = write(copy.deepcopy(gb), prb, lists, I, out); P = lists['POSITION'].astype(np.float64).reshape(count, ROWS, 2, 3)
    uv = lambda L: {tuple(np.round([t[:, 0].min(), t[:, 0].max(), t[:, 1].min(), t[:, 1].max()], 5)) for t in L['TEXCOORD_0'].astype(np.float64).reshape(-1, PER, 2)}
    print('TAIL', json.dumps({'tressesBefore': na // PER, 'tressesNew': count, 'bytes': total, 'topsM': [r3(P[:, 0, :, 1].min()), r3(P[:, 0, :, 1].max())], 'lowestM': r3(P[..., 1].min()),
                              'longM': [r3((P[:, 0, 0, 1] - P[:, -1, 0, 1]).min()), r3((P[:, 0, 0, 1] - P[:, -1, 0, 1]).max())], 'cardsOfTheSheetUsedByOld': len(uv(A)), 'newCardsNotAmongThem': len(uv(lists) - uv(A))}))

def join(lies, more, out):
    ga, pra, A, IA = read(lies); gb, prb, Bl, IB = read(more); na = len(A['POSITION'])
    for name in NAMES: assert A[name].dtype == Bl[name].dtype and A[name].shape[1] == Bl[name].shape[1], 'the two files keep ' + name + ' unlike'
    lists = {name: np.ascontiguousarray(np.concatenate([A[name], Bl[name]], axis=0)) for name in NAMES}; I = np.concatenate([IA, IB + na], axis=0)
    total = write(copy.deepcopy(ga), pra, lists, I, out)
    g2, pr2, C, IC = read(out)
    for name in NAMES: assert np.array_equal(C[name][:na], A[name]) and np.array_equal(C[name][na:], Bl[name]), 'the written file does not hold both: ' + name
    assert np.array_equal(IC[:len(IA)], IA) and np.array_equal(IC[len(IA):], IB + na)
    P = lists['POSITION'].astype(np.float64)
    print('JOINED', json.dumps({'pointsBefore': na, 'pointsNow': int(len(P)), 'trianglesBefore': int(len(IA)), 'trianglesMore': int(len(IB)), 'trianglesNow': int(len(I)), 'bytes': total,
                                'highestBeforeM': r3(A['POSITION'][:, 1].max()), 'highestNowM': r3(P[:, 1].max()), 'lowestBeforeM': r3(A['POSITION'][:, 1].min()), 'lowestNowM': r3(P[:, 1].min())}))

if __name__ == '__main__':
    {'tail': tail, 'join': join}[sys.argv[1]](*sys.argv[2:5])
