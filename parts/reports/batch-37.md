# Batch 37: one laying, by the rule of n2840, point 3

Written 3:07 AM MT, Dec 5, from the clock. Branch `agent/tools-batch37`, begun on `384a325b`, batch 36's head to merge (its text
is `parts/reports/batch-36.md`).

No note names a batch 37 in so many words. Two lines, both named: n2481, "Lay nothing I have not named", and n2840,
point 3, which names a kind of head (its builder's own four made it green, its builder named it to me, it is not on
`main`) and says of one that came after a laying started that it "waits for the next batch". The reading taken: the
next batch after 35 and 36 takes those heads by the same rule. The lead rules if that was not meant; the head is
offered, not merged.

## The heads laid, in this order

Each checked by git first: it is the commit its builder mailed, it lies on its builder's branch, it is not in
`origin/main`, no file in its diff imports `bpy`, none is over 50 MB (the largest: hero's
`public/models/causeway/head-wrapped-in-roots.glb`, 9,334,132 bytes). Each merged unedited.

1. look `507082b61c859f942dd2de32854a703e484071db` (`agent/look`, merge `ebd8f884`, clean). Green by its four,
   STATED in its mail of 1:45 AM MT, Dec 5. It replaces `4bbd5281` (12:58 AM MT) and holds `398c6a3e`, which batch
   35 laid; it carries the landing's mist mend that n2770, point 1, asked for (`fog.byArea.<id>.sunScatter` in
   `config/look.json`, named by n2810, point 4).
2. far `514174eaa32e1004265d395ba918b2b104428bad` (`agent/scenes-far`, merge `dc5c237c`, clean). Green by its four,
   STATED in its mail of 2:06 AM MT; it holds `e2137be0` (1:30 AM MT).
3. near `409f8d80b58d6219c48900d11079593c708a2929` (`agent/scenes-near-logrun`, merge `578f5b74`). Green by its
   four, STATED in its mail of 2:01 AM MT; it holds `3a0ef8a6` (1:22 AM MT) and `3a640ac2`. One clash: `ASSETS.md`,
   mended as n2680, point 1, has it (3 lines more).
4. the hero's successor `7c50cd160a09b97c97d7364193e801b51f08302c` (`agent/hero`, merge `1d749a5d`), after near's,
   as its mail of 1:38 AM MT asks: green by its four, STATED there; it holds `5043590d`. One clash:
   `parts/PARTS.json`, the tools' own register, which hero's `6dac38c3` had written on its branch. The register is
   made by `npm run parts`, so this side's file was taken whole in the merge and the tool wrote it again in the next
   commit (`0605a042`: 87 stand-in, 244 built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0). Both
   commits named: hero's `6dac38c3`, the tools' `0605a042`.

