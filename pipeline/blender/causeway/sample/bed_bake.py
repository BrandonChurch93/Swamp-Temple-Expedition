"""Models and bakes the bed that lies under the water beside the paved way: the bottom that is seen through the
water (the config's noFloor: drawn, never walked), as kit/03-METHOD.md plans a place: modelled by a headless
Blender script and baked to a normal map and a height map. A first pass, judged by no eye.

It lives on the bake branch (agent/hero-bake) and never lands: it imports bpy. What lands is what it makes and the
data it reads. It reads, from the repo it is pointed at: world/layout.json and config/showcase.json (which thing is
the bed, its box, what stands in the water on it and where the scene lays the fallen heads: by the repo's own
bed.py, whose readings it calls and whose file it leaves where it is), the numbers the bed has had since bed.py
(head.json, `bed`, unchanged) and the numbers of this bake (bed-bake.json, beside head.json).

What it makes, one file for every tier:
- the kept sheet of silt: a point every gridM over the whole plan of the layout's box, its height the box's own
  less a hollow that Blender's own noise draws (one swell, one ripple), none along the box's four sides, none near
  a thing that stands in the water on the bed and none under a laid head, so that nothing built on the height the
  layout gives hangs over a hollow; with the box's four sides under it;
- the fine sheet, never shipped: the same field a point every fineM, cut further by small ridges of settled silt
  and by grit; the kept sheet's normal map and height map are baked from it by Cycles (selected to active);
- the broken stones: blocks cut by flat breaks (bisect), turned, sunk into the silt in the open water, each under
  the box's top; their normal map is baked from the same stones with each face halved again and again and chipped.
The normal maps lie inside the .glb; the height map is written beside it. In the file's own axes y is up and the
middle of the box's foot lies at the origin; no node is posed. Nothing here moves the layout's box.

Run from anywhere:
blender -b --python bed_bake.py -- --repo <root of the repo> --out <folder for the made files and the record> [--place]
--place lays the .glb and the height map at their places in the repo once the script's own checks hold.
No picture is opened by this script or for it."""
import argparse
import hashlib
import json
import math
import os
import random
import shutil
import struct
import sys
import time

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector, noise

sys.dont_write_bytecode = True
BRANCH = "agent/hero-bake"
PATH = "pipeline/blender/causeway/sample/bed_bake.py"
UNIT = "causeway"


def smooth(t):
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def lerp(pair, share):
    return pair[0] + (pair[1] - pair[0]) * share


def noise_of(xs, ys, length, off, octaves=0):
    """Blender's own noise at each place, a number about nought: xs and ys in metres, `length` the noise's own
    length, `off` where the plane of the read lies in the noise. With octaves, the fractal sum of that many."""
    out = np.empty(xs.size)
    a, b = (xs.ravel() / length).tolist(), (ys.ravel() / length).tolist()
    if octaves:
        for i in range(len(a)):
            out[i] = noise.fractal((a[i], b[i], off), 1.0, 2.0, octaves)
    else:
        for i in range(len(a)):
            out[i] = noise.noise((a[i], b[i], off))
    return out.reshape(xs.shape)


class Field:
    """The bed's heights over the box's foot, at places of the box's own plan: x as the layout's, z as the layout's."""

    def __init__(self, N, M, s, on, discs, rng):
        self.N, self.M, self.s, self.on, self.discs = N, M, s, on, discs
        self.half, self.tall = [s["size"][0] / 2, s["size"][2] / 2], s["size"][1]
        self.off = [rng.random() * 1000.0 for _ in range(4)]  # where each noise is read: swell, ripple, ridges, grit

    def clear(self, x, z):
        """Metres to the nearest thing that stands on the bed, to the nearest laid head, or to the box's own side (as bed.py's)."""
        s = self.s
        c = np.minimum(self.half[0] - np.abs(x), self.half[1] - np.abs(z))
        wx, wz = x + s["centre"][0], z + s["centre"][2]
        for o in self.on:
            t = math.radians(o.get("turn_y_deg", 0) or 0)
            co, si = math.cos(t), math.sin(t)
            rx, rz = wx - o["centre"][0], wz - o["centre"][2]
            lx, lz = rx * co - rz * si, rx * si + rz * co
            c = np.minimum(c, np.hypot(np.maximum(0.0, np.abs(lx) - o["size"][0] / 2), np.maximum(0.0, np.abs(lz) - o["size"][2] / 2)))
        for d in self.discs:
            c = np.minimum(c, np.maximum(0.0, np.hypot(wx - d[0], wz - d[1]) - d[2]))
        return c

    def kept(self, x, z):
        """The kept sheet's height: the box's own less the hollow."""
        N, M = self.N, self.M
        swell = noise_of(x, z, (N["swellM"][0] + N["swellM"][1]) / 2, self.off[0])
        ripple = noise_of(x, z, (N["rippleM"][0] + N["rippleM"][1]) / 2, self.off[1])
        hollow = np.clip(0.5 + 0.5 * M["hollowGain"] * (swell + N["rippleShare"] * ripple) / (1.0 + N["rippleShare"]), 0.0, 1.0)
        return self.tall - N["dipMostM"] * smooth((self.clear(x, z) - N["nearM"]) / (N["farM"] - N["nearM"])) * hollow

    def fine(self, x, z, kept):
        """The fine sheet's height: the kept field cut by the small ridges and by the grit; it never rises over the kept field."""
        M = self.M
        ridges = np.clip(np.abs(noise_of(x, z, M["fineRippleLenM"], self.off[2], int(M["fineRippleOctaves"]))), 0.0, 1.0)
        grit = np.clip(0.5 + 0.5 * noise_of(x, z, M["gritLenM"], self.off[3]), 0.0, 1.0)
        return kept - M["fineRippleM"] * ridges - M["gritM"] * grit


