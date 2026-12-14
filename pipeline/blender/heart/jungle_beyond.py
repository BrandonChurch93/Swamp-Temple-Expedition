"""The misty jungle beyond the heart's wall: one made file of the heart's unit, by script, and its table.

Run from the root of the repo (no Blender: Python 3 with numpy):

    python3 -B pipeline/blender/heart/jungle_beyond.py

It reads world/layout.json (the heart's area, its wall's runs, the boxes of the temple's rooms in front of it) and
the numbers beside it (jungle_beyond.json), and writes public/models/heart/beyond/<file> and
public/models/heart/beyond/models.json. Nothing is random beyond the seed of the numbers; no clock is read; a
second run writes the same bytes (the recipe says how that is checked).

What it makes: trunks in three rings round the round chamber, outside its wall (giant buttressed ones nearest, thin
ones far), each with a crown at its top and leafy sprays on its side, and small trees under them whose crowns
stand at the heights the eye sees over the wall's top. A near crown is leaf cards; a farther one is one soft
lumpy shape under fewer cards, and from the numbers' `mass.paleFromM` on that shape wears the pale surface. A
crown leans out from the court: no point stands nearer the wall's middle than the wall's outer face and the
numbers' `clearOfWallM`. A tree that would stand in the line of one of the openings for the light (the giant
tree's table, `lightGaps`), on the side the light comes from, is not stood at all, and the run stops if a point
stands in such a line. Each point carries the maker's tone (`_TONE`, one float a point, which the look lays onto
the surface's own colour), higher with the distance from the wall's middle, so that the far trunks and crowns
stand pale. The surfaces are the look's own by name (the numbers' `surfaces`); no sheet is made.
No point and no solid of the layout moves; the file is no thing of the layout.
"""
import hashlib
import json
import math
import os
import random
import struct

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
OUT = os.path.join(ROOT, 'public', 'models', 'heart', 'beyond')


def centre_of_wall(area, word):
    """The middle of the round wall and its outer radius, from the wall's runs as the layout has them."""
    runs = [s for s in area['solids'] if s['name'].startswith(word)]
    cx = sum(s['centre'][0] for s in runs) / len(runs)
    cz = sum(s['centre'][2] for s in runs) / len(runs)
    # The chamber is round and its runs do not close (the way in): the middle is the point all runs are equally far from.
    A = np.array([[2 * s['centre'][0], 2 * s['centre'][2], 1.0] for s in runs])
    b = np.array([s['centre'][0] ** 2 + s['centre'][2] ** 2 for s in runs])
    sol = np.linalg.lstsq(A, b, rcond=None)[0]
    cx, cz = float(sol[0]), float(sol[1])
    r = max(math.hypot(s['centre'][0] - cx, s['centre'][2] - cz) + s['size'][2] / 2 for s in runs)
    top = max(s['centre'][1] + s['size'][1] / 2 for s in runs)
    return cx, cz, r, top


class Mesh:
    def __init__(self):
        self.P, self.N, self.UV, self.T, self.tone, self.idx = [], [], [], [], [], []
        self.n = 0

    def add(self, P, N, UV, T, tone, idx):
        self.P.append(P); self.N.append(N); self.UV.append(UV); self.T.append(T)
        self.tone.append(np.full(len(P), tone, dtype=np.float32) if np.isscalar(tone) else tone)
        self.idx.append(np.asarray(idx, dtype=np.uint32) + self.n)
        self.n += len(P)

    def take(self, other):
        """Another mesh's shapes, laid after this one's."""
        base = 0
        for P, N, UV, T, tone, idx in zip(other.P, other.N, other.UV, other.T, other.tone, other.idx):
            self.add(P, N, UV, T, tone, idx - base)
            base += len(P)

    def arrays(self):
        f = lambda parts, w: np.concatenate(parts).astype(np.float32).reshape(-1, w) if w > 1 else np.concatenate(parts).astype(np.float32)
        return f(self.P, 3), f(self.N, 3), f(self.UV, 2), f(self.T, 4), f(self.tone, 1), np.concatenate(self.idx).astype(np.uint32)


