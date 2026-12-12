# The heart, the trunk (notes n4284 point 2, n4397 point 4, n4405 point 3, n4423 point 2): take 72, the ridges and the hollow

Written Dec 12, 2026, 3:48 AM MT, by far (the agent scenes_far_builder). A trial for the deputy's look; nothing here is judged or scored.

## For the lead's ruling, first

None bends a kit sentence. Two things are told for a ruling all the same:

- The hollow is dark by the maker's tone in the trunk's own file (`_TONE`, one number a point: 1 on the skin, 0.18 at the hollow's deepest). The look's file and the light are untouched; the look lays the tone onto the bark's own colour, as it does for the roots round the idol on main. Without the tone the hollow read pale in a trial (the look's third mask takes the soft and the mirrored light alone).
- Against S12 the patches of quality.patchesPerView did not come nearer: the mean unsigned light difference ROSE from 0.11077 to 0.11333, the mean colour distance from 69.24 to 71.72 (see below, plainly).

## Heads

- `agent/scenes-far-heart-trunk` at `661c86bc81f4a4d36a8cfa45fc00c154de78d96c` (pushed): commit `c14f642e6ab97793131c7eb55c883f98c5704143` (the ridges) on main 7913246f1; merges of main `a4576cd0e0a01ea1158f104b261d87427918e34b` (main 927cb45db) and `aad18e10fffe6bf41c61f3e3a3ae5a2704a2f424` (main 0b1baf1ec, take 71 of the idol's roots: two files met, `public/models/heart/stone/models.json` and `parts/PARTS.json`; the table is main's with the trunk's row and the flare's laid again by `lay.py`, the register by the command); then `661c86bc8` (the hollow). Against main 0b1baf1ec the branch differs by eight files and no other (MEASURED, git diff --stat).
- The script: `agent/scenes-far-bake` at `a237fe509ab11e7d5ab3ad5d6c35b1e0ac2a4032` (pushed; the ridges at `6861a0b1e1214650433579e14a51658e96534f6f`). A check bake at that commit (`t72h`) gives the laid files in the same bytes, all 88 files as the trial `t72g`.

## What changed

- `public/models/heart/stone/giant-tree-of-the-heart-trunk.glb`: 2,810,236 B, 81,600 triangles become 4,223,424 B, 116,160 triangles. `giant-tree-of-the-heart-root-flare.glb`: 281,432 B become 298,268 B, 7,680 triangles as before. Every other file of both sets is main's; the smaller set is untouched (it carries no bark and no hollow).
- The ridges (the one named fault: the trunk's ridges run unbroken down it; S12's bark is cracked across into short plates): each furrow of the bark closes and opens along itself at its own heights, the furrows wander over a shorter length and are narrower, a crack lies across a plate more often, the rings of the skin lie 4 cm apart up to 3.6 m over the trunk's foot. The numbers are in `ASSETS.md` and `pipeline/blender/heart/RECIPE.md`.
- The hollow (n4289 point 3, n4423 point 2): behind the layout's Idol the skin stands back by 0.3 m at the most in an egg 0.45 m to either side, from 0.5 m under to 0.75 m over the height 0.2 m; shut, its moss thinned, dark by the tone.
- The scratch tone of takes 49 to 66 on the bake branch is held aside under the key `toneOfTakes49To66`: main's trunk never carried it, and this take carries none of it.
- Untouched: the look's file, the light, the air, the figure, the roots round it, `world/layout.json`, the ground. Nothing is built on the ground.
- Lines outside my folders, named: `ASSETS.md` +2 (after the line of takes 41 and 42), `pipeline/blender/heart/RECIPE.md` +5, `parts/PARTS.json` +46/-46 by `npm run parts` alone. What the page loads changes (two made files): `tests/core/page.test.mjs` is named, not run.

## MEASURED by code

The trunk's region of heart.test (the layout's trunk from S12's camera over the idol, 309 by 518 px of 2720 by 1530; `trunk-measure.py`; `trunk-main.json`, `trunk-t72.json` the ridges alone, `trunk-t72b.json` the head). How like the bark's relief is to itself lower down the trunk, 1 the same, 0 unlike:

| lower by | main | the ridges alone | the head | S12 |
|---|---|---|---|---|
| 10 px (2.9 cm) | 0.891 | 0.818 | 0.824 | 0.751 |
| 20 px (5.8 cm) | 0.730 | 0.579 | 0.586 | 0.501 |
| 40 px (11.5 cm) | 0.491 | 0.360 | 0.345 | 0.211 |
| 80 px (23 cm) | 0.277 | 0.195 | 0.174 | 0.036 |
| 160 px (46 cm) | 0.128 | 0.104 | 0.099 | 0.034 |

STATED plainly: the take stands between main and S12 at every step, nearer main than S12 from 11.5 cm on. The region's mean light: main 0.0802, the head 0.0935, S12 0.1289.

On the trunk's file (`skin-case.py`, the case's own measure, 12 cm lower, the seen side between 0.7 and 2.2 m): main 0.622, the ridges 0.219, the head 0.197; the case asks 0.4 at the most.

The hollow, on the trunk's file (`hollow-case.py`, the case's own measure): behind the figure the skin lies nearer the trunk's middle line than 0.5 to 0.7 m beside it by 0.017 m on main, -0.031 m with the ridges alone, 0.289 m at the head (asked: 0.15 at the least), and 0.308 m behind the figure's back (asked: 0.1).

