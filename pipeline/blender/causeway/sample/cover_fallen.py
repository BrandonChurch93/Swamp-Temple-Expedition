"""What a fallen head hides of the far head behind it (the lead's note n2680 of Dec 4, 2026, point 2), by code:
which share of the far head's face and of its plinth the fallen head on its side covers, from the camera of the unit's
approved picture and from the walker's eyes at the nearest place he can stand to each fallen head.
Run from the repo's root, after measure_fallen.py: python3 pipeline/blender/causeway/sample/cover_fallen.py <tier> <the text measure_fallen.py printed> [slide|turn]

How: the far head, its plinth and the water's top are drawn into a frame of depths (which triangle is nearest at the
middle of each pixel); the fallen head, stone and roots, into a second one from the same camera. A pixel of the face
(or of the plinth) is covered where the fallen head is nearer than it. Nothing else of the area is drawn: no deck, no
kerb, no near head, no vines. The water counts as shut.
The face: the triangles of the far head's stone whose normal lies within fallenCoverFaceDeg of the head's front, from
its foot up to the lower edge of the headband (head.json, measured.bandBottomZ). The plinth: what of its file stands
over the water's top. The eye places are read from measure_fallen.py's text (its lines "the nearest place the walker
can stand to it"); the eye looks at the middle of the far head's box, in a frame of fallenCoverEyeFovDeg.
With "slide": the share of the face from the picture's camera at every place along z within fallenReachM (steps of
fallenOutStepM) and whether that place keeps fallenApartM from every other box and fallenClearM from the path's line.
With "place": at every place within fallenReachM (steps of two of fallenOutStepM) that keeps the gaps, at the turn as
set: the share of the far face covered, the pixels of its own face and of the whole of it the camera sees.
With "turn" (take 6): at every turn about the upright within fallenTurnMostDeg of the turn as set (steps of
fallenTurnStepDeg), the head left where it lies: the share of the far face covered; how far the fallen head's own
front, seen from above, looks past the picture's camera; how many pixels of its own face (its stone within
fallenCoverFaceDeg of its front, under the band) that camera sees, the boxes of every other thing of the area and
the water counting as shut; and whether the turn keeps fallenApartM from every other box and fallenClearM from the
path's line.
It makes no file and changes none: the numbers it prints are set by hand into head.json (fallenAlongM, fallenTurnDeg),
with their note."""
import json, math, re, struct, sys
import numpy as np

C = json.load(open("config/showcase.json")); L = json.load(open("world/layout.json")); B = C["units"]["causeway"]["build"]
D = json.load(open("pipeline/blender/causeway/sample/head.json")); N = lambda k: D["numbers"][k]["v"]
T = json.load(open(B["models"]))
FACE_DEG, EYE_VFOV, THIRD = N("fallenCoverFaceDeg"), N("fallenCoverEyeFovDeg"), N("fallenCoverMost")
TIER = sys.argv[1]; MEAS = open(sys.argv[2]).read(); MODE = sys.argv[3] if len(sys.argv) > 3 else ""; SLIDE = MODE == "slide"; TURN = MODE in ("turn", "place"); PLACE = MODE == "place"
assert MODE in ("", "slide", "turn", "place"), MODE
view = next(v for v in C["views"].values() if isinstance(v, dict) and v.get("unit") == "causeway" and v.get("beside"))
key = C["keys"][view["beside"]]
area = next(a for a in L["areas"] if any(s["name"] == B["sampleHead"]["solid"] for s in a["solids"]))
cam = next(c for c in area["cameras"] if c["picture"].split("/")[-1] == key["file"].split("/")[-1])
solids = {s["name"]: s for s in area["solids"]}
kind = solids[B["sampleHead"]["solid"]]["kind"]
upright = [s for s in area["solids"] if s["kind"] == kind and not s.get("turn_y_deg") and s["name"] not in T.get("fallen", {})]
waters = [s for s in area["solids"] if s["kind"] in B["kinds"]["waters"]]
way = sum(q["p"][0] for q in area["path"]) / len(area["path"])
water_y = min(w["centre"][1] + w["size"][1] / 2 for w in waters)


