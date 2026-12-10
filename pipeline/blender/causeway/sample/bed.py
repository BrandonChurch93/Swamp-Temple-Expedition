"""Makes the bed that lies under the water beside the paved way: the bottom that is seen through the water
(the config's noFloor note: the solid "is drawn, as the bottom that is seen through the water"; the walker
does not walk it). One file for every tier: a sheet of silt over the whole plan of the bed's box of
world/layout.json, which swells and falls a little under the box's top and never over it, which lies exactly
at the box's top beside every thing that stands in the water on it, under each fallen head where the scene
lays it, and along the box's four sides (so that
nothing built on the layout's height hangs over a hollow), with the box's four sides under it; and a few broken
stones sunk into the silt in the open water, each under the box's top. Which thing is a bed is read, never
named: a thing of the unit's area of a floor kind whose top lies under the lowest water's top and whose plan a
water covers. Its numbers are the data's `bed` (head.json); what chance draws comes from the config's seed and
the thing's name. In the file's own axes y is up and the middle of the box's foot lies at the origin; the scene
sets it there (src/scenes/causeway/sample/head.ts, bed). Run from the root of the repo:
python3 bed.py <folder for the records>
Imports nothing of Blender."""
import hashlib
import json
import math
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
sys.path.insert(0, HERE)
from mound import glb, unit3  # noqa: E402  the same form of file, by the same lines
from variants import slug  # noqa: E402  the same names


def top(s):
    return s["centre"][1] + s["size"][1] / 2


def foot(s):
    return s["centre"][1] - s["size"][1] / 2


def plan(s):
    """The half sizes of a box's plan along the layout's x and z, a turned box by the bounds of its turned plan."""
    t = math.radians(s.get("turn_y_deg", 0) or 0)
    c, si = abs(math.cos(t)), abs(math.sin(t))
    return [s["size"][0] / 2 * c + s["size"][2] / 2 * si, s["size"][0] / 2 * si + s["size"][2] / 2 * c]


def over(a, b):
    pa, pb = plan(a), plan(b)
    return abs(a["centre"][0] - b["centre"][0]) < pa[0] + pb[0] and abs(a["centre"][2] - b["centre"][2]) < pa[1] + pb[1]


def beds(config, layout, data, unit):
    """The beds of the unit's area, each with the things that stand in the water on it: a bed is a thing of a
    floor kind whose top lies under the lowest water's top and whose plan a water covers; a thing stands on it
    where its plan lies over the bed's, its top over the bed's top and its foot not over the water's top; and
    with the places where the scene lays the fallen heads among them (laid)."""
    area = [a for a in layout["areas"] if a.get("unit") == unit][0]
    kinds = config["units"][unit]["build"]["kinds"]
    sized = [s for s in area["solids"] if "size" in s]
    waters = [s for s in sized if s["kind"] in kinds["waters"]]
    if not waters:
        return []
    line = min(top(w) for w in waters)
    out = []
    for s in sized:
        if s["kind"] in kinds["floors"] and top(s) < line and any(over(s, w) for w in waters):
            on = [o for o in sized if o is not s and o not in waters and over(s, o) and top(o) > top(s) and foot(o) <= line]
            out.append((s, on, laid(config, area, data, unit, on)))
    return out


def laid(config, area, data, unit, on):
    """Where the scene lays the dressed shape of a fallen head that stands on the bed, off the middle of its box
    (src/scenes/causeway/sample/head.ts, fallenPose: the data's fallenOutM along x, counted outward of the middle of
    the walker's way, and fallenAlongM along z, one number for the side left of the way and one for the right): the
    place in plan and, as its reach, half the diagonal of the box's plan. A fallen head is a thing of the sample
    head's kind that the layout turns (as variants.py reads it)."""
    sample = config["units"][unit]["build"]["sampleHead"]["solid"]
    kind = [s["kind"] for s in area["solids"] if s["name"] == sample][0]
    way = sum(p["p"][0] for p in area["path"]) / len(area["path"])
    out = []
    for o in on:
        if o["kind"] == kind and o.get("turn_y_deg", 0) != 0:
            side = 0 if o["centre"][0] < way else 1
            out.append((o["centre"][0] + (-1 if side == 0 else 1) * data["numbers"]["fallenOutM"]["v"][side], o["centre"][2] + data["numbers"]["fallenAlongM"]["v"][side], math.hypot(o["size"][0] / 2, o["size"][2] / 2)))
    return out


def away(o, x, z):
    """How far a place of the layout lies from a thing's plan, in metres (nothing inside it): the place turned into the thing's own axes."""
    t = math.radians(o.get("turn_y_deg", 0) or 0)
    c, si = math.cos(t), math.sin(t)
    rx, rz = x - o["centre"][0], z - o["centre"][2]
    lx, lz = rx * c - rz * si, rx * si + rz * c
    return math.hypot(max(0.0, abs(lx) - o["size"][0] / 2), max(0.0, abs(lz) - o["size"][2] / 2))


