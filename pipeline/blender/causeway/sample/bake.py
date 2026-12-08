"""The kept model of the sample head: a lighter mesh with its UVs, the fine
detail baked from the sculpt to a normal map and a height map, moss, wet and
hollow as vertex colour, written as one .glb. Blender 4.5.17 LTS, headless."""
import math
import os
import time

import bmesh
import bpy
import numpy as np


def away_from_the_walker(N, co, y0):
    """For each point, how far it is turned away from the side the walker passes: 0 on his side, in front and behind, 1 on the far side he never comes near."""
    side, c0, c1 = N("thinAway")[:3]  # where round the head the walker passes (degrees, as the roots are counted), and between which cosines to that side a point counts as turned away
    a = np.arctan2(co[:, 0], -(co[:, 1] - y0)) - np.radians(side)
    return np.clip((c0 - np.cos(a)) / (c0 - c1), 0.0, 1.0)


def lighter_copy(hi, target_tris, name, tiny, away=None, N=None, which=0, factor=None, again=None):
    """The lighter mesh of the file. away: for each point of hi, 0 to 1; where it is high the mesh is thinned first (the far side of the head).
    again: (share, times) of the data file: where the mesh ends under that share of its count it is thinned once more from the fine mesh, asked for more by as much as it fell short."""
    tris = sum(len(p.vertices) - 2 for p in hi.data.polygons)
    ask = float(target_tris)
    for _ in range(1 + (int(again[1]) if again else 0)):
        lo = lighter_once(hi, ask, tris, name, tiny, away, N, which, factor)
        got = len(lo.data.polygons)
        print("LIGHTER asked %d, got %d of %d" % (round(ask), got, target_tris))
        if not again or got >= again[0] * target_tris or ask >= tris:
            break
        me = lo.data
        bpy.data.objects.remove(lo)
        bpy.data.meshes.remove(me)
        ask = min(float(tris), ask * target_tris / max(got, 1))
    return lo


def lighter_once(hi, target_tris, tris, name, tiny, away, N, which, factor):
    mod = hi.modifiers.new("lighter", "DECIMATE")
    mod.ratio = min(1.0, target_tris / tris)
    vg = None
    if away is not None:
        steps, least = N("thinAway")[3:5]  # in how many steps of weight the far side is told from the near one (a count), and the weight of a point on the walker's side (a point of weight 0 is never thinned at all)
        factor = N("thinAwayFactor")[which] if factor is None else factor  # a stone floor or wall names its own (hidden.py); how hard the far side is thinned before the near one (the thinning's own factor): the stone's, the roots'
        steps = int(steps)
        vg = hi.vertex_groups.new(name="away")
        q = np.round(np.clip(away, 0.0, 1.0) * steps).astype(np.int64)
        for k in range(0, steps + 1):
            idx = np.nonzero(q == k)[0]
            if len(idx):
                vg.add(idx.tolist(), least + (1.0 - least) * k / steps, "REPLACE")
        mod.vertex_group = vg.name
        mod.vertex_group_factor = factor
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(hi.evaluated_get(dg))
    hi.modifiers.remove(mod)
    if vg is not None:
        hi.vertex_groups.remove(vg)
    me.name = name
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    # the thinning can leave triangles of no area (seen in run head.v53: 180 in the roots): they are dissolved
    bmesh.ops.dissolve_degenerate(bm, dist=tiny, edges=bm.edges[:])
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    # a triangle whose sides are just over the length dissolved above still has no area (seen in take 37, Dec 7, 2026: one in the far left head's roots, its sides 0.000015 m): it is taken out and
    # leaves a hole of no size, by the first bound hidden.py has for a sliver of the stone things. No file made before held such a triangle (measured over the folder's files), so none changes by it.
    specks = [f for f in bm.faces if f.calc_area() < (2 * tiny) ** 2]
    if specks:
        bmesh.ops.delete(bm, geom=specks, context="FACES_ONLY")
    bm.to_mesh(me)
    bm.free()
    me.validate()
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    lo = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(lo)
    return lo


def points_of(ob):
    co = np.empty(len(ob.data.vertices) * 3, np.float32)
    ob.data.vertices.foreach_get("co", co)
    return co.reshape(-1, 3)


def share_near(N, ob, y0):
    """The share of a mesh's triangles that lie on the side the walker passes, in front or behind (not turned away), by their first corner."""
    w = away_from_the_walker(N, points_of(ob), y0)
    first = np.empty(len(ob.data.polygons), np.int32)
    ob.data.polygons.foreach_get("loop_start", first)
    vi = np.empty(len(ob.data.loops), np.int32)
    ob.data.loops.foreach_get("vertex_index", vi)
    return float((w[vi[first]] < 0.5).mean())


def only(ob, also=()):
    bpy.ops.object.select_all(action="DESELECT")
    for o in also:
        o.select_set(True)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob


def unwrap(lo, N, margin="uvMargin"):
    """The mesh's one sheet of UV. margin: the name of the number that holds the gap between two islands, as a share of the sheet's side."""
    only(lo)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(N("uvAngleDeg")), island_margin=N(margin))
    bpy.ops.object.mode_set(mode="OBJECT")


def uv_report(ob):
    """What the unwrap came to, read from the mesh: the points the file will hold (a point on a seam counts once for
    each island it lies in), the share of triangles laid mirrored or with no area on the sheet, the share of the
    sheet the triangles cover if none lies over another, and how unevenly the sheet is shared out (the sheet's area
    over the mesh's area, a triangle: the 5th and the 95th hundredth over the middle one)."""
    me = ob.data
    nl = len(me.loops)
    vi = np.empty(nl, np.int64)
    me.loops.foreach_get("vertex_index", vi)
    uv = np.empty(nl * 2, np.float64)
    me.uv_layers.active.data.foreach_get("uv", uv)
    uv = uv.reshape(-1, 2)
    key = np.stack([vi, np.round(uv[:, 0] * 1e6).astype(np.int64), np.round(uv[:, 1] * 1e6).astype(np.int64)], 1)
    points = len(np.unique(key, axis=0))
    ls = np.empty(len(me.polygons), np.int64)
    me.polygons.foreach_get("loop_start", ls)
    a, b, c = uv[ls], uv[ls + 1], uv[ls + 2]
    signed = 0.5 * ((b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0]))
    co = points_of(ob).astype(np.float64)
    pa, pb, pc = co[vi[ls]], co[vi[ls + 1]], co[vi[ls + 2]]
    area = 0.5 * np.linalg.norm(np.cross(pb - pa, pc - pa), axis=1)
    ok = area > 0
    share = np.percentile(signed[ok] / area[ok], [5, 50, 95])
    return "points with seams %d (the mesh's own %d), mirrored or flat on the sheet %.4f of the triangles, cover %.3f of the sheet, uneven %.2f to %.2f\n" % (
        points, len(me.vertices), float((signed <= 0).mean()), float(np.abs(signed).sum()), share[0] / share[1], share[2] / share[1])


