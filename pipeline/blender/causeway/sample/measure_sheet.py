"""Measures the sample head's proportions on its sheet by code: pixels read,
no mark drawn. Reads the sheet that keys.<sheetKey> of the config names, the
strips and windows of head.json (sheet), and writes the block `measured`
into head.json. Run from the repo's root: python3 pipeline/blender/causeway/sample/measure_sheet.py"""
import json
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))


def smooth(p, s):
    k = np.exp(-0.5 * (np.arange(-3 * s, 3 * s + 1) / s) ** 2)
    k /= k.sum()
    return np.convolve(np.pad(p, 3 * s, mode="edge"), k, "valid")


def main(write=True, data_path=None, sheet_path=None):
    data_path = data_path or os.path.join(HERE, "head.json")
    with open(data_path) as f:
        data = json.load(f)
    with open(os.path.join(ROOT, "config", "showcase.json")) as f:
        cfg = json.load(f)
    key = cfg["keys"][data["sheetKey"]]
    img = Image.open(sheet_path or os.path.join(ROOT, key["file"])).convert("RGB")
    a = np.asarray(img).astype(np.float32) / 255.0
    lum = a @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    sh = data["sheet"]
    s = sh["smoothRows"]["v"]
    found = {}
    for name, w in sh["windows"].items():
        x0, x1 = sh["strips"][w["strip"]]["v"]
        p = smooth(np.median(lum[:, x0:x1], axis=1), s)
        r0, r1 = w["rows"]
        if w["find"] == "darkest":
            row = r0 + int(np.argmin(p[r0:r1]))
        elif w["find"] == "darkening":  # the row where the strip darkens fastest going down: an edge that casts a shadow below it
            row = r0 + int(np.argmin(np.gradient(p)[r0:r1]))
        elif w["find"] == "lightening":  # the row where it lightens fastest going down: the lit top of a ledge under a shadow
            row = r0 + int(np.argmax(np.gradient(p)[r0:r1]))
        else:
            raise SystemExit("unknown find: " + w["find"])
        found[name] = row
    top, foot = found["stoneTop"], found["chinFoot"]
    span = float(foot - top)
    measured = {
        "note": "MEASURED on the sheet by code (measure_sheet.py), %d x %d pixels. A row is found in a window of a strip of the sheet (sheet.windows: the strip and the window are STATED by eye, the row in it is found by code: the darkest row, or the row of the fastest darkening or lightening, of the strip's median brightness smoothed over sheet.smoothRows rows). A height is (chinFoot - row) / (chinFoot - stoneTop). The sheet's camera looks a little down and from the side; no correction is made for that (STATED)." % (img.size[0], img.size[1]),
        "rows": found,
        "spanRows": span,
    }
    for name, row in found.items():
        if name in ("stoneTop", "chinFoot"):
            continue
        measured[name + "Z"] = {"v": round((foot - row) / span, 4), "row": row, "how": sh["windows"][name]["how"]}
    # the head as the sheet draws it, widest row of the face against its height
    mask_rows = sh["widthRows"]["v"]
    bgl = np.median(a[:, : sh["edgeCols"]["v"], :], axis=1)
    bgr = np.median(a[:, -sh["edgeCols"]["v"]:, :], axis=1)
    x = np.linspace(0, 1, a.shape[1])[None, :, None]
    diff = np.abs(a - (bgl[:, None, :] * (1 - x) + bgr[:, None, :] * x)).max(2) > sh["offFog"]["v"]
    widths = []
    for r in range(mask_rows[0], mask_rows[1]):
        xs = np.nonzero(diff[r])[0]
        widths.append(int(xs.max() - xs.min()))
    measured["sheetWidthOverHeight"] = {"v": round(float(np.median(widths)) / span, 4), "how": "The median width of what is not fog (stone and roots) over the rows sheet.widthRows, over the stone's height in rows. Seen from the sheet's camera, three quarters on, so it is wider than the face alone. Not used for the shape: the layout's box gives the size."}
    data["measured"] = measured
    if write:
        with open(data_path, "w") as f:
            json.dump(data, f, indent=1)
            f.write("\n")
    return measured


if __name__ == "__main__":
    m = main(write="--check" not in sys.argv)
    for k, v in m.items():
        if isinstance(v, dict) and "v" in v:
            print("MEASURED %-22s %s%s" % (k, v["v"], "  (row %d)" % v["row"] if "row" in v else ""))
    print("MEASURED rows", m["rows"])
