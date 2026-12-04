"""Measures the outline of the made model of the sample head by code, to hold it
beside the sheet's: the width of the stone, and of the stone with its roots, over
the rows of the face that measure_sheet.py reads on the sheet (sheet.widthRows),
over the stone's height, seen from a view turned about the upright axis by each
turn of sheet.outlineTurnsDeg. No picture is opened and no mark is drawn: the
points of the file are read. The sheet's own number is measured.sheetWidthOverHeight.
Run from the repo's root: python3 pipeline/blender/causeway/sample/measure_outline.py [file.glb]"""
import json
import os
import struct
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))


def points(path):
    """The points of each mesh of a .glb, by the mesh's name, in the file's order."""
    with open(path, "rb") as f:
        b = f.read()
    n = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + n])
    body = b[20 + n + 8:]
    out = {}
    for m in j["meshes"]:
        a = j["accessors"][m["primitives"][0]["attributes"]["POSITION"]]
        v = j["bufferViews"][a["bufferView"]]
        off = v.get("byteOffset", 0) + a.get("byteOffset", 0)
        step = v.get("byteStride") or 3 * 4
        raw = np.frombuffer(body, np.uint8, step * a["count"], off).reshape(a["count"], step)[:, :3 * 4]
        out[m["name"]] = np.frombuffer(raw.tobytes(), np.float32).reshape(a["count"], 3).astype(np.float64)
    return out


def main(path=None):
    with open(os.path.join(HERE, "head.json")) as f:
        data = json.load(f)
    if path is None:  # the heaviest tier's file, as the config names it (the unit is the folder this script lies under)
        with open(os.path.join(ROOT, "config", "showcase.json")) as f:
            path = os.path.join(ROOT, json.load(f)["units"][os.path.basename(os.path.dirname(HERE))]["build"]["sampleHead"]["file"])
    meshes = list(points(path).values())
    stone, wood = meshes[0], meshes[1:]  # the order the bake writes them: the stone, then the trunk and roots
    tall = stone[:, 1].max()
    rows, found, span = data["sheet"]["widthRows"]["v"], data["measured"]["rows"], data["measured"]["spanRows"]
    low, high = (found["chinFoot"] - rows[1]) / span, (found["chinFoot"] - rows[0]) / span
    slices = data["sheet"]["outlineSlices"]["v"]
    both = np.vstack([stone] + [p[p[:, 1] > 0] for p in wood])

    def share(pts, deg):
        t = np.radians(deg)
        x = pts[:, 0] * np.cos(t) - pts[:, 2] * np.sin(t)  # the eye stands before the face and goes round to the head's own left
        z = pts[:, 1] / tall
        widths = []
        for i in range(slices):
            a = low + (high - low) * i / slices
            q = (z >= a) & (z < a + (high - low) / slices)
            if q.any():
                widths.append(x[q].max() - x[q].min())
        return float(np.median(widths)) / tall

    out = {"stoneTallM": round(float(tall), 4), "stoneWideM": round(float(stone[:, 0].max() - stone[:, 0].min()), 4), "sheet": data["measured"]["sheetWidthOverHeight"]["v"], "turns": []}
    for deg in data["sheet"]["outlineTurnsDeg"]["v"]:
        out["turns"].append({"deg": deg, "stone": round(share(stone, deg), 4), "stoneAndRoots": round(share(both, deg), 4)})
    return out


if __name__ == "__main__":
    m = main(sys.argv[1] if len(sys.argv) > 1 else None)
    print("MEASURED the stone: %.3f m tall, %.3f m wide (%.3f of its height, straight on, ears and all)" % (m["stoneTallM"], m["stoneWideM"], m["stoneWideM"] / m["stoneTallM"]))
    print("MEASURED on the sheet (stone and roots, three quarters on): %.4f" % m["sheet"])
    for t in m["turns"]:
        print("MEASURED the mesh turned %2d degrees: stone %.3f, stone and roots %.3f" % (t["deg"], t["stone"], t["stoneAndRoots"]))
