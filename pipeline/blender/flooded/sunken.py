# Three things under the water of the flooded room, each made as a built piece in the place of its stand-in file:
# the sunken head that lies on its side, the sunken plank, the pale roots on the pool's floor (the deputy's note
# n4016 of Dec 11, 2026, 1:09 AM MT). A first pass, judged by no eye: no picture is written, drawn or opened here.
#
# Run from the root of a tree that holds `world/layout.json`, `config/showcase.json` and
# `pipeline/blender/flooded/sunken.json`:
#   .tools/blender-4.5.17-linux-x64/blender -b --python <this file> -- --repo "$PWD" --out out/work/sunken --tier full
#   .tools/blender-4.5.17-linux-x64/blender -b --python <this file> -- --repo "$PWD" --out out/work/sunken --tier rough
# Each run writes `<out>/<tier>/<file>.glb` for the three things and `<out>/<tier>/record.json`.
#
# Every file stands in the frame of world/layout.json (metres, +y up) at its thing's place, with no pose. Place, size
# and turn come from the layout by the thing's name; every other number from sunken.json; chance from the config's
# seed and the thing's name. The surfaces are names the look already holds. The corners' colours are the look's
# masks (src/core/draw.ts): red where moss gathers, green where wet gathers, blue how open the skin is. The plank
# and the roots carry the way their wood runs (`_ALONG`), which the look lays its grain along.
import hashlib
import json
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Vector, noise

RAD = math.pi / 180.0


def arguments():
    rest = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    got = {}
    for i in range(0, len(rest) - 1, 2):
        got[rest[i].lstrip("-")] = rest[i + 1]
    return got


def smooth(a, b, x):
    if a == b:
        return 0.0 if x < a else 1.0
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def bell(x, at, wide):
    return math.exp(-(((x - at) / wide) ** 2))


def clamp(x, lo, hi):
    return max(lo, min(hi, x))


def wave(p, scale):
    """A number between -1 and 1 that changes evenly from place to place."""
    return noise.noise(Vector((p[0] * scale, p[1] * scale, p[2] * scale)))


class Box:
    """A thing's box of the layout: its own frame (x along its first size, y up, z along its third) and the world's."""

    def __init__(self, solid, turn_deg):
        self.centre = solid["centre"]
        self.half = [s / 2 for s in solid["size"]]
        self.turn = turn_deg
        self.c = math.cos(turn_deg * RAD)
        self.s = math.sin(turn_deg * RAD)

    def world(self, p):
        # As src/walk/geometry.ts turns a vector about y: counter-clockwise seen from above.
        return (self.centre[0] + p[0] * self.c + p[2] * self.s, self.centre[1] + p[1], self.centre[2] - p[0] * self.s + p[2] * self.c)

    def held(self, p, keep=0.0):
        return tuple(clamp(p[a], -self.half[a] + keep, self.half[a] - keep) for a in range(3))

    def stands_out(self):
        """How far the turned box stands out of the box read with no turn, at its farthest."""
        hx, _, hz = self.half
        return max(abs(hx * self.c) + abs(hz * self.s) - hx, abs(hx * self.s) + abs(hz * self.c) - hz, 0.0)


def turn_within(solid, most, step):
    """The layout's turn of a thing, lessened toward 0 by steps until its turned box stands out no farther than `most`."""
    turn = float(solid.get("turn_y_deg") or 0)
    sign = 1 if turn >= 0 else -1
    while abs(turn) > 0 and Box(solid, turn).stands_out() > most:
        turn = sign * max(0.0, abs(turn) - step)
    return turn


def blender_of(p):
    # The layout's (x, y up, z) as Blender's (x, -z, z up): the exporter writes +y up again.
    return (p[0], -p[2], p[1])


def uv_of(p, n):
    # Metres of the world, on the plane the face looks along most.
    a = max(range(3), key=lambda k: abs(n[k]))
    return ((p[2], p[1]) if a == 0 else (p[0], p[2]) if a == 1 else (p[0], p[1]))


