# Batch 54 (n3045: the heads the builders' `report.md` files offer)

Written 10:30 PM MT, Dec 5, from the clock. Branch `agent/tools-batch54`. It stands on `db5ce3ac`, the green head of batch
53 (its text is `parts/reports/batch-53.md`), which holds batches 52, 51, 50, 49 and 48 whole.

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". Read by `git show origin/<branch>-report:report.md` at
9:38 PM and again at 9:39 PM MT, just before the lines began.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
53, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes: hero's
`public/models/causeway/near-right-head-flat-disc-and-fringe.glb`, 8,021,052 bytes). Each merged unedited and
clean.

1. hero's `12ca4a5843fe741984c3930af2344adf7c3f0302` (`agent/hero`, merge `bb0f2145`), over `5fbfe421`: the
   knot off three crowns and the near right head's even rods (`a15a490a`); the causeway's steps, side walls,
   wings and kerbs in their second form. Offered on its `report.md`; green by its four run alone, 8:22:19 to
   8:55:34 PM MT (213 of 213 files, 2,263 passed), STATED there.
2. near's `da652fd6185f4e58308e88b81a9675f246021d76` (`agent/scenes-near-logrun`, merge `003aaec1`), over
   `d172cda2`: the crossing's sunken plank, take 96; the boards' tops, take 101; the log run's stone, take 6;
   of the gate's roots, takes 7 and 8, what does not meet the far builder's file. It
   holds batch 52 (`40e96f70`), merged in on its own branch with the clash that kept `6c60a46c` out of batch
   53 settled there: the far builder's `public/models/gate/roots-over-the-temple-top.glb` and its row in
   `public/models/gate/models.json` are kept (MEASURED: the file's bytes are the same before and after this
   merge, 972,932). Offered on its `report.md`; green by its four run alone, 8:57:01 to 9:32:05 PM MT (233 of
   233 files, 2,495 passed), STATED there.
3. far `c78777e3e3c27561395efcce125f80d67a22b9e9` (`agent/scenes-far`, merge `89bf48f5`), over `b5f959dc`: the
   gate's hung vines, take 9. Offered on its `report.md`; green by its four run alone, 8:26:05 to 9:00:46 PM
   MT (207 of 207 files, 2,244 passed), STATED there.

Not laid: the lines of look (`1c57ded2`), engine (`c242cd6f`), hands (`283da495`) and walk (`658c58b9`) offer
heads that batch 53 holds; the creatures' and perform's read `none` (the creatures' longer legs and pose wait
for the lead's word, since they move the take; perform's `60d9f0c1` waits for the lead's addendum on the disc,
n3044). The look's `8549c4a7`, named green in its mail of 9:10 PM MT (data), is not on its line yet and wants
far's newer torrents beside it. `hands.build.postHookBelowTopM` stands at 0.15 (n3044).

`origin/main` did not move while the batch was laid: it stood at `93297527` at the fetch of 9:39 PM MT, which the batch holds.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `db9dd018`): 90 stand-in, 246
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,334,132 bytes. Free on the disk before the run: 8,336
MB; no test build lay there.

## The five lines, as printed

The four ran once on `db9dd018` (`db9dd018384f59612ab48067ce29d3e4b350694d`), alone, build first, 9:40:07 PM to 10:18:44 PM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 233 files
with it, 232 without it.

1. `npm run build`: exit 0. `✓ built in 2.98s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 232 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 25 min 34 s
   (9:40:10 PM to 10:05:44 PM MT). `Test Files 232 passed (232)`; `Tests 2430 passed | 1 expected fail (2431)`;
   `Duration 1533.50s (transform 7.58s, setup 0ms, import 166.88s, tests 2858.02s, environment 23ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 12 min 6 s
   (10:05:44 PM to 10:17:50 PM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 725.13s (transform 1.20s, setup 0ms, import 1.71s, tests 723.07s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (10:18:44 PM to 10:30:10 PM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash f83bb49aab97540c4224d4d47526e8629a030f2b6728dfcdc6836baa6c364498`
   (batch 53: `67fa989758135d36832b0b0ff0baf0619a7eb0af13087ec88cfb4b990a7c8443`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 232 files with two workers the least free was 1,196 MB at 9:57:13 PM MT (22 chrome processes, 7,778,852 kB together, the largest 2,134,776 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,958 MB at 10:15:16 PM MT (13 chrome processes, 6,250,572 kB together, the largest 3,017,392 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 232 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `db5ce3ac`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch
53's green head, by `git diff --numstat db5ce3ac HEAD`: none; `package.json` is unchanged.

The times of the slow tests in this run (seconds; beside them the run of batch 53, made the same way):

| Test | batch 54 | batch 53 |
|---|---|---|
| `tests/core/page.test.mjs` | 723.1 (alone) | 766.9 |
| `tests/hands/reading.test.mjs` | 386.6 | 383.8 |
| `src/perform/whole.test.ts` | 322.6 | 319.7 |
| `tests/creatures/whole-take.test.ts` | 259.5 | 263.5 |
| `tests/tools/determinism.test.mjs` | 240.5 | 251.3 |
| `tests/tools/preset.test.mjs` | 183.5 | 192.2 |
| `tests/tools/seq.test.mjs` | 182.9 | 193.3 |
| `tests/creatures/alligator-gives-way.test.ts` | 116.7 | 116.8 |
| `tests/core/whole-take-draws.test.ts` | 110.6 | 114.2 |
| `tests/core/site.test.mjs` | 105.6 | 109.0 |
| `tests/hands/page.test.mjs` | 103.2 | 102.9 |
| `tests/hands/emulator.test.mjs` | 75.4 | 79.2 |
| `src/walk/walk.test.ts` | 59.1 | 59.6 |
| `src/walk/pass.test.ts` | 40.1 | 41.2 |

## Where it stands

GREEN: all five lines exit 0 on `db9dd018`, once, alone. Over that commit the head holds only this report and
a merge of `main` (`df66cb62`: `kit/CLOCK.json` and `kit/PROGRESS.md` alone over `93297527`, read at the
fetch of 10:30 PM MT, after the lines; no file that a line reads moves by it, so the lines are not run again).
Nothing was taken out.

By the lead's note n3045 (6:26 PM MT) a green batch is not mailed: it is named in `report.md` on the branch
`agent/tools-report`.

Disk: the most used by test builds in the run was 791 MB at 9:55:49 PM MT (150 readings); free after the run
8,298 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0 removed). Kept
logs: `out/work/kept-runs/b54-db9dd01/run`.

Waiting for batch 55, by the `FOR THE BATCH:` lines read at 10:18 PM MT: far's `b2618a04` (the gate's hung
vines, take 10; the escape's torrents, take 13), the engine's `4987eb55` and the hands' `2dcf596a` (pair on
trial). The look's `8549c4a7` goes in when its line names it. The creatures' longer legs and pose wait for
the lead's word; perform's `60d9f0c1` enters a batch only after the lead's addendum on the disc (n3044).
