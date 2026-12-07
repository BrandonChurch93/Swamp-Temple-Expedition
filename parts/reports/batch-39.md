# Batch 39 (n2930, point 4)

Written 5:19 AM MT, Dec 5, from the clock. Branch `agent/tools-batch39`, begun on `9569a4c2`, batch 38's green head to merge (its
text is `parts/reports/batch-38.md`).

## The head laid, alone

Perform's `c3c2f6cdff3a7489c39c9a344fbaf434d54a1bd3` (`agent/perform`, merge `89d65937`, clean), in the place of
`1b715e91` and `b1d5939c`. Checked by git first: it is the commit the note names, it lies on its builder's branch, it
is not in `origin/main`, no file in its diff imports `bpy`, none is over 50 MB. Merged unedited. Over batch 38 it
changes `src/perform/whole.ts`, `src/perform/whole.test.ts`, `src/perform/REPORT.md` and ten stills under `out/look/`
(five new, five gone), nothing else, MEASURED by git. Its builder's own four, STATED in its mail of 1:59 AM MT, Dec 5:
ten reds, each named as another folder's.

The performer's whole take moves, as its builder STATED. `tools/kept-take.json` is written again, alone, in commit
`685a5b06`, by `npm run take -- --file out/work/walk/whole.inputs.take.json --write`:

