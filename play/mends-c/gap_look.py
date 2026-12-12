# Looks, by code, at the laid canopy file round one shaft's gap: the sheet's triangles there and the open edges of the hole. No picture.
import json, struct, sys
import numpy as np
src, gaps, name = sys.argv[1:4]
G = json.load(open(gaps)); sf = [s for s in G['shafts'] if s['name'] == name][0]; s = np.array(G['sun'], float); s /= np.linalg.norm(s)
b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1'}; WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def read(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; k = WIDE[a['type']]
    return np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
pr = g['meshes'][0]['primitives'][0]; P = read(pr['attributes']['POSITION']).astype(float); I = read(pr['indices']).reshape(-1, 3).astype(np.int64)
print('node', g['nodes'][0]); print('shaft', sf)
H = np.array(sf['gap'], float); mid = P[I].mean(axis=1); d = mid - H; d = d - np.outer(d @ s, s); off = np.linalg.norm(d, axis=1)
key = np.round(P * 1000).astype(np.int64); _, weld = np.unique(key, axis=0, return_inverse=True); weld = weld.ravel(); W = weld[I]; count = int(weld.max()) + 1
e = np.sort(np.concatenate([W[:, [0, 1]], W[:, [1, 2]], W[:, [2, 0]]]), axis=1); ek = e[:, 0] * (count + 2) + e[:, 1]
_, einv, ecount = np.unique(ek, return_inverse=True, return_counts=True); openE = (ecount[einv.ravel()] == 1).reshape(3, -1)
near = off < 4.0; print('triangles with their middle within 4 m of the axis:', int(near.sum()), 'of', len(I))
for t in np.where(near)[0][:400]:
    pass
nt = np.where(near & openE.any(axis=0))[0]; print('of them with an open edge:', len(nt))
pts = P[I[near]].reshape(-1, 3); print('their box', pts.min(axis=0).round(2), pts.max(axis=0).round(2))
# the lattice of the wall there: the x and y of the points near
wall = near & (np.abs(mid[:, 2] - H[2]) < 1.5); print('near the wall plane', int(wall.sum()))
xs = np.unique(np.round(P[I[wall]].reshape(-1, 3)[:, 0], 2)); print('x of points', xs)
for x in xs:
    ys = np.unique(np.round(P[I[wall]].reshape(-1, 3)[np.abs(P[I[wall]].reshape(-1, 3)[:, 0] - x) < 0.005][:, 1], 2)); print(' x', x, 'y', ys)
# open edges near: their ends
seg = []
for k, (a, c) in enumerate(((0, 1), (1, 2), (2, 0))):
    for t in np.where(near & openE[k])[0]: seg.append((P[I[t, a]], P[I[t, c]]))
print('open edges near', len(seg))
for a, c in seg[:60]: print('  ', a.round(2), c.round(2))
