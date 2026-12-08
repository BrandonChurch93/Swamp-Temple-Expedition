"""A stone floor or wall of the causeway (a step of the flight, the paved way, a kerb, a side wall, a wing of
the heads' platform): cut stone inside the layout's own box of the thing. On its top lie slabs between
joints, each sunk a little by the seed; where the walker treads the top is worn hollow; its upright faces
show courses of blocks under the top one; its edges are worn and bitten, by the seed. A field, as the
plinth's is (plinth.py); sculpt_head.py --stone makes the mesh, the maps and the file from it. It never
passes the layout's box. Every number comes from the data file beside the script."""
import numpy as np

import form


def cell(N, size):
    """The side of one cell of the field: the fine cell, or a coarser one where the box is large, so that the
    field holds no more cells than the data file allows."""
    m = N("gridMarginM")
    room = (size[0] + 2 * m) * (size[1] + 2 * m) * (size[2] + 2 * m)
    return max(N("voxelFineM"), float((room / N("stoneCellsMost")) ** (1.0 / 3.0)))


def cut(g, lo, hi, out, soft):
    """Stone taken away inside a part of the field: where `out` (given the part's own X, Y, Z and field) is above zero."""
    s, X, Y, Z = g.box(np.array(lo, np.float64), np.array(hi, np.float64))
    part = g.F[s]
    g.F[s] = form.smax(part, np.broadcast_to(out(X, Y, Z, part), part.shape).astype(np.float32), soft)


def off(way, t):
    """How far a joint of a top stands off its straight line at t along it (build, stray): numbers on a lattice along
    the joint, eased between; nothing where the joint has no way of its own."""
    if way is None:
        return 0.0
    u = (np.asarray(t, np.float64) - way[0]) / way[1]
    i = np.clip(np.floor(u).astype(int), 0, len(way[2]) - 2)
    f = np.clip(u - i, 0.0, 1.0)
    f = f * f * (3.0 - 2.0 * f)
    return way[2][i] * (1.0 - f) + way[2][i + 1] * f


