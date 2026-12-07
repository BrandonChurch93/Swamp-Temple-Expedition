# Batch 58 (n3045: the heads the builders' `report.md` files offer)

Written 2:12 AM MT, Dec 6, from the clock. Branch `agent/tools-batch58`. It stands on `b38bbb17`, the green head of batch
57 (its text is `parts/reports/batch-57.md`), which holds batches 56, 55, 54, 53, 52, 51, 50, 49 and 48
whole.

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". Read by `git show origin/<branch>-report:report.md` at
1:17 AM and again at 1:20 AM MT, Dec 6, just before the lines began.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
57, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes: far's
`public/models/gate/stone/roots-and-moss-over-the-tiers-of-the-temple-front.glb`, 4,126,236 bytes). Each
merged unedited, no clash.

1. look `95d1f170eada68965f2c55fc7b919c5a9d8fd1a3` (`agent/look`, merge `989e7725`), over `68864b8d`: courses
   of blocks on a wall, laid by the place alone (the table `surfaces.coursesByName`), a worn edge and stains
   by the row's numbers; the log run's walls beside S06 with their two raking lights; the lantern's glass.
   Offered on its `report.md`, "together with the far builder's take 13 of the torrents ... and the near
   builder's log run", both of which the batch holds; green by its four alone (201 files, 2,240 passed),
   STATED there and in its mail of 12:32 AM MT (data).
2. hero's `7b257b862eff7cdf4efc86adaffa3c2b7118bdb7` (`agent/hero`, merge `5c37428c`), over `d43fdeba`: the
   causeway's steps, fourth form, steps 1 to 6 at three tiers. Offered on its `report.md`; green by its four
   alone, 12:09:03 to 12:42:25 AM MT (213 of 213 files, 2,265 passed), STATED there.
3. near's `0ce499a6dd86723477e8d1666a152c48a1b6a50a` (`agent/scenes-near-logrun`, merge `03ad6743`), over
   `74b70121`: the log run's stone, take 12 (broken wood on the floor, the carved rings deeper, the fungi's
   tops darker). Offered on its `report.md`; green by its four alone, 1:05 AM MT, STATED there.
4. far's `2d82679e39d9ba672dda6c63b38412f9ed4309ca` (`agent/scenes-far`, merge `4fcdc3d7`), over `4a288736`:
   the gate's growth, take 23 (a thicker curved foot, two heavy roots down the left jamb, the top roots
   remade); the heart's chamber wall with its top broken away, take 21. Offered on its `report.md`; green by
   its four alone, 11:54:34 PM to 12:27:34 AM MT, STATED there.
5. hands `965c75b6da276e3f25a408a15169baf574aa6a49` (`agent/hands`, merge `92213334`), ON TRIAL with the
   engine's value `fd3d85b3`, which the batch holds, over `2dcf596a`: the idol's stone lighter and clearer,
   its two ears; the lantern beside T-B (the guard's wires, the hood, the burner, the flame); the sheets'
   test green again. Offered on its `report.md`; alone it has the one red of the pair,
   `tests/scenes/hands-on-desk.test.ts`, STATED there (four of 12:09:26 to 12:39:02 AM MT).

Left out: the walk's `64bb7fa78089fec8bfc28a9c8cf973f7935c9120`, offered on its line (green by its four,
11:55 PM to 12:40 AM MT, STATED). By code it adds one key of `config/showcase.json`,
`units.flooded.build.leavesM."flooded.roof-slabs-back-left-edge"` 1.42, and changes
`units.flooded.build.leavesNote`. Two lines of the lead met: n3045 ("take the heads their `FOR THE BATCH:`
lines offer", with its point 2) and n3043 (a key under `config/` "only on my word"). The reading taken keeps
n3043 whole, as with the creatures' keys; both lines are named to the lead in `report.md`, ask 8, with the
recommendation yes. One low line told the walk's builder (1:20 AM MT).

Not laid: the line of the engine (`c86ab9c6`) offers a head that batch 57 holds; the creatures' and perform's
read `none` (the creatures' longer legs and pose wait for the lead's word, since they move the take;
perform's `60d9f0c1` waits for the lead's addendum on the disc, n3044). `hands.build.postHookBelowTopM`
stands at 0.15 (n3044).

`origin/main` did not move while the batch was laid: it stood at `2b734d85` at the fetch of 1:20 AM MT, which the batch holds.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `72f24da3`): 90 stand-in, 255
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,334,132 bytes. Free on the disk before the run: 7,885
MB; no test build lay there.

## The five lines, as printed

The four ran once on `72f24da3` (`72f24da30b9a879b4867b415e67b15ecb7de28f0`), alone, build first, 1:20:27 AM to 1:59:00 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 233 files
with it, 232 without it.

