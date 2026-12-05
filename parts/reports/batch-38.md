# Batch 38 (n2930, point 3)

Written 4:30 AM MT, Dec 5, from the clock. Branch `agent/tools-batch38`, begun on `4d1ec4e4`, batch 37's head to merge (its text
is `parts/reports/batch-37.md`).

## The heads laid, in the order the note gives

Each checked by git first: it is the commit the note names, it lies on its builder's branch, it is not in
`origin/main`, no file in its diff imports `bpy`, none is over 50 MB (the largest: creatures'
`public/models/spider/spider.glb`, 10,123,124 bytes). Each merged unedited.

1. look `2535bb079e7df7444aeb95ea04ef3a2ca0064e2e` (`agent/look`, merge `309d6a62`, clean). Green by its four,
   STATED in its mail of 3:03 AM MT, Dec 5.
2. far `6cf63fa7b25da9ee3201757aca2f1b6449b83425` (`agent/scenes-far`, merge `8be971ca`, clean). Green by its four,
   STATED in its mail of 2:43 AM MT.
3. near `66cfc620eee82c0976c4a230fe5998b0395233f9` (`agent/scenes-near-logrun`, merge `6c68535e`, clean). Green by
   its four, STATED in its mail of 2:41 AM MT.
4. the hero's successor `9e4f0a6dfe5f2402b1dbb3c80db7e1296562211c` (`agent/hero`, merge `11f1716b`, clean), after
   near's. Green by its four, STATED in its mail of 2:29 AM MT.
5. creatures `45b183b95ae6e5e21b97721f725fccb3a97ca7c4` (`agent/creatures`, merge `10499c1c`, clean), by the lead's
   word, beside `d695d957`. Green by its four, STATED in its mail of 2:35 AM MT.
6. walk `e653be0c1accb5204b4686371add6233a80ec459` (`agent/walk-rooms`, merge `8724d3cd`). Named by the note; no mail
   of its builder on this head has reached me, so its own four is UNKNOWN to me. One clash: `ASSETS.md`, mended as
   n2680, point 1, has it (11 lines more).
7. the pair: the engine's `bfa13770f5a31af00bfa417c504f0313cdd4e82a` (`agent/core-state`, merge `aa74d359`, clean)
   with hands' `99ea395aa0b5cea2146455be441db0b12d67f47e` (`agent/hands`, merge `725b542c`; `ASSETS.md` met, mended
   the same way, 4 lines more). Named by the note; neither was mailed to me by its builder as it stands (the engine
   mailed `3d751fa9`, STATED red alone by hands' two files; hands mailed `fb99f249`, STATED red alone by
   `tests/scenes/hands-on-desk.test.ts`): their own fours are UNKNOWN to me.

Then the register by `npm run parts` (87 stand-in, 244 built, 0 fallback, 2 ended; `node tools/parts.mjs --check`
exit 0) and `origin/main` `6b74305f` merged (`kit/PROGRESS.md` alone). The performer's whole take does not move:
made before the run, `kept take: THE SAME: 40278 ticks, sum
8600309d9a3becd8fe26de1363dc62efc2822d957832c889c06fc221d0cef033`; `tools/kept-take.json` is not written. The
layout's sha256 and `world.layout.sha256` are both `1f699fd3...3961` (n2650, point 3).

## The five lines, as printed

The four ran once on `56d6435a` (`56d6435ac4d0765eec9a182d99015eaa858da0db`), alone, build first, 3:40:00 AM to 4:18:54 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 226 files
with it, 225 without it.

