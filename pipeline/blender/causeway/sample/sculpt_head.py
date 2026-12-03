"""Sculpts the sample causeway head from its numbers (head.json) and draws
working looks of its shape. Run: blender -b --python sculpt_head.py -- <args>.
A working look is a look at shapes in Blender, never the world's own frame."""
import argparse
import json
import math
import os
import sys
import time

import bpy
import numpy as np
import openvdb as vdb

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import form  # noqa: E402


def args():
    p = argparse.ArgumentParser()
    p.add_argument("--repo", required=True, help="the checkout that holds config/, world/ and the data file")
    p.add_argument("--data", default=None)
    p.add_argument("--out", required=True)
    p.add_argument("--name", default="head")
    p.add_argument("--upto", default=None)
    p.add_argument("--fine", action="store_true")
    p.add_argument("--looks", default="front,threequarter")
    return p.parse_args(sys.argv[sys.argv.index("--") + 1:])


def layout_solid(repo, name):
    with open(os.path.join(repo, "world", "layout.json")) as f:
        L = json.load(f)
    for a in L["areas"]:
        for s in a.get("solids", []):
            if s["name"] == name:
                return s
    raise SystemExit("no solid of that name in the layout: " + name)


def mesh_from_field(g, name):
    grid = vdb.FloatGrid(background=1.0e3)
    grid.copyFromArray(g.F)
    v = g.vox
    grid.transform = vdb.createLinearTransform([[v, 0, 0, 0], [0, v, 0, 0], [0, 0, v, 0], [g.lo[0], g.lo[1], g.lo[2], 1]])
    pts, quads = grid.convertToQuads(isovalue=0.0)
    pts = np.asarray(pts, np.float32)
    quads = np.asarray(quads, np.int32)
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(pts))
    me.vertices.foreach_set("co", pts.ravel())
    me.loops.add(quads.size)
    me.loops.foreach_set("vertex_index", quads[:, ::-1].ravel())
    me.polygons.add(len(quads))
    me.polygons.foreach_set("loop_start", np.arange(0, quads.size, 4, dtype=np.int32))
    me.polygons.foreach_set("loop_total", np.full(len(quads), 4, np.int32))
    me.update(calc_edges=True)
    me.validate()
    me.polygons.foreach_set("use_smooth", np.ones(len(quads), bool))
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def plain_look(N, ob, size, out, name, looks):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = N("lookSamples")
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = N("lookSize")
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("even")
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    g = N("lookGrey")
    bg.inputs[0].default_value = (g, g, g, 1)
    bg.inputs[1].default_value = N("lookSkyStrength")
    sc.world = w
    mat = bpy.data.materials.new("even-grey")
    mat.use_nodes = True
    b = mat.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (g, g, g, 1)
    b.inputs["Roughness"].default_value = 0.9
    ob.data.materials.append(mat)
    W, H, D = size
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    sun.data.energy = N("lookSunStrength")
    sun.data.angle = math.radians(3)
    el, az = [math.radians(a) for a in N("lookSunDeg")]
    # the sun stands before the face (-y), turned by az, el high
    d = np.array([math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)])
    sun.rotation_mode = "QUATERNION"
    import mathutils
    sun.rotation_quaternion = mathutils.Vector(d).to_track_quat("Z", "Y")
    sc.collection.objects.link(sun)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    cam.data.lens = N("lookLensMm")
    sc.collection.objects.link(cam)
    sc.camera = cam
    target = mathutils.Vector((0, 0, H * 0.5))
    fov_v = 2 * math.atan((cam.data.sensor_width * (sc.render.resolution_y / sc.render.resolution_x) / 2) / cam.data.lens) \
        if sc.render.resolution_y > sc.render.resolution_x else 2 * math.atan((cam.data.sensor_width / 2) / cam.data.lens) * sc.render.resolution_y / sc.render.resolution_x
    cam.data.sensor_fit = "AUTO"
    yaws = {"front": 0.0, "threequarter": N("sheetYawDeg"), "side": 90.0}
    made = []
    for look in looks:
        yaw = math.radians(yaws[look])
        # far enough to hold the whole head with some air
        aspect = sc.render.resolution_x / sc.render.resolution_y
        half_h = H * 0.58
        half_w = max(W, D) * 0.80
        sens = cam.data.sensor_width
        fl = cam.data.lens
        # sensor_fit AUTO: the sensor width lies along the longer side
        if aspect >= 1:
            tan_w, tan_h = sens / 2 / fl, sens / 2 / fl / aspect
        else:
            tan_h, tan_w = sens / 2 / fl, sens / 2 / fl * aspect
        dist = max(half_h / tan_h, half_w / tan_w) + max(W, D) / 2
        cz = N("lookCameraZ") * H
        cam.location = (math.sin(yaw) * dist, -math.cos(yaw) * dist, cz)
        cam.rotation_mode = "QUATERNION"
        cam.rotation_quaternion = (target - cam.location).to_track_quat("-Z", "Y")
        path = os.path.join(out, "%s.%s.png" % (name, look))
        sc.render.filepath = path
        t = time.time()
        bpy.ops.render.render(write_still=True)
        print("LOOK %s %.1fs" % (path, time.time() - t))
        made.append(path)
    return made


def main():
    a = args()
    data_path = a.data or os.path.join(a.repo, "pipeline", "blender", "causeway", "sample", "head.json")
    N = form.Data(data_path)
    solid = layout_solid(a.repo, N.j["layoutSolid"])
    W, H, D = solid["size"]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    t = time.time()
    vox = N("voxelFineM") if a.fine else N("voxelM")
    g = form.build(N, (W, H, D), vox, upto=a.upto)
    print("FIELD cells %s in %.1fs" % (g.n, time.time() - t))
    t = time.time()
    ob = mesh_from_field(g, "head")
    co = np.empty(len(ob.data.vertices) * 3, np.float32)
    ob.data.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    print("MESH verts %d quads %d in %.1fs" % (len(ob.data.vertices), len(ob.data.polygons), time.time() - t))
    print("BOX min %s max %s, the layout's box wide %s tall %s deep %s" % (co.min(0).round(3).tolist(), co.max(0).round(3).tolist(), W, H, D))
    os.makedirs(a.out, exist_ok=True)
    if a.looks:
        plain_look(N, ob, (W, H, D), a.out, a.name, a.looks.split(","))


main()
