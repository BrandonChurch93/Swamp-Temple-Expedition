# Batch 53 (n3045: the heads the builders' `report.md` files offer)

Written 9:37 PM MT, Dec 5, from the clock. Branch `agent/tools-batch53`. It stands on `40e96f70`, the green head of batch
52 (its text is `parts/reports/batch-52.md`), which holds batches 51, 50, 49 and 48 whole.

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". Read by `git show origin/<branch>-report:report.md` at
8:36 PM and again at 8:44 PM MT, before the lines began.

## The heads that went in

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
52, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes: the walk's
`public/models/sideroom/skeleton-sitting-against-the-back-wall.glb`, 1,063,516 bytes, after the hands'
`public/models/hands/idol-stone-mottled-green.colour.png`, 1,082,117 bytes). Each merged unedited.

1. the look's `1c57ded2d03051cb7887b20ff2f5d482fb89f1ae` (`agent/look`, merge `9382eb96`, clean), over
   `daae3cba`. Offered on its `report.md`; green by its four run alone, 7:30:39 to 8:03:04 PM MT (201 files,
   2,228 passed), STATED in its mail of 8:03 PM MT.
2. far `b5f959dc5a7ddfd95dde8da44af955330ff3f34e` (`agent/scenes-far`, merge `615e56ac`, clean), over
   `f4e72e6e`: the gate's hung vines, take 8; the hall's thin roots across the hall, take 45. Offered on its
   `report.md`; green by its four run alone, 7:38:02 to 8:13:47 PM MT (207 of 207 files, 2,244 passed), STATED.
3. the engine's `c242cd6f5a614f8e5899dedc2ae8141781393838` (`agent/core-state`, merge `94996c20`, clean):
   `6182a7ee`, which batch 50 holds, with `main` and words in `src/core/REPORT.md` alone (MEASURED by git: it
   differs from `6182a7ee` in `kit/CLOCK.json`, `kit/PROGRESS.md` and `src/core/REPORT.md` alone).
4. hands `283da49567fd2c23761feb7b11cc7e9ba6bec68a` (`agent/hands`, merge `5a507816`), ON TRIAL with the
   engine's value `fd3d85b3`, which the batch holds, over `ed746e77`: the idol's passes up to the sixteenth.
   Offered on its `report.md`; alone it has the one red of the pair, `tests/scenes/hands-on-desk.test.ts`,
   STATED there (four of 7:46:19 to 8:14:54 PM MT). One clash: `ASSETS.md`, mended as n2680, point 1, has it
   (7 lines more).
5. the walk's `658c58b9aaaf74f1ea5bfaee13b5d6c94e4bb172` (`agent/walk-rooms`, merge `6ee050dd`), over
   `01652ea8`: side room take 22, flooded take 18. Its line changed to this head after the others were laid
   (read at 8:44 PM MT, before the lines began: n3043, point b), so it is laid LAST and not in batch 40's
   place for it; no file of it meets a file of the heads laid after its place. Green by its four, 7:48 to
   8:30 PM MT (208 of 208 files, 2,241 passed), STATED. One clash: `ASSETS.md`, mended the same way (6 lines
   more).

TAKEN OUT before the lines, the creatures' `1ee88a9b486a35a5e8732b19403b0b39d7ccd845` (the longer legs with
trial 13's body). Its `report.md` offers it and says it moves no tick of the performer's whole take; that was
measured on its own tree, whose take has 38,788 ticks. On this batch's tree it MOVES the take, MEASURED: 39,238
ticks before and after; sum `34bb0a67...cca1` to
`37b9809c1ce21ca960465161336a078015586993b5ba243e151abd1e813565dc`; 18,356 ticks differ, the first 20,882; the
head's place by 0.0455 m at most, at tick 23,880. Found by laying it alone: with look and far the take is the
same, with the creatures' head on them it differs. It also changes `creatures.spider.build.legSpanM`,
`upperLegM` and `lowerLegM` with their notes. Two lines meet and both are named: n3045, "take the heads their
`FOR THE BATCH:` lines offer", and n3044 to the creatures, "Push nothing that moves the take before the lead's
word", with n3043, a key under `config/` "only on my word". The reading taken: it stays out until the lead's
word. Its builder was told in one line at 8:48 PM MT.

LEFT OUT, near's `6c60a46cc22c9c807d423f1afe0e856a7512ccef` (`agent/scenes-near-logrun`; the gate's roots,
takes 7 and 8): its merge clashes in `public/models/gate/models.json` and
`public/models/gate/roots-over-the-temple-top.glb` with far's `ded7f511` (and `c26d71ac`, `47845c01` before
it), which batches 51 and 52 hold. Two builders wrote the one file; I edit neither side. Its builder was told
in one line at 8:48 PM MT.

