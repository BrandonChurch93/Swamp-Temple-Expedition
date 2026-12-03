"""The field of the sample causeway head: a number for every point of a grid,
below zero inside the stone and above zero outside. Pure numpy; the sculpt
script meshes the zero surface. Every number of the shape is read from the
data file beside this script (head.json); none is written here."""
import json
import numpy as np


class Data:
    def __init__(self, path):
        with open(path) as f:
            self.j = json.load(f)
        self.n = self.j["numbers"]
        self.m = self.j.get("measured", {})

    def __call__(self, name):
        if name in self.m:  # a height measured on the sheet by code
            return self.m[name]["v"]
        return self.n[name]["v"]


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0.0, 1.0)
    return b + (a - b) * h - k * h * (1.0 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def sstep(t):
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def ell(X, Y, Z, c, r):
    qx, qy, qz = (X - c[0]) / r[0], (Y - c[1]) / r[1], (Z - c[2]) / r[2]
    k0 = np.sqrt(qx * qx + qy * qy + qz * qz)
    k1 = np.sqrt((qx / r[0]) ** 2 + (qy / r[1]) ** 2 + (qz / r[2]) ** 2)
    return k0 * (k0 - 1.0) / np.maximum(k1, 1e-9)


def rbox(X, Y, Z, c, h, r):
    qx = np.abs(X - c[0]) - (h[0] - r)
    qy = np.abs(Y - c[1]) - (h[1] - r)
    qz = np.abs(Z - c[2]) - (h[2] - r)
    out = np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2 + np.maximum(qz, 0) ** 2)
    return out + np.minimum(np.maximum(qx, np.maximum(qy, qz)), 0.0) - r


def tube(X, Y, Z, pts, radii, flat=1.0):
    """A bent rod through pts with a radius at each; flat < 1 squeezes it front to back."""
    d = None
    for i in range(len(pts) - 1):
        a, b = np.asarray(pts[i], float), np.asarray(pts[i + 1], float)
        ab = b - a
        px, py, pz = X - a[0], (Y - a[1]) / flat, Z - a[2]
        aby = ab[1] / flat
        den = ab[0] ** 2 + aby ** 2 + ab[2] ** 2
        t = np.clip((px * ab[0] + py * aby + pz * ab[2]) / den, 0.0, 1.0)
        dx, dy, dz = px - t * ab[0], py - t * aby, pz - t * ab[2]
        di = np.sqrt(dx * dx + dy * dy + dz * dz) - (radii[i] + (radii[i + 1] - radii[i]) * t)
        di = di * min(flat, 1.0)
        d = di if d is None else np.minimum(d, di)
    return d


def line2(A, B, pts):
    """Distance in a plane (A, B the two coordinates) to a bent line through pts."""
    d = None
    for i in range(len(pts) - 1):
        a, b = pts[i], pts[i + 1]
        abx, aby = b[0] - a[0], b[1] - a[1]
        den = abx * abx + aby * aby
        t = np.clip(((A - a[0]) * abx + (B - a[1]) * aby) / den, 0.0, 1.0)
        di = np.sqrt((A - a[0] - t * abx) ** 2 + (B - a[1] - t * aby) ** 2)
        d = di if d is None else np.minimum(d, di)
    return d


class Grid:
    def __init__(self, lo, hi, vox):
        self.vox = float(vox)
        self.lo = np.array(lo, np.float64)
        self.n = [int(np.ceil((hi[i] - lo[i]) / vox)) + 1 for i in range(3)]
        self.ax = [(lo[i] + vox * np.arange(self.n[i])).astype(np.float32) for i in range(3)]
        self.F = np.full(self.n, 1.0e3, np.float32)

    def box(self, lo, hi):
        sl = []
        for i in range(3):
            a = max(0, int(np.floor((lo[i] - self.lo[i]) / self.vox)) - 1)
            b = min(self.n[i], int(np.ceil((hi[i] - self.lo[i]) / self.vox)) + 2)
            sl.append(slice(a, b))
        X = self.ax[0][sl[0]][:, None, None]
        Y = self.ax[1][sl[1]][None, :, None]
        Z = self.ax[2][sl[2]][None, None, :]
        return tuple(sl), X, Y, Z

    def front_y(self, x, z):
        """Where the stone begins, coming from the front, on the line through (x, z)."""
        i = int(round((x - self.lo[0]) / self.vox))
        k = int(round((z - self.lo[2]) / self.vox))
        i = min(max(i, 0), self.n[0] - 1)
        k = min(max(k, 0), self.n[2] - 1)
        col = self.F[i, :, k]
        inside = np.nonzero(col < 0.0)[0]
        if len(inside) == 0:
            return None
        j = int(inside[0])
        if j == 0:
            return float(self.ax[1][0])
        f0, f1 = float(col[j - 1]), float(col[j])
        t = f0 / (f0 - f1)
        return float(self.ax[1][j - 1]) + t * self.vox


