# Batch 55 (n3045: the heads the builders' `report.md` files offer)

Written 11:24 PM MT, Dec 5, from the clock. Branch `agent/tools-batch55`. It stands on `69319f96`, the green head of batch
54 (its text is `parts/reports/batch-54.md`), which holds batches 53, 52, 51, 50, 49 and 48 whole.

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". Read by `git show origin/<branch>-report:report.md` at
10:30 PM and again at 10:32 PM MT, just before the lines began.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
54, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes: far's
`public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb`, 4,553,052 bytes). Each merged
unedited.

1. far `b2618a042a83490d15a80fc8dc927afc06331426` (`agent/scenes-far`, merge `6dfc6781`, clean), over
   `c78777e3`: the gate's hung vines, take 10; the escape's torrents, take 13, with the attribute of the way
   the water runs. Offered on its `report.md`; green by its four run alone, 9:17:31 to 9:51:41 PM MT (207 of
   207 files, 2,244 passed), STATED there.
2. the engine's `92d84ad2a973b3a49c2c314b797ddfb8ff4d0b25` (`agent/core-state`, merge `0e792909`, clean), over
   `c242cd6f`: `c688030f` with words in `src/core/REPORT.md` and `main`'s kit files alone over it (MEASURED by
   git). `c688030f` changes two tests of the engine's own: `tests/core/site.test.mjs` reads each built file
   once for all the config's long words (the same words asked, STATED); `tests/core/page.test.mjs` runs a test
   once more, in a browser started anew, where the browser or a page of it ended under the test, and prints a
   line when it does; a test that fails with its browser alive fails as before (MEASURED by reading the diff).
   Its five ran alone on `c688030f`, 8:57 to 9:40 PM MT: green but for the hands' own two reds on its tree,
   STATED on its `report.md`.
3. hands `2dcf596a4c6f72fb535f81c67d284681bb1f2461` (`agent/hands`, merge `ebd5843c`), ON TRIAL with the
   engine's value `fd3d85b3`, which the batch holds, over `283da495`: the idol's passes up to the nineteenth.
   Offered on its `report.md`; alone it has the one red of the pair, `tests/scenes/hands-on-desk.test.ts`,
   STATED there (four of 9:37:08 to 10:06:27 PM MT). One clash: `ASSETS.md`, mended as n2680, point 1, has it
   (5 lines more).

Not laid: the lines of look (`1c57ded2`), hero (`12ca4a58`), near (`da652fd6`) and walk (`658c58b9`) offer
heads that batch 54 holds; the creatures' and perform's read `none` (the creatures' longer legs and pose wait
for the lead's word, since they move the take; perform's `60d9f0c1` waits for the lead's addendum on the disc,
n3044). The look's `8549c4a7`, named green in its mail of 9:10 PM MT (data), is not on its line yet.
`hands.build.postHookBelowTopM` stands at 0.15 (n3044).

`origin/main` did not move while the batch was laid: it stood at `df66cb62` at the fetch of 10:32 PM MT, which the batch holds.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `fd82dae4`): 90 stand-in, 246
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,334,132 bytes. Free on the disk before the run: 8,267
MB; no test build lay there.

## The five lines, as printed

The four ran once on `fd82dae4` (`fd82dae45fed7b1a68d667bea07b0befb6f25ff1`), alone, build first, 10:32:47 PM to 11:12:54 PM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 233 files
with it, 232 without it.