def silt(N, s, on, discs, rng):
    """The sheet: a point every gridM or nearer, its height the box's own less a hollow that slow swells and small ripples draw, none where a thing stands near or the box ends; then the box's four sides down to its foot."""
    if s.get("turn_y_deg", 0):
        raise SystemExit("bed.py: a turned bed is not made: " + s["name"])
    half, tall = [s["size"][0] / 2, s["size"][2] / 2], s["size"][1]
    waves = []
    for count, lengths, weight in ((int(N["swells"]), N["swellM"], 1.0), (int(N["ripples"]), N["rippleM"], N["rippleShare"])):
        for _ in range(count):
            k, a = math.tau / (lengths[0] + (lengths[1] - lengths[0]) * rng.random()), rng.random() * math.tau
            waves.append((k * math.cos(a), k * math.sin(a), rng.random() * math.tau, weight))
    total = sum(w[3] for w in waves)

    def clear(x, z):  # metres to the nearest thing that stands on the bed, to the nearest laid head, or to the box's own side
        wx, wz = x + s["centre"][0], z + s["centre"][2]
        return min([half[0] - abs(x), half[1] - abs(z)] + [away(o, wx, wz) for o in on] + [max(0.0, math.hypot(wx - d[0], wz - d[1]) - d[2]) for d in discs])

    def high(x, z):
        t = min(1.0, max(0.0, (clear(x, z) - N["nearM"]) / (N["farM"] - N["nearM"])))
        hollow = 0.5 * (1.0 + sum(w[3] * math.sin(w[0] * x + w[1] * z + w[2]) for w in waves) / total)
        return tall - N["dipMostM"] * t * t * (3.0 - 2.0 * t) * hollow

    nx, nz = max(1, math.ceil(s["size"][0] / N["gridM"])), max(1, math.ceil(s["size"][2] / N["gridM"]))
    e = N["gridM"] / 2
    pts, normals, tris = [], [], []
    for i in range(nx + 1):
        for j in range(nz + 1):
            x, z = -half[0] + 2 * half[0] * i / nx, -half[1] + 2 * half[1] * j / nz
            pts.append([x, tall if i in (0, nx) or j in (0, nz) else high(x, z), z])
            normals.append(unit3([(high(x - e, z) - high(x + e, z)) / (2 * e), 1.0, (high(x, z - e) - high(x, z + e)) / (2 * e)]))
    at = lambda i, j: i * (nz + 1) + j
    for i in range(nx):
        for j in range(nz):
            tris.append([at(i, j), at(i, j + 1), at(i + 1, j + 1)])
            tris.append([at(i, j), at(i + 1, j + 1), at(i + 1, j)])
    for (ax, az), (bx, bz), n in (((-1, 1), (-1, -1), [-1.0, 0.0, 0.0]), ((1, -1), (1, 1), [1.0, 0.0, 0.0]), ((-1, -1), (1, -1), [0.0, 0.0, -1.0]), ((1, 1), (-1, 1), [0.0, 0.0, 1.0])):
        base = len(pts)
        for x, y, z in ((ax, tall, az), (bx, tall, bz), (bx, 0.0, bz), (ax, 0.0, az)):
            pts.append([x * half[0], y, z * half[1]])
            normals.append(list(n))
        for tri in ([base, base + 1, base + 2], [base, base + 2, base + 3]):
            u = [pts[tri[1]][k] - pts[tri[0]][k] for k in range(3)]
            v = [pts[tri[2]][k] - pts[tri[0]][k] for k in range(3)]
            out = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
            tris.append(tri if sum(out[k] * n[k] for k in range(3)) > 0 else [tri[0], tri[2], tri[1]])
    return pts, normals, tris, clear, high


