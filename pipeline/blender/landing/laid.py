"""What the landing's two steps on a laid file share: a binary glTF read and written by hand, the camera of a view, the
pieces of a list of triangles. No bpy and nothing random here; a step that draws takes its generator from the config's
seed and the file's name, so two runs write the same bytes.

The camera and the pieces are read as the boardwalk's steps read them (pipeline/blender/boardwalk/thicken_moss.py on
agent/scenes-near-bake, d1565f3ba69e: camera, seen, pieces; copied, so that this folder needs no file of that one).
"""
import json, math, os, struct
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SHAPES = json.load(open(os.path.join(HERE, 'shapes.json'), encoding='utf8'))
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1'}
WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def sources(root):
    cfg = json.load(open(os.path.join(root, 'config', 'showcase.json'), encoding='utf8'))
    lay = json.load(open(os.path.join(root, cfg['world']['layout']['path']), encoding='utf8'))
    return cfg, lay


def of_the_unit(cfg, root, unit, name):
    """A step runs on a file of the unit's own table and on no other."""
    table = json.load(open(os.path.join(root, cfg['units'][unit]['build']['models']), encoding='utf8'))
    assert table['unit'] == unit and any(r['file'] == name for r in table['parts']), name + ' is no file of the unit ' + unit


def camera(cfg, lay, name):
    """The camera of a view of the config: the layout's camera of the picture that view is judged beside."""
    assert name in cfg['views'], name + ' is no view of the config'
    view = cfg['views'][name]; now = cfg['keys'][view['beside']]['now']
    area = [a for a in lay['areas'] if a['id'] == cfg['units'][view['unit']]['area']][0]
    c = [c for c in area['cameras'] if c['picture'] == now][0]
    p = np.array(c['p'], dtype=np.float64); ahead = np.array(c['look_at'], dtype=np.float64) - p; ahead /= np.linalg.norm(ahead)
    right = np.cross(ahead, [0.0, 1.0, 0.0]); right /= np.linalg.norm(right); up = np.cross(right, ahead)
    return p, ahead, right, up, math.tan(math.radians(c['vfov_deg']) / 2), c['picture_size'][0] / c['picture_size'][1]


def seen(at, cam):
    """Where the camera sees points of the world: across and down in parts of its frame, and how far before it."""
    p, ahead, right, up, tv, aspect = cam; v = at - p; depth = v @ ahead; safe = np.where(depth > 0.1, depth, 1.0)
    return 0.5 + (v @ right) / (safe * tv * aspect) / 2, 0.5 - (v @ up) / (safe * tv) / 2, depth


def pieces(I, count):
    """The piece each point belongs to: points joined by a triangle are of one piece."""
    par = np.arange(count)
    def find(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for t in I:
        a = find(t[0]); par[find(t[1])] = a; par[find(t[2])] = a
    return np.array([find(x) for x in range(count)])


class Laid:
    """A laid file: its lists of triangles by the names of their materials, their points in the layout's frame."""
    def __init__(self, src):
        self.b = bytearray(open(src, 'rb').read()); n = struct.unpack('<I', self.b[12:16])[0]
        self.g = json.loads(bytes(self.b[20:20 + n])); self.bin0 = 20 + n + 8
        self.every = [(mi, pr) for mi, mesh in enumerate(self.g['meshes']) for pr in mesh['primitives']]

    def where(self, i):
        a = self.g['accessors'][i]; v = self.g['bufferViews'][a['bufferView']]; assert v.get('byteStride') in (None, 0)
        return a, self.bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)

    def read(self, i):
        a, off = self.where(i); k = WIDE[a['type']]
        return np.frombuffer(bytes(self.b), dtype=KIND[a['componentType']], count=a['count'] * k, offset=off).reshape(-1, k)

    def wearing(self, material):
        """The one list of triangles that wears a material: (its points' list, its triangles, its points, how far its nodes move it)."""
        found = [(mi, pr) for mi, pr in self.every if self.g['materials'][pr['material']]['name'] == material]
        assert len(found) == 1, 'one list of triangles wears ' + material
        mi, pr = found[0]; pa = pr['attributes']['POSITION']
        for _, other in self.every:
            if other is not pr: assert other['attributes']['POSITION'] != pa, 'the points of ' + material + ' are shared with another part of the file'
        parent = {c: i for i, nd in enumerate(self.g['nodes']) for c in nd.get('children', [])}
        holders = [i for i, nd in enumerate(self.g['nodes']) if nd.get('mesh') == mi]
        assert len(holders) == 1, material + ' lies in the file once'
        move = np.zeros(3); k = holders[0]
        while k is not None:
            nd = self.g['nodes'][k]; assert 'rotation' not in nd and 'scale' not in nd and 'matrix' not in nd, 'a node of ' + material + ' is turned or scaled'
            move += np.array(nd.get('translation', [0, 0, 0]), dtype=np.float64); k = parent.get(k)
        return pa, self.read(pr['indices']).reshape(-1, 3).astype(np.int64), self.read(pa).astype(np.float64) + move, move

    def put(self, pa, points, move):
        """The points of one list written back in place: the same count, the list's least and most set again."""
        a, off = self.where(pa); assert a['componentType'] == 5126 and a['type'] == 'VEC3' and a['count'] == len(points)
        local = (points - move).astype('<f4'); self.b[off:off + local.nbytes] = local.tobytes()
        a['min'] = [float(v) for v in local.min(axis=0)]; a['max'] = [float(v) for v in local.max(axis=0)]

    def write(self, out):
        js = json.dumps(self.g, separators=(',', ':')).encode('utf8'); js += b' ' * (-len(js) % 4); body = bytes(self.b[self.bin0 - 8:]); total = 12 + 8 + len(js) + len(body)
        open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, total) + struct.pack('<I', len(js)) + b'JSON' + js + body)
        return total
