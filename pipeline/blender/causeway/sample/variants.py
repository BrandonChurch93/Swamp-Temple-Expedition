"""The other heads of the causeway, each a variant of the sample head (the lead's note n2500 of Dec 4, 2026,
point 2: every head gets a first built form from the one that stands, "each with a break, lean and root run
of its own"). For every thing of world/layout.json that is of the sample head's kind in its area and is not
the sample head, this writes a data file: the sample head's own (head.json) with a few numbers drawn anew
from a chance stream of that head's own, which is the config's seed and the head's name in the layout. How
far each number may move stands in head.json under `numbers`, each with its name and its note. A thing the
layout turns is a fallen head: it gets a data file too, marked `lying`, with no lean (the bake makes its stone
alone, by --lying: its footing is not worked out for a turned head).

Run from the root of the repo: python3 pipeline/blender/causeway/sample/variants.py <folder for the data files>
It prints, for each head, the file it wrote and the head's name in the layout, a tab between them, and
`lying` after a third tab for a fallen head. A thing an upright head stands on is its plinth: it gets a data
file too, marked `plinth` (the bake makes courses of cut stone inside its box, by --plinth), and `plinth`
after the third tab. A stone floor or wall of the area (a step, the paved way, a kerb, a side wall, a wing of
the platform) gets a data file too, marked `stone` (the bake makes slabs and courses inside its box, by
--stone; it wears the row the data file's stoneRowEach names for its kind, a wall that lies against the steps
theirs), and `stone` after the third tab.
Imports nothing of Blender."""
import math
import copy
import hashlib
import json
import os
import re
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))


def slug(name):
    """A layout name as a file's name: lower case, a hyphen for every run of other signs (as the bake has it)."""
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def others(config, layout, unit):
    """The other heads: (those that get a variant, those the layout turns), in the layout's order."""
    sample = config["units"][unit]["build"]["sampleHead"]["solid"]
    area = [a for a in layout["areas"] if a.get("unit") == unit][0]
    kind = [s["kind"] for s in area["solids"] if s["name"] == sample][0]
    same = [s for s in area["solids"] if s["kind"] == kind and s["name"] != sample]
    return [s for s in same if s.get("turn_y_deg", 0) == 0], [s for s in same if s.get("turn_y_deg", 0) != 0]


def before(config, layout, unit):
    """The fallen heads of the unit before this one on the route (the unit named before it among the config's
    units): the things of the sample head's kind that the layout turns in that unit's area, each with the middle
    of the walker's way there (the mean x of the area's path points). None where the data has no fallenBefore."""
    with open(os.path.join(HERE, "head.json"), encoding="utf-8") as f:
        if "fallenBefore" not in json.load(f)["numbers"]:
            return []
    names = list(config["units"])
    at = names.index(unit)
    if at == 0:
        return []
    sample = config["units"][unit]["build"]["sampleHead"]["solid"]
    kind = [s["kind"] for a in layout["areas"] if a.get("unit") == unit for s in a["solids"] if s["name"] == sample][0]
    area = [a for a in layout["areas"] if a.get("unit") == names[at - 1]][0]
    way = sum(p["p"][0] for p in area["path"]) / len(area["path"])
    return [(s, way) for s in area["solids"] if s["kind"] == kind and s.get("turn_y_deg", 0) != 0]


def bearing(config, layout, unit):
    """The plinths: the things of the unit's area that an upright thing of the sample head's kind stands on
    (the same middle in plan, its top at that head's foot), in the layout's order."""
    sample = config["units"][unit]["build"]["sampleHead"]["solid"]
    area = [a for a in layout["areas"] if a.get("unit") == unit][0]
    kind = [s["kind"] for s in area["solids"] if s["name"] == sample][0]
    heads = [s for s in area["solids"] if s["kind"] == kind and s.get("turn_y_deg", 0) == 0]
    near = lambda a, b: abs(a - b) < 1e-9
    return [s for s in area["solids"] if s["kind"] != kind and "size" in s and any(
        near(s["centre"][0], h["centre"][0]) and near(s["centre"][2], h["centre"][2]) and near(s["centre"][1] + s["size"][1] / 2, h["centre"][1] - h["size"][1] / 2) for h in heads)]


