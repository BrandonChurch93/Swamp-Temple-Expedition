"""Makes the low mound of silt and broken stone that a fallen head of the unit before this one on the route
rests on (the lead's note n3010 of Dec 5, 2026, point 3: the head lifted, and resting on something laid on the
bed under it). One file for every tier: a heap of silt with a flat top, inside the plan of the head's box of
world/layout.json and a little about it, and a few broken stones sunk into its slope, all of it under the top
of the heap. Its numbers are the data's `fallenBeforeMound` (head.json); what chance draws comes from the
config's seed and the thing's name. In the file's own axes y is up and the middle of the heap's foot lies at
the origin, on the bed; the scene sets it there, turned as the layout turns the box (src/scenes/causeway/sample/head.ts,
fallenBeforeMound). Run from the root of the repo: python3 mound.py <folder for the records>
Imports nothing of Blender."""
import hashlib
import json
import math
import os
import random
import struct
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
sys.path.insert(0, HERE)
from variants import before, slug  # noqa: E402  the same things, by the same names


def unit3(v):
    n = math.sqrt(sum(c * c for c in v)) or 1.0
    return [c / n for c in v]


def heap(N, half, rng):
    """The silt: rings about the middle, flat to the data's share of the way out, then down to the bed and a little under it."""
    rings, spokes = int(N["rings"]), int(N["spokes"])
    waves = [(k + 2, rng.random() * math.tau, 1.0 / (k + 1)) for k in range(3)]
    total = sum(w[2] for w in waves)

    def edge(a):  # how far out the heap ends that way, as a share of the half sizes: never further than them
        return 1.0 - N["edgeVary"] * 0.5 * (1.0 + sum(w[2] * math.sin(w[0] * a + w[1]) for w in waves) / total)

    def high(t):  # the height at a share t of the way out
        s = min(1.0, max(0.0, (t - N["flatShare"]) / (1.0 - N["flatShare"])))
        return N["highM"] * (1.0 - s * s * (3.0 - 2.0 * s)) - (N["sunkM"] if t >= 1.0 else 0.0)

    pts = [[0.0, high(0.0), 0.0]]
    for i in range(1, rings + 1):
        t = i / rings
        for j in range(spokes):
            a = math.tau * j / spokes
            pts.append([half[0] * t * edge(a) * math.cos(a), high(t), half[1] * t * edge(a) * math.sin(a)])
    tris = []
    at = lambda i, j: 1 + (i - 1) * spokes + j % spokes
    for j in range(spokes):
        tris.append([0, at(1, j + 1), at(1, j)])
        for i in range(1, rings):
            tris.append([at(i, j), at(i, j + 1), at(i + 1, j + 1)])
            tris.append([at(i, j), at(i + 1, j + 1), at(i + 1, j)])
    normals = [[0.0, 0.0, 0.0] for _ in pts]
    for a, b, c in tris:
        u = [pts[b][k] - pts[a][k] for k in range(3)]
        v = [pts[c][k] - pts[a][k] for k in range(3)]
        n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
        for i in (a, b, c):
            for k in range(3):
                normals[i][k] += n[k]
    return pts, [unit3(n) for n in normals], tris, edge, high


