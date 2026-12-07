# Batch 59 (n3045: the heads the builders' `report.md` files offer)

Written 3:09 AM MT, Dec 6, from the clock. Branch `agent/tools-batch59`. It stands on `41629f6f`, the green head of batch
58 (its text is `parts/reports/batch-58.md`), which holds batches 57, 56, 55, 54, 53, 52, 51, 50, 49 and 48
whole.

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". Read by `git show origin/<branch>-report:report.md` at
2:12 AM and again at 2:14 AM MT, Dec 6, just before the lines began.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
58, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes: far's
`public/models/gate/stone/roots-and-moss-over-the-tiers-of-the-temple-front.glb`, 4,317,108 bytes). Each
merged unedited, no clash.

1. near's `15eaccbb99b3702903c7b384cb6bf69d0fc95062` (`agent/scenes-near-logrun`, merge `fcc1beae`), over
   `0ce499a6`: the log run's stone, take 13 (the carved rings smaller and in pairs where the picture has
   them; the fungi darker by their masks). Offered on its `report.md`; green by its four alone, 1:50 AM MT,
   every line 0, STATED there.
2. far's `f0e8dc899e31efd25bfd916656a8d291ad9f7efa` (`agent/scenes-far`, merge `89771885`), over `2d82679e`:
   the gate's growth, take 24 (roots that swell and thin along their way, the jambs' roots thinner toward
   their feet, two more thin roots over the left tiers, the roots over the temple top remade); the heart's
   ferns, take 22; the hall's roots, take 46 (thick roots wound of three and four cords, thick hanging roots
   ending in tails). Offered on its `report.md`; green by its four alone, 1:35:12 to 2:07:35 AM MT (207 of
   207 files, 2,244 passed), STATED there. It holds `6b0dbc1d`, green by its own four, STATED.
3. the engine's `99e3e94aba9fe6f9aebc149935d3a6c41a8052a4` (`agent/core-state`, merge `21d1a9d5`), over
   `c86ab9c6`: a visitor's page gathers its frames in the flat view (its commit `e088f5e3`): six files,
   `src/core/renderer.ts` (177 in, 9 out), `src/core/sampler.ts` and its test,
   `src/capture/interface.ts`, `src/core/REPORT.md`, and 50 lines more in `tests/core/page.test.mjs`. Offered
   on its `report.md`: "the five ran alone on e2fe37c8 under it and is green but for the hands' own two reds;
   over e2fe37c8 lie words in src/core/REPORT.md and main's kit files alone" (STATED). Its line adds that
   `e088f5e3` is "one commit that can be taken back alone" and that `c86ab9c6`, in batches 57 and 58, is the
   head without it, "should that not be wanted".

Not laid: the lines of look (`95d1f170`), hero (`7b257b86`) and the hands (`965c75b6`) offer heads that batch
58 holds. The walk's `64bb7fa7` waits for the lead's word on its key
(`units.flooded.build.leavesM."flooded.roof-slabs-back-left-edge"`; `report.md`, ask 8). The creatures' and
perform's lines read `none` (the creatures' longer legs and pose wait for the lead's word, since they move
the take; perform's `60d9f0c1` waits for the lead's addendum on the disc, n3044).
`hands.build.postHookBelowTopM` stands at 0.15 (n3044).

`origin/main` moved while the lines ran, from `b4389880` to `ce91ad78` (one commit: `kit/PROGRESS.md`, 2 lines in, 1 out, and no other file). It is merged after the lines (merge `076865f5`); see the end.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `239620d7`): 90 stand-in, 255
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,334,132 bytes. Free on the disk before the run: 7,829
MB; no test build lay there.

## The five lines, as printed

The four ran once on `239620d7` (`239620d72395f6358f43893a74fd6a198c96c692`), alone, build first, 2:14:55 AM to 2:56:45 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 233 files
with it, 232 without it.