def make_object(name, material, points, faces, masks, closed=True, along=None):
    """A mesh of points in the world's frame, with the look's masks at its points and, where `along` is given, the way
    the wood runs at each point (the look's grain: the attribute `_ALONG`, a line of length 1 in the file's own space,
    its y up, as the file's other rows stand); returns the object and its triangles."""
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([blender_of(p) for p in points], [], faces)
    mesh.update()
    if closed:
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()
    normals = [(v.normal[0], v.normal[2], -v.normal[1]) for v in mesh.vertices]
    uv = mesh.uv_layers.new(name="UVMap")
    for loop in mesh.loops:
        uv.data[loop.index].uv = uv_of(points[loop.vertex_index], normals[loop.vertex_index])
    colour = mesh.color_attributes.new(name="Color", type="FLOAT_COLOR", domain="POINT")
    for i, m in enumerate(masks):
        colour.data[i].color = (clamp(m[0], 0, 1), clamp(m[1], 0, 1), clamp(m[2], 0, 1), 1.0)
    mesh.color_attributes.active_color = colour
    mesh.color_attributes.render_color_index = 0
    if along is not None:
        run = mesh.attributes.new("_ALONG", "FLOAT_VECTOR", "POINT")
        for i, a in enumerate(along):
            run.data[i].vector = a
    mat = bpy.data.materials.get(material) or bpy.data.materials.new(material)
    mesh.materials.append(mat)
    ob = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(ob)
    mesh.calc_loop_triangles()
    return ob, len(mesh.loop_triangles)


def export(obs, path):
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.export_scene.gltf(
        filepath=path, export_format="GLB", use_selection=True, export_yup=True,
        export_tangents=False,  # no TANGENT: a second run then gives the same bytes (MEASURED: with it, two bytes of the head differ from run to run)
        export_vertex_color="ACTIVE", export_all_vertex_colors=False, export_apply=True, export_attributes=True,
        export_draco_mesh_compression_enable=False, export_animations=False, export_cameras=False, export_lights=False,
    )


# ---------------------------------------------------------------------------------------------------------------
# The sunken head.