def noise3(shape, cells, rng):
    """Smooth noise over a block of cells: random numbers on a coarse lattice, eased between."""
    out = None
    idx = []
    for ax, n in enumerate(shape):
        t = np.arange(n) / cells
        i0 = np.floor(t).astype(int)
        f = t - i0
        idx.append((i0, f * f * (3 - 2 * f)))
    lat = rng.standard_normal([int(np.ceil(n / cells)) + 2 for n in shape]).astype(np.float32)
    (i, fi), (j, fj), (k, fk) = idx
    a = lat[i][:, j][:, :, k]
    def L(di, dj, dk):
        return lat[i + di][:, j + dj][:, :, k + dk]
    fi = fi[:, None, None].astype(np.float32); fj = fj[None, :, None].astype(np.float32); fk = fk[None, None, :].astype(np.float32)
    c00 = L(0, 0, 0) * (1 - fi) + L(1, 0, 0) * fi
    c10 = L(0, 1, 0) * (1 - fi) + L(1, 1, 0) * fi
    c01 = L(0, 0, 1) * (1 - fi) + L(1, 0, 1) * fi
    c11 = L(0, 1, 1) * (1 - fi) + L(1, 1, 1) * fi
    c0 = c00 * (1 - fj) + c10 * fj
    c1 = c01 * (1 - fj) + c11 * fj
    return c0 * (1 - fk) + c1 * fk


