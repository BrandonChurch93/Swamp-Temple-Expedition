# Batch 42 (n3000, point 5)

Written 8:50 AM MT, Dec 5, from the clock. Branch `agent/tools-batch42`, begun on `95c0f203`, batch 41's green head to
merge (its text is `parts/reports/batch-41.md`).

## The heads that went in, in the order batch 40 was laid, and those that wait

Each that went in was named green to me by its own four since batch 41's laying closed, and checked by git first:
the commit named, on its builder's branch, not in `origin/main`, no file in its diff imports `bpy`, none over 50 MB
(the largest: the creatures' `public/models/spider/spider.glb`, 10,316,060 bytes). Each merged unedited.

1. look `b4f23035f4a6bcfc3a6391e96a7a2a8d071f49a3` (`agent/look`, merge `ce0b8684`, clean), in the place of
   `9de8d1ab`, which it holds. Green by its four, STATED in its mail of 7:16 AM MT, Dec 5. Its newer push `6dcf1bef`
   is NOT in: its builder named it as not run.
2. the hero's `4df7660f0bf15b23dd868f77c6f41ce3c26c0e39` (`agent/hero`, merge `ff25100f`, clean). Green by its four,
   STATED in its mail of 7:50 AM MT. It adds the crossing's fallen head as files and a function, not yet drawn.
3. near `ff59f3c86b9d83ea471089ee75e500f8108fb370` (`agent/scenes-near-logrun`, merge `8a3ad3ae`), which holds
   `30f7ee21` (named green at 7:26 AM MT). Green by its four, STATED in its mail of 8:02 AM MT. One clash:
   `ASSETS.md`, mended as n2680, point 1, has it (3 lines more).
4. far `f5bc8351b9d8b66cc9ccdcdd638f62a417f4f73c` (`agent/scenes-far`, merge `60c2b16f`, clean). Green by its four,
   STATED in its mail of 8:00 AM MT.
5. creatures `1fc3e51235c5e2c22d808af370a22a83fbe0b753` (`agent/creatures`, merge `5c5ecdc5`, clean), which holds
   `e84230bd`. Green by its four, STATED in its mail of 8:00 AM MT.

Nothing newer was named to me by walk, the engine or hands since batch 41's laying closed.

WAITS, not green by its own four (n3000, point 5): perform `0ba6713a` (its mail of 8:03 AM MT: its four on
`f18211a6` green save ten reds it names as others'; its take would move, STATED from tick 8,029 on against the kept
one, 40,296 to 39,766 ticks; it holds `18af6041`, which waited in batch 41). WAITS, not yet named green: near's
`agent/scenes-near-fallen` `647c6209`, the crossing's fallen head drawn (n2990, point 5); its four were running at
8:02 AM MT, STATED.

A first laying of this batch, with near's `30f7ee21`, was made at 8:02 AM MT and never pushed; near's mail of
8:02 AM MT named `ff59f3c8` green before the lines began, so the batch was laid once more, from `95c0f203`, in the
same order. Nothing of the first laying is on any branch.

The performer's whole take does not move: `kept take: THE SAME: 40296 ticks, sum
a3729e826b939c4be67fb1662e8e314888cf9c2c4e558d62e402f476f9d94b3a`; `tools/kept-take.json` is not written. The
register by `npm run parts` (commit `d76189b1`): 89 stand-in, 244 built, 0 fallback, 2 ended; `node tools/parts.mjs
--check` exit 0. `origin/main` was `40869946` at the fetch before the push, held by the batch already. The layout's
sha256 and `world.layout.sha256` are both `1f699fd3...3961`.

## The five lines, as printed

The four ran once on `d76189b1` (`d76189b1ed5c07cb019942eb7e6907b0a1af6778`), alone, build first, 8:05:01 AM to 8:39:44 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 227 files
with it, 226 without it.

1. `npm run build`: exit 0. `✓ built in 2.22s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 226 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 24 min 23 s
   (8:05:04 AM to 8:29:27 AM MT). `Test Files 226 passed (226)`; `Tests 2341 passed | 1 expected fail (2342)`;
   `Duration 1462.52s (transform 6.94s, setup 0ms, import 165.87s, tests 2719.01s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npx vitest run --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 9 min 23 s
   (8:29:27 AM to 8:38:50 AM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 562.40s (transform 1.14s, setup 0ms, import 1.60s, tests 560.62s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (8:39:44 AM to 8:50:21 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 625233dea5425c8a5ebd08c03ff663f5851a452bda25db07320d305d6b0bab85`
   (batch 41: `21d40da79a573c3447acc8b12a1d830f76e1bc8cf54c2b87902b8f4b207dcb3e`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 40296 ticks, sum a3729e826b939c4be67fb1662e8e314888cf9c2c4e558d62e402f476f9d94b3a, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 486 cues, 197 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 226 files with two workers the least free was 2,543 MB at 8:20:35 AM MT (13 chrome processes, 5,087,956 kB together, the largest 1,972,456 kB).
Under `tests/core/page.test.mjs` alone the least free was 2,139 MB at 8:36:28 AM MT (13 chrome processes, 6,078,736 kB together, the largest 2,741,948 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 226 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in batch 42 over `95c0f203`, read by code (n2590, point 2): added none, changed
none, gone none. Keys of `config/look.json` over `95c0f203`, read by code, all look's and all named in its mail of
7:16 AM MT: added 17 (`inside.shaftMistTimesByFire` with its one row, "Gap high in the right wall", times 4.2;
`fog.byArea.2a`, five values with their notes; `sky.byArea.2a`, two values with their notes); changed 8
(`inside.shaftTintByFire` of the same gap, [12.8, 10.1, 7.6] to [6, 4.25, 2.4]; `surfaces.byName.thick-hanging-vine-bark`
colour [0.05, 0.04, 0.03] to [0.16, 0.135, 0.105] and darkColour [0.012, 0.01, 0.008] to [0.05, 0.042, 0.033];
the notes of these and of `fog.byArea`, `sky.byArea`); gone none.

The times of the slow tests in this run (seconds; beside them batch 41's run, made the same way):

| Test | batch 42 | batch 41 |
|---|---|---|
| `tests/core/page.test.mjs` | 560.6 (alone) | 600.8 |
| `src/perform/whole.test.ts` | 331.8 | 332.8 |
| `tests/hands/reading.test.mjs` | 316.7 | 311.3 |
| `tests/creatures/whole-take.test.ts` | 259.2 | 262.5 |
| `tests/tools/determinism.test.mjs` | 193.4 | 203.3 |
| `tests/tools/preset.test.mjs` | 159.1 | 148.5 |
| `tests/tools/seq.test.mjs` | 156.8 | 157.4 |
| `tests/core/site.test.mjs` | 145.2 | 139.7 |
| `tests/creatures/alligator-gives-way.test.ts` | 121.7 | 111.1 |
| `tests/core/whole-take-draws.test.ts` | 118.4 | 108.7 |
| `tests/hands/page.test.mjs` | 88.1 | 94.3 |
| `tests/hands/emulator.test.mjs` | 64.3 | 63.5 |
| `src/walk/walk.test.ts` | 61.3 | 51.6 |
| `src/walk/pass.test.ts` | 40.7 | 40.5 |

## After batch 42: what is green, what is red, what is open

Written 8:51 AM MT, Dec 5, from the clock.

- GREEN: all five lines on `d76189b1`, alone, 8:05:01 to 8:50:21 AM MT, each exit 0. RED: nothing; no head was taken
  out. No red is left to name to an owner.
- WENT IN: look `b4f23035`, the hero's `4df7660f`, near `ff59f3c8`, far `f5bc8351`, creatures `1fc3e512`, each
  named green to me by its own four.
- WAIT, for batch 43, which I lay next on this head in batch 40's order (n3000, point 5). Named green to me by their
  own four since this batch's lines began (8:05:01 AM MT), all STATED: look `abe3e497` (8:30 AM; holds `b4f23035`;
  its newer `07861b96` is not run and not taken); the hero's `84b1392b` (8:38 AM; holds `4df7660f`; `REPORT.md`
  and three pictures under `looks/` over it); far `8737ad20` (8:45 AM; holds `f5bc8351`); walk `f75fe1f0`
  (8:18 AM; replaces `8a065e53`).
- WAIT, not green by their own four: perform `55226a1e` (8:48 AM; holds `0ba6713a` of 8:03 AM; the same ten reds
  it names as others'; its take would move, STATED, 40,296 to 39,766 ticks); the engine's `bf61e951` (8:32 AM; the
  key `engine.wordsSheetSharperSteps`; one red on its four, STATED, `tests/hands/reading.test.mjs:596`; its builder
  names it for after the lead's look at the pair, n2990, point 3). Not yet named green: near's
  `agent/scenes-near-fallen` `647c6209` (n2990, point 5).
- The world's line prints another drawn sum than batch 41 (`625233de...bab85` for `21d40da7...dcb3e`): look's
  rows of `config/look.json` are in. It is printed, not kept (n2420, point 4). The page's take hash stands
  (`03a35478...dd81`), and the performer's whole take is THE SAME.
- Logs of the run, copied aside: `out/work/kept-runs/b42-d76189b/run`. /tmp between runs: 0 folders of
  `sound-test-*` older than 30 minutes, before the run and after it; 25G, 19G used, 6.2G free, 75%. Free on the disk
  6285 MB; free memory 7159 MB with no run going.
- The heartbeat: no push between 8:04 AM and the push of this text; the deciding run went alone in that time.
- `main` did not move under the batch, MEASURED by git: `40869946` when the run began and at the fetch of
  8:50 AM MT. On `main` at that fetch, of `0a084af4`, `e8856d4e`, `95c0f203`: none yet.
- OPEN, mine: n2810, point 1 (the weakest look of the tools' folder beside its picture): not begun.