def head(part, solid, d, tier, rng, most, step):
    turn = turn_within(solid, most, step)
    box = Box(solid, turn)
    hx, hy, hz = box.half
    a, b, c = hx * d["fill"], hy * d["fill"], hz * d["fill"]
    crown = d["crownAlong"]
    pits = []
    for _ in range(d["pits"][tier]):
        z = rng.uniform(-1, 1)
        t = rng.uniform(0, 2 * math.pi)
        r = math.sqrt(max(0.0, 1 - z * z))
        pits.append(((r * math.cos(t), r * math.sin(t), z), rng.uniform(*d["pitRadiusM"]), rng.uniform(*d["pitDepthM"])))
    holds_pits = d["subdivisions"][tier] >= 6
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=d["subdivisions"][tier], radius=1.0)
    bm.verts.ensure_lookup_table()
    bm.verts.index_update()
    roll_c, roll_s = math.cos(d["faceUpDeg"] * RAD), math.sin(d["faceUpDeg"] * RAD)
    local, masks = [], []
    for v in bm.verts:
        du, dv, df = v.co.x, v.co.y, v.co.z  # along the head from foot (-1) to crown (1); from ear to ear; from back to face
        n = d["squareAtFoot"] + (d["squareAtCrown"] - d["squareAtFoot"]) * smooth(-0.9, 0.5, du)
        k = (abs(du) ** n + abs(dv) ** n + abs(df) ** n) ** (-1.0 / n)
        U, V, F = du * k, dv * k, df * k
        out = Vector((U / a, V / b, F / c)).normalized()
        front = smooth(0.15, 0.6, F)
        side = 1 - smooth(0.55, 0.9, abs(V))
        rise = 0.0
        rise += d["browOutM"] * bell(U, 0.22, 0.07) * front * side
        socket = bell(U, 0.08, 0.09) * bell(abs(V), 0.42, 0.2) * front
        rise -= d["socketInM"] * socket
        rise += d["lidOutM"] * bell(U, 0.08, 0.045) * bell(abs(V), 0.42, 0.13) * front
        nose = (clamp((0.24 - U) / 0.32, 0, 1) if U >= -0.1 else bell(U, -0.1, 0.04)) * bell(V, 0, 0.16)
        rise += d["noseOutM"] * nose * front
        mouth = bell(U, -0.3, 0.03) * (1 - smooth(0.3, 0.5, abs(V))) * front
        rise += d["lipOutM"] * bell(U, -0.3, 0.1) * bell(V, 0, 0.5) * front - d["mouthInM"] * mouth
        rise += d["chinOutM"] * bell(U, -0.52, 0.1) * bell(V, 0, 0.4) * front
        rise += d["bandOutM"] * smooth(0.4, 0.44, U) * (1 - smooth(0.58, 0.62, U))
        rise += d["earOutM"] * bell(U, -0.05, 0.28) * bell(F, -0.05, 0.2) * smooth(0.75, 0.95, abs(V))
        p0 = (U * a, V * b, F * c)
        rise += d["wearM"] * wave(p0, 3.1) + d["wearFineM"] * wave(p0, 17.0)
        rise += d["footBreakM"] * smooth(-0.6, -0.95, U) * wave(p0, 9.0)
        pit = 0.0
        for (px, py, pz), pr, pd in pits:
            dot = du * px + dv * py + df * pz
            if dot < 0.9:
                continue
            reach = math.acos(clamp(dot, -1, 1)) * (a + b + c) / 3
            if reach < pr:
                pit = max(pit, pd * (1 - (reach / pr) ** 2))
        if holds_pits:
            rise -= pit
        q = (p0[0] + out.x * rise, p0[1] + out.y * rise, p0[2] + out.z * rise)
        # Onto its side: the head's length along the box's own x, its ears up and down, its face along +z, rolled a little up.
        lx, ly, lz = crown * q[0], q[1], q[2]
        ly, lz = ly * roll_c + lz * roll_s, -ly * roll_s + lz * roll_c
        local.append([lx, ly, lz])
        up = clamp(out.y * roll_c + out.z * roll_s, 0, 1)
        moss = clamp(0.3 + 0.35 * wave(p0, 2.3) + 0.35 * up, 0.1, 1)
        open_ = clamp(1 - pit / d["pitDepthM"][1] * 0.8 - 0.6 * socket - 0.5 * mouth, 0.15, 1)
        masks.append((moss, 1.0, open_))
    # Into the box whole: made smaller by one share where the carving passes the box, set at the middle of the box's
    # plan, its lowest point on the box's foot, which is the pool's floor. Nothing is cut flat at a face of the box.
    lows = [min(p[k] for p in local) for k in range(3)]
    highs = [max(p[k] for p in local) for k in range(3)]
    share = min(1.0, *((2 * box.half[k] - 0.002) / (highs[k] - lows[k]) for k in range(3)))
    for p in local:
        p[0] = (p[0] - (lows[0] + highs[0]) / 2) * share
        p[1] = (p[1] - lows[1]) * share - hy + 0.001
        p[2] = (p[2] - (lows[2] + highs[2]) / 2) * share
    points = [box.world(box.held(p)) for p in local]
    faces = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    stone, stone_tris = make_object(f"{part}:{d['material']}", d["material"], points, faces, masks)
    # The weeds: blades on the pool's floor round the head.
    wp, wf, wm = [], [], []
    rungs = d["weedRungs"][tier]
    for _ in range(d["weeds"][tier]):
        t = rng.uniform(0, 2 * math.pi)
        r = rng.uniform(0.92, 1.04)
        foot = box.held((math.cos(t) * hx * r, -hy, math.sin(t) * hz * r), 0.03)
        tall = rng.uniform(*d["weedHeightM"])
        lean_t = rng.uniform(0, 2 * math.pi)
        lean = rng.uniform(0.15, 0.5) * tall
        across = (math.cos(lean_t + math.pi / 2), math.sin(lean_t + math.pi / 2))
        first = len(wp)
        for j in range(rungs + 1):
            s = j / rungs
            mid = (foot[0] + math.cos(lean_t) * lean * s * s, -hy + tall * s, foot[2] + math.sin(lean_t) * lean * s * s)
            if j == rungs:
                wp.append(box.world(box.held(mid, 0.005)))
                wm.append((0.0, 0.0, 1.0))
            else:
                w = d["weedWidthM"] / 2 * (1 - s) ** 0.7
                for sgn in (-1, 1):
                    wp.append(box.world(box.held((mid[0] + sgn * across[0] * w, mid[1], mid[2] + sgn * across[1] * w), 0.005)))
                    wm.append((0.0, 0.0, 1.0))
        for j in range(rungs - 1):
            i = first + 2 * j
            wf.append([i, i + 1, i + 3, i + 2])
        i = first + 2 * (rungs - 1)
        wf.append([i, i + 1, i + 2])
    weeds, weed_tris = make_object(f"{part}:{d['weedMaterial']}", d["weedMaterial"], wp, wf, wm, closed=False)
    return [stone, weeds], {"layoutTurnDeg": solid.get("turn_y_deg") or 0, "turnDeg": turn, "share": round(share, 4), "stoneTriangles": stone_tris, "pits": len(pits), "pitsCut": holds_pits, "weeds": d["weeds"][tier], "weedTriangles": weed_tris}


