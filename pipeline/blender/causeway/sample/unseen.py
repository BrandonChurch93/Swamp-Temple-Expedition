"""What no eye of the walker can see, thinned: the stone's triangles that are seen from no place he can
stand (the walk's own floors, his eyes at the config's height over them, and the flat boats along their
lines in the layout), with the stone itself, the roots, the plinth and the platform under it hiding them.
Only those are thinned, after the maps are made, so that no seen triangle, its sheet or its colour moves;
then it is measured again that no thinned triangle has come into sight. Blender 4.5.17 LTS, headless."""
import hashlib
import json
import math
import os
import time

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def eye_places(N, repo, floors_path, solid):
    """Every place the walker's eyes can be, in the world: the floors of the walk (a table written by the walk's own code),
    less the places inside a solid of the walk widened by half his body; a lattice finer near the head than far from it."""
    near, mid, s0, s1, s2, boat = N("unseenEyes")[:6]  # within how many metres of the head the lattice is finest, within how many it is middling, the three steps of the lattice in metres, and the step along a boat's line
    with open(floors_path) as f:
        d = json.load(f)
    with open(os.path.join(repo, "world", "layout.json")) as f:
        L = json.load(f)
    eh, half = d["eyeHeightM"], d["bodyWidthM"] / 2
    shapes = [f["shape"] for f in d["floors"]]
    for a in L["areas"]:
        for s in a.get("solids", []):
            for key in ("line", "line_in"):
                ln = s.get(key)
                if s.get("moves") and ln and len(ln) > 1 and any(abs(s["centre"][i] - (ln[0] if key == "line" else ln[-1])[i]) < 1e-6 for i in (0, 2)) and s["size"][1] < s["size"][0] and s["size"][1] < s["size"][2]:
                    a0, b0 = np.array(ln[0]), np.array(ln[-1])
                    for t in np.linspace(0, 1, int(np.linalg.norm(b0 - a0) / boat) + 1):
                        off = (b0 - a0) * t if key == "line" else (a0 + (b0 - a0) * t) - b0
                        shapes.append({"kind": "box", "centre": (np.array(s["centre"]) + np.array([off[0], 0, off[2]])).tolist(), "size": s["size"], "turnYDeg": s.get("turn_y_deg", 0) or 0})
    out = []
    hc = solid["centre"]
    for s in shapes:
        c = np.array(s["centre"], float)
        if s["kind"] == "box":
            hx, hz, top, turn = s["size"][0] / 2, s["size"][2] / 2, c[1] + s["size"][1] / 2, math.radians(s.get("turnYDeg", 0) or 0)
        else:
            hx, hz, top, turn = s["radiusM"], s["radiusM"], c[1] + s["heightM"] / 2, 0.0
        dist = max(0.0, math.hypot(c[0] - hc[0], c[2] - hc[2]) - math.hypot(hx, hz))
        st = s0 if dist < near else s1 if dist < mid else s2
        for x in np.linspace(-hx, hx, max(2, int(math.ceil(2 * hx / st)) + 1)):
            for z in np.linspace(-hz, hz, max(2, int(math.ceil(2 * hz / st)) + 1)):
                if s["kind"] == "round" and x * x + z * z > hx * hx + 1e-9:
                    continue
                out.append((c[0] + x * math.cos(turn) + z * math.sin(turn), top + eh, c[2] - x * math.sin(turn) + z * math.cos(turn)))
    E = np.unique(np.round(np.array(out), 3), axis=0)
    keep = np.ones(len(E), bool)
    for q in d["solids"]:
        s = q["shape"]
        c = np.array(s["centre"], float)
        if s["kind"] == "box":
            hx, hz, hy, turn = s["size"][0] / 2 + half, s["size"][2] / 2 + half, s["size"][1] / 2, math.radians(s.get("turnYDeg", 0) or 0)
            dx, dz = E[:, 0] - c[0], E[:, 2] - c[2]
            inp = (np.abs(dx * math.cos(turn) - dz * math.sin(turn)) < hx - 1e-9) & (np.abs(dx * math.sin(turn) + dz * math.cos(turn)) < hz - 1e-9)
        else:
            hy, inp = s["heightM"] / 2, np.hypot(E[:, 0] - c[0], E[:, 2] - c[2]) < s["radiusM"] + half - 1e-9
        keep &= ~(inp & (c[1] + hy > E[:, 1] - eh + 1e-6) & (c[1] - hy < E[:, 1]))
    return E[keep], len(E) - int(keep.sum())


