# Batch 63 (n3045: the heads the builders' `report.md` files offer)

Written 7:05 AM MT, Dec 6, from the clock. Branch `agent/tools-batch63`. It stands on `e34a09b2`, the green head of batch
62 (its text is `parts/reports/batch-62.md`), which holds batches 61, 60, 59, 58, 57, 56, 55, 54, 53, 52, 51,
50, 49 and 48 whole, and `main` `51311284` with the lead's addendum 016 on the stone disc.

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". Read by `git show origin/<branch>-report:report.md` at
5:39 AM, 6:02 AM and again at 6:04 AM MT, Dec 6, just before the lines began.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
62, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes: far's
`public/models/gate/stone/roots-and-moss-over-the-tiers-of-the-temple-front.glb`, 5,079,540 bytes). Each
merged unedited, no clash.

1. near's `cc9176bf8eaf8e630dda9a8564902314abdce1e7` (`agent/scenes-near-logrun`, merge `d2e9a7d2`), over
   `6fc16559`: the boardwalk's end, take 110 (the two boards on end stand narrow, tall, leaning left; two
   boards lie askew on the end). Offered on its `report.md`; green by its four alone, 5:07:08 to 5:43:27 AM
   MT, every line 0, STATED there.
2. far's `f2ddca6d6c509f5c594adc175c06796a39374ac0` (`agent/scenes-far`, merge `878487e0`), over `24a9f27c`:
   the gate's growth, takes 26 and 27 (the great root bows out from the right jamb, thinner; six thin roots
   more down the left jamb); the roots over the temple top, takes 7 and 8; the heart, take 25 (the roots
   round the idol lean, cross and wear the cracked grey bark). It holds `3107a8e0`. Offered on its
   `report.md`; green by its four alone, 5:25:52 to 5:57:50 AM MT (207 of 207 files, 2,244 passed), STATED
   there.

