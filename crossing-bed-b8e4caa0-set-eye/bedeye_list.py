#!/usr/bin/env python3
"""Scratch (n3364): writes the list of inputs for a set eye under the crossing's water, the way hero's proof did
(agent/hero-proof 53c84c9f, proof/README.md): from the preset `crossing` the walker wades along the layout's own
path to a place on the bed, turns toward smaller z and lowers his head under the water. No tracked file is touched:
the list goes into a folder that git ignores.

    python3 bedeye_list.py <out file> [x z] [degrees down] [eye over feet, m]
"""
import json
import math
import sys

out = sys.argv[1]
x, z = (float(sys.argv[2]), float(sys.argv[3])) if len(sys.argv) > 3 else (-0.6, 33.0)
down = float(sys.argv[4]) if len(sys.argv) > 4 else 40.0
low = float(sys.argv[5]) if len(sys.argv) > 5 else 0.6

L = json.load(open("/home/user/workspace/ste-set/world/layout.json"))
EYE = L["eye_height_m"]
HAND_Y = 1.3499999999999999
q = [-math.sin(math.radians(down) / 2), 0.0, 0.0, math.cos(math.radians(down) / 2)]


def tick(y):
    return {"head": {"p": [0, y, 0], "q": q},
            "hands": {"main": {"p": [0.22, HAND_Y, -0.3], "q": [0, 0, 0, 1]}, "other": {"p": [-0.22, HAND_Y, -0.3], "q": [0, 0, 0, 1]}},
            "grip": {"main": False, "other": False}, "move": {"forward": 0, "right": 0, "run": False}, "turnDeg": 0}


LOWER, HOLD = 40, 80
ticks = [tick(EYE - (EYE - low) * (i + 1) / LOWER) for i in range(LOWER)] + [tick(low) for _ in range(HOLD)]
doc = {
    "format": "walk-inputs/1",
    "what": "Scratch (n3364): the walker wades from where the preset `crossing` puts him to [%g, %g] on the bed under the crossing, "
            "turns toward smaller z and lowers his head under the water, eyes %g m over his feet, looking %g degrees down along the bed." % (x, z, low, down),
    "preset": "crossing",
    "steps": [{"do": "wait", "seconds": 0.5}, {"do": "walk to", "p": [x, z]}, {"do": "turn to", "yawDeg": 0}, {"do": "ticks", "inputs": ticks}],
}
json.dump(doc, open(out, "w"))
print("wrote", out, "steps", len(doc["steps"]), "ticks", len(ticks), "q", [round(v, 5) for v in q])
