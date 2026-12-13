# Boardwalk: the deck mended at the break (a try)

No kit sentence is bent and no test on main is changed (MEASURED: tests changed by additions only, four added at the end of src/scenes/boardwalk/weather.test.ts). Two things to name for the lead's ruling: (1) the heap of three torn boards on the deck's end is gone from the judged view: one is laid into the deck's last row and two lie on the bed under the water; (2) the crossing's climb (crossing-climb.glb, the crossing's) is no longer seen from boardwalk.test, because a whole deck now lies between it and the camera; its file, its solid and its place are not touched.

Written 6:14 PM MT, Dec 12. Head of agent/boardwalk-quality: edd439bdd76bf0e0c17c42a2135e69efcf1cc0f3 (MEASURED by git ls-remote). Base: main 8f77a8ff6e78805de4325f560918f555af3e98d4 (the newer main bd5306b05 is not merged, by n4752).

## The fault taken

The reader's words (STATED, n4726 d): the approved picture has "a level mossy deck with a pale root", where the build had torn boards at angles. Taken as the weightiest separation this unit can reach (the lead's rule in n4726); yes in n4752.

## What changed, in ten lines

1. Two new files, pipeline/blender/boardwalk/mend_deck.py and mend_deck.json (no bpy; no existing line changed). The step runs before the planks' weathering, which is unchanged.
2. Whole boards only, by rigid moves: a board is named by the middle of its box as laid and is moved, laid a second time, or taken out. No point of a board moves against another point of the same board.
3. Last run: the two boards at the broken end that sloped 3 to 7 degrees lie level at the layout's floor (y -0.7). MEASURED on the tops of the last metre: before from 0.10 m under the floor to 0.02 m over it; now within 0.06 m under and 0.005 m over.
4. Last run: one board that stood up through the deck is taken out, and two boards of the same run are laid a second time, turned end for end, over the gap at the walker's stop [0, -0.7, 40.6], where no board lay (MEASURED: the new test fails on the old file).
5. Torn planks: of the three boards heaped on the deck's end, one lies in the deck's last row and two lie on the bed beside the posts. The two boards on end at the left of the break stay as laid (n4752); the floats and the sunken boards stay.
6. Files written: boardwalk-last-run-to-the-break.glb, 40 boards (39), 10,896 triangles (10,588), 613,328 bytes (597,544), sha256 6b7494e718c1f205bf3298a03ad57f1bd787e0e8b22669f51da2a4f95dae6696; torn-planks-at-the-break.glb, 45,568 triangles (the same), 1,951,600 bytes (1,951,588), sha256 5c748a4761193cdaed890746e663a43979fe6b05ce943108c8b8703132bd3230. Two runs: the same bytes (MEASURED). The loose plank and the two bends come out with the bytes they had.
7. Not touched (MEASURED by git diff against the round before): world/layout.json, config/, src/walk/, src/world/, src/core/, the look. crossing-climb.glb has the blob it had (045871be).
8. Two rows of public/models/boardwalk/models.json changed by the step's own --table (triangles and bytes of the two files).
9. One line appended at the end of RECIPE.md and one row added to ASSETS.md.
10. parts/PARTS.json by npm run parts, as a commit of its own.

## Tests (MEASURED, one file at a time, 5:53 to 5:56 PM MT)

tsc: 0 errors. weather 21 (17 before, 4 added), boardwalk models 20, boardwalk 9, far-end 2, moves 6, swings 4, crossing models 9, crossing 6, landing models 7, near 5, near-held 3, surfaces 71, maps 21, hostcheck 18, src/walk/moving 7, src/walk/behind 10: all passed. The four added tests fail on the files of the round before (MEASURED: 4 failed with the old two files put back, then the new ones restored, sums as above). tests/walk/ holds only a page helper (person-page.mjs), no test file; the walk's tests that name the broken end are the two src/walk files above. Not run, by the brief: the whole-world page tests, npm run gate, the whole npm test, the sound's tests.

## The stills for a reader

Folder boardwalk-quality/read/birch/ on this branch: six single stills, unmarked, JPG quality 92, every one drawn at the preview tier, 1280 by 720, tick 479, seed 1936, by the judged views' own command. e1, e2, e3 are the view boardwalk.test; h1, h2, h3 are the view boardwalk.look. Which is which is with the deputy alone. The approved pictures are read from references/approved.

## Counts (MEASURED by code; masks from the scene into empty arrays, never drawn onto a picture)

The eight views are counted at the rough tier (the pictures above are preview; the counts stay at rough as n4673 allows).

| view | against main | against the round before |
|---|---|---|
| boardwalk.test | 222,634 | 94,830 (x 62-786, y 489-719) |
| landing.test | 56,657 | 0 |
| crossing.test | 5,788 | 0 |
| causeway.test | 0 | 0 |
| gate.test | 0 | 0 |
| logrun.test | 0 | 0 |
| roots.test | 0 | 0 |
| heart.test | 0 | 0 |

At the light tier landing.test and crossing.test differ from the round before in 0 pixels. So no other place's view changes by this round; the landing and crossing counts against main are those of the rounds before, unchanged.

At preview, against the round before, in two parts (n4646). The thing is the boards that changed, as they lay and as they lie (6 and 7 boards), found by comparing the boards of the two files:

| view | differing | the boards (1 px grown) | their image in the water | neither |
|---|---|---|---|---|
| boardwalk.test | 95,337 (x 53-786, y 489-719) | 95,335 (over 8 levels: 81,482) | 0 | 2 (1 level) |
| boardwalk.look | 24,127 (x 285-853, y 446-719) | 23,958 (over 8 levels: 21,504) | 0 | 169 (most 1 level, none over 8) |

Against main at preview: boardwalk.test 232,236; boardwalk.look 232,146.

## The frame's cost, by the tier's own record (MEASURED)

| view, tier | draw calls before, after | triangles before, after | seconds before, after |
|---|---|---|---|
| boardwalk.test, preview | 3,938, 3,938 | 41,133,599, 41,136,371 | 100.6, 110.9 |
| boardwalk.look, preview | 4,290, 4,290 | 41,449,015, 41,451,787 | 121.7, 120.4 |
| boardwalk.test, rough | 1,505, 1,505 | 7,211,141, 7,212,065 | 61.6, 58.0 |

Before is the round before; after is this head. The seconds move by ten either way between draws of one head on this machine; the calls are the same.

## Hosted bytes under public/ (MEASURED by git's trees)

main 533,085,252; the round before 539,551,539; this head 539,567,335. This round adds 15,796; the branch stands at +6,482,083 against main.

## What is still apart from the approved picture, seen by eye (not a score)

The approved deck is lit, pale grey, with moss in patches and shelf fungi at its edge, and its boards run away from the camera; the build's deck is level now but lies in shade and reads dark, its boards run crosswise (the make of the LOOK picture), and it has no fungi at the break. Three boards on end still stand in the judged view (two at the left, with the lead; the loose plank in the middle, a solid of the layout) where the approved picture has none. The branch is darker than the approved pale root.

## Files here

split7.py, comps.py (with viewmask.py and glbinfo.py of round-6): the code that made the counts.
