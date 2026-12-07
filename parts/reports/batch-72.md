# Batch 72 (n3045: the heads the builders' `report.md` files offer)

Written 5:18 PM MT, Dec 6, 2026, from the clock. Branch `agent/tools-batch72`. It stands on `5b13f8b6`, the green head of batch
71 (its text is `parts/reports/batch-71.md`), which holds batches 70, 69, 68, 67, 66, 65, 64, 63, 62, 61, 60,
59, 58, 57, 56, 55, 54, 53, 52, 51, 50, 49 and 48 whole, and `main` `73ca07dd` with the lead's addendum 016
on the stone disc.

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". Read by `git show origin/<branch>-report:report.md` at
3:36 PM, 4:12 PM and again at 4:14 PM MT, Dec 6, just before the lines began.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
71, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,204,364 bytes). Each merged unedited. What a head holds
and how its own four went are STATED by its builder.

1. hero's `f69711892b40b07cc8ef55d7563392c68716bc8f` (`agent/hero`, merge `568eec5b`), over `0bab74b7`: take
   25 with its look (the near left head's roots shaded from further off the stone, the shapes as in take
   24). Green by its four alone, 2:47:46 to 3:21:53 PM MT. Its ask 15 rides with it (`rootHollowReachM` 0.2
   where 0.035; taken by its own recommendation, n3045 point 2): laid as its line offers. `0bab74b7`, in
   batch 71, is the green head before it.
2. near's `69bb8578b2b76864d3e23578072b7102bed0eaa2` (`agent/scenes-near-logrun`, merge `5c988a9e`), over
   `fc6ef49d`: the gate's hanging moss drawn narrower, each tress to a point with a shorter twin
   (`public/models/gate/hanging-moss.glb` and its row of `public/models/gate/models.json`). Green by its
   four alone, 2:32:06 to 3:07:25 PM MT, all lines 0. One clash, in `parts/PARTS.json`, met as ruled: ours,
   then `npm run parts` again; `ASSETS.md` took its one line.
3. far's `018be84c673583782234d385518971f60b72c609` (`agent/scenes-far`, merge `2b43db30`), over `e9a11bb0`:
   the heart, take 35 (bark in the trunk's shape, thick roots that grip the altar, the paving in slabs).
   Green by its four alone, 2:57:45 to 3:29:24 PM MT.

Not laid: the walk's line offers `c02c9e3c` on the lead's yes alone; it holds the key
`units.flooded.build.leavesM."flooded.roof-slabs-back-left-edge"` and waits for the lead's word
(`report.md`, ask 8). The look's line offers `f84a0f9d` and the engine's `81cd2e8a`, which batch 71 holds;
the hands' line offers `56a8aba0`, which batch 69 holds. Near's newer head `3bf78143` (the boardwalk's take
117) and far's newer head `3ff7366f` (the hall of roots, take 48) were not offered when the lines began. The
creatures' and
perform's lines read `none` (the creatures' longer legs and pose wait for the lead's word, since they move
the take; perform's `60d9f0c1` may enter a batch now that the lead's addendum on the disc is on `main`,
n3044, once its line offers a head). No head with the boardwalk's take 112 is laid (`report.md`, ask 9).
`hands.build.postHookBelowTopM` stands at 0.15 (n3044).

`origin/main` stood at `73ca07dd` while the batch was laid and when the lines began; batch 71 holds it, so no merge of `main` was needed before the lines. Under the lines `main` moved to `9a9262f7` (`kit/CLOCK.json` 10 in, 6 out and `kit/PROGRESS.md` 23 in, 1 out, by `git diff --numstat 73ca07dd 9a9262f7`; nothing else); it was merged after the lines (`e14b8e6c`), and the thirteen test files that read those two files ran again on the merge: 13 of 13 files, 256 of 256 tests.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `a420b58f`): 90 stand-in, 255
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,204,364 bytes. Free on the disk before the run:
6,902 MB; no test build lay there.

## The five lines, as printed

The four ran once on `a420b58f` (`a420b58f0e24ede916a3007bd5ceecc24eb1c3f3`), alone, build first, 4:14:27 PM to 5:01:15 PM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 244 files
with it, 243 without it.