def broken(N, s, rng, clear, high):
    """The broken stone: blocks with flat broken faces lying on their broad sides in the open water, each turned by chance and sunk into the silt where it lies, its highest corner under the box's top by the data's margin and its lowest not under the box's foot."""
    half, tall = [s["size"][0] / 2, s["size"][2] / 2], s["size"][1]
    spots, tries = [], 0
    while len(spots) < int(N["stones"]):
        tries += 1
        if tries > int(N["stoneTries"]):
            raise SystemExit("bed.py: no room for the stones of " + s["name"])
        x, z = (rng.random() * 2 - 1) * half[0], (rng.random() * 2 - 1) * half[1]
        if clear(x, z) >= N["stoneClearM"] and all(math.hypot(x - a, z - b) >= N["stoneApartM"] for a, b in spots):
            spots.append((x, z))
    pts, normals, tris = [], [], []
    for cx, cz in spots:
        size = [N["stoneM"][0] + (N["stoneM"][1] - N["stoneM"][0]) * rng.random(), N["stoneThickM"][0] + (N["stoneThickM"][1] - N["stoneThickM"][0]) * rng.random(), N["stoneM"][0] + (N["stoneM"][1] - N["stoneM"][0]) * rng.random()]
        turn, tip, roll = rng.random() * math.tau, (rng.random() - 0.5) * N["stoneTipRad"], (rng.random() - 0.5) * N["stoneTipRad"]

        def turned(v):
            x, y, z = v
            y, z = y * math.cos(tip) - z * math.sin(tip), y * math.sin(tip) + z * math.cos(tip)
            x, y = x * math.cos(roll) - y * math.sin(roll), x * math.sin(roll) + y * math.cos(roll)
            return [x * math.cos(turn) + z * math.sin(turn), y, -x * math.sin(turn) + z * math.cos(turn)]

        corners = [turned([sx * size[0] / 2, sy * size[1] / 2, sz * size[2] / 2]) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
        up, down = max(c[1] for c in corners), min(c[1] for c in corners)
        sink = N["stoneSunk"][0] + (N["stoneSunk"][1] - N["stoneSunk"][0]) * rng.random()  # the share of its height that lies in the silt
        cy = high(cx, cz) - sink * (up - down) - down
        cy = min(cy, tall - N["stoneUnderTopM"] - up)  # its highest corner under the box's top
        if cy + down < 0:
            raise SystemExit("bed.py: a stone stands higher than the bed is thick: " + s["name"])
        faces = [([0, 1, 3, 2], [-1, 0, 0]), ([4, 6, 7, 5], [1, 0, 0]), ([0, 4, 5, 1], [0, -1, 0]), ([2, 3, 7, 6], [0, 1, 0]), ([0, 2, 6, 4], [0, 0, -1]), ([1, 5, 7, 3], [0, 0, 1])]
        for quad, n in faces:
            base = len(pts)
            for q in quad:
                pts.append([corners[q][0] + cx, corners[q][1] + cy, corners[q][2] + cz])
                normals.append(turned(n))
            for tri in ([base, base + 1, base + 2], [base, base + 2, base + 3]):  # wound so that the face looks the way its normal does
                u = [pts[tri[1]][k] - pts[tri[0]][k] for k in range(3)]
                v = [pts[tri[2]][k] - pts[tri[0]][k] for k in range(3)]
                out = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
                tris.append(tri if sum(out[k] * normals[base][k] for k in range(3)) > 0 else [tri[0], tri[2], tri[1]])
    return pts, normals, tris


def make(config, layout, data, unit):
    """Each bed of the unit: the thing of the layout, the file's bytes, the file's place from the root of the repo and its record."""
    N = data["numbers"]["bed"]["v"]
    lightest = [t for t in config["tiers"] if isinstance(config["tiers"][t], dict)][0]
    folder = os.path.dirname(config["units"][unit]["build"]["models"])
    made = []
    for s, on, discs in beds(config, layout, data, unit):
        seed = int(hashlib.sha256((str(config["seed"]) + ":" + s["name"] + ":bed").encode()).hexdigest()[:8], 16)
        rng = random.Random(seed)
        sheet = silt(N, s, on, discs, rng)
        stone = broken(N, s, rng, sheet[3], sheet[4])
        wet = [0.0, 1.0, 1.0, 1.0]  # under the water: no moss, wet, open
        meshes = [("bed-silt", data["materials"]["moundSilt"], sheet[0], sheet[1], sheet[2], wet), ("bed-broken-stone", data["materials"]["fallenStone"], stone[0], stone[1], stone[2], wet)]
        b = glb(meshes, os.path.basename(__file__))
        file = folder + "/" + slug(s["name"]) + "." + N["ending"]
        record = {
            "tier": lightest, "file": file, "bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(), "layoutSolid": s["name"],
            "meshes": [{"material": m[1], "triangles": len(m[4]), "points": len(m[2])} for m in meshes],
            "seed": seed,
            "bed": {"tallM": s["size"][1], "halfM": [s["size"][0] / 2, s["size"][2] / 2], "dipMostM": N["dipMostM"], "nearM": N["nearM"], "farM": N["farM"], "flatBeside": len(on), "flatUnder": len(discs), "stones": int(N["stones"]), "stoneUnderTopM": N["stoneUnderTopM"],
                    "note": "The bed under the water beside the paved way (bed.py): in the file's own axes y is up and the middle of the box's foot lies at the origin. A sheet of silt over the whole plan of the layout's box (halfM along x and z), tallM over the foot at its highest and never higher, hollowed by dipMostM at most; it lies at tallM nearer than nearM to each of the flatBeside things that stand in the water on it, to each of the flatUnder places where the scene lays a fallen head off its box, and along the box's four sides, and is free to fall from farM on. The stones lie in the open water, each stoneUnderTopM or more under tallM. One file for every tier. Metres."},
        }
        made.append((s, b, file, record))
    return made


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(ROOT, "config", "showcase.json")) as f:
        config = json.load(f)
    with open(os.path.join(ROOT, "world", "layout.json")) as f:
        layout = json.load(f)
    with open(os.path.join(HERE, "head.json")) as f:
        data = json.load(f)
    for s, b, file, record in make(config, layout, data, os.path.basename(os.path.dirname(HERE))):
        with open(os.path.join(ROOT, file), "wb") as f:
            f.write(b)
        path = os.path.join(out, "bed." + slug(s["name"]) + ".model.json")
        with open(path, "w") as f:
            json.dump(record, f, indent=1)
        print(path + "\t" + file + "\t" + str(len(b)) + " bytes")


if __name__ == "__main__":
    main()
