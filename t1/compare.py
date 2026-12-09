"""Scratch (n3434, n3437): two stills of one row, before (tree A) and after (tree B), compared by code; no still is opened as a picture.
usage: compare.py <treeA> <treeB> <A film png> <B film png> <A ids png> <B ids png>
Tools: PIL reads the PNG's pixels, numpy counts. A px differs when any of its channels differs.
A px's part is the part whose name gives the px's colour in the ids still (src/core/standins.ts, colourOfName: FNV-1a over the name,
0.25 + 0.75 * byte / 255 a channel, as 8 bit); the names are the ids of parts/PARTS.json of both trees. The animal: every part of the unit `spider`.
A see-through model: a part whose row in public/models/<unit>/models.json names a material whose row in config/look.json has clear01 over 0.
A built model is drawn flat in the view ids, so its px carry its part's colour: read here as exact when every channel stands within 0.51 of a step of 255
of the part's colour as the function gives it (a channel is 63.75 + 0.75 * byte, so a half step can round either way). A stand-in is drawn there as its part's colour times the grey
of each face (src/core/standins.ts, the fragment shader: uTint * grey, grey a share of its lightest), so a px that carries no part's colour exactly is
held against every part's colour by proportion: it is taken as a stand-in's face of a part when one grey g, 0 < g <= 1, brings that part's colour to
the px within 0.75 of a step of 255 on every channel. Such a reading is named as by proportion, with every part that fits.
Off the animal: a px that shows no part of the animal in the BEFORE ids still and none in the AFTER ids still. For those that differ the print gives, beside
the part each ids still shows there, how many lie within 1, 2, 4 and 8 px (a square of that reach) of a px of the animal, and the largest difference of a channel. For note n3445 (the lead's rule of 8:15 AM MT, Dec 9) it gives as well those farther than 2 px and than 4 px
from the animal by distance (scipy.ndimage.distance_transform_edt: px centre to the centre of the nearest px of the animal), with count, box, farthest
distance, largest step of a channel, how many have a step over 4 of 255, and their share in 100 of the pair's differing px. THE ANIMAL HERE IS NOT THE LEAD'S MASK:
it is every px that shows a part of the unit `spider` in my own normal ids stills (BEFORE or AFTER), the see-through models standing in front as the build draws them."""
import sys, json, glob, hashlib, numpy as np
from scipy import ndimage
from PIL import Image
TA, TB, FA, FB, IA, IB = sys.argv[1:7]
def colour(name):
    h = 0x811c9dc5
    for ch in name: h ^= ord(ch); h = (h * 0x01000193) & 0xffffffff
    return tuple(round(255 * (0.25 + 0.75 * ((h >> s) & 0xff) / 255)) for s in (0, 8, 16))
names, animal, clear_parts = {}, set(), set()
for T in (TA, TB):
    look = json.load(open(T + "/config/look.json"))["surfaces"]["byName"]
    clear = {k for k, v in look.items() if isinstance(v, dict) and v.get("clear01", 0) > 0}
    reg = json.load(open(T + "/parts/PARTS.json"))["units"]
    for u, v in reg.items():
        for r in v["parts"]:
            names.setdefault(colour(r["id"]), set()).add(r["id"])
            if u == "spider": animal.add(r["id"])
    for f in glob.glob(T + "/public/models/*/models.json"):
        for r in json.load(open(f)).get("parts", []):
            if set(r.get("materials", [])) & clear and "part" in r: clear_parts.add(r["part"])
def px(f): return np.array(Image.open(f).convert("RGBA")).astype(np.int16)
def box(m):
    r = np.where(m.any(1))[0]; c = np.where(m.any(0))[0]
    return None if not len(r) else {"x0": int(c.min()), "x1": int(c.max()), "y0": int(r.min()), "y1": int(r.max())}
