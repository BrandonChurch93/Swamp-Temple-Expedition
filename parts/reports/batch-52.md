# Batch 52 (n3045: the heads the builders' `report.md` files offer)

Written 8:36 PM MT, Dec 5, from the clock. Branch `agent/tools-batch52`. It stands on `661d46e5`, the green head of batch
51 (its text is `parts/reports/batch-51.md`), which holds batches 50, 49 and 48 whole.

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". Read by `git show origin/<branch>-report:report.md` at
7:19 PM, at 7:44 PM and again at 7:46 PM MT, just before the lines began. All nine report branches of the
builders stood then.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
51, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes: hero's
`public/models/causeway/far-left-head-wrapped-in-roots.preview.glb`, 5,657,508 bytes). Each merged unedited.

1. hero's `5fbfe421904bd8cdda4fcc0b353cd7653e659741` (`agent/hero`, merge `adf3a048`, clean), over `f6d99b11`:
   the causeway's two far standing heads without their pointed stumps. Offered on its `report.md`; green by
   its four run alone, 6:22:17 to 6:54:43 PM MT (213 of 213 files, 2,263 passed), STATED there.
2. far `f4e72e6ea29183aa4abe59d4857302a5e0d16971` (`agent/scenes-far`, merge `1c7f9b89`, clean), over
   `18b22e1c`: the gate's hung vines, take 7, and the growth's thin roots, take 20. Offered on its `report.md`
   (the line changed at 7:26 PM MT from `18b22e1c`); green by its four run alone, 6:47:22 to 7:25:46 PM MT
   (207 of 207 files, 2,244 passed), STATED there.
3. the walk's `01652ea8383e3eccc778764741a065c861d8d8b3` (`agent/walk-rooms`, merge `9e36cacf`), over
   `f71eb6a0`: side room take 19, flooded take 15. Offered on its `report.md`; green by its four run alone,
   6:18 to 7:03 PM MT (208 of 208 files, 2,241 passed), STATED there. One clash: `ASSETS.md`, mended as n2680,
   point 1, has it (2 lines more).

Not laid: the lines of look (`daae3cba`), creatures (`51ef5f75`), engine (`830e81d3`) and hands (`ed746e77`)
offer heads that batch 51 holds; near's and perform's read `none` (perform's `60d9f0c1` waits for the lead's
addendum on the disc, n3044). `hands.build.postHookBelowTopM` stands at 0.15 (n3044).

`origin/main` did not move while the batch was laid: it stood at `5f08191d` at the fetch of 7:46 PM MT, which the batch holds.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `fd937d8e`): 90 stand-in, 246
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,334,132 bytes. Free on the disk before the run: 8,499
MB; no test build lay there.

## The five lines, as printed

The four ran once on `fd937d8e` (`fd937d8e108ae72f329c75b1995298762bc36924`), alone, build first, 7:46:49 PM to 8:24:51 PM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 233 files
with it, 232 without it.

1. `npm run build`: exit 0. `✓ built in 3.04s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 232 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 25 min 6 s
   (7:46:52 PM to 8:11:58 PM MT). `Test Files 232 passed (232)`; `Tests 2428 passed | 1 expected fail (2429)`;
   `Duration 1504.98s (transform 13.91s, setup 0ms, import 169.55s, tests 2792.49s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 11 min 58 s
   (8:11:58 PM to 8:23:56 PM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 717.63s (transform 1.19s, setup 0ms, import 1.66s, tests 715.64s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (8:24:51 PM to 8:36:19 PM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 200020b6b729d7cc939715d3bc0505e6eed8389052d4da6f5db1fe4d36e9e8ce`
   (batch 51: `54af41dc0d51dd81fe84ea5a3bcc8582c515f54bf05843ba8cc4f793dd2194c7`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 232 files with two workers the least free was 2,176 MB at 8:03:13 PM MT (13 chrome processes, 4,894,520 kB together, the largest 2,100,156 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,921 MB at 8:21:27 PM MT (13 chrome processes, 6,300,964 kB together, the largest 3,052,676 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 232 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `661d46e5`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch
51's green head, by `git diff --numstat 661d46e5 HEAD`: none; `package.json` is unchanged.

The times of the slow tests in this run (seconds; beside them the run of batch 51, made the same way):

| Test | batch 52 | batch 51 |
|---|---|---|
| `tests/core/page.test.mjs` | 715.6 (alone) | 691.8 |
| `tests/hands/reading.test.mjs` | 377.5 | 383.9 |
| `src/perform/whole.test.ts` | 329.9 | 324.9 |
| `tests/creatures/whole-take.test.ts` | 258.7 | 265.9 |
| `tests/tools/determinism.test.mjs` | 227.2 | 237.8 |
| `tests/tools/seq.test.mjs` | 183.4 | 179.9 |
| `tests/tools/preset.test.mjs` | 179.4 | 180.6 |
| `tests/core/site.test.mjs` | 106.6 | 107.3 |
| `tests/creatures/alligator-gives-way.test.ts` | 106.3 | 113.4 |
| `tests/core/whole-take-draws.test.ts` | 106.0 | 110.1 |
| `tests/hands/page.test.mjs` | 94.0 | 101.4 |
| `tests/hands/emulator.test.mjs` | 71.2 | 74.8 |
| `src/walk/walk.test.ts` | 57.1 | 59.5 |
| `src/walk/pass.test.ts` | 39.5 | 40.1 |

## Where it stands

GREEN: all five lines exit 0 on `fd937d8e`, once, alone. Over that commit the head holds only this report.
`origin/main` stood at `5f08191d` at the fetch of 8:36 PM MT, after the lines: the batch holds it, so `main` did
not move under the batch. Nothing was taken out.

By the lead's note n3045 (6:26 PM MT) a green batch is not mailed: it is named in `report.md` on the branch
`agent/tools-report`.

Disk: the most used by test builds in the run was 788 MB at 8:02:11 PM MT (149 readings); free after the run
8,466 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0 removed). Kept
logs: `out/work/kept-runs/b52-fd937d8/run`.

Waiting for batch 53: the look's `1c57ded2` (green by its four, STATED in its mail of 8:03 PM MT, data; it
stands on its `FOR THE BATCH:` line at 8:55 PM MT) and what the other `report.md` files offer when the batch
is laid. Perform's `60d9f0c1` enters a batch only after the lead's addendum on the disc (n3044).