def detail_material(N, name="sculpt-detail"):
    """The fine marks of the stone as a height in metres, by nodes: pits small and large, tool marks, a few cracks."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nodes, links = nt.nodes, nt.links
    bsdf = nodes["Principled BSDF"]
    tc = nodes.new("ShaderNodeTexCoord")

    def math_(op, a, b=None, clamp=False):
        n = nodes.new("ShaderNodeMath")
        n.operation = op
        n.use_clamp = clamp
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                links.new(v, n.inputs[i])
        return n.outputs[0]

    def ramp(v, lo, hi):  # 1 at lo, 0 at hi, eased
        n = nodes.new("ShaderNodeMapRange")
        n.interpolation_type = "SMOOTHSTEP"
        n.inputs["From Min"].default_value = lo
        n.inputs["From Max"].default_value = hi
        n.inputs["To Min"].default_value = 1.0
        n.inputs["To Max"].default_value = 0.0
        links.new(v, n.inputs["Value"])
        return n.outputs["Result"]

    def sep_r(col):
        n = nodes.new("ShaderNodeSeparateColor")
        links.new(col, n.inputs[0])
        return n.outputs[0]

    total = None
    # the pits are not round: the place a pit is looked up at is pushed about by a noise
    pw, ps = N("pitWobble")
    pwn = nodes.new("ShaderNodeTexNoise")
    pwn.inputs["Scale"].default_value = ps
    links.new(tc.outputs["Object"], pwn.inputs["Vector"])
    pmix = nodes.new("ShaderNodeMixRGB")
    pmix.inputs[0].default_value = pw
    links.new(tc.outputs["Object"], pmix.inputs[1])
    links.new(pwn.outputs["Color"], pmix.inputs[2])
    # the pits lie in clusters: a slow noise says where stone is pitted and where it is plain; a cell's chance of a pit is its own share times that
    cluster = None
    if "pitCluster" in N.n:
        cs, c_lo, c_hi, c_most, c_least = N("pitCluster")
        cn = nodes.new("ShaderNodeTexNoise")
        cn.inputs["Scale"].default_value = cs
        cn.inputs["Detail"].default_value = 1.0
        links.new(tc.outputs["Object"], cn.inputs["Vector"])
        cluster = math_("ADD", math_("MULTIPLY", math_("SUBTRACT", 1.0, ramp(cn.outputs["Fac"], c_lo, c_hi)), c_most - c_least), c_least)
    for scale, radius, keep, depth in N("stonePits" if N.j.get("stone") and "stonePits" in N.n else "pits"):  # a floor or a wall is dressed stone, pitted finer than a carved head
        v = nodes.new("ShaderNodeTexVoronoi")
        v.voronoi_dimensions = "3D"
        v.feature = "F1"
        v.inputs["Scale"].default_value = scale
        links.new(pmix.outputs[0], v.inputs["Vector"])
        chance = sep_r(v.outputs["Color"])
        held = math_("GREATER_THAN", chance, 1.0 - keep) if cluster is None else math_("GREATER_THAN", math_("ADD", chance, math_("MULTIPLY", cluster, keep)), 1.0)
        pit = math_("MULTIPLY", ramp(v.outputs["Distance"], radius * N("pitFloor"), radius), held)  # a pit has a floor and a wall: the floor reaches pitFloor of its radius
        h = math_("MULTIPLY", pit, -depth)
        total = h if total is None else math_("ADD", total, h)
    # the weathered grain of the skin: swells too small for the form itself
    for scale, depth in N("skinGrain"):
        gn = nodes.new("ShaderNodeTexNoise")
        gn.inputs["Scale"].default_value = scale
        gn.inputs["Detail"].default_value = 3.0
        links.new(tc.outputs["Object"], gn.inputs["Vector"])
        total = math_("ADD", total, math_("MULTIPLY", math_("SUBTRACT", gn.outputs["Fac"], 0.5), 2.0 * depth))
    # tool marks: long shallow strokes, slanted
    mp = nodes.new("ShaderNodeMapping")
    mp.inputs["Rotation"].default_value = (0.0, math.radians(N("toolSlantDeg")), 0.0)
    sx = N("toolStretch")
    mp.inputs["Scale"].default_value = (1.0, 1.0, 1.0 / sx)
    links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nz = nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = N("toolScale")
    nz.inputs["Detail"].default_value = 2.0
    links.new(mp.outputs["Vector"], nz.inputs["Vector"])
    total = math_("ADD", total, math_("MULTIPLY", math_("SUBTRACT", nz.outputs["Fac"], 0.5), N("toolDepthM")))
    # cracks: the edges of large cells, kept only where a slow noise says so
    cs, cw, ck, cd = N("cracks")
    v = nodes.new("ShaderNodeTexVoronoi")
    v.voronoi_dimensions = "3D"
    v.feature = "DISTANCE_TO_EDGE"
    v.inputs["Scale"].default_value = cs
    wob = nodes.new("ShaderNodeTexNoise")
    wob.inputs["Scale"].default_value = cs * 2.5
    links.new(tc.outputs["Object"], wob.inputs["Vector"])
    mix = nodes.new("ShaderNodeMixRGB")
    mix.inputs[0].default_value = N("crackWobble")
    links.new(tc.outputs["Object"], mix.inputs[1])
    links.new(wob.outputs["Color"], mix.inputs[2])
    links.new(mix.outputs[0], v.inputs["Vector"])
    slow = nodes.new("ShaderNodeTexNoise")
    slow.inputs["Scale"].default_value = cs * 0.6
    links.new(tc.outputs["Object"], slow.inputs["Vector"])
    crack = math_("MULTIPLY", ramp(v.outputs["Distance"], 0.0, cw), math_("GREATER_THAN", slow.outputs["Fac"], 1.0 - ck))
    total = math_("ADD", total, math_("MULTIPLY", crack, -cd))
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Distance"].default_value = 1.0
    bump.inputs["Strength"].default_value = 1.0
    links.new(total, bump.inputs["Height"])
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    # the same height as light, for the height map: 0.5 the mean, heightRangeM from black to white
    em = math_("ADD", math_("DIVIDE", total, N("heightRangeM")), 0.5, clamp=True)
    mat["height_socket"] = True
    emn = nodes.new("ShaderNodeEmission")
    links.new(em, emn.inputs["Color"])
    return mat, emn


def stone_material(N, name, normal_img):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    b = nt.nodes["Principled BSDF"]
    c = N("fileStoneColour")
    b.inputs["Base Color"].default_value = (c[0], c[1], c[2], 1)
    b.inputs["Roughness"].default_value = N("fileStoneRoughness")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = normal_img
    nm = nt.nodes.new("ShaderNodeNormalMap")
    nt.links.new(tex.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    nt.nodes.active = tex
    return mat, tex


def bake(N, hi, lo, out_dir, stem):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = N("bakeSamples")
    sc.cycles.use_denoising = False
    size = N("mapSize")
    dmat, emn = detail_material(N)
    hi.data.materials.clear()
    hi.data.materials.append(dmat)
    nimg = bpy.data.images.new(stem + ".normal", size, size, alpha=False)
    nimg.colorspace_settings.name = "Non-Color"
    himg = bpy.data.images.new(stem + ".height", size, size, alpha=False)
    himg.colorspace_settings.name = "Non-Color"
    mat, tex = stone_material(N, N.j["materials"]["stone"], nimg)
    lo.data.materials.clear()
    lo.data.materials.append(mat)
    only(lo, also=(hi,))
    kw = dict(use_selected_to_active=True, cage_extrusion=N("bakeCageM"), max_ray_distance=N("bakeRayM"), margin=N("bakeMarginPx"))
    t = time.time()
    bpy.ops.object.bake(type="NORMAL", normal_space="TANGENT", **kw)
    print("BAKE normal %.1fs" % (time.time() - t))
    paths = {}
    for img, kind in ((nimg, "normal"),):
        p = os.path.join(out_dir, "%s.%s.png" % (stem, kind))
        img.filepath_raw = p
        img.file_format = "PNG"
        img.save()
        paths[kind] = p
    # the height: the sculpt's detail height as light, into the second picture
    out = dmat.node_tree.nodes["Material Output"]
    dmat.node_tree.links.new(emn.outputs[0], out.inputs["Surface"])
    tex.image = himg
    # which texels the bake writes: the picture is laid in a colour no height has (green alone) and is not cleared before the
    # bake, so a texel that still has it afterwards is empty; those go back to black before the picture is saved
    px = np.zeros((size * size, 4), np.float32)
    px[:, 1] = 1.0
    px[:, 3] = 1.0
    himg.pixels.foreach_set(px.ravel())
    t = time.time()
    bpy.ops.object.bake(type="EMIT", use_clear=False, **kw)
    print("BAKE height %.1fs" % (time.time() - t))
    flat = np.empty(size * size * 4, np.float32)
    himg.pixels.foreach_get(flat)
    px = flat.reshape(-1, 4)
    empty = (px[:, 1] - px[:, 0]) > 0.5
    px[empty, :3] = 0.0
    himg.pixels.foreach_set(px.ravel())
    print("BAKE height texels %d, empty %d (%.3f of the sheet)" % (size * size, int(empty.sum()), float(empty.mean())))
    p = os.path.join(out_dir, "%s.height.png" % stem)
    himg.filepath_raw = p
    himg.file_format = "PNG"
    himg.save()
    paths["height"] = p
    if "sheetDepthM" in N.n:
        paths["sheet"] = height_sheet(N, px[:, 0].reshape(size, size), empty.reshape(size, size), os.path.join(out_dir, "%s.sheet.png" % stem))
    tex.image = nimg
    return mat, paths


def height_sheet(N, value, empty, path):
    """The stone's fine height as a sheet the page reads beside the model: one grey channel of 8 bits, linear, 1 on the stone's
    face and above it, 0 at the depth the data names (sheetDepthM) or deeper, an empty texel 1; row 0 of the file is v = 1 of the
    model's own TEXCOORD_0.
    Written as a PNG by this script itself (no colour handling of Blender's between the number and the file)."""
    import struct
    import zlib
    metres = (value.astype(np.float64) - 0.5) * N("heightRangeM")  # as the height map is written: 0.5 the mean, heightRangeM from black to white
    grey = np.clip(1.0 + metres / N("sheetDepthM"), 0.0, 1.0)
    grey[empty] = 1.0
    # The file's first row is Blender's first row, the foot of the unwrap. The page lays a sheet that lies beside the model with
    # its first row at v = 1 of the file's own TEXCOORD_0, and the exporter writes that v as 1 less Blender's: so this sheet is
    # the upside-down one of the normal map inside the model, whose first row is the unwrap's top (look_builder, Dec 4, 2026, 7:25 AM MT).
    rows = np.round(grey * 255.0).astype(np.uint8)
    h, w = rows.shape
    above = np.vstack([np.zeros((1, w), np.uint8), rows[:-1]])
    body = np.hstack([np.full((h, 1), 2, np.uint8), rows - above])  # each row as its difference from the row above it (PNG's filter 2)

    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)

    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 0, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(body.tobytes(), 9)) + chunk(b"IEND", b""))
    print("SHEET %s %d px a side, %d bytes; texels under the face %.3f of the filled ones, at the floor %.4f" % (
        path, w, os.path.getsize(path), float((grey[~empty] < 0.98).mean()), float((grey[~empty] <= 0.0).mean())))
    return path


from roots import sample_field  # noqa: E402


