"""The roots that wrap the sample head: lines laid by the seed over the stone's
skin, from the crown down to the foot, each a tube. Pure numpy; bake.py makes
the mesh. Every number is read from head.json."""
import numpy as np


def sample_field(g, P, F=None):
    """The field's number at points P, between the cells."""
    F = g.F if F is None else F
    q = (np.atleast_2d(P) - g.lo[None, :]) / g.vox
    i0 = np.floor(q).astype(int)
    f = (q - i0).astype(np.float32)
    n = np.array(g.n)
    out = np.zeros(len(q), np.float32)
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                ii = np.clip(i0 + np.array([dx, dy, dz]), 0, n - 1)
                w = (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2])
                out += w * F[ii[:, 0], ii[:, 1], ii[:, 2]]
    return out


def blur(F, r):
    """The field smoothed over r cells each way."""
    out = F.astype(np.float32)
    for ax in range(3):
        pad = [(0, 0)] * 3
        pad[ax] = (r + 1, r)
        c = np.cumsum(np.pad(out, pad, mode="edge"), axis=ax, dtype=np.float64)
        n = out.shape[ax]
        hi = np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), axis=ax)
        lo = np.take(c, np.arange(0, n), axis=ax)
        out = ((hi - lo) / (2 * r + 1)).astype(np.float32)
    return out


def _slide(F, r, fn):
    out = F
    for ax in range(3):
        pad = [(0, 0)] * 3
        pad[ax] = (r, r)
        P = np.pad(out, pad, mode="edge")
        n = out.shape[ax]
        acc = None
        for k in range(2 * r + 1):
            sl = [slice(None)] * 3
            sl[ax] = slice(k, k + n)
            acc = P[tuple(sl)].copy() if acc is None else fn(acc, P[tuple(sl)])
        out = acc
    return out


def closed(F, r):
    """The stone with its hollows narrower than r cells filled (grown, then shrunk back):
    a root bridges the eye's hollow and the cut of the mouth instead of lining them."""
    m = r + 1  # air round the block, so that the shrinking never reaches in from the grid's edge
    P = np.pad(F, m, mode="constant", constant_values=float(F.max()))
    P = _slide(_slide(P, r, np.minimum), r, np.maximum)
    return P[m:-m, m:-m, m:-m]


