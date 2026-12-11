# The way on at every stand, landing to escape: is any under 26 of 255? (note n4010)

Written by look_builder at 1:13 AM MT, Dec 11, 2026 (the clock). By code alone. No value was moved. Every frame's bytes were read to numbers in the driver's memory and dropped: none written to disk, opened or shared. Nothing was judged by eye.

## The answer

NO place other than the heart reads under 26 on its way on, at the stands read. The heart reads 26.07, as landed. No item by the lead's line. Nearest to the line: the stone of the way at the escape's start, 27.1; the boardwalk, 31.4.

## How each was read (MEASURED; site of main `3aeefb12c`, capture, rough, 480 x 270, one page at a time, beside no counted run)

- THE STAND: where each unit's preset puts the walker, tick 0, standing still, the head straight ahead, the lantern as the walk's table has it there.
- THE WAY ON: the strip of ground that the layout's path runs over from the stand on (0.6 m wide, no further than 15 m from the eyes, on the water's top where the path lies under water), laid into the frame by the eyes' own place and turn. The parts that hold 3% or more of the strip's pixels in the drawer's view "ids" are the way on, and the light is read on those parts whole, as it was at the heart. A carried thing in front of the strip is left out.
- Checked at the heart: the strip falls on the paving, the slabs, the puddle and the passage's landing.

## The list

| place | stand, lantern | the way on: its parts | reading | the thing to act on there |
|---|---|---|---|---|
| 1 the landing | `landing.boat`, the boat riding in; the lantern not yet taken | the dock's platform 79.0, the step off 75.6, the water 54.5 | 55.1 | the post with the machete and the lantern 46.6 |
| 2 the boardwalk | `boardwalk.curtain`; in the hand | the last run of planks 30.8, the curtain of vines across it 31.5 | 31.4 | the curtain itself, 31.5 |
| 2a the crossing | `crossing.climb`; in the hand | the water 56.5 (a sunken plank 48.3) | 56.5 | none |
| 3 the causeway | `causeway.flight`; on the belt | the paved deck 154.1, the thick vines that close the way 27.4 | 98.5 | the vines (cut at the next state) 27.4 |
| 4 the gate | `gate.vines`; on the belt | the rest of the path here is short (about 1.8 m) and lies under the view | none in the frame | the vines over the door 64.8; the round door 70.4 |
| 5 the log run | `logrun.sill`; on the belt | the first log across the way 34.1 (it hides the strip); the floor's slabs 60.8 | 34.1; with the floor 44.1 | the rope: not in the frame by a part of its own |
| 6 the hall of roots | `roots.curtains`; in the hand | the floor's slabs 91.0 | 91.0 | the hanging roots 70.3 and 74.7 |
| 7 the flooded room | `flooded.foot`; in the hand | the room's water 35.1 (the far door 29.4) | 35.1 | the rings in the frame 46.6, 48.2, 108.6 |
| 7a the side room | `sideroom.cell`; on the belt | none in the frame: the eyes are turned to the cell's back wall (80.5 degrees) | none in the frame | the journal is not in the frame; the skeleton by it 97.1 |
| 8 the heart | `heart.chamber`; on the belt | the lead's parts (top step, landing, paving, slabs) | 26.07 | none (the altar's place 63.1 at the hand-in) |
| 9 the escape's start | `escape.altar`, turned back to the door; on the belt | the passage's landing 26.8, the top step 31.7, the flooded room's water 56.4, the rising water 82.5; a wall of the passage that hides the strip 27.1 | 43.7; without the wall 55.9; its stone alone 27.1 | none |

Whole frames: 76.3, 57.4, 76.3, 105.1, 65.6, 49.2, 75.9, 41.6, 49.8, 46.1, 39.7, in the order of the list.

## Said plainly

- PIECES under 26, inside a way that reads over it: the heart's paving 24.0 (17,843 px, known); the same paving at the escape's start 21.9 (444 px); the boardwalk's way has 64.8% of its pixels under 26 and a mean of 31.4; the first log of the log run 57.2%, mean 34.1. The lead's line is on the way as one part: none of these is an item by it.
- The heart with its puddle counted in reads 31.5: the puddle reads 148.8 on main now.
- NOT READ: any state after the first of a place (after a cut, a door open); the walk between stands; the head turned or lowered; the escape past its start (the rooms again with the water risen). Each is one more run of the same driver.
- Two stands show nothing of the strip (the gate, the side room): what is read there is the thing to act on and the frame.
- The landing is read as the preset gives it, with the lantern still on its post.

## Files

`way-on-raw.log` (11 runs, each RC 0), `way-on.json` (every part of every frame), `way-on-places.txt` and `way-on-places.test.ts.txt` (the stands and strips by node; the file was run from tests/world and moved out, it is in no list), `way-on.mjs`, `way-on-run.sh`.
