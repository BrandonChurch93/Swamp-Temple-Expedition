# Scratch (note n4506): a made file's one mesh read whole and written back with changed arrays. Numbers only.
import json, struct, numpy as np
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def read(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 20 + n
    m = struct.unpack('<I', b[o:o + 4])[0]; blob = b[o + 8:o + 8 + m]
    return j, bytearray(blob)
def where(j, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]
    return a, v, v.get('byteOffset', 0) + a.get('byteOffset', 0)
def get(j, blob, i):
    a, v, off = where(j, i); k = NC[a['type']]; t = np.dtype(CT[a['componentType']]); step = v.get('byteStride', 0) or t.itemsize * k
    if step == t.itemsize * k: return np.frombuffer(bytes(blob[off:off + step * a['count']]), t).reshape(a['count'], k).copy(), a
    return np.stack([np.frombuffer(bytes(blob[off + r * step:off + r * step + t.itemsize * k]), t) for r in range(a['count'])]), a
def put(j, blob, i, arr):
    a, v, off = where(j, i); k = NC[a['type']]; t = np.dtype(CT[a['componentType']]); assert not v.get('byteStride') or v['byteStride'] == t.itemsize * k
    raw = np.ascontiguousarray(arr, t).tobytes(); assert len(raw) == t.itemsize * k * a['count']; blob[off:off + len(raw)] = raw
    if 'min' in a: a['min'] = [float(x) for x in np.asarray(arr).reshape(a['count'], k).min(0)]; a['max'] = [float(x) for x in np.asarray(arr).reshape(a['count'], k).max(0)]
def write(path, j, blob):
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); bl = bytes(blob) + b'\0' * (-len(blob) % 4)
    open(path, 'wb').write(struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(js) + 8 + len(bl)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(bl), b'BIN\0') + bl)