def _mesh(ob):
    me = ob.data
    co = np.empty(len(me.vertices) * 3, np.float64)
    me.vertices.foreach_get("co", co)
    no = np.empty(len(me.vertices) * 3, np.float64)
    me.vertices.foreach_get("normal", no)
    tri = np.empty(len(me.polygons) * 3, np.int64)
    me.polygons.foreach_get("vertices", tri)
    return co.reshape(-1, 3), no.reshape(-1, 3), tri.reshape(-1, 3)


def _tree(parts, boxes):
    verts, tris, base = [], [], 0
    for co, tri in parts:
        verts.append(co)
        tris.append(tri + base)
        base += len(co)
    f = np.array([[0, 1, 3], [0, 3, 2], [4, 6, 7], [4, 7, 5], [0, 4, 5], [0, 5, 1], [2, 3, 7], [2, 7, 6], [0, 2, 6], [0, 6, 4], [1, 5, 7], [1, 7, 3]])
    for c, h in boxes:
        verts.append(np.array([[sx, sy, sz] for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]) * h + c)
        tris.append(f + base)
        base += 8
    V = np.concatenate(verts)
    return BVHTree.FromPolygons([Vector(v) for v in V], np.concatenate(tris).tolist(), epsilon=0.0)


def _seen(tree, E, p, n, lift, back):
    """Is the point p, whose skin looks along n, seen from an eye place: nothing lies between the two."""
    q = p + n * lift
    d = E - q
    ln = np.linalg.norm(d, axis=1)
    c = (d @ n) / ln
    order = np.argsort(-c)
    order = order[c[order] >= back]
    dirs, ls, o = (d[order] / ln[order][:, None]).tolist(), ln[order].tolist(), Vector(q)
    for k in range(len(ls)):
        if tree.ray_cast(o, dirs[k], ls[k])[0] is None:
            return True
    return False


def _unseen_triangles(tree, E, co, no, tri, lift, back, only=None):
    idx = np.arange(len(tri)) if only is None else only
    pts = np.unique(tri[idx])
    vs = np.zeros(len(co), bool)
    for i in pts:
        vs[i] = _seen(tree, E, co[i], no[i], lift, back)
    tn = np.cross(co[tri[:, 1]] - co[tri[:, 0]], co[tri[:, 2]] - co[tri[:, 0]])
    tn /= np.maximum(np.linalg.norm(tn, axis=1), 1e-12)[:, None]
    cen = co[tri].mean(1)
    un = np.zeros(len(tri), bool)
    for i in idx[~vs[tri[idx]].any(1)]:
        un[i] = not _seen(tree, E, cen[i], tn[i], lift, back)
    return un, cen


