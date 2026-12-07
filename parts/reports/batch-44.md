# Batch 44 (n3010, point 4)

Written 10:32 AM MT, Dec 5, from the clock. Branch `agent/tools-batch44`, begun on `202b3851`, batch 43's green head to
merge (its text is `parts/reports/batch-43.md`).

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, no file in its
diff imports `bpy`, none over 50 MB (the largest that a head brings: the hands' `public/models/hands/disc.glb`,
2,146,344 bytes). Each merged unedited.

1. near's `647c6209c7b5c33475ebcf9c23969b03f09da135` (`agent/scenes-near-fallen`, merge `c7ee65fa`): the crossing's
   fallen head, drawn (n2990, point 5; n3010, point 4c). Green by its four, STATED in its mail of 9:03 AM MT, Dec 5,
   before the lines began. One clash: `parts/PARTS.json`, the tools' own register; this side's file was taken whole
   and `npm run parts` wrote it again in a commit of its own.
2. the engine's `742f9d463fa17d031efec2255b34989a17a22781` (`agent/core-state`, merge `2ed827a3`, clean), which
   holds `bf61e951`, in a pair with the hands' head (n3010, point 4a).
3. hands `220c8e7628cca23205f0e642e5a7549f67968c4f` (`agent/hands`, merge `433a6cd5`), the other of the pair. One
   clash: `ASSETS.md`, mended as n2680, point 1, has it (8 lines more).
4. perform `55226a1e8c5513580ed68a6a93b09c929b0b153b` (`agent/perform`, merge `c593274e`, clean), last, on a trial
   (n3010, point 4b).

Under them, the tools' own mend, commit `54c76a2d` (n3010, point 5): `tools/lib/test-builds.mjs`,
`tests/tools/test-builds.test.mjs` and the `test` line of `package.json`. Its text is at the end.

No newer head was named green to me between n3010 (9:06 AM MT) and the start of the lines.

The performer's whole take moves with perform's head, and `tools/kept-take.json` is written again in a commit of
its own, `b612019c`, before the lines. Kept before: 40,296 ticks, sum `a3729e82...4b3a`. Kept now: 39,828 ticks,
sum `66de8156c8e2dd8c685626ffc3cd942563ac81c02b329f3636e7d4eaebf6f122`. MEASURED on this batch's tree: the first
differing tick is 8,026, and 31,802 ticks differ; the walk has 0 set-backs and 0 refused and ends in
`escape.away`. STATED by its builder on its own tree, which lacks batches 40 to 43: from tick 8,029 on, 39,766
ticks. The register by `npm run parts` (commit `2dc16851`): 89 stand-in, 245 built, 0 fallback, 2 ended; `node
tools/parts.mjs --check` exit 0. `origin/main` was `7ad3b2dc` at the fetch before the push, held by the batch
already. The layout's sha256 and `world.layout.sha256` are both `1f699fd3...3961`.

## The five lines, as printed

The four ran once on `2dc16851` (`2dc168516f8080641d616ba4479a610765fe9e92`), alone, build first, 9:45:07 AM to 10:21:14 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 228 files
with it, 227 without it.