Not laid: hero's line offers `5fbfe421`, which batch 52 holds; perform's reads `none` (its `60d9f0c1` waits
for the lead's addendum on the disc, n3044). `hands.build.postHookBelowTopM` stands at 0.15 (n3044).

`origin/main` moved while the batch was laid, to `93297527` (`kit/CLOCK.json` and `kit/PROGRESS.md` alone over `5f08191d`); it was merged before the lines (merge `34880fa9`), and it stood there still at the fetch of 8:46 PM MT.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `1829f5ac`): 90 stand-in, 246
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,334,132 bytes. Free on the disk before the run: 8,426
MB; no test build lay there.

## The five lines, as printed

The four ran once on `1829f5ac` (`1829f5ac9e57682a92b6c0e58d9ddfe2eb33e25f`), alone, build first, 8:46:18 PM to 9:26:16 PM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 233 files
with it, 232 without it.

1. `npm run build`: exit 0. `✓ built in 3.18s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 232 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 26 min 9 s
   (8:46:22 PM to 9:12:31 PM MT). `Test Files 232 passed (232)`; `Tests 2430 passed | 1 expected fail (2431)`;
   `Duration 1568.93s (transform 7.79s, setup 0ms, import 170.68s, tests 2921.35s, environment 23ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 12 min 50 s
   (9:12:31 PM to 9:25:21 PM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 768.93s (transform 1.27s, setup 0ms, import 1.75s, tests 766.86s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (9:26:16 PM to 9:37:34 PM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 67fa989758135d36832b0b0ff0baf0619a7eb0af13087ec88cfb4b990a7c8443`
   (batch 52: `200020b6b729d7cc939715d3bc0505e6eed8389052d4da6f5db1fe4d36e9e8ce`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 232 files with two workers the least free was 1,197 MB at 9:03:42 PM MT (22 chrome processes, 7,802,464 kB together, the largest 2,123,396 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,920 MB at 9:22:46 PM MT (13 chrome processes, 6,348,040 kB together, the largest 3,069,732 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 232 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `40e96f70`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch
52's green head, by `git diff --numstat 40e96f70 HEAD`: `config/look.json` (155 lines in, 5 out, the look's);
`kit/CLOCK.json` (10 in, 6 out) and `kit/PROGRESS.md` (2 in) by the merge of `main` alone; none under `world/`,
and `package.json` is unchanged. Keys of `config/look.json`, the look's own: none gone; a new row
`surfaces.byName.log-run-wall-stone` with its notes; 4 changed, two numbers with their notes:
`inside.shaftTintByFire."Gap high in the right wall".tint` [6,4.25,2.4] to [6,4.6,3] and
`surfaces.byName.spider-web.clear01` 0.6 to 0.8. The whole list by code:
`node out/work/b34/lookkeys.cjs 40e96f70 HEAD config/look.json`.

The times of the slow tests in this run (seconds; beside them the run of batch 52, made the same way):

| Test | batch 53 | batch 52 |
|---|---|---|
| `tests/core/page.test.mjs` | 766.9 (alone) | 715.6 |
| `tests/hands/reading.test.mjs` | 383.8 | 377.5 |
| `src/perform/whole.test.ts` | 319.7 | 329.9 |
| `tests/creatures/whole-take.test.ts` | 263.5 | 258.7 |
| `tests/tools/determinism.test.mjs` | 251.3 | 227.2 |
| `tests/tools/seq.test.mjs` | 193.3 | 183.4 |
| `tests/tools/preset.test.mjs` | 192.2 | 179.4 |
| `tests/creatures/alligator-gives-way.test.ts` | 116.8 | 106.3 |
| `tests/core/whole-take-draws.test.ts` | 114.2 | 106.0 |
| `tests/core/site.test.mjs` | 109.0 | 106.6 |
| `tests/hands/page.test.mjs` | 102.9 | 94.0 |
| `tests/hands/emulator.test.mjs` | 79.2 | 71.2 |
| `src/walk/walk.test.ts` | 59.6 | 57.1 |
| `src/walk/pass.test.ts` | 41.2 | 39.5 |

## Where it stands

GREEN: all five lines exit 0 on `1829f5ac`, once, alone. Over that commit the head holds only this report.
`origin/main` stood at `93297527` at the fetch of 9:37 PM MT, after the lines: the batch holds it, so `main`
did not move under the lines. Two heads stayed out, named above with their grounds: the creatures' `1ee88a9b`
(it moves the take; the lead's word) and near's `6c60a46c` (a clash with far's files).

By the lead's note n3045 (6:26 PM MT) a green batch is not mailed: it is named in `report.md` on the branch
`agent/tools-report`.

Disk: the most used by test builds in the run was 528 MB at 9:03:20 PM MT (154 readings); free after the run
8,393 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0 removed). Kept
logs: `out/work/kept-runs/b53-1829f5a/run`.

Waiting for batch 54, by the `FOR THE BATCH:` lines read at 9:29 PM MT: hero's `12ca4a58` and far's
`c78777e3`. The look's `8549c4a7` is green by its four (STATED in its mail of 9:10 PM MT, data) and wants
far's take 10 of the torrents beside it; it goes in when both stand on their lines. Near's line reads `none`
until its `da652fd6`, which holds batch 52 with the clash settled, is green by its four. Perform's
`60d9f0c1` enters a batch only after the lead's addendum on the disc (n3044).
