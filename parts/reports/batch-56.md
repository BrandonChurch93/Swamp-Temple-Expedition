# Batch 56 (n3045: the heads the builders' `report.md` files offer)

Written 12:21 AM MT, Dec 6, from the clock. Branch `agent/tools-batch56`. It stands on `129f7d09`, the green head of batch
55 (its text is `parts/reports/batch-55.md`), which holds batches 54, 53, 52, 51, 50, 49 and 48 whole.

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". Read by `git show origin/<branch>-report:report.md` at
11:26 PM and again at 11:28 PM MT, just before the lines began.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
55, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes: far's
`public/models/gate/stone/roots-and-moss-over-the-tiers-of-the-temple-front.glb`, 3,580,956 bytes). Each
merged unedited.

1. look `68864b8d321a0299165b237e598bb2a70d28161c` (`agent/look`, merge `56dbd6fa`, clean), over `1c57ded2`:
   the grain of running water laid by the maker's flow coordinates, the torrents' streaks down the fall and
   their foam torn along the flow; a room's water from the tick's picture, the eye under a room's water, the
   murk of a room's water, the top of a room's water seen from under it. Offered on its `report.md`, "with
   the far builder's take 13 of the torrents ... beside it", which batch 55 holds; green by its four run
   alone, 10:01:00 to 10:32:55 PM MT (201 files, 2,234 passed), STATED there and in its mail of 10:34 PM MT
   (data).
2. hero's `d43fdebaafd821d42b0718066650b69b4c5f47f3` (`agent/hero`, merge `2c879668`, clean), over
   `12ca4a58`: the causeway's steps, side walls, wings and kerbs in their third form; the causeway's stone
   baked anew, hidden stone plain, the paved way at three tiers. Offered on its `report.md`; green by its
   four alone, 10:00:19 to 10:33:32 PM MT (213 of 213 files, 2,264 passed), STATED there.
3. near's `8755220f7828f7e352e928709ed0f059e052c08b` (`agent/scenes-near-logrun`, merge `eb9969e3`, clean),
   over `da652fd6`: the log run's stone, takes 8 and 9 (bracket fungi and rootlets; the two walls in the
   look's row `log-run-wall-stone`); it holds the tools' batch 53 merged unedited. Offered on its `report.md`
   at 11:26 PM MT; green by its four, 10:34 PM MT, STATED there.
4. far's `5749dc176dbb8505e99c49776581f79c57a6e008` (`agent/scenes-far`, merge `61e523b9`, clean), over
   `b2618a04`: the gate's leaves on the lintel, hung vines take 11; fewer roots before the right tiers, take
   21; the roots over the temple top with rounded tangents. Offered on its `report.md` at 11:26 PM MT; green
   by its four, STATED there.
5. walk `4c50f69f0f14bebcd98e66875b616e2ed966a748` (`agent/walk-rooms`, merge `2a81a243`), over `658c58b9`:
   the side room's take 23, the flooded room's take 19, the page's stills of both. Offered on its
   `report.md`; green by its four, 9:07 to 9:50 PM MT (208 of 208 files, 2,241 passed), STATED there. One
   clash: `ASSETS.md`, mended as n2680, point 1, has it (2 lines more).

The register was written (commit `c80fec93`) and the branch pushed. The lines read once more at 11:28 PM MT,
before the batch's lines began, named two newer green heads; by n3043 ("A newer green head named to you
before a laying's lines begin goes in") they went in, after the walk's, which is the one place where the
order is not batch 40's:

6. near's `dae4604021807e7502443340e544e7f0a9711689` (merge `3a0a18a9`, clean), over `8755220f`: the log
   run's stone, take 10 (roots that climb the left wall, a fallen branch at its foot). Green by its four,
   11:26 PM MT, STATED on its `report.md`.
7. far's `4a288736f6cd9fe84cf0b3a8c8ce191eaee23416` (merge `d975d3da`, clean), over `5749dc17`: the gate's
   great root with a fanned foot, take 22, and longer ferns on the tiers; the heart's tree roots, take 20,
   wall reliefs, take 7, and wall roots, take 6. Green by its four, 10:53:54 to 11:27:08 PM MT (207 of 207
   files), STATED on its `report.md`.

Not laid: the lines of the engine (`92d84ad2`) and the hands (`2dcf596a`) offer heads that batch 55 holds;
the creatures' and perform's read `none` (the creatures' longer legs and pose wait for the lead's word, since
they move the take; perform's `60d9f0c1` waits for the lead's addendum on the disc, n3044). The hands'
`318fb29a` and the walk's `cf920d59` are named on their reports as not offered yet.
`hands.build.postHookBelowTopM` stands at 0.15 (n3044).

`origin/main` did not move while the batch was laid: it stood at `5c790972` at the fetch of 11:29 PM MT, which the batch holds.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `241bcc30`): 90 stand-in, 252
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,334,132 bytes. Free on the disk before the run: 8,147
MB; no test build lay there.

## The five lines, as printed