The performer's whole take does not move: made before the run, `kept take: THE SAME: 40278 ticks, sum
8600309d9a3becd8fe26de1363dc62efc2822d957832c889c06fc221d0cef033`; `tools/kept-take.json` is not written. The
layout's sha256 and `world.layout.sha256` are both `1f699fd3...3961` (n2650, point 3).

## The five lines, as printed

The four ran once on `0605a042` (`0605a04213a09c8b4983a93735bfffd8d0f88ec8`), alone, build first, 2:21:36 AM to 2:56:23 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 223 files
with it, 222 without it.

1. `npm run build`: exit 0. `✓ built in 2.22s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 222 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 24 min 14 s
   (2:21:39 AM to 2:45:53 AM MT). `Test Files 222 passed (222)`; `Tests 2285 passed | 1 expected fail (2286)`;
   `Duration 1453.00s (transform 7.05s, setup 0ms, import 169.15s, tests 2695.71s, environment 23ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npx vitest run --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 9 min 35 s
   (2:45:53 AM to 2:55:28 AM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 574.77s (transform 1.28s, setup 0ms, import 1.79s, tests 572.80s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (2:56:23 AM to 3:07:27 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 998969ce2417f7c7f3c7d127d053a9ec0d39a89b380981179fae448900a7f8d1`
   (batch 36: `ffaf389793a595abeaf0aff4f33f0113ba8971c870d1cbeab32a7031930b8533`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 40278 ticks, sum 8600309d9a3becd8fe26de1363dc62efc2822d957832c889c06fc221d0cef033, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 481 cues, 197 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 222 files with two workers the least free was 2,354 MB at 2:37:10 AM MT (22 chrome processes, 6,366,600 kB together, the largest 1,971,476 kB).
Under `tests/core/page.test.mjs` alone the least free was 2,069 MB at 2:53:14 AM MT (13 chrome processes, 6,138,928 kB together, the largest 2,815,936 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 222 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in batch 37 over `384a325b`, read by code (n2590, point 2). Added: none. Changed:
none. Gone: none. `config/look.json` is changed by look's head and parses.

The times of the slow tests in this run (seconds; beside them batch 36's run, made the same way):

| Test | batch 37 | batch 36 |
|---|---|---|
| `tests/core/page.test.mjs` | 572.8 (alone) | 522.5 |
| `src/perform/whole.test.ts` | 325.7 | 300.0 |
| `tests/hands/reading.test.mjs` | 308.2 | 287.5 |
| `tests/creatures/whole-take.test.ts` | 263.5 | 281.9 |
| `tests/tools/determinism.test.mjs` | 193.7 | 183.7 |
| `tests/tools/preset.test.mjs` | 156.3 | 135.2 |
| `tests/tools/seq.test.mjs` | 154.7 | 143.4 |
| `tests/core/site.test.mjs` | 133.1 | 128.1 |
| `tests/creatures/alligator-gives-way.test.ts` | 116.3 | 106.7 |
| `tests/core/whole-take-draws.test.ts` | 112.0 | 105.5 |
| `tests/hands/page.test.mjs` | 85.3 | 90.9 |
| `tests/hands/emulator.test.mjs` | 66.4 | 66.3 |
| `src/walk/walk.test.ts` | 58.1 | 53.0 |
| `src/walk/pass.test.ts` | 41.3 | 41.2 |

## After batch 37: what is green, what is red, what is open

Written 3:07 AM MT, Dec 5, from the clock. The limit of n2920 was 3:04 AM MT; the limit's mail went at 2:58 AM MT with the four
green and the world's line still running; that line ran on on the commit it started on (n2420, point 6).

- GREEN: all five lines on `0605a042`, alone, 2:21:36 to 3:07:27 AM MT, each exit 0. RED: nothing.
- Logs of the run, copied aside: `out/work/kept-runs/b37-0605a04/run`. /tmp between runs: 0 folders of
  `sound-test-*` older than 30 minutes; 25G, 18G used, 6.6G free, 74%, before and after. Free on the disk 6725 MB; free memory 7171 MB
  with no run going.
- The heartbeat: no push between 2:21 AM and the push of this text; the deciding run went alone in that time.
- On `main` at 3:07 AM MT (`976fe023`), MEASURED by git, of `a54b4aad`, `d1d44a10`, `dec63a53`, `5afc56bb`, `384a325b`:
   none yet.
- Green heads named to me after this laying started (2:21:36 AM MT); they wait for a batch 38, in this order: look
  `2535bb07` (3:03 AM; it replaces `73604bb3` of 2:26 AM and `507082b6`), far `6cf63fa7` (2:43 AM; holds
  `514174ea`), near `66cfc620` (2:41 AM; holds `409f8d80`), the hero's successor `9e4f0a6d` (2:29 AM; holds
  `7c50cd16`; after near's).
- For the lead's word, not laid without it: creatures' second head `45b183b9` beside `d695d957`; the engine's
  `3d751fa9` with a head of hands' (`fb99f249` or `682b2e24`); perform's `1b715e91` and `b1d5939c`; walk's
  `091780c8`.
- n2810, point 1 (the weakest look of the tools' folder beside its picture): not begun.
