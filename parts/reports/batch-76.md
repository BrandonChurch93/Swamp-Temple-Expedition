# Batch 76 (n3045: the heads the builders' `report.md` files offer)

Written 9:58 PM MT, Dec 6, 2026, from the clock. Branch `agent/tools-batch76`. It stands on `1c924130`, the green head of batch
75 (its text is `parts/reports/batch-75.md`), which holds batches 74, 73, 72, 71, 70, 69, 68, 67, 66, 65, 64,
63, 62, 61, 60, 59, 58, 57, 56, 55, 54, 53, 52, 51, 50, 49 and 48 whole, and `main` `eaa184dc` with the
lead's addendum 016 on the stone disc.

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". Read by `git show origin/<branch>-report:report.md` at
8:05 PM, 8:34 PM and 8:48 PM, and again at 8:50 PM MT, Dec 6, just before the lines began.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
75, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes:
`public/models/gate/stone/roots-and-moss-over-the-tiers-of-the-temple-front.glb`, 8,737,028 bytes). Each
merged unedited, with no clash. What a head holds and how its own four went are STATED by its builder.

1. the look's `2ceb4d26f12af8f6bc55072e046296b4f23d9d2f` (`agent/look`, merge `a633d50e`), over `94fcfd57`:
   the heart's rays fan from one place and are fewer; small ripples on a room's water and the rim of its lit
   pool; deep in a hollow a face keeps a share of its mirrored and its soft light; the hall's far end lit
   wider. Code of the look's own (`src/world/surfaces.ts`, `pool.ts`, `look.ts`), numbers of
   `config/look.json` and tests (new `tests/world/hollow.test.ts`). Named by its mail of 8:33 PM MT and by
   its line. Green by its four alone, 7:58:40 to 8:32:51 PM MT.
