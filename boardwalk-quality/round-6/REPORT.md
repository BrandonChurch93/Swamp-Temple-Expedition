# Boardwalk: the fallen branch drawn anew along its laid line (a try)

No kit sentence is bent and no test on main is changed (MEASURED: tests changed by additions only, five added in src/scenes/boardwalk/weather.test.ts). One thing to name: the laid file's six twigs are replaced by two stubs and the limb's cross-section is redrawn; its line across the planks is the laid one.

Written 5:36 PM MT, Dec 12. Head of agent/boardwalk-quality: 564d69deee6ca518bfc4eb2244cc6bfe33788eeb (MEASURED by git ls-remote). Base: main 8f77a8ff6e78805de4325f560918f555af3e98d4.

## The fault taken

The reader's words (STATED, n4660 and n4726 b): the fallen branch "reads as a wavy orange-striped ribbon, like a model fault"; "corrugated extruded strip".

## What changed, in ten lines

1. Two new files, pipeline/blender/boardwalk/weather_branch.py and weather_branch.json (no bpy; no existing line changed; yes in n4709).
2. The step reads the laid file's ring middles and eases them: the sum of turns along the limb falls from 822 degrees (laid) to 145 (new); the sharpest step from 34 to 4.8 degrees (MEASURED).
3. The middles move at most 0.034 m in plan and the underside at most 0.021 m, so the limb lies where it was laid (MEASURED).
4. A round limb, 110 rings of 16 sides, 0.036 m to 0.08 m in radius, with a torn thin end and two stubs; 3,706 triangles where the laid file had 2,064 (MEASURED).
5. Grey bark from the trunk's own sheet; strips of bare wood on 9.5% of the surface from one new sheet, fallen-branch-bare-wood.colour.png, made from the cut-vine sheet greyed and paled (MEASURED).
6. The look's moss and wetness rows are read as they stand; no look row, no config file, no shared file is touched.
7. One mapsByFile row of my own in public/models/boardwalk/boardwalk.models.json.
8. One line appended at the end of RECIPE.md and one row added to ASSETS.md.
9. Two runs give the same bytes (MEASURED): fallen-branch-across-the-planks.glb 155,876 bytes, sha256 f5bebaa4a8dd49654fc0f8b7eb35de5e612ab5ab13db16b1a379c327e5e1e1f1; the sheet 414,135 bytes, sha256 cdc2cdd22816dd4dbc6b33664df3b4c092b7ad83bd88896e80bbef7fcdee4eb0.
10. parts/PARTS.json by npm run parts, as a commit of its own.

## Tests (MEASURED, one file at a time)

tsc: 0 errors. weather 17, boardwalk models 20, boardwalk 9, far-end 2, moves 6, swings 4, crossing models 9, crossing 6, landing models 7, near 5, near-held 3, surfaces 71, maps 21, hostcheck 18: all passed. Not run, by the brief: the whole-world page tests, npm run gate, the whole npm test, the sound's tests.

## The stills for a reader

Folder boardwalk-quality/read/amber/ on this branch: six single stills, unmarked, JPG quality 92, every one drawn at the preview tier, 1280 by 720, tick 479, seed 1936, by the judged views' own command. t1, t2, t3 are the view boardwalk.test; k1, k2, k3 are the view boardwalk.look. Which is which is with the deputy alone. The approved pictures are read from references/approved.

## Counts (MEASURED by code; masks from the scene into empty arrays, never drawn onto a picture)

The eight views are counted at the rough tier (the pictures above are preview; the counts stay at rough as n4673 allows).

| view | against main | against the round before |
|---|---|---|
| boardwalk.test | 195,188 | 19,931 (x 12-512, y 540-719) |
| landing.test | 56,657 | 0 |
| crossing.test | 5,788 | 0 |
| causeway.test | 0 | 0 |
| gate.test | 0 | 0 |
| logrun.test | 0 | 0 |
| roots.test | 0 | 0 |
| heart.test | 0 | 0 |

At the light tier landing.test and crossing.test differ from the round before in 0 pixels. So no other place's view changes by this round; the landing and crossing counts against main are those of the rounds before, unchanged.

At preview, against the round before, in two parts (n4646):

| view | differing | the branch (laid or new, 1 px grown) | its image in the water | neither |
|---|---|---|---|---|
| boardwalk.test | 20,206 (x 12-511, y 540-719) | 20,135 (over 8 levels: 18,050) | 0 | 71 (most 1 level, none over 8) |
| boardwalk.look | 9,642 (x 244-692, y 474-719) | 8,930 (over 8 levels: 6,246) | 316 (most 8 levels) | 396 (most 1 level, none over 8) |

Against main at preview: boardwalk.test 205,162; boardwalk.look 228,293.

## The frame's cost, by the tier's own record (MEASURED)

| view, tier | draw calls before, after | triangles before, after | seconds before, after |
|---|---|---|---|
| boardwalk.test, preview | 3,938, 3,938 | 41,118,821, 41,133,599 | 101.6, 100.6 |
| boardwalk.look, preview | 4,290, 4,290 | 41,434,237, 41,449,015 | 122.6, 121.7 |
| boardwalk.test, rough | 1,505, 1,505 | 7,206,215, 7,211,141 | 57.7, 61.6 |

Before is the round before; after is this head.

## Hosted bytes under public/ (MEASURED by git's trees)

main 533,085,252; the round before 539,124,501; this head 539,551,539. This round adds 427,038; the branch stands at +6,466,287 against main.

## What is still apart from the approved picture, seen by eye (not a score)

The approved branch looks thinner, with darker bark, cream stripped patches and a pale torn end in view; the build's thin end lies behind an upright board. The deck under it is still torn boards at angles where the approved picture has a level mossy deck: that is the next round.

## Files here

split6.py, viewmask.py, glbinfo.py: the code that made the counts.
