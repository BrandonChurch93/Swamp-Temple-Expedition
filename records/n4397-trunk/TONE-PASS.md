# The trunk: one pass on tone alone, and main 1b9ffa497 merged in (notes n4508 point 3, n4523, n4535, n4539)

far (the agent scenes_far_builder), Dec 12, 2026. MEASURED by code unless it says STATED or UNKNOWN. Nothing here is approved or finished.

## Heads

- the tone pass, one commit on the trunk's branch: agent/scenes-far-heart-trunk 5cbad7edf83cb96e6d380f30b14aa8e7f68b085a (on 1e25e76dc).
- main 1b9ffa497ae222e081f311b3d978131ecf45120b merged in (a merge, never a rebase): 08ad19ae630a365f5af32f518e4ff67230044916.
  Two files met: src/scenes/heart/stone.test.ts (both blocks kept whole, the walls' first; +162 and -0 against main, +97 and -0 against
  5cbad7edf) and parts/PARTS.json (main's side, then written by the command). The heart's models.json merged by itself: its triangles
  are the sum of its rows (593,400), every row's sum is its file's.
- the bake: agent/scenes-far-bake aba5421e4b65a85190d0e3227d6e554142374120 (tree.hollow.tone01 0.18 to 0.62, the new hollow.skinAbove
  from 0.95 to 1.5 m up to 0.69; two lines of build_tree read it). The form is untouched: the two files keep their byte lengths.

## The mark (n4523): "the hollow up to main's plain trunk at that place", "no darker than main's plain trunk in the same place"

Preview stills of heart.test, 1280 by 720, both drawn before the walls landed (figures: out/work/trunk/hollow-dark-*.json in the clone).

| darkest square of the hollow's box | before the pass | the take | main's plain trunk | S12 |
|---|---|---|---|---|
| 61 px squares (35) | 0.0066 | 0.01745 | 0.01628 | 0.05989 |
| 122 px squares (6) | 0.02697 | 0.0299 | 0.02594 | 0.08845 |

The darkest square now stands over main's darkest. Square by square it is not met everywhere, said plainly: 13 of the 35 squares of
61 px are still darker than main's in the same place, the least 0.51 of main's (square 3 across, 3 down: 0.0186 against 0.0363).
The gap to S12 at that place is not mine to mend (n4523): no light was touched.

## Both patch numbers (quality.patchesPerView, npm run measure, preview)

| | light | colour |
|---|---|---|
| main (d8275c992, before the walls) | 0.1115 | 68.82 |
| the take (5cbad7edf's files, before the walls) | 0.1112 | 68.52 |
| main 1b9ffa497 (perform's still) | 0.11185 | 68.68 |
| the merged head 08ad19ae6 | UNKNOWN: not drawn | UNKNOWN |

Of the two patches on the trunk, colour distance: 3: 9.67 to 6.28; 8: 77.61 to 76.43.
The merged head is not drawn: a build of the scratch site peaks 161 MB over its start and the work disk stands at about 531 MB, so
free less the peak is under 500 (n4566). Film stills of main and of the take are still owed for the same reason and for their time.

## The unmarked pair for a reviewer

- pairs: TONE-main-take.jpg (main left, the take right), TONE-take-S12.jpg (the take left, S12 right).
- main's side is my still of main d8275c992 (lc0.png, sha256 113524ee...), the take's is look-t72t3.png (sha256 e9e3a107...): both before
  the walls landed, and they differ by code only between columns 479 and 810 of 1280, where the trunk stands.

## Tests on the merged head

See the hand-in mail of the merged head and out/work/n4291/tm-*.head, .end in the clone: stone.test.ts 9 passed (tm-stone); npm run
parts, then npm run parts -- --check rc 0; npx tsc --noEmit rc 0; the quick list 332 files, 3,277 passed, 1 expected fail, 2 skipped
(tm-quick); the seven slow guards and person-coarse: 7 files, 132 passed (tm-slow); src/walk/person-coarse.test.ts 5 of 5 (tm-coarse), the sums it holds: inputs b8a368bc, calls f60dd14e, stood 13e9fa01.
src/scenes/heart/stone.test.ts by additions only. tests/core/page.test.mjs named, not run.