def only(ob, also=()):
    bpy.ops.object.select_all(action="DESELECT")
    for o in also:
        o.select_set(True)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob


def wet(mesh):
    """Under the water: no moss, wet, open (the point colours as bed.py lays them)."""
    colour = mesh.color_attributes.new(name="Color", type="FLOAT_COLOR", domain="POINT")
    colour.data.foreach_set("color", [0.0, 1.0, 1.0, 1.0] * len(mesh.vertices))
    mesh.color_attributes.active_color = colour
    mesh.color_attributes.render_color_index = 0


def material(name, image):
    """The skin's name, with the normal map that the file then holds."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = True  # one side, as the file bed.py wrote
    nt = mat.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Metallic"].default_value = 0.0
    b.inputs["Roughness"].default_value = 1.0
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = image
    nm = nt.nodes.new("ShaderNodeNormalMap")
    nt.links.new(tex.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    nt.nodes.active = tex
    return mat, tex


def picture(name, size):
    img = bpy.data.images.new(name, size, size, alpha=False)
    img.colorspace_settings.name = "Non-Color"
    return img


def save(img, path):
    img.filepath_raw = path
    img.file_format = "PNG"
    img.save()
    return path


def texels(img):
    size = img.size[0]
    flat = np.empty(size * size * 4, np.float32)
    img.pixels.foreach_get(flat)
    return flat.reshape(size, size, 4)  # row 0 is v = 0


def kept_sheet(F, name):
    """The kept sheet and the box's four sides: the sheet's faces first, wound to look up; the sides apart from it, flat, looking out."""
    N, M = F.N, F.M
    hx, hz, tall = F.half[0], F.half[1], F.tall
    nx, nz = max(1, math.ceil(2 * hx / N["gridM"])), max(1, math.ceil(2 * hz / N["gridM"]))
    xs, zs = np.linspace(-hx, hx, nx + 1), np.linspace(-hz, hz, nz + 1)
    X, Z = np.meshgrid(xs, zs, indexing="ij")
    H = F.kept(X, Z)
    H[0, :] = H[-1, :] = tall
    H[:, 0] = H[:, -1] = tall
    m = M["marginShare"]
    pts, uvs, faces = [], [], []
    for i in range(nx + 1):
        for j in range(nz + 1):
            pts.append((float(X[i, j]), -float(Z[i, j]), float(H[i, j])))  # the layout's (x, y, z) is Blender's (x, -z, y)
            uvs.append((m + (1 - 2 * m) * i / nx, m + (1 - 2 * m) * (1 - j / nz)))
    at = lambda i, j: i * (nz + 1) + j
    for i in range(nx):
        for j in range(nz):
            faces.append((at(i, j), at(i, j + 1), at(i + 1, j + 1)))
            faces.append((at(i, j), at(i + 1, j + 1), at(i + 1, j)))
    sheet_faces = len(faces)
    # the four sides: each a strip of its own in the band the sheet's margin leaves free, so that no texel of the sheet is theirs
    for k, ((ax, ay), (bx, by), n) in enumerate((((-1, -1), (-1, 1), (-1, 0)), ((1, 1), (1, -1), (1, 0)), ((1, -1), (-1, -1), (0, -1)), ((-1, 1), (1, 1), (0, 1)))):
        base = len(pts)
        v0, v1 = m * (0.1 + 0.2 * k), m * (0.2 + 0.2 * k)
        for (x, y, h), uv in (((ax, ay, tall), (m, v1)), ((bx, by, tall), (1 - m, v1)), ((bx, by, 0.0), (1 - m, v0)), ((ax, ay, 0.0), (m, v0))):
            pts.append((x * hx, y * hz, h))
            uvs.append(uv)
        for tri in ((base, base + 1, base + 2), (base, base + 2, base + 3)):
            u = Vector(pts[tri[1]]) - Vector(pts[tri[0]])
            v = Vector(pts[tri[2]]) - Vector(pts[tri[0]])
            faces.append(tri if u.cross(v).dot(Vector((n[0], n[1], 0.0))) > 0 else (tri[0], tri[2], tri[1]))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(pts, [], faces)
    mesh.update()
    mesh.polygons.foreach_set("use_smooth", [True] * sheet_faces + [False] * (len(faces) - sheet_faces))
    uv = mesh.uv_layers.new(name="UVMap")
    for loop in mesh.loops:
        uv.data[loop.index].uv = uvs[loop.vertex_index]
    wet(mesh)
    mesh.update()
    ob = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(ob)
    return ob, (xs, zs, H)


def fine_sheet(F, name):
    """The fine sheet, in Blender's own axes: x as the layout's, y the layout's z turned round."""
    M = F.M
    hx, hz = F.half
    nx, ny = max(1, math.ceil(2 * hx / M["fineM"])), max(1, math.ceil(2 * hz / M["fineM"]))
    xs, ys = np.linspace(-hx, hx, nx + 1), np.linspace(-hz, hz, ny + 1)
    X, Y = np.meshgrid(xs, ys, indexing="ij")
    t = time.time()
    K = F.kept(X, -Y)
    H = F.fine(X, -Y, K)
    print("FIELD fine sheet %d points %.1fs" % (H.size, time.time() - t))
    co = np.stack([X, Y, H], axis=-1).astype(np.float32)
    i, j = np.meshgrid(np.arange(nx), np.arange(ny), indexing="ij")
    a = (i * (ny + 1) + j).ravel()
    quads = np.stack([a, a + (ny + 1), a + (ny + 1) + 1, a + 1], axis=-1).astype(np.int32)  # wound to look up
    mesh = bpy.data.meshes.new(name)
    mesh.vertices.add(co.shape[0] * co.shape[1])
    mesh.vertices.foreach_set("co", co.ravel())
    mesh.loops.add(quads.size)
    mesh.loops.foreach_set("vertex_index", quads.ravel())
    mesh.polygons.add(quads.shape[0])
    mesh.polygons.foreach_set("loop_start", np.arange(0, quads.size, 4, dtype=np.int32))
    mesh.update(calc_edges=True)
    if mesh.validate():
        raise SystemExit("bed_bake.py: the fine sheet is no sound mesh")
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()
    ob = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(ob)
    return ob, (xs, ys, H)


