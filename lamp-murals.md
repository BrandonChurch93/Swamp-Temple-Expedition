# The heart and the murals with the carried light, read to numbers (note n3941 of Dec 10, 2026)

Written by look_builder at 11:36 PM MT, Dec 10, 2026 (the clock). A measure by code alone. No value was moved. Each frame's bytes were read to numbers in the driver's memory and dropped: no frame was written to disk, opened or shared.

## The order, in its words (the helper, n3941)

"Next, under the same terms, word for word the lead's: by code alone; no value moved; frames read to numbers and dropped, none kept, opened or shared; one run for each room and state; beside no counted run; numbers in a file. Two readings. 1. The heart, as you offer. 2. The murals in the hall of roots, from roots.murals facing them: the same three numbers with the lantern carried and with it lying behind him, so the lead knows whether lighting the murals shows on the wall at all (tools' list names it UNKNOWN; far builds a line of words there, not yours). If the wall reads the same lit and unlit, say so in one line; it is a build item you name, not one you start."

## How it was read

- Site: `agent/look-lamp` `d953d8e55`, in shared memory, the same as for `lamp-rooms.md`. Page: capture, world, tier rough, 480 x 270, Chromium headless shell 159.0.8154.6 drawing by software. One page at a time, 11:13 to 11:16 PM MT, no other run on the machine.
- Driver: `lamp-murals.mjs`; the walks: `lamp-murals-plan.json`; numbers: `lamp-murals.json`; raw log: `lamp-murals-raw.log`.
- Light is 0.2126 R + 0.7152 G + 0.0722 B of the frame's bytes, from 0 to 255. The middle box is the frame's middle half across and middle half down.
- Where the head and the flame are: MEASURED twice. By node with the plan's inputs (`lamp-murals-places.test.ts.txt`), and on the page itself: beside each frame the driver reads the page's own state (the STATE lines of the raw log). The two agree at every frame: the head's place, the heading, the table's row, the lantern's word.

## The murals, MEASURED

The walker stands at the stop of the murals (the layout's path point 0.8, -16 of the hall, "Hold the lantern up to the murals"), head at 0.80, 1.65, -16.02, turned to the middle of the solid "Murals on the right wall", 1.68 m from it. The curtain over the murals is cut. One frame for each state, the same tick (490), the same place, the same heading.

| State | Mean light | Median | Under 26 | Lowest tenth | Under 8 | Middle box |
|---|---|---|---|---|---|---|
| The lantern carried (in the other hand), its flame 1.51 m from the murals' middle | 72.0 | 70.3 | 2.9% | 38.3 | 0.2% | 79.2 |
| The lantern let go 4 m before the stop and left lying; at the stop the walk gives no flame | 31.6 | 28.5 | 43.6% | 11.5 | 4.4% | 25.4 |

- The wall does NOT read the same lit and unlit: with the lantern carried the frame's mean light is 72.0 against 31.6, its middle box 79.2 against 25.4. So I name no item here.
- What "lying behind him" is at this place, MEASURED by node and on the page: the lantern lies on the floor with its flame while the table is at `roots.cutWebs`; as the walker passes z -17.6 on the way back the table goes to `roots.rears` and calls a lantern left lying "lost", and from then the walk gives no flame at all (the look lays none). So at the stop the state with the lantern behind him is a state without a flame. That is the pair read.
- How he comes to the stop, said plainly: no stand of the page has the table at `roots.murals` (a stand is a unit's name or a set-back point; the only one with the curtain cut is `setback.roots.cutWebs`, the one the config's view `roots.murals` names too). From it the walker turns and walks 9.6 m back to the stop (tick 475). So at the frame the table is at `roots.rears`, not at `roots.murals`: the thin roots and the webs are cut too, and the spider is on its way ("come"; it rears at tick 509 and strikes at tick 599, after the frame). Where the spider is at the frame was not read, and whether any of it is in the frame was not looked at: UNKNOWN.
- NOT MEASURED, UNKNOWN: whether the walk's own row `light murals` (the lantern held up for 5 s at `roots.murals`) changes anything that is drawn. No line of `src/world` names the murals (`rg -i mural src/world` finds none); what is read here is the carried light falling on the wall, nothing more.

## The heart, MEASURED

The stand `heart` puts the walker at 0, -0.35, -39.50 with the table at `heart.chamber` and the lantern riding on the belt. By the layout's boxes that place lies in the flooded room's box (area 7); straight on he is in the heart's own box (area 8) by tick 150.

| Stand | State | Mean light | Median | Under 26 | Lowest tenth | Under 8 | Middle box |
|---|---|---|---|---|---|---|---|
| The stand `heart`, tick 0 | carried (on the belt) | 39.1 | 34.1 | 36.0% | 7.9 | 10.1% | 42.5 |
| Straight on, tick 300, head 0, 0.65, -44.28 | carried (on the belt) | 74.1 | 72.5 | 12.3% | 23.1 | 1.4% | 67.6 |
| Straight on, tick 300, the same place | let go at the stand, lying 5.24 m behind with its flame | 69.5 | 65.4 | 13.1% | 22.2 | 1.6% | 58.7 |

- Inside the heart the room is not dark with the lantern carried or without it: the lantern on the belt gives 4.6 of the 74.1 more than the lantern lying 5.24 m behind (8.9 of the middle box's 67.6). Most of the light there is not the lantern's.
- The stand itself is the darkest frame of all read so far: a tenth of it (10.1%) under 8 of 255, where no frame of the four rooms had more than 2.6%. Its mean (39.1) is close to the flooded room's stand (41.5). Whether that is a dark place the lantern does not light is the lead's line to draw: UNKNOWN. I name it as the nearest to an item, with these numbers; I start nothing.
- The lantern's own share at the stand is NOT MEASURED: let go there it lies at his feet with its flame, so the walk has no state at that place without a flame near.
- Further in, the table goes to `heart.altar` at tick 331 (z -44.96) and `heart.freed` at tick 362; a lantern left lying is "lost" from tick 331 and rides on the belt again at tick 811 (by node). No frame was read past tick 300.

## A fault of mine in the first run, said plainly

- The first run of the murals (11:13 PM) is NOT the murals. The plan wrote the last turn once; the page holds an input until the next one, so the turn was made again at every tick after the list's end (heading 1144.4 at tick 490 on the page where node had -87.3). Found by the page's own state, not by eye. Its numbers (mean 45.5) are in the raw log under a NOTE and are used for nothing. The plan now writes every tick whole, and both readings above were made with it.
- What this means for `lamp-rooms.md`: there the page's own state was not read beside the frames; the places are node's. No run there wrote a turn, and every tick from 31 on was written, so the walks hold. One difference: in the flooded room's run with the lantern let go the grip was written for ticks 1 to 10 and nothing until tick 31, so on the page the hand opened at tick 31, not at tick 11. He stands still until tick 31, so by node's reading the lantern falls at the same spot; on the page that spot was not read: UNKNOWN.

## Limits

- One frame for each place and state; rough tier, 480 x 270, drawn by software. Numbers of a frame's bytes say how much light reaches the frame, not whether a person can read the wall: nothing here is judged by eye.
- No value was moved and no file of the project was changed for this reading.
