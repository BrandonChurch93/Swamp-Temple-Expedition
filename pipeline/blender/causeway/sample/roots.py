"""The roots that wrap the sample head: a trunk on the crown, and lines laid by
the seed from it down over the stone's skin, out over the plinth, down its side
and into the platform. All of them are one field (below zero inside the wood),
so that roots fuse where they meet and lie flattened on what they grip. Pure
numpy; bake.py makes the mesh. Every number is read from head.json."""
import numpy as np

from form import Grid, rbox, smin

FOOT = {}  # what the newest call of lay() found of the roots' feet on the platform: how many lines ran on over it before they went in, and the longest such run in metres (take 48); sculpt_head.py writes it into the bake's record
OVER = {}  # what the newest call of lay() found lying over an eye, the nose and the mouth: by the data's name of the height each is measured at, every line that crosses there (its name, the list it comes from, where it crosses); sculpt_head.py writes it into the bake's record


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


def crown(N, H):
    """How high the crown stands on which the trunk sits: the top of the layout's box, or the top of a flat disc that
    stands over that box (the tenth number of flatDisc, where the data has one; a head without keeps the box's top)."""
    fd = N("flatDisc")
    return fd[9] * H if (fd[0] > 0 and len(fd) > 9) else H


def trunk_field(N, X, Y, Z, H, y0, top=None):
    """The trunk that sits on the crown: a leaning column that flares where it meets the stone. H: the crown's height (crown)."""
    tk = N("trunk")  # radius at the crown, radius at its top, how deep it sits in the crown, how high it stands over it, its lean at the top (metres)
    fl = N("trunkFlare")  # how much wider it is at the crown, and over what height that dies away (metres)
    fu = N("trunkFlutes")  # a count of flutes round it, their depth as a share of the radius, their twist in turns a metre
    zb, zt = H - tk[2], H + tk[3]
    s = np.clip((Z - zb) / (zt - zb), 0.0, 1.0)
    r = tk[0] + (tk[1] - tk[0]) * s + fl[0] * np.exp(-np.clip(Z - H, 0.0, None) / fl[1])
    dx, dy = X - tk[4] * s, Y - y0
    ang = np.arctan2(dx, -dy)
    r = r * (1.0 + fu[1] * np.cos(fu[0] * ang + 2.0 * np.pi * fu[2] * Z))
    bt = N("trunkButtress")  # over each root the trunk stands out as a buttress: how far (metres, for the thickest root), over what height that dies away (metres), its half width round the trunk (degrees)
    rows = [row for row in N("roots") if row is not None]  # a root taken out of the list leaves its place empty
    thick = max(row[2] for row in rows)
    lobes = np.zeros_like(ang)
    for row in rows:
        turn = (ang - np.radians(row[0]) + np.pi) % (2.0 * np.pi) - np.pi
        lobes = np.maximum(lobes, (row[2] / thick) * np.exp(-(turn / np.radians(bt[2])) ** 2))
    r = r + bt[0] * lobes * np.exp(-np.clip(Z - H, 0.0, None) / bt[1])
    d = np.sqrt(dx * dx + dy * dy) - r
    cap = (Z - zt) if top is None else (Z - top)
    return np.maximum(np.maximum(d, cap), zb - Z).astype(np.float32)