def pair(a, b):
    assert a.shape == b.shape, (a.shape, b.shape)
    d = (a != b).any(-1)
    return d, {"size": [a.shape[1], a.shape[0]], "pixels": int(d.size), "differingPx": int(d.sum()), "box": box(d), "largestChannelDifference": int(np.abs(a - b).max())}
fa, fb, ia, ib = px(FA), px(FB), px(IA), px(IB)
dfilm, film = pair(fa, fb); dids, ids = pair(ia, ib)
def label(img):
    flat = img[..., :3].reshape(-1, 3).astype(np.int64); key = flat[:, 0].astype(np.int64) * 65536 + flat[:, 1] * 256 + flat[:, 2]
    return key.reshape(img.shape[:2])
ka, kb = label(ia), label(ib)
def exact_colour(name):
    h = 0x811c9dc5
    for ch in name: h ^= ord(ch); h = (h * 0x01000193) & 0xffffffff
    return np.array([255 * (0.25 + 0.75 * ((h >> s) & 0xff) / 255) for s in (0, 8, 16)])
ALL = sorted({n for v in names.values() for n in v}); TINT = np.array([exact_colour(n) for n in ALL])
def by_proportion(c):
    c = np.array(c, dtype=float); g = (TINT @ c) / (TINT * TINT).sum(1)
    ok = (g > 0) & (g <= 1.002) & (np.abs(TINT * g[:, None] - c).max(1) <= 0.75)
    return [(ALL[i], round(float(g[i]), 3)) for i in np.where(ok)[0]]
READ = {}
def read(k):
    if k not in READ:
        c = (int(k) >> 16, (int(k) >> 8) & 255, int(k) & 255)
        n = [ALL[i] for i in np.where(np.abs(TINT - np.array(c, dtype=float)).max(1) <= 0.51)[0]]
        if n: READ[k] = {"colour": list(c), "how": "exact", "parts": sorted(n)}
        else:
            f = by_proportion(c); READ[k] = {"colour": list(c), "how": "by proportion" if f else "no part", "parts": [a for a, _ in f], "grey": [b for _, b in f]}
    return READ[k]
def name_of(k):
    r = read(k)
    if r["how"] == "exact": return "|".join(r["parts"])
    if r["how"] == "by proportion": return "a stand-in's face, by proportion, of " + "|".join(r["parts"]) + " (colour %d %d %d)" % tuple(r["colour"])
    return "no part's colour %d %d %d" % tuple(r["colour"])
animal_keys = {int(k) for k in set(np.unique(ka).tolist()) | set(np.unique(kb).tolist()) if set(read(int(k))["parts"]) & animal}
on_animal = np.isin(ka, list(animal_keys)) | np.isin(kb, list(animal_keys))
def grow(m, n):
    o = m.copy()
    for _ in range(n):
        q = np.pad(o, 1)
        o = q[1:-1, 1:-1] | q[:-2, 1:-1] | q[2:, 1:-1] | q[1:-1, :-2] | q[1:-1, 2:] | q[:-2, :-2] | q[:-2, 2:] | q[2:, :-2] | q[2:, 2:]
    return o
NEAR = {1: grow(on_animal, 1)}
for a_, b_ in ((1, 2), (2, 4), (4, 8)): NEAR[b_] = grow(NEAR[a_], b_ - a_)
DIST = ndimage.distance_transform_edt(~on_animal) if on_animal.any() else np.full(on_animal.shape, np.inf)
def by_part(mask, k, mag):
    out = []
    u, n = np.unique(k[mask], return_counts=True)
    for ui, ni in sorted(zip(u, n), key=lambda t: -t[1])[:40]:
        nm = name_of(ui); m = mask & (k == ui)
        r = read(int(ui))
        out.append({"part": nm, "px": int(ni), "box": box(m), "seeThroughModel": r["how"] == "exact" and any(p in clear_parts for p in r["parts"]), "animal": bool(set(r["parts"]) & animal), "read": r["how"], "largestChannelDifference": int(mag[m].max()),
                    "withinPxOfTheAnimal": {str(n): int((m & NEAR[n]).sum()) for n in (1, 2, 4, 8)}, "fartherThan2PxByDistance": int((m & (DIST > 2)).sum()), "fartherThan4PxByDistance": int((m & (DIST > 4)).sum()),
                    "farthestDistancePx": round(float(DIST[m].max()), 2), "largestChannelDifferenceFartherThan2Px": int(mag[m & (DIST > 2)].max()) if (m & (DIST > 2)).any() else None,
                    "withAStepOver4Of255": int((m & (mag > 4)).sum())})
    return out, int(len(u))