def fine_hollow(N, lo, height_name):
    """For each point of the lighter mesh, how deep it lies in a pit or a crack of the fine surface: 0 on the face, 1 at the
    depth the data names or deeper. Read from the height map as it was baked (the mean of a small box of texels at the point's
    place in the unwrap), so that the hollow measure knows the marks that are only in the maps."""
    depth, strength, box = N("pitShade")  # the depth in metres at which a mark counts as a full hollow, how much of the open measure it takes there, half the side of the box of texels read
    img = bpy.data.images.get(height_name)
    me = lo.data
    nv = len(me.vertices)
    if img is None or strength <= 0.0:
        return np.zeros(nv)
    w, h = img.size
    px = np.empty(w * h * 4, np.float32)
    img.pixels.foreach_get(px)
    val = px.reshape(h, w, 4)[:, :, 0].astype(np.float64)
    nl = len(me.loops)
    lv = np.empty(nl, np.int32)
    me.loops.foreach_get("vertex_index", lv)
    uv = np.empty(nl * 2, np.float32)
    me.uv_layers.active.data.foreach_get("uv", uv)
    uv = uv.reshape(-1, 2)
    first = np.full(nv, -1, np.int64)
    first[lv[::-1]] = np.arange(nl)[::-1]  # a point takes the place of its first corner in the unwrap
    ok = first >= 0
    x = np.clip((uv[first[ok], 0] * w).astype(np.int64), 0, w - 1)
    y = np.clip((uv[first[ok], 1] * h).astype(np.int64), 0, h - 1)
    box = int(box)
    acc = np.zeros(ok.sum())
    for dy in range(-box, box + 1):
        for dx in range(-box, box + 1):
            acc += val[np.clip(y + dy, 0, h - 1), np.clip(x + dx, 0, w - 1)]
    mean = acc / float((2 * box + 1) ** 2)
    metres = (mean - 0.5) * N("heightRangeM")  # as the height map is written: 0.5 the mean, heightRangeM from black to white
    out = np.zeros(nv)
    out[ok] = strength * np.clip(-metres / depth, 0.0, 1.0)
    return out


def slab_of(g, co):
    """For each point of a stone floor or wall (stone.py keeps each slab of its top by its plan): which slab of the top it stands in (-1 on the courses
    under the top), and how far it stands from that slab's nearest joint, in metres (the rim of the whole thing is no joint)."""
    import stone  # a joint may stray from its straight line (stone.py, off): the slab's bounds stray with it
    nv = len(co)
    which, edge = np.full(nv, -1, dtype=np.int64), np.full(nv, np.inf)
    al, ac = (co[:, 0], co[:, 1]) if g.slabs_along_x else (co[:, 1], co[:, 0])
    ways = getattr(g, "slab_ways", None) or [(None, None, None, None)] * len(g.slabs)
    a_min, a_max = min(s_[0] for s_ in g.slabs), max(s_[1] for s_ in g.slabs)
    c_min, c_max = min(s_[2] for s_ in g.slabs), max(s_[3] for s_ in g.slabs)
    top_course = co[:, 2] >= g.slabs_from_z
    for k, (a0, a1, c0, c1) in enumerate(g.slabs):
        w0, w1, v0, v1 = ways[k]
        lo_a = a0 + stone.off(w0, ac) if a0 > a_min else np.full(nv, -np.inf)
        hi_a = a1 + stone.off(w1, ac) if a1 < a_max else np.full(nv, np.inf)
        lo_c = c0 + stone.off(v0, al) if c0 > c_min else np.full(nv, -np.inf)
        hi_c = c1 + stone.off(v1, al) if c1 < c_max else np.full(nv, np.inf)
        lo_a, hi_a, lo_c, hi_c = (np.broadcast_to(v, (nv,)) for v in (lo_a, hi_a, lo_c, hi_c))
        inside = top_course & (al >= lo_a) & (al < hi_a) & (ac >= lo_c) & (ac < hi_c)
        which[inside] = k
        edge[inside] = np.minimum(np.minimum(al[inside] - lo_a[inside], hi_a[inside] - al[inside]), np.minimum(ac[inside] - lo_c[inside], hi_c[inside] - ac[inside]))
    return which, edge


