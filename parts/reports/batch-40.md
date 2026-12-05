# Batch 40 (n2940, point 4)

Written 6:59 AM MT, Dec 5, from the clock. Branch `agent/tools-batch40`, begun on `0a084af4`, batch 39's green head to merge (its
text is `parts/reports/batch-39.md`).

## The heads laid, in the order the note gives

Each checked by git first: it is the commit named, it lies on its builder's branch, it is not in `origin/main`, no
file in its diff imports `bpy`, none is over 50 MB (the largest: creatures' `public/models/spider/spider.glb`,
10,281,408 bytes). Each merged unedited.

1. look `9de8d1ab4a53707b9397490f90f1ceb70b912c99` (`agent/look`, merge `59c103c6`, clean). Green by its four,
   STATED in its mail of 5:18 AM MT, Dec 5.
2. the hero's successor `32ee3cee1c9ff8126ef08e816a29d7e748ed5724` (`agent/hero`, merge `e9f4d468`, clean). Green by
   its four, STATED in its mail of 5:37 AM MT.
3. near `d823f4cdc5205656060cfa23e8e31c29fd70bb79` (`agent/scenes-near-logrun`, merge `ab255557`). Green by its four,
   STATED in its mail of 5:22 AM MT. One clash: `ASSETS.md`, mended as n2680, point 1, has it (1 line more).
4. far `577fe03273986cbdf8603e425b917bb4372bafe3` (`agent/scenes-far`, merge `c264fb04`, clean). Green by its four,
   STATED in its mail of 5:29 AM MT.
5. walk `2058a17214bd8288020e0506b68cdae2a33c78e1` (`agent/walk-rooms`, merge `c15f11c4`; `ASSETS.md` met, mended
   the same way, 3 lines more). Named by the note; no mail of its builder has reached me, so no newer green head is
   named to me and its own four is UNKNOWN to me.
6. creatures `7d52c4b9a5c75ebc7a2cacc207e74dcc22610df8` (`agent/creatures`, merge `8b82d8c9`, clean). Green by its
   four, STATED in its mail of 5:02 AM MT.
7. the engine's `19c5cb447ca1c88aca82811f4f86fa1a4df93cb1` (`agent/core-state`, merge `e2ea888e`, clean), as its
   builder named it to me at 6:02 AM MT: words alone in `src/core/REPORT.md` over `bfa13770`; its four has not run on
   it, STATED.
