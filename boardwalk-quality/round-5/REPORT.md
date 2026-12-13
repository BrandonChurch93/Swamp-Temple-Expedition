# Boardwalk quality, round 5: grey planks with the moss in patches

Written 5:00 PM MT, December 12, 2026 (read from the machine). Nothing here is called finished; no score is given by the builder.

First line owed: no kit sentence is bent and no test that is on main is changed. One thing for the lead to rule on if it wishes, named here so that it is not found later: the planks' moss in patches is not the look's own moss (the look's mossColour is not touched and its moss mask on these boards is at nought); it is a second set of sheets of the unit's own, laid by the mesh's own field, the engine's existing way (src/world/maps.ts, second; src/world/surfaces.ts, FIELD_ATTRIBUTE), until now used by the creatures. The look's own thin film that its field lays on any upward wood near the water stays as on main.

## The task taken (STATED, the deputy's notes n4650 and n4660)

"grey boards with the moss in patches as S02 has them, never an even film. Measure it before you hand it in: the share of plank pixels that read as moss, yours against S02's, by code from the two pictures, no marks on either; send the two numbers and an unmarked pair." "the planks' moss in patches is a round of its own after it."

## The two numbers (MEASURED, mossshare.py beside this paper)

Share of plank pixels that read as moss, at preview, 1280 by 720, boardwalk.test:

| picture | plank pixels | read as moss | share |
|---|---|---|---|
| S02 (the approved picture, its own pixels) | 297,871 | 41,444 | 13.9% |
| main | 84,210 | 6,669 | 7.9% |
| this build | 84,210 | 12,396 | 14.7% |
| round 1 (the even film; STATED, my notes of this round's start) | | | 21.1% |

How it is counted: a pixel reads as moss where its excess of green, (2G - R - B) / (R + G + B), is 0.10 or more and its mean is 0.06 or more of full. At other bars of the excess (0.06, 0.08, 0.12, 0.15): S02 26.4, 18.8, 10.5, 7.1%; main 14.5, 10.6, 5.8, 3.7%; this build 31.3, 18.9, 11.8, 9.0%. The build's plank pixels are a mask from the scene's own shapes through the view's camera (the torn planks, the loose plank, the deck; less the fallen branch, the vines, the fungi and the posts), into an empty array, never onto a picture; S02's are three outlines in S02's own pixels, written in the script and rasterised into an empty array. No mark is put on either picture.
What the number does not say: where the moss lies, and how bright it is. That is for the eye and for the reader: see the pair.

## Head

- Code branch agent/boardwalk-quality, head 896893860b357fa0d5c228dee8bc7829eb68aaf2 (MEASURED, git ls-remote after the push); main is 8f77a8ff6e78805de4325f560918f555af3e98d4.
- New commits: 7513a2fa (the planks, take 2), 89689386 (parts, by npm run parts, a commit of its own). Under them stands round 4 (1766e3ba), which waits on its reader; the planks can be dropped alone by taking these two commits back.

## Pictures in this folder (all JPG, quality 92, unmarked, none attached to a mail)

Every panel is drawn at one tier, preview, 1280 by 720, each view's own tick and the seed 1936 (MEASURED from each still's json: boardwalk.test 479, boardwalk.look 479, landing.test 600), by the brief's own command.

- p1.jpg, p2.jpg: boardwalk.test, main as it stands and this build. Which is which is told to the deputy alone.
- look-p1.jpg, look-p2.jpg: boardwalk.look, the same order.
- landing-p1.jpg, landing-p2.jpg: landing.test, the same order (the one other view the planks change).
- build-beside-S02.jpg: this build (left) beside the approved picture SR2 02 Break (right).
- planks-build-beside-S02.jpg: the unmarked pair of the planks alone, cut out of those two (the build's lower left, S02's lower left), each scaled to one size.
- look-beside-LOOK.jpg: this build at boardwalk.look (left) beside the approved picture R2 A2 (right).
- Round 4 alone (the vines, without these planks) is in ../round-4/ as p2.jpg, look-p2.jpg, landing-p2.jpg, crossing-p2.jpg. crossing.test is not drawn anew here: this build's still of it has the same pixels as round 4's, at rough and at preview (MEASURED, 0 differing).

## What changed (ten lines)

1. A step on the laid files, pipeline/blender/boardwalk/weather_planks.py with weather_planks.json, take 2 (no Blender, no bpy, no bake run, no paid call, no generated picture; the yes of n4617). Take 1's even film is not brought back.
2. Five plank files are written anew, their shapes as laid (no point is moved): the torn planks, the loose plank, the last run, the two bends. The posts are main's own (no darkened centre post).
3. Grey: one colour sheet of the planks' own, boardwalk-plank-wood.colour.png, made out of the unit's wood sheet (the same grain, 1024 px, cooler: red times 0.84, green 0.95, and the whole times 1.2), worn by rows of the five files under mapsByFile. The look's sheetTint is not touched; the dock's sheets are not touched.
4. Each board its own lightness (a tone a point, 1.2 to 1.9 times the look's dark wood), darker toward its ends, in long streaks along the grain, with dark stains of rot on some boards.
5. Moss in patches: the torn planks and the loose plank are cut finer (each triangle in four, twice: 2,848 to 45,568 and 348 to 5,568 triangles) and carry a field a point: moss along the gaps at a board's long edges (broken along its length), at about a third of the ends, and in clumps; its border torn by small tufts; one board has more than the next; the wood beside it darker. Between patches the field is nought.
6. The moss itself: two sheets made of hashed numbers alone, boardwalk-plank-moss.colour.png and .normal.png (512 px), the second set of those two files' rows. On those two files the look's own moss mask (red) is at nought.
7. The three deck files keep their masks as laid (main's test of the deck's top holds them: src/scenes/boardwalk/models.test.ts) and get the tone and the grey sheet only: no field, no second set.
8. One line more at the end of RECIPE.md and one at the end of ASSETS.md; no existing line of either is changed.
9. Tests by additions: four in src/scenes/boardwalk/weather.test.ts (the files and their rows; a tone on every point inside the bounds; moss in patches, never a film: over half of the points bare, between 2% and 40% mossy, the look's mask at nought; the rows of the sheets, and no other file in them).
10. Nothing shared is changed: no file under config, world, src/world, src/core, tools, tests, kit or references; no row of the look.

## Seen by eye, unmarked (MEASURED, the builder's eye; not a score)

- boardwalk.test: the boards read grey and weathered where main's read warm brown and clean; green moss lies in bands along board edges and in a few clumps, bare wood between. The grain of main's sheet is kept.
- Still unlike S02 on the planks: S02's boards lie flat as one deck, with long dark cracks and wide gaps; the build's are the torn boards of the break, tilted, three of them upright (LOOK has such upright boards; S02 has none). S02's moss is brighter and thicker in the gaps and carries shelf fungi. The deck's own moss (the last run, lower left) is the look's dark film as on main.
- Not touched here and still unlike S02: the fallen branch (a wavy striped ribbon), the yellow reeds, the gold fungus stubs, the left trunk, the dark olive frame.
- boardwalk.look: the whole deck reads grey where main's reads brown; LOOK's own deck is a warmer brown than S02's. The two approved pictures differ in this; the round follows S02 by the task's words. If the lead wants the deck of the look view left brown, the three deck files can be left out of the step by three rows of its numbers.
- landing.test: the far end of the plank way, in the fog between the posts, is a little paler; I see nothing else.

## Two runs, the same bytes (MEASURED)

Two runs into two empty folders and the files at the head, the same:
- torn-planks-at-the-break.glb: 45568 triangles, 1951588 bytes, sha256 f695bbb4a136b900f3caa8fe73c9c6caa8c24bcb0159155624834d447a85eecb
- loose-plank-standing-on-end-at-the-break.glb: 5568 triangles, 234072 bytes, sha256 805ae74a16cc74f3825bcb552c8bc45e07e656bc3ae73e03c3a87a30251b4076
- boardwalk-last-run-to-the-break.glb: 10588 triangles, 597544 bytes, sha256 ab5a27af14c4f269c7deee7c43176d00f2b636319c8fe928274eb606e2589992
- boardwalk-bend-2.glb: 6660 triangles, 379756 bytes, sha256 dc685fc12a2fd6cbae1eb66c1f6cf667b1bc1a67a0d808485f5c4157122bdd99
- boardwalk-bend-1.glb: 10024 triangles, 595556 bytes, sha256 cd7e25fc3bf3b9c514787e303a4302e0c1afa50b674df6b197a6344d4f796f46
- boardwalk-plank-wood.colour.png: 1024 x 1024 px, 2115156 bytes, sha256 845baf1ad9f1c66f16956e8e448eacd0f9a1250dfc6489bb601ec1f363195840
- boardwalk-plank-moss.colour.png: 512 x 512 px, 283289 bytes, sha256 e150e3b0744df3696ae10fa03efb5a81ccace683ae904127b2216be5a416de76
- boardwalk-plank-moss.normal.png: 512 x 512 px, 384382 bytes, sha256 1d1d0457cbc70500d6322ae9da1b19f11e728e1303f2bb54044ecd286f87688d

## Tests (MEASURED, one file at a time, at the head, all green)

tsc exit 0. src/scenes/boardwalk: weather 12, models 20, boardwalk 9, far-end 2, moves 6, swings 4. src/scenes/crossing: models 9, crossing 6. src/scenes/landing/models 7. tests/scenes: near 5, near-held 3. tests/world: surfaces 71, maps 21. tests/tools/hostcheck 18. Not run, by the brief: the whole-world page tests, npm run gate, the whole npm test, the sound's tests.

## The counts (MEASURED, rough tier, pixels differing of 921,600)

The counts are at the rough tier (1 sample), where two draws of one build have the same bytes; the panels are at preview.

| view | main against this build | round 4 against this build (the planks alone) | where the planks' own lie |
|---|---|---|---|
| boardwalk.test | 177,450 | 108,771 (83,254 by more than 8) | x 0-1001, y 320-719 |
| landing.test | 56,657 | 870 (158 by more than 8, most 14) | x 542-638, y 265-291 |
| crossing.test | 5,788 | 0 | none |
| causeway.test | 0 | 0 | none |
| gate.test | 0 | 0 | none |
| logrun.test | 0 | 0 | none |
| roots.test | 0 | 0 | none |
| heart.test | 0 | 0 | none |

The planks' own pixels, split by masks from the scene's shapes (the five plank files through the view's camera, and their mirror image in the water at y -1.2; into empty arrays, never onto a picture):
- boardwalk.test, 108,771: on the planks 108,560; on their mirror image in the water 157; neither 54 (39 by more than 8), all within one pixel of the planks' outline: with the masks grown by one pixel, neither is 4, none by more than 8.
- landing.test, 870: on the planks 859; their mirror image 1; neither 10 (none by more than 8, most 3), all within one pixel of the outline (grown by one pixel: neither 0).
- No shade moves: no point of a plank is moved, so the planks cast what they cast. The tool's light view (the sun alone on white) of landing.test and of crossing.test has the same pixels as round 4's (MEASURED, 0 differing each).

Main against this build, the two other views, split as in round 4 (split.py; thing, shade, neither):
- landing.test 56,657: thing 29,984 (vines 19,397; their mirror 10,232; planks 355 not under a vine's mask); shade 26,361; neither 312 (17 by more than 8). Round 4 alone: 55,791; thing 29,123; shade 26,361; neither 307.
- crossing.test 5,788: thing 559; shade 4,269; neither 960 (none by more than 8). The same as round 4.

Preview pairs (4 samples; the tier's own grain is in them): main against this build: boardwalk.test 187,669 (118,194 by more than 8); boardwalk.look 220,223 (96,337); landing.test 95,251 (14,307); crossing.test 9,004 (480). Round 4 against this build: boardwalk.test 109,807; boardwalk.look 124,351; landing.test 905; crossing.test 0.

## The frame's cost, by the tier's own measure (MEASURED, from each still's json)

| view, tier | draw calls: main, round 4, this build | triangles: main, round 4, this build | seconds: main, round 4, this build |
|---|---|---|---|
| boardwalk.test, preview | 3938, 3938, 3938 | 40,079,825, 40,687,361, 41,118,821 | 102.5, 99.6, 101.6 |
| boardwalk.look, preview | 4290, 4290, 4290 | 40,395,241, 41,002,777, 41,434,237 | 122.0, 121.8, 122.6 |
| boardwalk.test, rough | 1505, 1505, 1505 | 6,859,883 (STATED, round 2's paper), 7,062,395, 7,206,215 | 57.9 (STATED), 58.0, 57.7 |

## Hosted (MEASURED, by git's trees: git ls-tree -r -l <commit> -- public, the sizes summed)

- main 8f77a8ff: 533,085,252 bytes. Round 4 (1766e3ba): 534,230,305. This head: 539,124,501.
- Added against main: 6,039,249 bytes, of which this round 4,894,196: the planks' wood sheet 2,115,156; the two moss sheets 667,671; the torn planks +1,800,884; the loose plank +214,848; the three deck files +94,232; models.json the rest.
- The built folder dist at this head: 364,889,401 bytes in 706 files (round 4: 360,914,982 in 703); the budget is 400 MB and 10 MB a file (STATED, config and round 4's paper); hostcheck's test file is green.
- What could be saved if the lead wants it smaller: the wood sheet in fewer steps a channel or at 512 px; the torn planks cut finer once in place of twice (about 1.3 MB less by my estimate, not run; the patches' borders coarser).

## The machine (MEASURED in this round after the deputy's note n4700, one read-only command)

Free: 13,827 MB on the work disk, 3,979 MB on the memory disk. One draw job at a time; no build beside a draw.