1. `npm run build`: exit 0. `✓ built in 2.46s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 227 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 24 min 49 s
   (9:45:10 AM to 10:09:59 AM MT). `Test Files 227 passed (227)`; `Tests 2362 passed | 1 expected fail (2363)`;
   `Duration 1489.11s (transform 7.56s, setup 0ms, import 171.20s, tests 2763.54s, environment 23ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 10 min 19 s
   (10:09:59 AM to 10:20:18 AM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 618.18s (transform 1.32s, setup 0ms, import 1.86s, tests 615.99s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (10:21:14 AM to 10:32:25 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash d3c305d0301f498ec34cabaadb8b97fae969919926a4f61af26a5b390e421cba`
   (batch 43: `d4181c66283585220d687ab480bf34d860fc811a3c7862f1599404db87720979`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39828 ticks, sum 66de8156c8e2dd8c685626ffc3cd942563ac81c02b329f3636e7d4eaebf6f122, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 481 cues, 198 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 227 files with two workers the least free was 2,550 MB at 10:00:41 AM MT (13 chrome processes, 5,342,384 kB together, the largest 1,932,328 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,938 MB at 10:17:54 AM MT (13 chrome processes, 6,293,780 kB together, the largest 2,930,880 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 227 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in batch 44 over `202b3851`, read by code (n2590, point 2): added 2, the engine's
(`engine.wordsSheetSharperSteps`, 1, and its note; named in its mails of 8:32 and 9:07 AM MT); changed 3, perform's
(`performer.build.readCarryLowerM`, 0.53 to 0.57, and its note, named in its mail of 8:03 AM MT;
`performer.build.lanternLook.units`, ["roots", "sideroom", "heart"] to ["roots", "heart"], NOT named in its mails
of 8:03 and 8:48 AM MT to me); gone none. Keys of `config/look.json`: none added, changed or gone.

The times of the slow tests in this run (seconds; beside them batch 43's run, made the same way):

| Test | batch 44 | batch 43 |
|---|---|---|
| `tests/core/page.test.mjs` | 616.0 (alone) | 602.4 |
| `src/perform/whole.test.ts` | 322.4 | 317.9 |
| `tests/hands/reading.test.mjs` | 311.9 | 305.2 |
| `tests/creatures/whole-take.test.ts` | 261.8 | 250.9 |
| `tests/tools/determinism.test.mjs` | 204.5 | 186.2 |
| `tests/tools/preset.test.mjs` | 163.5 | 146.1 |
| `tests/tools/seq.test.mjs` | 163.5 | 161.3 |
| `tests/core/site.test.mjs` | 147.4 | 140.2 |
| `tests/creatures/alligator-gives-way.test.ts` | 121.0 | 113.6 |
| `tests/core/whole-take-draws.test.ts` | 118.5 | 115.8 |
| `tests/hands/page.test.mjs` | 89.3 | 89.1 |
| `tests/hands/emulator.test.mjs` | 66.1 | 69.9 |
| `src/walk/walk.test.ts` | 58.9 | 58.0 |
| `src/walk/pass.test.ts` | 43.1 | 43.0 |

## After batch 44: what is green, what is red, what is open

Written 10:33 AM MT, Dec 5, from the clock.

- GREEN: all five lines on `2dc16851`, alone, 9:45:07 to 10:32:25 AM MT, each exit 0. RED: nothing; no head was
  taken out. No red is left to name to an owner.
- The pair (n3010, point 4a) is green together: `tests/scenes/hands-on-desk.test.ts`, the hands' one red alone,
  and `tests/hands/reading.test.mjs`, the engine's one red alone, are both green in the batch.
- The trial (n3010, point 4b) is green: perform's `55226a1e` stays, and none of the ten reds of its own branch
  stands in the batch. `tools/kept-take.json` was written before the lines, in commit `b612019c` (39,828 ticks,
  sum `66de8156...f122`), and the take's line and the world's line are green against it. Its builder measured
  the same take on a scratch tree of batch 42 with its head (its mail of 10:17 AM MT, STATED: 39,828 ticks).
- Two lines that read against each other, named as the rules ask. n3010, point 4b, says "you write
  `tools/kept-take.json` then", after the green; point 4e says a batch is offered "only when its lines are all
  green on one head". The take moves with perform's head, so the lines cannot be green against the old kept take;
  I took the way of batches 39 and 40 and wrote it before the lines, in a commit of its own.
- WAIT, for batch 45, named green to me by their own four since the lines began (9:45:07 AM MT), STATED: far
  `57f7aac6` (10:00 AM; holds `8737ad20`); walk `cc0994ef` (10:30 AM; holds `f75fe1f0`).
- WAIT, not green by their own four, for the lead's word: creatures `5c2b0a14` (9:59 AM; one red, by time alone,
  `tests/tools/determinism.test.mjs` at its limit of 240 s, which batch 41 raised to 480 s and `main` does not
  hold yet; it brings `public/models/spider/spider.glb` to 9,323,736 bytes); the engine's `fd3d85b3` (10:12 AM;
  the mend of the flicker of the sharper letters; two reds alone, the hands' `tests/hands/emulator.test.mjs:245`
  and `tests/hands/reading.test.mjs:596`) and hands `71e0a785` (10:30 AM; one red alone,
  `tests/scenes/hands-on-desk.test.ts`): the successors of the pair.
- The world's line prints another drawn sum than batch 43 (`d3c305d0...1cba` for `d4181c66...20979`): the
  engine's key, the hands' and near's files and perform's take are in. Printed, not kept (n2420, point 4). The
  page's take hash stands (`03a35478...dd81`).
- Logs of the run, copied aside: `out/work/kept-runs/b44-2dc1685/run`. /tmp between runs: 0 folders of
  `sound-test-*` older than 30 minutes, before the run and after it; 25G, 16G used, 9.0G free, 64%. Free on the
  disk 9168 MB; free memory 7199 MB with no run going.
- The heartbeat: no push between 9:45 AM and the push of this text; the deciding run went alone in that time.
- `main` did not move under the batch, MEASURED by git: `7ad3b2dc` when the run began and at the fetch of
  10:32 AM MT. On `main` at that fetch, of `c1f8ed36`, `202b3851`: none yet.

## What one whole `npm test` writes to the disk (n3010, point 5): after

The mend, commit `54c76a2d`, in the tools' own folders alone: `npm test` names a reporter of the tools beside
vitest's own (`vitest run --reporter=default --reporter=./tools/lib/test-builds.mjs`). When a test file has
ended green, the folders of its own that its text names under `out/work/` (`test-...`) are removed. None is
removed while a file that names the same folder has still to end. None of a file that ended red is removed: it
is left for its builder and named in one line. No test file is changed, and no test reads what another built.
`tests/tools/test-builds.test.mjs` (6 tests) fails where a folder could go that a running file reads, where a
path that is no test's own could be removed, where `npm test` does not name the reporter, and where a test
file builds the page into a folder the reporter would not find.

MEASURED on this batch's run (`out/work/kept-runs/b44-2dc1685/run/disk.log`: every 20 s, the megabytes under
`out/work/test-*` and the free megabytes of the disk; the old builds were removed before the run):

| | Before (batch 43's run) | After (this run) |
|---|---|---|
| Written by the tests as builds of the page | 2,949 MB, eight builds | the same eight builds, one file's at a time |
| The most on the disk at once | 2,949 MB | 1,114 MB (9:59:09 AM MT, the three builds of `tests/core/site.test.mjs`) |
| The most under `tests/core/page.test.mjs` alone | 737 MB, on top of the others' 2,212 MB | 743 MB |
| Left on the disk when the run has ended | 2,963 MB (`du -sm`) | 0 MB |
| Free on the disk after the run | 6,247 MB | 9,168 MB |

Of the 74 readings under the 227 files, 45 found no build on the disk, 22 one (372 MB), 7 two (743 MB) and 1
three. `out/work/hands` (46 MB: the hands' own stills, no build) is not touched. The tests' results did not move:
every file green before and after (226 and 1 files in batch 43; 227 and 1 here, the one more being the mend's own
test), and the page's file by itself as before. The page's file is run through `npm test` now, so that the
reporter stands by it too; `npx vitest run` by hand removes nothing.

What is left to win, in other folders (the engine's and the hands'): the five files build the same page five
times (369.1 MB and 632 files each, MEASURED); one build shared by them would bring the most at once under
1,114 MB and save four builds of the page a run. That is a change of `tests/core/` and `tests/hands/`, not made
here.