def build(data, size, vox, upto=None, seed=0):
    """size: the layout's box of the head (wide, tall, deep), in metres.
    upto: stop after a named stage (a working look at one stage)."""
    N = data
    W, H, D = size
    m = N("gridMarginM")
    g = Grid((-W / 2 - m, -D / 2 - m, -m), (W / 2 + m, D / 2 + m, H + m), vox)
    zs = g.ax[2].astype(np.float64)

    def prof(name):
        p = np.array(N(name), float)
        v = np.interp(zs / H, p[:, 0], p[:, 1])
        s = max(N("profileSmoothM") / vox, 1e-3)
        r = int(np.ceil(3 * s))
        kx = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2)
        kx /= kx.sum()
        return np.convolve(np.pad(v, r, mode="edge"), kx, mode="valid")

    hw = prof("blockHalfWidth") * W / 2
    df = prof("faceDepth") * D
    db = prof("backDepth") * D
    # the crown: the block closes to a low dome
    zd = N("domeFromZ") * H
    dome = np.sqrt(np.clip(1.0 - (np.clip(zs - zd, 0, None) / (H - zd)) ** 2, 1e-4, 1.0)) ** N("domePower")
    hw, df, db = hw * dome, df * dome, db * dome
    # the courses of the headband: steps outward of the block's skin
    off = np.zeros_like(zs)
    e = N("courseEdgeM")
    rim = N("crownRim")
    courses = [(N("bandBottomZ"), N("bandTopZ"), N("courseOut")[0]), (N("bandTopZ") + rim[0], rim[1], N("courseOut")[1])]
    for z0, z1, t in courses:
        off += t * sstep((zs - z0 * H) / e + 0.5) * (1.0 - sstep((zs - z1 * H) / e + 0.5))
    y0 = D / 2 - N("backDepthAtWidest") * D  # the block's own axis, set so the back stands on the box's back
    nF, nB = N("cornerPowerFront"), N("cornerPowerBack")

    sl, X, Y, Z = g.box(g.lo, g.lo + vox * np.array(g.n))
    HW = hw.astype(np.float32)[None, None, :]
    yy = Y - y0
    front = yy < 0
    HD = np.where(front, df.astype(np.float32)[None, None, :], db.astype(np.float32)[None, None, :])
    n = np.where(front, nF, nB).astype(np.float32)
    q = (np.abs(X) / HW) ** n + (np.abs(yy) / HD) ** n
    F = (q ** (1.0 / n) - 1.0) * np.minimum(HW, HD) - off.astype(np.float32)[None, None, :]
    F = np.maximum(F, -Z)  # it stands on the plinth
    F = np.maximum(F, Z - H)
    g.F = F.astype(np.float32)
    g.y0 = y0
    del q, HD, n, front, yy
    if upto == "block":
        return g

    def pt(u, zf, out):
        x, z = u * W / 2, zf * H
        y = g.front_y(x, z)
        if y is None:
            y = y0
        return (x, y - out, z)

    def add(parts, k, cut=False, pad=0.25):
        """parts: a function of (X, Y, Z) on a box; joined to the stone, or cut from it."""
        lo, hi, fn = parts
        s, X, Y, Z = g.box(np.array(lo) - pad, np.array(hi) + pad)
        d = fn(X, Y, Z)
        if cut:
            g.F[s] = smax(g.F[s], -d, k)
        else:
            g.F[s] = smin(g.F[s], d, k)

    def bounds(pts, r):
        p = np.array(pts)
        return p.min(0) - r, p.max(0) + r

    def relief(pts_uz, width, depth, zpad=0.1):
        """A line cut into (depth > 0) or raised from (depth < 0) the face, seen from the front."""
        P = [(u * W / 2, zf * H) for u, zf in pts_uz]
        p = np.array(P)
        lo = (p[:, 0].min() - width, -D / 2 - m, p[:, 1].min() - width)
        hi = (p[:, 0].max() + width, y0, p[:, 1].max() + width)
        s, X, Y, Z = g.box(lo, hi)
        d2 = line2(X, Z, P)
        c = depth * sstep(1.0 - d2 / (width / 2))
        g.F[s] = g.F[s] + c.astype(np.float32)

    for side in (-1.0, 1.0):
        # the cheekbone, before anything is cut
        c = pt(side * N("cheekU"), N("cheekZ"), -N("cheekSinkM"))
        r = N("cheekRadiiM")
        add((np.array(c) - r, np.array(c) + r, lambda X, Y, Z, c=c, r=r: ell(X, Y, Z, c, r)), N("cheekBlendM"))
    # the mound of the mouth and the chin
    c = pt(0.0, N("mouthZ"), -N("muzzleSinkM"))
    r = N("muzzleRadiiM")
    add((np.array(c) - r, np.array(c) + r, lambda X, Y, Z: ell(X, Y, Z, c, r)), N("muzzleBlendM"))
    c2 = pt(0.0, N("chinZ"), -N("chinSinkM"))
    r2 = N("chinRadiiM")
    add((np.array(c2) - r2, np.array(c2) + r2, lambda X, Y, Z: ell(X, Y, Z, c2, r2)), N("chinBlendM"))
    if upto == "mounds":
        return g

    # the eyes: a hollow under the brow, a lid in it, the brow over it
    for side in (-1.0, 1.0):
        eu, ez = side * N("eyeU"), N("eyeZ")
        c = pt(eu, ez, -N("socketSinkM"))
        r = N("socketRadiiM")
        r = (r[0], r[1], (N("browEdgeZ") - ez) * H)  # its top is the measured edge of the brow
        kt, kb = N("socketBlendM"), N("socketBlendBelowM")
        s, X, Y, Z = g.box(np.array(c) - np.array(r) - 0.25, np.array(c) + np.array(r) + 0.25)
        k = kb + (kt - kb) * sstep((Z - c[2]) / r[2] + 0.5)
        g.F[s] = smax(g.F[s], -ell(X, Y, Z, c, r), k)
    for side in (-1.0, 1.0):
        eu, ez = side * N("eyeU"), N("eyeZ")
        c = pt(eu, ez, -N("lidSinkM"))
        r = N("lidRadiiM")
        dz = N("lidAlmondShiftM")
        ca, cb = (c[0], c[1], c[2] + dz), (c[0], c[1], c[2] - dz)
        ra = (r[0], r[1], r[2] + dz)

        def lid(X, Y, Z, ca=ca, cb=cb, ra=ra):
            return smax(ell(X, Y, Z, ca, ra), ell(X, Y, Z, cb, ra), N("lidEdgeM"))

        add((np.array(c) - ra, np.array(c) + ra, lid), N("lidBlendM"))
        bp = [pt(side * u, N("browEdgeZ") + dz, o) for u, dz, o in N("browLine")]
        br = N("browRadiiM")
        lo, hi = bounds(bp, max(br))
        add((lo, hi, lambda X, Y, Z, bp=bp, br=br: tube(X, Y, Z, bp, br)), N("browBlendM"))
    if upto == "eyes":
        return g

    # the nose: a ridge from between the brows to a blunt tip, two wings, a flat underside
    nz0, nz1 = N("browEdgeZ"), N("noseBaseZ") + N("noseTipAboveBase")
    npts = [pt(0.0, nz0 + (nz1 - nz0) * t, o) for t, o in N("noseLine")]
    nr = N("noseRadiiM")
    wings = []
    for side in (-1.0, 1.0):
        wings.append(pt(side * N("noseWingU"), N("noseBaseZ") + N("noseWingAboveBase"), N("noseWingOutM")))
    wr = N("noseWingRadiiM")
    zb = N("noseBaseZ") * H
    tip = npts[-1]

    def nose(X, Y, Z):
        d = tube(X, Y, Z, npts, nr)
        for wc in wings:
            d = smin(d, ell(X, Y, Z, wc, wr), N("noseWingBlendM"))
        under = (zb - Z) + N("noseUnderTilt") * (Y - tip[1])
        return smax(d, under, N("noseUnderEdgeM"))

    lo, hi = bounds(npts + wings, max(nr) + max(wr))
    add((lo, hi, nose), N("noseBlendM"))
    for side in (-1.0, 1.0):
        c = (side * N("nostrilU") * W / 2, tip[1] + N("nostrilBackM"), zb)
        r = N("nostrilRadiiM")
        add((np.array(c) - r, np.array(c) + r, lambda X, Y, Z, c=c, r=r: ell(X, Y, Z, c, r)), N("nostrilBlendM"), cut=True)
    if upto == "nose":
        return g

    # the lips: two rolls on the mound, a cut between them
    for name in ("lipUpper", "lipLower"):
        lp = [pt(u, N("mouthZ") + dz, o) for u, dz, o in N(name + "Line")]
        lr = N(name + "RadiiM")
        lo, hi = bounds(lp, max(lr))
        add((lo, hi, lambda X, Y, Z, lp=lp, lr=lr: tube(X, Y, Z, lp, lr, N("lipFlat"))), N("lipBlendM"))
    relief([(u, N("mouthZ") + dz) for u, dz in N("mouthLine")], N("mouthLineWidthM"), N("mouthLineDepthM"))
    pg = N("philtrumGap")
    relief([(0.0, N("noseBaseZ") - pg[0]), (0.0, N("mouthZ") + pg[1])], N("philtrumWidthM"), N("philtrumDepthM"))
    for side in (-1.0, 1.0):
        relief([(side * u, zf) for u, zf in N("foldLine")], N("foldWidthM"), N("foldDepthM"))
        relief([(side * u, N("eyeZ") + dz) for u, dz in N("lidLine")], N("lidLineWidthM"), N("lidLineDepthM"))
        # the line cut round the lid: the outline of the almond
        lr, dzl = N("lidRadiiM"), N("lidAlmondShiftM")
        ring = []
        for sgn in (1.0, -1.0):
            ts = np.linspace(-1, 1, 13) if sgn > 0 else np.linspace(1, -1, 13)
            for tt in ts:
                xx = tt * lr[0] * N("lidRimAt")
                zz = sgn * ((lr[2] + dzl) * np.sqrt(max(1 - (xx / lr[0]) ** 2, 0.0)) - dzl) * N("lidRimAt")
                ring.append(((side * N("eyeU") * W / 2 + xx) / (W / 2), N("eyeZ") + max(zz * sgn, 0) * sgn / H))
        ring.append(ring[0])
        relief(ring, N("lidRimWidthM"), N("lidRimDepthM"))
    if upto == "lips":
        return g

    # the ears: a long slab on each side, a disc in its lobe
    for side in (-1.0, 1.0):
        ez0, ez1 = N("earZ")[0] * H, N("earZ")[1] * H
        t = N("earThickM")
        xo = side * (W / 2 - t - N("discProudM"))
        yc = y0 + N("earBackM")
        c = (xo, yc, (ez0 + ez1) / 2)
        h = (t, N("earHalfDeepM"), (ez1 - ez0) / 2)
        add((np.array(c) - h, np.array(c) + h, lambda X, Y, Z, c=c, h=h: rbox(X, Y, Z, c, h, N("earRoundM"))), N("earBlendM"))
        dc = (side * (W / 2 - N("discThickM")), yc, N("discZ") * H)
        dr = N("discRadiusM")

        def disc(X, Y, Z, dc=dc, dr=dr):
            rad = np.sqrt((Y - dc[1]) ** 2 + (Z - dc[2]) ** 2)
            d = np.maximum(rad - dr, np.abs(X - dc[0]) - N("discThickM"))
            return d

        h2 = (N("discThickM"), dr, dr)
        add((np.array(dc) - h2, np.array(dc) + h2, disc), N("discBlendM"))
        # rings cut into the disc and a line round the slab, seen from the side
        lo = (min(xo, side * W / 2) - 0.02, yc - N("earHalfDeepM") - 0.05, ez0 - 0.05)
        hi = (max(xo, side * W / 2) + m, yc + N("earHalfDeepM") + 0.05, ez1 + 0.05)
        s, X, Y, Z = g.box(lo, hi)
        rad = np.sqrt((Y - dc[1]) ** 2 + (Z - dc[2]) ** 2)
        cdepth = np.zeros(np.broadcast_shapes(X.shape, Y.shape, Z.shape), np.float32)
        for rr in N("discRingsAt"):
            cdepth = cdepth + N("discRingDepthM") * sstep(1.0 - np.abs(rad - rr * dr) / (N("discRingWidthM") / 2))
        inset = N("earLineInsetM")
        qy = np.abs(Y - yc) - (N("earHalfDeepM") - inset - N("earRoundM"))
        qz = np.abs(Z - c[2]) - ((ez1 - ez0) / 2 - inset - N("earRoundM"))
        rr2 = np.sqrt(np.maximum(qy, 0) ** 2 + np.maximum(qz, 0) ** 2) + np.minimum(np.maximum(qy, qz), 0) - N("earRoundM")
        cdepth = cdepth + N("earLineDepthM") * sstep(1.0 - np.abs(rr2) / (N("earLineWidthM") / 2)) * (rad > dr + N("earLineWidthM"))
        outer = (side * X) > (W / 2 - 2 * t - N("discProudM"))
        g.F[s] = g.F[s] + (cdepth * outer).astype(np.float32)
    if upto == "ears":
        return g

    # the joints of the headband's blocks
    zb0, zb1 = N("bandBottomZ") + N("bandJointInset"), N("bandTopZ") - N("bandJointInset")
    for u in N("bandJointsFrontU"):
        relief([(u, zb0), (u, zb1)], N("bandJointWidthM"), N("bandJointDepthM"))
    if upto == "joints":
        return g

    # wear: the stone's skin moves in and out a little, large and small, by the seed
    rng = np.random.default_rng(seed)
    for cellM, ampM in N("wear"):
        g.F += (ampM * noise3(g.F.shape, max(cellM / vox, 1.0), rng)).astype(np.float32)
    # chips knocked off the edges: blunt bites at seeded places on the skin
    nchips = N("chipCount")
    lo_r, hi_r = N("chipRadiusM")
    for _ in range(nchips):
        u = rng.uniform(-0.95, 0.95); zf = rng.uniform(*N("chipZ"))
        x = u * W / 2; z = zf * H
        y = g.front_y(x, z)
        if y is None:
            continue
        r = rng.uniform(lo_r, hi_r)
        c = (x + rng.uniform(-r, r) * 0.3, y - r * rng.uniform(*N("chipOut")), z)
        rr = (r * rng.uniform(0.8, 1.6), r, r * rng.uniform(0.6, 1.2))
        s, X, Y, Z = g.box(np.array(c) - 2 * np.array(rr), np.array(c) + 2 * np.array(rr))
        g.F[s] = smax(g.F[s], -ell(X, Y, Z, c, rr), N("chipEdgeM"))
    g.F = np.maximum(g.F, -(g.ax[2][None, None, :]))
    return g