1. `npm run build`: exit 0. `✓ built in 3.35s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 243 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 30 min 33 s
   (4:14:31 PM to 4:45:04 PM MT). `Test Files 243 passed (243)`; `Tests 2525 passed | 1 expected fail (2526)`;
   `Duration 1832.09s (transform 8.10s, setup 0ms, import 171.80s, tests 3447.48s, environment 23ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 15 min 14 s
   (4:45:04 PM to 5:00:18 PM MT). `Test Files 1 passed (1)`; `Tests 74 passed (74)`;
   `Duration 913.91s (transform 1.15s, setup 0ms, import 1.62s, tests 911.97s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (5:01:15 PM to 5:17:18 PM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 37406dccf1370e22743cec20e2e3774637f16db56d3ed1fdc541669021f49b3d`
   (batch 71: `4eecd293175d62785428cdeb3b93eafb9a48af29fb095dd8c191e0243109ba55`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 243 files with two workers the least free was 2,183 MB at 4:19:09 PM MT (20 chrome processes, 6,413,516 kB together, the largest 1,310,140 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,733 MB at 4:56:28 PM MT (13 chrome processes, 6,487,400 kB together, the largest 3,270,944 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 243 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `5b13f8b6`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/`, `references/` and `sound/` and `package.json` that the
batch changes against batch 71's green head, by `git diff --numstat 5b13f8b6 HEAD`: none; `package.json` is
unchanged.

The times of the slow tests in this run (seconds; beside them the run of batch 71, made the same way):

| Test | batch 72 | batch 71 |
|---|---|---|
| `tests/core/page.test.mjs` | 912.0 (alone) | 937.2 |
| `tests/hands/reading.test.mjs` | 553.2 | 569.4 |
| `tests/tools/determinism.test.mjs` | 474.0 | 497.9 |
| `src/perform/whole.test.ts` | 333.5 | 322.7 |
| `tests/tools/seq.test.mjs` | 264.5 | 280.1 |
| `tests/creatures/whole-take.test.ts` | 255.9 | 275.6 |
| `tests/tools/preset.test.mjs` | 247.0 | 271.9 |
| `tests/hands/page.test.mjs` | 138.6 | 147.2 |
| `tests/core/whole-take-draws.test.ts` | 118.5 | 117.7 |
| `tests/creatures/alligator-gives-way.test.ts` | 111.0 | 126.3 |
| `tests/hands/emulator.test.mjs` | 100.6 | 111.5 |
| `src/walk/walk.test.ts` | 57.0 | 56.9 |
| `tests/core/site.test.mjs` | 44.0 | 44.5 |
| `src/walk/pass.test.ts` | 41.2 | 40.8 |

## Where it stands

GREEN: the five lines ran on `a420b58f0e24ede916a3007bd5ceecc24eb1c3f3` from 4:14:27 PM to 5:17:18 PM MT,
Dec 6, each with exit 0, and the tree stood unchanged after the four and after the fifth (`status: 0
changed`).

The test holds 244 files in this run, as in batch 71. 2,525 tests passed in the 243 where batch 71 had 2,524:
hero's `src/scenes/causeway/sample/head.test.ts` holds 39 tests where it held 38. `tests/core/page.test.mjs`
holds 74 tests, as in batch 71. The world's drawn sum differs from batch 71's, as it does in every batch
whose models or look change; the kept take is THE SAME. MEASURED.

To watch, as in batch 71: `tests/core/page.test.mjs`, alone, took 770 s in batch 62, 857 s in batch 63, 962 s
in batch 64, 929 s in batch 65, 922 s in batch 66, 1,056 s in batch 67, 1,012 s in batch 68, 1,085 s in batch
69, 948 s in batch 70, 939 s in batch 71 and 914 s in this run (74 tests; its slowest single test 141 s, of
the 364 s the file gives a test). The other 243 files took 1,832 s here, 1,923 s in batch 71. No test went
red by a time limit and none was run twice. The cause of the times is not measured by me: UNKNOWN. The times
are MEASURED.

`origin/main` moved under the batch, from `73ca07dd` to `9a9262f7`: `kit/CLOCK.json` and `kit/PROGRESS.md`
alone. It was merged after the lines (`e14b8e6c`); the thirteen test files that read those two files ran
again on the merge, 13 of 13 files and 256 of 256 tests green. The four have not run on the merge or on this
report's commit; over the lines' commit lie the two kit files and this report alone.

`main`'s `kit/PROGRESS.md` at `9a9262f7` (data) says of the lead's check of batch 55: "on the trial, one page
test timed out in each of two files (core: a look of a part, 728 s; hands: taken and put away, 240 s);
builders asked about 5:13 PM; not merged", and "batch 55's two failures are time-outs on the lead's machine
... so the machine may be the cause; UNKNOWN". In batch 55's own lines and in every batch since, on this
machine, both page files were green (`tests/core/page.test.mjs` alone with one worker, by n2750, ASK 3;
`tests/hands/page.test.mjs` among the others with two workers), and no test of either went red by a time
limit. MEASURED for the batches' runs. By n3030 C a red by a time limit alone that is green when run alone
counts as green.

The engine's change to `tests/core/page.test.mjs` (in batch 55) did not act in this run: its line "ended
under" stands 0 times in the output of the file alone and 0 times in the output of the other 243. MEASURED.

By the lead's note n3045 (6:26 PM MT, Dec 5) a green batch is not mailed: it is named in `report.md` on the
branch `agent/tools-report`.

Disk: the most used by test builds in the run was 699 MB, first at 4:45:12 PM MT (189 readings); free after
the run 6,808 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0
removed). Kept logs: `out/work/kept-runs/b72-a420b58/run`.

Waiting for batch 73, by the `FOR THE BATCH:` lines read at 4:49 PM MT (read again before it is laid): the
look's `2c776baf` (named by its mail of 4:23 PM MT too: one optional number, `airTint`, in a row of
`inside.shaftMistTimesByFire`); near's `3bf78143` (the boardwalk's take 117: the landing's seven posts,
worn); far's `3ff7366f` (the hall of roots, take 48); the engine's `101513a6` (words of its record alone);
the hands' `16d74ee4` (the idol's passes k125 and k126, hand takes 50 to 54), as a pair with the engine's
`fd3d85b3`, which the batches hold. The walk's `72d4764e` waits for the lead's word on its key. The
creatures' longer legs and pose wait for the lead's word. Perform's line reads `none`.