def skin_colour(N, g, lo, seed, height_name=None, sheet=False):
    """Moss (red), wet (green), hollow measure (blue, 1 open) at every corner point: from the shape, and for the blue also from the
    pits and cracks of the fine surface (fine_hollow), which the shape's field does not hold."""
    me = lo.data
    nv = len(me.vertices)
    co = np.empty(nv * 3, np.float32)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3).astype(np.float64)
    no = np.empty(nv * 3, np.float32)
    me.vertices.foreach_get("normal", no)
    no = no.reshape(-1, 3).astype(np.float64)
    # hollow: how much stone stands before the skin, at a few reaches
    open_ = np.zeros(nv)
    reaches = N("hollowReachM")
    for r in reaches:
        open_ += np.clip(sample_field(g, co + no * r) / r, 0.0, 1.0)
    open_ /= len(reaches)
    H = float(g.ax[2][-1]) - N("gridMarginM")  # the height of the layout's box: the field's top less its air (until v58 the air was counted in)
    rng = np.random.default_rng(seed + 1)
    # moss: on what faces up, and in the hollows, more toward the crown; broken by a slow noise
    from form import noise3  # the same noise as the wear
    nz = noise3(g.F.shape, N("mossPatchM") / g.vox, rng)
    q = np.clip(((co - g.lo[None, :]) / g.vox).round().astype(int), 0, np.array(g.n) - 1)
    patch = nz[q[:, 0], q[:, 1], q[:, 2]]
    lies = "lyingUp" in N.j  # a fallen head (variants.py): which way is up as the scene lays it, in the file's own frame; moss and wet go by that, not by the head's own crown
    if lies:
        way_up = np.array(N.j["lyingUp"], dtype=np.float64)
        way_up /= np.linalg.norm(way_up)
        nu, hu = no @ way_up, co @ way_up
        hu = (hu - hu.min()) / max(float(hu.max() - hu.min()), 1e-9)  # 0 at the lowest point as it lies, 1 at the highest
        fm = N("fallenMoss")
        up = fm[0] * np.clip((nu - N("mossUpFrom")) / (1.0 - N("mossUpFrom")), 0, 1)
    else:
        nu, hu = no[:, 2], co[:, 2] / H
        up = np.clip((no[:, 2] - N("mossUpFrom")) / (1.0 - N("mossUpFrom")), 0, 1)
    if N.j.get("stone"):  # a stone floor or wall (variants.py): its top is walked and washed, so the moss keeps to joints, hollows and patches
        up = up * N("stoneMossTop")
    mh = N("mossHigh")  # patches of moss on every face high on the head: how much, from which share of the height, on which share of the band's upright points
    mb = N("mossBreak")  # the edge of a patch is broken by a finer noise: its size in metres, and how far it moves the slow noise
    fine = noise3(g.F.shape, mb[0] / g.vox, np.random.default_rng(seed + 11))[q[:, 0], q[:, 1], q[:, 2]]
    # the patches high on the head come from a slow noise of their own size, so that every side of the band has some
    spread = noise3(g.F.shape, N("mossHighPatchM") / g.vox, np.random.default_rng(seed + 12))[q[:, 0], q[:, 1], q[:, 2]]
    spread = spread + mb[1] * fine
    # a patch begins at the value of that noise that leaves the named share of the band's upright points inside patches
    band = (np.abs(no[:, 2]) < N("mossBandUpright")) & (co[:, 2] / H >= N("bandBottomZ")) & (co[:, 2] / H < N("bandTopZ"))
    begin = float(np.quantile(spread[band], 1.0 - mh[2])) if band.any() else 0.0
    if lies:
        high = fm[0] * mh[0] * np.clip(spread - begin, 0.0, 1.0) * np.clip((hu - mh[1]) / (1.0 - mh[1]), 0.0, 1.0)
        moss = np.clip(up + N("mossInHollow") * (1.0 - open_) + N("mossPatch") * patch - N("mossLess") * (1.0 - hu) + high, 0, 1)
    else:
        high = mh[0] * np.clip(spread - begin, 0.0, 1.0) * np.clip((co[:, 2] / H - mh[1]) / (1.0 - mh[1]), 0.0, 1.0)
        if N.j.get("stone") and "stoneMossHigh" in N.n:  # a stone floor or wall keeps a share of those patches: a small one where the walker treads, a larger one on a wall or a kerb
            high = high * N("stoneMossHigh")[0 if N.j.get("stoneWalked") else 1]
        moss = np.clip(up + N("mossInHollow") * (1.0 - open_) + N("mossPatch") * patch - N("mossLess") * (1.0 - co[:, 2] / H) + high, 0, 1)
    if N.j.get("stone") and "stoneJointMoss" in N.n and getattr(g, "slabs", None) and float(N("stoneJointMoss")[0]) != 0.0:
        # moss and silt lie in the joints of a top, as in the joints of the approved picture's way: how much at a joint's middle, its reach in metres from the joint's middle, and how far the
        # slow noise of the moss breaks the line (0: an even line; 1: none where that noise is lowest). Where the data names none, or names 0, the moss is what it was before these lines.
        # A point's colour is spread over the triangles round it: where their edges are longer than the reach (a coarse tier), a point carries only the share of them that the line of moss
        # covers (the reach over the mean length of the edges that meet at it, 1 at most), so that a tier of few triangles carries the same moss by area as a fine one and not more.
        jm = N("stoneJointMoss")
        _, edge_m = slab_of(g, co)
        ev = np.empty(len(me.edges) * 2, np.int32)
        me.edges.foreach_get("vertices", ev)
        ev = ev.reshape(-1, 2)
        e_len = np.linalg.norm(co[ev[:, 0]] - co[ev[:, 1]], axis=1)
        e_sum, e_n = np.zeros(nv), np.zeros(nv)
        for k in (0, 1):
            np.add.at(e_sum, ev[:, k], e_len)
            np.add.at(e_n, ev[:, k], 1.0)
        carry = np.clip(float(jm[1]) / np.maximum(e_sum / np.maximum(e_n, 1.0), 1e-9), 0.0, 1.0)
        moss = np.clip(moss + float(jm[0]) * carry * np.clip(1.0 - edge_m / float(jm[1]), 0.0, 1.0) * np.clip(1.0 - float(jm[2]) * (1.0 - np.clip(patch, -1.0, 1.0)), 0.0, 1.0), 0, 1)
    if "faceMoss" in N.n and not lies and not N.j.get("stone") and not N.j.get("plinth"):
        # the face of a standing head (no lying head, no stone of the way, no plinth) stays clear of moss, as the picture's faces are: bare carved stone, the moss on the crown, the band and the sides
        fk = N("faceMoss")  # the share of the moss kept on the face, the face's half width in metres, from which share of the height it begins (it ends at the band's lower edge), the fade of its edge in metres
        win = np.clip((fk[1] - np.abs(co[:, 0])) / fk[3], 0.0, 1.0) * np.clip((N("bandBottomZ") * H - co[:, 2]) / fk[3], 0.0, 1.0) * np.clip((co[:, 2] - fk[2] * H) / fk[3], 0.0, 1.0) * np.clip(-co[:, 1] / fk[3], 0.0, 1.0)
        moss = moss * (1.0 - (1.0 - fk[0]) * win)
    if "mossShare" in N.n:  # the share of all its moss a thing keeps (variants.py, take 42: the far heads, whose stone in the picture is grey and nearly bare of green); without the name, all of it
        moss = moss * N("mossShare")
    # wet: streaks that run down the upright faces from the ledges, by the angle round the head
    ang = np.arctan2(co[:, 0], -co[:, 1])
    streak = np.zeros(nv)
    for freq, amp in N("wetStreaks"):
        ph = rng.uniform(0, 2 * np.pi)
        streak += amp * np.sin(ang * freq + ph + 0.7 * np.sin(ang * freq * 0.37 + ph))
    upright = 1.0 - np.abs(no[:, 2])
    # stains: narrow runs down the upright faces, each from a height of its own, strongest at its top
    dc, dw, ds, dtop, dlen, dwob = N("wetDrips")
    dv = N("wetDripVary")
    drips = np.zeros(nv)
    for _ in range(int(dc)):
        a_k, w_k = rng.uniform(-np.pi, np.pi), np.radians(dw) * rng.uniform(dv[0][0], dv[0][1])
        top, run = H * rng.uniform(dtop[0], dtop[1]), H * rng.uniform(dlen[0], dlen[1])
        da = (ang - a_k - np.radians(dwob) * np.sin(co[:, 2] * rng.uniform(dv[3][0], dv[3][1]) + rng.uniform(-np.pi, np.pi)) + np.pi) % (2 * np.pi) - np.pi
        along = np.clip((co[:, 2] - (top - run)) / (run * (1.0 - dv[2])), 0.0, 1.0) * (co[:, 2] < top)
        drips = np.maximum(drips, ds * rng.uniform(dv[1][0], dv[1][1]) * np.exp(-(da / w_k) ** 2) * along)
    if lies:  # no run of the head's own upright: the faces that stand upright as it lies are damp, and the stone is wet from the water up
        wet = np.clip(N("wetBase") * (1.0 - np.abs(nu)) + N("wetInHollow") * (1.0 - open_) + fm[1] * np.clip(1.0 - hu / fm[2], 0.0, 1.0), 0, 1)
    else:
        wet = np.clip((N("wetBase") + streak + drips) * upright + N("wetInHollow") * (1.0 - open_), 0, 1)
    if N.j.get("stone"):  # water stands and runs on the top of a stone floor or wall
        top_wet = np.full(nv, float(N("stoneWetTop")))
        if "stoneSlabWet" in N.n and getattr(g, "slabs", None) and any(float(v) != 1.0 for v in N("stoneSlabWet")):  # each slab of the top keeps a share of that wet of its own: one flag of the approved picture's way stands dark under water, the next half dry
            sw = N("stoneSlabWet")  # a slab's least share of the top's wet, and its greatest
            which_w, _ = slab_of(g, co)
            shares = np.random.default_rng(seed + 19).uniform(float(sw[0]), float(sw[1]), len(g.slabs))
            top_wet = np.where(which_w >= 0, top_wet * shares[np.clip(which_w, 0, None)], top_wet)
        wet = np.clip(wet + top_wet * np.clip(no[:, 2], 0.0, 1.0), 0, 1)
        if "stoneWetUpright" in N.n:  # and runs down its upright faces: the risers of S04 are wet
            wet = np.clip(wet + N("stoneWetUpright") * upright, 0, 1)
    if N.j.get("plinth") and "plinthWet" in N.n:  # a plinth stands at the water's edge: its upright faces are damp, most at its foot (the plinth under the near left head of the approved picture is dark wet stone); without the name, as before
        pw = N("plinthWet")  # the wet added on an upright face at the plinth's foot, and at its top
        wet = np.clip(wet + (float(pw[0]) + (float(pw[1]) - float(pw[0])) * np.clip(co[:, 2] / H, 0.0, 1.0)) * upright, 0, 1)
    marks = fine_hollow(N, lo, height_name) if height_name and "pitShade" in N.n else np.zeros(nv)  # the moss and the wet keep the shape's own measure; the blue alone knows the marks
    if sheet and "pitShadeUnderSheet" in N.n:
        marks = marks * N("pitShadeUnderSheet")  # where a height sheet goes with the file, the page darkens the marks by the sheet: the blue is turned down so that the two do not double
    lit = np.ones(nv)
    if "browShade" in N.n:
        # the shade of what stands over a point (the brow over the eye, the band over the brow, the nose over the lip): from the point, up
        # and outward at a few angles, a way of a named reach is walked in steps; a way that meets stone is shut. The blue alone knows it:
        # the moss and the wet keep the shape's own measure.
        bs = N("browShade")  # the reach in metres, the steps of a way, how dark a point with every way shut is, the lift off the skin in metres, then the angles up in degrees
        if "browShadeStanding" in N.n and not lies and not N.j.get("stone") and not N.j.get("plinth"):
            bs = N("browShadeStanding")  # a standing head has numbers of its own, in the same order: its eyes lie in shade under the upper lid
        reach, steps, dark, lift = float(bs[0]), int(bs[1]), float(bs[2]), float(bs[3])
        sky = way_up if lies and N.j.get("browShadeAsItLies") else np.array([0.0, 0.0, 1.0])  # a fallen head is shaded from the sky over it as it lies, where its data says so; else from its own crown, as it was carved
        flat = no - np.outer(no @ sky, sky)
        ln = np.linalg.norm(flat, axis=1, keepdims=True)
        flat = np.where(ln > 1e-6, flat / np.maximum(ln, 1e-6), 0.0)
        shut = np.zeros(nv)
        for a in bs[4:]:
            way = flat * math.cos(math.radians(a)) + sky[None, :] * math.sin(math.radians(a))
            hit = np.zeros(nv, bool)
            for step in np.linspace(reach / steps, reach, steps):
                hit |= sample_field(g, co + no * lift + way * step) < 0.0
            shut += hit
        lit = 1.0 - dark * shut / len(bs[4:])
    if N.j.get("stone") and "stoneUprightShade" in N.n:  # an upright face of a floor or a wall sees half the sky: a riser stands darker than its tread
        lit = lit * (1.0 - N("stoneUprightShade") * upright)
    col = np.stack([moss, wet, open_ * (1.0 - marks) * lit, np.ones(nv)], 1).astype(np.float32)
    ca = me.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
    ca.data.foreach_set("color", col.ravel())
    me.color_attributes.active_color = ca
    me.color_attributes.render_color_index = me.color_attributes.find("Color")
    said = {"moss": float(moss.mean()), "wet": float(wet.mean()), "open": float(open_.mean()), "marks": float(marks.mean()), "pointsInAMark": int((marks > 0.25).sum()), "lit": float(lit.mean()), "pointsInShade": int((lit < 0.75).sum())}
    # The maker's tone (the look lays it onto the row's own colour before lichen, moss and wet): one number a point, written only where the data names one for this kind of thing.
    tone = None
    if lies and "fallenStoneTone" in N.n and not N.j.get("stone") and not N.j.get("plinth"):
        # a head that lies: darker than its row, and darkest at its lowest point as it lies, where the picture's fallen heads stand dark and wet in the water
        ft = N("fallenStoneTone")  # the tone at the lowest point as the head lies, and at its highest
        if ft[0] != 1 or ft[1] != 1:  # where both stand at 1 the row's colour stays whole and no row is written
            tone = ft[0] + (ft[1] - ft[0]) * hu
    if N.j.get("stone") and "stoneSlabTone" in N.n and getattr(g, "slabs", None) and (any(float(v) != 1.0 for k, v in enumerate(N("stoneSlabTone")) if k not in (3, 5)) or float(N("stoneSlabTone")[5]) != 0.0):
        # (where every tone of the data stands at 1 and the cloud at 0, the row's colour stays whole and no tone is written: the file is what it was before these lines)
        # a stone floor or wall: each slab of its top has a tone of its own, as the flags of the approved picture's way stand one darker, one paler; darker toward its joints, where
        # the wet and the dirt lie; the courses under the top keep one tone; and the slow noise of the moss clouds all of it a little. The tones come from a seed of their own, so
        # that the shape stays what it was before the tone.
        st = N("stoneSlabTone")  # a slab's least tone and its greatest, the tone at a joint's middle as a share of the slab's, the reach of that in metres from the joint's middle, the tone of the courses under the top, how far the slow noise moves the tone (a share)
        t_lo, t_hi, t_joint, reach, t_under, cloud = (float(v) for v in st)
        which_t, edge_t = slab_of(g, co)
        tones = np.random.default_rng(seed + 17).uniform(t_lo, t_hi, len(g.slabs))
        tone = np.where(which_t >= 0, tones[np.clip(which_t, 0, None)] * (1.0 - (1.0 - t_joint) * np.clip(1.0 - edge_t / reach, 0.0, 1.0)), t_under)
        tone = tone * (1.0 + cloud * np.clip(patch, -1.0, 1.0))
        said["slabs"] = len(g.slabs)
    if N.j.get("plinth") and "plinthTone" in N.n:  # a plinth: darker than its row, and darkest at its foot, where the picture's plinths stand dark and wet at the water; without the name no row is written, as before
        pl = N("plinthTone")  # the tone at the plinth's foot, and at its top
        if float(pl[0]) != 1 or float(pl[1]) != 1:  # where both stand at 1 the row's colour stays whole and no row is written
            tone = float(pl[0]) + (float(pl[1]) - float(pl[0])) * np.clip(co[:, 2] / H, 0.0, 1.0)
            if "plinthRingTone" in N.n and getattr(g, "unringed", None) is not None:
                # the round face that bears the carved rings: the stone between the rings keeps a tone of its own, paler than the plinth's, and a groove's floor a darker one, as the
                # near left plinth of the approved picture has pale worn ridges between dark troughs. How deep a point lies is measured on the skin as it was before the rings were cut.
                rt = N("plinthRingTone")  # the tone of the stone between the rings, the tone of a groove's floor, and the two shares of the groove's depth between which the one goes over into the other
                zc, r_out = g.ring
                gw, gd = N("plinthRingGrooveM")
                deep = np.clip(-sample_field(g, co, g.unringed) / gd, 0.0, 1.0)  # 0 on the skin between the rings, 1 on a groove's floor
                k = np.clip((deep - float(rt[2])) / max(float(rt[3]) - float(rt[2]), 1e-9), 0.0, 1.0)
                on = (co[:, 1] < 0.0) & (np.sqrt(co[:, 0] ** 2 + (co[:, 2] - zc) ** 2) < r_out + gw / 2)
                tone = np.where(on, float(rt[0]) + (float(rt[1]) - float(rt[0])) * k, tone)
                said["ringTonePoints"] = int(on.sum())
    if not lies and "proudTone" in N.n and not N.j.get("stone") and not N.j.get("plinth"):
        # a standing head: paler where the carving stands proud and is worn (the nose's ridge, the lips, the lids, the brow's edge, the band's ribs), as the faces of the approved
        # picture are; a flat face and a hollow keep the tone of the whole. Proud is measured on the form's own field, so every tier says the same: round the point, in the plane
        # its skin lies in, a ring of places is asked at each reach how far the air stands over the stone there; where the skin falls away to every side that is far, on a flat it is nothing.
        pt = N("proudTone")  # the tone of the whole stone, how much paler the proudest point is, the two reaches of the ring in metres, the share of a reach at which a place counts as wholly free, the ways round the ring (a count), from which measure a point counts as proud and at which it counts whole, how far the slow noise of the moss breaks it (0 to 1)
        base, gain, reaches2, full, ways, lo_p, hi_p, broken = float(pt[0]), float(pt[1]), (float(pt[2]), float(pt[3])), float(pt[4]), int(pt[5]), float(pt[6]), float(pt[7]), float(pt[8])
        t1 = np.cross(no, np.array([0.0, 0.0, 1.0])[None, :])
        thin = np.linalg.norm(t1, axis=1) < 1e-6
        t1[thin] = np.cross(no[thin], np.array([1.0, 0.0, 0.0])[None, :])
        t1 /= np.linalg.norm(t1, axis=1, keepdims=True)
        t2 = np.cross(no, t1)
        free = np.zeros(nv)
        for k in range(ways):
            ang = 2.0 * math.pi * k / ways
            t = t1 * math.cos(ang) + t2 * math.sin(ang)
            for reach in reaches2:
                free += np.clip(sample_field(g, co + t * reach) / (full * reach), 0.0, 1.0)
        proud = np.clip((free / (ways * len(reaches2)) - lo_p) / max(hi_p - lo_p, 1e-9), 0.0, 1.0)
        proud = proud * proud * (3.0 - 2.0 * proud)
        tone = base + gain * proud * (1.0 - broken * np.clip(patch, 0.0, 1.0))
        said["pointsProud"] = int((proud > 0.5).sum())
    if (not lies or N.j.get("lyingSpots")) and "paleSpots" in N.n and not N.j.get("stone") and not N.j.get("plinth") and not flakes_named(N):
        # (where the data names flakes, lichenFlakes, the spots are laid as thin crusts of their own after this, lay_flakes, and no point of the skin is paled for a spot)
        # a standing head, and a fallen head whose data says so (lyingSpots, written by variants.py with that head's own numbers): a scatter of small pale spots, as the white lichen on the faces of the approved picture. Space is cut into cells in the head's own metres (so every tier
        # has the same spots in the same places); a cell holds one spot at most, a ball somewhere in it, and the skin is pale where it cuts the ball, the edge broken by the fine noise.
        ps = N("paleSpots")  # a cell's size in metres, the share of cells that hold a spot, a spot's least and greatest radius in metres, the tone of a spot's middle, the share of the radius over which its edge fades, how far the fine noise moves the edge (a share of the radius), on which share of the skin spots stand at all (where the slow noise of the moss is lowest, so that they gather in places bare of moss; 1: everywhere), and over which share of that noise's spread the edge of such a place fades
        cell, share, r0, r1, spot_tone, fade, ragged, skin_share, place_fade = (float(v) for v in ps)

        def of_cell(i, salt):  # a number from 0 to 1 for each cell, the same at every tier
            x = (i[:, 0].astype(np.uint64) * np.uint64(73856093)) ^ (i[:, 1].astype(np.uint64) * np.uint64(19349663)) ^ (i[:, 2].astype(np.uint64) * np.uint64(83492791)) ^ np.uint64((seed * 2654435761 + salt * 40503) % (1 << 32))
            x = ((x ^ (x >> np.uint64(13))) * np.uint64(1274126177)) & np.uint64(0xFFFFFFFF)
            x = x ^ (x >> np.uint64(16))
            return (x & np.uint64(0xFFFFFF)).astype(np.float64) / float(1 << 24)

        home = np.floor(co / cell).astype(np.int64) + (1 << 20)  # every index over 0
        spot = np.zeros(nv)
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for dz in (-1, 0, 1):
                    i = home + np.array([dx, dy, dz], dtype=np.int64)[None, :]
                    middle = (np.stack([i[:, 0] - (1 << 20) + of_cell(i, 1), i[:, 1] - (1 << 20) + of_cell(i, 2), i[:, 2] - (1 << 20) + of_cell(i, 3)], axis=1)) * cell
                    r = np.where(of_cell(i, 4) < share, r0 + (r1 - r0) * of_cell(i, 5), 0.0)
                    edge = r * (1.0 + ragged * np.clip(fine, -1.0, 1.0))
                    here = np.clip((edge - np.linalg.norm(co - middle, axis=1)) / np.maximum(fade * r, 1e-9), 0.0, 1.0)
                    spot = np.maximum(spot, np.where(r > 0, here, 0.0))
        if skin_share < 1.0:  # the places where spots stand: the lowest share of the slow noise, their edge broken by the fine noise as a patch of moss is
            broken_patch = patch + mb[1] * fine
            spot = spot * np.clip((float(np.quantile(broken_patch, skin_share)) - broken_patch) / max(place_fade * float(broken_patch.std()), 1e-9), 0.0, 1.0)
        whole = np.ones(nv) if tone is None else tone
        tone = whole + (spot_tone - whole) * spot
        said["pointsInASpot"] = int((spot > 0.5).sum())
    if tone is not None:
        ta = me.attributes.new(N.j["attributes"]["tone"], "FLOAT", "POINT")
        ta.data.foreach_set("value", np.asarray(tone, dtype=np.float32))
        said["tone"] = [float(tone.min()), float(tone.mean()), float(tone.max())]
    return said


