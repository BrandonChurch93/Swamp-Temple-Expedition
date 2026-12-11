# The heart's stand: the part of the frame that holds the way on, read once (note n3982 of Dec 10, 2026)

Written by look_builder at 11:56 PM MT, Dec 10, 2026 (the clock). By code alone. No value was moved. The frame's bytes were read to numbers in the driver's memory and dropped: no frame was written to disk, opened or shared.

## The lead's line, in its words (through the helper, n3982)

"darkness alone makes no item before the end. An item now only if, with the lantern as carried there, the part of the frame holding the way on or the thing he must act on reads under 26 of 255. Look reads that part at the heart's stand once, by code. Under 26: one number in that place's light row, read before and after, one node case, by the gate. Otherwise: the end list."

## Which part of the frame, and why (by code)

- The walk's table at the stand (preset `heart`, state `heart.chamber`, MEASURED by node): one act is open there, `heart.chamber:walk` to `heart.altar`. There is no thing to act on at this state (the roots are cut at `heart.altar`, the idol is taken at `heart.freed`). So the part is THE WAY ON.
- The way, from world/layout.json, area 8, `path`: through the far door (0, -2.2, -39.5); "Up six steps out of the water" to (0, -1, -41.3); "Into the chamber" (0, -1, -41.6); "Across the paving and the puddle" (0.3, -1, -44); the altar (-0.1, -1, -45.9).
- The parts of the scene's own list that the way runs over: `heart.step-up-to-the-heart-1` to `-6`, `heart.passage-landing`, `heart.chamber-paving`, `heart.stepping-slabs-in-front-of-the-altar`. Their pixels were found in the drawer's view "ids" (each part in a tint of its own, matched to `colourOfName` within 3 of 255), and the clean frame's light was read at those pixels alone.
- The lantern is as carried there: the table says `rides` (on the belt); the machete is in the hand.

## The reading (MEASURED; site of `agent/look-lamp` `d953d8e55`, capture, rough, 480 x 270, tick 0, one page, beside no counted run)

| part of the frame | pixels | share of the frame | mean light of 255 | median | share under 26 | share under 8 |
|---|---|---|---|---|---|---|
| THE WAY ON (steps, landing, paving, slabs) | 24,265 | 18.72% | 20.6 | 18.2 | 68.9% | 15.3% |
| of it: the chamber's paving | 17,843 | 13.77% | 18.7 | 15.4 | 70.8% | 18.6% |
| of it: the passage's landing | 4,053 | 3.13% | 27.8 | 22.9 | 63.2% | 3.8% |
| of it: the top step (6) | 1,423 | 1.10% | 23.7 | 23.6 | 66.0% | 1.9% |
| of it: the slabs before the altar | 946 | 0.73% | 21.1 | 23.9 | 61.1% | 22.1% |
| where the way leads (the altar, the root across its front, the roots round the idol) | 2,297 | 1.77% | 52.9 | 54.6 | 17.5% | 3.4% |
| the puddle on the way (a flat stand-in sheet today) | 1,120 | 0.86% | 43.6 | 43.3 | 0% | 0% |
| the whole frame | 129,600 | 100% | 39.1 | 34.1 | 36.0% | 10.1% |

- The whole frame is the same as the stand of `lamp-murals.md` (39.1 / 34.1 / 36.0%, 10.1% under 8): the same frame read again, part by part.
- With the puddle counted into the way: 21.6 (reckoned from the two means).
- Steps 1 to 5 hold no pixel of the frame at the stand (the head looks straight ahead, over them).

## The verdict by the lead's line

The way on reads 20.6 of 255: UNDER 26. By his line it is an item now. The place the way leads to reads 52.9, over the line; I do not take it for the part, since his words are "the way on".

## The one number and its row (named, NOT moved)

- `config/look.json`, `inside.bounceTimesByArea["8"].times`, 3.0 today: the daylight the heart throws back on what stands in its box (src/world/look.ts line 70). The way on lies in shade, away from the shaft and 2 m and more from the lantern, so this is the light that reaches it.
- What it will also lift: every face in the heart's box, the walls in shade with it. By how much the way rises for a given number: UNKNOWN until read; I would read 3.0 against one higher number, the same frame and the same pixels, and stop at the first that puts the way at 26 or over.
- No case of tests/world names the 3.0 (searched by `rg bounceTimesByArea`): the cases read the row's keys, not its number. So I expect no old case to change: UNKNOWN until the gate runs.
- The other number that could do it, not chosen: `exposure.byArea["8"]` (1 today). It lifts the whole frame alike, the lit parts with the dark, and eases in over 1.5 s from the flooded room.

## Files

`heart-stand.json` (every part's numbers), `heart-stand-raw.log`, `heart-stand.mjs`, `heart-stand-plan.json`, `heart-stand-places.txt`, `heart-stand-places.test.ts.txt`, `heart-stand-places-raw.log`.
