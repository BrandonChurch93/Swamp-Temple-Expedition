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

    def scaled(self, share):
        """The same field, every length by one share: the same carving at another size (a fallen head that is smaller than a standing one)."""
        self.vox = self.vox * float(share)
        self.lo = self.lo * float(share)
        self.ax = [(a * np.float32(share)).astype(np.float32) for a in self.ax]
        self.F = (self.F * np.float32(share)).astype(np.float32)
        return self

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


def worn(F, sigma_cells):
    """Every edge of the field worn round: a bell-shaped mean over sigma_cells cells, axis by axis."""
    r = int(np.ceil(3.0 * sigma_cells))
    if r < 1:
        return F
    w = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma_cells) ** 2).astype(np.float32)
    w /= w.sum()
    for axis in range(3):
        acc = np.zeros_like(F)
        for i, wi in enumerate(w):
            acc += wi * np.roll(F, i - r, axis=axis)  # every border of the grid is air, so the wrap meets air
        F = acc
    return F


def mix(a, b, d, e):
    """a where d is below zero, b above, eased over e: a cut edge, worn by e."""
    t = sstep(d / e + 0.5)
    return a + (b - a) * t


def face_planes(N, H, x, z, upto=None):
    """The face as stone is cut: flat planes that meet in edges. x (across) and z (up)
    in metres; gives the height of the cut face over the block's skin, in metres."""
    ax = np.abs(x)
    k = N("edgeWornM")
    ks = N("edgeSoftM")
    e = N("edgeCutM")
    zband = N("bandBottomZ") * H
    znb = N("noseBaseZ") * H
    zm = N("mouthZ") * H
    zu = N("underLipZ") * H
    # the cheeks: a flat middle, a plane falling back on each side of it
    base = -N("cheekSlope") * smax(ax - N("faceFlatHalfM"), 0.0, ks * 2.0) + 0.0 * z
    # the brow: a shelf that stands out toward its edge, the edge an arch
    bl = np.array(N("browArch"), float)
    zb = (N("browEdgeZ") + np.interp(ax, bl[:, 0], bl[:, 1])) * H
    brow = N("browOutM") * np.clip((zband - z) / (zband - zb), 0.0, 1.0)
    # the eye's hollow: a floor deepest under the brow, a wall toward the nose, one toward the temple
    zl = N("socketLowZ") * H
    floor = -N("socketDepthM") * np.clip((z - zl) / (zb - zl), 0.0, 1.0)
    inner = -N("socketInnerSlope") * (ax - N("socketInnerM"))
    outer = -N("socketOuterSlope") * (N("socketOuterM") - ax)
    sock = np.minimum(smax(smax(floor, inner, k), outer, k), 0.0)
    rel = mix(sock, brow, z - zb, e)
    ez = N("eyeZ") * H
    if upto != "planes":
        # the eye: a band of lid round a blank ball, both almonds
        ex, ez = N("eyeXM"), N("eyeZ") * H

        def almond(a, b):
            R = (a * a + b * b) / (2.0 * b)
            d1 = np.sqrt((ax - ex) ** 2 + (z - (ez - (R - b))) ** 2) - R
            d2 = np.sqrt((ax - ex) ** 2 + (z - (ez + (R - b))) ** 2) - R
            return np.maximum(d1, d2)

        lo_, li_ = N("lidOuterM"), N("lidInnerM")
        a1, a2 = almond(*lo_), almond(*li_)
        ball = N("lidBallM")[0] + N("lidBallM")[1] * np.sqrt(np.clip(-a2 / li_[1], 0.0, 1.0))
        # the lids: a rounded fold round the ball, heavy over it and lighter under it
        across = np.clip(a2 / np.maximum(a2 - a1, 1e-6), 0.0, 1.0)
        lr = N("lidRidgeM")
        upper = sstep((z - ez) / N("lidTurnM") + 0.5)  # 1 over the eye's middle, 0 under it
        heavy = lr[1] + (lr[0] - lr[1]) * upper
        fold = N("lidBandM") + heavy * np.sin(np.pi * across) ** N("lidRidgePower")
        # the eye leans: its upper lid lies back under the brow, its lower lid forward toward the cheek
        lean = N("lidLeanM") * np.clip((z - ez) / lo_[1], -1.0, 1.0)
        eye = mix(ball, fold, a2, e) + lean
        if "eyeSlit" in N.n:  # the lids meet in a cut line across the ball, bowed down toward its ends: how deep, how wide, how far it bows, in metres
            sl_ = N("eyeSlit")
            zs = ez - sl_[2] * ((ax - ex) / li_[0]) ** 2
            eye = eye - sl_[0] * np.exp(-((z - zs) / sl_[1]) ** 2) * sstep(-a2 / e)
        if "eyeSinkM" in N.n:  # the whole eye lies deeper in its hollow, so that the brow stands over it
            eye = eye - N("eyeSinkM")
        rel = mix(eye, rel, a1, e)
        if "lidLine" in N.n:  # a cut line round the lids, where they meet the hollow: how deep, how wide, in metres; a third number, where the data gives one, is the share of the line kept under the eye's middle (0: a crease over the upper lid alone)
            ll = N("lidLine")
            keep = 1.0 if len(ll) < 3 else ll[2] + (1.0 - ll[2]) * upper
            rel = rel - ll[0] * np.exp(-(a1 / ll[1]) ** 2) * keep
        # the inner corner lies deep
        cp = N("eyeCornerPit")
        qc = ((ax - (ex - lo_[0] * cp[0])) / cp[1]) ** 2 + ((z - (ez + cp[2])) / cp[1]) ** 2
        rel = rel - cp[3] * np.exp(-qc)
    # the cheek: a low broad swell under the eye
    cs = N("cheekSwell")
    q = np.sqrt(((ax - cs[0]) / cs[2]) ** 2 + ((z - cs[1] * H) / cs[3]) ** 2)
    rel = rel + cs[4] * sstep(1.0 - q) * sstep((zb - z) / (2.0 * e))
    fold_cut = 0.0
    if upto not in ("planes", "eyes"):
        # the fold from the nose's wing to the mouth's corner
        cf = N("cheekFold")
        fa = (N("noseWingHalfM") + cf[0], znb + cf[1])
        fb = (N("lipHalfM") + cf[2], zm + cf[3])
        fold_cut = cf[4] * sstep(1.0 - line2(ax, z, [fa, fb]) / (cf[5] / 2.0))
        # the nose: a wedge. A flat ridge, a plane down each side, blocks for wings, a flat underside
        zr = (N("browEdgeZ") + N("noseRootDz")) * H
        zt = (N("noseBaseZ") + N("noseTipAboveBase")) * H
        t = np.clip((zr - z) / (zr - zt), 0.0, 1.0)
        ro, to = N("noseRootOutM"), N("noseTipOutM")
        wb = N("noseBridgeHalfM")
        nose = ro + (to - ro) * t - N("noseSideSlope") * smax(ax - (wb[0] + (wb[1] - wb[0]) * t), 0.0, N("edgeNoseM"))
        wing = N("noseWingOutM") - N("noseWingSideSlope") * np.maximum(ax - N("noseWingHalfM"), 0.0) \
            - N("noseWingTopSlope") * np.maximum(z - (znb + N("noseWingTallM")), 0.0)
        nose = smax(nose, wing, ks)
        nb = N("noseBall")  # the tip swells: a blunt ball at the ridge's end
        qb = 1.0 - (ax / nb[0]) ** 2 - ((z - (znb + nb[2])) / nb[1]) ** 2
        nose = smax(nose, nb[3] * np.clip(qb, 0.0, 1.0) ** nb[4] - N("noseBallFall") * np.clip(-qb, 0.0, None), ks)
        ch = N("noseChip")  # the broken tip: a plane across one lower corner
        nose = smin(nose, ch[0] + ch[1] * x + ch[2] * (z - zt), k)
        nose = nose - N("noseTopSlope") * np.maximum(z - zr, 0.0) - N("noseUnderSlope") * np.maximum(znb - z, 0.0)
        # the root of the nose melts into the brows: the join widens toward the top
        melt = 2.0 * k + N("noseRootMeltM") * sstep((z - ez) / np.maximum(zr - ez, 1e-6))
        rel = smax(rel, nose, melt)
    if upto not in ("planes", "eyes", "nose"):
        # the mouth's block and the chin: a line of heights up the middle, planes falling off beside it
        def line(name, zz, ease=False):
            pts = sorted(((N(n) if n else 0.0) + dz, out) for n, dz, out in N(name))
            p = np.array(pts, float)
            if ease:  # no crease at a point of the line
                i = np.clip(np.searchsorted(p[:, 0], zz / H) - 1, 0, len(p) - 2)
                t = sstep((zz / H - p[i, 0]) / (p[i + 1, 0] - p[i, 0]))
                return p[i, 1] + (p[i + 1, 1] - p[i, 1]) * t
            return np.interp(zz / H, p[:, 0], p[:, 1])

        mz = line("muzzleLine", z, True) - N("muzzleSideSlope") * smax(ax - N("muzzleHalfM"), 0.0, ks)
        rel = smax(rel, mz, ks)
        # the lips: full, their height running out toward the corners
        lh = N("lipHalfM")
        taper = np.sqrt(np.clip(1.0 - (ax / lh) ** 2, 0.0, 1.0)) ** N("lipTaperPower")
        zz = zm + (z - zm) / np.maximum(taper, N("lipTaperLeast"))
        # the upper lip's two peaks: its edge dips in the middle
        bow = N("lipBow")
        zz = np.where(zz > zm, zm + (zz - zm) * (1.0 + bow[1] * sstep(1.0 - ax / bow[0])), zz)
        lip = line("lipLine", zz) * taper
        lip = np.where((zz > zu) & (zz < znb), lip, 0.0)
        rel = rel + lip
        # the cut between the lips, deeper at the corners
        cut = N("mouthCutM")
        mc = (cut[0] + (cut[1] - cut[0]) * np.clip(ax / lh, 0.0, 1.0) ** 2) * sstep(1.0 - np.abs(z - zm) / (N("mouthCutWidthM") / 2.0))
        rel = rel - mc * sstep((lh * N("mouthCutReach") - ax) / e + 0.5)
        # the furrow under the nose
        ph = N("philtrum")
        rel = rel - ph[1] * sstep(1.0 - ax / (ph[0] / 2.0)) * sstep((znb - z) / e) * sstep((z - (zm + ph[2] * H)) / e)
        # the chin's boss: a round swell under the lower lip
        cb = N("chinBoss")
        qb = np.sqrt((ax / cb[0]) ** 2 + ((z - cb[2] * H) / cb[1]) ** 2)
        rel = rel + cb[3] * sstep(1.0 - qb)
    rel = rel - fold_cut
    return base + rel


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
    # the headband leans back toward its top; over it the crown closes to a dome
    zb0, zb1 = N("bandBottomZ") * H, N("bandTopZ") * H
    lean = 1.0 - N("bandLean") * np.clip((zs - zb0) / (zb1 - zb0), 0.0, 1.0)
    dome = lean * np.sqrt(np.clip(1.0 - (np.clip(zs - zb1, 0, None) / (H - zb1)) ** 2, 1e-4, 1.0)) ** N("domePower")
    hw, df, db = hw * dome, df * dome, db * dome
    # the courses of the headband: steps outward of the block's skin
    off = np.zeros_like(zs)
    e = N("courseEdgeM")
    # the headband and the crown over it stand out of the face as one course; a seam between them
    off += N("bandOutM") * sstep((zs - N("bandBottomZ") * H) / e + 0.5)
    st = N("bandSecondStep")  # the band in two steps: the upper course stands back
    zst = (N("bandBottomZ") + st[0] * (N("bandTopZ") - N("bandBottomZ"))) * H
    off -= st[1] * sstep((zs - zst) / e + 0.5)
    seam = N("bandSeam")
    off -= seam[1] * sstep(1.0 - np.abs(zs - N("bandTopZ") * H) / (seam[0] / 2.0))
    for at, wide, deep in (N("crownCuts") if "crownCuts" in N.n else ()):  # bands cut round the whole head, as the fallen heads of the unit's approved picture bear across band and crown: each where in the head's height (a share), how wide and how deep in metres; data without the name, or with an empty list, has none
        off -= deep * sstep(1.0 - np.abs(zs - at * H) / (wide / 2.0))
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

    def add(parts, k, cut=False, pad=None):
        """parts: a function of (X, Y, Z) on a box; joined to the stone, or cut from it."""
        lo, hi, fn = parts
        pad = N("partPadM") if pad is None else pad
        s, X, Y, Z = g.box(np.array(lo) - pad, np.array(hi) + pad)
        d = fn(X, Y, Z)
        if cut:
            g.F[s] = smax(g.F[s], -d, k)
        else:
            g.F[s] = smin(g.F[s], d, k)

    def bounds(pts, r):
        p = np.array(pts)
        return p.min(0) - r, p.max(0) + r

    def relief(pts_uz, width, depth):
        """A line cut into (depth > 0) or raised from (depth < 0) the face, seen from the front."""
        P = [(u * W / 2, zf * H) for u, zf in pts_uz]
        p = np.array(P)
        lo = (p[:, 0].min() - width, -D / 2 - m, p[:, 1].min() - width)
        hi = (p[:, 0].max() + width, y0, p[:, 1].max() + width)
        s, X, Y, Z = g.box(lo, hi)
        d2 = line2(X, Z, P)
        c = depth * sstep(1.0 - d2 / (width / 2))
        g.F[s] = g.F[s] + c.astype(np.float32)

    # the face: cut in planes out of the block's front, a height over the block's own skin
    s, X, Y, Z = g.box(g.lo, g.lo + vox * np.array(g.n))
    h = face_planes(N, H, X[:, 0, :].astype(np.float64), Z[:, 0, :].astype(np.float64), upto)
    fade = N("faceFadeDepth")
    dmax = float(df.max())
    front = sstep(((y0 - Y) / dmax - fade[0]) / (fade[1] - fade[0]))
    g.F = (g.F - h[:, None, :].astype(np.float32) * front.astype(np.float32)).astype(np.float32)
    g.F = np.maximum(g.F, -Z)
    if upto in ("planes", "eyes", "nose", "lips"):
        return g

    # the ears: a long form that stands off each side: a rim round a hollow, a long lobe, a spool in the lobe
    eu, el = N("earUpper"), N("earLobe")  # each: its middle up the head (share), its half depth and half height in metres
    # the ear stands off the block's own side at its height (until v58 it reached the side of the layout's box)
    ES = float(np.interp(eu[0] * H, zs, hw)) + N("earProudM")
    for side in (-1.0, 1.0):
        t = N("earThickM")
        xo = side * (ES - N("discProudM") - t)
        yc = y0 + N("earBackM")

        def oval(Y, Z, o):
            a, b = o[1], o[2]
            return (np.sqrt(((Y - yc) / a) ** 2 + ((Z - o[0] * H) / b) ** 2) - 1.0) * min(a, b)

        ez0, ez1 = el[0] * H - el[2], eu[0] * H + eu[2]  # the ear from its lobe's end to its top

        def ear(X, Y, Z):
            d2 = smin(oval(Y, Z, eu), oval(Y, Z, el), N("earJoinM"))
            # the slab is thinner toward its two ends, so that from the front it is no plank
            thin = N("earEndsThinM") * np.clip(np.abs(Z - (ez0 + ez1) / 2) / ((ez1 - ez0) / 2), 0.0, 1.0) ** 2
            return smax(d2, np.abs(X - xo) - (t - thin), N("earRoundM"))

        lo = (xo - t, yc - max(eu[1], el[1]), el[0] * H - el[2])
        hi = (xo + t, yc + max(eu[1], el[1]), eu[0] * H + eu[2])
        add((np.array(lo), np.array(hi), ear), N("earBlendM"))
        dc = (side * (ES - N("discThickM")), yc, N("discZ") * H)
        dr = N("discRadiusM")

        def disc(X, Y, Z, dc=dc, dr=dr):
            rad = np.sqrt((Y - dc[1]) ** 2 + (Z - dc[2]) ** 2)
            return np.maximum(rad - dr, np.abs(X - dc[0]) - N("discThickM"))

        h2 = (N("discThickM"), dr, dr)
        add((np.array(dc) - h2, np.array(dc) + h2, disc), N("discBlendM"))
        # cut into the ear's outer face: the hollow inside its rim, and the rings of the spool
        mc = m + N("earChannel")[0]  # room for the channel round the ear
        s, X, Y, Z = g.box((min(lo[0], hi[0], side * ES) - m, lo[1] - mc, lo[2] - mc), (max(lo[0], hi[0], side * ES) + m, hi[1] + mc, hi[2] + mc))
        rad = np.sqrt((Y - dc[1]) ** 2 + (Z - dc[2]) ** 2)
        cdepth = np.zeros(np.broadcast_shapes(X.shape, Y.shape, Z.shape), np.float32)
        for rr in N("discRingsAt"):
            cdepth = cdepth + N("discRingDepthM") * sstep(1.0 - np.abs(rad - rr * dr) / (N("discRingWidthM") / 2))
        eh = N("earHollow")  # how wide the rim, how deep the hollow, how soft its edge (metres), and how far over the spool it ends
        inset = -oval(Y, Z, eu)  # how far inside the upper ear's outline a point lies, in metres
        hollow = eh[1] * sstep((inset - eh[0]) / eh[2]) * sstep((rad - dr - eh[3]) / eh[2])
        er = N("earInnerRidge")  # a ridge left standing in the hollow, round the bowl of the ear: its inset from the outline, its height and its width in metres
        ra = N("earRidgeArc")  # the ridge is no closed ring: the direction of its middle (degrees, 0 back, 90 up), and from which to which cosine round that it fades in
        turn = np.arctan2(Z - eu[0] * H, Y - yc) - np.radians(ra[0])
        arc = sstep((np.cos(turn) - ra[1]) / (ra[2] - ra[1]))
        hollow = hollow - np.minimum(hollow, er[1] * arc * sstep(1.0 - np.abs(inset - er[0]) / (er[2] / 2)))
        cdepth = cdepth + hollow
        ch = N("earChannel")  # a channel cut into the side of the head round the whole ear, so that the ear stands as a relief: its width and its depth in metres
        outline = smin(oval(Y, Z, eu), oval(Y, Z, el), N("earJoinM"))  # how far outside the ear's outline a point lies, in metres
        cdepth = cdepth + ch[1] * sstep(1.0 - np.abs(outline - ch[0] / 2) / (ch[0] / 2))
        outer = (side * X) > (side * xo)
        g.F[s] = g.F[s] + (cdepth * outer).astype(np.float32)
    if upto == "ears":
        return g

    # the second head's headdress (the sheet T-H, the layout's "flat disc and fringe"): a broad flat disc with grooves
    # round its rim lies on the band in the place of the upper band and the crown, and a fringe of rods of unlike
    # length hangs from the band's lower edge over the brow. A head whose data has neither (the first number of
    # flatDisc and of fringe is 0) is untouched by this: its field stays bit for bit.
    fd = N("flatDisc")
    if fd[0] > 0:
        _, XD, YD, ZD = g.box(g.lo, g.lo + vox * np.array(g.n))
        zu, rx, ry = fd[1] * H, fd[2] * W / 2, fd[3] * D / 2
        rim = (((np.abs(XD) / rx) ** fd[5] + (np.abs(YD - fd[4] * D / 2) / ry) ** fd[5]) ** (1.0 / fd[5]) - 1.0) * min(rx, ry)
        ztop = fd[9] * H if len(fd) > 9 else H  # the disc's top: the top of the layout's box, or over it by a tenth number (the sheet T-H: the disc is near a third of its head's height)
        zgr = zu + (ztop - zu) * (fd[10] if len(fd) > 10 else 1.0)  # the grooves keep to this share of the rim's height from the underside (an eleventh number; without one the whole rim)
        for i in range(int(fd[6])):  # the grooves round the rim, evenly up that height
            zg = zu + (zgr - zu) * (i + 1) / (int(fd[6]) + 1)
            rim = rim + fd[7] * sstep(1.0 - np.abs(ZD - zg) / (fd[8] / 2))
        g.F = np.maximum(g.F, ZD - zu)  # the block ends at the disc's underside
        g.F = np.minimum(g.F, np.maximum(rim, np.maximum(zu - ZD, ZD - ztop))).astype(np.float32)
        del rim, XD, YD, ZD
    fr = N("fringe")
    if fr[0] > 0:
        frng = np.random.default_rng(seed + int(fr[8]))  # a stream of its own: no other draw of the head moves
        zt = N("bandBottomZ") * H
        for i in range(int(fr[0])):
            x = (2.0 * i / max(int(fr[0]) - 1, 1) - 1.0) * fr[1] * W / 2
            long = (fr[3] + (fr[2] - fr[3]) * frng.random()) * H  # drawn whatever becomes of the rod
            if len(fr) > 11:  # over the nose the rods end higher (the sheet T-H): inside fr[11] of the middle (share of half the width) a rod keeps the share fr[12] of its length at the middle, rising to its whole length at that zone's edge
                long = long * (fr[12] + (1.0 - fr[12]) * sstep(abs(x) / (fr[11] * W / 2)))
            under = fr[15] if len(fr) > 15 and fr[15] > 0 else None  # a sixteenth number over 0: the rod hangs from under the band's lower edge (the sheet T-H: a plain band over the rods' tops), its line taken from the skin this many metres under that edge and its top cut flat at the edge; without it the rod's top lies on the band's face
            yb = g.front_y(x, zt + fr[4]) if under is None else g.front_y(x, zt - under)
            if yb is None:
                continue
            pts = []
            for j in range(int(fr[7]) + 1):  # the rod lies on the skin under the band, and bridges a hollow deeper than fr[6]
                z = zt + fr[4] - (long + fr[4]) * j / int(fr[7])
                y = g.front_y(x, z) if under is None or z < zt - under else yb
                pts.append((x, (yb if y is None else min(y, yb + fr[6])) + fr[5], z))
            lo_, hi_ = bounds(pts, fr[4])
            thin = fr[14] if len(fr) > 14 and fr[14] > 0 else 1.0  # a fifteenth number over 0: the rod is a slat, as thick front to back as this share of its width (the sheet T-H: broad flat slats); without it round
            if under is not None:  # cut flat at the band's lower edge above and, by the fourteenth number, at its end below
                flat = len(fr) > 13 and fr[13] > 0
                add((lo_, hi_, lambda X, Y, Z, pts=pts, zend=zt - long, flat=flat: np.maximum(np.maximum(tube(X, Y, Z, pts, [fr[4]] * len(pts), thin), Z - zt), (zend - Z) if flat else -1e9)), fr[9], pad=fr[10])
            elif len(fr) > 13 and fr[13] > 0:  # a fourteenth number over 0: the rod ends flat, a cut bar (the sheet T-H), not round
                add((lo_, hi_, lambda X, Y, Z, pts=pts, zend=zt - long: np.maximum(tube(X, Y, Z, pts, [fr[4]] * len(pts), thin), zend - Z)), fr[9], pad=fr[10])
            else:
                add((lo_, hi_, lambda X, Y, Z, pts=pts: tube(X, Y, Z, pts, [fr[4]] * len(pts), thin)), fr[9], pad=fr[10])
    # the side behind the ear: the cloth of the headband hangs down there, a flap in low relief, a groove inside its edge, pleats across it
    fl = N("sideFlap")
    if fl[4] > 0:
        for side in (-1.0, 1.0):
            xa, xb = sorted((side * fl[9] * W / 2, side * (W / 2 + m)))
            s, X, Y, Z = g.box((xa, y0 + fl[0] - fl[5], fl[2] * H - fl[5]), (xb, y0 + fl[1] + fl[5], fl[3] * H + fl[5]))
            inside = np.minimum(np.minimum(Y - (y0 + fl[0]), (y0 + fl[1]) - Y), np.minimum(Z - fl[2] * H, fl[3] * H - Z))  # metres inside the flap's outline
            up = fl[4] * sstep(inside / fl[5] + 0.5)
            cut = fl[8] * sstep(1.0 - np.abs(inside - fl[6]) / (fl[7] / 2.0))
            for i in range(int(fl[10])):
                zp = (fl[2] + (fl[3] - fl[2]) * (i + 1) / (fl[10] + 1)) * H
                cut = np.maximum(cut, fl[8] * sstep(1.0 - np.abs(Z - zp) / (fl[7] / 2.0)) * (inside > fl[6]))
            g.F[s] = g.F[s] - (up - cut).astype(np.float32)
    # the joints of the headband's blocks: on the front, on both sides and on the back
    zb0, zb1 = N("bandBottomZ") + N("bandJointInset"), N("bandTopZ") - N("bandJointInset")
    if fd[0] > 0:  # under a flat disc the band's joints end at the disc's underside
        zb1 = min(zb1, fd[1] - N("bandJointInset"))
    jw, jd = N("bandJointWidthM"), N("bandJointDepthM")
    for u in N("bandJointsFrontU"):
        relief([(u, zb0), (u, zb1)], jw, jd)
    bj = N("bandJointsRound")
    for yj in bj[0]:
        s, X, Y, Z = g.box((-W / 2 - m, y0 + yj - jw, zb0 * H), (W / 2 + m, y0 + yj + jw, zb1 * H))
        c = jd * sstep(1.0 - np.abs(Y - (y0 + yj)) / (jw / 2)) * (np.abs(X) > bj[2] * W / 2) * (Z > zb0 * H) * (Z < zb1 * H)
        g.F[s] = g.F[s] + c.astype(np.float32)
    for u in bj[1]:
        s, X, Y, Z = g.box((u * W / 2 - jw, y0 + bj[3], zb0 * H), (u * W / 2 + jw, D / 2 + m, zb1 * H))
        c = jd * sstep(1.0 - np.abs(X - u * W / 2) / (jw / 2)) * (Y > y0 + bj[3]) * (Z > zb0 * H) * (Z < zb1 * H)
        g.F[s] = g.F[s] + c.astype(np.float32)
    # one pass that wears every edge: the sheet has no crisp edge anywhere
    g.F = worn(g.F, N("wearRoundM") / vox)
    g.F = np.maximum(g.F, -(g.ax[2][None, None, :]))
    if upto == "joints":
        return g

    # wear: the stone's skin moves in and out a little, large and small, by the seed
    rng = np.random.default_rng(seed)
    for cellM, ampM in N("wear"):
        g.F += (ampM * noise3(g.F.shape, max(cellM / vox, 1.0), rng)).astype(np.float32)
    # the nose's broken tip: a flat rough face, cut across the tip
    nk = N("noseBreak")  # where across (share), how far over the nose's base (share of the height), how deep behind the tip (metres), which way the break faces (three parts), how rough, the size of its grain, how far it reaches (metres)
    bx = nk[0] * W / 2
    tips = [(g.front_y(bx, zz), zz) for zz in np.arange(N("noseBaseZ") * H, (N("noseBaseZ") + nk[1]) * H, vox)]
    tips = [q for q in tips if q[0] is not None]
    if tips and nk[2] > 0:
        by, bz = min(tips)  # the foremost point of the nose
        nrm = np.array(nk[3:6], float)
        nrm /= np.linalg.norm(nrm)
        tip = np.array([bx, by, bz])
        c = tip - nrm * nk[2]
        s, X, Y, Z = g.box(tip - nk[8], tip + nk[8])
        plane = (X - c[0]) * nrm[0] + (Y - c[1]) * nrm[1] + (Z - c[2]) * nrm[2]
        rough = nk[6] * np.clip(noise3(plane.shape, max(nk[7] / vox, 1.0), np.random.default_rng(seed + 5)), -N("noseChipRoughMost"), N("noseChipRoughMost"))
        near = nk[8] - np.sqrt((X - tip[0]) ** 2 + (Y - tip[1]) ** 2 + (Z - tip[2]) ** 2)  # only the tip is broken off
        g.F[s] = smax(g.F[s], np.minimum(plane + rough, near).astype(np.float32), N("noseBreakEdgeM"))
    # chips knocked off the edges: blunt bites at seeded places on the skin
    nchips = N("chipCount")
    lo_r, hi_r = N("chipRadiusM")
    # first the spalls of the skin, then the bites out of the headband's lower edge
    bc = N("bandChips")
    ca = N("chipAcrossMost")  # how far from the middle a spall may sit, as a share of half the width
    places = [(rng.uniform(-ca, ca), rng.uniform(*N("chipZ")), rng.uniform(lo_r, hi_r), True) for _ in range(nchips)]
    places += [(rng.uniform(-bc[1], bc[1]), N("bandBottomZ") + rng.uniform(bc[2], bc[3]), rng.uniform(bc[4], bc[5]), False) for _ in range(int(bc[0]))]
    for u, zf, r, flat in places:
        x = u * W / 2; z = zf * H
        y = g.front_y(x, z)
        if y is None:
            continue
        ya, yb = g.front_y(x - r, z), g.front_y(x + r, z)
        if flat and (ya is None or yb is None or max(abs(ya - y), abs(yb - y)) > N("chipFlatness") * r):
            continue  # a spall comes off a flat of the skin, not out of a hollow
        c = (x + rng.uniform(-r, r) * N("chipAsideShare"), y - r * rng.uniform(*N("chipOut")), z)
        cs = N("chipStretch")  # a bite's half sizes as parts of its radius: across, then upward
        rr = (r * rng.uniform(*cs[0]), r, r * rng.uniform(*cs[1]))
        s, X, Y, Z = g.box(np.array(c) - 2 * np.array(rr), np.array(c) + 2 * np.array(rr))
        g.F[s] = smax(g.F[s], -ell(X, Y, Z, c, rr), N("chipEdgeM"))
    bb = N("bandBreak")  # the band's broken lower edge: where across, how far over the lower edge (shares), how large, how far out of the skin its middle lies (share of its size), how wide and how tall (shares)
    x, z = bb[0] * W / 2, (N("bandBottomZ") + bb[1]) * H
    y = g.front_y(x, z)
    if y is not None and bb[2] > 0:
        c = (x, y - bb[2] * bb[3], z)
        rr = (bb[2] * bb[4], bb[2], bb[2] * bb[5])
        s, X, Y, Z = g.box(np.array(c) - 2 * np.array(rr), np.array(c) + 2 * np.array(rr))
        g.F[s] = smax(g.F[s], -ell(X, Y, Z, c, rr), N("chipEdgeM"))
    g.F = np.maximum(g.F, -(g.ax[2][None, None, :]))
    return g
