# A reader: for each .glb as a git ref holds it, what its own JSON and buffers say. Writes nothing.   python3 glb-read.py <ref> <path> ...
import sys, json, struct, subprocess, hashlib, math
R = '/home/user/workspace/ste'; ref = sys.argv[1]
def blob(p): return subprocess.run(['git', 'show', f'{ref}:{p}'], cwd=R, capture_output=True).stdout
def imgsize(b):
    if b[:8] == b'\x89PNG\r\n\x1a\n': return 'png', struct.unpack('>II', b[16:24])
    if b[:2] == b'\xff\xd8':
        i = 2
        while i < len(b):
            m = b[i + 1]; n = struct.unpack('>H', b[i + 2:i + 4])[0]
            if m in (0xC0, 0xC1, 0xC2): h, w = struct.unpack('>HH', b[i + 5:i + 9]); return 'jpeg', (w, h)
            i += 2 + n
    if b[:4] == b'RIFF' and b[8:12] == b'WEBP': return 'webp', None
    if b[:12] == b'\xabKTX 20\xbb\r\n\x1a\n': return 'ktx2', struct.unpack('<II', b[20:28])
    return 'unknown', None
CT = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
for p in sys.argv[2:]:
    b = blob(p); assert b[:4] == b'glTF', p
    n0 = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n0]); bin0 = b[20 + n0 + 8:]
    def acc(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; n = NC[a['type']]; f = CT[a['componentType']]; sz = struct.calcsize(f) * n
        st = v.get('byteStride') or sz; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        return [struct.unpack_from('<' + f * n, bin0, o + k * st) for k in range(a['count'])]
    tris = verts = 0; attrs = set(); flat = 0; normals = set(); onbox = 0; total = 0; prim = 0
    for m in J.get('meshes', []):
        for pr in m['primitives']:
            prim += 1; attrs |= set(pr['attributes']); P = acc(pr['attributes']['POSITION']); verts += len(P)
            idx = [i[0] for i in acc(pr['indices'])] if 'indices' in pr else list(range(len(P))); tris += len(idx) // 3
            lo = [min(q[k] for q in P) for k in range(3)]; hi = [max(q[k] for q in P) for k in range(3)]; e = 1e-5
            for q in P:
                total += 1
                if any(abs(q[k] - lo[k]) < e or abs(q[k] - hi[k]) < e for k in range(3)): onbox += 1
            if 'NORMAL' in pr['attributes']:
                for q in acc(pr['attributes']['NORMAL']): normals.add(tuple(round(c, 2) for c in q))
    mats = J.get('materials', []); imgs = J.get('images', [])
    sizes = []
    for im in imgs:
        if 'bufferView' in im:
            v = J['bufferViews'][im['bufferView']]; d = bin0[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]; k, s = imgsize(d); sizes.append(f"{im.get('name', '?')}: {k} {s} {len(d)} B")
        else: sizes.append(f"{im.get('name', '?')}: uri {im.get('uri', '')[:40]}")
    def slots(m):
        out = [k for k in ('normalTexture', 'occlusionTexture', 'emissiveTexture') if k in m]
        out += [k for k in ('baseColorTexture', 'metallicRoughnessTexture') if k in m.get('pbrMetallicRoughness', {})]
        return out
    print(f"{p}\n  bytes {len(b)}, sha256 {hashlib.sha256(b).hexdigest()[:12]}, generator {J.get('asset', {}).get('generator')}")
    print(f"  nodes {len(J.get('nodes', []))}, meshes {len(J.get('meshes', []))}, primitives {prim}, triangles {tris}, vertices {verts}, attributes {sorted(attrs)}")
    print(f"  vertices on a face of their primitive's own box: {onbox} of {total}; distinct normals (to 0.01): {len(normals)}")
    print(f"  materials {len(mats)}: " + '; '.join(f"{m.get('name', '?')} slots {slots(m)} ext {sorted(m.get('extensions', {}))} extras {sorted(m.get('extras', {}))}" for m in mats))
    print(f"  textures {len(J.get('textures', []))}, images {len(imgs)}: " + ' | '.join(sizes))
    print(f"  extensionsUsed {J.get('extensionsUsed', [])}; scene/node extras keys {sorted(set(k for n in J.get('nodes', []) for k in n.get('extras', {})))}")
