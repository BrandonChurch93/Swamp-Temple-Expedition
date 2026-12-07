# Batch 50 (n3043, point b: "a later one waits for the next batch"; n3044: "Batch 49 goes on")

Written 6:49 PM MT, Dec 5, from the clock. Branch `agent/tools-batch50`. It stands on `54318f81`, the green head of batch
49 (its text is `parts/reports/batch-49.md`), which holds batch 48's second laying whole.

These three were named to me while the lines of batch 49 ran (5:07:04 to 5:56:35 PM MT, Dec 5). The lead has
not named this batch by number; it is laid by n3040 ("each further head named green") and n3030 B.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, no file in its
diff imports `bpy`, none over 50 MB (the largest file the batch changes:
`public/models/sideroom/skeleton-sitting-against-the-back-wall.glb`, 815,636 bytes). Each merged unedited.

1. the look's `2e1da10b443ff06ecce9dc8d4544fe1cffe8be26` (`agent/look`, merge `7262f68f`, clean), over
   `2f2c68c3`: the torrents' water row. Green by its four run alone (201 files, 2,225 passed), STATED in its
   mail of 5:28 PM MT.
2. the walk's `f71eb6a05faac3700c85c3bf829b3797265ab692` (`agent/walk-rooms`, merge `73e9d448`), over
   `dfc8f8b1`: side room take 18, flooded take 14. Green whole by its own four (208 of 208 files, 2,241
   passed), STATED in its mail of 5:54 PM MT. One clash: `ASSETS.md`, mended as n2680, point 1, has it (2
   lines more).
3. the engine's `6182a7ee5c4063e1e379cda6a14dcc62dc0dede7` (`agent/core-state`, merge `820de438`, clean), over
   `94159423`: the walk's states as presets, `views["spider.test"].state` and `views["spider.walker"].state`
   at `roots.rears` tick 60, the new row `views["crossing.walker"]`. It is the head its five ran on; the head
   its builder named, `774cf11c`, is that head with `main` merged in and a line of its record, and by batch
   40's order ("the head that ran, not its later merge of main") is not laid. STATED in its mail of 5:32 PM MT:
   2 failed of 2,273, the hands' own two tests on its own tree (`tests/hands/reading.test.mjs`,
   `tests/hands/emulator.test.mjs`), which batch 49's tree has green.

`hands.build.postHookBelowTopM` stands at 0.15 (n3044). `node tools/judged.mjs --check` on this tree: exit 1,
"kit/PROGRESS.md, Judged list: differs from what views gives" (MEASURED, just after the lines began): the list is the
lead's file and waits for the lead's `npm run judged` (n3043, point f); no line of the five reads it.

`origin/main` did not move while the batch was laid: it stood at `d0b6c409` at the fetch of 5:59 PM MT, which the batch holds.

The performer's whole take does NOT move: made again on this tree after the three heads were laid it was THE
SAME as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `814f19d9`): 90 stand-in, 246
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. `public/models/spider/spider.glb`: 9,323,736 bytes. Free on
the disk before the run: 8,677 MB; no test build lay there.

## The five lines, as printed

The four ran once on `814f19d9` (`814f19d989910c46eefc83e50bffac60c66e8915`), alone, build first, 5:59:44 PM to 6:37:43 PM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 233 files
with it, 232 without it.