# ---------------------------------------------------------------------------------------------------------------
# The sunken plank.

def plank(part, solid, d, tier, rng, most, step):
    turn = turn_within(solid, most, step)
    box = Box(solid, turn)
    hx, hy, hz = box.half
    nx, nz = d["along"][tier], d["across"][tier]
    # The broken end: how far short of the box's end the board stops, at each place across its width.
    short = [rng.uniform(0, d["breakM"]) for _ in range(nz + 1)]
    # One section: the upper face from one long edge to the other, then the lower face back.
    ring = [(k / nz, 1) for k in range(nz + 1)] + [(k / nz, -1) for k in range(nz, -1, -1)]
    points, masks = [], []
    for i in range(nx + 1):
        t = i / nx
        for w, face in ring:
            k = w * nz
            k0 = min(int(k), nz - 1)
            end = short[k0] + (short[k0 + 1] - short[k0]) * (k - k0)
            lx = -hx + t * (2 * hx - end)
            lz = -hz + w * 2 * hz
            edge = 1 - smooth(0, 0.18, min(w, 1 - w))
            groove = 0.5 + 0.5 * math.sin(w * math.pi * 2 * 5.5 + 1.3 * wave((lx, 0, lz), 1.7))
            thin = hy - d["edgeM"] * edge - (d["grooveM"] * groove if face > 0 else 0.0) - 0.4 * hy * smooth(0.85, 1.0, t) * rng.uniform(0.2, 1)
            ly = face * max(thin, 0.004)
            ly += -d["sagM"] * math.sin(math.pi * t) + d["twistM"] * (2 * w - 1) * (t - 0.5) * 2
            lz *= 1 - (d["edgeM"] / hz) * (0.5 + 0.5 * wave((lx, 3.0, lz), 2.9))
            p = box.held((lx, ly, lz))
            points.append(box.world(p))
            moss = clamp(0.55 + 0.4 * wave((lx, ly, lz), 3.7) + (0.15 if face > 0 else -0.2), 0, 1)
            masks.append((moss, 0.85, clamp(1 - 0.5 * groove * (1 if face > 0 else 0.3) - 0.2 * edge, 0.35, 1)))
    m = len(ring)
    faces = []
    for i in range(nx):
        for j in range(m):
            p, q = i * m + j, i * m + (j + 1) % m
            faces.append([p, q, q + m, p + m])
    for i, at in ((0, -hx), (nx, None)):
        ring_points = [points[i * m + j] for j in range(m)]
        mid = tuple(sum(p[a] for p in ring_points) / m for a in range(3))
        points.append(mid)
        masks.append((0.4, 0.85, 0.45))
        centre = len(points) - 1
        for j in range(m):
            faces.append([i * m + j, i * m + (j + 1) % m, centre])
    ob, tris = make_object(f"{part}:{d['material']}", d["material"], points, faces, masks, along=[(box.c, 0.0, -box.s)] * len(points))
    return [ob], {"layoutTurnDeg": solid.get("turn_y_deg") or 0, "turnDeg": turn, "along": nx, "across": nz, "longestSplinterM": round(max(short), 4)}