Not laid: the lines of the engine (`0036e498`), the hands (`cf459aed`), hero (`030444e9`) and look
(`11c928e3`) offer heads that batch 62 holds. The walk's `87f21111` holds the key
`units.flooded.build.leavesM."flooded.roof-slabs-back-left-edge"` and waits for the lead's word
(`report.md`, ask 8). The creatures' and perform's lines read `none` (the creatures' longer legs and pose
wait for the lead's word, since they move the take; perform's `60d9f0c1` may enter a batch now that the
lead's addendum on the disc is on `main`, n3044, once its line offers a head).
`hands.build.postHookBelowTopM` stands at 0.15 (n3044).

`origin/main` moved while the lines ran: from `51311284` (which the lines' head holds) to `00edd53d`, by `kit/CLOCK.json` and `kit/PROGRESS.md` alone (`git diff --numstat 51311284 origin/main`). It is merged after the lines (merge `4e0058fc`); see Where it stands.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `544c1187`): 90 stand-in, 255
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,334,132 bytes. Free on the disk before the run: 8,214
MB; no test build lay there.

## The five lines, as printed

The four ran once on `544c1187` (`544c1187ee5e5a4a02cccb3ad08a483fb70eb3e0`), alone, build first, 6:04:58 AM to 6:50:21 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 234 files
with it, 233 without it.

1. `npm run build`: exit 0. `✓ built in 3.95s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 233 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 30 min 2 s
   (6:05:03 AM to 6:35:05 AM MT). `Test Files 233 passed (233)`; `Tests 2471 passed | 1 expected fail (2472)`;
   `Duration 1801.71s (transform 8.11s, setup 0ms, import 175.13s, tests 3383.93s, environment 23ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 14 min 19 s
   (6:35:05 AM to 6:49:24 AM MT). `Test Files 1 passed (1)`; `Tests 71 passed (71)`;
   `Duration 858.47s (transform 1.23s, setup 0ms, import 1.68s, tests 856.47s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (6:50:21 AM to 7:04:33 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 3b35bf55d8f0f44ec74622bee4586da642a4c13a86b06c7c75b58e91c19809a3`
   (batch 62: `d466453e23d0629136c43c5029e7b9d44f2f59bbbbfcd5a52f9cdcdddce40b5d`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 233 files with two workers the least free was 2,306 MB at 6:10:31 AM MT (20 chrome processes, 6,358,448 kB together, the largest 1,280,660 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,834 MB at 6:46:08 AM MT (13 chrome processes, 6,429,444 kB together, the largest 3,203,496 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 233 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `e34a09b2`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch
62's green head, by `git diff --numstat e34a09b2 HEAD`: none; `package.json` is unchanged.

The times of the slow tests in this run (seconds; beside them the run of batch 62, made the same way):

| Test | batch 63 | batch 62 |
|---|---|---|
| `tests/core/page.test.mjs` | 856.5 (alone) | 769.9 |
| `tests/hands/reading.test.mjs` | 521.0 | 481.2 |
| `tests/tools/determinism.test.mjs` | 449.4 | 364.7 |
| `src/perform/whole.test.ts` | 330.4 | 338.0 |
| `tests/creatures/whole-take.test.ts` | 274.8 | 264.3 |
| `tests/tools/preset.test.mjs` | 252.8 | 232.6 |
| `tests/tools/seq.test.mjs` | 252.1 | 239.4 |
| `tests/hands/page.test.mjs` | 126.2 | 141.4 |
| `tests/creatures/alligator-gives-way.test.ts` | 121.7 | 114.5 |
| `tests/core/whole-take-draws.test.ts` | 117.8 | 119.2 |
| `tests/hands/emulator.test.mjs` | 93.8 | 95.6 |
| `src/walk/walk.test.ts` | 56.3 | 55.0 |
| `tests/core/site.test.mjs` | 43.4 | 44.1 |
| `src/walk/pass.test.ts` | 40.8 | 40.8 |

## Where it stands

GREEN: the five lines ran on `544c1187ee5e5a4a02cccb3ad08a483fb70eb3e0` from 6:04:58 AM to 7:04:33 AM MT, Dec
6, each with exit 0, and the tree stood unchanged after the four and after the fifth (`status: 0 changed`).

The test holds 234 files in this run, as in batch 62 (233 with two workers and `tests/core/page.test.mjs`
alone after them). The 233 took 1,802 s where batch 62's took 1,710 s, and the file alone 858 s where batch
62's took 772 s: the machine was slower in this run, no line went red by a time limit and none was run
again. The world's drawn sum differs from batch 62's, as it does in every batch whose models change; the
kept take is THE SAME. MEASURED.

`origin/main` moved under the batch while its lines ran: from `51311284` to `00edd53d` (four commits of the
lead's, 6:35 AM to 7:03 AM MT by their messages: `kit/CLOCK.json` 10 in, 6 out and `kit/PROGRESS.md` 9 in, 1
out; nothing else). It is merged over the lines' commit as `4e0058fc`. The thirteen test files that read a
file under `kit/` (found by code) ran again on `4e0058fc`, 7:05 AM MT: 13 of 13 files, 256 of 256 tests,
exit 0. The other lines read no file under `kit/` and are not run again. MEASURED.

The engine's change to `tests/core/page.test.mjs` (in batch 55) did not act in this run: its line "ended
under" stands 0 times in the output of the file alone and 0 times in the output of the other 233. MEASURED.

By the lead's note n3045 (6:26 PM MT, Dec 5) a green batch is not mailed: it is named in `report.md` on the
branch `agent/tools-report`.

Disk: the most used by test builds in the run was 599 MB at 6:46:44 AM MT (179 readings); free after the run
8,186 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0 removed). Kept
logs: `out/work/kept-runs/b63-544c118/run`.

Waiting for batch 64, by the `FOR THE BATCH:` lines read at 6:34 AM MT (read again before it is laid): the
engine's `baeefd56` (its third commit `b84917a4`), the hands' `f9d31f41` and the look's `e03775b3` (its
`config/look.json` 15 in, 7 out). The walk's `6c1a792f` waits for the lead's word on its key. The creatures'
longer legs and pose wait for the lead's word. Perform's line reads `none`.