def trunk(mesh, rng, x, z, foot, height, radius, sides, buttress, tone):
    """One trunk: a tube of rings from its foot to its top, thinner upward, leaning a little, wider at the foot in lobes where it is buttressed."""
    rings = max(5, int(round(height / 3.0)) + 3)
    lean = (rng.uniform(-0.035, 0.035), rng.uniform(-0.035, 0.035))
    sway = (rng.uniform(0, 6.28), rng.uniform(0.05, 0.25), rng.uniform(0.06, 0.14))
    lobes = rng.choice((4, 5, 6))
    phase = rng.uniform(0, 6.28)
    # More rings low, where a buttress swells.
    ts = [(i / (rings - 1)) ** 1.6 for i in range(rings)]
    P = np.zeros((rings, sides + 1, 3)); N = np.zeros_like(P); UV = np.zeros((rings, sides + 1, 2))
    for i, t in enumerate(ts):
        y = t * height
        cx = x + lean[0] * y + sway[1] * math.sin(sway[0] + sway[2] * y)
        cz = z + lean[1] * y + sway[1] * math.cos(1.7 * sway[0] + sway[2] * y)
        r = radius * (1.0 - 0.6 * t)
        swell = buttress * math.exp(-y / (2.2 * radius + 0.8))
        for j in range(sides + 1):
            a = 2 * math.pi * (j % sides) / sides
            rr = r * (1.0 + swell * (1.1 + 0.9 * math.cos(lobes * a + phase)))
            P[i, j] = (cx + rr * math.cos(a), foot + y, cz + rr * math.sin(a))
            N[i, j] = (math.cos(a), 0.0, math.sin(a))
            UV[i, j] = (j / sides * 2 * math.pi * radius, y)
    idx = []
    w = sides + 1
    for i in range(rings - 1):
        for j in range(sides):
            a, b, c, d = i * w + j, i * w + j + 1, (i + 1) * w + j, (i + 1) * w + j + 1
            idx += [a, c, b, b, c, d]
    T = np.tile(np.array([0.0, 1.0, 0.0, 1.0]), (rings * w, 1))
    mesh.add(P.reshape(-1, 3), N.reshape(-1, 3), UV.reshape(-1, 2), T, tone, idx)
    top_y = foot + height
    return (x + lean[0] * height + sway[1] * math.sin(sway[0] + sway[2] * height), top_y, z + lean[1] * height + sway[1] * math.cos(1.7 * sway[0] + sway[2] * height))


def crown(mesh, rng, at, radius, cards, card, tone, round01, vary01):
    """One crown: leaf cards in a flattened ball round the trunk's top, each a quad, its normal turned toward the ball's own outward way so that the crown reads as one soft mass."""
    c = np.array(at)
    P = np.zeros((cards, 4, 3)); N = np.zeros((cards, 4, 3)); T = np.zeros((cards, 4, 4)); tones = np.zeros((cards, 4))
    for k in range(cards):
        # A place in the ball, more of them near its skin.
        while True:
            v = np.array([rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-1, 1)])
            d = np.linalg.norm(v)
            if 0.05 < d <= 1.0:
                break
        v = v / d * (d ** 0.45)
        out = v / np.linalg.norm(v)
        p = c + radius * np.array([v[0], 0.62 * v[1], v[2]])
        # The card's own two ways: any two, at right angles.
        a = np.array([rng.uniform(-1, 1), rng.uniform(-0.6, 0.6), rng.uniform(-1, 1)]); a /= np.linalg.norm(a)
        b = np.cross(a, np.array([rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-1, 1)])); b /= np.linalg.norm(b)
        s = card * rng.uniform(0.7, 1.3)
        n = np.cross(a, b)
        if np.dot(n, out) < 0:
            n = -n
        n = (1 - round01) * n + round01 * out; n /= np.linalg.norm(n)
        # A leaf's outline: a lozenge, longer one way.
        P[k] = (p - a * s, p - b * s * 0.55, p + a * s, p + b * s * 0.55)
        N[k] = n
        T[k] = (a[0], a[1], a[2], 1.0)
        tones[k] = tone * rng.uniform(1 - vary01, 1 + vary01)
    UV = np.tile(np.array([[0.0, 0.5], [0.5, 0.0], [1.0, 0.5], [0.5, 1.0]]), (cards, 1))
    idx = []
    for k in range(cards):
        idx += [4 * k, 4 * k + 1, 4 * k + 2, 4 * k, 4 * k + 2, 4 * k + 3]
    mesh.add(P.reshape(-1, 3), N.reshape(-1, 3), UV, T.reshape(-1, 4), tones.reshape(-1).astype(np.float32), idx)