def cell_number(i, salt, seed):
    """A number from 0 to 1 for each cell of space (rows of three whole numbers over 0), the same at every tier: the numbers the pale spots are strewn by."""
    x = (i[:, 0].astype(np.uint64) * np.uint64(73856093)) ^ (i[:, 1].astype(np.uint64) * np.uint64(19349663)) ^ (i[:, 2].astype(np.uint64) * np.uint64(83492791)) ^ np.uint64((seed * 2654435761 + salt * 40503) % (1 << 32))
    x = ((x ^ (x >> np.uint64(13))) * np.uint64(1274126177)) & np.uint64(0xFFFFFFFF)
    x = x ^ (x >> np.uint64(16))
    return (x & np.uint64(0xFFFFFF)).astype(np.float64) / float(1 << 24)


def flakes_named(N):
    """Whether the data lays the pale spots of a head as flakes: thin crusts of their own on the skin, in the place of a paler tone at the skin's own points."""
    return "lichenFlakes" in N.n and bool(N("lichenFlakes")) and "lichenFlakeFan" in N.n and "lichenFlakeSmall" in N.n


def flake_edge(hi, kept):
    """The length of an edge the kept skin will have in the mean, in metres, before it is thinned: from the fine mesh's area and the count of triangles it is thinned to (even-sided triangles)."""
    area = np.empty(len(hi.data.polygons), np.float32)
    hi.data.polygons.foreach_get("area", area)
    return math.sqrt(4.0 * float(area.sum()) / (math.sqrt(3.0) * max(float(kept), 1.0)))


