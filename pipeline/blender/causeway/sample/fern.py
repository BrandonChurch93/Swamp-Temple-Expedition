"""The ferns of the sample causeway head: clumps of fronds that grow out of the stone where the sheet shows
them, each frond a stem with leaflets in pairs, hanging under its own weight. Every leaf has a face and a
back of its own (two triangles lying back to back), since the page draws a plain material from one side.
Every number is read from the data file (head.json); none is written here."""
import bpy
import numpy as np
from mathutils import Vector

UP = np.array([0.0, 0.0, 1.0])


def _unit(v):
    n = np.linalg.norm(v)
    return v / n if n > 1e-12 else v


def pairs_at(N, pairs, tier_triangles):
    """Pairs of leaflets on a frond at a tier of so many triangles: all of them from fernFullAt on, fewer under it."""
    full = N("fernFullAt")
    if tier_triangles is None or tier_triangles >= full:
        return int(pairs)
    return max(int(N("fernLeastPairs")), int(round(pairs * (tier_triangles / full) ** 0.5)))


def count(N, tier_triangles):
    """The triangles the ferns take at a tier, known before anything is built (the tier's count is shared out with it)."""
    steps = int(N("fernStemSteps"))
    total = 0
    for _az, _up, fronds, _length, pairs, _leaf in N("ferns"):
        total += int(fronds) * (pairs_at(N, pairs, tier_triangles) * 4 + steps * 2) * 2
    return total


def _skin(obs, y0, az_deg, z, far):
    """Where the line from outside toward the head's upright axis first meets one of the meshes: the point and the way out."""
    a = np.radians(az_deg)
    r = np.array([np.sin(a), -np.cos(a), 0.0])
    origin = np.array([0.0, y0, z]) + r * far
    best = None
    for ob in obs:
        hit, loc, nor, _i = ob.ray_cast(Vector(origin), Vector(-r))
        if hit:
            d = float(np.linalg.norm(np.array(loc) - origin))
            if best is None or d < best[0]:
                best = (d, np.array(loc), np.array(nor))
    if best is None:
        raise SystemExit("a fern finds no skin at %s degrees, %s m up" % (az_deg, z))
    n = best[2] if float(best[2] @ r) > 0 else -best[2]
    return best[1], _unit(_unit(n) + r), r


