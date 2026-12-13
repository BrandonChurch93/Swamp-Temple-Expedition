# n4702: the differing texels of the machete's steel sheet, round 1 (460b8647) against round 2 (824a2bb9), measured on the
# pushed files alone: the two sheets and the places (TEXCOORD_0) of every face in the two machete.glb. No bake, no draw.
import json, struct, sys, numpy as np
from PIL import Image
A, B = '460b8647', '824a2bb9'

def glb(path):
    d = open(path, 'rb').read(); assert d[:4] == b'glTF'
    n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); o = 20 + n
    m = struct.unpack('<I', d[o:o + 4])[0]; bin_ = d[o + 8:o + 8 + m]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]
        t = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]
        w = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        assert 'byteStride' not in v or v['byteStride'] == np.dtype(t).itemsize * w
        return np.frombuffer(bin_, dtype=t, count=a['count'] * w, offset=off).reshape(a['count'], w).astype(np.float64 if t == '<f4' else np.int64)
    out = {}
    for me in j['meshes']:
        for p in me['primitives']:
            name = j['materials'][p['material']]['name']
            pos = acc(p['attributes']['POSITION']); uv = acc(p['attributes']['TEXCOORD_0']); idx = acc(p['indices']).reshape(-1, 3)
            out.setdefault(name, []).append((pos, uv, idx))
    return out

def cover(prims, px, ss=1):
    """Texels of a px sheet a face lies on: ss=1 by the texel's centre; ss=8 if any of 64 points of the texel lies in a face."""
    n = px * ss; m = np.zeros((n, n), bool)
    for pos, uv, idx in prims:
        t = uv[idx] * n; t[:, :, 1] = n - t[:, :, 1]       # the sheet's rows run as 1 - v: MEASURED below (0 black texels on steel faces this way, 25,892 the other way)
        for a, b, c in t:
            x0 = max(0, int(np.floor(min(a[0], b[0], c[0])))); x1 = min(n - 1, int(np.floor(max(a[0], b[0], c[0]))))
            y0 = max(0, int(np.floor(min(a[1], b[1], c[1])))); y1 = min(n - 1, int(np.floor(max(a[1], b[1], c[1]))))
            if x1 < x0 or y1 < y0: continue
            xs = np.arange(x0, x1 + 1) + 0.5; ys = np.arange(y0, y1 + 1) + 0.5; X, Y = np.meshgrid(xs, ys)
            d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if d == 0: continue
            u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / d; v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / d
            m[y0:y1 + 1, x0:x1 + 1] |= (u >= 0) & (v >= 0) & (u + v <= 1)
    return m if ss == 1 else m.reshape(px, ss, px, ss).any(axis=(1, 3))

def grow(m, r):
    """Every texel within r texels (rows and columns, the square way) of the mask."""
    o = m.copy()
    for _ in range(r):
        p = np.pad(o, 1); o = p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:] | p[:-2, :-2] | p[:-2, 2:] | p[2:, :-2] | p[2:, 2:]
    return o

ga, gb = glb(f'{A}/machete.glb'), glb(f'{B}/machete.glb')
print('MATERIALS of machete.glb, round 1:', {k: sum(len(p[2]) for p in v) for k, v in ga.items()}, 'triangles each')
print('MATERIALS of machete.glb, round 2:', {k: sum(len(p[2]) for p in v) for k, v in gb.items()}, 'triangles each')
for k in ga:
    same_pos = len(ga[k]) == len(gb[k]) and all(np.array_equal(x[0], y[0]) and np.array_equal(x[2], y[2]) for x, y in zip(ga[k], gb[k]))
    same_uv = len(ga[k]) == len(gb[k]) and all(x[1].shape == y[1].shape and np.array_equal(x[1], y[1]) for x, y in zip(ga[k], gb[k]))
    moved = sum(int((np.abs(x[1] - y[1]).max(axis=1) > 0).sum()) for x, y in zip(ga[k], gb[k])) if not same_uv and all(x[1].shape == y[1].shape for x, y in zip(ga[k], gb[k])) else 0
    tot = sum(len(x[1]) for x in ga[k])
    print(f'  {k}: points and faces {"THE SAME" if same_pos else "DIFFER"}; places in the sheet {"THE SAME" if same_uv else "DIFFER"}' + (f' ({moved} of {tot} corners moved)' if not same_uv else ''))