- before: 40,278 ticks, sum `8600309d9a3becd8fe26de1363dc62efc2822d957832c889c06fc221d0cef033`;
- after: 40,270 ticks, sum `6ce4610335734018863ff7c3131657b935dd2916ac37f07e00f9e14bfc6fb539`;
- MEASURED against batch 38's made take: the first differing tick 27,371, the last 40,269; 12,899 ticks differ;
- STATED by the builder (1:08 and 1:59 AM MT): the first differing tick 27,382, then 27,386 with every tick after
  it; the length 40,324 to 40,316 on its tree. The 8 ticks fewer agree. The first tick is 11 to 15 earlier here than
  stated: cause UNKNOWN (its tree is not batch 38's).

The register by `npm run parts` is unchanged (87 stand-in, 244 built, 0 fallback, 2 ended; `--check` exit 0).
`origin/main` `5d7d5179` is held already.

## The five lines, as printed

The four ran once on `685a5b06` (`685a5b06fe2341c510723b04e049d2f0c53ba74c`), alone, build first, 4:33:48 AM to 5:08:24 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 226 files
with it, 225 without it.

1. `npm run build`: exit 0. `✓ built in 2.39s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 225 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 24 min 24 s
   (4:33:51 AM to 4:58:15 AM MT). `Test Files 225 passed (225)`; `Tests 2320 passed | 1 expected fail (2321)`;
   `Duration 1463.64s (transform 7.13s, setup 0ms, import 166.31s, tests 2719.96s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npx vitest run --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 9 min 14 s
   (4:58:15 AM to 5:07:29 AM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 552.86s (transform 1.28s, setup 0ms, import 1.83s, tests 550.85s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (5:08:24 AM to 5:19:12 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash d22add565d0d9d4ad46fd65d65c7dca1cf56c9bcfe1b7d6862e921a14b1c7d49`
   (batch 38: `d22add565d0d9d4ad46fd65d65c7dca1cf56c9bcfe1b7d6862e921a14b1c7d49`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 40270 ticks, sum 6ce4610335734018863ff7c3131657b935dd2916ac37f07e00f9e14bfc6fb539, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 481 cues, 197 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 225 files with two workers the least free was 1,025 MB at 4:46:21 AM MT (22 chrome processes, 7,867,568 kB together, the largest 1,921,460 kB).
Under `tests/core/page.test.mjs` alone the least free was 2,038 MB at 5:05:15 AM MT (13 chrome processes, 6,138,944 kB together, the largest 2,831,332 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 225 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in batch 39 over `9569a4c2`, read by code (n2590, point 2): added none, changed
none, gone none.

The times of the slow tests in this run (seconds; beside them batch 38's run, made the same way):

| Test | batch 39 | batch 38 |
|---|---|---|
| `tests/core/page.test.mjs` | 550.9 (alone) | 568.0 |
| `src/perform/whole.test.ts` | 328.8 | 329.6 |
| `tests/hands/reading.test.mjs` | 310.5 | 318.8 |
| `tests/creatures/whole-take.test.ts` | 258.1 | 271.7 |
| `tests/tools/determinism.test.mjs` | 208.2 | 211.5 |
| `tests/tools/seq.test.mjs` | 156.9 | 209.8 |
| `tests/tools/preset.test.mjs` | 154.4 | 185.5 |
| `tests/core/site.test.mjs` | 134.9 | 265.3 |
| `tests/core/whole-take-draws.test.ts` | 117.3 | 123.6 |
| `tests/creatures/alligator-gives-way.test.ts` | 111.7 | 115.7 |
| `tests/hands/page.test.mjs` | 97.6 | 198.6 |
| `tests/hands/emulator.test.mjs` | 68.9 | 154.3 |
| `src/walk/walk.test.ts` | 54.1 | 56.6 |
| `src/walk/pass.test.ts` | 43.4 | 41.0 |

## After batch 39: what is green, what is red, what is open

Written 5:20 AM MT, Dec 5, from the clock. My limit of n2930 is 5:40 AM MT; this text stands for the limit as well.

- GREEN: all five lines on `685a5b06`, alone, 4:33:48 to 5:19:12 AM MT, each exit 0. RED: nothing. No red is left to
  name to an owner.
- Perform's ten reds, which of them still stand (n2930, point 4): NONE, MEASURED twice. On batch 38's tree without
  `c3c2f6cd` and on batch 39's tree with it, `src/scenes/landing/landing.test.ts` (12 tests),
  `tests/core/world-run.test.ts` (21), `src/hands/messages.test.ts` (22) and `tests/core/page.test.mjs` (69, alone)
  each passed whole. `src/perform/whole.test.ts` passed with 67 tests (64 on batch 38). They are red on perform's own
  tree, STATED by it; why not here is UNKNOWN to me (its tree holds none of batch 38's pair of the engine's
  `bfa13770` with hands' `99ea395a`, which is the likely reason, not proven).
- The world's line prints the same drawn sum as batch 38 (`d22add56...7d49`): its frames 0, 45 and 90 lie before the
  first differing tick 27,371 of the take.
- Logs of the run, copied aside: `out/work/kept-runs/b39-685a5b0/run`. /tmp between runs: 0 folders of
  `sound-test-*` older than 30 minutes; 25G, 18G used, 6.4G free, 74%, before and after. Free on the disk 6482 MB;
  free memory 7171 MB with no run going.
- The heartbeat: no push between 4:33 AM and the push of this text; the deciding run went alone in that time.
- `main` moved under the batch, MEASURED by git: `5d7d5179` when the run began, `74d5a801` at the fetch of 5:19 AM
  MT (over it: `kit/CLOCK.json` and `kit/PROGRESS.md` alone), merged after the run. On `main` at that fetch, of
  `a54b4aad`, `d1d44a10`, `dec63a53`, `5afc56bb`, `384a325b`, `4d1ec4e4`, `9569a4c2`: none yet.
- OPEN, heads named to me by their builders since n2930; data, laid only on the lead's word (n2481): far `6774651b`
  (4:53 AM; holds `7a8d2c9c` of 4:14 AM); near `64951e21` (4:34 AM; `66cfc620` with take 90); look `9de8d1ab`
  (5:18 AM; replaces `cb20b991` of 4:25 AM, which its builder wrote replaces `2535bb07`; batch 38 ran with
  `2535bb07`, as n2930 names it); the hero's successor `346633fb` (5:04 AM; holds `f0377e49` of 4:27 AM);
  creatures `7d52c4b9` (5:02 AM; `45b183b9` with the spider's legs, take 2); perform `3a2677ad` (4:27 AM; STATED
  red by the ten it names as others'; its take moves again: STATED first tick 27,382, 40,316 to 39,980 ticks on its
  tree; a further move STATED to come, so the kept take is written again when it is laid).
- OPEN, mine: `tests/tools/determinism.test.mjs`, "draws the frames of a take in the world in a run, out of order and
  alone...", has a limit of 240,000 ms. STATED by creatures_builder (5:02 AM): it ran over that limit once (288.3 s)
  in a whole run on its machine and passed the second time (197.0 s). MEASURED here: the file's three tests took
  208.2 s in this run, 211.5 s in batch 38's, 193.7 s in batch 37's, each green. It is near its limit under a full
  run. Not mended in this batch: a change after the lines would be a head the lines have not run on. I would give it
  a longer limit, no test thinned, in the next batch, if the lead says so.
- OPEN, mine: n2810, point 1 (the weakest look of the tools' folder beside its picture): not begun; I have no new
  look to send as a copy.
- UNKNOWN to me: the own fours of walk's `e653be0c`, the engine's `bfa13770` and hands' `99ea395a` (in batch 38;
  green together there and here).