def flake_fan(N, radius, is_small, edge):
    """How a flake is cut: the points round it and its rings, by its own size beside the kept skin's mean edge, so that no tier is named and a flake is cut as finely as the
    stone it lies on (lichenFlakeFan: [how many of the skin's mean edges one side of the rim is long, the least and the most points round a flake, the least and the most
    round a small one, over how many mean edges of radius a flake has a second ring, how much of the flake's tone its rim bears from 0, the stone's own under it, to 1])."""
    side, p0, p1, q0, q1, second, _ = N("lichenFlakeFan")
    points = int(round(2.0 * math.pi * radius / max(float(side) * edge, 1e-9)))
    if is_small:
        return int(min(max(points, int(q0)), int(q1))), 1
    return int(min(max(points, int(p0)), int(p1))), 2 if radius > float(second) * edge else 1


def across(out):
    """Two ways across the skin at a place, square to the way out of the stone there and to each other."""
    t1 = np.cross(out, [0.0, 0.0, 1.0])
    if np.linalg.norm(t1) < 1e-6:
        t1 = np.cross(out, [1.0, 0.0, 0.0])
    t1 = t1 / np.linalg.norm(t1)
    return t1, np.cross(out, t1)


def flake_set(N, g, hi, seed):
    """The flakes of white lichen a head bears, found on the fine mesh before it is thinned, so that every tier lays the same ones and their triangles are counted before the
    stone's: space is cut into cells in the head's own metres (paleSpots, as the spots at the skin's points were); a cell holds one ball at most; where the ball cuts the skin a
    flake lies, as wide as the cut, at the place of the skin nearest the ball's middle. Flakes stand only on the share of the skin where the slow noise of the moss is lowest
    (bare of moss), their edge there broken by the fine noise. Round a flake lie a few small ones (lichenFlakeSmall), as the picture's lichen stands in clusters with specks about
    them. Returns rows of [the cell, the place, the way out of the stone there, the radius on the skin, a number of its own for what is drawn by lot, whether it is a small one,
    its tone as a share of a spot's]."""
    from form import noise3
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    cell, share, r0, r1, _, _, _, skin_share, place_fade = (float(v) for v in N("paleSpots"))
    fl = N("lichenFlakes")
    least, graze, tone0 = float(fl[2]), float(fl[4]), float(fl[7])  # under this measure of how bare the skin is at its place (0 to 1) a flake is left out; under this share of a spot's least radius too; the darkest flake's tone as a share of a spot's
    most, d0, d1, s0, s1 = (float(v) for v in N("lichenFlakeSmall"))  # the small ones round a flake: how many at most, how far from its middle (least and greatest, in its radii), how large (least and greatest, a share of its radius)
    co = points_of(hi).astype(np.float64)
    first, last = np.floor((co.min(0) - r1) / cell).astype(np.int64), np.floor((co.max(0) + r1) / cell).astype(np.int64)
    i = np.stack(np.meshgrid(*[np.arange(a, b + 1) for a, b in zip(first, last)], indexing="ij"), -1).reshape(-1, 3) + (1 << 20)  # every index over 0
    middle = np.stack([i[:, k] - (1 << 20) + cell_number(i, k + 1, seed) for k in range(3)], axis=1) * cell
    r = np.where(cell_number(i, 4, seed) < share, r0 + (r1 - r0) * cell_number(i, 5, seed) ** 2, 0.0)  # more small than large
    # the slow noise of the moss and the fine noise that breaks its edge, as skin_colour draws them (the same seeds, each the first draw of its own)
    nz = noise3(g.F.shape, N("mossPatchM") / g.vox, np.random.default_rng(seed + 1))
    mb = N("mossBreak")
    fine = noise3(g.F.shape, mb[0] / g.vox, np.random.default_rng(seed + 11))

    def broken(p):
        q = np.clip(((p - g.lo[None, :]) / g.vox).round().astype(int), 0, np.array(g.n) - 1)
        return nz[q[:, 0], q[:, 1], q[:, 2]] + mb[1] * fine[q[:, 0], q[:, 1], q[:, 2]]

    over = broken(co)
    at, spread = float(np.quantile(over, skin_share)), max(place_fade * float(over.std()), 1e-9)
    tree = BVHTree.FromObject(hi, bpy.context.evaluated_depsgraph_get())

    def lot(k, salt):
        return float(cell_number(i[k][None, :], salt, seed)[0])

    rows = []
    for k in np.nonzero(r > 0)[0]:
        place, out, _, far = tree.find_nearest(Vector(middle[k]), float(r[k]))
        if place is None:
            continue
        place = np.array(place, dtype=np.float64)
        bare = 1.0 if skin_share >= 1.0 else float(np.clip((at - broken(place[None, :])[0]) / spread, 0.0, 1.0))
        on_skin = math.sqrt(max(float(r[k]) ** 2 - far * far, 0.0)) * math.sqrt(bare)
        if bare < least or on_skin < r0 * graze:  # a ball that only grazes the skin leaves no flake
            continue
        out = np.array(out, dtype=np.float64)
        rows.append((i[k], place, out, on_skin, 100, False, tone0 + (1.0 - tone0) * lot(k, 8)))
        t1, t2 = across(out)
        for c in range(int(lot(k, 7) * (most + 1))):
            ang, far_c = 2.0 * math.pi * lot(k, 30 + 4 * c), on_skin * (d0 + (d1 - d0) * lot(k, 31 + 4 * c))
            got = tree.find_nearest(Vector(place + (t1 * math.cos(ang) + t2 * math.sin(ang)) * far_c), on_skin)
            if got[0] is None:
                continue
            rows.append((i[k], np.array(got[0], dtype=np.float64), np.array(got[1], dtype=np.float64), on_skin * (s0 + (s1 - s0) * lot(k, 32 + 4 * c)), 200 + 100 * c, True, tone0 + (1.0 - tone0) * lot(k, 33 + 4 * c)))
    return rows


def flake_triangles(N, rows, edge):
    fans = [flake_fan(N, row[3], row[5], edge) for row in rows]
    return sum(points * (2 * rings - 1) for points, rings in fans)


def flake_points(N, rows, edge):
    fans = [flake_fan(N, row[3], row[5], edge) for row in rows]
    return sum(points * rings + 1 for points, rings in fans)


def flake_room(N, rows, edge):
    """How many triangles of the stone are kept back for the flakes: as many as the flakes have; at the heaviest tier, where the stone's points stand near the most that two
    bytes name (stonePointsUnder), as many as their points take by the data's number, where that is more (a flake is an open fan: more points a triangle than the closed skin)."""
    room = flake_triangles(N, rows, edge)
    if N.j.get("tierTriangles") is None:
        room = max(room, int(math.ceil(float(N("lichenFlakes")[9]) * flake_points(N, rows, edge))))
    return room


