# Lays the three files of `sunken.py` (branch `agent/hero-bake`) into the two sets of the flooded room and writes
# their rows into the two tables. No Blender, no picture.
#   python3 pipeline/blender/flooded/sunken_table.py <out> <the commit of sunken.py on agent/hero-bake>
# `<out>` is the folder `sunken.py` wrote: `<out>/<tier>/<file>.glb` and `<out>/<tier>/record.json` for each tier of
# `sunken.json`. In each table the three rows take the new file's materials, triangles, bytes and sum; the table's
# count of triangles is the sum of its rows again; the key `sunken` holds what the bake said of each piece. No other
# row and no other key of a table is changed: what `stone.things` says of these three things is of the files that
# stood here before, and the key `sunken` says so.
import hashlib
import json
import os
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
out, commit = sys.argv[1], sys.argv[2]
data = json.load(open(os.path.join(ROOT, "pipeline/blender/flooded/sunken.json")))
for tier, where in data["tiers"].items():
    record = json.load(open(os.path.join(out, tier, "record.json")))
    path = os.path.join(ROOT, where["folder"], "models.json")
    table = json.load(open(path))
    for made in record["parts"]:
        raw = open(os.path.join(out, tier, made["file"]), "rb").read()
        assert hashlib.sha256(raw).hexdigest() == made["sha256"] and len(raw) == made["bytes"], made["file"]
        row = next(r for r in table["parts"] if r["part"] == made["part"])
        assert row["file"] == made["file"], made["file"]
        shutil.copyfile(os.path.join(out, tier, made["file"]), os.path.join(ROOT, where["folder"], made["file"]))
        row.update({"materials": made["materials"], "triangles": made["triangles"], "bytes": made["bytes"], "sha256": made["sha256"]})
    table["triangles"] = sum(r["triangles"] for r in table["parts"])
    table["sunken"] = {
        "note": "Three things under the water, each made anew as a built piece by the script named here (the deputy's note n4016 of Dec 11, 2026, 1:09 AM MT): a first pass, judged by no eye. What `stone.things` of this table says of these three things is of the files that stood here before.",
        "script": {"branch": "agent/hero-bake", "commit": commit, "path": "pipeline/blender/flooded/sunken.py"},
        "data": "pipeline/blender/flooded/sunken.json",
        "blender": record["blender"],
        "parts": [{"part": m["part"], "thing": m["thing"], **m["facts"]} for m in record["parts"]],
    }
    open(path, "w").write(json.dumps(table, indent=1))
    print(tier, where["folder"], "triangles", table["triangles"], [(m["file"], m["triangles"], m["bytes"]) for m in record["parts"]])
