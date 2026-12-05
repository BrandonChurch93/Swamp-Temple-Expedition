"""Measures, by code, how the fallen heads of the causeway lie in the unit's approved picture, and what rise
sets each built head on the bed beside the causeway at a given tilt (the lead's note n2570, Dec 4, 2026, ASK 2:
rise and tilt are numbers of head.json, measured against the picture by code).

usage: python3 pipeline/blender/causeway/sample/measure_fallen.py     (from the root of the repo; prints, writes nothing)

How it measures. The picture is the one the unit's judged view stands beside; its camera is the layout's own
solved camera of that picture. Each fallen head's box of the layout is thrown into the picture by that camera,
and so are the water's top at the head's place and the top of the upright head that stands nearest it. In a
window over the thrown box (`fallenWindow` of head.json: its width as a part of the box's, its height above the water as a part of the box's, and the least part of the window's width a row of the head holds) the dark pixels (darker than the middle
between the window's darkest and palest tenth) that hang together with the window's middle are the head. Read
from them: the row of its top; the slope of its long line (the first axis of the dark pixels); and how high its
top stands between the water and the top of the upright head, as a part of that height. Nothing is drawn.
"""
import json, math, struct, sys
import numpy as np
from PIL import Image

C = json.load(open("config/showcase.json"))
L = json.load(open("world/layout.json"))
B = C["units"]["causeway"]["build"]
D = json.load(open("pipeline/blender/causeway/sample/head.json"))
N = lambda k: D["numbers"][k]["v"]
T = json.load(open(B["models"]))
view = next(v for v in C["views"].values() if isinstance(v, dict) and v.get("unit") == "causeway" and v.get("beside"))
key = C["keys"][view["beside"]]
area = next(a for a in L["areas"] if any(s["name"] == B["sampleHead"]["solid"] for s in a["solids"]))
cam = next(c for c in area["cameras"] if c["picture"].split("/")[-1] == key["file"].split("/")[-1])
im = np.asarray(Image.open(key["file"]).convert("L"), dtype=np.float32)
H, W = im.shape
p, at = np.array(cam["p"]), np.array(cam["look_at"])
f = (at - p) / np.linalg.norm(at - p); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
th = math.tan(math.radians(cam["vfov_deg"]) / 2)
def throw(P):
    d = np.array(P) - p; z = d @ f
    return (W / 2 + (d @ r) / z / th * H / 2, H / 2 - (d @ u) / z / th * H / 2)
solids = {s["name"]: s for s in area["solids"]}
kind = solids[B["sampleHead"]["solid"]]["kind"]
upright = [s for s in area["solids"] if s["kind"] == kind and not s.get("turn_y_deg") and s["name"] not in T.get("fallen", {})]
waters = [s for s in area["solids"] if s["kind"] in B["kinds"]["waters"]]
way = sum(q["p"][0] for q in area["path"]) / len(area["path"])
water_y = min(w["centre"][1] + w["size"][1] / 2 for w in waters)
def bed_under(c):
    """The top of the bed a head lies on: the highest floor under the water whose plan holds the middle of the head's box."""
    under = [s for s in area["solids"] if s["kind"] in B["kinds"]["floors"] and s["centre"][1] + s["size"][1] / 2 < water_y
             and abs(c[0] - s["centre"][0]) <= s["size"][0] / 2 and abs(c[2] - s["centre"][2]) <= s["size"][2] / 2]
    return max(s["centre"][1] + s["size"][1] / 2 for s in under)

def points(file):
    b = open(file, "rb").read(); n = struct.unpack_from("<I", b, 12)[0]; j = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    out = []
    for m in j["meshes"]:
        for pr in m["primitives"]:
            a = j["accessors"][pr["attributes"]["POSITION"]]; v = j["bufferViews"][a["bufferView"]]
            o = bin0 + v.get("byteOffset", 0) + a.get("byteOffset", 0); st = v.get("byteStride", 12)
            out.append(np.array([struct.unpack_from("<3f", b, o + i * st) for i in range(a["count"])]))
    return np.concatenate(out)

def turned(q, v):
    x, y, z, w = q; qv = np.array([x, y, z]); t = 2 * np.cross(qv, v)
    return v + w * t + np.cross(qv, t)
def mul(a, b):
    ax, ay, az, aw = a; bx, by, bz, bw = b
    return (aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz)

