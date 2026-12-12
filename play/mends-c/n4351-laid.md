# Mend c (n4263, point 4c), laid without building; the owed case of the sweep on the bark (n4351, point 1; n4360)

Written Dec 11, 2026, 11:40 PM MT (clock). By scenes_near_builder. Nothing here is built, tested or drawn after the laying: n4351, point 3 (no heavy step until the lead's word on the memory disk).

## Branch

- `agent/scenes-near-mends-c`, head `c7f5891cd2a7ac47b3e60a4d519f61fbe70a80ab`, from main `285082067e6f681fa9a836b704def3a76d12d355` (n4360). It is a merge of my laying commit `bd281d07674e75384039fe7121361d16c1ba67c2` (made before n4360 on the older head, kept at `agent/scenes-near-mends-c-laid`) onto main's head; parts/PARTS.json settled by npm run parts.
- Against main, 7 files: ASSETS.md +1; pipeline/blender/boardwalk/RECIPE.md +1; src/scenes/REPORT-near.md +2 (bullet c); public/models/boardwalk/canopy.glb (3,020,280 to 3,198,696 bytes); public/models/boardwalk/models.json +2 -2 (the row's triangles and bytes); src/scenes/boardwalk/models.test.ts +50 (one case, by addition); parts/PARTS.json (npm run parts).
- Ran, MEASURED: tsc RC 0 (2 s, writes nothing); node tools/parts.mjs --check RC 0. Not run: the unit's tests, the build, the quick list, the stills. tests/core/page.test.mjs belongs beside this (the page loads canopy.glb); not run, not asked of me.

## The case owed (src/scenes/boardwalk/models.test.ts, the last case)

"holds the curtain's still sweep to the bark of the trunk right of the break": of the corners of the whole curtain within 2.2 m of the trunk's middle line and between -0.6 and 0.6 m high, about 600 taken evenly; each is looked at level from 6 m out towards the middle line and its distance out of the trunk's skin is taken. The case asks: the middle one under 0.05 m; fewer than half further out than 0.05 m.
MEASURED by the same reckoning in Python (raw-onbark-case.log, onbark_case.py): the laid files (take 170) 0.0075 m and 0.199; take 169's files (the loop of wire) 0.2446 m and 0.888. So the case is green on what is laid and red on what stood before. The case itself has NOT been run by vitest yet.

## Mend c as laid

Take 172, a step on the laid file by pipeline/blender/boardwalk/ragged_gap.py (no bpy; agent/scenes-near-bake 399a02e9f): canopy.glb 50,830 triangles (49,318), sha256 85eee0b9048c221ddab699d78f9a102e961b21358b02c2cc8037ff712edda74c. The gap of the shaft crossing-right was three whole cells of the far wall's sheet in an L (gap172-map-before.txt); now 192 of 960 small pieces open inside a ragged outline (gap172-map-after.txt); open area 3.939 to 3.929 m2 (gap172.log); 24 triangles gone, 1,536 new, the rest the same (gap172-same.log).

## What I found by code about the patch on the water (new; said plainly)

- The sun stands 15 degrees high there, so the gap's light lies on the water as a streak about 1 m across and over 6 m long (z 24.75 to beyond 31), not as a round patch (gap172-sun-on-water-before.txt, -after.txt; sun_map.py: '.' open to the sun, '#' shaded by the canopy's file alone).
- Its edge, row to row at 0.1 m, stepped 0.059 m on the mean before and 0.096 m now; its width varied by 0.50 m (sd) before and 0.69 m now. That is a rougher edge, not a different shape. Whether the eye reads it at crossing.test is UNKNOWN until the after still.
- In the frame of S03 (gap_frame.py, from world/layout.json's camera): the streak lies at x 2001 to 2720, y 1140 to 1523 px of 2720 x 1530, 7 to 11.5 m from the camera; the landing itself at x 2368, y 1445. The pair will be cut there, unmarked.
- In the before still at that place I see the water dark with pale upright bands; I could not tell with certainty which mark is the sun's streak. If the after still shows no gain, the next step is a rougher setting of raggedGap (finer pieces up the wall, since the low sun draws the wall's height out fourfold on the water), which needs a run of the step and a new still.

## Still to do, after the lead's word (each with both disks' free figures written first)

The unit's tests (the new case among them); the after still (about 1,100 s, about 5 MB); the gates (tsc, parts, build, quick list, about 320 s); the pair at crossing.test beside S03 at phone size; the hand-in as n4309 has it.
