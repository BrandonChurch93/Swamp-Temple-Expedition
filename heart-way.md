# The heart's one number: 3.0 to 3.9, the way on at its stand reads 26 of 255 (note n3987 item 2, n3994)

Written by look_builder at 12:24 AM MT, Dec 11, 2026 (the clock). Branch `agent/look-heart-way`, head `4a590ad6dda0d69e925314bb21f5bc66a0497e58`, one commit on main `eaee7d9e0`. By code alone; every frame's bytes were read to numbers in the driver's memory and dropped: none written to disk, opened or shared. A first pass: nothing here was judged by eye.

## The word

The lead, Dec 11, 12:13 AM MT, through the helper: "The light number at the heart: YES. The least step that brings the way on to 26 or more. The landing mail gives the new value, the reading before and after at the same spot, which place key 8 is, and any other place it lights with readings. One node case, no pictures."

## The new value

`config/look.json`, `inside.bounceTimesByArea["8"].times`: 3.0 to **3.9**. Its own log line stands beside it in the file (`timesNote`). No other number moved, no key added.

## Which place key 8 is

The area of world/layout.json with the id "8": "The heart" (unit `heart`), the round chamber open to the sky with the tree, the altar and the idol, and the passage with the six steps up from the flooded room's far door. Its box: x -5.6 to 5.6, y -2.5 to 22, z -52.2 to -39.5. The number is how many times the common share of thrown-back daylight (`inside.bounce01`, 0.12) counts on the surfaces inside that box; it eases back to the common share over 0.3 m beyond the box (`easeM`). It moves the surfaces alone, not the light in the room's mist.

## The way on, before and after, on the same pixels (MEASURED)