def stones(N, half, rng, edge, high):
    """The broken stone: blocks with flat broken faces on the heap's slope, each turned by chance and sunk into the silt where it lies, none higher than the heap's top less the data's margin and none under the heap's rim."""
    pts, normals, tris = [], [], []
    for i in range(int(N["stones"])):
        a = math.tau * (i + rng.random() * 0.8) / N["stones"]
        t = N["stonesAt"][0] + (N["stonesAt"][1] - N["stonesAt"][0]) * rng.random()
        size = [N["stoneM"][0] + (N["stoneM"][1] - N["stoneM"][0]) * rng.random() for _ in range(3)]
        size[1] = min(size[1], size[0], size[2])  # a broken piece lies on its broad side
        turn, tip, roll = rng.random() * math.tau, (rng.random() - 0.5) * N["stoneTipRad"], (rng.random() - 0.5) * N["stoneTipRad"]
        cx, cz = half[0] * t * edge(a) * math.cos(a), half[1] * t * edge(a) * math.sin(a)

        def turned(v):
            x, y, z = v
            y, z = y * math.cos(tip) - z * math.sin(tip), y * math.sin(tip) + z * math.cos(tip)
            x, y = x * math.cos(roll) - y * math.sin(roll), x * math.sin(roll) + y * math.cos(roll)
            return [x * math.cos(turn) + z * math.sin(turn), y, -x * math.sin(turn) + z * math.cos(turn)]

        corners = [turned([sx * size[0] / 2, sy * size[1] / 2, sz * size[2] / 2]) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
        top, bottom = max(c[1] for c in corners), min(c[1] for c in corners)
        sink = N["stoneSunk"][0] + (N["stoneSunk"][1] - N["stoneSunk"][0]) * rng.random()  # the share of its height that lies in the silt
        cy = high(t) - sink * (top - bottom) - bottom
        cy = max(cy, -N["sunkM"] - bottom)  # none under the heap's rim
        cy = min(cy, N["highM"] - N["stoneUnderTopM"] - top)  # its highest corner under the heap's top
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


def glb(meshes, generator="mound.py"):
    """A .glb in the agreed form: a material name a mesh; places, normals, the places as tiles of a metre, and the point colours (moss in the red, wet in the green, the hollow measure in the blue); `generator`: the script that makes it (bed.py makes its file by these lines)."""
    j = {"asset": {"generator": generator, "version": "2.0"}, "scene": 0, "scenes": [{"name": "Scene", "nodes": list(range(len(meshes)))}], "nodes": [], "materials": [], "meshes": [], "accessors": [], "bufferViews": [], "buffers": []}
    blob = bytearray()

    def view(data, target):
        while len(blob) % 4:
            blob.append(0)
        j["bufferViews"].append({"buffer": 0, "byteOffset": len(blob), "byteLength": len(data), "target": target})
        blob.extend(data)
        return len(j["bufferViews"]) - 1

    for k, (name, material, pts, normals, tris, colour) in enumerate(meshes):
        first = len(j["accessors"])
        j["accessors"].append({"bufferView": view(b"".join(struct.pack("<3f", *p) for p in pts), 34962), "componentType": 5126, "count": len(pts), "type": "VEC3", "min": [min(struct.unpack("<f", struct.pack("<f", p[i]))[0] for p in pts) for i in range(3)], "max": [max(struct.unpack("<f", struct.pack("<f", p[i]))[0] for p in pts) for i in range(3)]})
        j["accessors"].append({"bufferView": view(b"".join(struct.pack("<3f", *n) for n in normals), 34962), "componentType": 5126, "count": len(pts), "type": "VEC3"})
        j["accessors"].append({"bufferView": view(b"".join(struct.pack("<2f", p[0], p[2]) for p in pts), 34962), "componentType": 5126, "count": len(pts), "type": "VEC2"})
        j["accessors"].append({"bufferView": view(struct.pack("<4H", *[round(c * 65535) for c in colour]) * len(pts), 34962), "componentType": 5123, "normalized": True, "count": len(pts), "type": "VEC4"})
        j["accessors"].append({"bufferView": view(b"".join(struct.pack("<3H", *t) for t in tris), 34963), "componentType": 5123, "count": len(tris) * 3, "type": "SCALAR"})
        j["materials"].append({"name": material, "doubleSided": False, "pbrMetallicRoughness": {"metallicFactor": 0, "roughnessFactor": 1}})
        j["meshes"].append({"name": name, "primitives": [{"attributes": {"POSITION": first, "NORMAL": first + 1, "TEXCOORD_0": first + 2, "COLOR_0": first + 3}, "indices": first + 4, "material": k}]})
        j["nodes"].append({"mesh": k, "name": name})
    while len(blob) % 4:
        blob.append(0)
    j["buffers"].append({"byteLength": len(blob)})
    text = json.dumps(j, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    return b"glTF" + struct.pack("<II", 2, 12 + 8 + len(text) + 8 + len(blob)) + struct.pack("<I4s", len(text), b"JSON") + text + struct.pack("<I4s", len(blob), b"BIN\x00") + bytes(blob)


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(ROOT, "config", "showcase.json")) as f:
        config = json.load(f)
    with open(os.path.join(ROOT, "world", "layout.json")) as f:
        layout = json.load(f)
    with open(os.path.join(HERE, "head.json")) as f:
        data = json.load(f)
    unit = os.path.basename(os.path.dirname(HERE))
    N = data["numbers"]["fallenBeforeMound"]["v"]
    lightest = [t for t in config["tiers"] if isinstance(config["tiers"][t], dict)][0]
    folder = os.path.dirname(config["units"][unit]["build"]["models"])
    for s, _ in before(config, layout, unit):
        seed = int(hashlib.sha256((str(config["seed"]) + ":" + s["name"] + ":mound").encode()).hexdigest()[:8], 16)
        rng = random.Random(seed)
        half = [s["size"][0] / 2 + N["outOfBoxM"], s["size"][2] / 2 + N["outOfBoxM"]]
        silt = heap(N, half, rng)
        broken = stones(N, half, rng, silt[3], silt[4])
        wet = [0.0, 1.0, 1.0, 1.0]  # under the water: no moss, wet, open
        meshes = [("mound-silt", data["materials"]["moundSilt"], silt[0], silt[1], silt[2], wet), ("mound-broken-stone", data["materials"]["fallenStone"], broken[0], broken[1], broken[2], wet)]
        b = glb(meshes)
        file = folder + "/" + slug(s["name"]) + "." + N["ending"]
        with open(os.path.join(ROOT, file), "wb") as f:
            f.write(b)
        record = {
            "tier": lightest, "file": file, "bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(), "layoutSolid": s["name"],
            "meshes": [{"material": m[1], "triangles": len(m[4]), "points": len(m[2])} for m in meshes],
            "seed": seed,
            "mound": {"highM": N["highM"], "halfM": [round(h, 4) for h in half], "sunkM": N["sunkM"], "stones": int(N["stones"]),
                      "note": "The mound of silt and broken stone under a fallen head of the unit before this one (mound.py; the lead's note n3010 of Dec 5, 2026, point 3): in the file's own axes y is up and the middle of its foot lies at the origin, on the bed. Its flat top stands highM over the bed, its plan reaches halfM along and across the box of the layout, its rim lies sunkM under the bed's top. One file for every tier. Metres."},
        }
        path = os.path.join(out, "mound." + slug(s["name"]) + ".model.json")
        with open(path, "w") as f:
            json.dump(record, f, indent=1)
        print(path + "\t" + file + "\t" + str(len(b)) + " bytes")


if __name__ == "__main__":
    main()
