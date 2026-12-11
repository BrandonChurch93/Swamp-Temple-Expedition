"""Joins the records the bake wrote, one a tier (sculpt_head.py --export --record, on the bake branch), into
the table of the made models that the config names (units.<unit>.build.models, the unit being the folder
this script lies under). A record whose head is not the sample head goes under `others`, by its head's name in
the layout, and under `fallen` where the record says the head lies (sculpt_head.py --lying). Run from the root of the repo: python3 join_records.py <record> <record> ...
Imports nothing of Blender."""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
with open(os.path.join(ROOT, "config", "showcase.json")) as f:
    C = json.load(f)
unit = os.path.basename(os.path.dirname(HERE))
sample = C["units"][unit]["build"]["sampleHead"]["solid"]
names = [t for t in C["tiers"] if isinstance(C["tiers"][t], dict)]  # the tiers, in the config's order
lighter = C["units"][unit]["build"]["sampleHead"]["triangles"]  # the most triangles of each lighter tier; the heaviest tier has no count
heavy = sorted(names, key=lambda t: -lighter[t] if t in lighter else float("-inf"))  # the tiers, the heaviest first
tiers = {}
others = {}  # the other heads (the lead's note n2500 of Dec 4, 2026, point 2), by their names in the layout: a record a tier
stones = {}  # the stone floors and walls (sculpt_head.py --stone), by their names in the layout: a record a tier, each the stone alone
plinths = {}  # the plinths the heads stand on (sculpt_head.py --plinth), by their names in the layout: a record a tier, each the stone alone
fallen = {}  # the fallen heads, by their names in the layout: a record a tier, each the stone alone
mounds = {}  # the mounds under the fallen heads of the unit before this one (mound.py), by the heads' names in the layout: one record each, one file for every tier
beds = {}  # the beds under the unit's water (bed.py), by their names in the layout: one record each, one file for every tier
before = {}  # the fallen heads of the unit before this one on the route (variants.py, before), by their names in the layout: a record a tier
with open(os.path.join(ROOT, "world", "layout.json")) as f:
    here = [s["name"] for a in json.load(f)["areas"] if a.get("unit") == unit for s in a["solids"]]  # the things of this unit's own area
for path in sys.argv[1:]:
    with open(path) as f:
        r = json.load(f)
    if r.get("mound"):
        if r["layoutSolid"] in mounds:
            raise SystemExit("two records of the mound under " + r["layoutSolid"])
        with open(os.path.join(ROOT, r["file"]), "rb") as f:
            if len(f.read()) != r["bytes"]:
                raise SystemExit("the file of the record is not the one that lies in the repo: " + r["file"])
        mounds[r["layoutSolid"]] = r
        continue
    if r.get("bed"):
        if r["layoutSolid"] in beds:
            raise SystemExit("two records of the bed " + r["layoutSolid"])
        if r["layoutSolid"] not in here:
            raise SystemExit("a bed that is no thing of this unit's area: " + r["layoutSolid"])
        with open(os.path.join(ROOT, r["file"]), "rb") as f:
            if len(f.read()) != r["bytes"]:
                raise SystemExit("the file of the record is not the one that lies in the repo: " + r["file"])
        beds[r["layoutSolid"]] = r
        continue
    into = tiers if r["layoutSolid"] == sample else ((fallen if r["layoutSolid"] in here else before) if r.get("lying") else plinths if r.get("plinth") else stones if r.get("stone") else others).setdefault(r["layoutSolid"], {})
    if r["tier"] in into:
        raise SystemExit("two records of " + r["layoutSolid"] + " for the tier " + r["tier"])
    with open(os.path.join(ROOT, r["file"]), "rb") as f:
        if len(f.read()) != r["bytes"]:
            raise SystemExit("the file of the record is not the one that lies in the repo: " + r["file"])
    r.pop("what", None)
    sheet = r.get("heightSheet")
    if sheet:
        with open(os.path.join(ROOT, sheet["file"]), "rb") as f:
            if len(f.read()) != sheet["bytes"]:
                raise SystemExit("the height sheet of the record is not the one that lies in the repo: " + sheet["file"])
    into[r["tier"]] = r
missing = [t for t in names if t not in tiers]
if missing:
    raise SystemExit("no record for: " + ", ".join(missing))
for name, made in list(others.items()) + list(fallen.items()) + list(before.items()) + list(plinths.items()) + list(stones.items()):  # a tier another head has no file for draws the file of the next lighter tier that has one (the far heads may be lighter files)
    if heavy[-1] not in made:
        raise SystemExit("no record of " + name + " for the lightest tier, " + heavy[-1])
    for i in range(len(heavy) - 2, -1, -1):
        made.setdefault(heavy[i], made[heavy[i + 1]])
