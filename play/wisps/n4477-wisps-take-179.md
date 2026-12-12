# n4477, point 2: the wisps, take 179, handed in on a branch of its own (near, Dec 12)

No kit sentence is bent. No test's proof is changed: one case is added, no threshold of an older case moved. Nothing is marked complete. No paid call.

## The branch and its head

- Branch `agent/scenes-near-wisps`, cut from main 71d40e9ccf1daebe74eea698f433e5c6baa55e41, so main's head is in it whole (no merge was needed, nothing rebased).
- Head, full name: **d2e67473af8643b7b1579332f5ad18e448a2d62d** (one commit over main).
- `agent/scenes-near-wisp-trial` (ba33e790c, take 179 over take 178) stays a trial and is not touched. The landing's hang (5ea65d3ca) lies still.

## What a player gains

On the crossing the hung moss no longer falls as wide flat-footed curtains: each tress narrows to a point at its foot, hangs nearly straight and stands a little apart from its neighbours, as the tresses of S03 do.

## The files, with their lines

| file | lines |
|---|---|
| public/models/boardwalk/crossing-trunk-behind-the-platform-left.glb | made again; 2,506,572 bytes, 36,636 triangles, both as before |
| public/models/boardwalk/crossing-trunk-crossing-left-far.glb | made again; 1,278,760 bytes, 19,288 triangles, as before |
| public/models/boardwalk/crossing-trunk-crossing-left.glb | made again; 1,529,196 bytes, 22,616 triangles, as before |
| public/models/boardwalk/crossing-trunk-crossing-right-1.glb | made again; 1,746,208 bytes, 25,480 triangles, as before |
| public/models/boardwalk/crossing-trunk-crossing-right-2.glb | made again; 1,740,384 bytes, 26,160 triangles, as before |
| src/scenes/crossing/models.test.ts | +73 (lines 447 to 519), the new case |
| ASSETS.md | +1 (line 1178) |
| pipeline/blender/boardwalk/RECIPE.md | +1 (line 61) |
| src/scenes/REPORT-near.md | +11 (lines 5 to 15) |
| parts/PARTS.json | 5 lines changed, by `npm run parts` alone: the five files' sums; no row's state changed |

The sixth trunk file (right-far) carries no hung moss in the frame's rule and is as main has it. The sums of the five are in `laid.txt`.

How the files were made: `pipeline/blender/boardwalk/wisp_moss.py`, row `wispMoss179` of shapes.json, on `agent/scenes-near-bake` d1565f3ba69ed9e391344153e8a9a3dfe5588979 (no Blender is needed; two runs give the same bytes). The bake's folder stays under `out/work/near/bake/wisp-179/`.

No new config number. The one new number is the case's own: `FOOT_OVER_WIDEST` 0.12.

## The case

"narrows each tress of the hung moss to a point at its foot in the frame of the crossing's picture, and a copy whose tresses keep one width down to the foot is found" (src/scenes/crossing/models.test.ts).

- It reads the five files, takes every tress that falls in the frame of the layout's camera of S03, and asks that the foot row's width over the widest row's, at the middle of all tresses, be at most 0.12; it then builds a copy whose tresses keep one width and asks that the copy be over 0.12.
- RED, MEASURED: with main's five files (take 176) laid under the same case: "expected 0.1999995867508528 to be less than or equal to 0.12", 1 failed, 8 passed, RC 1 (`raw-case-red-wisps179.log`). Take 179's files were laid back and their five sums checked against `laid.txt`.
- GREEN, MEASURED: with take 179: 9 passed, RC 0; the measured figure is 0.07 (`raw-case-green-wisps179.log`).

## What I ran on the head d2e67473a

| command | RC | count | seconds |
|---|---|---|---|
| npx tsc --noEmit -p . | 0 | no error | 3 |
| node tools/parts.mjs --check | 0 | in step | 2 |
| npm run build -- --mode working | 0 | built | 7 |
| npm test -- (the quick list whole, tests/QUICK-SET.txt) | 0 | 329 files passed; 3,249 cases passed, 1 expected fail, 2 skipped | 366 |
| npx vitest run src/scenes/crossing/models.test.ts (alone, on the head) | 0 | 9 passed | under 10 |
| npx vitest run src/walk/person-coarse.test.ts (alone) | 0 | 5 passed | 302 |
| npm run parts (before the commit) | 0 | 2 stand-in, 344 built, 0 fallback, 2 ended | under 5 |

Raw logs (WHO, HEAD, COMMAND, RC) in `play/wisps/`: `gates-d2e67473a-raw-{tsc,parts,quick-build,quick}.log`, `raw-case-red-wisps179.log`, `raw-case-green-wisps179.log` (before the commit), `raw-case-green-wisps179-head.log`, `raw-person-coarse-d2e67473a.log`, `parts-wisps-d2e67473a.log`, `raw-still-wisps-head.log`, `raw-pairs-wisps-head.log`, and the rule-10 lines beside them.

Slow files of the quick list: none new; the new case rides in a file that the list already holds.

`src/walk/person-coarse.test.ts`: the head touches no walk, creature, config/showcase.json, engine, layout or collider file (the nearest moss to the way is 1.23 m off it, MEASURED for take 179, raw-way-clear179.log). By "when unsure, run it" I ran it all the same: 5 passed, and its three sums stand as the file keeps them: 41,158 ticks, inputs b8a368bc4328c5fa91ca1eb94732bf3aa644f7f171390689cdde8a17a6529a42, calls f60dd14efed2ae956ef66439e82135b13cd6b75184270f5f9c44e395bd82051f, stood 13e9fa01ad4788db60fca01fce39446834854593a62778272126e78599e1110f.

Not run, and why:
- `tests/core/page.test.mjs` alone: this head touches what the page loads (five model files), so I name it. Not run: n4303 says the page file whole is not asked of me. My machine can run it (the gates' script has the step) and I run it on your word.
- `tests/tools` one file at a time: no row's state changed.

## The pictures (unmarked, at phone size, 844 px wide)

- Take 176 beside take 179, the left of the frame: `play/wisps/wisps-179-head-take-176-and-179-left-cut-phone-844.png`
- Take 176 beside take 179, the right of the frame: `play/wisps/wisps-179-head-take-176-and-179-right-cut-phone-844.png`
- The take beside S03: `play/wisps/wisps-179-head-crossing.test-beside-S03-phone-844.png`
- Full size on my machine: `ste-pairs/out/work/near/mends/wisps-179-head-*.png`.

The still was drawn on the branch's tree (film tier, 2720 by 1530, 1,085 s, RC 0). MEASURED: it has the same sha256 as the trial's still of take 179 drawn on the older main (5686f5e0f5f8...2359), so nothing main took in since changes this frame.

SEEN by me (not a score): in take 179 the tresses hang nearly straight, end in points and show sky between them; the moss is still darker and thicker than S03's grey threads (point 4).

## Told plainly

- HEAVIER THAN COUNTED, twice. The still: reckoned lowest 1,150 MB free on the work disk, reached 1,037 (the case's run and a fresh working build ran beside it). The gates: reckoned lowest 1,140, reached 1,036 (the quick list's own files for its time; the pairs and the compare were written beside it). Both stayed far over the stop of 500. From now I reckon 170 MB for a quick list or a still with anything beside it.
- A slip of form: the line that started person-coarse held `rm -f` on a marker file of my own (`wisps-179/pc.done`). No such file lay there, so nothing was removed; the word should not have been in the line and is out of the script.
- A slip of the screen: a long listing of the look's notes in config/look.json went to my screen while I looked for the patch's cause.
- The memory disk: nothing written; 3,139 MB free throughout.