1. `npm run build`: exit 0. `✓ built in 3.83s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 232 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 27 min 24 s
   (2:15:00 AM to 2:42:24 AM MT). `Test Files 232 passed (232)`; `Tests 2453 passed | 1 expected fail (2454)`;
   `Duration 1643.70s (transform 7.99s, setup 0ms, import 172.80s, tests 3071.11s, environment 23ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 13 min 25 s
   (2:42:24 AM to 2:55:49 AM MT). `Test Files 1 passed (1)`; `Tests 70 passed (70)`;
   `Duration 804.63s (transform 1.21s, setup 0ms, import 1.71s, tests 802.65s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (2:56:45 AM to 3:09:16 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash ffa7e8d6ed77b31095b26f7ca10939a21cca9f077cb885c2e4a1ece938a2c929`
   (batch 58: `3d16844a60d04fb9887e20c5e299101a834ff41f5271e311cc6a1e3b5dfe7325`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 232 files with two workers the least free was 967 MB at 2:33:00 AM MT (22 chrome processes, 7,542,316 kB together, the largest 2,149,224 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,870 MB at 2:53:04 AM MT (13 chrome processes, 6,382,468 kB together, the largest 3,134,124 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 232 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `41629f6f`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch
58's green head, by `git diff --numstat 41629f6f HEAD`: none; `package.json` is unchanged.

The times of the slow tests in this run (seconds; beside them the run of batch 58, made the same way):

| Test | batch 59 | batch 58 |
|---|---|---|
| `tests/core/page.test.mjs` | 802.6 (alone) | 684.8 |
| `tests/hands/reading.test.mjs` | 419.2 | 408.4 |
| `src/perform/whole.test.ts` | 351.1 | 330.5 |
| `tests/tools/determinism.test.mjs` | 308.5 | 289.3 |
| `tests/creatures/whole-take.test.ts` | 263.7 | 249.9 |
| `tests/tools/preset.test.mjs` | 219.0 | 202.7 |
| `tests/tools/seq.test.mjs` | 207.8 | 205.7 |
| `tests/hands/page.test.mjs` | 130.5 | 107.5 |
| `tests/creatures/alligator-gives-way.test.ts` | 118.7 | 116.5 |
| `tests/core/whole-take-draws.test.ts` | 115.2 | 114.5 |
| `tests/hands/emulator.test.mjs` | 91.1 | 81.1 |
| `src/walk/walk.test.ts` | 58.7 | 55.6 |
| `tests/core/site.test.mjs` | 48.0 | 43.6 |
| `src/walk/pass.test.ts` | 42.3 | 39.9 |

## Where it stands

GREEN: all five lines exit 0 on `239620d7`, once, alone. Nothing was taken out; the walk's `64bb7fa7` was not
laid (above).

`tests/core/page.test.mjs` holds 70 tests in this run, where batch 58 had 69: the engine's `e088f5e3` adds
one, and the file alone took 802.6 s where it took 684.8 s. The world's drawn sum differs from batch 58's, as
it does in every batch whose models change; the kept take is THE SAME. MEASURED.

`origin/main` moved under the batch while its lines ran: from `b4389880` to `ce91ad78` (one commit of the
lead's: `kit/PROGRESS.md` 2 in, 1 out; nothing else). It is merged over the lines' commit as `076865f5`. The
thirteen test files that read a file under `kit/` (found by code) ran again on `076865f5`, 3:09 AM MT: 13 of
13 files, 256 of 256 tests, exit 0. The other lines read no file under `kit/` and are not run again.
MEASURED.

The engine's change to `tests/core/page.test.mjs` (in batch 55) did not act in this run: its line "ended
under" stands 0 times in the output of the file alone and 0 times in the output of the other 232. MEASURED.

By the lead's note n3045 (6:26 PM MT, Dec 5) a green batch is not mailed: it is named in `report.md` on the
branch `agent/tools-report`.

Disk: the most used by test builds in the run was 600 MB at 2:32:18 AM MT (163 readings); free after the run
8,467 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0 removed). Kept
logs: `out/work/kept-runs/b59-239620d/run`.

Waiting for batch 60, by the `FOR THE BATCH:` lines read at 3:09 AM MT (read again before it is laid): the
hands' `8e03bb0d` (its pair, the engine's `fd3d85b3`, is in this batch already), hero's `95340a18`, look's
`b76e0b79`, near's `aead008b` and far's `2ee46551`. The walk's `c326fb3c` holds the same key as `64bb7fa7`
and waits for the lead's word. The creatures' longer legs and pose wait for the lead's word; perform's
`60d9f0c1` enters a batch only after the lead's addendum on the disc (n3044).
