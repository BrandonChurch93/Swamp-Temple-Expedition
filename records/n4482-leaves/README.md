# The heart's leaves: take 75, the strewn leaves (notes n4482 point 1, n4494)

Written Dec 12, 2026, 7:04 AM MT, by far (the agent scenes_far_builder). Nothing here is scored or called done: the deputy looks and scores.

## The head

- `agent/scenes-far-heart-leaves` `68245a5d290b9fa8e3ff5c15ce557dee2f9e2c48`, one commit on main `c16473725cd5617673ea7f64ed68cb02f79db526` (fetched 6:38 AM MT; n4482 named 71d40e9cc, n4494 the new main).
- Bake branch `agent/scenes-far-bake` `118d0a0f2c8cea9f2dfd0f755a31e297d915dac6` (never merged): `pipeline/blender/heart/stone-shapes.json` `litter.perSquareM` 70 to 8, new key `litter.apartM` 0.03; `pipeline/blender/roots/build.py` 4 lines in (the shared litter function: with `apartM` a strewn leaf is laid only where its round stays that far clear of every strewn leaf laid before it; with no key, as before).
- For the lead's ruling, named in the mail's first line: the NEW KEY `apartM` in the shared script (the hall of roots names none and is laid as before).

## What changed in the tree

The three made files that wear `leaf-litter` (chamber-paving, passage-landing, stepping-slabs-in-front-of-the-altar), in the full set and in the smaller set; their rows, `stone.litter.pieces` and `triangles` of both tables; `parts/PARTS.json` by `npm run parts` (then `npm run parts -- --check`: "The register on disk reads as the lists give it"). The heaps (23), the twigs (141), the light, the air and the look are untouched.

## MEASURED by code on the made files (leaf-measure.py, subset-check.py; leaves-main.json, leaves-t75a.json)

| | main c16473725 | take 75 |
|---|---|---|
| strewn leaves, paving / landing / slabs | 1,578 / 14 / 142 = 1,734 | 137 / 3 / 10 = 150 |
| strewn leaves that meet another strewn leaf, seen from above | 1,188 / 9 / 123 = 1,320 | 0 |
| leaves in the heaps (they lean) | 3,428 | 3,428 |
| twigs (table) | 141 | 141 |
| leaf length | 0.10 to 0.24 m | 0.10 to 0.24 m |
| triangles, full set / smaller set | 558,840 / 178,964 | 552,504 / 172,628 |