def lay_flakes(N, lo, rows, seed, edge):
    """The flakes of flake_set laid on the kept mesh as thin crusts of the stone's own mesh and row: each a fan of triangles round its middle, its rim uneven, every point
    set on the kept skin nearest it and lifted off it by a hair (lichenFlakes: the lift in metres, how far a rim point's radius strays as a share), so that a flake keeps its
    outline at every tier, however long the edges of the thinned stone under it are. A flake's points take the place on the height sheet of the skin under them, the
    skin's own measure of how open it lies, no moss, no wet, and the tone of a spot's middle (paleSpots) by the flake's own share."""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    from mathutils.interpolate import poly_3d_calc
    lift, ragged = float(N("lichenFlakes")[0]), float(N("lichenFlakes")[1])
    turned = math.cos(math.radians(float(N("lichenFlakes")[3])))  # a rim point whose skin is turned further than this from the skin at the flake's middle (degrees) is drawn in toward the middle: a flake does not fold round an edge
    draw_in, tries = float(N("lichenFlakes")[5]), int(N("lichenFlakes")[6])  # by which share its reach shrinks each time, and how often at most
    seam = float(N("lichenFlakes")[8])  # a rim point whose place on the sheet lies further from the middle's than this many times its reach on the skin (by the sheet's scale at the middle) lies over a seam of the sheet: drawn in likewise, so that no triangle of a flake spans two islands
    rim = float(N("lichenFlakeFan")[6])
    spot_tone = float(N("paleSpots")[4])
    me = lo.data
    tone_name = N.j["attributes"]["tone"]
    if tone_name not in me.attributes:  # a stone that bears no tone yet gets the row, whole (1) at every point
        ta = me.attributes.new(tone_name, "FLOAT", "POINT")
        ta.data.foreach_set("value", np.ones(len(me.vertices), dtype=np.float32))
    tree = BVHTree.FromObject(lo, bpy.context.evaluated_depsgraph_get())
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    col, ton, uvl = bm.verts.layers.float_color["Color"], bm.verts.layers.float[tone_name], bm.loops.layers.uv.active
    faces_before = len(bm.faces)
    skin_faces = list(bm.faces)  # the kept skin's own triangles, as the tree numbers them
    new_faces, new_points = [], []  # for each flake: its triangles, its points

    def on_skin(p):
        """The kept skin nearest p: the place, the way out of the stone there, the sheet's place, the open measure of the skin under it, the sheet's scale there (its lengths a metre of skin) and the skin's own moss, wet and tone."""
        place, out, f, _ = tree.find_nearest(Vector(p))
        face = skin_faces[f]
        w = poly_3d_calc([v.co for v in face.verts], place)
        uv = sum((l[uvl].uv * wk for l, wk in zip(face.loops, w)), Vector((0.0, 0.0)))
        open_ = sum(v[col][2] * wk for v, wk in zip(face.verts, w))
        moss, wet = (sum(v[col][c] * wk for v, wk in zip(face.verts, w)) for c in (0, 1))
        own = sum(v[ton] * wk for v, wk in zip(face.verts, w))  # the stone's own tone there
        return place, out, uv, open_, math.sqrt(max(sheet_area(face), 0.0) / max(face.calc_area(), 1e-18)), (moss, wet, own)

    def sheet_area(face):
        a, b, c = (l[uvl].uv for l in face.loops)
        return abs((b - a).cross(c - a)) / 2.0

    for cell_i, middle, way_out, radius, salt, is_small, tone_share in rows:
        mine, mine_points = [], []
        new_faces.append(mine)
        new_points.append(mine_points)
        points, rings = flake_fan(N, radius, is_small, edge)
        tone = 1.0 + (spot_tone - 1.0) * tone_share

        def new_point(place, out, uv, open_, under, share=1.0):
            """A point of the flake: at share 1 the flake's own tone, bare of moss and dry; under it, toward 0, the skin's own moss, wet and tone show through (the rim)."""
            v = bm.verts.new(place + out * lift)
            v[col] = (under[0] * (1.0 - share), under[1] * (1.0 - share), open_, 1.0)
            v[ton] = under[2] + (tone - under[2]) * share
            mine_points.append(v)
            return v, uv

        place, out, uv, open_, scale, under = on_skin(middle)
        out_np = np.array(out)
        t1, t2 = across(out_np)
        centre = new_point(place, out, uv, open_, under)
        turn = 2.0 * math.pi * float(cell_number(cell_i[None, :], salt, seed)[0])
        ring_points = [[] for _ in range(rings)]
        for k in range(points):
            ang = turn + 2.0 * math.pi * k / points
            reach = radius * (1.0 + ragged * (2.0 * float(cell_number(cell_i[None, :], salt + 1 + k, seed)[0]) - 1.0))
            way = t1 * math.cos(ang) + t2 * math.sin(ang)
            for ring in range(rings):
                far = reach * (ring + 1) / rings
                for _ in range(tries):
                    got = on_skin(np.array(place) + way * far)
                    if np.dot(np.array(got[1]), out_np) >= turned and (got[2] - uv).length <= seam * far * scale:
                        break
                    far *= draw_in
                else:
                    got = (place, out, uv, open_, scale, under)  # no place found: the point falls on the middle, and its triangles, of no area, are taken out below
                ring_points[ring].append(new_point(got[0], got[1], got[2], got[3], got[5], rim if ring == rings - 1 else 1.0))
        for k in range(points):
            n = (k + 1) % points
            corners = [(centre, ring_points[0][k], ring_points[0][n])]
            for ring in range(1, rings):
                a0, a1, b0, b1 = ring_points[ring - 1][k], ring_points[ring - 1][n], ring_points[ring][k], ring_points[ring][n]
                corners += [(a0, b0, b1), (a0, b1, a1)]
            for tri in corners:
                f = bm.faces.new([c[0] for c in tri])
                f.smooth = True
                f.material_index = 0
                for l, c in zip(f.loops, tri):
                    l[uvl].uv = c[1]
                mine.append(f)
    tiny = float(N("meshNoAreaM"))
    sliver = float(N("lichenFlakeSliverM"))

    def no_area(f):
        """Whether a triangle of a flake is taken out: one of no area (meshNoAreaM), as a flake drawn in to nothing leaves, and a sliver, whose three points lie so nearly in one line
        (its least height, twice its area over its longest edge, under lichenFlakeSliverM) that the leaning of the head and the file's shorter numbers may leave it without area."""
        area = f.calc_area()
        return area < tiny * tiny or 2.0 * area < sliver * max(e.calc_length() for e in f.edges)

    laid, gone, loose = [0, 0], [], []  # the flakes laid, large and small: those that keep a triangle
    for row, mine, mine_points in zip(rows, new_faces, new_points):
        flat = [f for f in mine if no_area(f)]
        gone += flat
        if len(flat) < len(mine):
            laid[1 if row[5] else 0] += 1
        held = {v for f in mine if f not in flat for v in f.verts}
        loose += [v for v in mine_points if v not in held]  # and no point that no triangle names
    if gone:
        bmesh.ops.delete(bm, geom=gone, context="FACES")
    loose = [v for v in loose if v.is_valid]  # what the removal of the triangles left standing
    if loose:
        bmesh.ops.delete(bm, geom=loose, context="VERTS")
    added = len(bm.faces) - faces_before
    bm.to_mesh(me)
    bm.free()
    me.validate()
    me.color_attributes.active_color = me.color_attributes["Color"]
    me.color_attributes.render_color_index = me.color_attributes.find("Color")
    tone = np.empty(len(me.vertices), np.float32)
    me.attributes[tone_name].data.foreach_get("value", tone)
    return {"found": [sum(1 for row in rows if not row[5]), sum(1 for row in rows if row[5])], "laid": laid, "triangles": added, "meanEdgeM": edge, "tone": [float(tone.min()), float(tone.mean()), float(tone.max())]}


