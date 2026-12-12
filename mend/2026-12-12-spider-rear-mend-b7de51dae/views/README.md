# The judged views at rough, the mend against main (n4634, n4642 point 4)

Written 3:42 PM MT, Dec 12, 2026. MEASURED. Each still: node tools/still.mjs --scene world --view <view> --tier rough,
drawn from dist/ built from that head (the mend b7de51dae; main 8f77a8ff6), one draw at a time (the spider's two).

The spider's two views, at their own size, 2720x1530 (pixels-spider.txt, counted by n4634-pixels.py):

| view | state | pixels differing | where |
|---|---|---|---|
| spider.test | preset roots.rears, tick 60 | 179,770 of 4,161,600 (4.320%) | x 720 to 2094, y 634 to 1217 |
| spider.walker | the same state, from his eyes | 349,543 of 4,161,600 (8.399%) | x 468 to 2358, y 821 to 1529 |

The pairs, nothing drawn on them, THE MEND LEFT, MAIN RIGHT (n4634-pair.py; JPEG, quality 92):
spider.test-rough-2720x1530-mend-left-main-right.jpg, spider.walker-rough-2720x1530-mend-left-main-right.jpg.

## The 20 other judged views (n4665 points 1, 2 and 4), added 4:10 PM MT, Dec 12, 2026

(First pushed with 4:12 PM written, two minutes ahead of the clock: a slip, mended here.)

MEASURED. Each drawn at rough, 1280x720 (921,600 pixels): node tools/still.mjs --scene world --view <view> --tier
rough --width 1280 --height 720, main 8f77a8ff6 against the mend b7de51dae, from dist/ built from that head. Not at
2720x1530: 44 stills of 6.9 MB with a build's dip of 167 MB between would bring the work disk under 700 MB.
The shorter road (point 4): two draws at a time on the one build of each side (n4634-lane.sh, n4634-draw-E.sh).

Pixels differing, by view (pixels-all.txt, counted by n4634-pixels.py over the PNG files): 0 in each of the 20:
landing.test, boardwalk.test, boardwalk.look, crossing.test, crossing.walker, causeway.test, causeway.head, gate.test,
logrun.test, roots.test, roots.walker, roots.murals, flooded.test, flooded.under, sideroom.test, heart.test,
escape.test, escape.walker, alligator.test, hands.test. The pixel sums in the two records agree pair by pair.

All 40 stills ended rc 0 (status.txt, one line a step with the seconds and the free space; start-lines.txt). Each
record names its head with a clean tree: main's 20 name 8f77a8ff6, the mend's 20 name b7de51dae.
Least free on the work disk: 732 MB, at the mend's build (from 897 MB); memory disk 2,737 MB throughout.
The records still.mjs wrote beside each still stand under records/main and records/mend (22 each: the 20 views and
the spider's two), as written, n4678 point 1. The 40 PNG files are not pushed (55 MB); they stand on the
builder's work disk under out/work/n4634-stills/.