def lay(N, g, size, seed):
    W, H, D = size
    rng = np.random.default_rng(seed + 2)
    # the field as a true distance near the skin (it is steeper than one where the crown closes)
    gx, gy, gz = np.gradient(g.F, g.vox)
    Fd = np.clip(g.F / np.maximum(np.sqrt(gx * gx + gy * gy + gz * gz), 0.2), -0.3, 0.3).astype(np.float32)
    del gx, gy, gz
    Fc = blur(closed(Fd, max(1, int(round(N("rootBridgeM") / g.vox)))), 1)
    e = g.vox
    y0 = g.y0 + N("rootKnotBackM")

    def grad(p):
        d = np.array([sample_field(g, p + np.array(o) * e, Fc)[0] - sample_field(g, p - np.array(o) * e, Fc)[0] for o in ((1, 0, 0), (0, 1, 0), (0, 0, 1))])
        n = np.linalg.norm(d)
        return d / n if n > 1e-9 else np.array([0.0, 0.0, 1.0])

    def az(p):
        return np.arctan2(p[0], -(p[1] - y0))

    step = N("rootStepM")
    down = np.array([0.0, 0.0, -1.0])
    out = []
    for a_top, a_foot, r_top, r_foot, wander in N("roots"):
        a0 = np.radians(a_top + rng.uniform(-1, 1) * N("rootAngleJitterDeg"))
        a1 = a0 + np.radians(a_foot - a_top)
        radial = np.array([np.sin(a0), -np.cos(a0), 0.0])
        p = np.array([0.0, y0, H - 2 * e]) + radial * N("rootKnotM")
        pts, rad = [], []
        sw = N("rootSway")  # a slow swing round the head: how far in degrees, how many turns down the head
        sway = (np.radians(sw[0]) * rng.uniform(0.4, 1.0) * (1.0 if r_top < sw[2] else 0.4), rng.uniform(0, 2 * np.pi), 2 * np.pi * sw[1] * rng.uniform(0.6, 1.4))
        drift = 0.0
        for i in range(int(N("rootMaxM") / step)):
            t = float(np.clip(1.0 - p[2] / H, 0.0, 1.0))
            r = r_top + (r_foot - r_top) * t
            n = grad(p)
            for _ in range(2):  # sit on the closed skin, part sunk
                p = p - n * float(np.clip(sample_field(g, p, Fc)[0] - r * N("rootSitOut"), -step, step))
                n = grad(p)
            pts.append(p.copy())
            rad.append(r * (1.0 + N("rootLump") * rng.uniform(-1, 1)))
            if p[2] <= N("rootEndZ") * H:
                break
            tdir = down - np.dot(down, n) * n
            if n[2] > N("rootCrownFlat"):  # on the flat of the crown: head outward
                tdir = radial - np.dot(radial, n) * n + 0.3 * tdir
            tdir /= max(np.linalg.norm(tdir), 1e-9)
            side = np.cross(n, tdir)
            want = a0 + (a1 - a0) * t + sway[0] * np.sin(sway[1] + sway[2] * t)
            err = (want - az(p) + np.pi) % (2 * np.pi) - np.pi
            sgn = 1.0 if ((az(p + side * e) - az(p) + np.pi) % (2 * np.pi) - np.pi) > 0 else -1.0
            steer = 0.0 if n[2] > N("rootCrownFlat") else float(np.clip(N("rootSteer") * err, -0.9, 0.9)) * sgn
            drift = 0.9 * drift + 0.1 * rng.normal() * 3.0
            d = tdir + side * (steer + float(np.clip(drift, -1.0, 1.0)) * wander)
            d /= np.linalg.norm(d)
            p = p + d * step
        if len(pts) > 4:
            pts = np.array(pts)
            rad = np.array(rad)
            for _ in range(2):  # ease the line
                pts[1:-1] = 0.25 * pts[:-2] + 0.5 * pts[1:-1] + 0.25 * pts[2:]
            for _ in range(6):  # and its thickness: slow swells, no beads
                rad[1:-1] = 0.25 * rad[:-2] + 0.5 * rad[1:-1] + 0.25 * rad[2:]
            out.append((pts, rad))
    return out


def tubes(lines, segs):
    """Rings round each line: points, triangles, uv (round, along in metres)."""
    V, T, UV = [], [], []
    base = 0
    for pts, rad in lines:
        tan = np.gradient(pts, axis=0)
        tan /= np.linalg.norm(tan, axis=1)[:, None]
        nrm = np.cross(tan[0], [0.0, 0.0, 1.0])
        if np.linalg.norm(nrm) < 1e-3:
            nrm = np.cross(tan[0], [1.0, 0.0, 0.0])
        nrm /= np.linalg.norm(nrm)
        along = np.concatenate([[0.0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))])
        for i in range(len(pts)):
            nrm = nrm - np.dot(nrm, tan[i]) * tan[i]
            nrm /= np.linalg.norm(nrm)
            b = np.cross(tan[i], nrm)
            for k in range(segs + 1):
                ph = 2 * np.pi * k / segs
                V.append(pts[i] + rad[i] * (np.cos(ph) * nrm + np.sin(ph) * b))
                UV.append((k / segs, along[i]))
        for i in range(len(pts) - 1):
            for k in range(segs):
                a = base + i * (segs + 1) + k
                b2 = a + 1
                c = a + (segs + 1)
                d = c + 1
                T.append((a, b2, d))
                T.append((a, d, c))
        base += len(pts) * (segs + 1)
    return np.array(V, np.float32), np.array(T, np.int32), np.array(UV, np.float32)
