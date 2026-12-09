"""Scratch (n3434, n3437): writes t1/pairs.txt of the proof branch from the files that lie in t1/A and t1/B there. Every figure is read from a file by code; no still is opened as a picture."""
import json, os, re, subprocess, hashlib, sys
R = "/home/user/workspace/hero-pairs/t1/"
sh = lambda c: subprocess.check_output(c, shell=True, text=True).strip()
now = sh("TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y'")
TB = open(R + "treeB.txt").read().strip() if os.path.exists(R + "treeB.txt") else ""
HEADS = {"A": "1ae62470a4108e88a644ba32346c424128668f49", "B": "84ccf40d59186aaaf8ff218db1478d13c3b7ee64"}
WHAT = {"A": "BEFORE, main", "B": "AFTER, the creatures' head that note n3434 names (it names it as origin/agent/creatures-take38; see the notes at the end)"}
out = ["t1/pairs.txt: the proof draw of note n3434 (the deputy, Dec 9, 2026), one judged row, `roots.walker`, by hero_second_builder on its own machine.",
       "Written " + now + " (the clock, `TZ=America/Boise date`) by the scratch script `pairs.py` that lies beside this file. This branch is never merged anywhere and is never a base. Nothing is offered and nothing is judged here.",
       "Machine: " + sh("nproc") + " cores (`nproc`), boot id " + sh("cat /proc/sys/kernel/random/boot_id") + " (`/proc/sys/kernel/random/boot_id`).",
       "Each tree: a scratch git worktree under `out/work/` of my main clone, detached at the named head, `git status --short` empty before each draw (the first line of each log), the page built there by `npm run build` (`build.log`). Each tree's tracked files are hard links of my main clone's or of the other tree's where the blobs are the same (two full checkouts did not fit the disk); tree A was held against its head's tree by git with a fresh index after its two draws (0 of 3,142 tracked files differ; nothing untracked beside what git ignores)" + TB + ".",
       "Tools named: file sha256 = `sha256sum`; pixel hash = the record's own `pixelSha256`, written by the build's still tool (`tools/still.mjs`); times = `date` in the scratch script `draw.sh`, which wraps the one command; seconds = end minus start of that command by `date +%s`; the draw's own seconds = the record's `seconds` and `loadSeconds`; least free disk = `df -m /` read before the draw and every 15 s while it ran; differing px = `compare.py` (PIL reads the pixels, numpy counts; a px differs when any channel differs).", ""]
recs = {}
for h in ("A", "B"):
    out.append("== t1/%s/ : %s, tree %s ==" % (h, WHAT[h], HEADS[h]))
    for kind in ("film", "ids"):
        stem = "view-roots.walker-%sfilm-2720x1530" % ("" if kind == "film" else "ids-")
        png, rec, log = R + h + "/" + stem + ".png", R + h + "/" + stem + ".json", R + h + "/" + h + "-" + kind + ".log"
        if not (os.path.exists(png) and os.path.exists(rec) and os.path.exists(log)):
            out.append("- %s %s: not here as this is written." % (WHAT[h].split(",")[0], kind)); continue
        d = json.load(open(rec)); L = open(log).read().split("\n"); recs[h + kind] = d
        s256 = sh("sha256sum " + png).split()[0]
        assert s256 == d["sha256"], (png, "the file's sha256 is not the record's")
        assert d["drawnBy"]["commit"] == HEADS[h] and d["drawnBy"]["changed"] is False and d["code"]["commit"] == HEADS[h] and d["code"]["commitDirty"] is False, png
        assert L[0].endswith("HEAD %s, git status --short lines 0" % HEADS[h]), L[0]
        cmd = [l for l in L if l.startswith("command: ")][0][9:].strip(); st = [l for l in L if l.startswith("start ")][0]; en = [l for l in L if l.startswith("end ")][-1]
        m = re.search(r"seconds (\d+); exit (\d+); least free (\d+) MB", en); assert m and m.group(2) == "0", en
        out += ["- %s %s: `%s/%s.png` (%d bytes, %d by %d, tier %s, diagnostic %s), record `%s.json`, log `%s-%s.log`." % (WHAT[h].split(",")[0], kind, h, stem, os.path.getsize(png), d["width"], d["height"], d["tier"], d["diagnostic"], stem, h, kind),
                "  file sha256 %s (the same in the record)" % s256, "  pixel hash  %s" % d["pixelSha256"],
                "  command: `%s`" % cmd, "  %s; %s; %s s command start to end; the draw's own %s s to draw, %s s to load; exit 0" % (st.split(" (")[0], en.split(" (")[0], m.group(1), d["seconds"], d["loadSeconds"]),
                "  least free disk %s MB; free before the draw %s MB" % (m.group(3), re.search(r"free (\d+) MB", st).group(1)),
                "  record: drawnBy.commit %s, changed false; code.commit the same, commitDirty false; made %s" % (d["drawnBy"]["commit"], d["made"])]
    out.append("")
def same(a, b):
    keys = ("versions", "browser", "graphics"); diff = [k for k in keys if a[k] != b[k]]
    ma = {k: v for k, v in a["machine"].items() if k != "freeMemoryGb"}; mb = {k: v for k, v in b["machine"].items() if k != "freeMemoryGb"}
    if ma != mb: diff.append("machine")
    return diff