- Every piece of the litter in the take is a piece main has (0 new); the 1,584 pieces gone (1,441 + 11 + 132) are all leaves of four triangles on six points; every other surface of the three files is byte for byte main's (so the stone the walker stands on is main's).
- 25 strewn leaves of the paving still touch a leaf of a heap (they lie at a heap's edge): the heaps are the lead's.
- To the square metre of the floor's box: paving 137 / 125.44 = 1.1; the draw is 8 to the square metre before the script's own thinning toward the middle, the floor's edge and the apart rule.
- Of the bake's 88 files, against the bake t73 (walls, 4:13 AM), only the three litter files of each set and the two tables differ, and the tree's dressing, which in this bake is main's bytes: the murals' unfinished edits in the shared script change nothing in the heart.

## Test

`src/scenes/heart/stone.test.ts`: 98 lines in, 0 out, before the describe 'the made stone of the heart' (so that the trunk's and the walls' added blocks at the file's end do not meet it). New: 'the strewn leaves of the heart lie apart, as the made files have them', 2 cases. Red first on main's files (run leaves-red-main, 6:39:15 to 6:39:21 AM MT, rc 1: "chamber-paving.glb: strewn leaves that meet another, of 1578: expected 1188 to be +0"; the broken-copy case green); green on the take (leaves-green-t75, 6:42:16 to 6:42:21 AM MT, rc 0, 8 of 8).

## Guards at the take's tree (before the commit; the tree is the commit's)

- tsc: no line.
- The quick list whole (leaves-quick-t75, ended 6:48:34 AM MT, rc 0): 329 files, 3,251 passed, 1 expected fail, 2 skipped.
- Seven slow guards (leaves-slow-t75, ended 6:54:09 AM MT, rc 0): 7 files, 132 passed: tests/core/whole-take-draws 3, src/scenes/heart/held 4, src/scenes/logrun/walk 5, src/scenes/escape/escape 68, tests/creatures/spider 31, tests/hands/route-hands 13, src/scenes/heart/roots 8.
- `src/walk/person-coarse.test.ts`: NOT run: the head touches none of walk, creatures, config/showcase.json, the engine, the layout or the colliders.
- `tests/core/page.test.mjs` (n3955): named, not run: the head changes files the page loads.

## Pictures (preview tier, 1280x720, 4 samples; unmarked; each half 640 wide)

- `t75pv-main-take.jpg`: main c16473725 (left) beside the take (right). Stills: heart.test.main-c164pv.png sha256 113524eed5e9e08855343c23b334c7d114b259605253e178b31e044f1da88c10; heart.test.t75pv.png sha256 5ed458269173b76be3038eb16c7a35117c799ec1bc358ceaa52aae9242eae673; no stand-in piece in either list.
- `t75pv-take-S12.jpg`: the take (left) beside S12 (right).
- No film still of the take yet (28 minutes each).

## S12's orange, by code (n4494 point 2; orange-measure.py, orange-s12.json)

How: the floor = every pixel whose ray from the layout's camera of S12 meets the top of the chamber's paving inside the ring of the walls, outside the outline of every other solid of the layout (17.1 percent of the picture; 19.4 m2 of floor seen). The colours were read off S12 at fourteen places named by eye: its fallen leaves stand at hue 28 to 34 degrees, fullness 0.57 to 0.74; the gold of the light on the water and on the slabs at hue 37 to 46. 'leaf' = hue 10 to 33, fullness >= 0.50, light >= 0.15.

| of the floor's pixels | S12 | main, film (the trunk's head: main's leaves) | main, preview | take 75, preview |
|---|---|---|---|---|
| leaf orange | 3.2 % | 0.0 % | 0.0 % | 0.0 % |
| narrower band (hue to 30) | 1.1 % | 0.0 % | 0.0 % | 0.0 % |
| wider band (hue to 36) | 9.0 % | 0.7 % | 0.6 % | 0.3 % |
| gold (hue 33 to 50: the light on water and stone, and the page's leaves) | 26.5 % | 24.4 % | 24.3 % | 19.7 % |

- WHERE in S12: of all the leaf orange, 90.5 % lies on the open floor (4.4 % of the open floor is orange), 8.2 % within 0.8 m of the flare, the altar or the thick root (1.3 % there), 1.3 % within 0.8 m of a fallen stone or a pier, 0 at the wall's foot (the wall's foot is 1.6 % of the floor seen: almost none of it is in the picture).
- DRIFTS in S12: laid out from above in cells of 5 cm, 0.20 m2 of 19.41 m2 seen is orange (1.0 %); NO patch of 0.15 m2 or more: by this measure S12 shows scatter and no drift. By eye (far's, not a score): single large leaves, pale orange, round the lit water before the altar and in the near ground, and one loose dark-brown gathering right of the water against the root, where stone still shows between the leaves.
- THE FULLEST SQUARE METRES of S12 (windows of 1 m by 1 m, half or more of each seen): 17.8 % orange at x -0.87, z -43.67 (3.9 m from the eye, in the near ground left of the middle, before the fallen slab); then 5.8 % at x 0.18, z -44.77 and 4.1 % at x -1.22, z -44.73 (both at the stepping slabs, 5.0 m from the eye). Nowhere does orange cover a square metre so that no stone shows.
- THE PAGE: its leaves do not reach the leaf band at all (0.0 %): on the page they stand at the gold of the lit stone (hue over 33), so they read as a brown-gold floor. Thinning the strewn leaves took the gold share from 24.3 to 19.7 %. The leaves' colour is the row `leaf-litter` of config/look.json (colour [0.085, 0.058, 0.034], MEASURED in the file; one row for the hall of roots' wet dark litter and for the heart's; the look's, not far's) times the made file's own tone at each point (COLOR_0; far's). How near the file's tone alone can bring a leaf to S12's orange is UNKNOWN until tried.
- Limits, said plainly: the layout fits S12 to 55 px in the mean, so a solid's outline may be off by that; a leaf in deep shade or a pale dry leaf (fullness under 0.5) is not counted; a warm lit stone under hue 33 is.

## Disks

Rule 10 lines: figures.log. Lowest reached in this take: work 660 MB (6:58:58 AM MT, after the build of main), memory 2,597 MB (after the bake t75a).