def stones(config, layout, unit):
    """The stone floors and walls: the things of the unit's area of a kind the config counts among the unit's
    floors or solids (units.<unit>.build.kinds) that are not of the sample head's kind, bear no head and are
    not named by the config as no floor (noFloor: the bed), in the layout's order."""
    build = config["units"][unit]["build"]
    area = [a for a in layout["areas"] if a.get("unit") == unit][0]
    kind = [s["kind"] for s in area["solids"] if s["name"] == build["sampleHead"]["solid"]][0]
    kinds = build["kinds"]["floors"] + build["kinds"]["solids"]
    bears = [s["name"] for s in bearing(config, layout, unit)]
    return [s for s in area["solids"] if "size" in s and s["kind"] in kinds and s["kind"] != kind and s["name"] not in bears and s["name"] not in build.get("noFloor", [])]


def box_gap(a, b):
    """How far apart two boxes of the layout stand, unturned: the largest of the three gaps along the axes (under 0
    where the boxes overlap)."""
    return max(abs(a["centre"][i] - b["centre"][i]) - (a["size"][i] + b["size"][i]) / 2 for i in range(3))


def stone_row(numbers, floors, kinds, thing, things):
    """The key under the data's `materials` of the row a stone floor or wall wears: its kind's entry of stoneRowEach.
    A thing that is no floor takes the row of the first floor, in the layout's order, whose box lies within
    stoneAgainstM of its own, where that floor's row is another than the first floor kind's."""
    each = numbers["stoneRowEach"]["v"]
    if thing["kind"] not in floors:
        for other in things:
            if other["kind"] in floors and each[kinds.index(other["kind"])] != each[0] and box_gap(thing, other) <= numbers["stoneAgainstM"]["v"]:
                return each[kinds.index(other["kind"])]
    return each[kinds.index(thing["kind"])]


