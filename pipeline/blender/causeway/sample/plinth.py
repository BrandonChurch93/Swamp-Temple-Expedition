"""The plinth of a causeway head: courses of cut stone blocks inside the layout's own box of the plinth, with
joints, a ring carved on its front, worn edges and bites off its corners, by the seed. A field, as the head's is (form.py); sculpt_head.py
--plinth makes the mesh, the maps and the file from it. It never passes the layout's box: the head's roots lie
on that box. Every number comes from the data file beside the script."""
import numpy as np

import form


def build(N, size, vox, seed=0):
    """size: the layout's box of the plinth (wide, tall, deep), in metres; its foot at z 0, its middle on the axis."""
    W, H, D = size
    m = N("gridMarginM")
    g = form.Grid((-W / 2 - m, -D / 2 - m, -m), (W / 2 + m, D / 2 + m, H + m), vox)
    rng = np.random.default_rng(seed)
    sl, X, Y, Z = g.box(g.lo, g.lo + vox * np.array(g.n))
    mid, half = (0.0, 0.0, H / 2), (W / 2, D / 2, H / 2)
    sharp = form.rbox(X, Y, Z, mid, half, 0.0).astype(np.float32)  # the layout's box itself
    F = form.rbox(X, Y, Z, mid, half, N("plinthEdgeRoundM")).astype(np.float32)
    # the courses, counted down from the top so that the top course is whole; each stands a little back or out by the seed
    course = N("plinthCourseM")
    tops = [H - k * course for k in range(int(np.ceil(H / course)) + 1) if H - k * course > -1e-6]
    width, depth, soft = N("plinthJointWidthM"), N("plinthJointDepthM"), N("plinthJointEdgeM")
    for k, top in enumerate(tops):
        bottom = max(top - course, 0.0)
        if top - bottom < 1e-6:
            continue
        inside = np.minimum(top - Z, Z - bottom)  # above zero inside this course's height
        back = rng.uniform(0.0, N("plinthCourseBackM"))
        if back > 0 and k > 0:  # a lower course stands back a little, as a block that has settled
            F = form.smax(F, np.minimum(inside, F + back).astype(np.float32), soft)
        if bottom > 1e-6:  # the bed joint under the course
            F = form.smax(F, np.minimum(width / 2 - np.abs(Z - bottom), F + depth).astype(np.float32), soft)
        # the upright joints: on each of the four sides its own places along the side, by the seed
        lo_n, hi_n = N("plinthBlocksASide")
        for across, along, length in ((Y, X, W), (X, Y, D)):
            for sign in (-1.0, 1.0):
                n = int(rng.integers(lo_n, hi_n + 1))
                cuts = (np.arange(1, n) + rng.uniform(-N("cutShift"), N("cutShift"), n - 1)) / n * length - length / 2
                for c in cuts:
                    slot = np.minimum(np.minimum(width / 2 - np.abs(along - c), inside), np.minimum(sign * across, F + depth))
                    F = form.smax(F, slot.astype(np.float32), soft)
    # the carved ring on the front (the face toward -y, which the scene turns to the walker's side): one round
    # face without joints, and rings cut into it round one middle, as the layout's note and S04 have the near plinth
    share_z, share_r, count = N("plinthRing")
    gw, gd = N("plinthRingGrooveM")
    if count > 0:
        zc, R = share_z * H, share_r * min(W, H)
        rho = np.sqrt(X * X + (Z - zc) ** 2)
        slab = -D / 2 + N("plinthRingKept")[1] * max(depth, gd)  # how far behind the front the round face counts, as off_the_ring below has it
        front = Y < slab
        whole = form.rbox(X, Y, Z, mid, half, N("plinthEdgeRoundM")).astype(np.float32)
        disc = front & (rho < R + gw)
        F = np.where(disc, whole, F).astype(np.float32)  # the round face is one block: no joint crosses it
        # the rings' radii, drawn here by the seed; the rings themselves are cut further down, into the worn skin
        radii = [R * k / count * (1.0 + rng.uniform(-N("plinthRingStray"), N("plinthRingStray"))) for k in range(1, int(count) + 1)]
    g.F = F.astype(np.float32)
    # wear: the stone's skin moves in and out a little, large and small, by the seed, as the head's does
    for cellM, ampM in N("wear"):
        g.F += (ampM * form.noise3(g.F.shape, max(cellM / vox, 1.0), rng)).astype(np.float32)
    # bites off the top edges and the upright corners, by the seed
    lo_r, hi_r = N("plinthChipRadiusM")
    for _ in range(int(N("plinthChipCount"))):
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
    if count > 0:
        # the rings, cut into the skin as the wear and the bites left it and as the layout's box holds it. Cut before the wear (as to
        # take 48), a ring lay as deep under the unworn face as the data says, and where the wear then moved the skin outward the box
        # cut the face flat and took the ring with it (found Dec 8, 2026, by code on the near right plinth's kept stone: the right half
        # of its round face lay on the box's own plane, 551 points against 4,088 on the left half)
        g.F = np.maximum(g.F, sharp)
        g.unringed, g.ring = g.F.copy(), (float(zc), float(radii[-1]))  # the skin before the rings are cut, and the round face's middle height and outermost ring: the bake tells the stone between the rings from a groove's floor by them (the data's plinthRingTone)
        turn = N("plinthRingSpiral") if "plinthRingSpiral" in N.n else 0  # where the data names it: the carving is one line wound outward round the middle (1 or -1: which way it winds), closed by the outermost ring, as S04 has the near plinth; without it, rings round one middle as before
        if turn:
            wound = rho * count / R - turn * np.arctan2(Z - zc, X) / (2.0 * np.pi)  # how many turns out a point lies, less its own angle: whole numbers on the line
            arm = np.where(rho < radii[-1], gw / 2 - np.abs(wound - np.round(wound)) * (R / count), -1.0)
            g.F = form.smax(g.F, np.minimum(arm, np.minimum(slab - Y, g.F + gd)).astype(np.float32), soft)
        for r in (radii[-1:] if turn else radii):
            # cut from the front alone, inside the slab the round face stands in. Held to the front half alone (as it was to
            # take 48), a ring whose top or bottom came within its depth of the plinth's top or bed cut a thin slot on under
            # that skin to the block's middle: unseen from outside, and it turned the normals there (found Dec 8, 2026, when
            # the ring went 0.03 m deep: the near right plinth's rough file had 0.642 of its normals outward, 0.866 with this)
            slot = np.minimum(gw / 2 - np.abs(rho - r), np.minimum(slab - Y, g.F + gd))
            g.F = form.smax(g.F, slot.astype(np.float32), soft)
    g.F = form.worn(g.F, N("wearRoundM") / vox)
    g.F = np.maximum(g.F, sharp)  # never past the layout's box: it stands on the bed, its top is the head's foot
    g.y0 = 0.0
    return g


def off_the_ring(N, co, size):
    """For each point of a plinth's fine stone: 0 on the round face that bears the carved ring, 1 on the rest of the block. The kept stone is thinned first where this is 1 (sculpt_head.py, where the data's plinthRingKept stands), so that the rings stay whole."""
    W, H, D = size
    share_z, share_r, count = N("plinthRing")
    gw, gd = N("plinthRingGrooveM")
    if count <= 0:
        return np.ones(len(co), np.float64)
    rho = np.sqrt(co[:, 0] ** 2 + (co[:, 2] - share_z * H) ** 2)
    on = (co[:, 1] < -D / 2 + N("plinthRingKept")[1] * max(N("plinthJointDepthM"), gd)) & (rho < share_r * min(W, H) + gw)
    return np.where(on, 0.0, 1.0)
