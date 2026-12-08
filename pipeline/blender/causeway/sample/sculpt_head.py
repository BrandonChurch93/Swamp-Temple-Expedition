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
    p.add_argument("--export", action="store_true", help="make the kept model: lighter mesh, maps, vertex colour, .glb")
    p.add_argument("--roots", action="store_true", help="a working look with the roots laid on")
    p.add_argument("--record", default=None, help="where the table of the made model is written")
    p.add_argument("--floors", default=None, help="the table of the walk's floors and solids, written by the walk's own code: with it, and the numbers of the thinning in the data, what no eye sees is thinned at the heaviest tier")
    p.add_argument("--solid", default=None, help="another head of the sample head's kind in the layout, by its name there (the driver reads the names from world/layout.json by code): the model is that head's, its file named from that name, made from the data file given by --data (a variant written by variants.py)")
    p.add_argument("--lying", action="store_true", help="a head of the sample head's kind that the layout has fallen (turned, its box longer than tall): the stone is made upright in its file, at the size the head's data names (lyingSizeM), else its height the long side of the layout's box; with the roots of a standing head where the data has lyingRoots, else alone; the scene lays it on its side. No ferns, no lean and no working look (the footing is not worked out for a turned head)")
    p.add_argument("--plinth", action="store_true", help="a plinth of the layout, named by --solid: courses of cut stone inside the layout's own box (plinth.py), the stone alone")
    p.add_argument("--stone", action="store_true", help="a stone floor or wall of the layout, named by --solid: slabs, courses and worn edges inside the layout's own box (stone.py), the stone alone")
    p.add_argument("--tier", default=None, help="a tier of the config's `tiers`: the model is made as light as the config has it for that tier; left out, the heaviest (the tier the config gives no count)")
    return p.parse_args(sys.argv[sys.argv.index("--") + 1:])


def slug(name):
    """A layout name as a file's name: lower case, a hyphen for every run of other signs."""
    import re
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def from_config(repo, N, tier, other=None):
    """What the config holds of the sample head (`units.<unit>.build.sampleHead`, the unit being the folder
    this script lies under): the layout's solid, the model's file, and for a lighter tier its triangles and
    the side of its maps. They are laid into the data so that every later line reads them from one place.
    Returns the tier's name."""
    with open(os.path.join(repo, "config", "showcase.json")) as f:
        C = json.load(f)
    unit = os.path.basename(os.path.dirname(HERE))
    build = C["units"][unit]["build"]
    head = build["sampleHead"]
    full = [t for t in C["tiers"] if isinstance(C["tiers"][t], dict) and t not in head["triangles"]]
    if len(full) != 1:
        raise SystemExit("the config must leave exactly one tier without a count of triangles: " + str(full))
    tier = tier or full[0]
    if tier not in head["mapSide"]:
        raise SystemExit("no such tier in the config's sampleHead.mapSide: " + tier)
    stem, ending = os.path.splitext(head["file"])
    if other is not None and other != head["solid"]:  # another head of the unit: its file lies beside the sample head's, named from its name in the layout
        stem = os.path.join(os.path.dirname(head["file"]), slug(other))
    N.j["layoutSolid"] = head["solid"] if other is None else other
    N.j["modelFile"] = stem + ending if tier == full[0] else stem + "." + tier + ending
    for name in ("mapSize", "rootMapSize"):
        N.n[name] = {"v": head["mapSide"][tier], "note": "From the config."}
    N.j["tierTriangles"] = None  # the heaviest tier: the data file's own counts stand, the ferns with every leaflet
    if tier != full[0]:
        import fern
        N.j["tierTriangles"] = head["triangles"][tier]
        left = head["triangles"][tier] - fern.count(N, head["triangles"][tier])  # the ferns' triangles are known before they are built
        wood = int(round(left * N("lighterRootShare")[0]))  # the split of a lighter tier is its own: it does not follow the heaviest tier's counts (the lead's note n2410, point 2)
        for name, count in (("keptTriangles", left - wood), ("rootTriangles", wood)):
            N.n[name] = {"v": count, "note": "From the config, less the ferns, shared out by lighterRootShare of the data file."}
    return tier


def layout_solid(repo, name):
    with open(os.path.join(repo, "world", "layout.json")) as f:
        L = json.load(f)
    for a in L["areas"]:
        for s in a.get("solids", []):
            if s["name"] == name:
                return s
    raise SystemExit("no solid of that name in the layout: " + name)


def body_width(repo):
    """The walker's body's width, the config's."""
    with open(os.path.join(repo, "config", "showcase.json")) as f:
        return json.load(f)["walk"]["bodyWidthM"]