every = list(tiers.values()) + [r for made in list(others.values()) + list(fallen.values()) + list(before.values()) + list(plinths.values()) + list(stones.values()) for r in {id(x): x for x in made.values()}.values()]
table = {
    "what": "The table of the made models of the sample causeway head: a record for each tier of the config, each written by the bake (sculpt_head.py --export --record --tier) and joined by join_records.py. It lies beside the files it names. Read by code by src/scenes/" + unit + "/sample/ and its test.",
    "maps": {},
    "mapsNote": "The sheets that lie beside the files, by material name, for the files of every tier alike, as the look reads them: none. The normal maps of the head lie inside its files, and its height sheets are named a file under mapsByFile, since each tier's file has an unwrap of its own.",
    "mapsByFile": {os.path.basename(r["file"]): {r["heightSheet"]["material"]: {
        "height": os.path.basename(r["heightSheet"]["file"]), "sizePx": r["heightSheet"]["sizePx"], "bytes": {"height": r["heightSheet"]["bytes"]},
        "reads": "height: PNG, one grey channel of 8 bits, linear; 1 on the stone's face and above it, 0 at %s m under it or deeper, an empty texel 1; row 0 of the file is v = 1; it lies on the stone's own places in this file (TEXCOORD_0, the unwrap of the normal map inside) and does not tile; written by this tier's own bake" % r["heightSheet"]["depthM"]}}
        for r in every if r.get("heightSheet")},
    "mapsByFileNote": "The sheets that lie beside one file alone, by the file's last name and then by material name, as the look reads them (its field of Dec 4, 2026, on the lead's note n2422): the height sheet of the stone of each tier's file.",
    "tiers": {t: tiers[t] for t in names},
}
if others:
    table["others"] = {name: {"tiers": {t: made[t] for t in names}} for name, made in others.items()}
    table["othersNote"] = "The other heads of the unit that have a built form, by their names in world/layout.json: for each, the record of the file drawn at each tier of the config. Each is a variant of the sample head, baked by the same script from a data file that variants.py wrote (its draws stand in the record under variant). Where a record's own tier is lighter than the tier it stands under, that head has no file of the heavier tier and draws the lighter one there."
if fallen:
    table["fallen"] = {name: {"tiers": {t: made[t] for t in names}} for name, made in fallen.items()}
    table["fallenNote"] = "The fallen heads of the unit that have a built form, by their names in world/layout.json: for each, the record of the file drawn at each tier of the config. Each is the stone of a variant of the sample head, upright in its file (the record's lying: its height, width and depth in metres); the scene lays it on its side inside its box of the layout. No roots and no ferns yet. Where a record's own tier is lighter than the tier it stands under, that tier draws the lighter file."
if before:
    table["fallenBefore"] = {name: {"tiers": {t: made[t] for t in names}} for name, made in before.items()}
    table["fallenBeforeNote"] = "The fallen heads of the unit before this one on the route that have a built form (the data's fallenBefore; the lead's note n2940 of Dec 5, 2026, point 6), by their names in world/layout.json: for each, the record of the file drawn at each tier of the config, as under fallen. The files lie in this unit's folder, whose bake makes them; the scene lays each over its own box in that unit's area (src/scenes/" + unit + "/sample/head.ts, fallenBeforeHead)."
if mounds:
    if sorted(mounds) != sorted(before):
        raise SystemExit("a mound without its fallen head of the unit before, or a head without its mound: " + ", ".join(sorted(set(mounds) ^ set(before))))
    table["fallenBeforeMounds"] = {name: mounds[name] for name in before}
    table["fallenBeforeMoundsNote"] = "The mounds of silt and broken stone that the fallen heads of the unit before this one rest on (the data's fallenBeforeMound; the lead's note n3010 of Dec 5, 2026, point 3), by the heads' names in world/layout.json: one record each, written by mound.py, its one file drawn at every tier. The record's mound says how high its flat top stands over the bed and how far its plan reaches; the scene sets it on the bed under the head's box (src/scenes/causeway/sample/head.ts, fallenBeforeMound)."
if plinths:
    table["plinths"] = {name: {"tiers": {t: made[t] for t in names}} for name, made in plinths.items()}
    table["plinthsNote"] = "The plinths of the unit's heads that have a built form, by their names in world/layout.json: for each, the record of the file drawn at each tier of the config. Each is courses of cut stone inside the layout's own box of the plinth (the record's plinth: its width, height and depth in metres), the stone alone, by plinth.py on the bake branch; the scene sets it at that box's foot. Where a record's own tier is lighter than the tier it stands under, that tier draws the lighter file."
if stones:
    table["stones"] = {name: {"tiers": {t: made[t] for t in names}} for name, made in stones.items()}
    table["stonesNote"] = "The stone floors and walls of the unit that have a built form (a step, the paved way, a kerb, a side wall, a wing of the platform), by their names in world/layout.json: for each, the record of the file drawn at each tier of the config. Each is slabs and courses of cut stone inside the layout's own box of the thing (the record's stone: its width, height and depth in metres), the stone alone, by stone.py on the bake branch; the scene sets it at that box's foot. The walker's floor is the layout's, never this mesh. Where a record's own tier is lighter than the tier it stands under, that tier draws the lighter file."
if beds:
    table["beds"] = {name: beds[name] for name in here if name in beds}
    table["bedsNote"] = "The beds under the unit's water that have a built form, by their names in world/layout.json: one record each, written by bed.py or, where the record holds a `bake`, by bed_bake.py of the bake branch (a headless Blender script: the record's bake names it, its numbers, the maps it baked and its own reading back of them), its one file drawn at every tier. A bed is the bottom that is seen through the water (the config's noFloor: drawn, never walked). The record's bed says how thick the layout's box is (tallM) and how far its plan reaches along x and z (halfM), by how much at most the sheet of silt falls under the box's top (dipMostM) and never rises over it, within which distances of a thing that stands in the water on it the sheet lies at the box's top and is free to fall (nearM, farM), beside how many such things (flatBeside) and under how many places where the scene lays a fallen head off its box (flatUnder), and how many broken stones lie in the open water, each how far at least under the box's top (stones, stoneUnderTopM). In the file's own axes y is up and the middle of the box's foot lies at the origin; src/scenes/causeway/sample/head.ts sets it there (bed). Metres."
out = os.path.join(ROOT, C["units"][unit]["build"]["models"])
with open(out, "w") as f:
    json.dump(table, f, indent=1)
    f.write("\n")
print("written", C["units"][unit]["build"]["models"], {t: sum(m["triangles"] for m in r["meshes"]) for t, r in table["tiers"].items()}, {name: {t: os.path.basename(r["file"]) for t, r in made.items()} for name, made in others.items()})
