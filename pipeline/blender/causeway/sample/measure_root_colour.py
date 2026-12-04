"""Measures the colour of the bark of the roots on the sample head's sheet by code: pixels read,
no mark drawn. Reads the sheet that keys.<sheetKey> of the config names and the two windows of
head.json (sheet.rootWindow, sheet.stoneWindow), and prints the median colour of each as linear
light, how many times brighter the root is than the stone, and the stand-by colour of the roots
that keeps that ratio to the stand-by colour of the stone (numbers.fileStoneColour).
Run from the repo's root: python3 pipeline/blender/causeway/sample/measure_root_colour.py"""
import json
import os

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
LUM = np.array([0.2126, 0.7152, 0.0722])


def linear(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def main():
    with open(os.path.join(HERE, "head.json")) as f:
        data = json.load(f)
    with open(os.path.join(ROOT, "config", "showcase.json")) as f:
        cfg = json.load(f)
    img = Image.open(os.path.join(ROOT, cfg["keys"][data["sheetKey"]]["file"])).convert("RGB")
    a = np.asarray(img).astype(np.float64) / 255.0
    found = {}
    for name in ("rootWindow", "stoneWindow"):
        x0, x1, y0, y1 = data["sheet"][name]["v"]
        found[name] = linear(np.median(a[y0:y1, x0:x1].reshape(-1, 3), axis=0))
    ratio = float(found["rootWindow"] @ LUM) / float(found["stoneWindow"] @ LUM)
    stone = np.array(data["numbers"]["fileStoneColour"]["v"])
    root = found["rootWindow"] * (ratio * float(stone @ LUM) / float(found["rootWindow"] @ LUM))
    out = {
        "root": [round(float(v), 3) for v in found["rootWindow"]],
        "stone": [round(float(v), 3) for v in found["stoneWindow"]],
        "rootOverStone": round(ratio, 2),
        "fileRootColour": [round(float(v), 3) for v in root],
    }
    print(json.dumps(out))
    return out


if __name__ == "__main__":
    main()
