# outline.py <file.glb>...: the largest stone of a file (its points joined by shared places) seen square on to its own broad face:
# how much of the least rectangle about its outline the stone fills (1 = a rectangle), how much of its hull, and its size. Reads files; draws nothing.
import sys, os, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import glb
for f in sys.argv[1:]:
    P = []; I = []
    for pr in glb.read(f): b = len(P); P.extend(pr['P'].tolist()); I.extend((pr['I'] + b).tolist())
    P = np.array(P); I = np.array(I); key = {}; idx = np.array([key.setdefault(tuple(np.round(p, 4)), len(key)) for p in P]); par = list(range(len(key)))
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for t in idx[I]:
        a, b, c = find(t[0]), find(t[1]), find(t[2]); par[b] = a; par[c] = a
    root = np.array([find(a) for a in range(len(key))]); tri_root = root[idx[I][:, 0]]; vals, counts = np.unique(tri_root, return_counts=True); big = vals[np.argmax(counts)]
    T = I[tri_root == big]; Q = P[np.unique(T)]; c = Q.mean(0); u, s, vt = np.linalg.svd(Q - c, full_matrices=False); S = 1000.0   # a pixel is a millimetre
    xy = (P - c) @ vt[:2].T; lo = xy[np.unique(T)].min(0) - 0.01; W, H = [int(v) for v in np.ceil((xy[np.unique(T)].max(0) + 0.01 - lo) * S)]
    img = np.zeros((H, W), np.uint8)
    for t in T: cv2.fillConvexPoly(img, np.round((xy[t] - lo) * S).astype(np.int32), 1)
    cs, _ = cv2.findContours(img, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); k = max(cs, key=cv2.contourArea); area = cv2.contourArea(k); hull = cv2.contourArea(cv2.convexHull(k)); (_, (w, h), _) = cv2.minAreaRect(k)
    print(f'{os.path.basename(f)}: stones {len(vals)}, the largest {len(T)} triangles; face {max(w, h) / S:.3f} by {min(w, h) / S:.3f} m, thick {2 * np.abs((Q - c) @ vt[2]).max():.3f} m; fills {area / (w * h):.3f} of its least rectangle, {area / hull:.3f} of its hull')