def footing(repo, solid, body):
    """What the head stands on, from the layout by code, in the head's own frame (Blender's axes, the
    head's foot at z 0): the plinth (the solid whose top carries the head) as x from, x to, y from, y to
    and its height, and the reach the roots have on the ground: the plan of the solid the plinth stands on; and the ground
    the walker walks in the head's area, as plans widened by half his body (body, the config's): no root may lie over it."""
    with open(os.path.join(repo, "world", "layout.json")) as f:
        L = json.load(f)
    area = [a for a in L["areas"] if any(s["name"] == solid["name"] for s in a.get("solids", []))][0]
    if solid["turn_y_deg"] != 0:
        raise SystemExit("the head is turned in the layout: the footing is not worked out for a turned head")

    def under(s):
        foot_y = s["centre"][1] - s["size"][1] / 2
        for q in area["solids"]:
            top = q["centre"][1] + q["size"][1] / 2
            if q is not s and abs(top - foot_y) < 1e-6 and all(abs(s["centre"][i] - q["centre"][i]) <= q["size"][i] / 2 for i in (0, 2)):
                return q
        raise SystemExit("nothing in the layout carries " + s["name"])

    def plan(q):  # world x is the frame's x; world z is the frame's -y
        return (q["centre"][0] - q["size"][0] / 2 - solid["centre"][0], q["centre"][0] + q["size"][0] / 2 - solid["centre"][0],
                -(q["centre"][2] + q["size"][2] / 2 - solid["centre"][2]), -(q["centre"][2] - q["size"][2] / 2 - solid["centre"][2]))

    def walked(q):  # as the rule beside the scene's code has it (its walked ground): a still solid whose plan the walker's path runs over at the height of its top
        top = q["centre"][1] + q["size"][1] / 2
        for a, b in zip(area["path"][:-1], area["path"][1:]):
            a, b = a["p"], b["p"]
            if top < min(a[1], b[1]) - 1e-6 or top > max(a[1], b[1]) + 1e-6:
                continue
            t0, t1 = 0.0, 1.0
            for i in (0, 2):
                lo, hi, d = q["centre"][i] - q["size"][i] / 2, q["centre"][i] + q["size"][i] / 2, b[i] - a[i]
                if abs(d) < 1e-6:
                    if a[i] < lo or a[i] > hi:
                        t1 = -1.0
                    continue
                u0, u1 = (lo - a[i]) / d, (hi - a[i]) / d
                t0, t1 = max(t0, min(u0, u1)), min(t1, max(u0, u1))
            if t0 <= t1:
                return True
        return False

    def wide(b):  # by half the walker's body, as the test beside the scene's code holds it
        return (b[0] - body / 2, b[1] + body / 2, b[2] - body / 2, b[3] + body / 2)

    pl = under(solid)
    return {"plinth": plan(pl) + (pl["size"][1],), "reach": plan(under(pl)),
            "walked": [wide(plan(q)) for q in area["solids"] if q.get("size") and not q.get("moves") and walked(q)]}


def lying_footing(N, size):
    """What the roots of a fallen head are laid on beside its stone: nothing of the layout (the head lies broken off its
    plinth). The roots run down to the head's own foot, the break, and end there: a low sill of the foot's own plan stands
    in for the plinth (its height the data's fallenRootSillM), and their reach is that plan grown on every side by the
    data's fallenRootReachM: the stone stands wider than the plan at cheeks and ears, and a root that lies there is not
    ended there. Where the data has fallenRootEndM, a root goes into the head's own stone that far over the foot: nothing
    lies under the foot of a head that lies, and a root that ran on over the sill stood off the break in the air."""
    W, H, D = size
    plan = (-W / 2, W / 2, -D / 2, D / 2)
    out = N("fallenRootReachM")
    foot = {"plinth": plan + (N("fallenRootSillM"),), "reach": (plan[0] - out, plan[1] + out, plan[2] - out, plan[3] + out), "walked": []}
    if "fallenRootEndM" in N.j["numbers"]:
        foot["endOverM"] = N("fallenRootEndM")
    return foot


