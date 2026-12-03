"""A working look beside the sheet at the same height, unmarked: the sheet's
crop on the left, the look on the right, scaled so that the stone from its
foot to its top stands as tall in both. Reads the sheet's rows from head.json
(measured by measure_sheet.py) and finds the head's rows in the look by its
pixels. Draws nothing on either picture."""
import json
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))


def main():
    look_path, out_path = sys.argv[1], sys.argv[2]
    with open(os.path.join(HERE, "head.json")) as f:
        head = json.load(f)
    with open(os.path.join(REPO, "config", "showcase.json")) as f:
        cfg = json.load(f)
    sheet = Image.open(os.path.join(REPO, cfg["keys"][head["sheetKey"]]["file"])).convert("RGB")
    rows = head["measured"]["rows"]
    top, foot = rows["stoneTop"], rows["chinFoot"]
    pad = head["sheet"]["pairPadRows"]["v"]
    cols = head["sheet"]["pairCols"]["v"]
    crop = sheet.crop((cols[0], max(0, top - pad), cols[1], min(sheet.height, foot + pad)))
    look = Image.open(look_path).convert("RGB")
    a = np.asarray(look).astype(np.int32)
    bg = a[0, 0]
    on = (np.abs(a - bg).sum(axis=2) > head["sheet"]["pairOffGround"]["v"])
    r = np.nonzero(on.any(axis=1))[0]
    c = np.nonzero(on.any(axis=0))[0]
    ltop, lfoot = int(r[0]), int(r[-1])
    side = look_path + ".json"  # the stone's own rows, written by the bake beside the look
    if os.path.exists(side):
        with open(side) as f:
            rows_of = json.load(f)
        ltop, lfoot = rows_of["topRow"], rows_of["footRow"]
    scale = (foot - top) / float(lfoot - ltop)
    look = look.resize((int(round(look.width * scale)), int(round(look.height * scale))), Image.LANCZOS)
    y0 = int(round(ltop * scale)) - (top - max(0, top - pad))
    mid = int(round((c[0] + c[-1]) / 2 * scale))
    half = crop.width // 2
    piece = Image.new("RGB", (crop.width, crop.height), tuple(int(v) for v in bg))
    piece.paste(look, (half - mid, -y0))
    pair = Image.new("RGB", (crop.width * 2, crop.height))
    pair.paste(crop, (0, 0))
    pair.paste(piece, (crop.width, 0))
    limit = head["sheet"]["pairMaxSide"]["v"]
    if max(pair.size) > limit:
        s = limit / max(pair.size)
        pair = pair.resize((int(pair.width * s), int(pair.height * s)), Image.LANCZOS)
    pair.save(out_path, quality=88)
    print("PAIR %s %dx%d, look rows %d to %d scaled by %.3f" % (out_path, pair.width, pair.height, ltop, lfoot, scale))


main()
