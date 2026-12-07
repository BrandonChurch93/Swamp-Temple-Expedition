# Batch 51 (n3045: the heads the builders' `report.md` files offer)

Written 7:43 PM MT, Dec 5, from the clock. Branch `agent/tools-batch51`. It stands on `f2f4902f`, the green head of batch
50 (its text is `parts/reports/batch-50.md`), which holds batches 49 and 48 whole.

The first batch laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine
`report.md` files and take the heads their `FOR THE BATCH:` lines offer". Read by `git show
origin/<branch>-report:report.md` at 6:51 PM and again at 6:53 PM MT, just before the lines began. Seven
report branches stood then (engine, creatures, hands, look, perform, far, walk); hero's and near's did not.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, no file in its
diff imports `bpy`, none over 50 MB (the largest file the batch changes: the creatures'
`public/models/spider/spider.glb`, 8,998,516 bytes; before 9,323,736). Each merged unedited.

1. the look's `daae3cba2b0199e34c497211003d947c867a2d8b` (`agent/look`, merge `012cb3c3`, clean), over
   `2e1da10b`: the boardwalk's planks mossed and darker, the duckweed olive (the lead's fault of n3044). Offered
   on its `report.md`; green by its four run alone (201 files, 2,226 passed), STATED in its mail of 6:24 PM MT.
2. hero's `f6d99b11ca047f3885eab84a495e8d71e5557bd6` (`agent/hero`, merge `75855e0c`, clean), over `a61d3560`:
   the causeway's two fallen heads damp all over (take 16), the near right standing head without the stump on
   its disc. No report branch of hero's stood at the laying; the head was named green to me by mail at 6:09 PM
   MT (213 of 213 files, 2,263 passed, STATED), before n3045, and n3043, point b, puts a head named before a
   laying's lines begin into it.
3. far `18b22e1c8b49981eddad863f104c9f4e82f08565` (`agent/scenes-far`, merge `602a2778`, clean), over
   `d251b5be`: the gate's roots, take 19. Offered on its `report.md`; green by n3030 C, STATED in its mail of
   6:25 PM MT: one red by a time limit alone, the tools' determinism case at the 240 s its tree still has
   (294.7 s under load, 125.3 s alone); this tree has that limit at 600 s since batch 46.
4. the creatures' `51ef5f75263edaf2140076ab5aae0e1e1a2927c1` (`agent/creatures`, merge `d9f41c9b`, clean), over
   `1cc681d3`: trial 7's body on the rig's own pose. Offered on its `report.md`; green by its four alone (198
   files, 2,146 passed), and it moves no tick of the performer's whole take, STATED there.
5. the engine's `33c7f075c04532b1a719f83ac1f27a34fb82a399` (merge `041040bd`, clean) and, as its `report.md`
   offered it at 6:53 PM MT, `830e81d37c67ace32e9e9ed7487f3499836b9ac1` (merge `b5bba862`, clean), both
   `agent/core-state`: `6182a7ee`, which batch 50 holds, with `main` and words in `src/core/REPORT.md` alone
   (MEASURED by git: the two differ from `6182a7ee` in `kit/CLOCK.json`, `kit/PROGRESS.md` and
   `src/core/REPORT.md` alone). Two lines meet here and both are named: n3045, "take the heads their `FOR THE
   BATCH:` lines offer", and batch 40's order, lay "the head that ran, not its later merge of main". The
   reading taken: an offered head is laid where git shows that it differs from the head its lines ran on only
   by merges of `main` and by text files; that holds here.
6. hands `ed746e77caa32872d19ae8289f4f2d44d35dc580` (`agent/hands`, merge `3b2fc997`), ON TRIAL with the
   engine's value, over `1b817c12`: the idol's ninth and tenth passes and its stone. Offered on its
   `report.md`; alone it has the one red of the pair, STATED in its mail of 6:11 PM MT:
   `tests/scenes/hands-on-desk.test.ts` (202 of 203 files). One clash: `ASSETS.md`, mended as n2680, point 1,
   has it (3 lines more).

Not laid: the walk's offer `f71eb6a0` is in batch 50 already; perform's line reads `none` (its `60d9f0c1`
waits for the lead's addendum on the disc, n3044). `hands.build.postHookBelowTopM` stands at 0.15 (n3044).

`origin/main` did not move while the batch was laid: it stood at `d10436e5` at the fetch of 6:53 PM MT, which the batch holds.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `17ee1fdb`): 90 stand-in, 246
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,334,132 bytes. Free on the disk before the run: 8,608
MB; no test build lay there.

## The five lines, as printed

The four ran once on `b5bba862` (`b5bba862a861fee44ba30f87d26ef177799567bd`), alone, build first, 6:53:50 PM to 7:31:51 PM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 233 files
with it, 232 without it.

1. `npm run build`: exit 0. `✓ built in 3.06s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 232 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 25 min 28 s
   (6:53:54 PM to 7:19:22 PM MT). `Test Files 232 passed (232)`; `Tests 2428 passed | 1 expected fail (2429)`;
   `Duration 1527.24s (transform 7.48s, setup 0ms, import 165.69s, tests 2847.15s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 11 min 34 s
   (7:19:22 PM to 7:30:56 PM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 693.68s (transform 1.13s, setup 0ms, import 1.60s, tests 691.79s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (7:31:51 PM to 7:43:12 PM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 54af41dc0d51dd81fe84ea5a3bcc8582c515f54bf05843ba8cc4f793dd2194c7`
   (batch 50: `577df67e65ccacd620257eee43962697a256c3f80dcbc22752f5d654cef2684f`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 232 files with two workers the least free was 1,713 MB at 7:10:45 PM MT (22 chrome processes, 7,095,012 kB together, the largest 2,114,324 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,953 MB at 7:28:28 PM MT (13 chrome processes, 6,310,520 kB together, the largest 3,034,904 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 232 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `f2f4902f`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch
50's green head, by `git diff --numstat f2f4902f HEAD`: `config/look.json` alone (10 lines in, 10 out); none
under `world/` or `kit/`, and `package.json` is unchanged. Keys of `config/look.json`, the look's own: none
added or gone; 6 changed, three numbers with their notes: `water.weedColour` [0.29,0.22,0.06] to
[0.16,0.145,0.055]; `surfaces.byName.dock-and-boardwalk-wood.moss01` 0.1 to 0.45 and its `sheetTint`
[0.33,0.255,0.275] to [0.2,0.17,0.16]. The whole list by code:
`node out/work/b34/lookkeys.cjs f2f4902f HEAD config/look.json`.

The times of the slow tests in this run (seconds; beside them the run of batch 50, made the same way):

| Test | batch 51 | batch 50 |
|---|---|---|
| `tests/core/page.test.mjs` | 691.8 (alone) | 679.9 |
| `tests/hands/reading.test.mjs` | 383.9 | 384.6 |
| `src/perform/whole.test.ts` | 324.9 | 331.7 |
| `tests/creatures/whole-take.test.ts` | 265.9 | 261.9 |
| `tests/tools/determinism.test.mjs` | 237.8 | 234.4 |
| `tests/tools/preset.test.mjs` | 180.6 | 176.1 |
| `tests/tools/seq.test.mjs` | 179.9 | 188.3 |
| `tests/creatures/alligator-gives-way.test.ts` | 113.4 | 113.7 |
| `tests/core/whole-take-draws.test.ts` | 110.1 | 110.3 |
| `tests/core/site.test.mjs` | 107.3 | 103.5 |
| `tests/hands/page.test.mjs` | 101.4 | 103.5 |
| `tests/hands/emulator.test.mjs` | 74.8 | 77.2 |
| `src/walk/walk.test.ts` | 59.5 | 62.0 |
| `src/walk/pass.test.ts` | 40.1 | 40.5 |

## Where it stands

GREEN: all five lines exit 0 on `b5bba862`, once, alone. Over that commit the head holds only this report and
a merge of `main` (`5f08191d`: `kit/CLOCK.json` and `kit/PROGRESS.md` alone over `d10436e5`, read at the
fetch of 7:43 PM MT, after the lines; no file that a line reads moves by it, so the lines are not run again).
Nothing was taken out.

By the lead's note n3045 (6:26 PM MT) a green batch is not mailed: it is named in `report.md` on the branch
`agent/tools-report`.

Disk: the most used by test builds in the run was 789 MB at 7:09:32 PM MT (148 readings); free after the run
8,537 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0 removed). Kept
logs: `out/work/kept-runs/b51-b5bba86/run`.

Waiting for batch 52, each offered on a `FOR THE BATCH:` line after these lines began (6:53:50 PM MT), read at
7:19 PM MT: hero's `5fbfe421` (the far heads without their stumps) and the walk's `01652ea8`. The near
builder's and perform's lines read `none`; perform's `60d9f0c1` enters a batch only after the lead's addendum
on the disc (n3044).