1. `npm run build`: exit 0. `✓ built in 3.09s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 232 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 26 min 6 s
   (1:20:31 AM to 1:46:37 AM MT). `Test Files 232 passed (232)`; `Tests 2451 passed | 1 expected fail (2452)`;
   `Duration 1565.40s (transform 7.50s, setup 0ms, import 167.67s, tests 2920.46s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 11 min 27 s
   (1:46:37 AM to 1:58:04 AM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 686.79s (transform 1.19s, setup 0ms, import 1.64s, tests 684.81s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (1:59:00 AM to 2:11:46 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 3d16844a60d04fb9887e20c5e299101a834ff41f5271e311cc6a1e3b5dfe7325`
   (batch 57: `a322551d8a0f1a76e828e6ad2ef5ab809271ae38a029996732adc193e5b4145f`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 232 files with two workers the least free was 2,288 MB at 1:26:40 AM MT (20 chrome processes, 6,335,960 kB together, the largest 1,261,016 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,918 MB at 1:55:26 AM MT (13 chrome processes, 6,314,368 kB together, the largest 3,099,912 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 232 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `b38bbb17`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch
57's green head, by `git diff --numstat b38bbb17 HEAD`: one, `config/look.json`, 123 in, 30 out, which is the
look builder's file (n3043) and comes by its head alone; `package.json` is unchanged. Its keys, read by code:
added, each with its note, `surround.sideLightByPlace."Left wall"` and `."Right wall"` (`surface`
"log-run-wall-stone", `toLight` [0.45,0.5,-0.75] and [-0.45,0.5,-0.75], `colour` [1,0.9,0.7], `strength` 1.3,
`shade01` 1, `easeM` 0.2) and the table `surfaces.coursesByName` with its note and the rows
`log-run-wall-stone` (`courseM` 0.6, `blockM` 1.05, `jointM` 0.025, `jointMoss` 0.7, `wearM` 0.09,
`wearDeepM` 0.03, `wearDark01` 0.55, `stain01` 0.8, `stainM` [0.22,1.6]) and `wet-wall-block-stone` (the
same but `jointMoss` 0.6, `wearDark01` 0.45, `stain01` 0.4); changed, each with its note,
`surround.sideLightByPlace."Passage wall, left".strength` 3.2 to 4, `surfaces.byName.lantern-glass.clear01`
0.8 to 0.94, `surfaces.byName.log-run-wall-stone` (`note`; `colour` [0.15,0.152,0.14] to [0.1,0.105,0.09];
`grainM` [0.5,0.5] to [0.15,0.15]; `furrow01` 0.35 to 0.6; `reliefM` 0.008 to 0.015; `moss01` 0.3 to 0.75;
`lichen01` 0 to 0.05; `mossMaskTimes` 1 to 2; `wetGloss01` 1 to 0.25) and
`surfaces.byName.idol-stone-mottled-green` (`moss01` 0.1 to 0; `lichen01` 0.3 to 0; `wetGloss01` 1 to 0);
none gone.

The times of the slow tests in this run (seconds; beside them the run of batch 57, made the same way):

| Test | batch 58 | batch 57 |
|---|---|---|
| `tests/core/page.test.mjs` | 684.8 (alone) | 686.3 |
| `tests/hands/reading.test.mjs` | 408.4 | 391.6 |
| `src/perform/whole.test.ts` | 330.5 | 325.2 |
| `tests/tools/determinism.test.mjs` | 289.3 | 270.1 |
| `tests/creatures/whole-take.test.ts` | 249.9 | 252.1 |
| `tests/tools/seq.test.mjs` | 205.7 | 190.4 |
| `tests/tools/preset.test.mjs` | 202.7 | 191.4 |
| `tests/creatures/alligator-gives-way.test.ts` | 116.5 | 110.6 |
| `tests/core/whole-take-draws.test.ts` | 114.5 | 114.8 |
| `tests/hands/page.test.mjs` | 107.5 | 112.4 |
| `tests/hands/emulator.test.mjs` | 81.1 | 85.0 |
| `src/walk/walk.test.ts` | 55.6 | 59.4 |
| `tests/core/site.test.mjs` | 43.6 | 42.1 |
| `src/walk/pass.test.ts` | 39.9 | 41.7 |

## Where it stands

GREEN: all five lines exit 0 on `72f24da3`, once, alone. Nothing was taken out; the walk's `64bb7fa7` was not
laid (above).

`origin/main` moved under the batch while its lines ran: from `2b734d85` to `b4389880` (three commits of the
lead's, 1:41 AM, 1:43 AM and 1:58 AM MT: `kit/CLOCK.json` 7 in, 3 out and `kit/PROGRESS.md` 4 in, 2 out;
nothing else). It is merged over the lines' commit as `5816aa11`. The thirteen test files that read a file
under `kit/` (found by code) ran again on `5816aa11`, 2:12 AM MT: 13 of 13 files, 256 of 256 tests, exit 0.
The other lines read neither file and are not run again. MEASURED.

The engine's change to `tests/core/page.test.mjs` (in batch 55) did not act in this run: its line "ended
under" stands 0 times in the output of the file alone and 0 times in the output of the other 232. MEASURED.

By the lead's note n3045 (6:26 PM MT, Dec 5) a green batch is not mailed: it is named in `report.md` on the
branch `agent/tools-report`.

Disk: the most used by test builds in the run was 598 MB at 1:46:50 AM MT (154 readings); free after the run
7,864 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0 removed). Kept
logs: `out/work/kept-runs/b58-72f24da/run`.

Waiting for batch 59, by the `FOR THE BATCH:` lines read at 1:58 AM MT (read again before it is laid): the
engine's `99e3e94a`, near's `15eaccbb` and far's `6b0dbc1d`. The walk's `64bb7fa7` waits for the lead's word
on its key. The creatures' longer legs and pose wait for the lead's word; perform's `60d9f0c1` enters a batch
only after the lead's addendum on the disc (n3044).