def ground(N, g, size, foot):
    """What the roots are laid on, as one field on a grid of its own: the stone, the trunk on its crown,
    the plinth under it and the platform the plinth stands on (both from the layout, by code)."""
    W, H, D = size
    vox = N("rootLayVoxelM")
    pad, run = N("rootGridPadM"), N("rootRunOutM")
    px0, px1, py0, py1, ph = foot["plinth"]
    tk = N("trunk")
    L = Grid((px0 - run - pad, py0 - run - pad, -ph - 2 * pad), (px1 + run + pad, py1 + run + pad, crown(N, H) + tk[3] + 2 * pad), vox)
    sl, X, Y, Z = L.box(L.lo, L.lo + vox * np.array(L.n))
    # the stone as a true distance near its skin (the field is steeper than one where the crown closes)
    gx, gy, gz = np.gradient(g.F, g.vox)
    far = N("rootFarM")
    Fd = np.clip(g.F / np.maximum(np.sqrt(gx * gx + gy * gy + gz * gz), 0.2), -far, far).astype(np.float32)
    del gx, gy, gz
    S = np.full(L.n, far, np.float32)
    ix = [np.nonzero((L.ax[i] >= g.lo[i]) & (L.ax[i] <= g.lo[i] + g.vox * (g.n[i] - 1)))[0] for i in range(3)]
    sub = np.stack(np.meshgrid(L.ax[0][ix[0]], L.ax[1][ix[1]], L.ax[2][ix[2]], indexing="ij"), -1).reshape(-1, 3)
    S[np.ix_(ix[0], ix[1], ix[2])] = sample_field(g, sub, Fd).reshape(len(ix[0]), len(ix[1]), len(ix[2]))
    L.y0 = g.y0 + N("rootKnotBackM")
    plinth = rbox(X, Y, Z, ((px0 + px1) / 2, (py0 + py1) / 2, -ph / 2), ((px1 - px0) / 2, (py1 - py0) / 2, ph / 2), N("plinthEdgeRoundM"))
    F = np.minimum(np.minimum(S, plinth), Z + ph)
    F = smin(F, trunk_field(N, X, Y, Z, crown(N, H), L.y0), N("trunkJoinM"))
    L.F = F.astype(np.float32)
    L.Fc = blur(closed(L.F, max(1, int(round(N("rootBridgeM") / vox)))), 1)
    return L