def mass(mesh, rng, at, radius, rings, sides, lump01, tone, vary01):
    """One soft lumpy shape for a far crown: a flattened ball of rings, swollen in lumps, its normals its own outward ways so that it is lit as one mass."""
    c = np.array(at)
    lumps = [(np.array([rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-1, 1)]), rng.uniform(2.0, 4.5), rng.uniform(0, 6.28)) for _ in range(5)]
    P = np.zeros((rings + 1, sides + 1, 3)); N = np.zeros_like(P); UV = np.zeros((rings + 1, sides + 1, 2)); tones = np.zeros((rings + 1, sides + 1))
    for i in range(rings + 1):
        lat = math.pi * i / rings
        for j in range(sides + 1):
            lon = 2 * math.pi * (j % sides) / sides
            d = np.array([math.sin(lat) * math.cos(lon), math.cos(lat), math.sin(lat) * math.sin(lon)])
            swell = 1.0 + lump01 * sum(math.sin(f * float(np.dot(d, v)) + ph) for v, f, ph in lumps) / 2.2
            P[i, j] = c + radius * swell * np.array([d[0], 0.62 * d[1], d[2]])
            N[i, j] = d
            UV[i, j] = (j / sides, i / rings)
            tones[i, j] = tones[i, 0] if j == sides else tone * rng.uniform(1 - vary01, 1 + vary01)
    idx = []
    w = sides + 1
    for i in range(rings):
        for j in range(sides):
            a, b, cc, dd = i * w + j, i * w + j + 1, (i + 1) * w + j, (i + 1) * w + j + 1
            idx += [a, b, cc, b, dd, cc]
    T = np.tile(np.array([1.0, 0.0, 0.0, 1.0]), ((rings + 1) * w, 1))
    mesh.add(P.reshape(-1, 3), N.reshape(-1, 3), UV.reshape(-1, 2), T, tones.reshape(-1).astype(np.float32), idx)


