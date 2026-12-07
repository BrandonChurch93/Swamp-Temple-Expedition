# Batch 75 (n3045: the heads the builders' `report.md` files offer)

Written 8:48 PM MT, Dec 6, 2026, from the clock. Branch `agent/tools-batch75`. It stands on `41c370a5`, the green head of batch
74 (its text is `parts/reports/batch-74.md`), which holds batches 73, 72, 71, 70, 69, 68, 67, 66, 65, 64, 63,
62, 61, 60, 59, 58, 57, 56, 55, 54, 53, 52, 51, 50, 49 and 48 whole, and `main` `eaa184dc` with the lead's
addendum 016 on the stone disc.

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". Read by `git show origin/<branch>-report:report.md` at
7:19 PM, at 7:40 PM and again at 7:42 PM MT, Dec 6, just before the lines began.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
74, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes:
`public/models/gate/stone/roots-and-moss-over-the-tiers-of-the-temple-front.glb`, 8,462,468 bytes). Each
merged unedited. What a head holds and how its own four went are STATED by its builder.

1. hero's `39c42011215d5db2a59b26c69ac2712f6cf26a64` (`agent/hero`, merge `56d2c765`), over `c55bd9c4`: the
   causeway, take 27 (the far left head's roots thinner and shaded from further off the stone) and take 28
   (the right fallen head's fringe, nineteen thin straight rods of nearly one length), each with a check and
   a test. Its asks 17 and 18 ride with it, by its own recommendation (n3045, point 2); `cb9c4c6e` is the
   green head before ask 18 and `c55bd9c4`, which batch 73 holds, the one before ask 17. Green by its four
   alone, 6:03:38 to 6:36:29 PM MT.
2. near's `b77f1941576f7acbf3125cacdad10440efd3200d` (`agent/scenes-near-logrun`, merge `586b72cd`), over
   `6206f61f`: the gate's far canopy, take 8 (leaf pieces left out where the crossing's test view sees them
   nearer than 62 m). One clash, `parts/PARTS.json`, the tools' own file: this side's was taken whole and the
   tool wrote it again in a commit of its own (`ecc3bb86`).
3. far's `d00bfbfd3e96a8d6eb056949435e2eef388877fb` (`agent/scenes-far`, merge `d167cd7a`), over `ed60b465`:
   the gate's growth, take 43 (the roots over the right tiers cross them on a slant); the roots over the
   temple top, take 18; the hall of roots, take 52 (the narrow flag lies flat).

Not laid: the walk's line offers `1a044c66` on the lead's yes alone; it holds the key
`units.flooded.build.leavesM."flooded.roof-slabs-back-left-edge"` and waits for the lead's word
(`report.md`, ask 8). The look's, the engine's and the hands' lines offer the heads batch 74 holds; the
hands' `ac99320e`, which the lead's trial `2a143784` holds by `main`'s `kit/PROGRESS.md` (data), is not on
the hands' line yet and so is not here. The creatures' and perform's lines read `none` (the creatures'
longer legs and pose wait for the lead's word, since they move the take; perform's `60d9f0c1` may enter a
batch now that the lead's addendum on the disc is on `main`, n3044, once its line offers a head). No head
with the boardwalk's take 112 is laid (`report.md`, ask 9). `hands.build.postHookBelowTopM` stands at 0.15
(n3044).

`origin/main` stood at `eaa184dc` while the batch was laid and when the lines began; batch 74 holds it, so no merge of `main` was needed before the lines.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `ecc3bb86`): 90 stand-in, 255
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,204,364 bytes. Free on the disk before the run:
6,502 MB; no test build lay there.

## The five lines, as printed

The four ran once on `ecc3bb86` (`ecc3bb8672ae72a4d3b76873523d7c254ccdec36`), alone, build first, 7:43:01 PM to 8:30:53 PM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 244 files
with it, 243 without it.