def stand_ins(N, foot):
    """The plinth and the platform's top as plain boxes in a working look, so that the roots are seen to lie on them."""
    px0, px1, py0, py1, ph = foot["plinth"]
    rx0, rx1, ry0, ry1 = foot["reach"]
    mat = bpy.data.materials.new("stand-in-grey")
    mat.use_nodes = True
    g = N("lookStandInGrey")
    mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (g, g, g, 1)
    mat.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.9
    for name, (x0, x1, y0, y1, z0, z1) in (("plinth-stand-in", (px0, px1, py0, py1, -ph, 0.0)), ("platform-stand-in", (rx0, rx1, ry0, ry1, -ph - N("lookPlatformThickM"), -ph))):
        me = bpy.data.meshes.new(name)
        v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
        me.from_pydata(v, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
        me.update()
        me.materials.append(mat)
        bpy.context.scene.collection.objects.link(bpy.data.objects.new(name, me))


def build_at(N, size, vox, upto=None, seed=0):
    """The head's field at its own size. A fallen head whose data names its share of a standing head (lyingShare, written by
    variants.py) is the same carving at another size: every number of the shape that is in metres was set for the standing
    head, so the field is built at the standing head's size, with the cell as much larger, and brought to the head's own
    size whole, every length by that share. The count of cells is the same as a build at the head's own size."""
    share = N.j.get("lyingShare")
    if not share or share == 1:
        return form.build(N, size, vox, upto=upto, seed=seed)
    return form.build(N, tuple(v / share for v in size), vox / share, upto=upto, seed=seed).scaled(share)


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
    me.loops.foreach_set("vertex_index", quads.ravel())
    me.polygons.add(len(quads))
    me.polygons.foreach_set("loop_start", np.arange(0, quads.size, 4, dtype=np.int32))
    me.polygons.foreach_set("loop_total", np.full(len(quads), 4, np.int32))
    me.update(calc_edges=True)
    me.validate()
    me.polygons.foreach_set("use_smooth", np.ones(len(quads), bool))
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def walker_eye(repo, solid):
    """Where the walker's eyes are when the head comes into reach, in the head's own frame (Blender's axes):
    the point of the unit's path nearest the head among those before its face, at walk.eyeHeightM over the
    floor, and how wide the view is (formats.captureFovDegrees) at formats.preview. All read by code."""
    with open(os.path.join(repo, "world", "layout.json")) as f:
        L = json.load(f)
    with open(os.path.join(repo, "config", "showcase.json")) as f:
        C = json.load(f)
    area = [a for a in L["areas"] if any(s["name"] == solid["name"] for s in a.get("solids", []))][0]
    cx, cy, cz = solid["centre"]
    before = [q["p"] for q in area["path"] if q["p"][2] > cz + solid["size"][2] / 2 and q["p"][1] >= area["floor_y"]]
    px, py, pz = min(before, key=lambda q: (q[0] - cx) ** 2 + (q[2] - cz) ** 2)
    eye = (px - cx, -(pz - cz), py + C["walk"]["eyeHeightM"] - (cy - solid["size"][1] / 2))
    return eye, C["formats"]["captureFovDegrees"], (C["formats"]["preview"]["width"], C["formats"]["preview"]["height"])


def plain_look(N, ob, size, out, name, looks, keep_material=False, walker=None, foot=None):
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
    if not keep_material:
        ob.data.materials.clear()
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
    below, above = (foot["plinth"][4] + N("lookShowBelowM"), N("lookShowAboveM")) if foot else (0.0, 0.0)  # with the roots on: the plinth and some trunk are in the look
    above0 = above
    fov_v = 2 * math.atan((cam.data.sensor_width * (sc.render.resolution_y / sc.render.resolution_x) / 2) / cam.data.lens) \
        if sc.render.resolution_y > sc.render.resolution_x else 2 * math.atan((cam.data.sensor_width / 2) / cam.data.lens) * sc.render.resolution_y / sc.render.resolution_x
    cam.data.sensor_fit = "AUTO"
    yaws = {"front": 0.0, "threequarter": N("sheetYawDeg"), "side": 90.0, "walker": 0.0, "whole": N("sheetYawDeg")}
    full, lens = tuple(N("lookSize")), cam.data.lens
    made = []
    for look in looks:
        yaw = math.radians(yaws[look])
        above = N("trunk")[3] + above0 if (look == "whole" and foot) else above0  # the whole look holds the trunk to its top
        target = mathutils.Vector((0, 0, (H + above - below) * 0.5))
        # far enough to hold the whole head with some air
        aspect = sc.render.resolution_x / sc.render.resolution_y
        half_h = (H + above + below) * 0.5 + H * 0.08
        half_w = max(W, D) * 0.80
        sens = cam.data.sensor_width
        fl = cam.data.lens
        # sensor_fit AUTO: the sensor width lies along the longer side
        if aspect >= 1:
            tan_w, tan_h = sens / 2 / fl, sens / 2 / fl / aspect
        else:
            tan_h, tan_w = sens / 2 / fl, sens / 2 / fl * aspect
        dist = max(half_h / tan_h, half_w / tan_w) + max(W, D) / 2
        cz = N("lookCameraZ") * H + (above - below) * 0.5
        cam.location = (math.sin(yaw) * dist, -math.cos(yaw) * dist, cz)
        sc.render.resolution_x, sc.render.resolution_y = full
        cam.data.lens = lens
        if look == "walker":  # from the walker's eyes on the causeway, as wide as the capture
            eye, fov, (sc.render.resolution_x, sc.render.resolution_y) = walker
            el, az = [math.radians(a) for a in N("lookSunWalkerDeg")]  # the sun on the side he sees
            sun.rotation_quaternion = mathutils.Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))).to_track_quat("Z", "Y")
            cam.location = eye
            cam.data.angle = math.radians(fov)
        cam.rotation_mode = "QUATERNION"
        cam.rotation_quaternion = (target - cam.location).to_track_quat("-Z", "Y")
        path = os.path.join(out, "%s.%s.png" % (name, look))
        sc.render.filepath = path
        t = time.time()
        bpy.ops.render.render(write_still=True)
        print("LOOK %s %.1fs" % (path, time.time() - t))
        # the rows of the stone alone in this look, found by code, for the side-by-side with the sheet
        bpy.context.view_layer.update()
        co = np.empty(len(ob.data.vertices) * 3, np.float32)
        ob.data.vertices.foreach_get("co", co)
        co = np.concatenate([co.reshape(-1, 3), np.ones((len(ob.data.vertices), 1), np.float32)], axis=1)
        V = np.array(cam.matrix_world.inverted())
        P = np.array(cam.calc_matrix_camera(bpy.context.evaluated_depsgraph_get(), x=sc.render.resolution_x, y=sc.render.resolution_y))
        c = co @ (P @ V).T
        rows = (1.0 - (c[:, 1] / c[:, 3] * 0.5 + 0.5)) * sc.render.resolution_y
        cols = (c[:, 0] / c[:, 3] * 0.5 + 0.5) * sc.render.resolution_x
        with open(path + ".json", "w") as f:
            json.dump({"what": "Rows and columns of the stone alone in this working look, from its points through the look's camera.",
                       "topRow": float(rows.min()), "footRow": float(rows.max()), "leftCol": float(cols.min()), "rightCol": float(cols.max())}, f)
        made.append(path)
    return made