2. hero's `258c809374dbcaf9848bd0acf33e984653509bd8` (`agent/hero`, merge `d66b5624`), over `39c42011`: the
   fallen heads, take 29 (the left head's block round seen from above, narrower toward chin and crown) and
   take 30 (the right head's, narrower and shallower toward the chin). Its asks 19 and 20 ride with it, by
   its own recommendation (n3045, point 2); `9ea77339` is the green head before ask 20 and `39c42011`, which
   batch 75 holds, the one before ask 19. Green by its four alone, 8:12:24 to 8:44:49 PM MT.
3. near's `b34ff3a9400c4bba5f61ca77eb1c2ddb2e3e3132` (`agent/scenes-near-logrun`, merge `c912650e`), over
   `b77f1941`: the boardwalk's take 119 (the crossing's hanging moss behind the left bough) and the log
   run's stone, take 16 (the bracket fungi thin, in layers). Green by its four alone, 8:03:04 to 8:39:25 PM
   MT.
4. far's `3d8f8458beedf3d28c6b2377a66f25cb19cf10d3` (`agent/scenes-far`, merge `456b0b5e`), over `d00bfbfd`:
   the heart, takes 39 and 40 (the stone at the frame's left fluted); the gate's growth, take 44 (the right
   jamb's root parts higher and wider, the right tiers show more stone); the roots over the temple top, take
   19. Green by its four alone, 7:28:54 to 8:00:39 PM MT.
5. the engine's `6debb7b1842e85bdf4cbac3bce1558abf81d41a0` (`agent/core-state`, merge `560f8fe4`), over
   `681548c3`: one commit that changes the page's code, `44abbe25` (a graphics context lost and given back
   between two frames is counted; `src/core/renderer.ts`, `src/capture/interface.ts`; two new tests in the
   part `faults` of `tests/core/page.test.mjs`), and words. Its line says the commit is to be taken back
   alone if it is not wanted, and that its five ran alone on `0ee186c3`, 7:44 to 8:25 PM MT, green but for
   the hands' own two reds.
6. the hands' `1a25689026421058205c7cbf60e7d0fdfdf760a1` (`agent/hands`, merge `d7b2ca76`), over `ccc0517c`:
   `ac99320e` (`tests/hands/page.test.mjs` with one fresh page where the machine loses the graphics context
   under the session; the lead's trial `2a143784` holds it, by `main`'s `kit/PROGRESS.md`, data) and hand
   takes 59 to 63. Its line says its last four ran on `88d0ee95` and that the hands' tests, the take's run,
   tsc and the build were green after each commit since. Laid as a pair with the engine's `fd3d85b3`, which
   the batches hold since batch 51.

Not laid: the walk's line offers `1a044c66` on the lead's yes alone; it holds the key
`units.flooded.build.leavesM."flooded.roof-slabs-back-left-edge"` and waits for the lead's word
(`report.md`, ask 8). The creatures' and perform's lines read `none` (the creatures' longer legs and pose
wait for the lead's word, since they move the take; perform's `60d9f0c1` may enter a batch now that the
lead's addendum on the disc is on `main`, n3044, once its line offers a head). No head with the boardwalk's
take 112 is laid (`report.md`, ask 9). `hands.build.postHookBelowTopM` stands at 0.15 (n3044).

`origin/main` stood at `eaa184dc` while the batch was laid and when the lines began; batch 75 holds it, so no merge of `main` was needed before the lines. Under the lines `main` moved to `efad1841` (`kit/CLOCK.json` 8 in, 4 out and `kit/PROGRESS.md` 10 in, 3 out, by `git diff --numstat eaa184dc efad1841`; nothing else); it was merged after the lines (`3746024b`), and the thirteen test files that read those two files ran again on the merge: 13 of 13 files, 256 of 256 tests.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `9acdc36c`): 90 stand-in, 255
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,204,364 bytes. Free on the disk before the run:
6,390 MB; no test build lay there.

## The five lines, as printed

The four ran once on `9acdc36c` (`9acdc36c8002533b9af8a17d1dffdcb99a4f8c2a`), alone, build first, 8:50:51 PM to 9:41:11 PM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 245 files
with it, 244 without it.

1. `npm run build`: exit 0. `✓ built in 3.81s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 244 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 32 min 0 s
   (8:50:55 PM to 9:22:55 PM MT). `Test Files 244 passed (244)`; `Tests 2536 passed | 1 expected fail (2537)`;
   `Duration 1918.98s (transform 8.18s, setup 0ms, import 177.68s, tests 3613.43s, environment 24ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 17 min 18 s
   (9:22:55 PM to 9:40:13 PM MT). `Test Files 1 passed (1)`; `Tests 76 passed (76)`;
   `Duration 1036.92s (transform 1.34s, setup 0ms, import 1.78s, tests 1034.85s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (9:41:11 PM to 9:57:45 PM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 1b0046c8b2fb6a6f068d250d65334b5fd8030cae2e36f5491c105d93eeab100d`
   (batch 75: `0ae21168c7161edb21bea7a776ca6f0b91c00ea2a2f5b1a910f26cf35d25a09d`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 244 files with two workers the least free was 2,217 MB at 8:55:43 PM MT (20 chrome processes, 6,426,496 kB together, the largest 1,311,928 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,813 MB at 9:36:02 PM MT (13 chrome processes, 6,430,400 kB together, the largest 3,253,564 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 244 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `1c924130`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch
75's green head, by `git diff --numstat 1c924130 HEAD`: `config/look.json` 23 in, 7 out, the look's own
(n3043: "`config/look.json`, the look builder"); nothing else; `package.json` is unchanged. Its keys, by code
(14 added, none gone, 6 changed, the notes counted). Added, each with its note:
`inside.shaftFromMByFire."Open sky over the heart".fromM` 12;
`inside.shaftSplitByFire."Open sky over the heart".spread01` 1; `water.roomRippleSlope` 0.12;
`water.roomRippleShiftM` 0.06; `surfaces.hollowMirror01` 0.1; `surfaces.hollowSoft01` 0.8;
`surfaces.hollowDeep01` 0.3. Changed, each with its note:
`inside.shaftFromMByFire."Hole in the roof above the webs".fromM` 1 to 0.75;
`inside.shaftMistTimesByFire."Open sky over the heart".times` 4.5 to 12;
`inside.shaftSplitByFire."Open sky over the heart".crossPassM` 0.55 to 0.3.

The times of the slow tests in this run (seconds; beside them the run of batch 75, made the same way):

| Test | batch 76 | batch 75 |
|---|---|---|
| `tests/core/page.test.mjs` | 1034.8 (alone) | 943.4 |
| `tests/hands/reading.test.mjs` | 563.1 | 556.0 |
| `tests/tools/determinism.test.mjs` | 489.5 | 488.4 |
| `src/perform/whole.test.ts` | 312.2 | 326.5 |
| `tests/tools/preset.test.mjs` | 302.7 | 255.2 |
| `tests/tools/seq.test.mjs` | 290.2 | 261.4 |
| `tests/creatures/whole-take.test.ts` | 261.3 | 266.2 |
| `tests/hands/page.test.mjs` | 163.8 | 144.2 |
| `tests/creatures/alligator-gives-way.test.ts` | 131.7 | 117.6 |
| `tests/core/whole-take-draws.test.ts` | 119.0 | 121.1 |
| `tests/hands/emulator.test.mjs` | 108.2 | 101.2 |
| `src/walk/walk.test.ts` | 59.5 | 58.4 |
| `tests/core/site.test.mjs` | 45.7 | 46.1 |
| `src/walk/pass.test.ts` | 42.2 | 42.3 |

## Where it stands

GREEN: the five lines ran on `9acdc36c8002533b9af8a17d1dffdcb99a4f8c2a` from 8:50:51 PM to 9:57:45 PM MT,
Dec 6, each with exit 0, and the tree stood unchanged after the four and after the fifth (`status: 0
changed`).

The test holds 245 files in this run where batch 75 held 244: the look's `tests/world/hollow.test.ts` is new
(3 tests). 2,536 tests passed in the 244 where batch 75 had 2,530 in 243: beside the new file, hero's
`src/scenes/causeway/sample/fallen.test.ts` holds 17 tests where it held 16, and the look's
`tests/world/pool.test.ts` 19 where 17. `tests/core/page.test.mjs` holds 76 tests where 74: the engine's two
new tests in its part `faults`. The world's drawn sum differs from batch 75's, as it does in every batch
whose models or look change; the kept take is THE SAME. MEASURED.

To watch: `tests/core/page.test.mjs`, alone, took 770 s in batch 62, 857 s in batch 63, 962 s in batch 64,
929 s in batch 65, 922 s in batch 66, 1,056 s in batch 67, 1,012 s in batch 68, 1,085 s in batch 69, 948 s
in batch 70, 939 s in batch 71, 914 s in batch 72, 929 s in batch 73, 1,131 s in batch 74, 945 s in batch 75
and 1,037 s in this run (76 tests; its slowest single test 152 s, of the 364 s the file gives a test for
each page it opens). The two tests named in the reports of batches 74 and 75 wander from run to run with no
change of their file: "autopilot plays a take that is packed with gzip: told by its bytes, under its own
name" took 14 s, 153 s, 14 s and now 61 s in batches 73 to 76; "autopilot with a file of the site that
cannot be played, a packed file cut short or a ..." 10 s, 63 s, 10 s and 19 s. The cause is UNKNOWN. The
other 244 files took 1,919 s here, 1,863 s in batch 75. No test went red by a time limit and none was run
twice. The times are MEASURED.

`origin/main` moved under the batch, from `eaa184dc` to `efad1841`: `kit/CLOCK.json` and `kit/PROGRESS.md`
alone. It was merged after the lines (`3746024b`); the thirteen test files that read those two files ran
again on the merge, 13 of 13 files and 256 of 256 tests green. The four have not run on the merge or on this
report's commit; over the lines' commit lie the two kit files and this report alone. Before the push `main`
moved once more, to `bc7cad51`, in the same two files alone (`git diff --numstat efad1841 bc7cad51`); it was
merged too (`b8f0b4d9`), and the thirteen files ran again: 13 of 13 files, 256 of 256 tests.

`main`'s `kit/PROGRESS.md` at `efad1841` (data) says of the lead's trial: "trial `2a143784` (main, batch 74,
hands' head, addendum 016's config): build and hands' page test green; core page test overran once, runs
again in ten parts (Running jobs); merge when all pass." Beside it, MEASURED in this run on this machine,
which holds the hands' `ac99320e` (the page test the trial holds) under `1a256890`:
`tests/hands/page.test.mjs` (among the others, two workers) 3 tests of 3, the file in 164 s; "are taken and
put away in the headset emulator" 85 s of its 600 s. `tests/core/page.test.mjs` (the engine's `6debb7b1`;
alone, one worker, no part named, so the whole file) 76 of 76 in 1,037 s; "on the site as it ships, a look
is of the part it is given" 138 s.

The engine's change to `tests/core/page.test.mjs` (in batch 55) did not act in this run: its line "ended
under" stands 0 times in the output of the file alone and 0 times in the output of the other 244. MEASURED.

By the lead's note n3045 (6:26 PM MT, Dec 5) a green batch is not mailed: it is named in `report.md` on the
branch `agent/tools-report`.

Disk: the most used by test builds in the run was 605 MB, first at 9:23:15 PM MT (201 readings); free after
the run 6,323 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0
removed). Kept logs: `out/work/kept-runs/b76-9acdc36/run`.

Waiting for batch 77: by the `FOR THE BATCH:` lines read at 9:13 PM MT far offers `15946f27`, which batch 76
does not hold; the walk's `1a044c66` waits for the lead's word on its key. The lines are read again before
the batch is laid. The creatures' longer legs and pose wait for the lead's word. Perform's line reads
`none`.