def build(N, obs, size, y0, seed, tier_triangles=None):
    """The ferns as one mesh, grown on the meshes obs (the stone, the roots). Returns the object and where each clump roots."""
    W, H, D = size
    rng = np.random.default_rng(seed + 23)
    fan = np.radians(N("fernFanDeg"))
    rise, (droop, droop_power) = N("fernRise"), N("fernDroop")
    widest, fill, sweep_deg, fold_deg, broadest = N("fernLeaflet")
    short_foot, longest_at, short_tip, tip_power = N("fernLeafletProfile")
    stem_thin, blade_up = N("fernStemThin"), N("fernBladeUp")
    sweep, fold = np.radians(sweep_deg), np.radians(fold_deg)
    stem_w, steps = N("fernStemM"), int(N("fernStemSteps"))
    sink, foot_blue, foot_share = N("fernFoot")
    j_len, j_deg = N("fernJitter")
    first, last = N("fernLeafletsBetween")
    sub = int(N("fernDrawSteps"))
    bpy.context.view_layer.update()
    verts, uvs, blue, tris, roots = [], [], [], [], []

    def tri(a, b, c):
        """One leaf triangle and its back: three points of its own each, so that each side has its own normal."""
        for order in ((a, b, c), (c, b, a)):
            i = len(verts)
            for p, uv, bl in order:
                verts.append(p)
                uvs.append(uv)
                blue.append(bl)
            tris.append((i, i + 1, i + 2))

    for az, up_share, fronds, length, pairs, leaf in N("ferns"):
        p0, nb, _r = _skin(obs, y0, az, up_share * H, W + H + D)
        roots.append([round(float(v), 4) for v in p0])
        p0 = p0 - nb * sink
        t = _unit(np.cross(UP, nb))
        n_pairs = pairs_at(N, pairs, tier_triangles)
        for i in range(int(fronds)):
            phi = fan * (2.0 * (i + 0.5) / fronds - 1.0) + np.radians(rng.uniform(-j_deg, j_deg))
            L = length * (1.0 + rng.uniform(-j_len, j_len))
            d0 = _unit(nb + rise * (t * np.sin(phi) + UP * np.cos(phi)))
            # the frond's line: it starts along d0 and hangs more the further out it is
            m = steps * sub
            pts, dirs = [p0.copy()], []
            for k in range(m):
                s = (k + 0.5) / m
                d = _unit(d0 - UP * droop * s ** droop_power)
                dirs.append(d)
                pts.append(pts[-1] + d * (L / m))
            dirs.append(dirs[-1])
            pts, dirs = np.array(pts), np.array(dirs)

            def at(s):
                q = min(max(s, 0.0), 1.0) * m
                k = min(int(q), m - 1)
                f = q - k
                return pts[k] * (1 - f) + pts[k + 1] * f, _unit(dirs[k] * (1 - f) + dirs[min(k + 1, m)] * f)

            def frame(d):
                bn = UP * blade_up + nb * (1.0 - blade_up)
                bn = _unit(bn - d * float(bn @ d))
                return bn, _unit(np.cross(d, bn))

            def shade(s):
                x = min(max(s / foot_share, 0.0), 1.0)
                return foot_blue + (1.0 - foot_blue) * x * x * (3.0 - 2.0 * x)

            # the stem: a narrow strip that thins to its end
            for k in range(steps):
                sa, sb = k / steps, (k + 1) / steps
                (pa, da), (pb, db) = at(sa), at(sb)
                (_bna, sva), (_bnb, svb) = frame(da), frame(db)
                wa, wb = stem_w * (1.0 - stem_thin * sa) / 2, stem_w * (1.0 - stem_thin * sb) / 2
                a0, a1 = (pa - sva * wa, (sa, 0.5 - wa / leaf / 2), shade(sa)), (pa + sva * wa, (sa, 0.5 + wa / leaf / 2), shade(sa))
                b0, b1 = (pb - svb * wb, (sb, 0.5 - wb / leaf / 2), shade(sb)), (pb + svb * wb, (sb, 0.5 + wb / leaf / 2), shade(sb))
                tri(a0, a1, b1)
                tri(a0, b1, b0)
            # the leaflets, in pairs: short at the foot, longest a share of the way out, short at the tip
            space = (last - first) * L / n_pairs
            for j in range(n_pairs):
                u = (j + 0.5) / n_pairs
                s = first + (last - first) * u
                if u < longest_at:
                    prof = short_foot + (1.0 - short_foot) * u / longest_at
                else:
                    prof = short_tip + (1.0 - short_tip) * (1.0 - (u - longest_at) / (1.0 - longest_at)) ** tip_power
                ll = leaf * prof * (1.0 + rng.uniform(-j_len, j_len))
                w = min(space * fill, ll * broadest)
                p, d = at(s)
                bn, sv = frame(d)
                for side in (-1.0, 1.0):
                    dp = _unit(sv * side * np.cos(sweep) + d * np.sin(sweep))
                    dp = _unit(dp * np.cos(fold) + bn * np.sin(fold))
                    pn = _unit(np.cross(dp, d)) * side
                    pn = pn if float(pn @ bn) > 0 else -pn
                    perp = _unit(np.cross(pn, dp))
                    lat = side * ll / leaf / 2
                    base = (p, (s, 0.5), shade(s))
                    lp = (p + dp * (widest * ll) - perp * (w / 2), (s - w / L / 2, 0.5 + lat * widest), shade(s))
                    tp = (p + dp * ll, (s + np.sin(sweep) * ll / L, 0.5 + lat), shade(s))
                    rp = (p + dp * (widest * ll) + perp * (w / 2), (s + w / L / 2, 0.5 + lat * widest), shade(s))
                    tri(base, lp, tp)
                    tri(base, tp, rp)

    me = bpy.data.meshes.new("causeway-head-fern")
    me.from_pydata([tuple(float(x) for x in v) for v in verts], [], tris)
    me.update()
    uv = me.uv_layers.new(name="UVMap")
    flat = np.array([uvs[v] for tr in tris for v in tr], np.float32)
    uv.data.foreach_set("uv", flat.ravel())
    col = np.zeros((len(verts), 4), np.float32)
    col[:, 2] = np.array(blue, np.float32)  # blue: 1 open; less toward the frond's foot, where it stands in the others' shade
    col[:, 3] = 1.0
    ca = me.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
    ca.data.foreach_set("color", col.ravel())
    me.color_attributes.active_color = ca
    mat = bpy.data.materials.new(N.j["materials"]["plant"])
    mat.use_nodes = True
    mat.use_backface_culling = True  # the file says one-sided: each leaf's back is a triangle of its own
    b = mat.node_tree.nodes["Principled BSDF"]
    c = N("fileFernColour")
    b.inputs["Base Color"].default_value = (c[0], c[1], c[2], 1)
    b.inputs["Roughness"].default_value = N("fileFernRoughness")
    me.materials.append(mat)
    ob = bpy.data.objects.new("causeway-head-fern", me)
    bpy.context.scene.collection.objects.link(ob)
    return ob, roots