# ---------------------------------------------------------------------------------------------------------------
# The pale roots.

def tube(points, masks, faces, runs, line, radii, sides, box):
    """A root along a line of the box's own frame: a ring of points at each place of the line, a point at each end."""
    first = len(points)
    ends = []
    for i, (p, r) in enumerate(zip(line, radii)):
        a = Vector(line[max(i - 1, 0)])
        b = Vector(line[min(i + 1, len(line) - 1)])
        along = (b - a).normalized()
        n1 = along.cross(Vector((0, 1, 0)))
        n1 = n1.normalized() if n1.length > 1e-6 else Vector((1, 0, 0))
        n2 = n1.cross(along).normalized()
        run = (along.x * box.c + along.z * box.s, along.y, -along.x * box.s + along.z * box.c)
        if i in (0, len(line) - 1):
            ends.append(run)
        for s in range(sides):
            t = 2 * math.pi * s / sides
            q = Vector(p) + (n1 * math.cos(t) + n2 * math.sin(t)) * r
            held = box.held((q.x, q.y, q.z))
            points.append(box.world(held))
            masks.append((0.0, 0.0, clamp(0.8 + 0.2 * wave(held, 6.0) - 0.25 * max(0.0, -math.sin(t)), 0.4, 1)))
            runs.append(run)
    for i in range(len(line) - 1):
        for s in range(sides):
            p, q = first + i * sides + s, first + i * sides + (s + 1) % sides
            faces.append([p, q, q + sides, p + sides])
    for (i, end), run in zip(((0, line[0]), (len(line) - 1, line[-1])), ends):
        points.append(box.world(box.held(end)))
        masks.append((0.0, 0.0, 0.8))
        runs.append(run)
        tip = len(points) - 1
        for s in range(sides):
            faces.append([first + i * sides + s, first + i * sides + (s + 1) % sides, tip])