8. hands `32d4e0980c43348d6ea1ef3e61fd3b93ebf86b90` (`agent/hands`, merge `688a9ebb`; `ASSETS.md` met, mended the
   same way, 4 lines more), after the look's and the engine's. Named by the note; no mail of its builder on this head
   has reached me: its own four is UNKNOWN to me (the note has it red by one, green with the engine's 0.9).
9. perform `0cfbae2914f23d1d7ee71de0212313a3ce2b2038` (`agent/perform`, merge `d339962e`, clean), last. Its four ran
   on `a6b06dbb`, STATED in its mail of 5:25 AM MT: ten reds, each named as another folder's.
10. the engine's `ed4c74c9f95c9641166f862294c723c5b7657690` (`agent/core-state`, merge `093b3130`, clean). Its
   builder's second line, of 6:03 AM MT, names this head in the place of `19c5cb44`; it reached me after perform's
   was laid, so it lies after it. MEASURED by git: it is `19c5cb44` with four lines of words in `src/core/REPORT.md`.

The performer's whole take moves, as its builder STATED. `tools/kept-take.json` is written again, alone, in commit
`dfb2a716`, by `npm run take -- --file out/work/walk/whole.inputs.take.json --write`:

- before: 40,270 ticks, sum `6ce4610335734018863ff7c3131657b935dd2916ac37f07e00f9e14bfc6fb539`;
- after: 40,296 ticks, sum `a3729e826b939c4be67fb1662e8e314888cf9c2c4e558d62e402f476f9d94b3a`;
- MEASURED against batch 39's made take: the first differing tick 4,962, the last compared 40,269; 35,308 ticks
  differ;
- STATED by the builder (5:25 AM MT): the take moves from input tick 4,965 on; the new length 40,296 ticks. The
  length agrees. The first tick is 3 earlier here than stated: cause UNKNOWN.

Then the register by `npm run parts` (87 stand-in, 244 built, 0 fallback, 2 ended; `node tools/parts.mjs --check`
exit 0). `origin/main` `74d5a801` is held already. The layout's sha256 and `world.layout.sha256` are both
`1f699fd3...3961` (n2650, point 3).

## The five lines, as printed

The four ran once on `9a1e1fe2` (`9a1e1fe299e04084a0e22aa5d05a087b911085e4`), alone, build first, 6:06:06 AM to 6:48:44 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 226 files
with it, 225 without it.

1. `npm run build`: exit 0. `✓ built in 2.64s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 225 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 30 min 44 s
   (6:06:09 AM to 6:36:53 AM MT). `Test Files 225 passed (225)`; `Tests 2335 passed | 1 expected fail (2336)`;
   `Duration 1843.11s (transform 9.70s, setup 0ms, import 234.78s, tests 3402.87s, environment 23ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npx vitest run --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 10 min 57 s
   (6:36:53 AM to 6:47:50 AM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 655.24s (transform 2.05s, setup 0ms, import 2.20s, tests 652.83s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (6:48:44 AM to 6:59:26 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 21d40da79a573c3447acc8b12a1d830f76e1bc8cf54c2b87902b8f4b207dcb3e`
   (batch 39: `d22add565d0d9d4ad46fd65d65c7dca1cf56c9bcfe1b7d6862e921a14b1c7d49`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 40296 ticks, sum a3729e826b939c4be67fb1662e8e314888cf9c2c4e558d62e402f476f9d94b3a, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 486 cues, 197 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 225 files with two workers the least free was 1,129 MB at 6:27:41 AM MT (22 chrome processes, 7,569,256 kB together, the largest 1,929,716 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,968 MB at 6:45:38 AM MT (13 chrome processes, 6,243,096 kB together, the largest 2,881,652 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 225 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in batch 40 over `0a084af4`, read by code (n2590, point 2). Added, under
`units.flooded.build`: `proudM`, `proudNote`, `leavesOverEyeM`, `leavesOverEyeNote`, `leavesM` (one id) and
`leavesNote`. Changed: `performer.build.readCarryLowerM`, 0.4 to 0.53 (perform's, by the lead's ruling (2) of n2930,
STATED by its builder). Gone: none. `config/look.json` is changed and parses.

The times of the slow tests in this run (seconds; beside them batch 39's run, made the same way):

| Test | batch 40 | batch 39 |
|---|---|---|
| `tests/core/page.test.mjs` | 652.8 (alone) | 550.9 |
| `src/perform/whole.test.ts` | 366.0 | 328.8 |
| `tests/hands/reading.test.mjs` | 348.3 | 310.5 |
| `tests/creatures/whole-take.test.ts` | 290.5 | 258.1 |
| `tests/tools/determinism.test.mjs` | 265.7 | 208.2 |
| `tests/core/site.test.mjs` | 242.4 | 134.9 |
| `tests/tools/seq.test.mjs` | 228.5 | 156.9 |
| `tests/tools/preset.test.mjs` | 214.1 | 154.4 |
| `tests/hands/page.test.mjs` | 207.9 | 97.6 |
| `tests/hands/emulator.test.mjs` | 166.0 | 68.9 |
| `tests/creatures/alligator-gives-way.test.ts` | 126.5 | 111.7 |
| `tests/core/whole-take-draws.test.ts` | 124.8 | 117.3 |
| `src/walk/walk.test.ts` | 53.7 | 54.1 |
| `src/walk/pass.test.ts` | 40.6 | 43.4 |

## After batch 40: what is green, what is red, what is open

Written 7:00 AM MT, Dec 5, from the clock.

- GREEN: all five lines on `9a1e1fe2`, alone, 6:06:06 to 6:59:26 AM MT, each exit 0. RED: nothing; no head was taken
  out and none had to be mended. No red is left to name to an owner.
- Perform's ten reds, whether any stands on the batch (n2940, point 4): NONE, MEASURED.
  `src/scenes/landing/landing.test.ts` (12 tests), `tests/core/world-run.test.ts` (21),
  `src/hands/messages.test.ts` (22) and `tests/core/page.test.mjs` (69, alone) each passed whole;
  `src/perform/whole.test.ts` passed with 74 tests (67 on batch 39). Hands' `tests/scenes/hands-on-desk.test.ts`
  passed (1 test).
- WHICH HEADS WENT IN AND WHICH WAIT (n2990, point 4). All ten laid heads went in; none waits. Two lines read
  against each other here, and I name both: n2940, point 4, with n2990, point 3 ("Keep laying batch 40 on it in
  n2940's order, perform_builder's head last") names the heads of this batch; n2990, point 4, has a head that is not
  green by its four when it is laid stay out. The batch was laid at 6:03 AM MT and its lines began at 6:06:06 AM MT;
  n2990 reached me at 6:49 AM MT, after the four were done (6:48:44 AM MT). By n2990, point 2 (n2940's list stays, the
  new points add to it) I kept the batch as laid. Laid without a green four of their own, for the lead to rule:
  perform `0cfbae29` (STATED: ten reds, others'; none stands here); hands `32d4e098` (one red, by n2940; green
  here); the engine's `19c5cb44` and `ed4c74c9` (STATED: the four not run on them; words alone, MEASURED by git:
  `src/core/REPORT.md` only over what batch 39 holds of the engine's); walk `2058a172` (its four UNKNOWN to me).
  Green by their four, STATED: look, the hero's successor, near, far, creatures.
- Slower than batch 39, MEASURED, cause UNKNOWN (the run alone on the same machine): the 225 files 30 min 44 s (24
  min 24 s); the page's file alone 652.8 s (550.9). The whole take is longer and `src/perform/whole.test.ts` has 7
  tests more, which is part of it at most.
- OPEN, mine: `tests/tools/determinism.test.mjs` took 265.7 s for its three tests in this run (208.2 s in batch
  39's), each with a limit of 240,000 ms; green, and nearer its limit. A longer limit, no test thinned, is ready to be
  made on the lead's word; it is not in this head.
- Logs of the run, copied aside: `out/work/kept-runs/b40-9a1e1fe/run`. /tmp between runs: 0 folders of
  `sound-test-*` older than 30 minutes; 25G, 19G used, 6.3G free, 75%, before and after. Free on the disk 6390 MB;
  free memory 7164 MB with no run going.
- The heartbeat: no push between 6:06 AM and the push of this text; the deciding run went alone in that time.
- `main` moved under the batch, MEASURED by git: `74d5a801` when the run began, `a38d37bc` at the fetch of 6:59 AM
  MT (over it: `kit/CLOCK.json` and `kit/PROGRESS.md` alone), merged after the run. On `main` at that fetch, of
  `4d1ec4e4`, `9569a4c2`, `0a084af4` and the heads before them: none yet.
- OPEN, heads named to me by their builders since the laying; data, for the next batch on the lead's word: far
  `be89eb4c` (6:41 AM; green by its four); the hero's successor `086f871a` (6:57 AM; green by its four;
  `32ee3cee` with take 11; it holds look's `9de8d1ab`, so it lays after look's). Near's head with the crossing's
  fallen head (n2990, point 5): not named to me yet; it goes to the next batch.
- OPEN, mine: n2810, point 1 (the weakest look of the tools' folder beside its picture): not begun.
