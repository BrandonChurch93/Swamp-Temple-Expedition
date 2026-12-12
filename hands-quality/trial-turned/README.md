# Trial: the lantern turned toward his eyes, by the hand alone

Written 3:54 PM MT, December 12, 2026 (read from the machine). A trial for the lead's ruling. Nothing of it is on agent/hands-quality or on any pushed code branch; it stands in a worktree of the builder's own. The builder gives no score.

## The pictures (JPG, quality 92, unmarked)

- main-beside-trial.jpg: hands.test at tick 0 by the brief's own command (preview, 1280 by 720). Left: main 8f77a8ff. Right: the trial.
- trial.jpg: the trial alone.
- trial-beside-T-B.jpg: the trial's lantern (left) beside the approved picture DS L1 (right).
- The trial stands on round 2 (head 824a2bb9), so its glass, guard and flame are round 2's; round 2 without the turn is ../round-2/ (told to the deputy which side).

## The sentence of held-up.test, word for word

src/hands/held-up.test.ts, line 182:

"lay the hand with the light along its own arm: its wrist is near straight, where a hand held flat along his body is bent hard; the lantern hangs where it hung and turns about its upright with the hand"

Its lines: 203 and 204 (the wrist's bend under a tenth of a right angle and under a quarter of the flat hand's); 209 (the lantern's place equal to nine places); 210, "expect(lantern).toEqual(heldPose(w.world, light, [up.hands[h].pose]));". Line 162 to 165 of the same file hold the point the arm runs toward, by the config's keys.

## What the approved picture shows

T-B (DS L1) shows the lantern from the front: the two side tubes stand left and right, the globe is whole between them, the guard's wires cross before the glass.

## What the build shows now (MEASURED)

The lantern takes the heading of the hand that holds it (src/hands/places.ts, heldPose). The hand lies along its arm, which runs across his view, so the hand's heading is -8.2 degrees and the line from his eyes to the lantern is 44.6: he sees the lantern 52.8 degrees turned, and the near tube covers a third of the globe.

## What the trial changes

- One file, src/hands/held-up.ts, 12 lines added: after the hand is laid along its arm, the hand is turned to the heading of the line from his eyes to the lantern, tilted fingers up by 31 degrees and rolled about the fingers' line by 45 degrees, as a forearm rolls. The lantern is then placed by heldPose from that hand, as before: it turns only with the hand.
- The two numbers (31, 45) were found by search for the least bend of the wrist: 0.26 degrees (3.14 on main and in round 2).
- The lantern's place, the hand's place, the point the arm runs toward, the arm, the camera, the view and the tick are not changed. No test is changed.

## Tests on the trial (MEASURED, one file at a time, rc 0 each)

- npx tsc --noEmit -p . : exit 0.
- src/hands/held-up.test.ts 5 of 5, unchanged.
- The other fifteen test files of src/hands: all green (arm 3, built 8, config-paths 3, draw 4, duck 1, far-words 1, found 2, light 2, messages 24, order 1, reach 2, rig 13, standing 2, take-within 3, tools 18).
- Not run on the trial: tests/hands, the other judged views' counts, the frame's cost. They follow if the lead says yes.

## What the builder sees in it (not a score)

- The lantern stands as in T-B: tubes left and right, globe whole, guard crossing, flame in the middle.
- The fist is seen from another side than on main (the fingers in a row over the wire, the back of the hand toward him) and stands larger in the frame's upper left; the forearm is the same arm. Whether the fist reads as a fist is the readers' to say.
- The two numbers are written in the code in the trial; if it lands they belong in the config (hands.build, a shared row, an ask of its own) or are reckoned in the code.
- UNKNOWN: what it does to the other judged views; they are not counted on the trial.