def roots(part, solid, d, tier, rng, most, step):
    turn = turn_within(solid, most, step)
    box = Box(solid, turn)
    hx, hy, hz = box.half
    sides, piece = d["sides"][tier], d["stepM"][tier]
    points, masks, faces, runs = [], [], [], []
    lines = []
    for n in range(d["strands"]):
        r0 = rng.uniform(*d["strandRadiusM"])
        x0 = -hx + (n + 0.5) * 2 * hx / d["strands"] + rng.uniform(-0.04, 0.04)
        z0, z1 = -hz + rng.uniform(0.02, 0.25), hz - rng.uniform(0.02, 0.5)
        f1, f2, ph1, ph2 = rng.uniform(0.6, 1.3), rng.uniform(1.7, 2.9), rng.uniform(0, 6.28), rng.uniform(0, 6.28)
        over, over_at = rng.uniform(0, 1) < 0.5, rng.uniform(0.25, 0.75)
        count = max(4, int(round((z1 - z0) / piece)))
        line, radii = [], []
        for i in range(count + 1):
            t = i / count
            r = (r0 + (d["strandTipM"] - r0) * t ** 1.3) * (1 + d["knotShare"] * wave((x0, t * 7.0, n * 3.3), 1.0))
            x = x0 + d["meanderM"] * (0.7 * math.sin(2 * math.pi * f1 * t + ph1) + 0.3 * math.sin(2 * math.pi * f2 * t + ph2))
            x = clamp(x, -hx + r, hx - r)
            # On the floor; where one root climbs over its neighbour it rises as far as the box lets it.
            y = -hy + r * 0.85 + (bell(t, over_at, 0.08) * max(0.0, 2 * hy - 2 * r - 0.005) if over else 0.0)
            line.append((x, clamp(y, -hy + r * 0.6, hy - r), z0 + (z1 - z0) * t))
            radii.append(r)
        tube(points, masks, faces, runs, line, radii, sides, box)
        lines.append(line)
    for n in range(d["branches"]):
        parent = lines[rng.randrange(len(lines))]
        start = parent[rng.randrange(1, max(2, len(parent) - 2))]
        r0 = rng.uniform(*d["branchRadiusM"])
        length = rng.uniform(*d["branchLengthM"])
        heading = rng.choice((-1, 1)) * rng.uniform(25, 70) * RAD
        bend = rng.uniform(-0.9, 0.9)
        count = max(3, int(round(length / piece)))
        line, radii = [], []
        x, z = start[0], start[2]
        for i in range(count + 1):
            t = i / count
            r = r0 + (d["branchTipM"] - r0) * t
            line.append((clamp(x, -hx + r, hx - r), -hy + r * 0.85, clamp(z, -hz + r, hz - r)))
            radii.append(r)
            ang = heading + bend * t
            x += math.sin(ang) * length / count
            z += math.cos(ang) * length / count
        tube(points, masks, faces, runs, line, radii, sides, box)
    ob, tris = make_object(f"{part}:{d['material']}", d["material"], points, faces, masks, along=runs)
    return [ob], {"layoutTurnDeg": solid.get("turn_y_deg") or 0, "turnDeg": turn, "strands": d["strands"], "branches": d["branches"], "sides": sides}


MAKERS = {"Sunken head, pitted, on its side": head, "Sunken plank": plank, "Pale roots on the floor under the water": roots}


def part_of(unit, name):
    # As src/scenes/area.ts names a part: the unit, a dot, the name in small letters with every run of other signs a dash.
    out, dash = [], False
    for ch in name.lower():
        if ch.isascii() and ch.isalnum():
            out.append(ch)
            dash = False
        elif out and not dash:
            out.append("-")
            dash = True
    return f"{unit}.{''.join(out).strip('-')}"


def main():
    arg = arguments()
    repo, tier = arg["repo"], arg["tier"]
    out = os.path.join(arg["out"] if os.path.isabs(arg["out"]) else os.path.join(repo, arg["out"]), tier)
    os.makedirs(out, exist_ok=True)
    data = json.load(open(os.path.join(repo, "pipeline/blender/flooded/sunken.json")))
    layout = json.load(open(os.path.join(repo, "world/layout.json")))
    seed = json.load(open(os.path.join(repo, "config/showcase.json")))["seed"]
    area = next(a for a in layout["areas"] if str(a["id"]) == data["area"])
    record = {"unit": data["unit"], "tier": tier, "seed": seed, "blender": bpy.app.version_string, "parts": []}
    for name, d in data["things"].items():
        bpy.ops.wm.read_factory_settings(use_empty=True)
        solid = next(s for s in area["solids"] if s["name"] == name)
        part = part_of(data["unit"], name)
        rng = random.Random(f"{seed}:{part}")
        obs, facts = MAKERS[name](part, solid, d, tier, rng, data["standsOutMostM"], data["turnStepDeg"])
        path = os.path.join(out, d["file"])
        tris = 0
        for o in obs:
            o.data.calc_loop_triangles()
            tris += len(o.data.loop_triangles)
        export(obs, path)
        raw = open(path, "rb").read()
        record["parts"].append({"part": part, "thing": name, "file": d["file"], "materials": [o.data.materials[0].name for o in obs], "triangles": tris, "bytes": len(raw), "sha256": hashlib.sha256(raw).hexdigest(), "facts": facts})
        print(f"SUNKEN {tier} {d['file']} triangles {tris} bytes {len(raw)}")
    json.dump(record, open(os.path.join(out, "record.json"), "w"), indent=1)


main()