1. `npm run build`: exit 0. `✓ built in 2.88s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 232 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 25 min 39 s
   (5:59:47 PM to 6:25:26 PM MT). `Test Files 232 passed (232)`; `Tests 2427 passed | 1 expected fail (2428)`;
   `Duration 1537.88s (transform 7.62s, setup 0ms, import 169.55s, tests 2863.83s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 11 min 22 s
   (6:25:26 PM to 6:36:48 PM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 681.88s (transform 1.18s, setup 0ms, import 1.65s, tests 679.94s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (6:37:43 PM to 6:49:40 PM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 577df67e65ccacd620257eee43962697a256c3f80dcbc22752f5d654cef2684f`
   (batch 49: `577df67e65ccacd620257eee43962697a256c3f80dcbc22752f5d654cef2684f`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 232 files with two workers the least free was 1,693 MB at 6:16:38 PM MT (22 chrome processes, 7,146,824 kB together, the largest 2,102,844 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,960 MB at 6:34:22 PM MT (13 chrome processes, 6,254,664 kB together, the largest 3,008,080 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 232 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `54318f81`, read by code (n2590, point 2): 16 added, all
under `views.crossing.walker` (the engine's row: `unit`, `camera`, `fovDegrees`, `tier`, `format`, `beside`,
`state`, `place` and their notes); none gone; 6 changed, the engine's, `preset`, `tick` and `note` of
`views.spider.test.state` and of `views.spider.walker.state`. All lie under `views`, which n3043 gives to the
engine. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch 49's
green head, by `git diff --numstat 54318f81 HEAD`: `config/look.json` (4 lines in, 4 out) and
`config/showcase.json` (34 in, 6 out); none under `world/` or `kit/`, and `package.json` is unchanged. Keys of
`config/look.json`, the look's own: none added or gone; 4 changed, two numbers with their notes:
`surfaces.byName.torrent-water.reliefM` 0.05 to 0.004 and `through01` 0.5 to 0.3. The whole lists by code:
`node out/work/b24/keys.cjs 54318f81 HEAD` and `node out/work/b34/lookkeys.cjs 54318f81 HEAD config/look.json`.

The times of the slow tests in this run (seconds; beside them the run of batch 49, made the same way):

| Test | batch 50 | batch 49 |
|---|---|---|
| `tests/core/page.test.mjs` | 679.9 (alone) | 694.2 |
| `tests/hands/reading.test.mjs` | 384.6 | 388.1 |
| `src/perform/whole.test.ts` | 331.7 | 326.9 |
| `tests/creatures/whole-take.test.ts` | 261.9 | 262.0 |
| `tests/tools/determinism.test.mjs` | 234.4 | 232.1 |
| `tests/tools/seq.test.mjs` | 188.3 | 184.9 |
| `tests/tools/preset.test.mjs` | 176.1 | 186.7 |
| `tests/creatures/alligator-gives-way.test.ts` | 113.7 | 119.5 |
| `tests/core/whole-take-draws.test.ts` | 110.3 | 116.0 |
| `tests/core/site.test.mjs` | 103.5 | 105.1 |
| `tests/hands/page.test.mjs` | 103.5 | 103.6 |
| `tests/hands/emulator.test.mjs` | 77.2 | 75.9 |
| `src/walk/walk.test.ts` | 62.0 | 59.3 |
| `src/walk/pass.test.ts` | 40.5 | 40.5 |

## Where it stands

GREEN: all five lines exit 0 on `814f19d9`, once, alone. Over that commit the head holds only this report and
a merge of `main` (`d10436e5`: `kit/CLOCK.json` and `kit/PROGRESS.md` alone over `d0b6c409`, read at the
fetch of 6:49 PM MT, after the lines; no file that a line reads moves by it, so the lines are not run again).
Nothing was taken out.

By the lead's note n3045 (6:26 PM MT) a green batch is no longer mailed: it is named in `report.md` on the
branch `agent/tools-report`.

Disk: the most used by test builds in the run was 784 MB at 6:15:26 PM MT (150 readings); free after the run
8,655 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0 removed). Kept
logs: `out/work/kept-runs/b50-814f19d/run`.

Waiting for batch 51, each named after these lines began (5:59:44 PM MT): hero's `f6d99b11`, the hands'
`ed746e77` (pair on trial), look `daae3cba`, far `18b22e1c`, and what the builders' `report.md` files offer on
their `FOR THE BATCH:` lines when the batch is laid (n3045). Perform's `60d9f0c1` enters a batch only after the
lead's addendum on the disc (n3044).