def main():
    a = args()
    data_path = a.data or os.path.join(a.repo, "pipeline", "blender", "causeway", "sample", "head.json")
    N = form.Data(data_path)
    tier = from_config(a.repo, N, a.tier, a.solid)
    solid = layout_solid(a.repo, N.j["layoutSolid"])
    W, H, D = solid["size"]
    if a.lying:  # a fallen head: the long side of its box (the layout's x) is the head's height, the box's height its width, the box's depth its depth
        long, tall, deep = solid["size"]
        W, H, D = tall, long, deep
        if "lyingSizeM" in N.j:  # the lead's note n2620, point 1: a fallen head is the same carving as a standing one, lying, a dressed shape larger than its box (variants.py writes its size)
            W, H, D = N.j["lyingSizeM"]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    t = time.time()
    vox = N("voxelFineM") if a.fine else N("voxelM")
    if a.stone:  # a large box gets a coarser cell, by the data file's count of cells
        import stone
        vox = stone.cell(N, (W, H, D))
    with open(os.path.join(a.repo, "config", "showcase.json")) as f:
        seed = json.load(f)["seed"] + int(N.j.get("seedAdd", 0))  # a variant's data file names what is added to the config's seed for that head (variants.py); the sample head adds nothing
    if a.plinth:
        import plinth
        g = plinth.build(N, (W, H, D), vox, seed=seed)
    elif a.stone:
        with open(os.path.join(a.repo, "config", "showcase.json")) as f:
            floors = json.load(f)["units"][os.path.basename(os.path.dirname(HERE))]["build"]["kinds"]["floors"]
        N.j["stoneWalked"] = solid["kind"] in floors  # the bake lays less moss where feet go (bake.py)
        g = stone.build(N, (W, H, D), vox, seed=seed, walked=solid["kind"] in floors)  # a floor of the walk is trodden
        if "stoneHidden" in N.n:  # what lies against another floor, wall or plinth is never seen: plain in the field, so that it thins to a few triangles
            import hidden
            print("PLAIN cells of hidden stone: %d" % hidden.plain(g, hidden.rule(a.repo, os.path.basename(os.path.dirname(HERE)), N, solid, (W, H, D)), (W, H, D)))
    else:
        g = build_at(N, (W, H, D), vox, upto=a.upto, seed=seed)
    print("FIELD cells %s in %.1fs" % (g.n, time.time() - t))
    t = time.time()
    ob = mesh_from_field(g, "head")
    co = np.empty(len(ob.data.vertices) * 3, np.float32)
    ob.data.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    print("MESH verts %d quads %d in %.1fs" % (len(ob.data.vertices), len(ob.data.polygons), time.time() - t))
    print("BOX min %s max %s, the layout's box wide %s tall %s deep %s" % (co.min(0).round(3).tolist(), co.max(0).round(3).tolist(), W, H, D))
    os.makedirs(a.out, exist_ok=True)
    if a.export:
        import bake
        t = time.time()
        kept = N("keptTriangles")
        flake_rows = None  # the flakes of pale lichen a head bears, where its data lays the spots so
        if a.plinth:  # a plinth is a plain block: a share of a head's stone
            kept = int(round(kept * N("plinthKeptShare")))
        if a.stone:  # so is a floor or a wall
            kept = int(round(kept * N("stoneKeptShare")))
        hidden_of = None
        if a.stone and "stoneHidden" in N.n:  # what lies against another floor, wall or plinth is never seen: thinned first, and small on the sheet
            import hidden
            hidden_of = hidden.rule(a.repo, os.path.basename(os.path.dirname(HERE)), N, solid, (W, H, D))
            lo = bake.lighter_copy(ob, kept, "causeway-head", N("meshNoAreaM"), away=hidden_of(co).astype(np.float64), N=N, factor=N("stoneHidden")[2], again=N("stoneThinAgain") if "stoneThinAgain" in N.n else None)
        elif a.plinth and "plinthRingKept" in N.n:  # a plinth whose data says so keeps its triangles on the carved ring's face: the rest of the block is thinned first
            lo = bake.lighter_copy(ob, kept, "causeway-head", N("meshNoAreaM"), away=plinth.off_the_ring(N, co, (W, H, D)), N=N, factor=N("plinthRingKept")[0])
        else:
            if not a.plinth and not a.stone and bake.flakes_named(N) and "paleSpots" in N.n and (not a.lying or N.j.get("lyingSpots")):
                # the pale spots as flakes of their own (lichenFlakes): found on the fine mesh, and their triangles taken from the stone's count, so that the file is no heavier for them
                t_f = time.time()
                flake_rows = bake.flake_set(N, g, ob, seed)
                flake_edge = bake.flake_edge(ob, kept)
                room = bake.flake_room(N, flake_rows, flake_edge)
                kept = max(1, kept - room)
                print("FLAKES found %d on the fine mesh (the small ones beside them counted in), of %d triangles and %d points at a mean edge of %.4f m; %d triangles kept back for them, the stone thinned to %d, in %.1fs" % (len(flake_rows), bake.flake_triangles(N, flake_rows, flake_edge), bake.flake_points(N, flake_rows, flake_edge), flake_edge, room, kept, time.time() - t_f))
            lo = bake.lighter_copy(ob, kept, "causeway-head", N("meshNoAreaM"), away=None if a.plinth or a.stone else bake.away_from_the_walker(N, co, g.y0), N=N)
        held = 0.0 if a.stone else N("plinthOutM") if a.plinth and "plinthRingKept" in N.n else None  # how far out of the layout's box the lighter mesh may stand: a floor or wall not at all; a plinth whose block is thinned hard round its ring's face by the data's plinthOutM, which the test beside the scene's code holds it to
        if held is not None:  # the lighter mesh never passes the layout's box either: the thinning moves a point a little, most where the field's cell is coarse
            cs = np.empty(len(lo.data.vertices) * 3, np.float32)
            lo.data.vertices.foreach_get("co", cs)
            low, high = np.array((-W / 2 - held, -D / 2 - held, -held)), np.array((W / 2 + held, D / 2 + held, H + held))
            cs = np.clip(cs.reshape(-1, 3), low, high).astype(np.float32)
            # the nearest 32-bit number to a bound may lie a hair past it (found Dec 8, 2026, on the near left plinth's top: the test beside the scene's code read it as out of the box); such a point is set one step inside
            cs = np.where(cs.astype(np.float64) > high, np.nextafter(cs, np.float32(-np.inf)), np.where(cs.astype(np.float64) < low, np.nextafter(cs, np.float32(np.inf)), cs)).astype(np.float32)
            lo.data.vertices.foreach_set("co", cs.ravel())
            lo.data.update()
        if hidden_of is not None:
            print(hidden.sheet(lo, N, hidden_of, bake.unwrap))
        else:
            bake.unwrap(lo, N)
        print("STONE'S SHEET " + bake.uv_report(lo))
        print("LIGHTER triangles %d verts %d, unwrapped, in %.1fs; on the walker's side, in front and behind: %.3f of them" % (len(lo.data.polygons), len(lo.data.vertices), time.time() - t, bake.share_near(N, lo, g.y0)))
        mat, paths = bake.bake(N, ob, lo, a.out, a.name)
        skin = bake.skin_colour(N, g, lo, seed, a.name + ".height", sheet="sheet" in paths)
        print("SKIN", skin)
        ob.hide_render = True
        parts, fern_feet, unseen_facts = [lo], [], None
        root_lines = None  # how many roots were laid on this head, where any were
        if a.lying and N.j.get("lyingRoots"):  # a fallen head in a net of roots (the lead's note n2620, point 2): the trunk's knot on its crown and the roots over its stone, as on a standing head; no fern, no lean
            gc = g if not a.fine else build_at(N, (W, H, D), N("voxelM"), seed=seed)
            foot = lying_footing(N, (W, H, D))
            t = time.time()
            rt, nroots = bake.roots_object(N, gc, (W, H, D), seed, foot, mesh_from_field, fine=a.fine, kept=True, out_dir=a.out, stem=a.name)
            print("ROOTS %d lines, triangles %d in %.1fs (a fallen head: the roots end at its foot, the break)" % (nroots, len(rt.data.polygons), time.time() - t))
            root_lines = nroots
            parts = [lo, rt]
        if a.lying and flake_rows is not None:  # a fallen head that bears spots
            skin["flakes"] = bake.lay_flakes(N, lo, flake_rows, seed, flake_edge)
            skin["tone"] = skin["flakes"].pop("tone")
            print("FLAKES", skin["flakes"], "tone", skin["tone"])
        if not a.lying and not a.plinth and not a.stone:
            bare = bool(N.j.get("standingBare"))  # a standing head the data leaves plain (variants.py, variantBareEach): the stone alone with its lean; no root is laid on it and no fern set
            foot = footing(a.repo, solid, body_width(a.repo))
            if not bare:
                gc = g if not a.fine else build_at(N, (W, H, D), N("voxelM"), seed=seed)  # the roots are laid over the coarser field
                t = time.time()
                rt, nroots = bake.roots_object(N, gc, (W, H, D), seed, foot, mesh_from_field, fine=a.fine, kept=True, out_dir=a.out, stem=a.name)
                print("ROOTS %d lines, triangles %d in %.1fs; on the walker's side, in front and behind: %.3f of them" % (nroots, len(rt.data.polygons), time.time() - t, bake.share_near(N, rt, g.y0)))
                root_lines = nroots
                import fern
                t = time.time()
                fn, fern_feet = fern.build(N, [lo, rt], (W, H, D), g.y0, seed, N.j["tierTriangles"])
                print("FERNS %d clumps, triangles %d (counted before: %d) in %.1fs, feet %s" % (len(fern_feet), len(fn.data.polygons), fern.count(N, N.j["tierTriangles"]), time.time() - t, fern_feet))
                unseen_facts = None
                if a.floors and "unseenThin" in N.n and N.j["tierTriangles"] is None:  # the heaviest tier alone: the lighter ones keep what they have
                    import unseen
                    said, unseen_facts = unseen.thin(N, a.repo, solid, lo, [rt], a.floors)
                    print("UNSEEN " + said)
                parts = [lo, rt, fn]
            if flake_rows is not None:  # after the ferns are set and what no eye sees is thinned: the flakes go onto the kept skin as it then stands
                skin["flakes"] = bake.lay_flakes(N, lo, flake_rows, seed, flake_edge)
                skin["tone"] = skin["flakes"].pop("tone")
                print("FLAKES", skin["flakes"], "tone", skin["tone"])
            lean = N.j.get("lean")  # a variant's lean (variants.py): [degrees, toward which direction about the head's axis in degrees]
            if lean:
                import math
                k = math.tan(math.radians(lean[0]))
                kx, ky = k * math.cos(math.radians(lean[1])), k * math.sin(math.radians(lean[1]))
                for part in parts:  # every point above the foot moves sideways by its height: the head leans, its foot and what lies on the plinth and under it stay
                    pts = np.empty(len(part.data.vertices) * 3, np.float32)
                    part.data.vertices.foreach_get("co", pts)
                    pts = pts.reshape(-1, 3)
                    up = np.clip(pts[:, 2], 0.0, None)
                    pts[:, 0] += kx * up
                    pts[:, 1] += ky * up
                    part.data.vertices.foreach_set("co", pts.ravel())
                    part.data.update()
                print("LEAN %.2f degrees toward %.0f: the top moves %.3f m" % (lean[0], lean[1], k * H))
        glb = os.path.join(a.out, a.name + ".glb")
        bake.export_glb(parts, glb, N("fileMapQuality"))
        print("GLB %s %d bytes" % (glb, os.path.getsize(glb)))
        # the points of each mesh as the file holds them (more than the mesh's own: a point on a seam of the sheet stands twice)
        import struct
        with open(glb, "rb") as f:
            head = f.read(20)
            file_json = json.loads(f.read(struct.unpack("<I", head[12:16])[0]))
        file_points = {}
        for m in file_json["meshes"]:
            for q in m["primitives"]:
                stuff = file_json["materials"][q["material"]]["name"]
                file_points[stuff] = file_points.get(stuff, 0) + file_json["accessors"][q["attributes"]["POSITION"]]["count"]
        print("POINTS in the file, by material: %s" % file_points)
        stone_points = file_points[lo.data.materials[0].name]
        if "stonePointsUnder" in N.n and stone_points >= N("stonePointsUnder"):
            raise SystemExit("the stone holds %d points in the file, not under stonePointsUnder %d: lower keptTriangles" % (stone_points, N("stonePointsUnder")))
        if a.record:
            import hashlib
            with open(glb, "rb") as f:
                sha = hashlib.sha256(f.read()).hexdigest()
            rec = {
                "what": "The table of the made model of the sample causeway head, written by the bake (sculpt_head.py --export --record). Read by code by src/scenes/causeway/sample/ and its test.",
                "tier": tier, "file": N.j["modelFile"], "bytes": os.path.getsize(glb), "sha256": sha,
                "layoutSolid": N.j["layoutSolid"], "sheetKey": N.j["sheetKey"],
                "meshes": [{"material": part.data.materials[0].name, "triangles": len(part.data.polygons), "points": len(part.data.vertices)} for part in parts],
                "plantFeet": fern_feet,
                "plantFeetNote": "Where each clump of ferns roots on the skin, in the sculpt's own axes (see boxNote), metres.",
                "mapSize": N("mapSize"), "voxelM": vox, "seed": seed,
                "boxMin": [round(float(v), 4) for v in co.min(0)], "boxMax": [round(float(v), 4) for v in co.max(0)],
                "boxNote": "The sculpt's own box in Blender's axes (x right, y back, z up), metres, the head's foot at z 0.",
                "blender": bpy.app.version_string,
            }
            if N.j.get("variant"):
                rec["variant"] = N.j["variant"]
            if not a.plinth and not a.stone:  # a head: the eye as this bake carved it (take 35)
                rec["eye"] = {"socketDepthM": float(N("socketDepthM")), "lidOuterM": list(N("lidOuterM")), "lidInnerM": list(N("lidInnerM")), "lidLine": list(N("lidLine")), "cornerPit": list(N("eyeCornerPit")),
                              "note": "The eye as this bake carved it, each as the data had it for this head: how deep its hollow lies under the brow's edge (socketDepthM, metres), the almond of the lids and that of the ball inside them (lidOuterM, lidInnerM: half across and half tall, metres), the cut line round the lids (lidLine: how deep and how wide, metres, and, where a third number stands, the share of the line kept under the eye's middle) and the deep inner corner (eyeCornerPit)."}
                if skin.get("tone") is not None or (root_lines is not None and "rootTone" in N.n and N("rootTone") != 1):  # the maker's tone as this bake wrote it into the file (take 37)
                    rec["tone"] = {"attribute": N.j["attributes"]["tone"], "stone": skin.get("tone"), "roots": float(N("rootTone")) if (root_lines is not None and "rootTone" in N.n and N("rootTone") != 1) else None,
                                   "rootsRun": bake.BARK_SAID.get("run") if (root_lines is not None and "rootTone" in N.n and N("rootTone") != 1) else None,
                                   "note": "The maker's tone as this bake wrote it into the file, one number a point, which the look lays onto the row's own colour: on the stone its least, its mean and its greatest (a lying head by the data's fallenStoneTone, darkest at its lowest point as it lies; a standing head by the data's proudTone, paler where the carving stands proud), on the roots the data's rootTone, the tone of the whole bark, which the bake makes uneven from point to point where the data has a rootToneVary (take 38: darker at the stone, in patches along a root, in streaks with the wood; no point under that list's least tone; take 47: darker toward the feet of an upright head's roots where the data has a rootFootTone), and as rootsRun the least, the mean and the greatest tone the bake wrote on the bark of this file; null where the file's mesh carries none."}
            if skin.get("flakes"):  # the pale spots as flakes (take 45)
                rec["flakes"] = dict(skin["flakes"], note="The pale spots of this head as flakes of white lichen (the data's lichenFlakes): found: how many the fine mesh bears, the large ones and the small ones about them, the same at every tier of a head; laid: how many of each keep a triangle on this tier's kept skin (a flake drawn in to nothing at an edge of the stone or a seam of the sheet is left out); triangles: what they add to the stone's mesh, taken from the count the stone is thinned to; meanEdgeM: the mean edge of the kept skin the flakes were cut by, in metres.")
            if a.lying:
                rec["lying"] = {"tall": H, "wide": W, "deep": D, "note": "A fallen head: upright in its file (its foot at the origin), a standing head's size by the data's fallenSizeShare, larger than its box of the layout; the stone alone, or the stone in its net of roots where the data's fallenRootsEach has it; the scene lays it on its side over that box. Metres."}
            if a.plinth:
                rec["plinth"] = {"wide": W, "tall": H, "deep": D, "note": "A plinth: the stone alone, its foot at the origin, inside the layout's own box of the plinth; the scene sets it at that box's foot. Metres."}
                if "plinthRingKept" in N.n:  # the carved ring as this bake cut it, and how the kept stone held its triangles on the ring's face
                    if "plinthTone" in N.n or "plinthWet" in N.n:  # a plinth darker than its row and damp on its upright faces, as this bake wrote it into the file (take 48)
                        rec["plinth"]["dark"] = {"attribute": N.j["attributes"]["tone"], "tone": list(N("plinthTone")) if "plinthTone" in N.n else None, "wet": list(N("plinthWet")) if "plinthWet" in N.n else None, "stone": skin.get("tone"), "ring": list(N("plinthRingTone")) if "plinthRingTone" in N.n else None,
                                                 "note": "The plinth's stone as this bake darkened it: the data's plinthTone (the maker's tone at the plinth's foot and at its top, which the look lays onto the row's own colour), plinthWet (the wet added on an upright face at the foot and at the top: the green of the point colour) and, as stone, the least, the mean and the greatest tone the bake wrote into this file; as ring (take 50), the data's plinthRingTone: the tone of the stone between the carved rings, the tone of a groove's floor, and the two shares of a groove's depth between which the one goes over into the other; null where the data names none."}
                    rec["plinth"]["ring"] = {"at": list(N("plinthRing")), "grooveM": list(N("plinthRingGrooveM")), "kept": list(N("plinthRingKept")), "stray": float(N("plinthRingStray")), "wound": int(N("plinthRingSpiral")) if "plinthRingSpiral" in N.n else 0, "note": "The ring carved on the plinth's front as this bake cut it: the data's plinthRing (its middle's height as a part of the plinth's height, its outer radius as a part of the lesser of width and height, the count of rings or of the wound line's turns), plinthRingGrooveM (how wide and how deep one ring is cut, metres), plinthRingKept (how the kept stone held its triangles on the ring's face), plinthRingStray (how far a ring's radius strays, as a part of it) and plinthRingSpiral (take 49: 1 or -1 where the carving is one line wound outward round the middle and closed by the outermost ring, and which way it winds; 0 where it is rings round one middle)."}
            if a.stone:
                rec["stone"] = {"wide": W, "tall": H, "deep": D, "note": "A stone floor or wall: the stone alone, its foot at the origin, inside the layout's own box of the thing; the scene sets it at that box's foot. Metres."}
            if root_lines is not None:
                rec["roots"] = {"lines": root_lines, "ease": list(N("rootEase")), "thickFrom": list(N("rootThickFrom")), "openLead": float(N("rootOpenLead")), "bridgeM": float(N("rootBridgeM")), "hollowReachM": float(N("rootHollowReachM")), "flare": list(N("rootFlare")), "flat": list(N("rootFlat")), "ridges": list(N("rootRidges")), "lump": float(N("rootLump")), "bark": list(N("bark")), "over": {what: list(found) for what, found in sys.modules["roots"].OVER.items()},
                                "note": "The roots as this bake laid them: how many lines (the roots of the lists and their forks), how each line was eased (the data's rootEase as this head has it) and from which radius at the trunk a root was laid thicker and by how much (rootThickFrom), and over what share of the height above a place the roots leave open a root was already turned aside (rootOpenLead); how wide a hollow of the stone the ground the roots are laid on closes, as half its width in metres (rootBridgeM), and from how far off the stone's skin a root's own skin counts as open, in metres (rootHollowReachM: the blue of the roots' point colour, 1 open); the long ridges of a root as its skin was shaped (rootRidges), how much a root's thickness swells and thins along it (rootLump) and the bark baked into the roots' normal map (bark), each as the data had it at this bake; and which lines lie over an eye, the nose and the mouth where they cross the height of each (over: by the data's name of that height, each line's name, the data's list it comes from, and where it crosses, metres from the head's middle)."}
                if not a.lying:  # an upright head: the roots' feet as this bake laid them (take 48)
                    rec["roots"]["foot"] = dict(sys.modules["roots"].FOOT, at=list(N("rootFoot")), groundTaperM=float(N("rootGroundTaperM")), upright=float(N("rootFootUpright")) if "rootFootUpright" in N.n else None, diveKeep=float(N("rootDiveKeep")) if "rootDiveKeep" in N.n else None)  # upright (take 49): the share of the foot's swing aside kept on the plinth's upright sides; None where the data does not name it (the whole swing, as before); diveKeep (take 50): the share of its thickness a root keeps at the end of its dive into the stone; None where the data does not name it (the whole thickness, as before)
                    rec["roots"]["note"] += " An upright head says as well how its roots' feet were laid (foot): the data's rootFoot (at) and rootGroundTaperM as this bake had them, how many lines ran on over the platform before they went into it (onPlatform) and the longest such run in metres (runMostM), as the bake measured them along each line."
                if a.lying and "fallenRootWet" in N.n:  # a fallen head that lies in roots: how damp its roots are (bake.py, roots_object)
                    rec["roots"]["wet"] = float(N("fallenRootWet"))
                    rec["roots"]["note"] += " A fallen head that lies in roots says as well how damp its roots are, as a share of its stone's own wet (fallenRootWet: the green of the roots' point colour, by the two numbers of fallenMoss that wet its stone)."
            if unseen_facts:
                rec["unseen"] = unseen_facts
            if "sheet" in paths:
                with open(paths["sheet"], "rb") as f:
                    sheet_sha = hashlib.sha256(f.read()).hexdigest()
                rec["heightSheet"] = {"file": os.path.splitext(N.j["modelFile"])[0] + N.j["heightSheet"]["ending"], "material": lo.data.materials[0].name,
                                      "sizePx": N("mapSize"), "bytes": os.path.getsize(paths["sheet"]), "sha256": sheet_sha,
                                      "depthM": N("sheetDepthM"), "pitShadeUnder": N("pitShadeUnderSheet")}
            with open(a.record, "w") as f:
                json.dump(rec, f, indent=1)
                f.write("\n")
        if a.looks and not a.lying and not a.plinth and not a.stone:
            stand_ins(N, foot)
            plain_look(N, lo, (W, H, D), a.out, a.name + ".kept", a.looks.split(","), keep_material=True, walker=walker_eye(a.repo, solid), foot=foot)
        elif a.looks and a.plinth:  # a working look at the plinth alone, plain (a stone floor or wall gets none: no path point stands before it)
            plain_look(N, lo, (W, H, D), a.out, a.name + ".kept", a.looks.split(","), keep_material=True, walker=walker_eye(a.repo, solid), foot=None)
    elif a.looks:
        foot = None
        if a.roots:
            import bake
            t = time.time()
            gc = g if not a.fine else build_at(N, (W, H, D), N("voxelM"), seed=seed)
            foot = footing(a.repo, solid, body_width(a.repo))
            rt, nroots = bake.roots_object(N, gc, (W, H, D), seed, foot, mesh_from_field, fine=a.fine)
            print("ROOTS %d lines, triangles %d in %.1fs" % (nroots, len(rt.data.polygons), time.time() - t))
            stand_ins(N, foot)
        plain_look(N, ob, (W, H, D), a.out, a.name, a.looks.split(","), walker=walker_eye(a.repo, solid), foot=foot)


main()