res = {"film": film, "ids": ids, "idsDistinctColours": {"before": int(len(np.unique(ka))), "after": int(len(np.unique(kb)))},
       "animalParts": sorted(animal), "seeThroughModels": sorted(clear_parts),
       "animalPx": {"before": int(np.isin(ka, list(animal_keys)).sum()), "after": int(np.isin(kb, list(animal_keys)).sum())}}
for nm, d, mag in (("film", dfilm, np.abs(fa - fb).max(-1)), ("ids", dids, np.abs(ia - ib).max(-1))):
    off = d & ~on_animal
    pa, na = by_part(off, ka, mag); pb, nb = by_part(off, kb, mag)
    far2, far4 = off & (DIST > 2), off & (DIST > 4)
    beyond = {"px": int(far2.sum()), "box": box(far2), "farthestDistancePx": round(float(DIST[far2].max()), 2) if far2.any() else None,
              "largestChannelDifference": int(mag[far2].max()) if far2.any() else None, "withAStepOver4Of255": int((far2 & (mag > 4)).sum()),
              "in100OfTheRowsDifferingPx": round(100.0 * float(far2.sum()) / float(d.sum()), 3) if d.any() else None,
              "fartherThan4Px": {"px": int(far4.sum()), "box": box(far4), "largestChannelDifference": int(mag[far4].max()) if far4.any() else None}}
    res[nm + "Differing"] = {"onTheAnimal": int((d & on_animal).sum()), "offTheAnimal": int(off.sum()), "offTheAnimalBox": box(off),
                             "offTheAnimalByPartInBeforeIds": pa, "offTheAnimalByPartInAfterIds": pb, "offTheAnimalDistinctColours": [na, nb], "offTheAnimalFartherThan2PxByDistance": beyond,
                             "offTheAnimalLargestChannelDifference": int(mag[off].max()) if off.any() else 0,
                             "offTheAnimalWithinPxOfTheAnimal": {str(n): int((off & NEAR[n]).sum()) for n in (1, 2, 4, 8)},
                             "offTheAnimalFartherThan8Px": {"px": int((off & ~NEAR[8]).sum()), "box": box(off & ~NEAR[8])},
                             "offTheAnimalOnASeeThroughModelInBothIds": int(sum(r["px"] for r in pa if r["seeThroughModel"])) if [r["part"] for r in pa if r["seeThroughModel"]] == [r["part"] for r in pb if r["seeThroughModel"]] and sum(r["px"] for r in pa if r["seeThroughModel"]) == sum(r["px"] for r in pb if r["seeThroughModel"]) else None}
def colours(k):
    u, n = np.unique(k, return_counts=True)
    return [dict(read(int(ui)), px=int(ni)) for ui, ni in sorted(zip(u, n), key=lambda t: -t[1])]
res["idsColours"] = {"before": colours(ka), "after": colours(kb)}
res["animalPxByRead"] = {side: {how: int(sum(r["px"] for r in res["idsColours"][side] if r["how"] == how and set(r["parts"]) & animal)) for how in ("exact", "by proportion")} for side in ("before", "after")}
res["sha256"] = {f: hashlib.sha256(open(f, "rb").read()).hexdigest() for f in (FA, FB, IA, IB)}
res["pixelSha256ByCode"] = "not made here: each still's pixel hash is its record's own pixelSha256"
print(json.dumps(res, indent=1))
