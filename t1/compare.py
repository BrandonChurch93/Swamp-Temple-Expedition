"""Scratch (n3434, n3437): two stills of one row, before (tree A) and after (tree B), compared by code; no still is opened as a picture.
usage: compare.py <treeA> <treeB> <A film png> <B film png> <A ids png> <B ids png>
Tools: PIL reads the PNG's pixels, numpy counts. A px differs when any of its channels differs.
A px's part is the part whose name gives the px's colour in the ids still (src/core/standins.ts, colourOfName: FNV-1a over the name,
0.25 + 0.75 * byte / 255 a channel, as 8 bit); the names are the ids of parts/PARTS.json of both trees. The animal: every part of the unit `spider`.
A see-through model: a part whose row in public/models/<unit>/models.json names a material whose row in config/look.json has clear01 over 0."""
import sys, json, glob, hashlib, numpy as np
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
    flat = img[..., :3].reshape(-1, 3); key = flat[:, 0].astype(np.int64) * 65536 + flat[:, 1] * 256 + flat[:, 2]
    return key.reshape(img.shape[:2])
ka, kb = label(ia), label(ib)
def name_of(k):
    c = (int(k) >> 16, (int(k) >> 8) & 255, int(k) & 255)
    n = names.get(c)
    return ("|".join(sorted(n)) if n else "no part's colour %d %d %d" % c)
animal_keys = {c[0] * 65536 + c[1] * 256 + c[2] for c, n in names.items() if n & animal}
on_animal = np.isin(ka, list(animal_keys)) | np.isin(kb, list(animal_keys))
def by_part(mask, k):
    out = []
    u, n = np.unique(k[mask], return_counts=True)
    for ui, ni in sorted(zip(u, n), key=lambda t: -t[1])[:40]:
        nm = name_of(ui); m = mask & (k == ui)
        out.append({"part": nm, "px": int(ni), "box": box(m), "seeThroughModel": any(p in clear_parts for p in nm.split("|")), "animal": any(p in animal for p in nm.split("|"))})
    return out, int(len(u))
res = {"film": film, "ids": ids, "idsDistinctColours": {"before": int(len(np.unique(ka))), "after": int(len(np.unique(kb)))},
       "animalParts": sorted(animal), "seeThroughModels": sorted(clear_parts),
       "animalPx": {"before": int(np.isin(ka, list(animal_keys)).sum()), "after": int(np.isin(kb, list(animal_keys)).sum())}}
for nm, d in (("film", dfilm), ("ids", dids)):
    off = d & ~on_animal
    pa, na = by_part(off, ka); pb, nb = by_part(off, kb)
    res[nm + "Differing"] = {"onTheAnimal": int((d & on_animal).sum()), "offTheAnimal": int(off.sum()), "offTheAnimalBox": box(off),
                             "offTheAnimalByPartInBeforeIds": pa, "offTheAnimalByPartInAfterIds": pb, "offTheAnimalDistinctColours": [na, nb]}
res["sha256"] = {f: hashlib.sha256(open(f, "rb").read()).hexdigest() for f in (FA, FB, IA, IB)}
res["pixelSha256ByCode"] = "not made here: each still's pixel hash is its record's own pixelSha256"
print(json.dumps(res, indent=1))