def stone_blocks(F, rng):
    """The broken stones in Blender's axes: points and three-cornered faces, each block cut by its breaks, turned and sunk."""
    N, M = F.N, F.M
    spots, tries = [], 0
    while len(spots) < int(N["stones"]):
        tries += 1
        if tries > int(N["stoneTries"]):
            raise SystemExit("bed_bake.py: no room for the stones of " + F.s["name"])
        x, z = (rng.random() * 2 - 1) * F.half[0], (rng.random() * 2 - 1) * F.half[1]
        if float(F.clear(np.array([x]), np.array([z]))[0]) >= N["stoneClearM"] and all(math.hypot(x - a, z - b) >= N["stoneApartM"] for a, b in spots):
            spots.append((x, z))
    pts, faces = [], []
    for cx, cz in spots:
        size = (lerp(N["stoneM"], rng.random()), lerp(N["stoneM"], rng.random()), lerp(N["stoneThickM"], rng.random()))
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.scale(bm, vec=size, verts=bm.verts)
        for _ in range(rng.randint(int(M["stoneBreaks"][0]), int(M["stoneBreaks"][1]))):
            a = rng.random() * math.tau
            way = Vector((math.cos(a), math.sin(a), (rng.random() * 2 - 1) * M["stoneBreakLean"])).normalized()
            reach = sum(abs(way[k]) * size[k] / 2 for k in range(3))
            cut = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-6, plane_co=way * (lerp(M["stoneBreakShare"], rng.random()) * reach), plane_no=way, clear_outer=True)
            rim = [e for e in cut["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
            if rim:
                bmesh.ops.edgeloop_fill(bm, edges=rim)
        turn, tip, roll = rng.random() * math.tau, (rng.random() - 0.5) * N["stoneTipRad"], (rng.random() - 0.5) * N["stoneTipRad"]
        bmesh.ops.transform(bm, matrix=Matrix.Rotation(turn, 4, "Z") @ Matrix.Rotation(roll, 4, "Y") @ Matrix.Rotation(tip, 4, "X"), verts=bm.verts)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        up, down = max(v.co.z for v in bm.verts), min(v.co.z for v in bm.verts)
        sink = lerp(N["stoneSunk"], rng.random())  # the share of its height that lies in the silt
        h = float(F.kept(np.array([cx]), np.array([cz]))[0]) - sink * (up - down) - down
        h = min(h, F.tall - N["stoneUnderTopM"] - up)  # its highest corner under the box's top
        h = max(h, M["stoneOverFootM"] - down)  # its lowest corner over the box's foot
        if h + up > F.tall - N["stoneUnderTopM"]:
            raise SystemExit("bed_bake.py: a stone stands higher than the bed is thick: " + F.s["name"])
        base = len(pts)
        bm.verts.index_update()
        pts.extend((v.co.x + cx, v.co.y - cz, v.co.z + h) for v in bm.verts)
        faces.extend(tuple(base + v.index for v in f.verts) for f in bm.faces)
        bm.free()
    return pts, faces


def stones_kept(F, name, pts, faces, M):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(pts, [], faces)
    mesh.update()
    mesh.polygons.foreach_set("use_smooth", [False] * len(mesh.polygons))
    wet(mesh)
    mesh.update()
    ob = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(ob)
    only(ob)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(M["stoneUvAngleDeg"]), island_margin=M["stoneUvMargin"])
    bpy.ops.object.mode_set(mode="OBJECT")
    return ob


def stones_fine(F, name, pts, faces, M, off):
    """The same stones with each face halved again and again, its points pressed in by chips; the corners are shared, so no face parts from its neighbour."""
    bm = bmesh.new()
    for p in pts:
        bm.verts.new(p)
    bm.verts.ensure_lookup_table()
    for f in faces:
        bm.faces.new([bm.verts[i] for i in f])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
    for _ in range(int(M["stoneFineHalvings"])):
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True)
    bm.normal_update()
    co = np.array([v.co[:] for v in bm.verts])
    nor = np.array([v.normal[:] for v in bm.verts])
    out = np.empty(len(co))
    L = M["stoneChipLenM"]
    for i, p in enumerate((co / L).tolist()):
        out[i] = noise.noise((p[0], p[1], p[2] + off))
    co -= nor * (M["stoneChipM"] * np.clip(0.5 + 0.5 * out, 0.0, 1.0))[:, None]
    for v, p in zip(bm.verts, co.tolist()):
        v.co = p
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()
    ob = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def bake_normal(M, hi, lo, img, cage, ray):
    t = time.time()
    only(lo, also=(hi,))
    bpy.ops.object.bake(type="NORMAL", normal_space="TANGENT", use_selected_to_active=True, cage_extrusion=cage, max_ray_distance=ray, margin=int(M["bakeMarginPx"]))
    print("BAKE normal of %s %.1fs" % (lo.name, time.time() - t))


