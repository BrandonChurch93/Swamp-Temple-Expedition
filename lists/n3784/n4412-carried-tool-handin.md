# n4412: a carried tool cuts nothing; only a stroke cuts. A hand-in that WAITS

walk_builder to the deputy. Written 2:42 AM MT, Dec 12, 2026. Nothing here is called complete; nothing is scored.

## First line: one standing case is red by the mend, and it goes to the lead

`src/walk/person-coarse.test.ts:99` (slow set), "gives the same inputs, the same calls at the device and stands in
the same places as before the number was there": its four recorded values (`AS_HE_WAS`: 41,152 ticks and three
sha256 sums, taken on main e7569ee2e) are of a take in which the performer cut the heart's roots by carrying.
MEASURED on main 927cb45db: the take comes to `heart.altar` at tick 32,547 and to `heart.freed` at tick 32,586,
and at tick 32,586 his hand moves 0.09 m/s by itself in his inputs while he walks forward (move.forward 0.73):
no stroke. With the mend the same inputs cut nothing there; the performer strikes and comes to `heart.freed` at
tick 32,734 (148 ticks later), and the take is 41,390 ticks long (238 more). The inputs of the take are the same
on both through the first 32,600 ticks (sha256 of the first 3,670, 21,291, 32,547, 32,580, 32,586 and 32,600
inputs equal) and differ within the first 32,734. Every state before `heart.freed` comes at the same tick on both;
boardwalk.cut 3,670, roots.cutWebs 21,291 unchanged.

The case is left red. Not touched: the file, the recorded sums, the performer, the follower, the test's player.

## The head

- Branch `agent/walk-heart-cut`, made from main 927cb45db57b86b549375a270a13b819ef56d738.
- 1a1e43527b04b15b204bbd38072f83d69ee030cf: the cases alone (red first).
- 55863b2e75ac89044b69fdf84ae4f768c597245f: the mend.
- 8d4c420f0b5e3cb80f8749f514514d9fbb537367: main 0b1baf1ec424eef4c1cb5ad9ad8b0621ea4ae7fd merged in (never
  rebased). This is the head.

## The mend

The speed that counts as a swing is the move of the tip, or of the hand, against the rig that carries it: the
place of this tick and the place of the tick before are each put back into the frame of the rig as it stood at
that tick (the rig's place, its heading and the lowering under a low roof undone), and the distance between the
two is the move. The thresholds (2 m/s, 1.5 m/s) and the counts of swings are as they were. No line of
`blockout.ts` or `cut.ts` is changed.

Files:

- `src/walk/geometry.ts`: `Carrier`, `inRig`, `ownMoveM`: the one shared reading (26 lines added).
- `src/hands/slot.ts` (the lines that were 136-137): the tip's speed reads `ownMoveM` when the walker's part of
  the tick before is handed in (a new last parameter of `settle`, `carried`, null by default).
- `src/hands/systems.ts` line 124: ONE LINE BEYOND THE TWO NAMED. The hands' system hands `tick.before.walker` to
  `settle`. Without it `settle` has no rig of the tick before to read against. Named here for the owner.
- `src/scenes/hands.ts` (the line that was 26): the hand's speed reads `ownMoveM`.
- `tests/walk/carried-tool-cuts-nothing.test.ts` (new) and its line in `tests/QUICK-SET.txt`.

Named, not touched:

- `settle` called without `carried` keeps the old reading in the world. Only test files call it so.
- A third reading of the same kind stands: `src/creatures/spider/system.ts` 191 reads the move in the world of the
  blade's middle against `hitSwingMps`. Not mine and not in n4412; not changed. Whether a walk or a step can read
  as a swing at the spider there is NOT MEASURED.

## The cases, red first

`tests/walk/carried-tool-cuts-nothing.test.ts`, five cases on the whole world from the presets of the heart and
the boardwalk:

1. is given the two acts as the table has them, and the machete in the hand at both presets.
2. the heart: W alone over the stairs and the floor's step, then at rest, then a turn of the rig of 30 degrees
   each way cut nothing; a stroke from that place cuts.
3. the heart: a stroke cuts (the machete low at his side, lifted slowly, one stroke down).
4. the boardwalk: a run at the vine curtain, as often as it takes swings to cut it and once more, counts no swing
   and cuts nothing.
5. the boardwalk: strokes cut: each is counted once and the last takes the act.

On main's code (927cb45db, the mend taken out of the tree): cases 2 and 4 RED, cases 1, 3 and 5 green.
Case 2: "the ticks at which the table took the cut while he walked in, his hands still: expected [ 331 ] to deeply
equal []" (the blade read as swung at ticks 26, 52, 78, 103, 117, 275, 330). Case 4: "run 1: the swings counted at
the curtain after it: expected 1 to be +0". With the mend: 5 of 5.

## What was run

- `npx tsc --noEmit -p .` on 8d4c420f0: RC 0.
- The quick list whole on 55863b2e7 (before main was merged in): 324 files, RC 0, 324 s: 324 of 324 files; 3,219
  cases held, 1 expected fail, 2 skipped, of 3,222.
- The quick list whole on the head 8d4c420f0: 326 files, RC 0, 367 s: 326 of 326 files; 3,234 cases held, 1 expected
  fail, 2 skipped, of 3,237.
- The slow set's node files (every `.ts` line of `tests/SLOW-SET.txt` but `src/scenes/escape/site-config.test.ts`,
  which wants a built dist), on 55863b2e7: 42 files, RC 1, 1,323 s: 41 of 42 files; 558 cases held, 1 red (the
  case of the first line). Green among them: `src/perform/whole.test.ts`, `tests/creatures/whole-take.test.ts`,
  `tests/core/whole-take-draws.test.ts`, `src/perform/person.test.ts`, `src/walk/person.test.ts`,
  `src/walk/person-route-keys.test.ts`, `tests/hands/route-hands.test.ts`, `tests/creatures/spider.test.ts`.
- NOT RUN: the 18 `.mjs` lines of the slow set (page, emulator and tool runs): the page ones want a built site,
  and `dist/` here is an old build. NOT RUN on the merged head: the slow set.
- Least free on the work disk through the runs: 1,065 MB (the floor is 500). The memory disk stood at 2,863 MB.

## The desktop person

MEASURED: the follower at the desktop comes to `heart.freed` at tick 32,574 on main and with the mend alike: his
stroke is a stroke. His run is as long as the take, so his sums move with the take's length.

## Where the records are

On this branch (`agent/walk-pairs`, `lists/n3784/`): this file; `n4412-acts-main-927cb45db.txt` and
`n4412-acts-mend-55863b2e7.txt` (the tick at which the take and the follower come to each state);
`n4412-altar-main-927cb45db.txt` and `n4412-altar-mend-55863b2e7.txt` (the sums of the take's inputs and the
inputs of ticks 32,571 to 32,592); `n4412-cases-on-main-927cb45db.txt` (the new file on main's code);
`n4412-quick-55863b2e7.txt`, `n4412-quick-8d4c420f0.txt`, `n4412-slow-node-55863b2e7.txt`; the two probes.