1. `npm run build`: exit 0. `✓ built in 2.16s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 225 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 28 min 23 s
   (3:40:03 AM to 4:08:26 AM MT). `Test Files 225 passed (225)`; `Tests 2317 passed | 1 expected fail (2318)`;
   `Duration 1702.59s (transform 8.41s, setup 0ms, import 195.81s, tests 3166.34s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npx vitest run --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 9 min 31 s
   (4:08:26 AM to 4:17:57 AM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 570.12s (transform 1.40s, setup 0ms, import 1.93s, tests 568.01s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (4:18:54 AM to 4:29:57 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash d22add565d0d9d4ad46fd65d65c7dca1cf56c9bcfe1b7d6862e921a14b1c7d49`
   (batch 37: `998969ce2417f7c7f3c7d127d053a9ec0d39a89b380981179fae448900a7f8d1`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 40278 ticks, sum 8600309d9a3becd8fe26de1363dc62efc2822d957832c889c06fc221d0cef033, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 481 cues, 197 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 225 files with two workers the least free was 1,245 MB at 3:59:54 AM MT (22 chrome processes, 7,388,884 kB together, the largest 1,977,072 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,910 MB at 4:15:37 AM MT (13 chrome processes, 6,299,868 kB together, the largest 2,881,532 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 225 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in batch 38 over `4d1ec4e4`, read by code (n2590, point 2). Added:
`engine.wordsStrongerShadowWholeAtGround01` with its note (named by n2810, point 3); under `units.sideroom.build`:
`note`, `models`, `modelsNote`, `files.rough`, `filesNote`, `proudM`, `proudNote`, `leavesM` (one id) and
`leavesNote`. Changed: none. Gone: none. `config/look.json` is changed and parses.

The times of the slow tests in this run (seconds; beside them batch 37's run, made the same way):

| Test | batch 38 | batch 37 |
|---|---|---|
| `tests/core/page.test.mjs` | 568.0 (alone) | 572.8 |
| `src/perform/whole.test.ts` | 329.6 | 325.7 |
| `tests/hands/reading.test.mjs` | 318.8 | 308.2 |
| `tests/creatures/whole-take.test.ts` | 271.7 | 263.5 |
| `tests/core/site.test.mjs` | 265.3 | 133.1 |
| `tests/tools/determinism.test.mjs` | 211.5 | 193.7 |
| `tests/tools/seq.test.mjs` | 209.8 | 154.7 |
| `tests/hands/page.test.mjs` | 198.6 | 85.3 |
| `tests/tools/preset.test.mjs` | 185.5 | 156.3 |
| `tests/hands/emulator.test.mjs` | 154.3 | 66.4 |
| `tests/core/whole-take-draws.test.ts` | 123.6 | 112.0 |
| `tests/creatures/alligator-gives-way.test.ts` | 115.7 | 116.3 |
| `src/walk/walk.test.ts` | 56.6 | 58.1 |
| `src/scenes/logrun/walk.test.ts` | 41.0 | 41.1 |

## After batch 38: what is green, what is red, what is open

Written 4:30 AM MT, Dec 5, from the clock.

- GREEN: all five lines on `56d6435a`, alone, 3:40:00 to 4:29:57 AM MT, each exit 0. RED: nothing; no head was taken
  out.
- Perform's ten reds (its mails of 1:08, 1:59 and 4:27 AM MT name them as others': `src/scenes/landing/landing.test.ts`
  1, `tests/core/world-run.test.ts` 1, `tests/core/page.test.mjs` 1, `src/hands/messages.test.ts` 7): MEASURED on
  batch 38's tree, without perform's head, all four files passed (landing 13 tests, world-run, messages 22 tests, page
  69 tests). None of the ten stands on batch 38. Whether they stand with `c3c2f6cd` on it is batch 39's to say.
- Slower than batch 37 in this run, MEASURED, cause UNKNOWN (the same machine, the run alone): the 225 files took
  28 min 23 s (batch 37: 221 files, 24 min 14 s); `tests/core/site.test.mjs` 265.3 s (133.1), `tests/hands/page.test.mjs`
  198.6 s (85.3), `tests/hands/emulator.test.mjs` 154.3 s (66.4). Each passed.
- The count of tests: `Tests 2317 passed | 1 expected fail (2318)`; the "2 skipped" of batch 37's count is gone,
  MEASURED; which head took them is UNKNOWN to me.
- Logs of the run, copied aside: `out/work/kept-runs/b38-56d6435/run`. /tmp between runs: 0 folders of
  `sound-test-*` older than 30 minutes; 25G, 18G used, 6.5G free, 74%, before and after. Free on the disk 6539 MB;
  free memory 7179 MB with no run going.
- The heartbeat: no push between 3:40 AM and the push of this text; the deciding run went alone in that time.
- `main` moved under the batch, MEASURED by git: `3c14e011` when the laying began, `6b74305f` merged before the
  run, `5d7d5179` at the fetch of 4:30 AM MT (over `6b74305f`: `kit/CLOCK.json` and `kit/PROGRESS.md` alone), merged
  after the run. On `main` at that fetch, of `a54b4aad`, `d1d44a10`, `dec63a53`, `5afc56bb`, `384a325b`,
  `4d1ec4e4`: none yet.
- Heads named to me by their builders while this batch ran; data, laid only on the lead's word (n2481): far
  `7a8d2c9c` (4:14 AM; holds `6cf63fa7`); look `cb20b991` (4:25 AM; its builder writes that it replaces `2535bb07`
  for batch 38: batch 38 was laid and run with `2535bb07`, as n2930 names it); the hero's successor `f0377e49`
  (4:27 AM; holds `9e4f0a6d`); perform `3a2677ad` (4:27 AM; red by the ten it names as others'; its take moves again:
  STATED first tick 27,382, 40,316 to 39,980 ticks; a further move STATED to come). Batch 39 lays `c3c2f6cd`, as
  n2930 names it.
- UNKNOWN to me: the own fours of walk's `e653be0c`, the engine's `bfa13770` and hands' `99ea395a` (no mail of
  their builders on these heads reached me); they are green together in this batch.
- n2810, point 1 (the weakest look of the tools' folder beside its picture): not begun.
