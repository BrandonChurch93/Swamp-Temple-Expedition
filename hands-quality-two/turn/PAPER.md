# A pair of its own: a lesser turn of the hand on the lantern's ring

Written 6:33 PM MT, December 12, 2026 (read from the machine), by builder two. A trial by the lead's mail 59, point 3 (b); never part of the round. The builder gives no score. Each claim is marked MEASURED, STATED or UNKNOWN.

## Where it stands

- Branch `agent/hands-quality-two-turn` at `8d648f5d27604fb6ea727b04cc224f79f29ec870`: one commit on the round's head `e08179883`, one file (`src/hands/held-up.ts`, 27 lines added, 1 changed: an import). Pushed. MEASURED.
- The round's branch `agent/hands-quality-two` does not hold it. MEASURED.

## What it does

The lantern takes the heading of the hand that holds it and no other turn (`src/hands/places.ts`, `heldPose`). The hand lies along its arm, which runs across his view: its heading is -8.18 degrees and the line from his eyes to the lantern is 44.62, so he sees the lantern 52.8 degrees turned from its front, one tube before the globe. MEASURED.

The first builder's trial turned the hand the whole way (heading 44.62, fingers tilted up 31 degrees, rolled 45 about the fingers' line); it was ruled not to pass: the row of knuckles lay flat to the eye, the forearm stood oversized, the bail went behind the wrist. STATED (the handover and the deputy's note n4718).

This trial goes a third of that way, by one number in the code (`LIGHT_TURN_SHARE = 1 / 3`): the hand's heading, the fingers' tilt and the roll each go a third of the way from where the hand lies to the whole turn. MEASURED on the slot of `hands.test`:

| | Round's head | A third (this pair) | A half (tried, not handed in) | The whole turn (first builder) |
|---|---|---|---|---|
| Hand's heading, degrees | -8.18 | 9.42 | 18.22 | 44.62 |
| Lantern seen turned from its front, degrees | 52.8 | 35.2 | 26.4 | 0 |
| Wrist's bend, degrees (the test's own measure; limit 9) | 3.14 | 1.11 | 1.86 | 0.26 |

The hand's place, the lantern's place, the arm's numbers, the point the arm runs toward, the camera, the view and the tick are not changed. No test is changed; no key of the config is added (if it lands the number belongs in `hands.build`, a shared row, an ask of its own). STATED from the diff: one file.

## Counts (MEASURED; preview, 1280 by 720, each view's own tick, seed 1936; the round's head against this branch)

- `hands.test` (tick 0): 129,155 pixels differ, box 0, 38, 475, 696 (left, top, right, bottom): the arm, the fist and the lantern; 83,229 by 9 or more of 255.
- `landing.test` (tick 600): 0 pixels differ. `alligator.test` (tick 479): 0 pixels differ.
- From the stills drawn with `--diagnostic ids` (flat colours by code, not opened to the eye): the lantern covers 73,639 pixels (65,726 at the round's head), box 241, 140, 475, 695 (241, 129, 446, 695); the arm and fist cover 49,713 pixels (43,012), 15.6 percent more. The forearm's breadth in three columns of the frame (x 20, 100, 180): 190, 161, 118 pixels (169, 146, 102): 10 to 16 percent broader.

## Tests on this branch (MEASURED, one file at a time)

`npx tsc --noEmit -p .` exit 0. `src/hands/held-up.test.ts` 5 of 5, unchanged (lines 203, 204, 209, 210 hold). The other fifteen test files of `src/hands`: arm 3, built 8, config-paths 3, draw 4, duck 1, far-words 1, found 2, light 2, messages 24, order 1, reach 2, rig 13, standing 2, take-within 3, tools 18, all green. `tests/hands/all-drawn` 3 of 3. Not run: the other files of `tests/hands`, the whole suite, the gate, any page test, the frame's cost.

## What the builder sees and believes (belief, unless marked)

- Both side tubes now stand clear of the globe, left and right; the cap has come toward the front; the flame stands near the middle of the globe.
- The forearm is broader in the frame by 10 to 16 percent (MEASURED above), though no number of the arm changed: the forearm is of one piece with the hand and rolls with it. "Round 2's arm size kept" holds for the arm's numbers, not for its breadth in the frame. A reader may call the arm bigger.
- The fist shows more of the back of the hand than before and less of its thumb's side; the knuckles stand in a slanted row, not flat to the eye. Whether it reads as a fist is the readers' to say.
- The grip on the bail: the wire meets the fist at its lower edge by the forefinger; less of the wire inside the fist is seen than at the round's head. This may read as worse.
- At a half (tried, drawn once from an uncommitted tree, not handed in) the knuckles lay nearer flat and the wire went under the heel of the hand; that is why this pair stops at a third.
- UNKNOWN: the turn with the light in the other hand or with the head tilted; the side's sign in the code is a mirror by reasoning, not measured in any view.

## The pictures

Two single stills in this folder, `hands.test`, tick 0, preview, 1280 by 720, seed 1936: each as JPG at quality 92, as the PNG drawn, and with the draw's own record, unedited. Unmarked, neutral names. Which is which is told to the deputy alone (a record names its code, so it tells).