1. `npm run build`: exit 0. `✓ built in 3.63s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 243 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 31 min 4 s
   (7:43:05 PM to 8:14:09 PM MT). `Test Files 243 passed (243)`; `Tests 2530 passed | 1 expected fail (2531)`;
   `Duration 1863.28s (transform 8.09s, setup 0ms, import 175.26s, tests 3504.90s, environment 24ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 15 min 46 s
   (8:14:09 PM to 8:29:55 PM MT). `Test Files 1 passed (1)`; `Tests 74 passed (74)`;
   `Duration 945.34s (transform 1.21s, setup 0ms, import 1.63s, tests 943.44s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (8:30:53 PM to 8:47:36 PM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 0ae21168c7161edb21bea7a776ca6f0b91c00ea2a2f5b1a910f26cf35d25a09d`
   (batch 74: `4cf73c8e690ed11e4c44a05e3ad797472fd2752dec8aff9e45e1bc931bf6e163`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 243 files with two workers the least free was 2,208 MB at 7:49:03 PM MT (20 chrome processes, 6,435,868 kB together, the largest 1,310,388 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,808 MB at 8:26:02 PM MT (13 chrome processes, 6,427,468 kB together, the largest 3,209,040 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 243 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `41c370a5`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch
74's green head, by `git diff --numstat 41c370a5 HEAD`: none; `package.json` is unchanged.

The times of the slow tests in this run (seconds; beside them the run of batch 74, made the same way):

| Test | batch 75 | batch 74 |
|---|---|---|
| `tests/core/page.test.mjs` | 943.4 (alone) | 1129.3 |
| `tests/hands/reading.test.mjs` | 556.0 | 550.7 |
| `tests/tools/determinism.test.mjs` | 488.4 | 451.5 |
| `src/perform/whole.test.ts` | 326.5 | 309.6 |
| `tests/creatures/whole-take.test.ts` | 266.2 | 248.7 |
| `tests/tools/seq.test.mjs` | 261.4 | 268.5 |
| `tests/tools/preset.test.mjs` | 255.2 | 282.0 |
| `tests/hands/page.test.mjs` | 144.2 | 138.9 |
| `tests/core/whole-take-draws.test.ts` | 121.1 | 116.2 |
| `tests/creatures/alligator-gives-way.test.ts` | 117.6 | 122.0 |
| `tests/hands/emulator.test.mjs` | 101.2 | 104.4 |
| `src/walk/walk.test.ts` | 58.4 | 61.4 |
| `tests/core/site.test.mjs` | 46.1 | 43.8 |
| `src/walk/pass.test.ts` | 42.3 | 41.0 |

## Where it stands

GREEN: the five lines ran on `ecc3bb8672ae72a4d3b76873523d7c254ccdec36` from 7:43:01 PM to 8:47:36 PM MT,
Dec 6, each with exit 0, and the tree stood unchanged after the four and after the fifth (`status: 0
changed`).

The test holds 244 files in this run, as in batch 74. 2,530 tests passed in the 243 where batch 74 had 2,528:
hero's `src/scenes/causeway/sample/fallen.test.ts` holds 16 tests where it held 15, and its
`src/scenes/causeway/sample/others.test.ts` 11 where 10. `tests/core/page.test.mjs` holds 74 tests, as in
batch 74. The world's drawn sum differs from batch 74's, as it does in every batch whose models or look
change; the kept take is THE SAME. MEASURED.

To watch, and one thing set right: `tests/core/page.test.mjs`, alone, took 770 s in batch 62, 857 s in batch
63, 962 s in batch 64, 929 s in batch 65, 922 s in batch 66, 1,056 s in batch 67, 1,012 s in batch 68,
1,085 s in batch 69, 948 s in batch 70, 939 s in batch 71, 914 s in batch 72, 929 s in batch 73, 1,131 s in
batch 74 and 945 s in this run (74 tests; its slowest single test 144 s, of the 364 s the file gives a test
for each page it opens). Batch 74's report named two tests that carried its 202 s more ("autopilot plays a
take that is packed with gzip: told by its bytes, under its own name", 153 s where 14 s; "autopilot with a
file of the site that cannot be played, a packed file cut short or a ...", 63 s where 10 s) and asked
whether the engine's cut of the file into parts (`ed2c7e46`) was the cause. It is not: this run holds the
same file, and the two tests took 14 s and 10 s again. What slowed those two tests in batch 74's run is
UNKNOWN. The other 243 files took 1,863 s here, 1,828 s in batch 74. No test went red by a time limit and
none was run twice. The times are MEASURED.

Near's report says of its own fours on `b77f1941` and two heads before it that one test of
`tests/core/page.test.mjs`, "on the site as it ships, a look is of the part it is given", went red there
("its own pixels in the look, over the whole view's 1517: expected 0 to be greater than 1517"; not a lost
browser and not a time-out; cause UNKNOWN to near; STATED). In this run, on the batch's tree with that head
in it, the file alone with one worker: that test green, 132 s; in batch 74's run green, 134 s. MEASURED.

`origin/main` did not move under the batch: `eaa184dc` when the lines began and at their end (read by git at
8:47 PM MT). The batch holds it; no merge was needed. Over the lines' commit lies this report alone; the four
have not run on its commit.

The two mended page tests, MEASURED in this run on this machine: `tests/hands/page.test.mjs` (the hands'
`ccc0517c`; among the others, two workers) 3 tests of 3, the file in 144 s; "are taken and put away in the
headset emulator" 78 s of its 600 s. `tests/core/page.test.mjs` (the engine's `681548c3`; alone, one worker,
no part named) 74 of 74.

The engine's change to `tests/core/page.test.mjs` (in batch 55) did not act in this run: its line "ended
under" stands 0 times in the output of the file alone and 0 times in the output of the other 243. MEASURED.

By the lead's note n3045 (6:26 PM MT, Dec 5) a green batch is not mailed: it is named in `report.md` on the
branch `agent/tools-report`.

Disk: the most used by test builds in the run was 604 MB, first at 8:14:25 PM MT (194 readings); free after
the run 6,440 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0
removed). Kept logs: `out/work/kept-runs/b75-ecc3bb8/run`.

Waiting for batch 76: by the `FOR THE BATCH:` lines read at 8:05 PM and 8:34 PM MT the look offers
`2ceb4d26` (and named it by mail at 8:33 PM MT), near `35d3da13` and far `3d8f8458`, none of which batch 75
holds; the walk's `1a044c66` waits for the lead's word on its key. The lines are read again before the batch
is laid. The creatures' longer legs and pose wait for the lead's word. Perform's line reads `none`.
