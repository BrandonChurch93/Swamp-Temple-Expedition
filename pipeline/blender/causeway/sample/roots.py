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

    W, D = size[0], size[2]
    step = N("rootStepM")
    down = np.array([0.0, 0.0, -1.0])
    out = []
    fk = N("rootForks")      # most forks of one root, where down the head (two shares), the child's share of the thickness, how far it parts (degrees, two), the thinnest root in metres, how deep forks of forks go
    opens = N("rootsOpen")   # what stays open: from and to round the head in degrees, from and to up the head in shares, the air kept beside it in degrees
    lv = N("rootLeave")      # under this share of the height a root leaves the stone, by this many metres at the foot
    todo = []
    for a_top, a_foot, r_top, r_foot, wander in N("roots"):
        a0 = np.radians(a_top + rng.uniform(-1, 1) * N("rootAngleJitterDeg"))
        radial = np.array([np.sin(a0), -np.cos(a0), 0.0])
        p = np.array([0.0, y0, H - 2 * e]) + radial * N("rootKnotM")
        todo.append((p, a0, a0 + np.radians(a_foot - a_top), r_top, r_foot, wander, 0.0, 0, radial))
    while todo:
        p, a0, a1, r_top, r_foot, wander, t0, depth, radial = todo.pop(0)
        pts, rad, lie = [], [], []
        fl = N("rootFlare")  # toward the foot a root swells: under this share of the height, by this share of its thickness
        sw = N("rootSway")  # a slow swing round the head: how far in degrees, how many turns down the head
        sway = (np.radians(sw[0]) * rng.uniform(0.4, 1.0) * (1.0 if r_top < sw[2] else 0.4), rng.uniform(0, 2 * np.pi), 2 * np.pi * sw[1] * rng.uniform(0.6, 1.4))
        nf = 0 if (depth >= fk[7] or r_top * fk[3] < fk[6]) else int(rng.integers(1, int(fk[0]) + 1))
        forks = sorted(rng.uniform(max(fk[1], t0 + 0.08), max(fk[2], t0 + 0.12), nf).tolist())
        drift = 0.0
        thin = 1.0
        keep = None
        far = (W / 2 + N("rootsOutM") - 0.04, D / 2 + N("rootsOutM") - 0.04)
        for i in range(int(N("rootMaxM") / step)):
            t = float(np.clip(1.0 - p[2] / H, 0.0, 1.0))
            u = float(np.clip((t - t0) / max(1.0 - t0, 1e-6), 0.0, 1.0))
            r = (r_top + (r_foot - r_top) * u) * thin * (1.0 + fl[1] * float(np.clip(1.0 - p[2] / (fl[0] * H), 0.0, 1.0)) ** 2)
            leave = lv[1] * float(np.clip(1.0 - p[2] / (lv[0] * H), 0.0, 1.0)) ** 2
            n = grad(p)
            for _ in range(2):  # sit on the closed skin, part sunk; near the foot it stands off the stone
                p = p - n * float(np.clip(sample_field(g, p, Fc)[0] - r * N("rootSitOut") - leave, -step, step))
                n = grad(p)
            pts.append(p.copy())
            rad.append(r * (1.0 + N("rootLump") * rng.uniform(-1, 1)))
            lie.append(n.copy())
            if abs(p[0]) > far[0] - r or abs(p[1]) > far[1] - r:  # never past the air the layout gives the roots
                break
            if p[2] <= max(N("rootEndZ") * H, 0.7 * r):  # at the foot: out over the plinth, flat on it, thinning
                ft = N("rootFoot")  # how far a root runs out over the plinth in metres, its end's share of the thickness, how far it swings in degrees
                hx, hy = W / 2 + N("rootsOutM") - r - 0.03, D / 2 + N("rootsOutM") - r - 0.03
                turn = here_az = az(p) + np.radians(rng.uniform(-ft[2], ft[2]))
                run = ft[0] * rng.uniform(0.45, 1.0)
                k = max(int(run / step), 2)
                for j in range(1, k + 1):
                    turn += np.radians(rng.normal() * 6.0)
                    q = p + np.array([np.sin(turn), -np.cos(turn), 0.0]) * step
                    if abs(q[0]) > hx or abs(q[1] - 0.0) > hy:
                        break
                    rj = r * (1.0 + (ft[1] - 1.0) * j / k)
                    q[2] = 0.7 * rj
                    p = q
                    pts.append(p.copy())
                    rad.append(rj)
                    lie.append(np.array([0.0, 0.0, 1.0]))
                break
            tdir = down - np.dot(down, n) * n
            flat = n[2] > N("rootCrownFlat") and depth == 0
            if flat:  # on the flat of the crown: head outward
                tdir = radial - np.dot(radial, n) * n + 0.3 * tdir
            tdir /= max(np.linalg.norm(tdir), 1e-9)
            side = np.cross(n, tdir)
            want = a0 + (a1 - a0) * u + sway[0] * np.sin(sway[1] + sway[2] * t)
            here = az(p)
            zf = p[2] / H
            for lo_a, hi_a, lo_z, hi_z, air in opens:  # one eye, the nose and the mouth stay open
                la, ha = np.radians(lo_a - air), np.radians(hi_a + air)
                if keep is None:  # a root keeps to one side of the open face all its way down
                    aim = a1 if depth == 0 else here
                    keep = -1 if aim < (la + ha) / 2 else 1
                if lo_z < zf < hi_z + 0.05:
                    want = min(want, la) if keep < 0 else max(want, ha)
            err = (want - here + np.pi) % (2 * np.pi) - np.pi
            sgn = 1.0 if ((az(p + side * e) - here + np.pi) % (2 * np.pi) - np.pi) > 0 else -1.0
            steer = 0.0 if flat else float(np.clip(N("rootSteer") * err, -1.2, 1.2)) * sgn
            drift = 0.9 * drift + 0.1 * rng.normal() * 3.0
            d = tdir + side * (steer + float(np.clip(drift, -1.0, 1.0)) * wander)
            d /= np.linalg.norm(d)
            if forks and t >= forks[0] and not flat:  # a fork: a thinner root parts from this one
                forks.pop(0)
                part = np.radians(rng.uniform(fk[4], fk[5])) * (1.0 if rng.random() < 0.5 else -1.0)
                rc = r * fk[3]
                todo.append((p.copy(), here, want + part, rc, max(rc * 0.45, fk[6] * 0.8), wander * 1.4, t, depth + 1, radial))
                thin *= 0.88
            p = p + d * step
        if len(pts) > 4:
            pts = np.array(pts)
            rad = np.array(rad)
            for _ in range(2):  # ease the line
                pts[1:-1] = 0.25 * pts[:-2] + 0.5 * pts[1:-1] + 0.25 * pts[2:]
            for _ in range(6):  # and its thickness: slow swells, no beads
                rad[1:-1] = 0.25 * rad[:-2] + 0.5 * rad[1:-1] + 0.25 * rad[2:]
            rad[-3:] *= np.array(N("rootTip"))  # a root ends in a point, not in a cut
            out.append((pts, rad, np.array(lie), N("rootFlat")))
    # the trunk that sits on the crown: a short broken stub the roots run from
    tr = N("rootTrunk")  # its radius, how deep it sits in the crown, how high it stands over it, its lean (all metres)
    zs = np.linspace(H - tr[1], H + tr[2], 7)
    tp = np.array([[tr[3] * (z - zs[0]) / (zs[-1] - zs[0]), y0 + N("rootKnotBackM"), z] for z in zs])
    trr = tr[0] * np.array([1.25, 1.05, 0.95, 0.9, 0.82, 0.55, 0.04])
    out.append((tp, trr))
    return out


def tubes(lines, segs):
    """Rings round each line: points, triangles, uv (round, along in metres)."""
    V, T, UV = [], [], []
    base = 0
    for line in lines:
        pts, rad = line[0], line[1]
        lie, flat = (line[2], line[3]) if len(line) > 2 else (None, None)  # where it lies on the stone a root is flattened: lower, and wider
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
                o = rad[i] * (np.cos(ph) * nrm + np.sin(ph) * b)
                if lie is not None:
                    up = lie[i] - np.dot(lie[i], tan[i]) * tan[i]
                    up /= max(np.linalg.norm(up), 1e-9)
                    h = np.dot(o, up)
                    o = (o - h * up) * flat[1] + h * up * flat[0]
                V.append(pts[i] + o)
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