The figure by value (`idol-value.py`, `idol-value.json`; the figure's box by the layout, 107 px wide; no line is drawn on a picture): what lies straight over the figure's head falls from 44.5 (take 71, main) to 29.8 of 255, and the figure stands 19.7 over it where it stood 8.8. STATED plainly: against the whole band round its box the figure does not stand out more: +2.1 on main, -0.7 at the head (the band holds the roots at its sides, and the box holds the hollow's dark beside the figure).

The patches against S12 (`npm run measure -- --view heart.test`; `patches-heart.test.main-1b125ef1c.json`, `patches-heart.test.t72b.json`): 13 of 15 patches are the same to the last figure. Patch 3 (the trunk high in the middle): the still's light 0.0735 becomes 0.0997 where S12 has 0.0686, its colour distance 9.71 becomes 30.81: the broken plates stand paler than main's long shut furrows did. Patch 8 (the middle of the frame, where the hollow is): 0.0506 becomes 0.0384 where S12 has 0.1407, colour distance 67.95 becomes 84.12: S12's middle is its lit roots and figure. The mean unsigned light difference ROSE from 0.11077 to 0.11333, the mean colour distance from 69.24 to 71.72. Not mended here: the bark's colour and the light are the look's.

Outside the trunk's and the flare's columns the head's still is the same in every byte as the still of take 71 and as the still of main 1b125ef1c (the left third, the right third, the floor strip under the tree: mean difference 0.0): so the still of take 71 (`agent/scenes-far-heart-idol` 8259553b1, the heart's files as main 0b1baf1ec holds them) stands as main's picture in the pairs. No fresh still of main 0b1baf1ec was drawn.

## Test, by additions only

`src/scenes/heart/stone.test.ts` +162/-0 against main, two describes, one case each:

- 'the trunk's bark is broken into short plates, as its made file has it' (+101): RED first on main's file at 2:00:06 AM MT (1 failed, 6 passed; 0.622 where 0.4 at the most is asked; `trunk-red.raw.log`), green at 2:00:19 AM MT (7 passed).
- 'the trunk's skin stands back in a hollow behind the figure, as its made file has it' (+61): RED first at 3:01:25 AM MT on the file of the ridges alone (1 failed, 7 passed; -0.031 where 0.15 at the least is asked; `hollow-red.raw.log`; main's file reads 0.017 by `hollow-case.py`), green at 3:01:41 AM MT (8 passed).

No test's own threshold changes; no other test file is touched.

## Guards, at the head 661c86bc8

- `npm run parts`, then `npm run parts -- --check`: rc 0 after each change under src/scenes/heart and after each merge of main. tsc --noEmit rc 0.
- The quick list whole (`quick-hollow`): 325 files passed, 3,231 tests passed, 1 expected fail, 2 skipped, rc 0 (3:05:18 to 3:11:27 AM MT).
- The slow guards (`slow-hollow`): 7 files, 132 passed, rc 0 (3:11:33 to 3:17:08 AM MT): tests/core/whole-take-draws.test.ts, src/scenes/escape/escape.test.ts, tests/creatures/spider.test.ts, src/scenes/logrun/walk.test.ts, tests/hands/route-hands.test.ts, src/scenes/heart/held.test.ts, src/scenes/heart/roots.test.ts.
- At the head before the hollow (a4576cd0e): quick 323 files, 3,215 passed; slow 7 files, 130 passed; rc 0.

## Pictures, unmarked (nothing is drawn on any)

- `pair-main-t72.jpg`: main beside the take, the whole frame, 640 wide each.
- `pair-t72-S12.jpg`: the take beside S12, the same camera.
- `trunk3-main-t72-S12.jpg`: the trunk over the idol, main, the take, S12.
- `idol3-main-t72-S12.jpg`: round the figure, main, the take, S12.
- The film still of the head: `out/work/wt-far2/out/work/trunk/heart.test.t72b.png` (2720 by 1530, 16 samples, 1,705 s to draw; sha256 427effbffdfe8cebbc0a632e9905225bffe6a6390924408489bcec3b80748a4a; not in this record for its size, 5.1 MB).

SEEN by the builder, no judgement: the plates are broken and angular, still paler and softer than S12's dark deep bark; the hollow is a dark pointed cleft behind and over the figure, narrower than S12's shadow between its two parting roots; a thin dark strand hangs at the figure's right on main and in the take alike (take 71's, not touched here).

## Slips and things told plainly

- The low mail of the trunk's fault carried "1:44 AM MT" in its first line; the clock read 1:37 AM MT when it went (`N4397-trunk-fault.SLIP.txt`). Told to the deputy at 2:37 AM MT.
- An uncounted file was written to the memory disk: `/dev/shm/far-n4284/main-trunk.glb`, 2,810,236 B. Not removed.
- A line of `figures.log` says "at about 1:59 AM MT": typed, not read from the clock.
- The first two trials of the ridges (t72a, t72b) drew scales with a saw's edge and were not kept. Three trials of the hollow (t72e pale, t72f a narrow streak, t72g kept).
- Ten bake folders of this take lie on the memory disk under `/dev/shm/far-n4284/` (t72a, z, b, c, d, z2, e, f, g, h; about 38 MB each); nothing is removed.
- Six other files of the bake differ from the tree's (wall growth, clasping roots, the thick root, in both sets): scratch states of the bake branch that never landed; the lay takes the trunk and the flare alone.
- The hand-in was reckoned at 4:17 AM MT; note n4460 holds mails until the deputy's next note or 4:45 AM MT.

## Disk

All figures before each heavy step are in `figures.log`. The lowest reached: work disk 760 MB (floor 500), memory disk 2,785 MB (floor 2,000).
