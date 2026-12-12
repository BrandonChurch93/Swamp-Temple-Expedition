# The heart's fallen leaves: the count (notes n4518 point 2, n4539, n4559, n4562)

far (the agent scenes_far_builder), Dec 12, 2026. Every figure here is MEASURED by code unless it says STATED or UNKNOWN.
Nothing here is approved or finished: the deputy looks and scores.

## The ruling

The lead, 7:21 AM MT: "scatter and no drift ... the count that gives S12's share by the same measure on the page, 3.2 percent within a
quarter, nine tenths on the open floor, and no patch of 0.15 m2 or more: so the heaps come down to that." The deputy, n4539: "a strewn
few, single leaves, no sheets, no drift."

## What the take is

Branch agent/scenes-far-heart-leafcolour, head 37849cd2960a688b6fc78d03161db05253a872f7: the leaf's colour (0d0722d39), main 1b9ffa497 merged in (d018a03a4), then one commit, the count.
The colour's row was set under the page's present light and is read again if the heart's light ever opens.

Baked by agent/scenes-far-bake, pipeline/blender/heart/stone.py with its shapes (litter): the heaps off (their key kept aside, read by
no code); `perSquareM` 160 (tries on the floor's box, not leaves laid); `apartM` 0.005; `middleShare01` 1.0; a new key `thinBy` (within
1.0 m of the root flare, the altar, the thick root, the two fallen stones and the two near piers a leaf stays with the share 0.05, a
twig with 0.3). Sizes as they were (0.1 to 0.24 m).

| | main 1b9ffa497 | the take (trial e) |
|---|---|---|
| strewn leaves | 1,734 (1,320 of them meet another) | 555 (none meets another) |
| leaves in heaps | 3,428 in 23 heaps | 0 |
| twigs | 141 | 114 |
| triangles, full set | 558,840 | 539,492 |
| triangles, smaller set | 178,964 | 159,616 |

Leaves by floor in the take: the chamber's paving 506 (4.0 to the square metre of its box), the stepping slabs 41 (13.1), the passage's
landing 8 on 0.42 m2 (19: dense for its size; it lies outside the frame of heart.test; said, not mended).

## Measured on the page (preview still of heart.test, 1280 by 720; figures/orange-*.json, code/orange-measure.py)

| | leaf share of the floor | of it on the open floor | patches of 0.15 m2 or more |
|---|---|---|---|
| S12 | 3.22 % | 90.5 % | 0 |
| main 1b9ffa497 (its brown) | 0.0 % | - | 0 |
| the colour alone, main's count (lc2) | 18.3 % | 64 % | 2 |
| trial b: 8 tries, 107 leaves | 0.88 % | 73 % | 0 |
| trial c: 42 tries, 333 leaves | 1.82 % (1.71 % drawn at 2720 by 1530) | 76 % | 0 |
| trial d: 100 tries, 493 leaves | 2.69 % | 72 % | 0 |
| trial e, the take: 160 tries, 555 leaves | 3.05 % | 85.5 % | 0 |

The share is inside the quarter (2.4 to 4.0). The open floor's part is 85.5 %, short of nine tenths: said plainly. Most of the rest
(12.7 %) reads as "roots": it is the back rows of the stepping slabs, whose tops stand 6 cm over the paving, so the measure places
their leaves about 0.3 m farther off, inside 0.8 m of the thick root.

quality.patchesPerView (npm run measure, preview): main 1b9ffa497 0.11185 and 68.68; the take 0.11221 and 69.44. Both a little over
main's. Of the three patches that hold leaves: 13: 102.03 to 101.30; 14: 8.66 to 20.96; 15: 82.08 to 81.83 (colour distance).

## What the code found on the way (for the lead's eye, no ask closed by me)

- At the old sizes a leaf counts about a third of its seen area in the measure's band. Reaching 3.2 % with leaves that lie apart
  takes about 10 leaves to the square metre of open stone (reckoned, STATED); on the paving's box 4.0 against main's 12.6 strewn.
- S12's orange is not evenly strewn (figures/leaf-size.json, code/leaf-size.py): four pieces about 0.28 m wide hold half of it, and
  two thirds of it lies nearer than 4.5 m from the eye, round the water. The take's leaves are 0.1 to 0.24 m and even. Larger and
  fewer leaves near the water would be nearer S12; that bends "same sizes" (n4482), so it is not done.
- The twigs wear the leaf's row, so they read orange with the new colour. Not touched.
- `thinBy` thins the tries before the leaves are set apart, so at many tries its share is not the share that stays (trials c, d).

## Stills and pairs (unmarked)

- main's side: views-1b9ffa497/heart.test.png of agent/perform-report, fetched by name (n4562), sha256 fb1262b1...2461f10, 1280 by 720.
  Same view and tier as mine, read by code: its upper half differs from the take's still by 0.0 bytes in the mean.
- the take: out/work/trunk/lv76e.png in the scratch tree, sha256 72ae113f...4705b772.
- pairs/count-main-take.jpg (main left, the take right), pairs/count-take-S12.jpg (the take left, S12 right).

## Tests

- src/scenes/heart/stone.test.ts, by additions only, +98 and -0: red on main's files (run t76e-red: 1 failed, 8 passed; "strewn leaves
  that meet another, of 1578: expected 1188 to be +0"), green on the take (t76e-green: 9 passed).
- npm run parts, then npm run parts -- --check: rc 0. npx tsc --noEmit: rc 0.
- the quick list (t76e-quick): 332 files, 3,277 passed, 1 expected fail, 2 skipped.
- the seven slow guards (t76e-slow): 7 files, 132 passed (whole-take-draws 3, held 4, logrun walk 5, escape 68, spider 31, route-hands 13, roots 8).
- src/walk/person-coarse.test.ts alone (t76e-coarse): 5 of 5; the sums the file holds: inputs b8a368bc4328..., calls f60dd14efed2..., stood 13e9fa01ad47.... Leaves are no colliders.
- tests/core/page.test.mjs: named, not run (the page loads the three files).

## Slips, told

- Trial a was baked with the shapes unchanged (an edit that failed, chained with `;`): 37 MB of the memory disk; its files equal take 75's.
- Every build of the scratch site today dipped the work disk by about 161 MB while it ran (437 MB read at 8:40 AM; 598 after). I had
  read free only before and after. Told at 8:41 AM; no build since (n4562).
- My reckoning of 8:55 AM for this hand-in did not hold.
