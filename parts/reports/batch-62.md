# Batch 62 (n3045: the heads the builders' `report.md` files offer)

Written 6:02 AM MT, Dec 6, from the clock. Branch `agent/tools-batch62`. It stands on `69116f59`, the green head of batch
61 (its text is `parts/reports/batch-61.md`), which holds batches 60, 59, 58, 57, 56, 55, 54, 53, 52, 51, 50,
49 and 48 whole, and `main` `68b18504` with the lead's addendum 016 on the stone disc.

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". Read by `git show origin/<branch>-report:report.md` at
4:42 AM, 5:03 AM and again at 5:05 AM MT, Dec 6, just before the lines began.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
61, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes: hero's
`public/models/causeway/near-right-head-flat-disc-and-fringe.glb`, 8,072,120 bytes). Each merged unedited,
no clash.

1. the look's `11c928e31a9df2bb243378d27ceb5f5402cdea3f` (`agent/look`, merge `d5e21d20`), over `b76e0b79`:
   the thrown light of a room's water (thinner lines, a smaller mesh, thrown up; nine cases of its own in
   `tests/world/thrown.test.ts`); the flooded room beside S09, take 4; the heart's rays with a softer rim.
   Offered on its `report.md` with far's take 13 of the torrents and near's log run beside it: both are in
   the batch. Green by its four alone, 3:57:50 to 4:30:24 AM MT (202 files, 2,256 passed, 1 expected fail, 2
   skipped), STATED in its mail of 4:30 AM MT.
2. hero's `030444e90dd046391fa8480f06801c7d9d691176` (`agent/hero`, merge `1d198fda`), over `95340a18`: the
   near right head's face (the nose a ridge with wings, fuller lips, the face narrower toward the chin). It
   holds `f4f5f7e8`. Offered on its `report.md`; green by its four alone, STATED there.
3. near's `6fc165597d55ded4485db973b1c2521436562236` (`agent/scenes-near-logrun`, merge `d23f771e`), over
   `b641f58a`: the broken timbers at the boardwalk's end lean, and each board on end has both its faces; the
   crossing's old posts end split (takes 107 to 109). Offered on its `report.md`; green by its four alone,
   4:15:19 to 4:51:48 AM MT, every line 0, STATED there.