def thin(N, repo, solid, lo, hiders, floors_path):
    """Thins the triangles of lo that no eye place sees. Returns a line of what was measured."""
    ratio, lift, back, around, rounds = N("unseenThin")[:5]  # the share of the unseen triangles that is kept, how far off the skin a sight line starts (metres), the least cosine between the skin's normal and the sight line for which a line is cast at all, how far round a new triangle that came into sight the stone stays as it was (metres), and how many times it is thinned anew at most
    t = time.time()
    with open(os.path.join(repo, "world", "layout.json")) as f:
        L = json.load(f)
    area = [a for a in L["areas"] if any(s["name"] == solid["name"] for s in a.get("solids", []))][0]

    def under(s):
        fy = s["centre"][1] - s["size"][1] / 2
        return [q for q in area["solids"] if q is not s and abs(q["centre"][1] + q["size"][1] / 2 - fy) < 1e-6 and all(abs(s["centre"][i] - q["centre"][i]) <= q["size"][i] / 2 for i in (0, 2))][0]

    def frame(p):  # the world's point in the head's own frame (Blender's axes, the head's foot at z 0)
        p = np.asarray(p, float)
        return np.stack([p[..., 0] - solid["centre"][0], -(p[..., 2] - solid["centre"][2]), p[..., 1] - (solid["centre"][1] - solid["size"][1] / 2)], -1)

    plinth = under(solid)
    boxes = [(frame(q["centre"]), np.array([q["size"][0], q["size"][2], q["size"][1]]) / 2) for q in (plinth, under(plinth))]
    Ew, left_out = eye_places(N, repo, floors_path, solid)
    E = frame(Ew)
    co, no, tri = _mesh(lo)
    others = [(_mesh(h)[0], _mesh(h)[2]) for h in hiders]
    tree = _tree([(co, tri)] + others, boxes)
    un, cen = _unseen_triangles(tree, E, co, no, tri, lift, back)
    deep = np.ones(len(co), bool)
    deep[np.unique(tri[~un])] = False  # a point of a seen triangle is never touched
    ring = un & ~deep[tri].all(1)  # the ring: an unseen triangle that shares a point with a seen one stays as it is, so no point of it is touched either
    deep[np.unique(tri[ring])] = False
    seen_before = {tuple(np.round(co[t3].reshape(-1), 5)) for t3 in tri[~un]}
    ring_before = {tuple(np.round(co[t3].reshape(-1), 5)) for t3 in tri[ring]}
    before = len(tri)
    name, whole = lo.data.name, lo.data.copy()
    for turn in range(int(rounds)):
        for v in lo.data.vertices:
            v.select = False
        for p in lo.data.polygons:
            p.select = False
        for e in lo.data.edges:
            e.select = False
        for i in np.nonzero(deep)[0]:
            lo.data.vertices[int(i)].select = True
        for o in bpy.context.scene.objects:
            o.select_set(False)
        lo.select_set(True)
        bpy.context.view_layer.objects.active = lo
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_mode(type="VERT")
        bpy.ops.mesh.decimate(ratio=ratio)
        bpy.ops.object.mode_set(mode="OBJECT")
        bm = bmesh.new()
        bm.from_mesh(lo.data)
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        bm.to_mesh(lo.data)
        bm.free()
        lo.data.polygons.foreach_set("use_smooth", np.ones(len(lo.data.polygons), bool))
        co2, no2, tri2 = _mesh(lo)
        kept = np.array([tuple(np.round(co2[t3].reshape(-1), 5)) in seen_before for t3 in tri2])
        lost = len(seen_before) - int(kept.sum())
        ring_lost = len(ring_before) - sum(1 for t3 in tri2 if tuple(np.round(co2[t3].reshape(-1), 5)) in ring_before)
        tree2 = _tree([(co2, tri2)] + others, boxes)
        un2, _ = _unseen_triangles(tree2, E, co2, no2, tri2, lift, back, only=np.nonzero(~kept)[0])
        bad = ~kept & ~un2
        into_sight = int(bad.sum())
        if not lost and not into_sight:
            break
        if turn + 1 < int(rounds):  # the stone as it was, and round each new triangle that came into sight it stays as it was
            for p3 in co2[np.unique(tri2[bad])]:
                deep &= np.linalg.norm(co - p3, axis=1) > around
            old = lo.data
            lo.data = whole
            whole = lo.data.copy()
            bpy.data.meshes.remove(old)
            lo.data.name = name
    bpy.data.meshes.remove(whole)
    inner = deep[tri].any(1)  # the triangles that hold a point that may move: each lies inside the ring
    nearest = min((float(np.linalg.norm(E - c, axis=1).min()) for c in cen[inner]), default=float("nan"))
    line = ("eye places %d (inside a solid of the walk and left out %d); triangles %d, unseen %d, of them in the ring that is kept as it is (a point shared with a seen one) %d, thinned (inside the ring) %d, nearest eye place to one of those %.3f m; "
            "after %d turns: triangles %d, gone %d; seen triangles that moved or went %d; triangles of the ring that moved or went %d; thinned triangles that came into sight %d; in %.0fs"
            % (len(E), left_out, before, int(un.sum()), int(ring.sum()), int(inner.sum()), nearest, turn + 1, len(tri2), before - len(tri2), lost, ring_lost, into_sight, time.time() - t))
    if lost or into_sight or ring_lost:
        raise SystemExit("UNSEEN: the thinning moved what is seen: " + line)
    with open(floors_path, "rb") as f:
        table = hashlib.sha256(f.read()).hexdigest()
    return line, {
        "note": "What no eye of the walker sees, thinned by the bake (unseen.py) after the maps were made: counted on the stone alone, the roots untouched. An unseen triangle that shares a point with a seen one (the ring) stays as it is; thinnedFrom counts the triangles inside the ring that hold a point that may move.",
        "floorsSha256": table, "eyePlaces": len(E), "eyePlacesLeftOutInsideASolid": left_out,
        "trianglesBefore": before, "unseen": int(un.sum()), "thinnedFrom": int(inner.sum()), "gone": before - len(tri2), "turns": turn + 1,
        "ringKept": int(ring.sum()), "nearestEyePlaceM": round(nearest, 3), "seenTrianglesMoved": lost, "ringTrianglesMoved": ring_lost, "cameIntoSight": into_sight,
    }
