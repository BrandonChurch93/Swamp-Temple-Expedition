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
    """The field smoothed over r cells each way, twice: roots bridge the small hollows instead of lining them."""
    out = np.minimum(F, 0.5).astype(np.float32)
    for _ in range(2):
        for ax in range(3):
            pad = [(0, 0)] * 3
            pad[ax] = (r + 1, r)
            c = np.cumsum(np.pad(out, pad, mode="edge"), axis=ax, dtype=np.float32)
            n = out.shape[ax]
            hi = np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), axis=ax)
            lo = np.take(c, np.arange(0, n), axis=ax)
            out = (hi - lo) / (2 * r + 1)
    return out


def lay(N, g, size, seed):
    W, H, D = size
    rng = np.random.default_rng(seed + 2)
    Fb = blur(g.F, max(1, int(round(N("rootBridgeM") / g.vox))))
    e = g.vox

    def grad(p):
        d = np.array([sample_field(g, p + np.array(o) * e, Fb)[0] - sample_field(g, p - np.array(o) * e, Fb)[0] for o in ((1, 0, 0), (0, 1, 0), (0, 0, 1))])
        n = np.linalg.norm(d)
        return d / n if n > 1e-9 else np.array([0.0, 0.0, 1.0])

    step = N("rootStepM")
    out = []
    y0 = g.y0
    for angle_deg, r_top, r_foot, start_r, wander in N("roots"):
        a = np.radians(angle_deg + rng.uniform(-1, 1) * N("rootAngleJitterDeg"))
        radial = np.array([np.sin(a), -np.cos(a), 0.0])
        p = np.array([0.0, y0, H]) + radial * start_r * W / 2 + np.array([0, 0, 0.15])
        pts, rad = [], []
        drift = 0.0
        length_guess = H + W / 2
        for i in range(int(4 * length_guess / step)):
            t = min(1.0, i * step / length_guess)
            r = r_top + (r_foot - r_top) * t
            n = grad(p)
            # sit on the smoothed skin, part sunk
            for _ in range(2):
                p = p - n * (sample_field(g, p, Fb)[0] - r * N("rootSitOut"))
                n = grad(p)
            pts.append(p.copy())
            rad.append(r * (1.0 + N("rootLump") * rng.uniform(-1, 1)))
            if p[2] <= N("rootEndZ") * H:
                break
            down = np.array([0.0, 0.0, -1.0])
            tdir = down - np.dot(down, n) * n
            if np.linalg.norm(tdir) < 0.35:  # on the flat of the crown: head outward
                tdir = radial - np.dot(radial, n) * n + 0.35 * tdir
            tdir /= np.linalg.norm(tdir)
            side = np.cross(n, tdir)
            drift = 0.93 * drift + 0.07 * rng.normal() * 6.0
            d = tdir + side * np.clip(drift, -1.5, 1.5) * wander
            d /= np.linalg.norm(d)
            p = p + d * step
        if len(pts) > 4:
            pts = np.array(pts)
            rad = np.array(rad)
            # ease the line, taper both ends
            for _ in range(2):
                pts[1:-1] = 0.25 * pts[:-2] + 0.5 * pts[1:-1] + 0.25 * pts[2:]
            k = np.arange(len(rad))
            rad = rad * np.clip(k / 3.0, 0.15, 1.0)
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