4. far's `24a9f27ca1019073be415cd3fd237a555ffd2004` (`agent/scenes-far`, merge `3f767099`), over `cf3a0863`:
   the gate's growth, take 25 (the great root down the right jamb thicker); the roots over the temple top,
   take 6; the heart, take 24 (seven stout roots at the tree's foot). Offered on its `report.md`.
5. the hands' `cf459aed2a77daa2eb070ce30e9508cd505d00c0` (`agent/hands`, merge `72a48fb8`), over `8e03bb0d`:
   the idol lies on his open palm; the idol beside T-D (a round back, a forearm on the thigh, the knee under
   the hand, a deeper and duller green). Offered on its `report.md` "laid as a pair with the engine's
   fd3d85b3; red by tests/scenes/hands-on-desk.test.ts without it": `fd3d85b3` is in the batch since batch
   51. Its line adds: "a kept frame that shows the idol in his hand moves (the hold) and is the tools' to
   write again". The tools keep no frame: `tools/kept-take.json` keeps the take's ticks and sum alone, which
   do not move (below), and the world's line prints its drawn sum and keeps none (n2420, point 4). MEASURED.

Not laid: the engine's line offers `0036e498`, which batch 61 holds. The walk's `87f21111` holds the key
`units.flooded.build.leavesM."flooded.roof-slabs-back-left-edge"` and waits for the lead's word
(`report.md`, ask 8). The creatures' and perform's lines read `none` (the creatures' longer legs and pose
wait for the lead's word, since they move the take; perform's `60d9f0c1` may enter a batch now that the
lead's addendum on the disc is on `main`, n3044, once its line offers a head).
`hands.build.postHookBelowTopM` stands at 0.15 (n3044).

`origin/main` moved while the lines ran, from `68b18504` to `51311284` (five commits of the lead's: `kit/CLOCK.json` 4 in, 4 out and `kit/PROGRESS.md` 7 in, 1 out, and no other file). It is merged after the lines (merge `9d5c25a9`); see the end.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `dc52d282`): 90 stand-in, 255
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,334,132 bytes. Free on the disk before the run: 8,301
MB; no test build lay there.

## The five lines, as printed

The four ran once on `dc52d282` (`dc52d282378cbad2a4bbd60537266118d6155a86`), alone, build first, 5:05:41 AM to 5:48:02 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 234 files
with it, 233 without it.

1. `npm run build`: exit 0. `✓ built in 3.42s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 233 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 28 min 31 s
   (5:05:45 AM to 5:34:16 AM MT). `Test Files 233 passed (233)`; `Tests 2471 passed | 1 expected fail (2472)`;
   `Duration 1709.96s (transform 7.93s, setup 0ms, import 165.31s, tests 3212.18s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 12 min 52 s
   (5:34:16 AM to 5:47:08 AM MT). `Test Files 1 passed (1)`; `Tests 71 passed (71)`;
   `Duration 771.82s (transform 7.27s, setup 0ms, import 1.60s, tests 769.92s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (5:48:02 AM to 6:02:03 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash d466453e23d0629136c43c5029e7b9d44f2f59bbbbfcd5a52f9cdcdddce40b5d`
   (batch 61: `55f816ab57ac7e49772d51a4cf05cf3b3eb868c4aab2dd9bfb87ccfa23ab4611`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 233 files with two workers the least free was 992 MB at 5:25:08 AM MT (22 chrome processes, 7,485,524 kB together, the largest 2,122,928 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,806 MB at 5:43:56 AM MT (13 chrome processes, 6,410,812 kB together, the largest 3,189,504 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 233 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `69116f59`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch
61's green head, by `git diff --numstat 69116f59 HEAD`: `config/look.json`, 29 in, 17 out, the look's own
file (n3043), and no other; `package.json` is unchanged. Its keys, read by code. Added with their notes:
`inside.shaftSplitByFire."Hole in the roof of the log run".haze01` 0.6; `water.roomSiltSpread01` 0.4,
`water.roomSiltSpreadM` 0.8, `water.roomThrow01` 0.25, `water.roomThrowM` 3, `water.roomThrowEveryM` 0.3.
Changed: `inside.shaftTintByFire."Hole in the roof of the log run".tint` [3.4,2.8,1.9] to [3.1,3.05,3];
`inside.bounceTimesByArea."5".times` 2.5 to 3; `inside.shaftMistTimesByFire."Hole in the roof of the log
run".times` 3.6 to 4; `inside.shaftSplitByFire."Hole in the roof of the log run"` (`everyM` 0.34 to 0.26,
`passM` 0.09 to 0.08, `softM` 0.07 to 0.06); `inside.shaftSplitByFire."Open sky over the heart".softM` 0.08
to 0.13; and the notes of each. None gone.

The times of the slow tests in this run (seconds; beside them the run of batch 61, made the same way):

| Test | batch 62 | batch 61 |
|---|---|---|
| `tests/core/page.test.mjs` | 769.9 (alone) | 818.3 |
| `tests/hands/reading.test.mjs` | 481.2 | 415.0 |
| `tests/tools/determinism.test.mjs` | 364.7 | 308.6 |
| `src/perform/whole.test.ts` | 338.0 | 330.4 |
| `tests/creatures/whole-take.test.ts` | 264.3 | 255.6 |
| `tests/tools/seq.test.mjs` | 239.4 | 208.1 |
| `tests/tools/preset.test.mjs` | 232.6 | 216.7 |
| `tests/hands/page.test.mjs` | 141.4 | 112.2 |
| `tests/core/whole-take-draws.test.ts` | 119.2 | 118.9 |
| `tests/creatures/alligator-gives-way.test.ts` | 114.5 | 117.8 |
| `tests/hands/emulator.test.mjs` | 95.6 | 82.5 |
| `src/walk/walk.test.ts` | 55.0 | 55.3 |
| `tests/core/site.test.mjs` | 44.1 | 43.6 |
| `src/walk/pass.test.ts` | 40.8 | 40.8 |

## Where it stands

GREEN: all five lines exit 0 on `dc52d282`, once, alone. Nothing was taken out; the walk's `87f21111` was not
laid (above).

The test holds 234 files in this run, where batch 61 had 233: the look's `tests/world/thrown.test.ts` is
new. No line went red by a kept still or a kept frame, so nothing was written again for the hands' hold of
the idol. The world's drawn sum differs from batch 61's, as it does in every batch whose models or look
change; the kept take is THE SAME. MEASURED.

`origin/main` moved under the batch while its lines ran: from `68b18504` to `51311284` (five commits of the
lead's, 5:22 AM to 5:33 AM MT: `kit/CLOCK.json` 4 in, 4 out and `kit/PROGRESS.md` 7 in, 1 out; nothing
else). It is merged over the lines' commit as `9d5c25a9`. The thirteen test files that read a file under
`kit/` (found by code) ran again on `9d5c25a9`, 6:02 AM MT: 13 of 13 files, 256 of 256 tests, exit 0. The
other lines read no file under `kit/` and are not run again. MEASURED.

The engine's change to `tests/core/page.test.mjs` (in batch 55) did not act in this run: its line "ended
under" stands 0 times in the output of the file alone and 0 times in the output of the other 233. MEASURED.

By the lead's note n3045 (6:26 PM MT, Dec 5) a green batch is not mailed: it is named in `report.md` on the
branch `agent/tools-report`.

Disk: the most used by test builds in the run was 600 MB at 5:24:24 AM MT (169 readings); free after the run
8,242 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0 removed). Kept
logs: `out/work/kept-runs/b62-dc52d28/run`.

Waiting for batch 63, by the `FOR THE BATCH:` lines read at 5:39 AM MT (read again before it is laid): far's
`3107a8e0`. The walk's `87f21111` waits for the lead's word on its key. The creatures' longer legs and pose
wait for the lead's word. Perform's line reads `none`.
