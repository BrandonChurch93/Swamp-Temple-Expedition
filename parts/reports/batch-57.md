# Batch 57 (n3045: the heads the builders' `report.md` files offer)

Written 1:17 AM MT, Dec 6, from the clock. Branch `agent/tools-batch57`. It stands on `20fb4987`, the green head of batch
56 (its text is `parts/reports/batch-56.md`), which holds batches 55, 54, 53, 52, 51, 50, 49 and 48 whole.

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". Read by `git show origin/<branch>-report:report.md` at
12:21 AM, 12:23 AM and 12:25 AM MT, Dec 6.

## The heads that went in

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
56, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes: `ASSETS.md`,
691,043 bytes). Each merged unedited, no clash.

1. the engine's `c86ab9c655d15b7143fa5cbccc62b4a517e659f2` (`agent/core-state`, merge `595d4476`, clean),
   over `92d84ad2`: a visitor's page asks for the models a unit at a time, the nearest first, the nearest
   told by the layout's box of the unit; a record of the view `flooded.under`. Nine files, among them
   `vite.config.ts` (2 in, 2 out), `src/core/models.ts` and its test, `src/build/view-cameras.ts`,
   `src/core/view-camera.ts`, `src/capture/interface.ts`, `src/core/standins.ts` and
   `tests/core/view-cameras.test.mjs`. Offered on its `report.md`: "the five ran alone on f2f117a3 under it
   and is green but for the hands' own two reds; over f2f117a3 lie words in src/core/REPORT.md and main's kit
   files alone" (STATED; the second half MEASURED by git). Its line adds that `92d84ad2`, in batch 56, is the
   head without the load a unit at a time, "should that not be wanted".
2. near's `74b70121c5fab4b6f9935d9c8f2185c9c6d2d410` (`agent/scenes-near-logrun`, merge `4907b849`, clean),
   over `dae46040`: the log run's stone, take 11 (bracket fungi lower than the walker's eyes where no log
   comes; thinner climbing roots). Offered on its `report.md`: "green by n3043 e, 12:20 AM MT, Dec 6: the
   four's one red file, `tests/core/page.test.mjs`, a closed browser, passes alone" (STATED).

Said plainly: the lines were begun once at 12:23:36 AM MT on `595d4476`, with the engine's head alone, in the
same step that read the nine lines; near's line named `74b70121` in that reading. By n3043 ("A newer green
head named to you before a laying's lines begin goes in") the lines were stopped 28 s in, near's head was
laid, after the engine's, which is not batch 40's order, and the lines begun anew. No line of the stopped run
is counted (its log: `out/work/b57-run0-stopped`).