def load(file):
    """A .glb as {material name: triangles (n, 3, 3)}, in the file's own axes."""
    b = open(file, "rb").read(); n = struct.unpack_from("<I", b, 12)[0]; j = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    def acc(i):
        a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; o = bin0 + v.get("byteOffset", 0) + a.get("byteOffset", 0)
        ty, sz = {5126: ("f4", 4), 5123: ("u2", 2), 5125: ("u4", 4), 5121: ("u1", 1)}[a["componentType"]]; k = {"SCALAR": 1, "VEC3": 3}[a["type"]]
        st = v.get("byteStride", sz * k)
        if st == sz * k:
            return np.frombuffer(b, dtype="<" + ty, count=a["count"] * k, offset=o).reshape(a["count"], k).astype(np.float64 if ty == "f4" else np.int64)
        return np.stack([np.frombuffer(b, dtype="<" + ty, count=k, offset=o + i_ * st) for i_ in range(a["count"])]).astype(np.float64 if ty == "f4" else np.int64)
    out = {}
    for node in j["nodes"]:
        if "mesh" not in node: continue
        assert not any(k in node for k in ("matrix", "rotation", "translation", "scale", "children")), (file, node)
        for pr in j["meshes"][node["mesh"]]["primitives"]:
            P = acc(pr["attributes"]["POSITION"]); I = acc(pr["indices"]).reshape(-1, 3) if "indices" in pr else np.arange(len(P)).reshape(-1, 3)
            name = j["materials"][pr["material"]]["name"]
            out[name] = np.concatenate([out[name], P[I]]) if name in out else P[I]
    return out


def turned(q, v):
    x, y, z, w = q; qv = np.array([x, y, z]); t = 2 * np.cross(qv, v)
    return v + w * t + np.cross(qv, t)
def mul(a, b):
    ax, ay, az, aw = a; bx, by, bz, bw = b
    return (aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz)


def camera(p, at, vfov, W, H):
    p = np.array(p, float); f = np.array(at, float) - p; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    th = math.tan(math.radians(vfov) / 2)
    def proj(P):
        d = P - p; z = d @ f
        return np.stack([W / 2 + (d @ r) / z / th * H / 2, H / 2 - (d @ u) / z / th * H / 2, z], -1)
    return proj, W, H


def raster(tris, ids, cam_):
    """The nearest triangle at each pixel's middle: its depth along the camera's line and its id."""
    proj, W, H = cam_
    depth = np.full((H, W), np.inf); idb = np.full((H, W), -1, np.int32)
    S = proj(tris.reshape(-1, 3)).reshape(-1, 3, 3)
    for t, i in zip(S, ids):
        if (t[:, 2] <= 0.05).any(): continue
        x0 = max(int(math.floor(t[:, 0].min() - 0.5)), 0); x1 = min(int(math.ceil(t[:, 0].max() - 0.5)), W - 1)
        y0 = max(int(math.floor(t[:, 1].min() - 0.5)), 0); y1 = min(int(math.ceil(t[:, 1].max() - 0.5)), H - 1)
        if x0 > x1 or y0 > y1: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        (ax, ay, az), (bx, by, bz), (cx, cy, cz) = t
        den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(den) < 1e-12: continue
        l0 = ((by - cy) * (X - cx) + (cx - bx) * (Y - cy)) / den; l1 = ((cy - ay) * (X - cx) + (ax - cx) * (Y - cy)) / den; l2 = 1 - l0 - l1
        m = (l0 >= 0) & (l1 >= 0) & (l2 >= 0)
        if not m.any(): continue
        z = 1 / (l0 / az + l1 / bz + l2 / cz)
        sub = depth[y0:y1 + 1, x0:x1 + 1]; subi = idb[y0:y1 + 1, x0:x1 + 1]; w = m & (z < sub); sub[w] = z[w]; subi[w] = i
    return depth, idb


def in_box(P, b):
    a_ = -math.radians(b.get("turn_y_deg", 0)); d_ = P - np.array(b["centre"]); sz = np.array(b["size"]) / 2
    return np.stack([np.abs(math.cos(a_) * d_[:, 0] + math.sin(a_) * d_[:, 2]) - sz[0], np.abs(d_[:, 1]) - sz[1], np.abs(-math.sin(a_) * d_[:, 0] + math.cos(a_) * d_[:, 2]) - sz[2]], axis=1)