The heart's stand: preset `heart`, state `heart.chamber`, tick 0, the lantern as carried there (on the belt); capture, rough, 480 x 270; sites built from main `eaee7d9e0` with the one number changed. The pixels of each piece were found once, at 3.0, in the drawer's view "ids" and kept; every number was read at those same pixels (each run's own "ids" gave the same pixels: checked by a sum of the list).

| part of the frame | pixels | 3.0 (before) | 3.8 | 3.9 (after) | 4.0 |
|---|---|---|---|---|---|
| THE WAY ON | 24,265 | 20.61 | 25.48 | 26.07 | 26.66 |
| of it: the top step | 1,423 | 23.7 | 29.9 | 30.6 | 31.3 |
| of it: the passage's landing | 4,053 | 27.8 | 32.6 | 33.2 | 33.8 |
| of it: the chamber's paving | 17,843 | 18.7 | 23.4 | 24.0 | 24.6 |
| of it: the slabs before the altar | 946 | 21.1 | 26.6 | 27.2 | 27.9 |
| the altar's place (the altar, the root across its front, the roots round the idol) | 2,297 | 52.9 | 62.0 | 63.1 | 64.2 |
| the whole frame | 129,600 | 39.1 | 44.6 | 45.2 | 45.9 |

- The way on, share of its pixels under 26: 68.9% at 3.0, 54.1% at 3.9. Its median: 18.2 to 23.6. The whole frame under 26: 36.0% to 28.1%.
- 3.8 reads 25.48, under the line; 3.9 reads 26.07: 3.9 is the lowest step of 0.1 at 26 or over. A finer step than 0.1 was not tried.
- The chamber's paving, the largest piece, stays under 26 by itself at 3.9 (24.0); the lead's line is on the way on as one part, and that reads 26.07.
- Said plainly: the reading at 3.9 of this table was taken with the number alone changed in the tree; the log line was added to the file after it and the site built again for the other places (text of a note: no number of the look).

## Every other place the number lights, before and after (MEASURED and by code)

By code (the shader's own lines, `roomSoftAt` of src/world/surfaces.ts; the new node case proves it): the number holds whole inside the heart's box, eases out over 0.3 m beyond it, and has no share further off.

| place | what was read | 3.0 | 3.9 |
|---|---|---|---|
| the heart, further in (preset `heart`, tick 300, 3 m on towards the altar) | whole frame, mean / under 26 | 74.1 / 12.3% | 80.5 / 8.3% |
| the flooded room, at its stand (preset `flooded`, tick 0; the heart is seen through the far door) | whole frame, mean | 41.52 | 41.58 |
| the flooded room, tick 650 of the same walk | whole frame, mean | 53.69 | 53.71 |
| the side room (preset `sideroom`, tick 0) | whole frame, mean | 49.79 | 49.79 (the same bytes) |

- The escape begins in the heart and the same number lights it there: NOT read (UNKNOWN numbers); the place and the surfaces are the same.
- The log run and the hall of roots lie further off than the ease: no share, by code; not read on the page.
- The 0.3 m band beyond the box holds the last 0.3 m of the flooded room at the far door and a strip of the side room's corner: the flooded room's frames rise by 0.06 and 0.02 of 255, the side room's not at all.

## The node case and what ran

- tests/world/heart-way.test.ts, 4 cases (quick): key "8" is the layout's area of the unit `heart`; the number stands at 3.9 or over; at every point of the layout's path through the heart, a tenth of a metre apart, the room's own number holds whole and no other room's row has a share; a centimetre past the ease beyond each of the six faces of the box the row has no share, and at the middle of each other room that has a row. MEASURED: with 3.8 in the file the case is red (1 of 4).
- MEASURED (`heart-way-cases-raw.log`): tsc RC 0; `node tools/parts.mjs --check` RC 0; the 34 files of tests/world by name: 358 cases, RC 0, 15.0 s. No old case names the number; none changed.
- tests/core/page.test.mjs: the number is in what the page loads; one run of mine on items 2 and 3 merged follows (n3994).

## Files

`heart-way.json` (every number of both tables), `heart-way-raw.log` (the stand at 3.0, 4.0, 3.9, 3.8), `heart-way-places-raw.log` (the other places at 3.0 and 3.9), `heart-way-cases-raw.log`, `heart-way.mjs`, `heart-way-run.sh`, `heart-way-places.sh`, `heart-way-set.py`; the plans are `heart-stand-plan.json`, `lamp-murals-plan.json`, `lamp-rooms-plan.json` of this branch.

## The site these readings came from: its number and its commit (added 1:05 PM MT, Dec 11, 2026, the clock; the lead's ASK 31, term 4)

Written here before the folder goes from the memory disk, so that the readings above can be made again without it.

- The folder: /dev/shm/look/build-way on look's machine, a built site (npm run build), 346 MB, 713 files (MEASURED
  by du and find, Dec 11).
- Its commit: main eaee7d9e0604c039eadbd647c1b44f83b42f66ff, with ONE number of config/look.json set by hand in
  the tree for each build: inside.bounceTimesByArea["8"].times. Built in turn at 3.0 (as on that main), 4.0, 3.9
  and 3.8 for the table of the stand, and last at **3.9** with the log line of 12:20 AM MT, Dec 11 in timesNote,
  for the table of the other places.
- MEASURED in the folder now, by code: it holds five world scripts, one from each of those builds (the number
  reads 3, 3.8, 3.9, 3.9 and 4 in them); the one with the log line of 12:20 AM reads 8:{times:3.9}.
- The same tree as a commit: 4a590ad6dda0d69e925314bb21f5bc66a0497e58 on agent/look-heart-way (pushed), whose one
  parent is eaee7d9e0 and which sets that number to 3.9 with the log line and adds tests/world/heart-way.test.ts.
  It is in main's history on origin (MEASURED by git merge-base --is-ancestor against origin/main, Dec 11).
- Made again: git checkout 4a590ad6d, npm run build (the site at 3.9); for 3.0, 3.8 and 4.0 the same on
  eaee7d9e0 with that one number set (heart-way-set.py of this branch sets it); then heart-way-run.sh and
  heart-way-places.sh of this branch read the numbers.
