"""What of a stone floor or wall of the causeway is never seen: the faces that lie against another floor, wall
or plinth of the layout, and its foot. A step of the flight is a box from the bed up, and all but its tread and
the top of its riser lies inside the flight; without this, nine tenths of its triangles and of its sheet went to
stone no eye meets. The hidden faces stay (the stone still fills its box of the layout), thinned first and laid
small on the sheet; what is seen gets the triangles and the sheet. sculpt_head.py --stone uses it where the data
file names `stoneHidden`. Every number comes from the data file beside the script, every box from
world/layout.json, every kind from the config."""
import json
import os

import bmesh
import bpy
import numpy as np


def rule(repo, unit, N, solid, size):
    """A function that says of points in the sculpt's own axes (x right, y back, z up, the foot at z 0) which are
    hidden: a point is brought out to the face of the thing's own box it lies nearest, and is hidden where that
    place lies inside the box of another thing that fills its box, clear of that box's edges; the foot is hidden."""
    W, H, D = size
    if solid.get("turn_y_deg"):
        raise SystemExit("hidden.py reads a stone floor or wall that stands square to the layout's axes; \"%s\" is turned." % solid["name"])
    with open(os.path.join(repo, "config", "showcase.json")) as f:
        build = json.load(f)["units"][unit]["build"]
    with open(os.path.join(repo, "world", "layout.json")) as f:
        areas = json.load(f)["areas"]
    carved = [s["kind"] for a in areas for s in a.get("solids", []) if s["name"] == build["sampleHead"]["solid"]]  # a carved head does not fill its box
    kinds = [k for k in build["kinds"]["floors"] + build["kinds"]["solids"] if k not in carved]
    edge, out = N("stoneHidden")[:2]
    centre = np.array(solid["centre"], np.float64)
    lo, hi = np.array([-W / 2, -D / 2, 0.0]), np.array([W / 2, D / 2, H])
    to_world = np.array([0, 2, 1])  # the sculpt's x is the world's x, its y the world's z (the other way), its z the world's y
    own_lo, own_hi = centre - np.array([W, H, D]) / 2, centre + np.array([W, H, D]) / 2
    boxes, lines = [], set()
    for a in areas:
        for s in a.get("solids", []):
            if s is solid or (s["name"] == solid["name"] and s["centre"] == solid["centre"]) or s["kind"] not in kinds or "size" not in s or s.get("turn_y_deg"):
                continue
            c, half = np.array(s["centre"], np.float64), np.array(s["size"], np.float64) / 2
            if np.any(c - half > own_hi + out) or np.any(c + half < own_lo - out):
                continue  # it does not touch this thing
            boxes.append((c - half, c + half))
            # where seen turns to hidden: the other thing's faces, brought in by the edge; as planes in the sculpt's own axes, those that pass through this thing
            for w in range(3):
                for at in (c[w] - half[w] + edge, c[w] + half[w] - edge):
                    axis, value = ((0, at - centre[0]), (2, at - (centre[1] - H / 2)), (1, -(at - centre[2])))[w]
                    if lo[axis] + out < value < hi[axis] - out:
                        lines.add((axis, round(float(value), 6)))

    def hidden(co):
        co = np.asarray(co, np.float64)
        d = np.concatenate([co - lo, hi - co], 1)
        k = d.argmin(1)
        axis, low = k % 3, k < 3
        rows = np.arange(len(co))
        q = co.copy()
        q[rows, axis] = np.where(low, lo[axis] - out, hi[axis] + out)
        world = np.stack([centre[0] + q[:, 0], centre[1] - H / 2 + q[:, 2], centre[2] - q[:, 1]], 1)
        across = to_world[axis]
        is_hidden = k == 2  # the foot
        for b_lo, b_hi in boxes:
            inside = np.ones(len(co), bool)
            for w in range(3):
                keep = np.where(across == w, 0.0, edge)
                inside &= (world[:, w] > b_lo[w] + keep) & (world[:, w] < b_hi[w] - keep)
            is_hidden |= inside
        return is_hidden

    hidden.lines = sorted(lines)
    return hidden