wide = N("fallenWindow") if "fallenWindow" in D["numbers"] else [1.0, 2.2, 0.3]
tilts = N("fallenTiltDeg") if "fallenTiltDeg" in D["numbers"] else None
for i, name in enumerate(T.get("fallen", {})):
    s = solids[name]; c = np.array(s["centre"]); h = np.array(s["size"]) / 2
    side = 0 if c[0] < way else 1; bed_top = bed_under(c)
    corners = [throw(c + h * np.array([a, b, d])) for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)]
    xs, ys = [q[0] for q in corners], [q[1] for q in corners]
    cx, cy = throw(c); hw = (max(xs) - min(xs)) / 2 * wide[0]
    water = min(waters, key=lambda w: abs(w["centre"][0] - c[0]))
    wrow = throw([c[0], water["centre"][1] + water["size"][1] / 2, c[2]])[1]
    near = min(upright, key=lambda q: math.hypot(q["centre"][0] - c[0], q["centre"][2] - c[2]))
    nrow = throw([near["centre"][0], near["centre"][1] + near["size"][1] / 2, near["centre"][2]])[1]
    x0, x1 = int(max(0, cx - hw)), int(min(W, cx + hw)); y0, y1 = int(max(0, wrow - wide[1] * (max(ys) - min(ys)))), int(min(H, wrow))
    win = im[y0:y1, x0:x1]
    lo, hi = np.quantile(win, 0.1), np.quantile(win, 0.9); dark = win < (lo + hi) / 2
    # the dark pixels that hang together with the dark pixel nearest the window's lower middle
    seen = np.zeros_like(dark); yy, xx = np.nonzero(dark)
    k = np.argmin((yy - (dark.shape[0] - 1)) ** 2 + (xx - dark.shape[1] / 2) ** 2); stack = [(yy[k], xx[k])]
    while stack:
        a, b = stack.pop()
        if a < 0 or b < 0 or a >= dark.shape[0] or b >= dark.shape[1] or seen[a, b] or not dark[a, b]: continue
        seen[a, b] = True; stack += [(a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)]
    rows = seen.sum(axis=1) >= wide[2] * seen.shape[1]; seen &= rows[:, None]; yy, xx = np.nonzero(seen); top = y0 + yy.min()
    cov = np.cov(np.stack([xx, -yy]).astype(float)); w_, v_ = np.linalg.eigh(cov); ax = v_[:, 1]
    slope = math.degrees(math.atan2(abs(ax[1]), abs(ax[0])))
    share = (wrow - top) / (wrow - nrow)
    print(f"{name}: side {'left' if side == 0 else 'right'}; box thrown to x {min(xs):.0f}..{max(xs):.0f}, y {min(ys):.0f}..{max(ys):.0f} of {W}x{H}; water row {wrow:.0f}; top of '{near['name']}' row {nrow:.0f}")
    print(f"  in the picture: dark pixels {len(yy)}, x {x0 + xx.min()}..{x0 + xx.max()}, top row {top}; long line {slope:.1f} degrees off the flat; top at {share:.2f} of the height from the water to the upright head's top")
    if tilts:
        tilt = tilts[side]; out = -1 if side == 0 else 1
        ang = -out * math.radians(90 - tilt) / 2
        lie = (0, 0, math.sin(ang), math.cos(ang))
        ty = math.radians(s.get("turn_y_deg", 0) + (N("fallenTurnDeg")[side] if "fallenTurnDeg" in D["numbers"] else 0)) / 2
        q = mul((0, math.sin(ty), 0, math.cos(ty)), lie)
        for tier, rec in T["fallen"][name]["tiers"].items():
            if rec["tier"] != tier: continue
            P = points(rec["file"]); Pw = np.array([turned(q, v) for v in P[:: max(1, len(P) // 4000)]])
            half = turned(q, np.array([0, s["size"][0] / 2, 0]))
            low = (Pw[:, 1] - half[1]).min(); high = (Pw[:, 1] - half[1]).max()
            rise = bed_top - (c[1] + low)
            print(f"  {tier}: at a tilt of {tilt} degrees the stone reaches {low:.3f} to {high:.3f} m about its middle; a rise of {rise:.3f} m sets its lowest point on the bed's top ({bed_top:.2f}); its top then stands at y {c[1] + rise + high:.3f}, {(c[1] + rise + high - water['centre'][1]) / (near['centre'][1] + near['size'][1] / 2 - water['centre'][1]):.2f} of the height from the water to the upright head's top")
            if "fallenRiseM" in D["numbers"]:
                # the dressed shape against the walker's way, seen from above: the line of his path, and the edge of the floor he walks there
                at = Pw - half + c + np.array([0, N("fallenRiseM")[side], 0])
                def off(P):
                    least = math.inf
                    for a0, b0 in zip(area["path"], area["path"][1:]):
                        a_, b_ = np.array(a0["p"])[[0, 2]], np.array(b0["p"])[[0, 2]]; n_ = (b_ - a_) @ (b_ - a_)
                        t = 0 if n_ == 0 else min(1, max(0, (P - a_) @ (b_ - a_) / n_))
                        least = min(least, float(np.linalg.norm(P - a_ - t * (b_ - a_))))
                    return least
                k = min(range(len(at)), key=lambda i: off(at[i, [0, 2]]))
                floors = [f for f in area["solids"] if f["kind"] in B["kinds"]["floors"] and abs(f["centre"][1] + f["size"][1] / 2 - area["path"][-1]["p"][1]) < 1e-6 and abs(at[k, 2] - f["centre"][2]) <= f["size"][2] / 2 and abs(way - f["centre"][0]) <= f["size"][0] / 2]
                edge = min((abs(at[k, 0] - f["centre"][0]) - f["size"][0] / 2 for f in floors), default=float("nan"))
                print(f"  {tier}: with the rise of {N('fallenRiseM')[side]} m the stone stands from y {at[:, 1].min():.3f} to {at[:, 1].max():.3f}; its nearest point to the line of the walker's path lies {off(at[k, [0, 2]]):.3f} m from it, seen from above, and {edge:.3f} m from the edge of the floor he walks there")