def off(P):
    least = math.inf
    for a0, b0 in zip(area["path"], area["path"][1:]):
        a_, b_ = np.array(a0["p"])[[0, 2]], np.array(b0["p"])[[0, 2]]; n_ = (b_ - a_) @ (b_ - a_)
        t = 0 if n_ == 0 else min(1, max(0, (P - a_) @ (b_ - a_) / n_))
        least = min(least, float(np.linalg.norm(P - a_ - t * (b_ - a_))))
    return least


FACE, REST, PLINTH, WATER = 1, 0, 2, 3
eyes = [tuple(float(v) for v in m) for m in re.findall(r"  %s: the nearest place the walker can stand to it: on '[^']*' at x ([-\d.]+), y ([-\d.]+), z ([-\d.]+)" % TIER, MEAS)]
eye_h = C["walk"]["eyeHeightM"]
W0, H0 = cam["picture_size"]
print(f"tier {TIER}; water's top y {water_y}; the picture's camera at {cam['p']}, {W0}x{H0}, vfov {cam['vfov_deg']}; the walker's eyes {eye_h} m over the floor, frame {W0}x{H0}, vfov {EYE_VFOV}; a face triangle within {FACE_DEG} degrees of the front, under the band's lower edge ({D['measured']['bandBottomZ']['v']} of the stone's height)")
for i, name in enumerate(T.get("fallen", {})):
    s = solids[name]; c = np.array(s["centre"]); side = 0 if c[0] < way else 1; out = -1 if side == 0 else 1
    rec = T["fallen"][name]["tiers"][TIER]; assert rec["tier"] == TIER
    far = min(upright, key=lambda q: math.hypot(q["centre"][0] - c[0], q["centre"][2] - c[2]))
    frec = T["others"][far["name"]]["tiers"][TIER]; stone = frec["meshes"][0]["material"]
    under = next(q for q in area["solids"] if "size" in q and q is not far and abs(q["centre"][1] + q["size"][1] / 2 - (far["centre"][1] - far["size"][1] / 2)) < 1e-6 and all(abs(far["centre"][k] - q["centre"][k]) <= q["size"][k] / 2 for k in (0, 2)))
    prec = T["plinths"][under["name"]]["tiers"][TIER]
    # the far head, upright at its box: the middle of its foot on the middle of the foot of its box (head.ts, headAt)
    fm = load(frec["file"]); st = fm[stone]; top = st[:, :, 1].max()
    mz = D["measured"]; band = st[(st[:, :, 1].mean(axis=1) > mz["noseBaseZ"]["v"] * top) & (st[:, :, 1].mean(axis=1) < mz["browEdgeZ"]["v"] * top) & (np.abs(st[:, :, 0].mean(axis=1)) < N("faceFlatHalfM"))]
    nrm = np.cross(st[:, 1] - st[:, 0], st[:, 2] - st[:, 0]); nrm /= np.maximum(np.linalg.norm(nrm, axis=1), 1e-12)[:, None]
    bn = np.cross(band[:, 1] - band[:, 0], band[:, 2] - band[:, 0]); bn /= np.maximum(np.linalg.norm(bn, axis=1), 1e-12)[:, None]
    relief = {sg: float(np.subtract(*np.percentile(band[bn[:, 2] * sg > 0.5][:, :, 2].mean(axis=1), [95, 5]))) for sg in (1.0, -1.0)}  # the nose and the eyes' hollows: the front is the side with the deeper relief (the middle nine tenths of its triangles, so that a stray one does not decide)
    front = max(relief, key=relief.get)
    is_face = (nrm[:, 2] * front > math.cos(math.radians(FACE_DEG))) & (st[:, :, 1].mean(axis=1) < mz["bandBottomZ"]["v"] * top)
    foot = np.array([far["centre"][0], far["centre"][1] - far["size"][1] / 2, far["centre"][2]])
    pfoot = np.array([under["centre"][0], under["centre"][1] - under["size"][1] / 2, under["centre"][2]])
    wq = []
    for w in waters:
        x0, x1 = w["centre"][0] - w["size"][0] / 2, w["centre"][0] + w["size"][0] / 2; z0, z1 = w["centre"][2] - w["size"][2] / 2, w["centre"][2] + w["size"][2] / 2; y = w["centre"][1] + w["size"][1] / 2
        n_ = 24  # the water's top in small pieces, so that none reaches behind the camera whole
        for a in range(n_):
            for b_ in range(n_):
                xa, xb = x0 + (x1 - x0) * a / n_, x0 + (x1 - x0) * (a + 1) / n_; za, zb = z0 + (z1 - z0) * b_ / n_, z0 + (z1 - z0) * (b_ + 1) / n_
                wq += [[[xa, y, za], [xb, y, za], [xb, y, zb]], [[xa, y, za], [xb, y, zb], [xa, y, zb]]]
    parts = [(st[is_face] + foot, FACE), (st[~is_face] + foot, REST)] + [(t_ + foot, REST) for k_, t_ in fm.items() if k_ != stone] + [(t_ + pfoot, PLINTH) for t_ in load(prec["file"]).values()] + [(np.array(wq), WATER)]
    tris = np.concatenate([p_ for p_, _ in parts]); ids = np.concatenate([np.full(len(p_), i_) for p_, i_ in parts])
    # the fallen head as the scene lays it (head.ts, fallenHead; measure_fallen.py)
    tilt = N("fallenTiltDeg")[side]; ang = -out * math.radians(90 - tilt) / 2; lie = (0, 0, math.sin(ang), math.cos(ang))
    up = -out * math.radians(N("fallenFaceUpDeg")[side] if "fallenFaceUpDeg" in D["numbers"] else 0) / 2; lie = mul(lie, (0, math.sin(up), 0, math.cos(up)))  # take 7: first turned about its own long line, so that its face looks up by so much of a quarter turn
    ty = math.radians(s.get("turn_y_deg", 0) + (N("fallenTurnDeg")[side] if "fallenTurnDeg" in D["numbers"] else 0)) / 2
    q = mul((0, math.sin(ty), 0, math.cos(ty)), lie)
    F = np.concatenate(list(load(rec["file"]).values())); half = turned(q, np.array([0, rec["lying"]["tall"] / 2, 0]))
    shift, rise, along = N("fallenOutM")[side], N("fallenRiseM")[side], N("fallenAlongM")[side]
    Fw = (turned(q, F.reshape(-1, 3)) - half + c + np.array([out * shift, rise, along])).reshape(-1, 3, 3)
    fid = np.zeros(len(Fw), np.int32)
    aim = np.array(far["centre"], float)
    cams = [("the picture's camera", camera(cam["p"], cam["look_at"], cam["vfov_deg"], W0, H0))] + [(f"the walker's eyes at x {e[0]}, z {e[2]} (the nearest standing place to the fallen head {'left' if k_ == 0 else 'right'} of the way)", camera((e[0], e[1] + eye_h, e[2]), aim, EYE_VFOV, W0, H0)) for k_, e in enumerate(eyes)]
    print(f"{name} (side {'left' if side == 0 else 'right'}) before '{far['name']}' and '{under['name']}': the front of the far head is {'+' if front > 0 else '-'}z of its file (relief of the middle strip between nose and brow: {relief[1.0]:.3f} m toward +z, {relief[-1.0]:.3f} m toward -z); {int(is_face.sum())} face triangles of {len(st)} of its stone")
    kept = None
    for label, cm in cams:
        dA, iA = raster(tris, ids, cm); dB, _ = raster(Fw, fid, cm)
        res = []
        for what, code in (("face", FACE), ("plinth over the water", PLINTH)):
            px = iA == code; cov = px & (dB < dA)
            res.append((what, int(px.sum()), int(cov.sum())))
        print("  from " + label + ": " + "; ".join(f"{what}: {cv} of {n_} pixels covered, {cv / n_:.3f}" if n_ else f"{what}: no pixel of it in the frame" for what, n_, cv in res))
        if kept is None: kept = (cm, dA, iA, res[0])
    if SLIDE:
        cm, dA, iA, r0 = kept; px = iA == FACE
        rest = [b for b in area["solids"] if "size" in b and b["name"] != name and b["kind"] not in B["kinds"]["waters"] and b["name"] not in B.get("noFloor", [])]
        step, reach = N("fallenOutStepM"), N("fallenReachM"); rows = []
        pts = Fw.reshape(-1, 3)
        for j_ in range(-int(reach / step), int(reach / step) + 1):
            oz = round(j_ * step, 3)
            if math.hypot(shift, oz) > reach + 1e-9: continue
            Q = pts + np.array([0, 0, oz - along])
            gap = min(float(np.linalg.norm(np.clip(in_box(Q, b), 0, None), axis=1).min()) for b in rest)
            clear = min(off(q_) for q_ in Q[::8][:, [0, 2]])
            ok = gap >= N("fallenApartM") and clear >= N("fallenClearM")
            dB, _ = raster(Q.reshape(-1, 3, 3), fid, cm); cv = int((px & (dB < dA)).sum())
            rows.append((oz, cv / max(1, int(px.sum())), gap, clear, ok))
        print("  slide along z, from the picture's camera (along, share of the face covered, least gap to another box, least way to the path's line, allowed): " + "; ".join(f"{oz}: {sh:.3f}, {g:.3f} m, {cl:.3f} m, {'yes' if ok else 'no'}" for oz, sh, g, cl, ok in rows))
        good = [r for r in rows if r[4] and r[1] <= THIRD]
        if r0[1] and r0[2] / r0[1] > THIRD:
            print("  over the bound at the place as set; nearest allowed place along z at or under it: " + (str(min(good, key=lambda r: abs(r[0] - along))[:2]) if good else "none"))
        else:
            print("  at or under the bound at the place as set: it stays")
    if TURN:
        cm, dA, iA, r0 = kept; px = iA == FACE
        rest = [b for b in area["solids"] if "size" in b and b["name"] != name and b["kind"] not in B["kinds"]["waters"] and b["name"] not in B.get("noFloor", [])]
        # the boxes of every other thing, as the layout has them, shut the sight: twelve triangles each
        bt = []
        for b in rest:
            a_ = math.radians(b.get("turn_y_deg", 0)); hx, hy, hz = np.array(b["size"]) / 2
            cn = [np.array(b["centre"]) + np.array([math.cos(a_) * x_ + math.sin(a_) * z_, y_, -math.sin(a_) * x_ + math.cos(a_) * z_]) for x_ in (-hx, hx) for y_ in (-hy, hy) for z_ in (-hz, hz)]
            for q0, q1, q2, q3 in ((0, 1, 3, 2), (4, 5, 7, 6), (0, 1, 5, 4), (2, 3, 7, 6), (0, 2, 6, 4), (1, 3, 7, 5)):
                bt += [[cn[q0], cn[q1], cn[q2]], [cn[q0], cn[q2], cn[q3]]]
        bt = np.array(bt); dBox, _ = raster(bt, np.zeros(len(bt), np.int32), cm)
        # the fallen head's own face, in its file: as the far head's is read above; its stone has a name of its own (the data's materials.fallenStone), read from its record
        fl = load(rec["file"]); own_stone = rec["meshes"][0]["material"]; fs = fl[own_stone]; ftop = fs[:, :, 1].max()
        fn = np.cross(fs[:, 1] - fs[:, 0], fs[:, 2] - fs[:, 0]); fn /= np.maximum(np.linalg.norm(fn, axis=1), 1e-12)[:, None]
        own = (fn[:, 2] * front > math.cos(math.radians(FACE_DEG))) & (fs[:, :, 1].mean(axis=1) < mz["bandBottomZ"]["v"] * ftop)
        Fm = np.concatenate([fs[own], fs[~own]] + [t_ for k_, t_ in fl.items() if k_ != own_stone]); own_id = np.concatenate([np.full(int(own.sum()), FACE), np.full(len(Fm) - int(own.sum()), REST)]).astype(np.int32)
        set_turn = N("fallenTurnDeg")[side] if "fallenTurnDeg" in D["numbers"] else 0
        step, most = N("fallenTurnStepDeg"), N("fallenTurnMostDeg"); rows = []
        if PLACE:
            # every place within fallenReachM, in steps of two of fallenOutStepM, at the turn as set: the places that keep the gaps, and at each what the head hides and what the camera sees of its face
            ps, reach = 2 * N("fallenOutStepM"), N("fallenReachM"); ty_ = math.radians(s.get("turn_y_deg", 0) + set_turn) / 2; q_ = mul((0, math.sin(ty_), 0, math.cos(ty_)), lie)
            base = turned(q_, Fm.reshape(-1, 3)) - turned(q_, np.array([0, rec["lying"]["tall"] / 2, 0])) + c + np.array([0, rise, 0]); n_ = int(reach / ps)
            for a_ in range(-n_, n_ + 1):
                for b_ in range(-n_, n_ + 1):
                    ox, oz = round(a_ * ps, 3), round(b_ * ps, 3)
                    if math.hypot(ox, oz) > reach + 1e-9: continue
                    Q = base + np.array([out * ox, 0, oz])
                    gap = min(float(np.linalg.norm(np.clip(in_box(Q, b), 0, None), axis=1).min()) for b in rest)
                    if gap < N("fallenApartM"): continue
                    clear = min(off(p_) for p_ in Q[::8][:, [0, 2]])
                    if clear < N("fallenClearM"): continue
                    dB, iB = raster(Q.reshape(-1, 3, 3), own_id, cm); cv = int((px & (dB < dA)).sum()); shown = (dB < dA) & (dB < dBox)
                    rows.append((ox, oz, cv / max(1, int(px.sum())), int(((iB == FACE) & shown).sum()), int(shown.sum()), gap, clear))
            print("  places that keep the gaps, at the turn as set, from the picture's camera (outward, along z, share of the far face covered, pixels of its own face the camera sees, pixels of the whole of it the camera sees, least gap to another box, least way to the path's line): " + "; ".join(f"{ox} {oz}: {sh:.3f}, {se}, {wh}, {g:.3f} m, {cl:.3f} m" for ox, oz, sh, se, wh, g, cl in rows))
            good = sorted((r for r in rows if r[2] <= THIRD), key=lambda r: -r[3])[:6]
            print("  of them, at or under the bound, the six that show most of its own face: " + "; ".join(f"{ox} {oz}: {sh:.3f}, {se}, {wh}, {g:.3f} m" for ox, oz, sh, se, wh, g, cl in good))
            continue
        for j_ in range(-int(most / step), int(most / step) + 1):
            tn = set_turn + j_ * step; ty_ = math.radians(s.get("turn_y_deg", 0) + tn) / 2; q_ = mul((0, math.sin(ty_), 0, math.cos(ty_)), lie)
            half_ = turned(q_, np.array([0, rec["lying"]["tall"] / 2, 0]))
            Q = turned(q_, Fm.reshape(-1, 3)) - half_ + c + np.array([out * shift, rise, along])
            gap = min(float(np.linalg.norm(np.clip(in_box(Q, b), 0, None), axis=1).min()) for b in rest)
            clear = min(off(p_) for p_ in Q[::8][:, [0, 2]])
            dB, iB = raster(Q.reshape(-1, 3, 3), own_id, cm); cv = int((px & (dB < dA)).sum())
            see = int(((iB == FACE) & (dB < dA) & (dB < dBox)).sum())
            fr = turned(q_, np.array([0.0, 0.0, float(front)])); mid = c + np.array([out * shift, rise, along]); to = np.array(cam["p"]) - mid
            past = math.degrees(math.atan2(fr[0], fr[2]) - math.atan2(to[0], to[2])); past = (past + 180) % 360 - 180
            rows.append((tn, cv / max(1, int(px.sum())), past, see, gap, clear, gap >= N("fallenApartM") and clear >= N("fallenClearM")))
        print("  turn about the upright, from the picture's camera (turn in degrees, share of the far face covered, how far its own front looks past the camera seen from above in degrees, pixels of its own face the camera sees, least gap to another box, least way to the path's line, allowed): " + "; ".join(f"{tn}: {sh:.3f}, {pa:.1f}, {se}, {g:.3f} m, {cl:.3f} m, {'yes' if ok else 'no'}" for tn, sh, pa, se, g, cl, ok in rows))
