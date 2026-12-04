"""Joins the records the bake wrote, one a tier (sculpt_head.py --export --record, on the bake branch), into
the table of the made models that the config names (units.<unit>.build.models, the unit being the folder
this script lies under). Run from the root of the repo: python3 join_records.py <record> <record> ...
Imports nothing of Blender."""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
with open(os.path.join(ROOT, "config", "showcase.json")) as f:
    C = json.load(f)
unit = os.path.basename(os.path.dirname(HERE))
tiers = {}
for path in sys.argv[1:]:
    with open(path) as f:
        r = json.load(f)
    if r["tier"] in tiers:
        raise SystemExit("two records for the tier " + r["tier"])
    with open(os.path.join(ROOT, r["file"]), "rb") as f:
        if len(f.read()) != r["bytes"]:
            raise SystemExit("the file of the record is not the one that lies in the repo: " + r["file"])
    r.pop("what", None)
    sheet = r.get("heightSheet")
    if sheet:
        with open(os.path.join(ROOT, sheet["file"]), "rb") as f:
            if len(f.read()) != sheet["bytes"]:
                raise SystemExit("the height sheet of the record is not the one that lies in the repo: " + sheet["file"])
    tiers[r["tier"]] = r
missing = [t for t in C["tiers"] if isinstance(C["tiers"][t], dict) and t not in tiers]
if missing:
    raise SystemExit("no record for: " + ", ".join(missing))
table = {
    "what": "The table of the made models of the sample causeway head: a record for each tier of the config, each written by the bake (sculpt_head.py --export --record --tier) and joined by join_records.py. It lies beside the files it names. Read by code by src/scenes/" + unit + "/sample/ and its test.",
    "maps": {},
    "mapsNote": "The sheets that lie beside the files, by material name, for the files of every tier alike, as the look reads them: none. The normal maps of the head lie inside its files, and its height sheets are named a file under mapsByFile, since each tier's file has an unwrap of its own.",
    "mapsByFile": {os.path.basename(r["file"]): {r["heightSheet"]["material"]: {
        "height": os.path.basename(r["heightSheet"]["file"]), "sizePx": r["heightSheet"]["sizePx"], "bytes": {"height": r["heightSheet"]["bytes"]},
        "reads": "height: PNG, one grey channel of 8 bits, linear; 1 on the stone's face and above it, 0 at %s m under it or deeper, an empty texel 1; row 0 of the file is v = 1; it lies on the stone's own places in this file (TEXCOORD_0, the unwrap of the normal map inside) and does not tile; written by this tier's own bake" % r["heightSheet"]["depthM"]}}
        for t, r in ((t, tiers[t]) for t in C["tiers"] if t in tiers) if r.get("heightSheet")},
    "mapsByFileNote": "The sheets that lie beside one file alone, by the file's last name and then by material name, as the look reads them (its field of Dec 4, 2026, on the lead's note n2422): the height sheet of the stone of each tier's file.",
    "tiers": {t: tiers[t] for t in C["tiers"] if t in tiers},
}
out = os.path.join(ROOT, C["units"][unit]["build"]["models"])
with open(out, "w") as f:
    json.dump(table, f, indent=1)
    f.write("\n")
print("written", C["units"][unit]["build"]["models"], {t: sum(m["triangles"] for m in r["meshes"]) for t, r in table["tiers"].items()})