1. `npm run build`: exit 0. `✓ built in 3.07s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 232 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 26 min 19 s
   (10:32:51 PM to 10:59:10 PM MT). `Test Files 232 passed (232)`; `Tests 2430 passed | 1 expected fail (2431)`;
   `Duration 1578.75s (transform 8.25s, setup 0ms, import 170.89s, tests 2944.02s, environment 24ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 12 min 48 s
   (10:59:10 PM to 11:11:58 PM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 767.29s (transform 1.23s, setup 0ms, import 1.72s, tests 765.26s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (11:12:54 PM to 11:24:29 PM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash acd67b5f0e60fd08ec1f03fe8748b5c06d28867521bd0f5bae0e53b3e81fd607`
   (batch 54: `f83bb49aab97540c4224d4d47526e8629a030f2b6728dfcdc6836baa6c364498`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 232 files with two workers the least free was 1,065 MB at 10:50:42 PM MT (22 chrome processes, 7,765,544 kB together, the largest 2,128,080 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,864 MB at 11:09:26 PM MT (13 chrome processes, 6,347,748 kB together, the largest 3,097,948 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 232 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `69319f96`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch
54's green head, by `git diff --numstat 69319f96 HEAD`: none; `package.json` is unchanged.

The times of the slow tests in this run (seconds; beside them the run of batch 54, made the same way):

| Test | batch 55 | batch 54 |
|---|---|---|
| `tests/core/page.test.mjs` | 765.3 (alone) | 723.1 |
| `tests/hands/reading.test.mjs` | 390.8 | 386.6 |
| `src/perform/whole.test.ts` | 327.6 | 322.6 |
| `tests/tools/determinism.test.mjs` | 286.3 | 240.5 |
| `tests/creatures/whole-take.test.ts` | 267.2 | 259.5 |
| `tests/tools/preset.test.mjs` | 218.1 | 183.5 |
| `tests/tools/seq.test.mjs` | 200.2 | 182.9 |
| `tests/hands/page.test.mjs` | 116.7 | 103.2 |
| `tests/creatures/alligator-gives-way.test.ts` | 115.1 | 116.7 |
| `tests/core/whole-take-draws.test.ts` | 113.2 | 110.6 |
| `tests/hands/emulator.test.mjs` | 83.7 | 75.4 |
| `src/walk/walk.test.ts` | 57.1 | 59.1 |
| `src/scenes/logrun/walk.test.ts` | 41.3 | 39.5 |
| `tests/core/site.test.mjs` | 40.6 | 105.6 |

## Where it stands

GREEN: all five lines exit 0 on `fd82dae4`, once, alone. Nothing was taken out.

`origin/main` moved under the batch while its lines ran: from `df66cb62` to `5c790972` (one commit of the
lead's, 11:07 PM MT: `kit/CLOCK.json` 7 in, 3 out and `kit/PROGRESS.md` 1 in; nothing else). It is merged
over the lines' commit as `0e58bb82`. Thirteen test files read a file under `kit/` (found by code: the
tools' gate, status, look, working-review and parts tests, and the models' and scenes' tests of the gate and
the boardwalk); they ran again on `0e58bb82`, 11:25 PM MT: 13 of 13 files, 256 of 256 tests, exit 0. The other
lines read neither file and are not run again. MEASURED.

A line of `parts/reports/batch-54.md` was wider than it should have been: it said of main's `df66cb62` that
"no file that a line reads moves by it". The same thirteen files read `kit/`. Batch 55's whole lines ran with
`df66cb62` in the tree and are green, so that merge is covered by this run. MEASURED.

The engine's change to `tests/core/page.test.mjs` (a test is run once more, in a browser started anew, where
the browser or a page of it ended under it) did not act in this run: the line it prints then, "ended under",
stands 0 times in the output of the file alone and 0 times in the output of the other 232. MEASURED.

By the lead's note n3045 (6:26 PM MT) a green batch is not mailed: it is named in `report.md` on the branch
`agent/tools-report`.

Disk: the most used by test builds in the run was 624 MB at 10:49:30 PM MT (155 readings); free after the run
8,209 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0 removed). Kept
logs: `out/work/kept-runs/b55-fd82dae/run`.

Waiting for batch 56, by the `FOR THE BATCH:` lines read at 10:42 PM MT (read again before it is laid): the
look's `68864b8d` (it wants far's take 13 of the torrents beside it, which this batch holds), hero's
`d43fdeba`, near's `8755220f` and far's `5749dc17`; each merges clean onto this batch by trial. The hands'
`318fb29a` and the walk's `3602c5d6` have no four yet. The creatures' longer legs and pose wait for the lead's
word; perform's `60d9f0c1` enters a batch only after the lead's addendum on the disc (n3044).