def bake_height(F, M, hi, lo, tex, img):
    """The fine sheet's height as light, into the second picture: black at heightFromM under the box's top or deeper, white at the top."""
    mat = bpy.data.materials.new("height-as-light")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    rng = nt.nodes.new("ShaderNodeMapRange")
    rng.clamp = True
    rng.inputs["From Min"].default_value = F.tall - M["heightFromM"]
    rng.inputs["From Max"].default_value = F.tall
    em = nt.nodes.new("ShaderNodeEmission")
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(geo.outputs["Position"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], rng.inputs["Value"])
    nt.links.new(rng.outputs["Result"], em.inputs["Color"])
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    hi.data.materials.clear()
    hi.data.materials.append(mat)
    was = tex.image
    tex.image = img
    # which texels the bake writes: the picture is laid in a colour no height has (green alone) and is not cleared before
    # the bake, so a texel that still has it afterwards is empty; those go back to black before the picture is saved
    size = img.size[0]
    px = np.zeros((size * size, 4), np.float32)
    px[:, 1] = 1.0
    px[:, 3] = 1.0
    img.pixels.foreach_set(px.ravel())
    t = time.time()
    only(lo, also=(hi,))
    bpy.ops.object.bake(type="EMIT", use_clear=False, use_selected_to_active=True, cage_extrusion=M["bakeCageM"], max_ray_distance=M["bakeRayM"], margin=int(M["bakeMarginPx"]))
    print("BAKE height of %s %.1fs" % (lo.name, time.time() - t))
    px = texels(img).reshape(-1, 4)
    empty = (px[:, 1] - px[:, 0]) > 0.5
    px[empty, :3] = 0.0
    img.pixels.foreach_set(px.ravel())
    tex.image = was
    return int(empty.sum())