def write_glb(path, part, meshes):
    """A binary glTF 2.0 file: one node and one mesh for each surface, named as the heart's other files name theirs."""
    doc = {'asset': {'generator': 'pipeline/blender/heart/jungle_beyond.py', 'version': '2.0'}, 'scene': 0, 'scenes': [{'name': 'Scene', 'nodes': list(range(len(meshes)))}],
           'nodes': [], 'materials': [], 'meshes': [], 'accessors': [], 'bufferViews': [], 'buffers': []}
    blob = bytearray()

    def view(data, target):
        while len(blob) % 4:
            blob.append(0)
        doc['bufferViews'].append({'buffer': 0, 'byteLength': len(data), 'byteOffset': len(blob), 'target': target})
        blob.extend(data)
        return len(doc['bufferViews']) - 1

    def accessor(arr, kind, target=34962, ctype=5126, bounds=False):
        a = {'bufferView': view(arr.tobytes(), target), 'componentType': ctype, 'count': int(arr.shape[0]), 'type': kind}
        if bounds:
            a['min'] = [float(v) for v in arr.min(axis=0)]; a['max'] = [float(v) for v in arr.max(axis=0)]
        doc['accessors'].append(a)
        return len(doc['accessors']) - 1

    rows = []
    for i, (surface, mesh) in enumerate(meshes):
        P, N, UV, T, tone, idx = mesh.arrays()
        name = f'{part}:{surface}'
        doc['nodes'].append({'mesh': i, 'name': name})
        doc['materials'].append({'doubleSided': True, 'name': surface, 'pbrMetallicRoughness': {'baseColorFactor': [0.8, 0.8, 0.8, 1], 'metallicFactor': 0, 'roughnessFactor': 0.9}})
        attributes = {'POSITION': accessor(P, 'VEC3', bounds=True), 'NORMAL': accessor(N, 'VEC3'), 'TEXCOORD_0': accessor(UV, 'VEC2'), 'TANGENT': accessor(T, 'VEC4'), '_TONE': accessor(tone, 'SCALAR')}
        doc['meshes'].append({'name': name, 'primitives': [{'attributes': attributes, 'indices': accessor(idx, 'SCALAR', target=34963, ctype=5125), 'material': i}]})
        rows.append({'surface': surface, 'points': int(P.shape[0]), 'triangles': int(idx.shape[0] // 3), 'toneLeast': round(float(tone.min()), 3), 'toneMost': round(float(tone.max()), 3)})
    while len(blob) % 4:
        blob.append(0)
    doc['buffers'].append({'byteLength': len(blob)})
    text = json.dumps(doc, separators=(',', ':')).encode('utf8')
    text += b' ' * (-len(text) % 4)
    whole = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(text) + 8 + len(blob)) + struct.pack('<II', len(text), 0x4E4F534A) + text + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)
    with open(path, 'wb') as f:
        f.write(whole)
    return rows, whole


def main():
    numbers = json.load(open(os.path.join(HERE, 'jungle_beyond.json')))
    layout = json.load(open(os.path.join(ROOT, 'world', 'layout.json')))
    areas = {str(a['id']): a for a in layout['areas']}
    area = areas[numbers['area']]
    cx, cz, wall_r, wall_top = centre_of_wall(area, numbers['wall'])
    m = numbers['temple']['marginM']
    boxes = [(areas[i]['bounds']['min'][0] - m, areas[i]['bounds']['max'][0] + m, areas[i]['bounds']['min'][2] - m, areas[i]['bounds']['max'][2] + m) for i in numbers['temple']['areas']]
    none_from = numbers['temple']['noneFromZ']
    # The temple's body in front of the heart, as wide as its front: nothing stands in it.
    body_half, body_from = numbers['temple']['bodyHalfWidthM'], area['bounds']['max'][2]
    in_temple = lambda x, z, r: z + r > none_from or (abs(x) - r < body_half and z + r > body_from) or any(x0 - r < x < x1 + r and z0 - r < z < z1 + r for x0, x1, z0, z1 in boxes)
    rng = random.Random(numbers['seed'])
    bark, leaf, veil = Mesh(), Mesh(), Mesh()
    foot = numbers['footM']
    stood = []
    least = wall_r + numbers['clearOfWallM']
    tn = numbers['tone']
    tone_at = lambda pair, d: pair[0] + (pair[1] - pair[0]) * min(1.0, max(0.0, (d - tn['nearM']) / (tn['farM'] - tn['nearM'])))
    sp = numbers['sprays']
    ms = numbers['mass']

    def leaves(into, veil, at, crown_r, cards, card, d):
        # A crown leans out from the court: none hangs over the wall or into the giant tree's crown.
        off = math.hypot(at[0] - cx, at[2] - cz); need = least + 1.25 * crown_r + card
        if off < need:
            at = (cx + (at[0] - cx) * need / off, at[1], cz + (at[2] - cz) * need / off)
        tone = tone_at(tn['leaf'], d)
        if d >= ms['fromM']:
            pale = d >= ms['paleFromM']
            mass(veil if pale else into, rng, at, crown_r * ms['share01'], ms['rings'], ms['sides'], ms['lump01'], tone_at(tn['pale'], d) if pale else tone, tn['leafVary01'])
            cards = max(8, int(round(cards * ms['cardShare01'])))
        crown(into, rng, at, crown_r, cards, card, tone, numbers['round01'], tn['leafVary01'])

    gaps = json.load(open(os.path.join(ROOT, numbers['lightGaps']['table'])))['lightGaps']
    way = np.array(gaps['along'], dtype=float); way /= np.linalg.norm(way)

    def in_the_light(points):
        """Whether a point stands in the line of an opening for the light, on the side the light comes from."""
        for o in gaps['openings']:
            q = points - np.array(o['through'])
            t = q @ way
            off = np.linalg.norm(q - np.outer(t, way), axis=1)
            if np.any((t < 0) & (off < o['acrossM'] / 2 + numbers['lightGaps']['marginM'])):
                return True
        return False

    left_out = 0

    def stand(tb, tl, tv, row):
        """Stands one tree, or leaves it out where it would stand in the light's way."""
        nonlocal left_out
        if in_the_light(np.concatenate(tb.P + tl.P + tv.P)):
            left_out += 1
            return False
        bark.take(tb); leaf.take(tl); veil.take(tv); stood.append(row)
        return True

    for layer in numbers['layers']:
        n = layer['trunks']
        turn = rng.uniform(0, 2 * math.pi)
        for k in range(n):
            a = turn + 2 * math.pi * (k + rng.uniform(-0.38, 0.38)) / n
            d = rng.uniform(layer['fromM'], layer['toM'])
            radius = rng.uniform(*layer['radiusM']); height = rng.uniform(*layer['heightM']); crown_r = rng.uniform(*layer['crownM'])
            x, z = cx + d * math.cos(a), cz + d * math.sin(a)
            reach = radius * (1 + 2 * layer['buttress'])
            if d - reach < least or in_temple(x, z, reach):
                continue
            tb, tl, tv = Mesh(), Mesh(), Mesh()
            top = trunk(tb, rng, x, z, foot, height - foot, radius, layer['sides'], layer['buttress'], tone_at(tn['bark'], d))
            leaves(tl, tv, (top[0], top[1] - 0.25 * crown_r, top[2]), crown_r, layer['cards'], layer['cardM'], d)
            # Leafy sprays on its side, low enough to be seen over the wall's top.
            for _ in range(rng.randint(*layer['sprays'])):
                sa = rng.uniform(0, 2 * math.pi); sy = rng.uniform(*sp['heightM']); sr = rng.uniform(*sp['crownM'])
                reach_out = radius + 0.6 * sr
                leaves(tl, tv, (x + reach_out * math.cos(sa), sy, z + reach_out * math.sin(sa)), sr, sp['cards'], 0.6 * layer['cardM'], d)
            stand(tb, tl, tv, {'layer': layer['name'], 'at': [round(x, 3), round(z, 3)], 'fromWallMiddleM': round(d, 3), 'radiusM': round(radius, 3), 'topM': round(height, 3)})
    u = numbers['understory']
    small = 0
    for k in range(u['count']):
        a = rng.uniform(0, 2 * math.pi)
        d = rng.uniform(u['fromM'], u['toM'])
        t = (d - u['fromM']) / (u['toM'] - u['fromM'])
        radius = rng.uniform(*u['radiusM']); height = rng.uniform(*u['heightM']); crown_r = rng.uniform(*u['crownM'])
        x, z = cx + d * math.cos(a), cz + d * math.sin(a)
        if d - crown_r < least or in_temple(x, z, crown_r):
            continue
        lerp = lambda pair: pair[0] + (pair[1] - pair[0]) * t
        tb, tl, tv = Mesh(), Mesh(), Mesh()
        top = trunk(tb, rng, x, z, foot, height - foot, radius, u['sides'], 0.0, tone_at(tn['bark'], d))
        leaves(tl, tv, (top[0], top[1] - 0.2 * crown_r, top[2]), crown_r, u['cards'], lerp(u['cardM']), d)
        if stand(tb, tl, tv, {'layer': 'small', 'at': [round(x, 3), round(z, 3)], 'fromWallMiddleM': round(d, 3), 'radiusM': round(radius, 3), 'topM': round(height, 3)}):
            small += 1
    os.makedirs(OUT, exist_ok=True)
    P = np.concatenate([bark.arrays()[0], leaf.arrays()[0], veil.arrays()[0]])
    assert not in_the_light(P.astype(float)), 'a point stands in the line of an opening for the light'
    assert float(np.min(np.hypot(P[:, 0] - cx, P[:, 2] - cz))) >= least, 'a point stands nearer the wall than the numbers allow'
    rows, whole = write_glb(os.path.join(OUT, numbers['file']), numbers['part'], [(numbers['surfaces']['bark'], bark), (numbers['surfaces']['leaf'], leaf), (numbers['surfaces']['pale'], veil)])
    table = {
        'unit': numbers['unit'], 'seed': numbers['seed'], 'take': numbers['take'], 'by': 'pipeline/blender/heart/jungle_beyond.py', 'frame': 'world/layout.json',
        'parts': [{'part': numbers['part'], 'name': numbers['name'], 'file': numbers['file'], 'materials': [r['surface'] for r in rows], 'triangles': sum(r['triangles'] for r in rows), 'points': sum(r['points'] for r in rows), 'bytes': len(whole), 'sha256': hashlib.sha256(whole).hexdigest(), 'meshes': rows}],
        'maps': {},
        'beyond': {'part': numbers['part'], 'wallMiddle': [round(cx, 3) + 0.0, round(cz, 3) + 0.0], 'wallOuterM': round(wall_r, 3), 'wallTopM': round(wall_top, 3), 'nearestM': round(float(np.min(np.hypot(P[:, 0] - cx, P[:, 2] - cz))), 3),
                   'trunks': {name: sum(1 for s in stood if s['layer'] == name) for name in [l['name'] for l in numbers['layers']]}, 'smallTrees': small, 'leftOutOfTheLight': left_out,
                   'min': [round(float(v), 3) for v in P.min(axis=0)], 'max': [round(float(v), 3) for v in P.max(axis=0)], 'stood': stood},
    }
    with open(os.path.join(OUT, 'models.json'), 'w') as f:
        f.write(json.dumps(table, indent=1))
    print(json.dumps({k: v for k, v in table['parts'][0].items()}, indent=1))
    print(json.dumps({k: v for k, v in table['beyond'].items() if k != 'stood'}))


if __name__ == '__main__':
    main()
