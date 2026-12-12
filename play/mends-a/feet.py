# Reads a reeds file: its pieces (triangles joined through a shared point) and, of each, the points at its foot.
# A sheet's foot is a line of two points; a stem's foot is a ring of three round an area.   python3 feet.py <file.glb>
import json, struct, sys
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]
def acc(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    if a['type'] == 'VEC3': st = v.get('byteStride', 12); return [struct.unpack_from('<3f', bin_, o + k * st) for k in range(a['count'])]
    f = {5125: '<I', 5123: '<H', 5121: '<B'}[a['componentType']]; w = struct.calcsize(f); return [struct.unpack_from(f, bin_, o + k * w)[0] for k in range(a['count'])]
print('nodes', [(nd.get('name'), nd.get('translation'), nd.get('rotation'), nd.get('scale')) for nd in g['nodes']])
par = {}
def find(k):
    r = k
    while par[r] != r: r = par[r]
    while par[k] != r: par[k], k = r, par[k]
    return r
tri = 0
for m in g['meshes']:
    for p in m['primitives']:
        P = acc(p['attributes']['POSITION']); I = acc(p['indices']); tri += len(I) // 3
        for t in range(0, len(I), 3):
            ks = [P[I[t]], P[I[t + 1]], P[I[t + 2]]]
            for k in ks: par.setdefault(k, k)
            par[find(ks[1])] = find(ks[0]); par[find(ks[2])] = find(ks[0])
pieces = {}
for k in par: pieces.setdefault(find(k), []).append(k)
flat = 0; areas = []; sizes = {}
for pts in pieces.values():
    low = min(p[1] for p in pts); foot = [p for p in pts if p[1] - low < 1e-4]; sizes[len(foot)] = sizes.get(len(foot), 0) + 1
    if len(foot) < 3: flat += 1; continue
    a, b_, c = foot[:3]; u = [b_[i] - a[i] for i in range(3)]; v = [c[i] - a[i] for i in range(3)]
    cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; ar = 0.5 * (cr[0] ** 2 + cr[1] ** 2 + cr[2] ** 2) ** 0.5; areas.append(ar)
    if ar < 1e-6: flat += 1
print('triangles', tri, 'pieces', len(pieces), 'points at a foot -> pieces', sizes, 'flat', flat, 'least foot area m2', min(areas) if areas else None, 'most', max(areas) if areas else None)
xs = [p[0] for k in par for p in [k]]; ys = [k[1] for k in par]; zs = [k[2] for k in par]
print('bounds', [round(min(xs), 2), round(min(ys), 2), round(min(zs), 2)], [round(max(xs), 2), round(max(ys), 2), round(max(zs), 2)])