Not laid: the lines of look (`68864b8d`), hero (`d43fdeba`), far (`4a288736`), the hands (`2dcf596a`) and the
walk (`4c50f69f`) offer heads that batch 56 holds; the creatures' and perform's read `none` (the creatures'
longer legs and pose wait for the lead's word, since they move the take; perform's `60d9f0c1` waits for the
lead's addendum on the disc, n3044). The hands' `318fb29a` is not offered; the walk's line leaves `cf920d59`
to the lead's choice. `hands.build.postHookBelowTopM` stands at 0.15 (n3044).

`origin/main` did not move while the batch was laid: it stood at `5c790972` at the fetch of 12:25 AM MT, which the batch holds.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts`: 90 stand-in, 254 built, 0
fallback, 2 ended, the file unchanged by the tool, so no commit of its own; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,334,132 bytes. Free on the disk before the run: 8,068
MB; no test build lay there.

## The five lines, as printed

The four ran once on `4907b849` (`4907b849f01809b677f0129b0669bea69aafb782`), alone, build first, 12:25:49 AM to 1:04:01 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 233 files
with it, 232 without it.

1. `npm run build`: exit 0. `✓ built in 3.15s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 232 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 25 min 44 s
   (12:25:53 AM to 12:51:37 AM MT). `Test Files 232 passed (232)`; `Tests 2444 passed | 1 expected fail (2445)`;
   `Duration 1543.42s (transform 7.59s, setup 0ms, import 169.84s, tests 2873.57s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 11 min 29 s
   (12:51:37 AM to 1:03:06 AM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 688.34s (transform 1.17s, setup 0ms, import 1.63s, tests 686.30s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (1:04:01 AM to 1:16:22 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash a322551d8a0f1a76e828e6ad2ef5ab809271ae38a029996732adc193e5b4145f`
   (batch 56: `e1c2c4e70b2ab8f697f591540fbd512242eca203e4f64b95d29db1b2a790e5ff`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 232 files with two workers the least free was 948 MB at 12:42:29 AM MT (22 chrome processes, 7,518,864 kB together, the largest 2,140,120 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,924 MB at 1:00:33 AM MT (13 chrome processes, 6,319,576 kB together, the largest 3,094,556 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 232 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `20fb4987`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch
56's green head, by `git diff --numstat 20fb4987 HEAD`: none; `package.json` is unchanged.

The times of the slow tests in this run (seconds; beside them the run of batch 56, made the same way):

| Test | batch 57 | batch 56 |
|---|---|---|
| `tests/core/page.test.mjs` | 686.3 (alone) | 738.5 |
| `tests/hands/reading.test.mjs` | 391.6 | 398.9 |
| `src/perform/whole.test.ts` | 325.2 | 325.5 |
| `tests/tools/determinism.test.mjs` | 270.1 | 269.0 |
| `tests/creatures/whole-take.test.ts` | 252.1 | 251.4 |
| `tests/tools/preset.test.mjs` | 191.4 | 189.0 |
| `tests/tools/seq.test.mjs` | 190.4 | 194.5 |
| `tests/core/whole-take-draws.test.ts` | 114.8 | 113.2 |
| `tests/hands/page.test.mjs` | 112.4 | 107.3 |
| `tests/creatures/alligator-gives-way.test.ts` | 110.6 | 108.6 |
| `tests/hands/emulator.test.mjs` | 85.0 | 74.9 |
| `src/walk/walk.test.ts` | 59.4 | 58.7 |
| `tests/core/site.test.mjs` | 42.1 | 40.3 |
| `src/walk/pass.test.ts` | 41.7 | 41.2 |

## Where it stands

GREEN: all five lines exit 0 on `4907b849`, once, alone. Nothing was taken out.

`origin/main` moved under the batch while its lines ran: from `5c790972` to `2b734d85` (two commits of the
lead's, 12:32 AM and 12:40 AM MT: `kit/CLOCK.json` 7 in, 3 out and `kit/PROGRESS.md` 7 in, 2 out; nothing
else). It is merged over the lines' commit as `b0dc0045`. The thirteen test files that read a file under
`kit/` (found by code) ran again on `b0dc0045`, 1:16 AM MT: 13 of 13 files, 256 of 256 tests, exit 0. The
other lines read neither file and are not run again. MEASURED.

The engine's change to `tests/core/page.test.mjs` (in batch 55) did not act in this run: its line "ended
under" stands 0 times in the output of the file alone and 0 times in the output of the other 232. MEASURED.

By the lead's note n3045 (6:26 PM MT, Dec 5) a green batch is not mailed: it is named in `report.md` on the
branch `agent/tools-report`.

Disk: the most used by test builds in the run was 538 MB at 12:41:57 AM MT (152 readings); free after the run
8,041 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0 removed). Kept
logs: `out/work/kept-runs/b57-4907b84/run`.

Waiting for batch 58, by the `FOR THE BATCH:` lines read at 1:03 AM MT (read again before it is laid): the
look's `95d1f170`, hero's `7b257b86`, far's `2d82679e`, the walk's `64bb7fa7` and the hands' `965c75b6` (pair
on trial). The creatures' longer legs and pose wait for the lead's word; perform's `60d9f0c1` enters a batch
only after the lead's addendum on the disc (n3044).
