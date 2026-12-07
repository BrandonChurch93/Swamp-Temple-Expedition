# Batch 61 (n3045: the heads the builders' `report.md` files offer)

Written 5:03 AM MT, Dec 6, from the clock. Branch `agent/tools-batch61`. It stands on `667473e9`, the green head of batch
60 (its text is `parts/reports/batch-60.md`), which holds batches 59, 58, 57, 56, 55, 54, 53, 52, 51, 50, 49
and 48 whole.

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". Read by `git show origin/<branch>-report:report.md` at
3:43 AM, 4:06 AM and again at 4:08 AM MT, Dec 6, just before the lines began.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
60, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes: far's
`public/models/heart/stone/ferns-on-the-paving.glb`, 1,697,068 bytes). Each merged unedited, no clash.

1. near's `b641f58aeef1a2a25b2d7ec905766810a5510ba0` (`agent/scenes-near-logrun`, merge `dd7d4707`), over
   `aead008b`: the boardwalk's cut wood, its colour sheet darker and less orange, made again from the kept
   picture. Offered on its `report.md`; green by its four alone, 3:11:32 to 3:48:25 AM MT, every line 0,
   STATED there. It holds the tools' batch 58 and main `ce91ad78`.
2. far's `cf3a0863f0d00016ca715eaa9816234b6db96ab0` (`agent/scenes-far`, merge `6054ef17`), over `2ee46551`:
   the gate's roots over the temple top, take 5 (roots down the middle onto the lintel); the heart, take 23
   (the tree's roots on the bark, the fallen block whole before the passage wall). Offered on its
   `report.md`; green by its four alone, 3:06:11 to 3:38:00 AM MT (207 of 207 files, 2,244 passed), STATED
   there.
3. the engine's `0036e49880fef93f408bba600376e57e50065779` (`agent/core-state`, merge `8393d6ff`), over
   `99e3e94a`: what rides with the eyes keeps its outline through a turn (its commit `cdf41ff2`):
   `src/core/renderer.ts` (44 in, 10 out), 50 lines more in `tests/core/page.test.mjs`, and words in
   `src/core/REPORT.md`. Offered on its `report.md`: "the five ran alone on 86b70d5e under it and is green
   but for the hands' own two reds; over 86b70d5e lie words in src/core/REPORT.md and main's kit files
   alone" (STATED). Its line adds that each of its two commits of the page's code (`e088f5e3`, in batch 59,
   and `cdf41ff2`) can "be taken back alone" and that `c86ab9c6` is the head without them.

Not laid: the lines of look (`b76e0b79`), hero (`95340a18`) and the hands (`8e03bb0d`) offer heads that batch
60 holds. The walk's `c326fb3c` holds the key
`units.flooded.build.leavesM."flooded.roof-slabs-back-left-edge"` and waits for the lead's word
(`report.md`, ask 8). The creatures' and perform's lines read `none` (the creatures' longer legs and pose
wait for the lead's word, since they move the take; perform's `60d9f0c1` waits for the lead's addendum on
the disc, n3044). `hands.build.postHookBelowTopM` stands at 0.15 (n3044).

