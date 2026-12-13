# Reads a binary glTF by its own bytes: the triangles of every mesh node at its place, with the material's name.
import json, struct
import numpy as np
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def read(path):
    b = open(path, 'rb').read()
    assert b[:4] == b'glTF'
    n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); o = 20 + n
    m = struct.unpack('<I', b[o:o + 4])[0]; BIN = b[o + 8:o + 8 + m]
    def acc(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; nc = NC[a['type']]; dt = np.dtype(CT[a['componentType']])
        off = v.get('byteOffset', 0) + a.get('byteOffset', 0); stride = v.get('byteStride', 0)
        if stride and stride != dt.itemsize * nc:
            raw = np.frombuffer(BIN, np.uint8, count=stride * (a['count'] - 1) + dt.itemsize * nc, offset=off)
            idx = (np.arange(a['count'])[:, None] * stride + np.arange(dt.itemsize * nc)[None, :]).ravel()
            return np.frombuffer(raw[idx].tobytes(), dt).reshape(a['count'], nc)
        return np.frombuffer(BIN, dt, count=a['count'] * nc, offset=off).reshape(a['count'], nc)
    def local(nd):
        if 'matrix' in nd: return np.array(nd['matrix'], float).reshape(4, 4).T
        T = np.eye(4); t = nd.get('translation', [0, 0, 0]); q = nd.get('rotation', [0, 0, 0, 1]); s = nd.get('scale', [1, 1, 1])
        x, y, z, w = q
        Rm = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
        T[:3, :3] = Rm * np.array(s)[None, :]; T[:3, 3] = t; return T
    out = []
    def walk(i, M):
        nd = J['nodes'][i]; W = M @ local(nd)
        if 'mesh' in nd:
            for pr in J['meshes'][nd['mesh']]['primitives']:
                P = acc(pr['attributes']['POSITION']).astype(float); P = P @ W[:3, :3].T + W[:3, 3]
                I = acc(pr['indices']).astype(np.int64).reshape(-1, 3) if 'indices' in pr else np.arange(len(P)).reshape(-1, 3)
                mat = J['materials'][pr['material']]['name'] if 'material' in pr else ''
                extra = {k: acc(v) for k, v in pr['attributes'].items() if k in ('COLOR_0', '_TONE', 'NORMAL')}
                out.append(dict(node=nd.get('name', ''), material=mat, P=P, I=I, extra=extra))
        for c in nd.get('children', []): walk(c, W)
    for r in J['scenes'][J.get('scene', 0)]['nodes']: walk(r, np.eye(4))
    return out