The four ran once on `241bcc30` (`241bcc30ce01ed6a61b5c47dd8c7b53907f0fe58`), alone, build first, 11:30:07 PM to 12:08:47 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 233 files
with it, 232 without it.

1. `npm run build`: exit 0. `✓ built in 2.96s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 232 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 25 min 20 s
   (11:30:11 PM to 11:55:31 PM MT). `Test Files 232 passed (232)`; `Tests 2437 passed | 1 expected fail (2438)`;
   `Duration 1519.74s (transform 7.35s, setup 0ms, import 164.09s, tests 2834.10s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 12 min 21 s
   (11:55:31 PM to 12:07:52 AM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 740.38s (transform 1.13s, setup 0ms, import 1.61s, tests 738.48s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (12:08:47 AM to 12:21:06 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash e1c2c4e70b2ab8f697f591540fbd512242eca203e4f64b95d29db1b2a790e5ff`
   (batch 55: `acd67b5f0e60fd08ec1f03fe8748b5c06d28867521bd0f5bae0e53b3e81fd607`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 232 files with two workers the least free was 1,988 MB at 11:44:12 PM MT (22 chrome processes, 6,815,288 kB together, the largest 1,272,848 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,886 MB at 12:05:15 AM MT (13 chrome processes, 6,319,576 kB together, the largest 3,075,044 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 232 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `129f7d09`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch
55's green head, by `git diff --numstat 129f7d09 HEAD`: one, `config/look.json`, 31 in, 15 out, which is the
look builder's file (n3043) and comes by its head alone; `package.json` is unchanged. Its keys, read by code:
added, each with its note, `water.roomMurkColour` [0.25,0.36,0.3], `water.roomMurkLight` 0.55,
`water.underRippleSlope` 0.9, `water.underRippleEveryM` 0.35, `water.underRippleTurnsPerS` 0.15,
`water.underRippleWanderTurns` 0.6; changed, each with its note, `surfaces.byName.torrent-water.roughness01`
0.28 to 0.45, `.grainM` [0.5,3] to [1.5,0.05], `.furrow01` 0.6 to 0.85, `.reliefM` 0.004 to 0.03,
`.secondTint` [2.05,2.6,3.9] to [1.7,2.1,3], and `surfaces.byName.idol-stone-mottled-green.roughness01`
0.55 to 0.75; none gone.

The times of the slow tests in this run (seconds; beside them the run of batch 55, made the same way):

| Test | batch 56 | batch 55 |
|---|---|---|
| `tests/core/page.test.mjs` | 738.5 (alone) | 765.3 |
| `tests/hands/reading.test.mjs` | 398.9 | 390.8 |
| `src/perform/whole.test.ts` | 325.5 | 327.6 |
| `tests/tools/determinism.test.mjs` | 269.0 | 286.3 |
| `tests/creatures/whole-take.test.ts` | 251.4 | 267.2 |
| `tests/tools/seq.test.mjs` | 194.5 | 200.2 |
| `tests/tools/preset.test.mjs` | 189.0 | 218.1 |
| `tests/core/whole-take-draws.test.ts` | 113.2 | 113.2 |
| `tests/creatures/alligator-gives-way.test.ts` | 108.6 | 115.1 |
| `tests/hands/page.test.mjs` | 107.3 | 116.7 |
| `tests/hands/emulator.test.mjs` | 74.9 | 83.7 |
| `src/walk/walk.test.ts` | 58.7 | 57.1 |
| `src/walk/pass.test.ts` | 41.2 | 40.5 |
| `tests/core/site.test.mjs` | 40.3 | 40.6 |

## Where it stands

GREEN: all five lines exit 0 on `241bcc30`, once, alone. Nothing was taken out. The run passed midnight: it
began on Dec 5 and ended on Dec 6, Mountain Time.

`origin/main` did not move under the batch: `5c790972` at the fetch after the lines (12:21 AM MT), which the
batch holds. MEASURED.

The engine's change to `tests/core/page.test.mjs` (in batch 55) did not act in this run either: its line
"ended under" stands 0 times in the output of the file alone and 0 times in the output of the other 232.
MEASURED.

By the lead's note n3045 (6:26 PM MT, Dec 5) a green batch is not mailed: it is named in `report.md` on the
branch `agent/tools-report`.

Disk: the most used by test builds in the run was 537 MB at 12:03:11 AM MT (153 readings); free after the run
8,094 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0 removed). Kept
logs: `out/work/kept-runs/b56-241bcc3/run`.

Waiting for batch 57, by the `FOR THE BATCH:` lines read at 12:12 AM MT (read again before it is laid): the
engine's `c86ab9c6` (the page asks for the models a unit at a time, the nearest first; it merges clean onto
this batch by trial and changes no file under `world/`, `config/` or `kit/`; `vite.config.ts` is among its
files). The hands' `318fb29a` and the walk's `cf920d59` are not offered by their lines. The creatures' longer
legs and pose wait for the lead's word; perform's `60d9f0c1` enters a batch only after the lead's addendum on
the disc (n3044).
