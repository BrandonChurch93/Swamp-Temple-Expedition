# The hands: report for the lead's note n2450

Written 12:42 PM MT, Dec 4, 2026, from the clock. Each line is MEASURED unless it says STATED or UNKNOWN.

## The result in one line

Hand take 45: the thumb of the hand that carries the lantern is bent and closed on the hooked forefinger; the straight thumb is gone, the finger through the ring is still not seen from the walker's eyes.

## Branch and commits

- `agent/hands`: the four ran on `0392329a619c71a74ed66520c6709da2d980f0fa`. The commit that adds this file lies next on it and adds this file alone, which no build reads.
- It holds main at `610c1239` (batches 23a and 24), merged by hand before the push, without a conflict.
- The bake: `agent/hands-bake` at `0af0ddb500a788aa897bad8b3ebf2b1d64a0b41c`.

## The four, alone, on 0392329a

- From 12:05:16 PM to 12:41:27 PM MT.
- Build: exit 0.
- `npm test`: 189 passed of 189 files, 2029 passed, 1 expected fail, 2 skipped, of 2032; exit 0, 2095.76 s.
- Determinism: PASS, 9 draws in 4 fresh browser processes; take hash `03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`; exit 0.
- `tsc`: exit 0.
- `tests/hands/emulator.test.mjs`, "stand in the picture of a session": 59.1 s inside this whole run.
- The hands' tests were not run alone before the four.

## The fault, by my own reading of the pair of take 44

With the lantern held up, the thumb lay straight as a peg along the fist's lower edge and stood out past it. It hid the hooked forefinger. The eye found a flat hand beside a ring, not a hand that holds one. This is the same as the two faults of the lead's own look (n2450, point 2), read as one cause.

## The one take

- `poses.hook.thumb` in the bake's table: 45, 20 and 90 degrees, bent 55 and 45 (before: 34, 24 and 62, bent 8 and 31).
- The thumb's end stands 0.5 mm from the forefinger's skin (before 11.4 mm).
- The thumb's skin stands 3.0 mm from the middle of the wire; the wire is 1.76 mm thick from its middle.
- The lowest skin over the lantern's cap stands 6 mm over its top, as before.
- The files at rest are those of take 44 but for the bake's last bits (six numbers of one list, by 0.0001). The two pictures of the sheet and the two rough files are byte for byte those of take 44.
- What changes in the tree: `src/hands/skin.json` (`hook`: the thumb's three turns), `src/hands/model.json`, `src/hands/parts.json`, the two full files, one row in `ASSETS.md`, one line in `pipeline/blender/hands/RECIPE.md`.
- No key in the config. No shape change. Nothing put on the walker.

## The test and its broken copy

- `src/hands/rig.test.ts`: no bone the hook states stands as the open hand has it.
- B41: on the `skin.json` of take 44 it is red ("other thumb_1: a bone of the hook stands as the open hand has it: expected false to be true"); restored, green 9 of 9.
- NOT guarded by a tree test: that the thumb's end touches the forefinger, and that the thumb's skin stays clear of the wire. Both are measured outside the tree and written in `ASSETS.md`.

## The pair, unmarked, take 44 left, take 45 right, film tier, from his own eyes

The four files lie in `out/work/hands/send/`, which git ignores; copies go with the mail.

1. `lantern-held-up-near-film-hand-take-44-left-take-45-right.png`
   - Seen: the fist over the lantern's cap, the ring under it, the dock behind.
   - Differs from its target: no picture shows his hand at the lantern (`kit/02-SUBJECT.md`). Against a plain hand that carries a ring: left, a straight thumb stands out past the fist; right, the thumb's bent knuckle ends the fist and the ring's top goes up into it.
   - Mend next: the forefinger through the ring is hidden by the back of the hand; see "What I ask".
2. `lantern-held-up-near-fist-close-film-hand-take-44-left-take-45-right.png` (the same frame, cut close, twice the size)
   - Seen: the fist and the ring's top.
   - Differs: right, the fist reads shut over the ring; two curled finger ends still show under the fist beside the ring, and none of them is seen to pass through it.
   - Mend next: the same.
3. `lantern-held-up-close-film-hand-take-44-left-take-45-right.png`
   - Seen: the fist at the picture's left edge, the lantern's top under it.
   - Differs: left, the thumb points forward like a rod; right, it is folded onto the fist.
   - Mend next: nothing in this frame.
4. `lantern-held-up-film-hand-take-44-left-take-45-right.png`
   - Seen: the whole arm raised, the lantern hanging from the fist.
   - Differs: at this distance the two are nearly alike; the thumb's stub past the fist is gone.
   - Mend next: the bump on the forearm's upper outline stays (open since take 43).

## A word I mend here

In take 44 I named a key of the bake's table with a word the rules keep out of the tree (the one tint over the whole sheet). It is named `colour.overAll` from `0af0ddb5` on, in the table, the script and the row of `ASSETS.md`. No output changes by the name. The commit `48d20a10` of the bake branch still holds the old name in its history.

## What I ask

One ruling: from the walker's eyes the back of the hand covers the hooked forefinger, so the eye cannot see a finger through the ring in any pose of the fingers. To show the grip the hand would have to be turned about the forearm (the number `hands.build.lanternHoldTurnDeg`, now 30), so that the thumb's side and the hook face the eye. That changes a number of the config and is not done.

## Open, not done

- The hairs and the forearm's relief, the ring's fold and the belt hook: wait for the lead's next note (n2450, point 3).
- The joint folds are broad on the fingers' backs.
- The bump on the forearm's upper outline with the lantern held up.
- No side frame of the ring on the belt (failed twice, stopped).
- The normal map stays behind its flag; one sheet of 1,024 px for every tier.
- The disc and the idol are stand-ins; the elbow's limits; the lantern stays lit in water.

## Main since the run began

Main stood at `0f826b62` at 12:41 PM MT, 46 commits past `610c1239`; it holds `e9d567fb` of this branch. It is not merged here: the four have not run on it.