`origin/main` moved while the lines ran, from `485eec6d` to `68b18504` (six commits of the lead's: `kit/CLOCK.json` 8 in, 4 out, `kit/PROGRESS.md` 9 in, 2 out, the new `kit/addenda/016-the-stone-disc-in-the-layout.md`, 50 lines, and its line in `kit/addenda/README.md`; no other file). It is merged after the lines (merge `b46f54d9`); see the end.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `08daa516`): 90 stand-in, 255
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,334,132 bytes. Free on the disk before the run: 8,361
MB; no test build lay there.

## The five lines, as printed

The four ran once on `08daa516` (`08daa516ddc432a1cb625eca47de8fada479fb27`), alone, build first, 4:08:43 AM to 4:49:56 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 233 files
with it, 232 without it.

1. `npm run build`: exit 0. `✓ built in 3.76s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 232 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 26 min 34 s
   (4:08:48 AM to 4:35:22 AM MT). `Test Files 232 passed (232)`; `Tests 2458 passed | 1 expected fail (2459)`;
   `Duration 1593.49s (transform 7.87s, setup 0ms, import 165.64s, tests 2979.75s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 13 min 41 s
   (4:35:22 AM to 4:49:03 AM MT). `Test Files 1 passed (1)`; `Tests 71 passed (71)`;
   `Duration 820.28s (transform 1.14s, setup 0ms, import 1.61s, tests 818.33s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (4:49:56 AM to 5:02:27 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 55f816ab57ac7e49772d51a4cf05cf3b3eb868c4aab2dd9bfb87ccfa23ab4611`
   (batch 60: `c42d8ae3c07281d112c025375e971329dadaf2041224c3a9484a2712bdc93eae`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 232 files with two workers the least free was 2,213 MB at 4:15:06 AM MT (20 chrome processes, 6,367,060 kB together, the largest 1,272,248 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,901 MB at 4:46:24 AM MT (13 chrome processes, 6,340,984 kB together, the largest 3,110,584 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 232 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `667473e9`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch
60's green head, by `git diff --numstat 667473e9 HEAD`: none; `package.json` is unchanged.

The times of the slow tests in this run (seconds; beside them the run of batch 60, made the same way):

| Test | batch 61 | batch 60 |
|---|---|---|
| `tests/core/page.test.mjs` | 818.3 (alone) | 777.5 |
| `tests/hands/reading.test.mjs` | 415.0 | 409.0 |
| `src/perform/whole.test.ts` | 330.4 | 323.1 |
| `tests/tools/determinism.test.mjs` | 308.6 | 301.3 |
| `tests/creatures/whole-take.test.ts` | 255.6 | 254.5 |
| `tests/tools/preset.test.mjs` | 216.7 | 204.3 |
| `tests/tools/seq.test.mjs` | 208.1 | 210.4 |
| `tests/core/whole-take-draws.test.ts` | 118.9 | 117.3 |
| `tests/creatures/alligator-gives-way.test.ts` | 117.8 | 107.1 |
| `tests/hands/page.test.mjs` | 112.2 | 116.2 |
| `tests/hands/emulator.test.mjs` | 82.5 | 81.7 |
| `src/walk/walk.test.ts` | 55.3 | 56.9 |
| `tests/core/site.test.mjs` | 43.6 | 44.1 |
| `src/scenes/logrun/walk.test.ts` | 41.0 | 39.9 |

## Where it stands

GREEN: all five lines exit 0 on `08daa516`, once, alone. Nothing was taken out; the walk's `c326fb3c` was not
laid (above).

`tests/core/page.test.mjs` holds 71 tests in this run, where batch 60 had 70: the engine's `cdf41ff2` adds
one, and the file alone took 818.3 s where it took 777.5 s. The world's drawn sum differs from batch 60's, as
it does in every batch whose models change; the kept take is THE SAME. MEASURED.

`origin/main` moved under the batch while its lines ran: from `485eec6d` to `68b18504` (six commits of the
lead's, 4:18 AM to 4:34 AM MT: `kit/CLOCK.json` 8 in, 4 out; `kit/PROGRESS.md` 9 in, 2 out; the lead's
addendum `kit/addenda/016-the-stone-disc-in-the-layout.md`, new, 50 lines; its line in
`kit/addenda/README.md`; nothing else). It is merged over the lines' commit as `b46f54d9`. The thirteen test
files that read `kit/PROGRESS.md`, `kit/CLOCK.json` or the folder `kit` (found by code), and with them
`src/scenes/roots/roots.test.ts`, the one other test file whose code reads under `kit/addenda` (found by
code), ran again on `b46f54d9`, 5:03 AM MT: 14 of 14 files, 280 of 280 tests, exit 0. `npm run parts` on
`b46f54d9` leaves the register unchanged and its check reads 0. The other lines read no file under `kit/` and
are not run again. MEASURED.

Addendum 016 beside this batch, read by code: `world/layout.json` in the batch has the sha256
`1f699fd336d97f272fd7e03721def2e6fea1c7ebc5d73abc02c2c95f105f3961`, the one the addendum names as "now", and
`config/showcase.json`, `world.layout.sha256`, holds the same. The addendum's Part B names three more changes
of the config's words (`settled`, id `layout`: `point` and `from`; `world.stillOpenNote`) as the lead's, in
its own commit of the merge: this batch does not hold them and no one here wrote them. MEASURED.

The engine's change to `tests/core/page.test.mjs` (in batch 55) did not act in this run: its line "ended
under" stands 0 times in the output of the file alone and 0 times in the output of the other 232. MEASURED.

By the lead's note n3045 (6:26 PM MT, Dec 5) a green batch is not mailed: it is named in `report.md` on the
branch `agent/tools-report`.

Disk: the most used by test builds in the run was 598 MB at 4:37:27 AM MT (161 readings); free after the run
8,337 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0 removed). Kept
logs: `out/work/kept-runs/b61-08daa51/run`.

Waiting for batch 62, by the `FOR THE BATCH:` lines read at 4:42 AM MT (read again before it is laid): the
look's `11c928e3`, far's `24a9f27c` and the hands' `cf459aed`. The walk's `87f21111` holds the same key as
`64bb7fa7` and waits for the lead's word. The creatures' longer legs and pose wait for the lead's word.
Perform's line reads `none`: its `60d9f0c1` may enter a batch now that the lead's addendum on the disc is on
`main` (n3044), once its line offers a head.