def read_back(F, M, kept, fine, nimg, himg, rng):
    """The silt's two maps against the fine sheet's own numbers, at texels drawn by chance from the seed: how far the
    normal map's lean goes with the fine sheet's own slope over the kept sheet, and how far the height map's reading
    stands off the fine sheet's own height. The script stops where either is out of its number."""
    size, m = nimg.size[0], M["marginShare"]
    hx, hz = F.half
    xs, ys, H = fine
    kx, kz, K = kept
    # the kept sheet's height at the fine sheet's points, between its own points (the layout's z is the fine sheet's y turned round)
    fi = np.clip((xs + hx) / (2 * hx) * (len(kx) - 1), 0, len(kx) - 1 - 1e-9)
    fj = np.clip((-ys + hz) / (2 * hz) * (len(kz) - 1), 0, len(kz) - 1 - 1e-9)
    i0, j0 = fi.astype(int), fj.astype(int)
    a, b = (fi - i0)[:, None], (fj - j0)[None, :]
    I, J = i0[:, None], j0[None, :]
    under = K[I, J] * (1 - a) * (1 - b) + K[I + 1, J] * a * (1 - b) + K[I, J + 1] * (1 - a) * b + K[I + 1, J + 1] * a * b
    gx, gy = np.gradient(H - under, xs[1] - xs[0], ys[1] - ys[0])
    lo, hi = int(math.ceil(m * size)) + int(M["bakeMarginPx"]), size - int(math.ceil(m * size)) - int(M["bakeMarginPx"]) - 1
    n = int(M["checkTexels"])
    cols, rows = [rng.randint(lo, hi) for _ in range(n)], [rng.randint(lo, hi) for _ in range(n)]
    cols, rows = np.array(cols), np.array(rows)
    x = ((cols + 0.5) / size - m) / (1 - 2 * m) * 2 * hx - hx
    y = ((rows + 0.5) / size - m) / (1 - 2 * m) * 2 * hz - hz
    pi = np.clip(np.rint((x + hx) / (xs[1] - xs[0])).astype(int), 0, len(xs) - 1)
    pj = np.clip(np.rint((y + hz) / (ys[1] - ys[0])).astype(int), 0, len(ys) - 1)
    npx, hpx = texels(nimg), texels(himg)
    lean = npx[rows, cols, :2] * 2.0 - 1.0
    want = np.stack([-gx[pi, pj], -gy[pi, pj]], axis=-1)
    agree = [float((lean[:, k] * want[:, k]).sum() / math.sqrt(float((lean[:, k] ** 2).sum()) * float((want[:, k] ** 2).sum()) or 1.0)) for k in range(2)]
    read = hpx[rows, cols, 0] * M["heightFromM"] + (F.tall - M["heightFromM"])
    off = float(np.abs(read - H[pi, pj]).mean())
    out = {"texels": n, "normalAgree": [round(v, 4) for v in agree], "heightOffM": round(off, 5)}
    print("CHECK maps", json.dumps(out))
    if min(agree) < M["checkNormalAgree"]:
        raise SystemExit("bed_bake.py: the normal map does not lean as the fine sheet does: %s, under %s" % (agree, M["checkNormalAgree"]))
    if off > M["checkHeightOffM"]:
        raise SystemExit("bed_bake.py: the height map stands %.5f m off the fine sheet, over %s" % (off, M["checkHeightOffM"]))
    return out


def export(obs, path):
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.export_scene.gltf(
        filepath=path, export_format="GLB", use_selection=True, export_yup=True,
        export_tangents=False,  # no TANGENT, as the other made files of this branch: the page lays the map by the sheet's own frame
        export_vertex_color="ACTIVE", export_all_vertex_colors=False, export_apply=True, export_image_format="AUTO",
        export_draco_mesh_compression_enable=False, export_animations=False, export_cameras=False, export_lights=False,
    )


def read_glb(path):
    with open(path, "rb") as f:
        raw = f.read()
    n = struct.unpack_from("<I", raw, 12)[0]
    j = json.loads(raw[20:20 + n])
    blob = raw[20 + n + 8:]
    return raw, j, blob