ia = np.asarray(Image.open(f'{A}/machete-steel.colour.png').convert('RGB')).astype(int); ib = np.asarray(Image.open(f'{B}/machete-steel.colour.png').convert('RGB')).astype(int)
px = ia.shape[0]; assert ia.shape == ib.shape == (px, px, 3)
D = (ia != ib).any(axis=2); print(f'SHEET machete-steel.colour.png {px}x{px}: texels that differ: {int(D.sum())} of {px * px}; greatest difference of a channel {int(np.abs(ia - ib).max())}')
steel = 'machete-steel'; others = [k for k in ga if k != steel]
Sc = cover(ga[steel], px); St = cover(ga[steel], px, 8)
bl = ia.sum(axis=2) == 0
print(f'ROWS: with the sheet\'s rows as 1 - v: black texels on steel faces {int((bl & Sc).sum())}, drawn texels farther than 8 from a steel face {int((~bl & ~grow(St, 8)).sum())}; with rows as v: {int((bl & Sc[::-1]).sum())} and {int((~bl & ~grow(St[::-1], 8)).sum())}')
print(f'STEEL faces (the same in both): {int(Sc.sum())} texels by their centre; {int(St.sum())} touched by a face at all; rim (touched, centre outside) {int((St & ~Sc).sum())}')
print(f'  differing texels whose CENTRE lies in a steel face: {int((D & Sc).sum())}')
print(f'  differing texels a steel face touches, centre outside (the rim): {int((D & St & ~Sc).sum())}')
print(f'  differing texels no steel face touches (the ground): {int((D & ~St).sum())}')
M = 8
near = grow(St, M); print(f'  differing texels within {M} texels of a steel face (the bake\'s margin, marginPx {M}): {int((D & near).sum())}; farther: {int((D & ~near).sum())}')
O1 = np.zeros((px, px), bool); O2 = np.zeros((px, px), bool)
for k in others:
    a = cover(ga[k], px, 8); b = cover(gb[k], px, 8); O1 |= a; O2 |= b
    print(f'OTHER faces of the same mesh, {k}: texels of the STEEL sheet\'s square they lie on: round 1 {int(a.sum())}, round 2 {int(b.sum())}, on either but not both {int((a ^ b).sum())}; differing texels within {M} of a place that changed: {int((D & grow(a ^ b, M)).sum())}')
X = np.zeros((px, px), bool)
for k in others: X |= cover(ga[k], px, 8) ^ cover(gb[k], px, 8)
for r in (0, 1, 2, 4, 8, 12, 16):
    g = grow(X, r) if r else X; print(f'  differing texels within {r} texels of a place where another material\'s face of the mesh lay in one round and not the other: {int((D & g).sum())} of {int(D.sum())}')
far = ~grow(X, 16)
print(f'CONTROL: texels of the sheet farther than 16 from every such changed place: {int(far.sum())}, of them within the margin of steel or on it: {int((far & near).sum())}; differing among them: {int((D & far).sum())}')
print(f'CONTROL: steel texels by centre: {int(Sc.sum())}; equal in both sheets: {int((Sc & ~D).sum())}')
ys, xs = np.nonzero(D); print(f'BOX of the differing texels: x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}')
ys, xs = np.nonzero(D & St); 
if len(xs): print(f'BOX of the differing texels a steel face touches: x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}; count {len(xs)}')
np.save('diff-mask.npy', D)