if recs:
    ks = sorted(recs); a = recs[ks[0]]
    out.append("== The records' machine, graphics, browser and versions ==")
    out.append("- Read from the records by code (%s): %s" % (", ".join(ks), "; ".join("%s against %s: %s" % (ks[0], k, ("the same" if not same(a, recs[k]) else "DIFFERS in " + ", ".join(same(a, recs[k])))) for k in ks[1:]) or "one record only") + " (compared: `versions`, `browser`, `graphics` whole, and `machine` without `freeMemoryGb`, which is the free memory at the draw).")
    out.append("- %s: machine %s; browser %s; graphics.renderer %s; versions %s" % (ks[0], json.dumps({k: v for k, v in a["machine"].items()}), json.dumps(a["browser"]), a["graphics"]["renderer"], json.dumps(a["versions"])))
    out.append("")
out.append("== The pairs, differing px by code ==")
C = R + "compare.json"
if os.path.exists(C):
    c = json.load(open(C))
    out.append("- Tool: the scratch script `compare.py` beside this file (PIL reads each PNG's px, numpy counts; a px differs when any of its four channels differs). A px is ON THE ANIMAL when the BEFORE ids still or the AFTER ids still shows a part of the unit `spider` there (%s), else OFF it. A px's part is read from its colour in an ids still, as the head of `compare.py` says. See-through models (a part whose row in a `models.json` names a material with clear01 over 0 in config/look.json), read by code from both trees: %s." % (", ".join(c["animalParts"]), ", ".join(c["seeThroughModels"])))
    out.append("- The animal's px in the ids stills: before %d, after %d (read exact: %d and %d; by proportion: %d and %d)." % (c["animalPx"]["before"], c["animalPx"]["after"], c["animalPxByRead"]["before"]["exact"], c["animalPxByRead"]["after"]["exact"], c["animalPxByRead"]["before"]["by proportion"], c["animalPxByRead"]["after"]["by proportion"]))
    for k in ("film", "ids"):
        p = c[k]; dd = c[k + "Differing"]
        out.append("- THE %s PAIR: %s. %d of %d px differ (%d by %d; box %s; largest difference of a channel %d of 255). ON the animal %d px; OFF the animal %d px%s." % (k.upper(), "DIFFERS" if p["differingPx"] else "DOES NOT DIFFER", p["differingPx"], p["pixels"], p["size"][0], p["size"][1], json.dumps(p["box"]), p["largestChannelDifference"], dd["onTheAnimal"], dd["offTheAnimal"], (", box %s, largest difference of a channel %d of 255" % (json.dumps(dd["offTheAnimalBox"]), dd["offTheAnimalLargestChannelDifference"])) if dd["offTheAnimal"] else ""))
        if dd["offTheAnimal"]:
            w = dd["offTheAnimalWithinPxOfTheAnimal"]; f = dd["offTheAnimalFartherThan8Px"]
            out.append("    of the px off the animal: within 1 px of a px of the animal %d, within 2 px %d, within 4 px %d, within 8 px %d; farther than 8 px %d%s." % (w["1"], w["2"], w["4"], w["8"], f["px"], (", box " + json.dumps(f["box"])) if f["px"] else ""))
            b2 = dd["offTheAnimalFartherThan2PxByDistance"]; b4 = b2["fartherThan4Px"]
            out.append("    for note n3445, by distance to the nearest px of the animal AS MY OWN NORMAL IDS STILLS SHOW IT (not the lead's mask, which I do not hold): farther than 2 px: %d px%s; farther than 4 px: %d px%s." % (b2["px"], (", box %s, farthest %s px, largest step %d of 255, %d of them with a step over 4, %s in 100 of the pair's differing px" % (json.dumps(b2["box"]), b2["farthestDistancePx"], b2["largestChannelDifference"], b2["withAStepOver4Of255"], b2["in100OfTheRowsDifferingPx"])) if b2["px"] else "", b4["px"], (", box %s, largest step %d of 255" % (json.dumps(b4["box"]), b4["largestChannelDifference"])) if b4["px"] else ""))
            for side, key in (("BEFORE", "offTheAnimalByPartInBeforeIds"), ("AFTER", "offTheAnimalByPartInAfterIds")):
                rows = dd[key]; clear = sum(r["px"] for r in rows if r["seeThroughModel"]); other = sum(r["px"] for r in rows if not r["seeThroughModel"])
                out.append("    off the animal, by what the %s ids still shows there: on a see-through model's id colour %d px; on any other colour %d px (%d colours in all%s):" % (side, clear, other, dd["offTheAnimalDistinctColours"][0 if side == "BEFORE" else 1], "; the 40 with the most px are listed" if dd["offTheAnimalDistinctColours"][0 if side == "BEFORE" else 1] > 40 else ""))
                for r in rows:
                    w = r["withinPxOfTheAnimal"]
                    out.append("      %s: %d px, box %s, largest difference of a channel %d (%d px with one over 4); read %s; a see-through model: %s; within 1 px of the animal %d, 2 px %d, 4 px %d, 8 px %d; by distance farther than 2 px %d, than 4 px %d, the farthest %s px%s" % (r["part"], r["px"], json.dumps(r["box"]), r["largestChannelDifference"], r["withAStepOver4Of255"], r["read"], "YES" if r["seeThroughModel"] else "NO", w["1"], w["2"], w["4"], w["8"], r["fartherThan2PxByDistance"], r["fartherThan4PxByDistance"], r["farthestDistancePx"], (", the largest step among those farther than 2 px %d" % r["largestChannelDifferenceFartherThan2Px"]) if r["fartherThan2PxByDistance"] else ""))
    out.append("- The whole print of `compare.py` is `compare.json` beside this file (every colour of each ids still with its px and its reading among it).")
else:
    out.append("- Not counted as this is written: the AFTER half is not drawn yet.")
out += [""] + [l.rstrip("\n") for l in open(R + "notes.txt")] if os.path.exists(R + "notes.txt") else out.append("") or []
open(R + "pairs.txt", "w").write("\n".join(out).rstrip("\n") + "\n"); print("written", len(out), "lines")