def build(N, size, vox, seed=0, walked=False):
    """size: the layout's box of the thing (wide, tall, deep), in metres; its foot at z 0, its middle on the axis.
    walked: the walker treads its top (a floor of the walk), so the top is worn hollow along the middle of its width."""
    W, H, D = size
    m = N("gridMarginM")
    g = form.Grid((-W / 2 - m, -D / 2 - m, -m), (W / 2 + m, D / 2 + m, H + m), vox)
    rng = np.random.default_rng(seed)
    sl, X, Y, Z = g.box(g.lo, g.lo + vox * np.array(g.n))
    mid, half = (0.0, 0.0, H / 2), (W / 2, D / 2, H / 2)
    sharp = form.rbox(X, Y, Z, mid, half, 0.0).astype(np.float32)  # the layout's box itself
    g.F = np.ascontiguousarray(np.broadcast_to(form.rbox(X, Y, Z, mid, half, N("stoneEdgeRoundM")), g.F.shape)).astype(np.float32)
    # a joint is never narrower than a few cells, so that a coarse field still holds it; its depth and its edge grow with it
    width = max(N("stoneJointWidthM"), N("stoneJointCells") * vox)
    depth = N("stoneJointDepthM") * width / N("stoneJointWidthM")
    soft = N("stoneJointEdgeM" if "stoneJointEdgeM" in N.n else "plinthJointEdgeM") * width / N("stoneJointWidthM")  # a floor's blocks are worn rounder at their joints than a plinth's
    course = min(N("stoneCourseM"), H)
    lo_s, hi_s = N("stoneSlabM")
    long_x = W >= D  # the rows of slabs follow the longer side of the top
    L, S = (W, D) if long_x else (D, W)

    def lohi(a0, a1, c0, c1, z0, z1):
        """A part of the field: from a0 to a1 along the long side, c0 to c1 across it, z0 to z1 up."""
        return ((a0, c0, z0), (a1, c1, z1)) if long_x else ((c0, a0, z0), (c1, a1, z1))

    def along(X, Y):
        return X if long_x else Y

    def across(X, Y):
        return Y if long_x else X

    # a joint of the top may stray from its straight line, as the flags of the approved picture's way are of uneven outline: how far at most, in metres, and over what length it
    # turns, in metres. Where the data names none, or names 0, every joint is straight and the field is what it was before these lines. Its numbers come from a seed of its own.
    amp_w, cell_w = (float(v) for v in N("stoneJointWander")) if "stoneJointWander" in N.n else (0.0, 1.0)
    rng_w = np.random.default_rng(seed + 23)

    def stray(length):
        """The way of one joint that runs `length` metres: where its lattice begins, its step, its numbers; none where the data names no straying."""
        if amp_w <= 0.0:
            return None
        return (-length / 2 - m, cell_w, amp_w * rng_w.uniform(-1.0, 1.0, int(np.ceil((length + 2 * m) / cell_w)) + 2))

    def between(X, Y, lo, w_lo, hi, w_hi, of_along):
        """Above zero between two joints that may stray: `lo` and `hi` along the long side (of_along) or across it."""
        p, t = (along(X, Y), across(X, Y)) if of_along else (across(X, Y), along(X, Y))
        return np.minimum(p - (lo + off(w_lo, t)), (hi + off(w_hi, t)) - p)

    # the top: rows of slabs across the long side, each row cut into slabs of its own; every joint runs down the faces of the top course
    ends = [-L / 2]
    while ends[-1] < L / 2 - hi_s:
        ends.append(ends[-1] + rng.uniform(lo_s, hi_s))
    ends.append(L / 2)
    ways_a = [None] + [stray(S) for _ in ends[1:-1]] + [None]  # the rim of the thing is no joint and strays nowhere
    g.slab_ways = []  # beside each slab's plan the ways of its four joints (from, to along the long side; from, to across it), for the bake
    g.slabs, g.slabs_along_x, g.slabs_from_z = [], long_x, H - course  # each slab of the top by its plan (from, to along the long side; from, to across it), for the bake's tone a slab (bake.py, stoneSlabTone); no number of the seed is drawn for it
    for a, wa in zip(ends[1:-1], ways_a[1:-1]):
        cut(g, *lohi(a - width - amp_w, a + width + amp_w, -S / 2 - m, S / 2 + m, H - course, H + m),
            lambda X, Y, Z, F, a=a, wa=wa: np.minimum(width / 2 - np.abs(along(X, Y) - a - off(wa, across(X, Y))), F + depth), soft)
    for a0, a1, w0, w1 in zip(ends[:-1], ends[1:], ways_a[:-1], ways_a[1:]):
        n = max(1, int(round(S / rng.uniform(lo_s, hi_s))))
        cuts = [-S / 2] + list((np.arange(1, n) + rng.uniform(-N("cutShift"), N("cutShift"), n - 1)) / n * S - S / 2) + [S / 2]
        ways_c = [None] + [stray(L) for _ in cuts[1:-1]] + [None]
        for c, wc in zip(cuts[1:-1], ways_c[1:-1]):
            if wc is None:
                cut(g, *lohi(a0, a1, c - width, c + width, H - course, H + m),
                    lambda X, Y, Z, F, c=c: np.minimum(width / 2 - np.abs(across(X, Y) - c), F + depth), soft)
            else:  # a joint that strays ends in the row's own two joints, which stray too
                cut(g, *lohi(a0 - amp_w, a1 + amp_w, c - width - amp_w, c + width + amp_w, H - course, H + m),
                    lambda X, Y, Z, F, c=c, wc=wc: np.minimum(np.minimum(width / 2 - np.abs(across(X, Y) - c - off(wc, along(X, Y))), F + depth), between(X, Y, a0, w0, a1, w1, True) + width / 2), soft)
        for c0, c1, v0, v1 in zip(cuts[:-1], cuts[1:], ways_c[:-1], ways_c[1:]):  # each slab has sunk a little, by the seed
            g.slabs.append((float(a0), float(a1), float(c0), float(c1)))
            g.slab_ways.append((w0, w1, v0, v1))
            drop = rng.uniform(0.0, N("stoneSlabDropM"))
            if amp_w <= 0.0:
                cut(g, *lohi(a0, a1, c0, c1, H - 2 * drop - vox, H + m), lambda X, Y, Z, F, drop=drop: Z - (H - drop), soft)
            else:  # within its own four joints as they stray
                cut(g, *lohi(a0 - amp_w, a1 + amp_w, c0 - amp_w, c1 + amp_w, H - 2 * drop - vox, H + m),
                    lambda X, Y, Z, F, drop=drop, c0=c0, c1=c1, v0=v0, v1=v1: np.minimum(Z - (H - drop), np.minimum(between(X, Y, a0, w0, a1, w1, True), between(X, Y, c0, v0, c1, v1, False))), soft)
    if walked:  # where feet went, along the middle of the width, the top is worn hollow
        reach = W * N("stoneTreadShare")
        g.F = np.maximum(g.F, (Z - (H - N("stoneTreadWornM") * np.exp(-(X / reach) ** 2))).astype(np.float32))
    # the courses under the top one, counted down from it: each stands a little back by the seed, with a bed joint over it and upright joints of its own
    lo_b, hi_b = N("stoneBlockM")
    top = H - course
    while top > 1e-6:
        bottom = max(top - N("stoneCourseM"), 0.0)
        back = rng.uniform(0.0, N("plinthCourseBackM"))
        cut(g, (-W / 2 - m, -D / 2 - m, bottom), (W / 2 + m, D / 2 + m, top),
            lambda X, Y, Z, F: np.minimum(np.minimum(top - Z, Z - bottom), F + back), soft)
        cut(g, (-W / 2 - m, -D / 2 - m, top - width), (W / 2 + m, D / 2 + m, top + width),
            lambda X, Y, Z, F: np.minimum(width / 2 - np.abs(Z - top), F + depth), soft)
        for x_side, length, other in ((False, W, D), (True, D, W)):  # the two faces that look along y, then the two that look along x
            for sign in (-1.0, 1.0):
                n = max(1, int(round(length / rng.uniform(lo_b, hi_b))))
                for c in (np.arange(1, n) + rng.uniform(-N("cutShift"), N("cutShift"), n - 1)) / n * length - length / 2:
                    f0, f1 = (0.0, other / 2 + m) if sign > 0 else (-other / 2 - m, 0.0)
                    lo, hi = ((f0, c - width, bottom), (f1, c + width, top)) if x_side else ((c - width, f0, bottom), (c + width, f1, top))
                    cut(g, lo, hi, lambda X, Y, Z, F, c=c, x_side=x_side: np.minimum(np.minimum(width / 2 - np.abs((Y if x_side else X) - c), np.minimum(top - Z, Z - bottom)), F + depth), soft)
        top = bottom
    # wear: the stone's skin moves in and out a little, large and small, by the seed, as the head's does
    for cellM, ampM in N("stoneWear" if "stoneWear" in N.n else "wear"):  # rough hewn where the data names a wear of the floors' own
        g.F += (ampM * form.noise3(g.F.shape, max(cellM / vox, 1.0), rng)).astype(np.float32)
    # bites off the top edges and the upright corners, by the seed: so many a metre of the top's rim
    lo_r, hi_r = N("plinthChipRadiusM")
    for _ in range(int(round(N("stoneChipsAMetre") * 2 * (W + D)))):
        r = rng.uniform(lo_r, hi_r)
        t = rng.uniform(-1.0, 1.0)
        sx, sy = rng.choice([-1.0, 1.0]), rng.choice([-1.0, 1.0])
        kind = int(rng.integers(0, 3))
        if kind == 0:  # a top edge along x
            c = (t * W / 2, sy * D / 2, H)
        elif kind == 1:  # a top edge along y
            c = (sx * W / 2, t * D / 2, H)
        else:  # an upright corner
            c = (sx * W / 2, sy * D / 2, (0.5 + 0.5 * t) * H)
        out = rng.uniform(*N("chipOut")) * N("chipOutShare")
        c = (c[0] + np.sign(c[0]) * r * out, c[1] + np.sign(c[1]) * r * out, c[2] + (r * out if kind < 2 else 0.0))
        flat, up = N("chipStretch")
        rr = (r * rng.uniform(*flat), r * rng.uniform(*flat), r * rng.uniform(*up))
        s, Xc, Yc, Zc = g.box(np.array(c) - 2 * np.array(rr), np.array(c) + 2 * np.array(rr))
        g.F[s] = form.smax(g.F[s], -form.ell(Xc, Yc, Zc, c, rr).astype(np.float32), N("chipEdgeM"))
    g.F = form.worn(g.F, N("wearRoundM") / vox)
    g.F = np.maximum(g.F, sharp)  # never past the layout's box
    g.y0 = 0.0
    return g