def variant(data, seed, name, place=None, roots=None):
    """The data of one other head: a deep copy of the sample head's with its own draws. Returns (data, what was drawn).
    `place` is given for an upright other head alone: its place among them in the layout's order, by which it takes
    its own share of the roots, of their thickness, of the trunk's height and of the band's break, and whether
    it bears the flat disc and the fringe (the lists of
    head.json that end in `Each`); no draw is added for it, so what the chance stream gave a head before stays.
    `roots` is given for a fallen head that lies in roots, where the data has the two numbers for it
    (fallenRootKeepThick): the share of the roots it keeps and by how much each is thicker; no draw is added for it either.
    An upright other head the data leaves bare (variantBareEach) keeps no root at all and says so (`standingBare` in
    its data, `bare` in what it says); no draw is added or left out for it."""
    d = copy.deepcopy(data)
    n = d["numbers"]
    own = int(hashlib.sha256(name.encode("utf-8")).hexdigest()[:8], 16)
    rng = np.random.default_rng([seed, own])
    v = lambda key: n[key]["v"]
    said = {"head": name, "seedAdd": int(rng.integers(1, v("variantSeedMost") + 1))}
    if "variantRootLists" in n:  # an other head's roots are drawn from the lists as they stood when it was baked: an entry the sample head has changed since stands here as it was, by its list and its place in it, until that head is held beside the picture with the sample head's
        for key, rows in v("variantRootLists").items():
            for at, row in rows.items():
                n[key]["v"][int(at)] = copy.deepcopy(row)
    if "variantRootCount" in n:  # and from as many entries as it was baked with: what the sample head has gained at a list's end since is not an other head's
        for key, count in v("variantRootCount").items():
            del n[key]["v"][int(count):]
    if "variantTrunk" in n:  # and its trunk keeps the radii and the flare it was baked with (take 38: the sample head's tree stands on a wider foot)
        for key, row in v("variantTrunk").items():
            n[key]["v"][:len(row)] = copy.deepcopy(row)
    if "variantKept" in n:  # and whole numbers the sample head has changed since this thing was baked stand as they stood, each by its name (take 39: the eye's hollow, the pale spots)
        free = v("variantKeptFreeEach")[place] if place is not None and "variantKeptFreeEach" in n else []  # an upright other head that has been held beside the picture with the sample head's value of a name takes it (take 40: the near right head's eye and spots)
        for key, row in v("variantKept").items():
            if key in free:
                continue
            n[key]["v"] = copy.deepcopy(row)
        if free:
            said["keptFree"] = sorted(free)
    as_baked = {key: copy.deepcopy(v(key)) for key in ("roots", "rootsNotHeldOff")}
    turn, keep, thick, side, least = v("variantRootTurnDeg"), v("variantRootKeep"), v("variantRootThick"), v("variantRootSideDeg"), v("variantRootLeastM")
    more, side_more = 1.0, 1.0
    if place is not None:
        keep, more = v("variantRootKeepEach")[place], v("variantRootThickEach")[place]
        if "variantRootSideThickEach" in n:  # an upright other head may bear thicker roots at its sides and its back alone, its face as open as it was (take 41: the far left head); no draw is added for it
            side_more = v("variantRootSideThickEach")[place]
    if roots is not None:
        keep, more = roots
    for key in ("roots", "rootsNotHeldOff"):
        gone, moved = [], 0
        rows = v(key)
        for i, row in enumerate(rows):
            if row is None:
                continue
            draws = rng.random(3)  # three draws a root, whatever becomes of it, so that one root's lot does not move the next root's
            if i > 0 and draws[0] > keep:  # the first root of a list stays: the sure fork is named by its place
                rows[i] = None
                gone.append(i)
                continue
            also = 1.0
            if abs(row[0]) >= side and abs(row[1]) >= side:  # a root of the side or the back is turned about the head; a root of the face keeps its line, so the face stays as open
                by = (2 * draws[1] - 1) * turn
                row[0], row[1] = round(row[0] + by, 2), round(row[1] + by, 2)
                moved += 1
                also = side_more  # and it alone is laid thicker where the data says so for this head
            by = thick[0] + (thick[1] - thick[0]) * draws[2]
            row[2], row[3] = round(max(row[2] * by * more * also, least), 4), round(max(row[3] * by * more * also, least), 4)
        said[key] = {"takenOut": gone, "turned": moved}
    lo, hi = v("variantLeanDeg")
    d["lean"] = [round(float(lo + (hi - lo) * rng.random()), 2), round(float(360 * rng.random()), 1)]
    lo, hi = v("variantBandBreakAt")
    n["bandBreak"]["v"][0] = round(float(lo + (hi - lo) * rng.random()), 3)
    lo, hi = v("variantChips")
    n["chipCount"]["v"] = int(rng.integers(lo, hi + 1))
    n["keptTriangles"]["v"] = v("variantKeptTriangles")
    if "variantRootEase" in n:  # an other head's roots keep the easing and the thickness they were baked with, until that head is held beside the picture with the sample head's
        n["rootEase"]["v"] = list(v("variantRootEase"))
        n["rootThickFrom"]["v"] = list(v("variantRootThickFrom"))
        n["rootOpenLead"]["v"] = v("variantRootOpenLead")
    if "variantRootSway" in n:  # and the swing round the head (take 37: the sample head's roots swing further, so that they cross)
        n["rootSway"]["v"] = list(v("variantRootSway"))
    if "variantRootBridgeM" in n:  # and the width of the hollows they bridge
        n["rootBridgeM"]["v"] = v("variantRootBridgeM")
    if "variantRootFlare" in n:  # and the swelling toward the foot and the flattening on the stone (take 32: the sample head's roots stand rounder and thinner at the foot)
        n["rootFlare"]["v"] = list(v("variantRootFlare"))
        n["rootFlat"]["v"] = list(v("variantRootFlat"))
    if "variantFaceKept" in n:  # an other head keeps the nose and the lips it was baked with, each number by its name (take 33: the sample head's nose stands further out with steeper sides, its lips are fuller on a narrower mouth), until it is held beside the picture with the sample head's; a head with numbers of its own for these names takes those further down, as before
        for key, value in v("variantFaceKept").items():
            n[key]["v"] = copy.deepcopy(value)
    if "variantRootHollowReachM" in n:  # and the reach of the shade where a root lies on the stone
        n["rootHollowReachM"]["v"] = v("variantRootHollowReachM")
    if place is not None and "variantProudToneEach" in n and "proudTone" in n:  # an upright other head has its own tone of the whole stone and its own gain where the carving stands proud (take 37: the far heads darker, with less gain)
        n["proudTone"]["v"][0], n["proudTone"]["v"][1] = (float(x) for x in v("variantProudToneEach")[place])
        said["proudTone"] = list(n["proudTone"]["v"][:2])
    if place is not None and "variantRootToneEach" in n and "rootTone" in n:  # an upright other head may bear paler or darker bark than the others (take 42: the far left head, whose roots in the picture stand near its stone's own tone); no draw is added for it
        tone_more = float(v("variantRootToneEach")[place])
        if tone_more != 1.0:  # said only where it changes the bark, so that a head baked before the number stood says what it said
            n["rootTone"]["v"] = round(float(n["rootTone"]["v"]) * tone_more, 4)
            said["rootTone"] = n["rootTone"]["v"]
    if place is not None and "variantMossShareEach" in n:  # an upright other head may keep a share of its moss alone (take 42: the far heads, grey in the picture); bake.py reads the name where it stands
        moss_share = float(v("variantMossShareEach")[place])
        if moss_share != 1.0:  # the name is written only where it changes the moss, so that a head with 1 bakes as it was baked
            n["mossShare"] = {"v": moss_share, "note": "The share of all its moss this head's stone keeps (the data's variantMossShareEach, by its place among the upright other heads)."}
            said["mossShare"] = moss_share
    if place is not None and "variantRootHollowReachEach" in n:  # an upright other head may be shaded from as far off the stone as the sample head (take 27: the far left head); no draw is added for it
        n["rootHollowReachM"]["v"] = v("variantRootHollowReachEach")[place]
    if place is not None:
        share = v("variantTrunkEach")[place]
        tk = n["trunk"]["v"]  # its fourth number is how high it stands over the crown, its fifth its lean at the top: both by the same share, so its slope stays
        tk[3], tk[4] = round(tk[3] * share, 3), round(tk[4] * share, 4)
        n["bandBreak"]["v"][2] = round(n["bandBreak"]["v"][2] * v("variantBandBreakSizeEach")[place], 3)
        said.update({"place": place, "rootKeep": keep, "rootThick": more, "trunkHighM": tk[3], "bandBreakM": n["bandBreak"]["v"][2]})
        if side_more != 1.0:  # said only where it changes a root, so that a head baked before the number stood says what it said
            said["rootSideThick"] = side_more
        if (v("variantFlatDiscEach")[place] or v("variantFringeEach")[place]) and "variantDiscCarve" in n:  # the head that bears the disc or the fringe has numbers of its own in the place of the sample head's, each by its name in this file (as fallenCarve gives a fallen head its own)
            for key, value in v("variantDiscCarve").items():
                n[key]["v"] = copy.deepcopy(value)
            said["carve"] = sorted(v("variantDiscCarve"))
        n["flatDisc"]["v"][0], n["fringe"]["v"][0] = v("variantFlatDiscEach")[place], v("variantFringeEach")[place]
        if n["flatDisc"]["v"][0] or n["fringe"]["v"][0]:  # said of the head that bears them alone, so that the record of a head without reads as its bake wrote it
            said.update({"flatDisc": n["flatDisc"]["v"][0], "fringeRods": n["fringe"]["v"][0]})
            n["keptTriangles"]["v"] = v("variantDiscKeptTriangles")  # the disc and the rods add seams: fewer triangles keep the stone under stonePointsUnder
        if n["fringe"]["v"][0] and "variantFringeBand" in n:  # as a fallen head that bears a fringe: the break and the bites are cut after the fringe is laid and would bite it off
            band = v("variantFringeBand")
            n["bandBreak"]["v"][2] = round(n["bandBreak"]["v"][2] * band["breakShare"], 3)
            n["bandChips"]["v"] = list(band["bandChips"])
            said.update({"bandBreakM": n["bandBreak"]["v"][2], "bandBites": n["bandChips"]["v"][0]})
    if roots is not None:
        said.update({"rootKeep": keep, "rootThick": more})
    if place is not None and "variantBareEach" in n and v("variantBareEach")[place]:  # a head the unit's picture has plain: no root stays on it, the first of a list neither; drawn above all the same, so that its other draws stand where they stood
        for key in ("roots", "rootsNotHeldOff"):
            said[key] = {"takenOut": [i for i, row in enumerate(as_baked[key]) if row is not None], "turned": 0}
            n[key]["v"] = [None for _ in v(key)]
        d["standingBare"] = said["bare"] = True  # the bake lays no root and sets no fern: the file holds the stone alone
    d["seedAdd"] = said["seedAdd"]
    said.update({"lean": d["lean"], "bandBreakAt": n["bandBreak"]["v"][0], "chipCount": n["chipCount"]["v"], "keptTriangles": n["keptTriangles"]["v"]})
    said["note"] = "What variants.py drew for this head from its own chance stream (the config's seed and the head's name in the layout); every other number is the sample head's."
    d["variant"] = said
    return d, said


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(ROOT, "config", "showcase.json")) as f:
        config = json.load(f)
    with open(os.path.join(ROOT, "world", "layout.json")) as f:
        layout = json.load(f)
    with open(os.path.join(HERE, "head.json"), encoding="utf-8") as f:
        data = json.load(f)
    unit = os.path.basename(os.path.dirname(HERE))
    stand, turned = others(config, layout, unit)
    for place, s in enumerate(stand):
        d, _ = variant(data, config["seed"], s["name"], place)
        path = os.path.join(out, slug(s["name"]) + ".json")
        with open(path, "w", encoding="utf-8") as f:
            f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
        print(path + "\t" + s["name"])
    area = [a for a in layout["areas"] if a.get("unit") == unit][0]
    way = sum(p["p"][0] for p in area["path"]) / len(area["path"])  # the middle of the walker's way, as the scene takes it (src/scenes/causeway/sample/head.ts, fallenHead)
    standing = [s for s in area["solids"] if s["name"] == config["units"][unit]["build"]["sampleHead"]["solid"]][0]["size"]
    lying = [(s, data, way) for s in turned]
    for s, own_way in before(config, layout, unit):  # the fallen heads of the unit before this one on the route: the same form, with the numbers of fallenBefore in the place of the ones a side
        own = copy.deepcopy(data)
        for key, value in own["numbers"]["fallenBefore"]["v"].items():
            was = own["numbers"][key]["v"]
            own["numbers"][key]["v"] = [value, value] if isinstance(was, list) and not isinstance(value, list) else copy.deepcopy(value)  # a number a side takes the one number for both sides; a number that is a list itself (fallenMoss) is taken whole
        lying.append((s, own, own_way))
    for s, data_of, way in lying:
        numbers = data_of["numbers"]
        in_roots = "fallenRootsEach" in numbers and numbers["fallenRootsEach"]["v"][0 if s["centre"][0] < way else 1]
        own_roots = numbers["fallenRootKeepThick"]["v"] if in_roots and "fallenRootKeepThick" in numbers else None  # a fallen head in roots: fewer and thicker, as the unit's approved picture has them
        d, said = variant(data_of, config["seed"], s["name"], roots=own_roots)
        for of in (d, said):
            of.pop("lean", None)  # a fallen head lies: the scene lays it on its side, nothing leans
        d["lying"] = said["lying"] = True
        if "fallenStone" in d["materials"]:  # a fallen head wears a stone row of its own (the lead's note n2940, point 3): the bake names the stone's mesh and its height sheet's line by it
            d["materials"] = dict(d["materials"], stone=d["materials"]["fallenStone"])
        n = d["numbers"]
        side = 0 if s["centre"][0] < way else 1
        if "fallenSizeShare" in n:  # the same carving as a standing head, lying: its own size, larger than its box of the layout
            d["lyingSizeM"] = said["lyingSizeM"] = [round(v * n["fallenSizeShare"]["v"][side], 4) for v in standing]
            d["lyingShare"] = n["fallenSizeShare"]["v"][side]  # the bake builds the carving at the standing head's size and brings it to this share whole: the numbers of the shape that are in metres were set for the standing head
        if "fallenTiltDeg" in n:  # the way up as the scene lays the head, in the file's own axes (x right, y back, z up): moss and wet go by it
            over = math.radians(-(1 if side else -1) * (90 - n["fallenTiltDeg"]["v"][side]))
            # the scene turns the head about its own long line first (fallenFaceUpDeg, src/scenes/causeway/sample/head.ts, fallenHead), then lays it over: the way up goes back through both
            about = math.radians(-(1 if side else -1) * n["fallenFaceUpDeg"]["v"][side]) if "fallenFaceUpDeg" in n else 0.0
            d["lyingUp"] = said["lyingUp"] = [round(math.sin(over) * math.cos(about), 6), round(-math.sin(over) * math.sin(about), 6) + 0.0, round(math.cos(over), 6)]
        if "fallenCarve" in n:  # a fallen head is seen from afar: its own, deeper carving in place of the standing head's, each number by its name
            for key, value in n["fallenCarve"]["v"].items():
                n[key]["v"] = copy.deepcopy(value)
            said["carve"] = sorted(n["fallenCarve"]["v"])
        if "fallenCarveEach" in n and n["fallenCarveEach"]["v"][side]:  # a fallen head is the same carving as a standing one, lying: each takes what its standing twin has of its own over the common numbers above, each number by its name (the head left of the walker's way, then the head right of it)
            for key, value in n["fallenCarveEach"]["v"][side].items():
                n[key]["v"] = copy.deepcopy(value)
            said["carveOwn"] = sorted(n["fallenCarveEach"]["v"][side])
        if "fallenPaleSpotsEach" in n and n["fallenPaleSpotsEach"]["v"][side]:  # a fallen head with pale lichen spots of its own (take 40), in the place of the standing heads' numbers; the bake lays spots on a lying head only where its data says so
            n["paleSpots"]["v"] = list(n["fallenPaleSpotsEach"]["v"][side])
            d["lyingSpots"] = said["lyingSpots"] = True
        if "fallenRootsEach" in n and n["fallenRootsEach"]["v"][side]:  # a fallen head in a net of roots: the trunk broken off to a knot on the crown, the roots as this head's own chance stream drew them
            d["lyingRoots"] = said["lyingRoots"] = True
            tk = n["trunk"]["v"]
            tk[3], tk[4] = round(tk[3] * n["fallenTrunkShare"]["v"], 3), round(tk[4] * n["fallenTrunkShare"]["v"], 4)
            said["trunkHighM"] = tk[3]
            if "fallenRootFoot" in n:  # at the break there is no plinth to run on over: the roots end at the foot
                n["rootFoot"]["v"] = list(n["fallenRootFoot"]["v"])
            if "fallenRootHollowReachM" in n:  # its roots are shaded from as far off the stone as the sample head's (take 26), in the place of the other heads' number
                n["rootHollowReachM"]["v"] = n["fallenRootHollowReachM"]["v"]
            if "fallenRootsOwn" in n:  # roots of its own, each laid at the end of the list the data names: after this head's draws, so no draw is added or moved, and not made thicker
                for key, rows in n["fallenRootsOwn"]["v"].items():
                    n[key]["v"] = list(n[key]["v"]) + copy.deepcopy(rows)
                said["rootsOwn"] = {key: len(rows) for key, rows in n["fallenRootsOwn"]["v"].items()}
        if "fallenFlatDiscEach" in n:
            n["flatDisc"]["v"][0], n["fringe"]["v"][0] = n["fallenFlatDiscEach"]["v"][side], n["fallenFringeEach"]["v"][side]
            if n["flatDisc"]["v"][0] or n["fringe"]["v"][0]:
                said.update({"flatDisc": n["flatDisc"]["v"][0], "fringeRods": n["fringe"]["v"][0]})
            if n["fringe"]["v"][0] and "fallenFringeBand" in n:  # the band's break and the bites out of its lower edge are cut after the fringe is laid and would bite it off: a fallen head that bears a fringe keeps a share of the break and bites of its own
                keep = n["fallenFringeBand"]["v"]
                n["bandBreak"]["v"][2] = round(n["bandBreak"]["v"][2] * keep["breakShare"], 3)
                n["bandChips"]["v"] = list(keep["bandChips"])
                said.update({"bandBreakM": n["bandBreak"]["v"][2], "bandBites": n["bandChips"]["v"][0]})
        path = os.path.join(out, slug(s["name"]) + ".json")
        with open(path, "w", encoding="utf-8") as f:
            f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
        print(path + "\t" + s["name"] + "\tlying")
    for s in bearing(config, layout, unit):
        d, said = variant(data, config["seed"], s["name"])
        for of in (d, said):
            of.pop("lean", None)  # a plinth stands in its box: nothing leans
        d["plinth"] = said["plinth"] = True
        path = os.path.join(out, slug(s["name"]) + ".json")
        with open(path, "w", encoding="utf-8") as f:
            f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
        print(path + "\t" + s["name"] + "\tplinth")
    for s in stones(config, layout, unit):
        d, said = variant(data, config["seed"], s["name"])
        for of in (d, said):
            of.pop("lean", None)  # a floor or a wall stands in its box: nothing leans
        d["stone"] = said["stone"] = True
        floors = config["units"][unit]["build"]["kinds"]["floors"]  # each kind wears the row the data names for it; a wall against the steps wears theirs
        d["materials"] = dict(d["materials"], stone=d["materials"][stone_row(d["numbers"], floors, floors + config["units"][unit]["build"]["kinds"]["solids"], s, stones(config, layout, unit))])
        if "stoneOwnEach" in d["numbers"]:  # a kind of stone thing has numbers of its own in the place of the common ones, each by its name: by the place of its kind among the config's kinds, the floors first, then the solids
            kinds = floors + config["units"][unit]["build"]["kinds"]["solids"]
            own = d["numbers"]["stoneOwnEach"]["v"][kinds.index(s["kind"])]
            for key, value in own.items():
                d["numbers"][key]["v"] = copy.deepcopy(value)
            if own:
                said["stoneOwn"] = sorted(own)
        path = os.path.join(out, slug(s["name"]) + ".json")
        with open(path, "w", encoding="utf-8") as f:
            f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
        print(path + "\t" + s["name"] + "\tstone")


if __name__ == "__main__":
    main()
