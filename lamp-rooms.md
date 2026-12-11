# The dark rooms with the carried light, read to numbers (notes n3921, n3930 of Dec 10, 2026)

Written by look_builder at 11:05 PM MT, Dec 10, 2026 (the clock). A measure by code alone. No value was moved. Each frame's bytes were read to numbers in the driver's memory and dropped: no frame was written to disk, opened or shared.

## The order, in its words (the helper, n3921)

"The lead's word of 10:46 PM on your step 2: YES, as a measure, not a trial draw. His terms, each kept: by code alone; no value moved; frames read to numbers and dropped, none kept, opened or shared; one run for each room and state (the lantern carried and not); beside no counted run; the numbers in a file. A dark room the lantern does not light is a build item: name it to me, with its numbers".

## How it was read

- Site: `agent/look-lamp` `d953d8e55` (main `84ce1ac3f` and the mend of step 1), in shared memory. Page: capture, world, tier rough, 480 x 270, Chromium headless shell 159.0.8154.6 drawing by software. One page at a time, nothing else running on the machine (no counted run beside it).
- Driver: `lamp-rooms.mjs`; the walks: `lamp-rooms-plan.json`; numbers: `lamp-rooms.json`; raw log: `lamp-rooms-raw.log`.
- A frame is 388,800 bytes, three a pixel, as the page's own interface hands them. Light here is 0.2126 R + 0.7152 G + 0.0722 B of those bytes, from 0 to 255.
- Where the head and the flame are at each frame: MEASURED by node with the same inputs (`lamp-rooms-places.test.ts.txt`, second entry of the raw log).

## The numbers, MEASURED (the clean frame, the lantern carried)

| Room | Stand | Mean light | Median | Lowest tenth | Highest tenth | Under 8 | Under 26 |
|---|---|---|---|---|---|---|---|
| Log run (5) | from the gate, tick 450, head z -6.93 | 116.3 | 113.9 | 77.6 | 158.6 | 0% | 0% |
| Hall of roots (6) | the stand `roots`, tick 0 | 75.9 | 71.1 | 24.6 | 137.3 | 0.6% | 11.2% |
| Hall of roots (6) | from the gate, tick 900, head z -16.68 | 72.0 | 67.1 | 24.4 | 129.9 | 1.2% | 11.1% |
| Flooded room (7) | the stand `flooded`, tick 0 | 41.5 | 32.7 | 17.4 | 76.6 | 1.1% | 32.6% |
| Flooded room (7) | straight on, tick 650 | 53.7 | 51.5 | 20.9 | 84.8 | 2.6% | 13.5% |
| Side room (7a) | the stand `sideroom`, tick 0 | 49.8 | 40.3 | 14.8 | 109.2 | 1.9% | 36.4% |

- By this measure no room of the four is one the lantern does not light: with the lantern carried no frame has more than 2.6% of its pixels under 8 of 255, and the lowest tenth lies at 14.8 or over. I name no room as an item. The darkest is the flooded room at its stand (a third of the frame under 26).
- UNKNOWN: where the lead draws the line between dark and lit. Nothing here is judged by eye.

## The lantern not carried

- MEASURED, the flooded room, the one pair the walk allows: the lantern let go at ticks 1 to 10 sinks to the bed and lies 3.69 m behind the walker at tick 650. Same place, same tick: mean light 34.2 against 53.7 carried; median 30.2 against 51.5; under 26: 39.0% against 13.5%. So in that frame the carried light gives 19.5 of 53.7, a little over a third of the frame's light, and the lying lantern still gives some.
- MEASURED by node: the walk does not let the lantern stay out of reach. Taken off the belt and let go at the gate (ticks 1 to 30), it is on the belt again at tick 450 in the log run and at tick 900 in the hall (flame 0.95 m from the head, as carried). The hands' own rule brings back a thing left behind (STATED by its cases, src/hands/far-words.test.ts). So "not carried" in the log run, the hall and the side room is no state of the walk; I drew no run for it.
- At the stands `logrun` and `sideroom` the lantern rides on the belt; at `roots` and `flooded` it is in the other hand.

## The view of the light (one run, the hall of roots at its stand): not understood, used for nothing

- The page's view `light` with all groups and with the group `openings` gave the same bytes (mean light 12.2); with `lantern`, `sun`, `sky` or `dusk` the same bytes as each other (mean 1.5). So that view does not part the lantern from the other groups inside, and its numbers are far under the clean frame's (75.9). UNKNOWN why; I read no number of it as the lantern's share. The numbers are in `lamp-rooms.json` under the first room.

## Limits

- Tier rough at 480 x 270 on a machine that draws by software: the numbers hold for this page and size.
- One frame at one or two stands a room, looking the way the walk faces. The heart (8) was not read: the order names four rooms.