def lay(N, L, size, foot, seed):
    """The lines of the roots: (points, radius at each, the ground's normal at each)."""
    W, H, D = size
    lists = {"roots": 0, "rootsNotHeldOff": 1}  # which list a root stands in, as the first part of its stream's name

    def stream(*name):
        """A chance stream of its own for one root: the build's seed, then the root's list and its place in it and, for a
        fork, which fork of its root it is. So a root's chances are its own all its way down, and a change to one root,
        to the stone under it or to how often roots fork leaves every other root's chances as they were."""
        return np.random.default_rng([seed + 2] + [int(k) for k in name])

    Fc, e, y0 = L.Fc, L.vox, L.y0
    px0, px1, py0, py1, ph = foot["plinth"]
    rx0, rx1, ry0, ry1 = foot["reach"]
    run, inn = N("rootRunOutM"), N("rootReachInM")
    lim = (max(px0 - run, rx0 + inn), min(px1 + run, rx1 - inn), max(py0 - run, ry0 + inn), min(py1 + run, ry1 - inn))
    off = N("rootOffWalkedM")  # how far a root's line stays off the ground the walker walks
    walked = [(b[0] - off, b[1] + off, b[2] - off, b[3] + off) for b in foot.get("walked", [])]
    end_over = foot.get("endOverM")  # a head that lies (sculpt_head.py, lying_footing): its roots go into its own stone this far over its foot, the break; the footing of a standing head names none
    print("ROOTS KEEP inside %s, off the walked ground %s" % (np.round(lim, 3).tolist(), np.round(np.array(walked), 3).tolist()))

    def off_walked(q):
        """q moved out of the walked ground to its nearest edge, and whether it lay over it."""
        trod = False
        for x0, x1, y0, y1 in walked:
            if x0 < q[0] < x1 and y0 < q[1] < y1:
                trod = True
                gaps = (q[0] - x0, x1 - q[0], q[1] - y0, y1 - q[1])
                k = int(np.argmin(gaps))
                q = q.copy()
                q[k // 2] = (x0, x1, y0, y1)[k]
        return q, trod

    def val(p):
        return float(sample_field(L, p, Fc)[0])

    def grad(p):
        d = np.array([val(p + np.array(o) * e) - val(p - np.array(o) * e) for o in ((1, 0, 0), (0, 1, 0), (0, 0, 1))])
        n = np.linalg.norm(d)
        return d / n if n > 1e-9 else np.array([0.0, 0.0, 1.0])

    def az(p):
        return np.arctan2(p[0], -(p[1] - y0))

    step = N("rootStepM")
    down = np.array([0.0, 0.0, -1.0])
    out = []
    tk = N("trunk")
    fk = N("rootForks")      # most forks of one root, where down the head (two shares), the child's share of the thickness, how far it parts (degrees, two), the thinnest root in metres, how deep forks of forks go
    opens = N("rootsOpen")   # what stays open: from and to round the head in degrees, from and to up the head in shares, the air kept beside it in degrees
    ft = N("rootFoot")       # how far a root runs on over the platform in metres, its end's share of the thickness, how far it swings aside at the foot in degrees, how likely it forks on the plinth
    foot_depth = ft[4] if len(ft) > 4 else fk[7]  # on the plinth forks of forks may go deeper than on the head: a fifth number of rootFoot, where it stands
    foot_share = ft[5] if len(ft) > 5 else fk[3]  # and a fork there may keep more of its root's thickness: a sixth number of rootFoot, where it stands
    fl = N("rootFlare")      # toward the head's foot a root swells: within this share of the height, by this share of its thickness
    sw = N("rootSway")       # a slow swing round the head: how far in degrees, how many turns down the head
    dv = N("rootDive")       # a root's end goes into the ground: over how many steps, how deep in radii
    up = N("rootStartUp")    # where on the trunk a root begins: two shares of the trunk's height
    flat0, flat1 = N("rootFlatFrom"), N("rootCrownFlat")
    sit0 = N("rootSitOut")
    thick = N("rootThickFrom")  # from which radius at the trunk a root of the lists is laid thicker, and by how much
    lead = N("rootOpenLead")  # over what share of the head's height above an open place a root is already turned toward the side it keeps to (0: only at the place's own height, where it then turns sharply)
    ease = N("rootEase")     # how often a root's line is eased, how often its thickness, and how far at most a point of the eased line is lifted back out of the stone, in metres (0: not lifted)
    ly = N("rootLay")        # how a line is laid besides: the shares and bounds that stood as literals here until run head.v99, each by its name
    stall = N("rootStall")   # a root stands still where, over this many steps, it has made less than this share of their length; it is then let go straight down for this many steps
    te = N("rootTopEnd") if "rootTopEnd" in N.n else None  # thin roots that end on the plinth's top, where the data names it: the share of them that do, the radius under which a root counts as thin there in metres, how far over the top such a root runs before it goes into the stone (least, most, in metres), and the name of that chance's own stream (a count no fork of a root reaches), so that no other chance of any root moves
    slow = N("rootSlowSwell") if "rootSlowSwell" in N.n else None  # a root's thickness swells and thins slowly along it, where the data names it: by which share of its radius, over which length in metres (least, most, by the root's own chance), and the name of that chance's own stream (a count no fork of a root reaches), so that no other chance of any root moves
    upright = N("rootFootUpright") if "rootFootUpright" in N.n else None  # the share of the foot's swing aside that a root keeps on the plinth's upright sides, where the data names it (without the name: the whole swing, as before)
    dkeep = N("rootDiveKeep") if "rootDiveKeep" in N.n else None  # the share of its thickness a root keeps at the end of its dive into the stone, thinned evenly over the dive's steps, where the data names it (without the name: the whole thickness to the end, as before); no chance of any root moves with it
    todo = []
    FOOT.clear()
    FOOT.update({"onPlatform": 0, "runMostM": 0.0})
    named = []

    def root_of(entry):
        """One root of a list: its five numbers and, where a sixth stands, the share of the slow swing it keeps (without one it keeps the whole)."""
        a_top, a_foot, r_top, r_foot, wander, *more = entry
        if r_top >= thick[0]:  # a root thick at the trunk is laid thicker still, at the trunk and at the foot alike
            r_top, r_foot = r_top * thick[1], r_foot * thick[1]
        return a_top, a_foot, r_top, r_foot, wander, (more[0] if more else 1.0)

    sure = N("rootForkAt")   # forks that are sure, each: which root of the list (from 0), at which share of the way down the head, how far the child parts round the head in degrees, the child's share of the thickness, the share the root itself keeps
    for ir, entry in enumerate(N("roots")):
        if entry is None:  # a root taken out of the list: its place stays empty, so that every other root keeps its place and with it its stream
            continue
        a_top, a_foot, r_top, r_foot, wander, swing = root_of(entry)
        name = (lists["roots"], ir)
        rng = stream(*name)
        a0 = np.radians(a_top + rng.uniform(-1, 1) * N("rootAngleJitterDeg"))
        sh = rng.uniform(up[0], up[1])
        p = np.array([tk[4] * sh, y0, crown(N, H) + tk[3] * sh]) + np.array([np.sin(a0), -np.cos(a0), 0.0]) * tk[0]
        todo.append((p, a0, a0 + np.radians(a_foot - a_top), r_top, r_foot, wander, 0.0, 0, ir, name, rng, swing))
    over = [None if r is None else tuple(r) for r in N("rootsNotHeldOff")]  # roots, thin or thick, that are not held off what the others leave open; laid after every other root and its forks
    crossing = -2  # the mark of such a root where the others carry their place in the list
    while todo or over:
        if not todo:
            for io, entry in enumerate(over):
                if entry is None:
                    continue
                a_top, a_foot, r_top, r_foot, wander, swing = root_of(entry)
                name = (lists["rootsNotHeldOff"], io)
                rng = stream(*name)
                a0 = np.radians(a_top + rng.uniform(-1, 1) * N("rootAngleJitterDeg"))
                sh = rng.uniform(up[0], up[1])
                p = np.array([tk[4] * sh, y0, crown(N, H) + tk[3] * sh]) + np.array([np.sin(a0), -np.cos(a0), 0.0]) * tk[0]
                todo.append((p, a0, a0 + np.radians(a_foot - a_top), r_top, r_foot, wander, 0.0, 0, crossing, name, rng, swing))
            over = []
            continue
        p, a0, a1, r_top, r_foot, wander, t0, depth, ir, name, rng, swing = todo.pop(0)
        born = 0  # how many forks this root has let go: each fork's stream is named by its root's name and this count
        mine = sorted([f for f in sure if int(f[0]) == ir], key=lambda f: f[1])
        pts, rad, lie = [], [], []
        sway = (np.radians(sw[0]) * swing * rng.uniform(ly["swayShare"][0], ly["swayShare"][1]) * (1.0 if r_top < sw[2] else ly["swayThickShare"]), rng.uniform(0, 2 * np.pi), 2 * np.pi * sw[1] * rng.uniform(ly["swayTurnsShare"][0], ly["swayTurnsShare"][1]))
        nf = 0 if (depth >= fk[7] or r_top * fk[3] < fk[6]) else int(rng.integers(1, int(fk[0]) + 1))
        forks = sorted(rng.uniform(max(fk[1], t0 + ly["forkAfter"][0]), max(fk[2], t0 + ly["forkAfter"][1]), nf).tolist())
        drift, thin, keep = 0.0, 1.0, {}
        on_ground, a_ground, gdist, grun, dive = False, None, 0.0, 0.0, -1
        top_run = None  # how far over the plinth's top this root runs before it goes in, where it is one that ends there
        slow_of = None
        if slow is not None:
            srng = stream(*(name + (int(slow[3]),)))
            slow_of = (float(srng.uniform(0, 2 * np.pi)), float(srng.uniform(slow[1], slow[2])))  # where in its swell the root begins, and the swell's length
        my_run = ft[0] * rng.uniform(ly["runShare"][0], ly["runShare"][1])
        free, least = 0, (9e9, 0.0)
        for i in range(int(N("rootMaxM") / step)):
            zf = p[2] / H
            t = float(np.clip(1.0 - zf, 0.0, 1.0))
            u = float(np.clip((t - t0) / max(1.0 - t0, 1e-6), 0.0, 1.0))
            taper = 1.0 + (ft[1] - 1.0) * float(np.clip(gdist / N("rootGroundTaperM"), 0.0, 1.0))
            swell = 1.0 + fl[1] * float(np.clip(1.0 - abs(p[2]) / (fl[0] * H), 0.0, 1.0)) ** 2
            r = (r_top + (r_foot - r_top) * u) * thin * taper * swell
            sit = sit0 if dive < 0 else sit0 - (sit0 + dv[1]) * (dive + 1) / dv[0]
            n = grad(p)
            for _ in range(2):  # sit on the ground's skin, part sunk
                p = p - n * float(np.clip(val(p) - r * sit, -step, step))
                n = grad(p)
            pts.append(p.copy())
            lumped = r * (1.0 + N("rootLump") * rng.uniform(-1, 1))
            if slow_of is not None:  # the slow swell; a thin root is not thinned under the thinnest root the data allows
                lumped = max(lumped * (1.0 + slow[0] * float(np.sin(slow_of[0] + 2 * np.pi * len(pts) * step / slow_of[1]))), min(lumped, fk[6]))
            if dkeep is not None and dive >= 0:  # in its dive a root thins to a point's share, so that a thick root does not go into the stone as a stub
                lumped *= 1.0 + (dkeep - 1.0) * float(dive + 1) / dv[0]
            rad.append(lumped)
            lie.append(n.copy())
            if dive >= 0:
                dive += 1
                if dive >= dv[0]:
                    break
            flat_here = n[2] > flat1
            if not on_ground and flat_here and p[2] < 2 * r + e:  # it has reached the plinth
                on_ground = True
                a_ground = az(p) + np.radians(rng.uniform(-ft[2], ft[2]))
                if te is not None and r < te[1]:
                    erng = stream(*(name + (int(te[4]),)))
                    if erng.random() < te[0]:
                        top_run = float(erng.uniform(te[2], te[3]))
                if rng.random() < ft[3] and r * foot_share >= fk[6] and depth <= foot_depth:
                    kid = name + (born,)
                    born += 1
                    krng = stream(*kid)  # how the fork parts is the fork's own chance, so that its root's chances do not move with it
                    part = np.radians(krng.uniform(fk[4], fk[5])) * (1.0 if krng.random() < 0.5 else -1.0)
                    rc = r * foot_share / (thin * taper * (swell if len(ft) > 5 else 1.0))  # with a share of its own the fork begins at that share of its root as it lies there; without one, as before (the foot's swell counted twice)
                    todo.append((p.copy(), az(p), az(p) + part, rc, rc, wander * ly["forkWander"], 1.0, depth + 1, -1, kid, krng, 1.0))
            if on_ground:
                gdist += step
                if top_run is not None and dive < 0 and gdist >= top_run:  # a thin root that ends on the plinth's top goes into the stone there
                    dive = 0
            if dive < 0 and flat_here and p[2] < -ph + 2 * r + e:  # on the platform
                grun += step
                if grun >= my_run:
                    dive = 0
                    FOOT["onPlatform"] += 1  # for the record: this line's foot lay on the platform, and this far over it, before it went in (take 48)
                    FOOT["runMostM"] = max(FOOT["runMostM"], float(grun))
            if end_over is not None and dive < 0 and p[2] < end_over:  # a head that lies: nothing lies under its foot, so the root goes into the stone over the break
                dive = 0
            dn = down - np.dot(down, n) * n
            o = np.array([p[0], p[1] - y0, 0.0])
            o /= max(np.linalg.norm(o), 1e-9)
            o = o - np.dot(o, n) * n
            f = float(np.clip((n[2] - flat0) / (flat1 - flat0), 0.0, 1.0))  # where the ground lies flat a root heads outward
            tdir = dn + f * o
            tdir /= max(np.linalg.norm(tdir), 1e-9)
            side = np.cross(n, tdir)
            here = az(p)
            want = a_ground if on_ground else a0 + (a1 - a0) * u + sway[0] * np.sin(sway[1] + sway[2] * t)
            if upright is not None and upright != 1.0 and on_ground and not flat_here:  # on the plinth's upright sides a root keeps this share of the foot's swing aside alone, where the data names it: with none it goes straight down the side, as a root clings; with the whole swing it crossed the side slantwise as a stick
                want = here + ((want - here + np.pi) % (2 * np.pi) - np.pi) * upright
            for io, (lo_a, hi_a, lo_z, hi_z, air) in enumerate([] if ir == crossing else opens):  # what stays open: one eye, the nose and the mouth; the ear
                la, ha = np.radians(lo_a - air), np.radians(hi_a + air)
                if io not in keep:  # a root keeps to one side of each open place all its way down
                    aim = a1 if depth == 0 else here
                    keep[io] = -1 if aim < (la + ha) / 2 else 1
                if lo_z < zf < hi_z + ly["openOver"]:
                    want = min(want, la) if keep[io] < 0 else max(want, ha)
                elif lead > 0.0 and hi_z + ly["openOver"] <= zf < hi_z + ly["openOver"] + lead:  # above the place the turn comes in slowly, so that the root comes down beside it in one long curve
                    w = 1.0 - (zf - hi_z - ly["openOver"]) / lead
                    w = w * w * (3.0 - 2.0 * w)
                    want = want + ((min(want, la) if keep[io] < 0 else max(want, ha)) - want) * w
            err = (want - here + np.pi) % (2 * np.pi) - np.pi
            sgn = 1.0 if ((az(p + side * e) - here + np.pi) % (2 * np.pi) - np.pi) > 0 else -1.0
            steer = 0.0 if dive >= 0 else float(np.clip(N("rootSteer") * err, -ly["steerMost"], ly["steerMost"])) * sgn
            drift = ly["driftKeep"] * drift + ly["driftAdd"] * rng.normal() * ly["driftWide"]
            d = tdir + side * (steer + float(np.clip(drift, -ly["driftMost"], ly["driftMost"])) * wander * (N("rootGroundWander") if on_ground else 1.0))
            d /= np.linalg.norm(d)
            # a root that makes no way (it turns on the spot under a ledge and grows a knuckle there) is let go straight down for a few steps
            if len(pts) > stall[0] and dive < 0 and not on_ground:
                made = float(np.linalg.norm(p - pts[-1 - int(stall[0])])) / (stall[0] * step)
                if made < least[0]:
                    least = (made, float(zf))
                if made < stall[1] and free == 0:
                    free = int(stall[2])
            if free > 0:
                free -= 1
                d = down.copy()
            if forks and t >= forks[0] and 0.0 < zf < 1.0:  # a fork: a thinner root parts from this one
                forks.pop(0)
                kid = name + (born,)
                born += 1
                krng = stream(*kid)
                part = np.radians(krng.uniform(fk[4], fk[5])) * (1.0 if krng.random() < 0.5 else -1.0)
                rc = r * fk[3]
                todo.append((p.copy(), here, want + part, rc, max(rc * ly["forkEndShare"], fk[6]), wander * ly["forkWander"], t, depth + 1, -1, kid, krng, 1.0))
                thin *= ly["forkThin"]
            if mine and t >= mine[0][1] and 0.0 < zf < 1.0:  # a fork that is sure: the root parts in two that both run on
                _, _, part_deg, child, own = mine.pop(0)
                rc = r * child
                kid = name + (born,)
                born += 1
                todo.append((p.copy(), here, want + np.radians(part_deg), rc, rc * r_foot / max(r_top, 1e-9), wander, t, depth + 1, -1, kid, stream(*kid), 1.0))
                thin *= own
            q = p + d * step
            if dive < 0 and not (lim[0] < q[0] < lim[1] and lim[2] < q[1] < lim[3]):  # never past what the layout leaves the roots
                dive = 0
                q = p + (d - np.dot(d, o) * o * ly["edgeTurn"]) * step
                q[0] = min(max(q[0], lim[0]), lim[1])
                q[1] = min(max(q[1], lim[2]), lim[3])
            q, trod = off_walked(q)  # nor over the ground the walker walks, at any step, the dive's own among them
            if trod and dive < 0:
                dive = 0
            p = q
        if len(pts) > 4:
            pts = np.array(pts)
            rad = np.array(rad)
            for _ in range(int(ease[0])):  # ease the line
                pts[1:-1] = ly["easeShare"] * pts[:-2] + (1.0 - 2.0 * ly["easeShare"]) * pts[1:-1] + ly["easeShare"] * pts[2:]
            for _ in range(int(ease[1])):  # and its thickness: slow swells, no beads
                rad[1:-1] = ly["easeShare"] * rad[:-2] + (1.0 - 2.0 * ly["easeShare"]) * rad[1:-1] + ly["easeShare"] * rad[2:]
            if ease[2]:  # a line eased long cuts the stone's corners: where it has sunk under its own seat it is lifted back onto the skin; where it hangs free over a hollow it stays, as a root bridges one
                for k in range(1, len(pts) - 1 - int(dv[0])):  # the dive at its end stays in the ground
                    under = rad[k] * sit0 - val(pts[k])
                    if under > 0.0:
                        pts[k] = pts[k] + grad(pts[k]) * min(under, ease[2])
            out.append((pts, rad, np.array(lie)))
            named.append("/".join(str(k) for k in name))
            print("ROOT %2d stream %s fork-depth %d, %.3f m thick, leaves at %4.0f deg, %5.2f m long, from z %.2f to z %.2f, %s; least way made %.2f of its steps at %.2f of the height" % (
                len(out), named[-1], depth, r_top, np.degrees(a0), step * (len(pts) - 1), pts[0][2], pts[-1][2], "into the ground" if dive >= 0 else "ENDS IN THE AIR", least[0] if least[0] < 9e8 else 1.0, least[1]))
            low = [k for k in range(len(pts)) if pts[k][2] < 0.0]  # where the line leaves the head's own foot (z 0 is the plinth's top): the place, and the line's end, so that a foot seen in a frame can be told by its root
            if low:
                print("FOOT %2d stream %s: under z 0 from (%+.2f, %+.2f) on, %.3f m thick there, %.2f m of its length; ends at (%+.2f, %+.2f, %+.2f), %.3f m thick; lowest z %+.2f" % (
                    len(out), named[-1], pts[low[0]][0], pts[low[0]][1], rad[low[0]], step * (len(pts) - 1 - low[0]), pts[-1][0], pts[-1][1], pts[-1][2], rad[-1], float(pts[:, 2].min())))
    # which roots lie over the eyes, the nose and the mouth, measured on the lines: where each crosses the height of each
    marks = (("an eye", "eyeZ", N("eyeXM"), N("lidOuterM")[0]), ("the nose", "noseBaseZ", 0.0, N("noseWingHalfM")), ("the mouth", "mouthZ", 0.0, N("lipHalfM")))
    list_of = {str(place): name for name, place in lists.items()}
    OVER.clear()
    for what, height, x_mid, half in marks:
        z_at = N(height) * H
        over_it = []
        OVER[height] = []  # by the data's name of the height it is measured at
        for (pts, rad, _), nm in zip(out, named):
            for k in range(len(pts) - 1):
                (a, b) = (pts[k], pts[k + 1])
                if (a[2] - z_at) * (b[2] - z_at) <= 0.0 and a[2] != b[2] and a[1] < y0:  # it crosses this height on the face's side
                    x = a[0] + (b[0] - a[0]) * (z_at - a[2]) / (b[2] - a[2])
                    if abs(abs(x) - x_mid) < half + rad[k]:
                        over_it.append("%s at %+.2f m" % (nm, x))
                        OVER[height].append({"line": nm, "list": list_of[nm.split("/")[0]], "at": round(float(x), 3)})
        print("OVER %s (at z %.2f m, within %.2f m of %s%.2f m): %s" % (what, z_at, half, "+-" if x_mid else "", x_mid, "; ".join(over_it) if over_it else "none"))
    return out


def field(N, L, lines, size, vox, seed):
    """The wood as one field: the trunk and every root, fused where they meet, flattened on what they lie on."""
    W, H, D = size
    R = Grid(L.lo, L.lo + L.vox * (np.array(L.n) - 1), vox)
    k = N("rootFuseM")
    fa, fb = N("rootFlat")  # a root's share of its thickness away from what it lies on, and along it
    lo_ = min(fa, fb)
    rng = np.random.default_rng(seed + 3)
    rg = N("rootRidges")  # the long ridges of a root: how far apart round it (metres), their height as a share of its radius, the fewest round one root, their twist in turns a metre
    for pts, rad, lie in lines:
        padl = float(rad.max()) * max(fa, fb) * (1.0 + rg[1]) + k + 3 * vox
        count = max(int(rg[2]), int(round(2.0 * np.pi * float(rad.mean()) * 0.5 * (fa + fb) / rg[0])))
        phase = rng.uniform(0.0, 2.0 * np.pi)
        along = np.concatenate([[0.0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))])
        sl, X, Y, Z = R.box(pts.min(0) - padl, pts.max(0) + padl)
        T = np.full((X.shape[0], Y.shape[1], Z.shape[2]), 1.0e3, np.float32)
        b0 = np.array([s.start for s in sl])
        for i in range(len(pts) - 1):
            a, b = pts[i], pts[i + 1]
            ab = b - a
            den = float(ab @ ab)
            if den < 1e-12:
                continue
            nm = lie[i] + lie[i + 1]
            nm = nm - (nm @ ab) / den * ab
            nm /= max(np.linalg.norm(nm), 1e-9)
            pad = max(rad[i], rad[i + 1]) * max(fa, fb) * (1.0 + rg[1]) + k + 2 * vox
            sd = np.cross(nm, ab / np.sqrt(den))
            s2, Xc, Yc, Zc = R.box(np.minimum(a, b) - pad, np.maximum(a, b) + pad)
            loc = tuple(slice(max(s.start - o, 0), s.stop - o) for s, o in zip(s2, b0))
            px, py, pz = Xc - a[0], Yc - a[1], Zc - a[2]
            tt = np.clip((px * ab[0] + py * ab[1] + pz * ab[2]) / den, 0.0, 1.0)
            ox, oy, oz = px - tt * ab[0], py - tt * ab[1], pz - tt * ab[2]
            h = ox * nm[0] + oy * nm[1] + oz * nm[2]
            w2 = np.maximum(ox * ox + oy * oy + oz * oz - h * h, 0.0)
            r = rad[i] + (rad[i + 1] - rad[i]) * tt
            turn = np.arctan2(h / fa, (ox * sd[0] + oy * sd[1] + oz * sd[2]) / fb)
            r = r * (1.0 + rg[1] * np.cos(count * turn + phase + 2.0 * np.pi * rg[3] * (along[i] + (along[i + 1] - along[i]) * tt)))
            dd = ((np.sqrt(w2 / (fb * fb) + h * h / (fa * fa)) - r) * lo_).astype(np.float32)
            T[loc] = np.minimum(T[loc], dd[tuple(slice(0, l.stop - l.start) for l in loc)])
        R.F[sl] = smin(R.F[sl], T, k)
    # the trunk, broken off above: its top is splintered (a height for every upright fibre)
    tk = N("trunk")
    br = N("trunkBreak")  # how far the break slants over the trunk's width, how tall its splinters, how wide a fibre (metres)
    rmax = tk[0] + N("trunkFlare")[0] + k + 3 * vox
    Hc = crown(N, H)
    sl, X, Y, Z = R.box((-rmax, L.y0 - rmax, Hc - tk[2] - vox), (rmax + tk[4], L.y0 + rmax, Hc + tk[3] + br[1] + 2 * vox))
    cells = max(1, int(round(br[2] / vox)))
    nx, ny = X.shape[0] // cells + 2, Y.shape[1] // cells + 2
    spl = np.repeat(np.repeat(rng.uniform(-1, 1, (nx, ny)), cells, 0), cells, 1)[:X.shape[0], :Y.shape[1]]
    # a head whose data gives the trunk no height bears no stump: the break's slant and splinters would else stand over the crown by themselves;
    # what is left is the roots' plate, flush with the crown, from which the roots run
    broken = 1.0 if tk[3] > 0 else 0.0
    top = (Hc + tk[3] + broken * (br[0] * (X[:, :, 0] / tk[0]) + br[1] * spl)).astype(np.float32)[:, :, None]
    T = trunk_field(N, X, Y, Z, Hc, L.y0, top=top)
    R.F[sl] = smin(R.F[sl], T, N("trunkFuseM"))
    return R