def plain(g, hidden, size):
    """The field of a stone floor or wall with its hidden stone made plain: where a cell is hidden, the field is
    the layout's box itself, without joints, sunk slabs, wear or chips. Hidden stone that keeps them is thinned
    first and hard, folds over itself and then holds its triangles: MEASURED on the paved way at the tier rough,
    Dec 5, 2026, its foot held 4,400 of 6,387 triangles in 133 m2 of folds where the foot is 45 m2, and its top
    325. Plain, it thins to a few triangles. Returns how many cells were made plain."""
    import form
    W, H, D = size
    mid, half = (0.0, 0.0, H / 2), (W / 2, D / 2, H / 2)
    X, Y = np.meshgrid(g.ax[0].astype(np.float64), g.ax[1].astype(np.float64), indexing="ij")
    co = np.stack([X.ravel(), Y.ravel(), np.zeros(X.size)], 1)
    cells = 0
    for k in range(g.n[2]):  # one layer of cells at a time
        co[:, 2] = float(g.ax[2][k])
        m = hidden(co).reshape(X.shape)
        if m.any():
            layer = g.F[:, :, k]
            layer[m] = form.rbox(X, Y, float(g.ax[2][k]), mid, half, 0.0).astype(np.float32)[m]
            cells += int(m.sum())
    return cells


def sheet(lo, N, hidden, unwrap):
    """The lighter mesh's one sheet of UV, with its hidden triangles laid small: the mesh is parted along the line
    between seen and hidden, the hidden parts are made small for the unwrap alone and set back after it."""
    me = lo.data
    before = len(me.vertices)
    bm = bmesh.new()
    bm.from_mesh(me)
    # no triangle lies across the line between seen and hidden: the mesh is cut along each such line (a triangle across it would be large and would take the sheet of seen stone)
    # only the triangles that lie across it are cut, those with corners on both sides: a line runs on through seen stone and through hidden stone, and there it would add points for nothing
    for axis, value in hidden.lines:
        at, way = [0.0, 0.0, 0.0], [0.0, 0.0, 0.0]
        at[axis], way[axis] = value, 1.0
        bm.verts.ensure_lookup_table()
        corner = hidden(np.array([v.co for v in bm.verts], np.float64))
        for i, v in enumerate(bm.verts):
            v.tag = bool(corner[i])
        across = [f for f in bm.faces if len({v.tag for v in f.verts}) == 2]
        geom = set(across)
        for f in across:
            geom.update(f.verts)
            geom.update(f.edges)
        bmesh.ops.bisect_plane(bm, geom=list(geom), dist=N("meshNoAreaM"), plane_co=at, plane_no=way)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bmesh.ops.dissolve_degenerate(bm, dist=N("meshNoAreaM"), edges=bm.edges[:])
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    # a cut through plain, flat stone can leave a sliver with long sides and no area, which the dissolving above does not take (seen Dec 5, 2026: two on one step, one each on two more): such a triangle is taken out, and leaves a slit of no width
    # told by its height over its longest side, not by its area alone: with sides of centimetres the area of such a sliver is rounding and falls on either side of any bound of area
    slivers = [f for f in bm.faces if f.calc_area() < (2 * N("meshNoAreaM")) ** 2 or 2 * f.calc_area() < N("meshNoAreaM") * max(e.calc_length() for e in f.edges)]
    if slivers:
        bmesh.ops.delete(bm, geom=slivers, context="FACES_ONLY")
    bm.verts.index_update()
    bm.faces.index_update()
    mid = np.array([np.mean([v.co for v in f.verts], axis=0) for f in bm.faces], np.float64)
    face_hidden = hidden(mid).tolist()
    between = [e for e in bm.edges if len(e.link_faces) == 2 and face_hidden[e.link_faces[0].index] != face_hidden[e.link_faces[1].index]]
    bmesh.ops.split_edges(bm, edges=between)
    bm.verts.index_update()
    small = np.array([len(v.link_faces) > 0 and all(face_hidden[f.index] for f in v.link_faces) for v in bm.verts], bool)
    area = np.array([f.calc_area() for f in bm.faces])
    flags = np.array(face_hidden, bool)
    bm.to_mesh(me)
    bm.free()
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    me.update()
    co = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    shrunk = co.copy()
    shrunk[small] *= N("stoneHidden")[3]
    me.vertices.foreach_set("co", shrunk.ravel())
    me.update()
    unwrap(lo, N)
    me.vertices.foreach_set("co", co.ravel())
    me.update()
    return "HIDDEN triangles %d of %d, %.2f of %.2f m2; points added by the cuts and the parting along the line between seen and hidden: %d; the lines: %s" % (
        int(flags.sum()), len(flags), float(area[flags].sum()), float(area.sum()), int(len(co) - before), hidden.lines)