def rows_of(j, blob, k):
    a = j["accessors"][k]
    v = j["bufferViews"][a["bufferView"]]
    kind = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[a["componentType"]]
    width = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    start = v.get("byteOffset", 0) + a.get("byteOffset", 0)
    if v.get("byteStride") not in (None, np.dtype(kind).itemsize * width):
        raise SystemExit("bed_bake.py: a list of the file is laid in strides")
    return np.frombuffer(blob, kind, a["count"] * width, start).reshape(a["count"], width)


def held(F, N, names, line, j, blob):
    """The file against its own box, as the scene's own check reads it (src/scenes/causeway/sample/checks.ts, bedFaults):
    the script's own guard, so that no file is laid in the repo that the check would turn down. Returns the meshes' counts."""
    near, tall, (hx, hz) = 1e-4, F.tall, F.half
    faults, counts = [], []
    skins = [j["materials"][p["material"]]["name"] for mesh in j["meshes"] for p in mesh["primitives"]]
    if skins != names or any(len(mesh["primitives"]) != 1 for mesh in j["meshes"]):
        raise SystemExit("bed_bake.py: the file holds the skins %s, a mesh each: it should hold %s" % (skins, names))
    if any(k in node for node in j["nodes"] for k in ("translation", "rotation", "scale", "matrix")):
        faults.append("a node of the file is posed")
    for mesh, name in zip(j["meshes"], names):
        p = mesh["primitives"][0]
        pts = rows_of(j, blob, p["attributes"]["POSITION"]).astype(np.float64)
        for need in ("NORMAL", "TEXCOORD_0", "COLOR_0"):
            if need not in p["attributes"]:
                faults.append("%s has no %s" % (name, need))
        if "normalTexture" not in j["materials"][p["material"]]:
            faults.append("%s has no normal map in the file" % name)
        if j["accessors"][p["indices"]]["componentType"] != 5123:
            faults.append("the faces of %s are not held as whole numbers of 16 bits" % name)
        index = rows_of(j, blob, p["indices"]).astype(np.int64).reshape(-1, 3)
        counts.append({"material": name, "triangles": int(index.shape[0]), "points": int(pts.shape[0])})
        if (np.abs(pts[:, 0]) > hx + near).any() or (np.abs(pts[:, 2]) > hz + near).any() or (pts[:, 1] > tall + near).any() or (pts[:, 1] < -near).any():
            faults.append("points of %s stand out of the box" % name)
        if F.s["centre"][1] - tall / 2 + pts[:, 1].max() >= line:
            faults.append("%s does not lie under the water" % name)
        if name == names[1]:
            if pts[:, 1].max() > tall - N["stoneUnderTopM"] + near:
                faults.append("a broken stone stands nearer the box's top than %s m" % N["stoneUnderTopM"])
            continue
        a, b, c = pts[index[:, 0]], pts[index[:, 1]], pts[index[:, 2]]
        up = ((b[:, 2] - a[:, 2]) * (c[:, 0] - a[:, 0]) - (b[:, 0] - a[:, 0]) * (c[:, 2] - a[:, 2])) / 2
        if (up < -1e-9).any():
            faults.append("faces of the silt look down")
        if not (up[:2] > 1e-9).all():
            faults.append("the first two faces of the silt are not of its sheet")
        if abs(float(up[up > 1e-9].sum()) - 4 * hx * hz) > 1e-3:
            faults.append("the silt does not cover the plan of its box once: %.4f" % float(up[up > 1e-9].sum()))
        if abs(pts[:, 1].max() - tall) > near or abs(pts[:, 0].min() + hx) > near or abs(pts[:, 0].max() - hx) > near or abs(pts[:, 2].min() + hz) > near or abs(pts[:, 2].max() - hz) > near:
            faults.append("the silt does not reach the top and the four sides of its box")
        sheet = pts[np.unique(index[up > 1e-9])]
        if (sheet[:, 1] < tall - N["dipMostM"] - near).any():
            faults.append("points of the silt fall further under the box's top than %s m" % N["dipMostM"])
        low = sheet[sheet[:, 1] < tall - near]
        clear_things = F.clear(low[:, 0], low[:, 2])
        inner = np.minimum(hx - np.abs(low[:, 0]), hz - np.abs(low[:, 2]))
        if ((clear_things < N["nearM"] - near) & (inner >= N["nearM"] - near)).any():
            faults.append("the silt falls away beside a thing that stands or lies on the bed")
        counts[-1]["deepestM"] = round(float(tall - sheet[:, 1].min()), 4)
    if faults:
        raise SystemExit("bed_bake.py: the made file does not hold: " + "; ".join(faults))
    return counts


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--place", action="store_true")
    a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:])
    root = os.path.abspath(a.repo)
    here = os.path.join(root, "pipeline", "blender", UNIT, "sample")
    sys.path.insert(0, here)
    import bed as layout_readings  # the repo's own readings of the layout: which thing is the bed, what stands on it, where the heads are laid
    from variants import slug
    os.makedirs(a.out, exist_ok=True)
    with open(os.path.join(root, "config", "showcase.json")) as f:
        config = json.load(f)
    with open(os.path.join(root, "world", "layout.json")) as f:
        layout = json.load(f)
    with open(os.path.join(here, "head.json")) as f:
        data = json.load(f)
    with open(os.path.join(here, "bed-bake.json")) as f:
        bake = json.load(f)
    N = data["numbers"]["bed"]["v"]
    M = {k: v["v"] for k, v in bake["numbers"].items()}
    lightest = [t for t in config["tiers"] if isinstance(config["tiers"][t], dict)][0]
    folder = os.path.dirname(config["units"][UNIT]["build"]["models"])
    area = [x for x in layout["areas"] if x.get("unit") == UNIT][0]
    kinds = config["units"][UNIT]["build"]["kinds"]
    line = min(layout_readings.top(s) for s in area["solids"] if "size" in s and s["kind"] in kinds["waters"])
    names = [data["materials"]["moundSilt"], data["materials"]["fallenStone"]]
    for s, on, discs in layout_readings.beds(config, layout, data, UNIT):
        if s.get("turn_y_deg", 0):
            raise SystemExit("bed_bake.py: a turned bed is not made: " + s["name"])
        began = time.time()
        bpy.ops.wm.read_factory_settings(use_empty=True)
        sc = bpy.context.scene
        sc.render.engine = "CYCLES"
        sc.cycles.device = "CPU"
        sc.cycles.samples = int(M["bakeSamples"])
        sc.cycles.use_denoising = False
        seed = int(hashlib.sha256((str(config["seed"]) + ":" + s["name"] + ":bed").encode()).hexdigest()[:8], 16)
        rng = random.Random(seed)
        F = Field(N, M, s, on, discs, rng)
        stem = slug(s["name"])
        # the silt
        lo, kept = kept_sheet(F, "bed-1-silt")
        hi, fine = fine_sheet(F, "bed-fine-silt")
        nimg, himg = picture(stem + ".normal", int(M["mapPx"])), picture(stem + ".height", int(M["mapPx"]))
        mat, tex = material(names[0], nimg)
        lo.data.materials.append(mat)
        bake_normal(M, hi, lo, nimg, M["bakeCageM"], M["bakeRayM"])
        empty = bake_height(F, M, hi, lo, tex, himg)
        normal_png = save(nimg, os.path.join(a.out, stem + ".normal.png"))
        height_png = save(himg, os.path.join(a.out, stem + ".height.png"))
        check = read_back(F, M, kept, fine, nimg, himg, rng)
        check["heightEmptyTexels"] = empty
        fine_points = len(hi.data.vertices)
        bpy.data.objects.remove(hi)
        # the broken stones
        pts, faces = stone_blocks(F, rng)
        slo = stones_kept(F, "bed-2-broken-stone", pts, faces, M)
        t = time.time()
        shi = stones_fine(F, "bed-fine-broken-stone", pts, faces, M, rng.random() * 1000.0)
        print("FIELD fine stones %d points %.1fs" % (len(shi.data.vertices), time.time() - t))
        simg = picture(stem + ".stones.normal", int(M["stoneMapPx"]))
        smat, _ = material(names[1], simg)
        slo.data.materials.append(smat)
        bake_normal(M, shi, slo, simg, M["stoneCageM"], M["stoneRayM"])
        stones_png = save(simg, os.path.join(a.out, stem + ".stones.normal.png"))
        spx = texels(simg)
        check["stoneTexelsThatLean"] = round(float((np.abs(spx[:, :, :2] * 2.0 - 1.0).max(axis=-1) > 0.02).mean()), 4)
        fine_stone_points = len(shi.data.vertices)
        bpy.data.objects.remove(shi)
        # the file
        path = os.path.join(a.out, stem + "." + N["ending"])
        export([lo, slo], path)
        raw, j, blob = read_glb(path)
        counts = held(F, N, names, line, j, blob)
        deepest = counts[0].pop("deepestM")
        if len(raw) >= config["repo"]["hostedFileMaxMb"] * 1e6:
            raise SystemExit("bed_bake.py: the file is over the config's repo.hostedFileMaxMb: %d bytes" % len(raw))
        sums = {}
        for name, p in (("normal", normal_png), ("stonesNormal", stones_png), ("height", height_png)):
            with open(p, "rb") as f:
                b = f.read()
            sums[name] = {"bytes": len(b), "sha256": hashlib.sha256(b).hexdigest()}
        file = folder + "/" + stem + "." + N["ending"]
        height_file = bake["heightFolder"] + "/" + stem + ".height.png"
        record = {
            "tier": lightest, "file": file, "bytes": len(raw), "sha256": hashlib.sha256(raw).hexdigest(), "layoutSolid": s["name"],
            "meshes": counts,
            "seed": seed,
            "bed": {"tallM": s["size"][1], "halfM": [s["size"][0] / 2, s["size"][2] / 2], "dipMostM": N["dipMostM"], "nearM": N["nearM"], "farM": N["farM"], "flatBeside": len(on), "flatUnder": len(discs), "stones": int(N["stones"]), "stoneUnderTopM": N["stoneUnderTopM"],
                    "note": "The bed under the water beside the paved way (bed_bake.py, a headless Blender script on the bake branch; a first pass, judged by no eye): in the file's own axes y is up and the middle of the box's foot lies at the origin. A sheet of silt over the whole plan of the layout's box (halfM along x and z), tallM over the foot at its highest and never higher, hollowed by dipMostM at most; it lies at tallM within nearM of each of the flatBeside things that stand in the water on it, of each of the flatUnder places where the scene lays a fallen head off its box, and along the box's four sides, and is free to fall from farM on. Under the sheet the box's four sides. `stones` broken stones lie sunk into the silt in the open water, each stoneUnderTopM or more under the box's top. Both skins carry a normal map inside the file, baked from a finer model that is not shipped (`bake`). Metres."},
            "bake": {
                "script": PATH, "branch": BRANCH, "blender": bpy.app.version_string, "numbers": "pipeline/blender/" + UNIT + "/sample/bed-bake.json",
                "normalMaps": [{"material": names[0], "sizePx": int(M["mapPx"]), "bytes": sums["normal"]["bytes"], "sha256": sums["normal"]["sha256"]}, {"material": names[1], "sizePx": int(M["stoneMapPx"]), "bytes": sums["stonesNormal"]["bytes"], "sha256": sums["stonesNormal"]["sha256"]}],
                "heightMap": {"file": height_file, "sizePx": int(M["mapPx"]), "bytes": sums["height"]["bytes"], "sha256": sums["height"]["sha256"], "reads": "PNG of 8 bits a channel, linear, the three channels alike: 1 at the box's top, 0 at heightFromM (" + str(M["heightFromM"]) + " m) under it or deeper, an empty texel 0; row 0 of the file is v = 1; laid as the silt's own UV. No code of the page reads it."},
                "fine": {"sheetPoints": fine_points, "sheetApartM": M["fineM"], "stonePoints": fine_stone_points},
                "deepestM": deepest,
                "check": check,
                "note": "How the file was made: the kept sheet and the stones were modelled by the script; each normal map was baked by Cycles from the finer model onto the kept one (selected to active) and lies inside the file; the height map was baked from the fine sheet the same way and lies in the repo beside the script's data. normalMaps gives the sums of the maps as the bake wrote them, before the file took them in. check is the script's own reading back of the silt's two maps against the fine sheet's numbers (normalAgree: 1 is wholly with the fine sheet's slope along the sheet's two ways; heightOffM: the mean distance in metres) and the share of the stones' texels whose normal leans at all. No picture was opened.",
            },
        }
        rec = os.path.join(a.out, "bed." + stem + ".model.json")
        with open(rec, "w") as f:
            json.dump(record, f, indent=1)
        if a.place:
            shutil.copyfile(path, os.path.join(root, file))
            os.makedirs(os.path.join(root, bake["heightFolder"]), exist_ok=True)
            shutil.copyfile(height_png, os.path.join(root, height_file))
        print("MADE %s\t%s\t%d bytes\tsha256 %s\t%s\t%.1fs%s" % (rec, file, len(raw), record["sha256"], json.dumps(counts), time.time() - began, "\tplaced" if a.place else ""))
        print("MADE %s\t%d bytes\tsha256 %s" % (height_file, sums["height"]["bytes"], sums["height"]["sha256"]))


if __name__ == "__main__":
    main()