def bark_material(N, name="bark-detail"):
    """The bark of the roots as a height in metres, by nodes: long fibres that run with an upright root, and a grain."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes["Principled BSDF"]
    tc = nodes.new("ShaderNodeTexCoord")
    across, longer, deep, grain, grain_deep = N("bark")

    def math_(op, a, b=None):
        n = nodes.new("ShaderNodeMath")
        n.operation = op
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                links.new(v, n.inputs[i])
        return n.outputs[0]

    mp = nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1.0, 1.0, 1.0 / longer)
    links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nz = nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = across
    nz.inputs["Detail"].default_value = 3.0
    links.new(mp.outputs["Vector"], nz.inputs["Vector"])
    # a furrow where the noise crosses its middle: ridges between furrows
    ridge = math_("SUBTRACT", 0.5, math_("ABSOLUTE", math_("SUBTRACT", math_("MULTIPLY", nz.outputs["Fac"], 2.0), 1.0)))
    total = math_("MULTIPLY", ridge, deep)
    gz = nodes.new("ShaderNodeTexNoise")
    gz.inputs["Scale"].default_value = grain
    gz.inputs["Detail"].default_value = 2.0
    links.new(tc.outputs["Object"], gz.inputs["Vector"])
    total = math_("ADD", total, math_("MULTIPLY", math_("SUBTRACT", gz.outputs["Fac"], 0.5), grain_deep))
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Distance"].default_value = 1.0
    bump.inputs["Strength"].default_value = 1.0
    links.new(total, bump.inputs["Height"])
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def bake_bark(N, hi, lo, mat, out_dir, stem):
    """The bark's normal map, baked from the full roots onto the kept ones; bound in the file's material of the roots."""
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = N("bakeSamples")
    sc.cycles.use_denoising = False
    size = N("rootMapSize")
    hi.data.polygons.foreach_set("use_smooth", np.ones(len(hi.data.polygons), bool))
    hi.data.materials.clear()
    hi.data.materials.append(bark_material(N))
    img = bpy.data.images.new(stem + ".roots.normal", size, size, alpha=False)
    img.colorspace_settings.name = "Non-Color"
    nt = mat.node_tree
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    nm = nt.nodes.new("ShaderNodeNormalMap")
    nt.links.new(tex.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], nt.nodes["Principled BSDF"].inputs["Normal"])
    nt.nodes.active = tex
    hi.hide_render = False
    only(lo, also=(hi,))
    t = time.time()
    bpy.ops.object.bake(type="NORMAL", normal_space="TANGENT", use_selected_to_active=True, cage_extrusion=N("rootBakeCageM"), max_ray_distance=N("rootBakeRayM"), margin=N("bakeMarginPx"))
    print("BAKE bark %.1fs" % (time.time() - t))
    p = os.path.join(out_dir, "%s.roots.normal.png" % stem)
    img.filepath_raw = p
    img.file_format = "PNG"
    img.save()
    return p


BARK_SAID = {}  # what the newest bake of roots wrote as the bark's tone: its least, its mean and its greatest (empty where it wrote none)


def roots_object(N, g, size, seed, foot, mesher, fine=False, kept=False, out_dir=None, stem=None):
    """The trunk and the roots as one mesh, from their field. kept: the lighter mesh with its unwrap and its bark map, for the file."""
    import roots
    BARK_SAID.clear()
    L = roots.ground(N, g, size, foot)
    lines = roots.lay(N, L, size, foot, seed)
    R = roots.field(N, L, lines, size, N("rootVoxelFineM") if fine else N("rootVoxelM"), seed)
    ob = mesher(R, "causeway-head-roots-full")
    hi = None
    if kept:
        hi = ob
        ob = lighter_copy(hi, N("rootTriangles"), "causeway-head-roots", N("meshNoAreaM"), away=away_from_the_walker(N, points_of(hi), g.y0), N=N, which=1)
        unwrap(ob, N, "rootUvMargin")
        print("ROOTS' SHEET " + uv_report(ob))
    me = ob.data
    me.name = "causeway-head-roots"
    ob.name = "causeway-head-roots"
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    col = np.tile(np.array([N("rootMoss"), 0.0, 1.0, 1.0], np.float32), (len(me.vertices), 1))
    # moss lies on what faces up, in patches: red, as on the stone
    more, patch_m = N("rootMossUp")
    co = np.zeros(len(me.vertices) * 3, np.float32)
    no = np.zeros(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get("co", co)
    me.vertices.foreach_get("normal", no)
    co, no = co.reshape(-1, 3), no.reshape(-1, 3)
    facing = no @ np.array(N.j["lyingUp"], dtype=np.float32) if "lyingUp" in N.j else no[:, 2]  # a fallen head: up is the way up as the scene lays it (variants.py)
    up = np.clip((facing - N("mossUpFrom")) / (1.0 - N("mossUpFrom")), 0.0, 1.0)
    rng = np.random.default_rng(seed + 11)
    waves = rng.normal(size=(6, 3))
    waves /= np.linalg.norm(waves, axis=1)[:, None]
    patch = np.sin(co @ waves.T * (2.0 * np.pi / patch_m) + rng.uniform(0, 2 * np.pi, 6)).mean(1)
    patch = np.clip(patch / 0.35 + 0.5, 0.0, 1.0)
    col[:, 0] = np.clip(col[:, 0] + more * up * patch, 0.0, 1.0)
    if "lyingUp" in N.j and "fallenRootWet" in N.n:
        # the roots of a head that lies in the swamp are damp as its stone is, wettest at the water: green, by the same two numbers of
        # fallenMoss as the stone's (how wet at the water, up to what share of the lying height it fades), times the share the data names;
        # the height is counted over the roots' own lowest and highest point as the head lies
        fm = N("fallenMoss")
        hu = co.astype(np.float64) @ np.array(N.j["lyingUp"], dtype=np.float64)
        hu = (hu - hu.min()) / max(float(hu.max() - hu.min()), 1e-9)
        col[:, 1] = np.clip(N("fallenRootWet") * fm[1] * np.clip(1.0 - hu / fm[2], 0.0, 1.0), 0.0, 1.0)
    # the hollow where a root lies against the stone: blue, 1 open, less the nearer the stone's skin is
    reach = N("rootHollowReachM")
    q = (co.astype(np.float64) - g.lo) / g.vox
    i0 = np.floor(q).astype(np.int64)
    inside = np.all((i0 >= 0) & (i0 < np.array(g.n) - 1), axis=1)
    i0 = np.clip(i0, 0, np.array(g.n) - 2)
    t = np.clip(q - i0, 0.0, 1.0)
    near = np.zeros(len(co))
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (t[:, 0] if dx else 1 - t[:, 0]) * (t[:, 1] if dy else 1 - t[:, 1]) * (t[:, 2] if dz else 1 - t[:, 2])
                near += w * g.F[i0[:, 0] + dx, i0[:, 1] + dy, i0[:, 2] + dz]
    col[:, 2] = np.where(inside, np.clip(near / reach, 0.0, 1.0), 1.0)
    ca = me.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
    ca.data.foreach_set("color", col.ravel())
    me.color_attributes.active_color = ca
    mat = bpy.data.materials.new(N.j["materials"]["roots"])
    mat.use_nodes = True
    b = mat.node_tree.nodes["Principled BSDF"]
    c = N("fileRootColour")
    b.inputs["Base Color"].default_value = (c[0], c[1], c[2], 1)
    b.inputs["Roughness"].default_value = N("fileRootRoughness")
    me.materials.clear()
    me.materials.append(mat)
    if hi is not None:
        if out_dir:
            bake_bark(N, hi, ob, mat, out_dir, stem)
        bpy.data.objects.remove(hi)
    if kept and "rootTone" in N.n and N("rootTone") != 1:  # at 1 the row's colour stays whole and no row is written
        # the maker's tone of the bark (the look lays it onto the row's own colour): the picture's roots are dark wood, as dark as the stone they lie on, where the row alone drew them pale
        ta = me.attributes.new(N.j["attributes"]["tone"], "FLOAT", "POINT")
        tone = np.full(len(me.vertices), N("rootTone"), np.float32)
        foot_tone = 1.0
        if "rootFootTone" in N.n and "lyingUp" not in N.j:
            # the feet of an upright head's roots, where they leave the head and run out over the plinth and the platform, far from the head's skin: darker there
            # (the data's rootFootTone: the share of the tone taken off at the lowest, the height over the head's foot from which that begins, and over how many
            # metres downward it grows to the whole share); a lying head's roots have no such feet
            f_share, f_from, f_over = N("rootFootTone")
            low = np.clip((f_from - co[:, 2]) / f_over, 0.0, 1.0)  # 0 where a point stands over that height, 1 where the whole share holds
            foot_tone = (1.0 - f_share * low).astype(np.float32)
            print("ROOT FOOT TONE %s: %d of %d points darker by it, %d of them by the whole share" % (list(N("rootFootTone")), int((low > 0.0).sum()), len(low), int((low >= 1.0).sum())))
        if "rootToneVary" in N.n:
            # bark is not of one tone: darker where a root lies against the stone, in long patches along it, and in streaks that run with the wood
            # (the data's rootToneVary: how much darker at the stone's skin, the patches' share and length in metres, the streaks' share and
            # width in metres and how many times longer than wide they run, the least tone, and the name of these chances' own stream)
            at_stone, p_share, p_len, s_share, s_wide, s_long, least, own = N("rootToneVary")
            vr = np.random.default_rng([seed + 11, int(own)])
            run0, _ = along_the_roots(N, lines, co, size[1])
            wv = vr.normal(size=(6, 3))
            wv /= np.linalg.norm(wv, axis=1)[:, None]
            pat = np.sin(co @ wv.T * (2.0 * np.pi / p_len) + vr.uniform(0, 2 * np.pi, 6)).mean(1) / 0.35
            ws = vr.normal(size=(6, 3))
            ws /= np.linalg.norm(ws, axis=1)[:, None]
            across = co - (1.0 - 1.0 / s_long) * (co * run0).sum(1)[:, None] * run0  # a point moved along the wood keeps nearly its place here: streaks
            stk = np.sin(across @ ws.T * (2.0 * np.pi / s_wide) + vr.uniform(0, 2 * np.pi, 6)).mean(1) / 0.35
            tone = tone * (1.0 - at_stone * (1.0 - col[:, 2])) * (1.0 + p_share * np.clip(pat, -1.0, 1.0)) * (1.0 + s_share * np.clip(stk, -1.0, 1.0))
            tone = np.clip(tone * foot_tone, least, 1.0).astype(np.float32)
            print("ROOT TONE VARY %s: least %.3f, mean %.3f, greatest %.3f" % (list(N("rootToneVary")), float(tone.min()), float(tone.mean()), float(tone.max())))
        else:
            tone = (tone * foot_tone).astype(np.float32)
        ta.data.foreach_set("value", tone)
        BARK_SAID["run"] = [float(tone.min()), float(tone.mean()), float(tone.max())]  # for the record: the bark's tone as this bake wrote it (take 47)
        print("ROOT TONE %s at %d points" % (N("rootTone"), len(me.vertices)))
    if kept:
        # the way the wood runs at each point, for the look's grain: in the file's own space (its y up), as the file's other rows stand
        run, trunk = along_the_roots(N, lines, points_of(ob), size[1])
        at = me.attributes.new(N.j["attributes"]["along"], "FLOAT_VECTOR", "POINT")
        at.data.foreach_set("vector", np.stack([run[:, 0], run[:, 2], -run[:, 1]], 1).astype(np.float32).ravel())
        print("ALONG %d points, %d of them on the trunk (upright)" % (len(run), trunk))
    return ob, len(lines)


def along_the_roots(N, lines, co, top):
    """For each point of the wood, the way the wood runs there, a line of length 1: along the nearest root, and upright on
    the trunk (a point that lies farther from every root's line than a root is thick, and over the stone's top)."""
    P = np.concatenate([pts for pts, rad, lie in lines]).astype(np.float32)
    D = []
    R = []
    for pts, rad, lie in lines:
        d = np.empty_like(pts)
        d[1:-1] = pts[2:] - pts[:-2]
        d[0], d[-1] = pts[1] - pts[0], pts[-1] - pts[-2]
        D.append(d / np.maximum(np.linalg.norm(d, axis=1), 1e-9)[:, None])
        R.append(rad)
    D = np.concatenate(D).astype(np.float32)
    R = np.concatenate(R).astype(np.float32)
    out = np.empty((len(co), 3), np.float32)
    reach = max(N("rootFlat")) * (1.0 + N("rootRidges")[1])  # a root's widest reach from its line, as a share of its radius: the numbers its field is made with
    fuse = N("rootFuseM")
    part = 2048
    trunk = 0
    for i in range(0, len(co), part):
        c = co[i:i + part].astype(np.float32)
        d2 = ((c[:, None, :] - P[None, :, :]) ** 2).sum(2)
        j = d2.argmin(1)
        far = np.sqrt(d2[np.arange(len(c)), j]) > R[j] * reach + fuse
        up = far & (c[:, 2] > top)
        out[i:i + part] = np.where(up[:, None], np.array([0.0, 0.0, 1.0], np.float32), D[j])
        trunk += int(up.sum())
    return out, trunk


def export_glb(obs, path, quality):
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.export_scene.gltf(
        filepath=path, export_format="GLB", use_selection=True, export_yup=True,
        export_tangents=False,  # since run head.v89 the file holds no TANGENT: the page draws the normal sheets without it (MEASURED on a pair of frames; the look's own word of Dec 4, 5:10 AM MT), and the roots' grain runs along `_ALONG`
        export_vertex_color="ACTIVE", export_all_vertex_colors=False,
        export_image_format="WEBP", export_image_quality=int(quality), export_apply=True,
        export_attributes=True,  # the roots' `_ALONG` (an attribute whose name begins with an underscore goes into the file as it stands)
        export_draco_mesh_compression_enable=False, export_animations=False, export_cameras=False, export_lights=False,
    )
