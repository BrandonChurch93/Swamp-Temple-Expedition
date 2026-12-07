# Batch 46 (n3030)

Written 12:45 PM MT, Dec 5, from the clock. Branch `agent/tools-batch46`, begun on `1baa900f`, batch 45's green head to
merge (its text is `parts/reports/batch-45.md`).

## The heads that went in, in the order batch 40 was laid

Each is named by the lead's note n3030 (11:45 AM MT, Dec 5). Each was checked by git first: the commit named, on
its builder's branch, not in `origin/main`, no file in its diff imports `bpy`, none over 50 MB (the largest that
a head brings: near's `public/models/boardwalk/causeway-thick-vines-that-close-the-way.glb`, 7,169,064 bytes).
Each merged unedited.

1. The tools' own, commit `5e76d56c` (n3030, point 3): the two limits of `tests/tools/determinism.test.mjs` (the
   world's draws, 480 s since batch 41, and the case of the hand at the head, 240 s) are 600 s. What the two
   tests draw and compare is unchanged.
2. the look's `8df7a2745c2a0ba420bbcdffee56d58a2f01815a` (`agent/look`, merge `27d6635b`, clean). Green by its
   second whole run, STATED in its mail of 10:54 AM MT; its first was red by time alone in the world's case of
   the tools' test above (243.4 s of 240 s).
3. hero's `cc07d728ff88aa6aa7c3234272ba2b9847d47685` (`agent/hero`, merge `294579f9`, clean): `9c1d1cbd` and
   report text. Green by its own four, STATED in its mail of 11:16 AM MT. After it, in a commit of its own,
   `ac5ccc70`, hero's one patch of the crossing (sha256 `b5516d49...c2e2`), laid by the tools on the lead's word
   over near's `647c6209`. It did not apply cleanly there: three of its four files clashed (MEASURED). Taken
   from it: the one line of `src/scenes/crossing/crossing.test.ts` (each built part is counted once) and the two
   files more in the fallen head's list of `src/scenes/crossing/parts.json` (the mound's file and its script).
   Not taken: its lines of `draw.ts` and `models.test.ts`, which near's head holds already in near's own words.
   The tests of `src/scenes/crossing` and `src/scenes/causeway` with it, by themselves: 10 files, 88 passed.
4. near's `f4537389257ee2437f0549705960a005a34aa32d` (`agent/scenes-near-logrun`, merge `38b8989c`), ON TRIAL:
   its own four did not end on its machine (n3030: three time-outs and no assertion read), and these five lines
   stand in for them. One clash: `ASSETS.md`, mended as n2680, point 1, has it (1 line more).
5. far `7f34da384ba74ca9440582ed5530c579867fddfb` (`agent/scenes-far`, merge `2beefa3a`, clean), which holds
   `57f7aac6` of batch 45. Green by its own four, STATED in its mail of 10:43 AM MT.
6. the engine's `fd3d85b3479a49405c8595e1fb18a2204ce8cecd` (`agent/core-state`, merge `cf8a7927`, clean), ON
   TRIAL in a pair with the hands' head: the mend of the flicker of the sharper letters. Alone it has two reds,
   STATED by its builder: `tests/hands/emulator.test.mjs` and `tests/hands/reading.test.mjs`.
7. hands `71e0a78512c6606081fe4d517baf044fd900e36a` (`agent/hands`, merge `f8b5e8f6`), ON TRIAL, the other of
   the pair. Alone it has one red, STATED by its builder: `tests/scenes/hands-on-desk.test.ts`; on this tree,
   by itself, that file is green (1 of 1, MEASURED before the lines). One clash: `ASSETS.md`, as above (4 lines
   more).

Named to me and NOT laid, since the lead has not named them (n2481): the engine's `e8bb2cb1` (words and a merge
of `main` over `fd3d85b3`) and hands `bfcbc677` (`71e0a785` and the idol's stone).

`origin/main` moved while the batch was laid: `a67ecfde` (11:54 AM MT; `kit/CLOCK.json` and `kit/PROGRESS.md`
alone). It is merged in before the lines, commit `70d850d9`.

The performer's whole take does not move: `npm run take` printed THE SAME against `tools/kept-take.json` (39,828
ticks, sum `66de8156c8e2dd8c685626ffc3cd942563ac81c02b329f3636e7d4eaebf6f122`) before the lines.
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `002effc5`): 89 stand-in, 245
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`: hero's patch of `world/layout.json` is NOT in this batch.
`public/models/spider/spider.glb`: 9,323,736 bytes. Free on the disk before the run: 9,133 MB; no test build
lay there.

## The five lines, as printed

The four ran once on `70d850d9` (`70d850d9dac5e54e4e83c8d5740585887e16e1a4`), alone, build first, 11:58:13 AM to 12:33:56 PM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 228 files
with it, 227 without it.

1. `npm run build`: exit 0. `✓ built in 1.73s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 227 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 24 min 43 s
   (11:58:15 AM to 12:22:58 PM MT). `Test Files 227 passed (227)`; `Tests 2375 passed | 1 expected fail (2376)`;
   `Duration 1481.71s (transform 7.35s, setup 0ms, import 163.49s, tests 2758.23s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 10 min 4 s
   (12:22:58 PM to 12:33:02 PM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 603.90s (transform 1.19s, setup 0ms, import 1.77s, tests 601.84s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (12:33:56 PM to 12:45:05 PM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 70d699836b614c26086d13456feaff7db5361bc979f57993dae980d5e7f10fcb`
   (batch 45: `ffa7775327aab2fd4a5b77586b294c76cd6c97a8a55362839d20fa46ffb12a22`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39828 ticks, sum 66de8156c8e2dd8c685626ffc3cd942563ac81c02b329f3636e7d4eaebf6f122, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 481 cues, 198 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 227 files with two workers the least free was 2,411 MB at 12:14:18 PM MT (13 chrome processes, 5,425,744 kB together, the largest 2,094,860 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,830 MB at 12:30:41 PM MT (13 chrome processes, 6,415,296 kB together, the largest 3,017,988 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 227 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in batch 46 over `1baa900f`, read by code (n2590, point 2): none added or gone;
changed 1, the engine's note `engine.wordsSheetSharperStepsNote` (the number beside it stands at 1). Keys of
`config/look.json`: 20 added, the look's, none changed or gone: `inside.bounceTimesByArea` (its note, and one
row under the key `5` with `times` 2.5 and `easeM` 0.3 and their notes), `surfaces.wetSunMirror01` (1) and its note, both
named in n3010, point 4, STATED by the look; and `surround.sideLightByPlace` (its note, and one row for the
crossing's fallen head: `surface`, `toLight`, `colour`, `strength`, `shade01`, `easeM` and their notes), on
which the look has asked the lead's word.

The times of the slow tests in this run (seconds; beside them batch 45's run, made the same way):

| Test | batch 46 | batch 45 |
|---|---|---|
| `tests/core/page.test.mjs` | 601.8 (alone) | 559.9 |
| `tests/hands/reading.test.mjs` | 341.9 | 305.0 |
| `src/perform/whole.test.ts` | 330.1 | 317.9 |
| `tests/creatures/whole-take.test.ts` | 258.7 | 253.9 |
| `tests/tools/determinism.test.mjs` | 209.6 | 192.4 |
| `tests/tools/seq.test.mjs` | 179.1 | 153.7 |
| `tests/tools/preset.test.mjs` | 164.5 | 154.1 |
| `tests/core/site.test.mjs` | 141.0 | 135.3 |
| `tests/core/whole-take-draws.test.ts` | 111.3 | 110.1 |
| `tests/creatures/alligator-gives-way.test.ts` | 111.1 | 111.6 |
| `tests/hands/page.test.mjs` | 88.8 | 85.4 |
| `tests/hands/emulator.test.mjs` | 67.7 | 63.9 |
| `src/walk/walk.test.ts` | 55.0 | 57.0 |
| `src/walk/pass.test.ts` | 40.4 | 40.3 |

## After batch 46: what is green, what is red, what is open

Written 12:45 PM MT, Dec 5, from the clock.

- GREEN: all five lines on `70d850d9`, alone, 11:58:13 AM to 12:45:05 PM MT, each exit 0. RED: nothing; no
  head was taken out.
- The three on trial are green in the batch and stay: near's `f4537389` (the five lines stand in for its four;
  its builder STATED at 12:03 PM MT that its three reds by time are green alone, 104 of 104); the pair, the
  engine's `fd3d85b3` with hands `71e0a785` (`tests/hands/emulator.test.mjs`, `tests/hands/reading.test.mjs`
  and `tests/scenes/hands-on-desk.test.ts` are green in the run).
- Hero's head is in with its patch of the crossing: `src/scenes/crossing/crossing.test.ts`, the red of batch
  45's first laying, is green in the run.
- `public/models/spider/spider.glb` in this batch: 9,323,736 bytes, MEASURED by git on the head.
- The world's line prints another drawn sum than batch 45 (`70d69983...0fcb` for `ffa77753...2a22`): the
  look's keys, hero's, near's and far's files and the engine's mend are in. Printed, not kept (n2420, point 4).
  The page's take hash stands (`03a35478...dd81`).
- The test builds (n3010, point 5), MEASURED on this run (`disk.log`, every 20 s, 141 readings): the most on the
  disk at once 1,129 MB (12:12:35 PM MT); left when the run ended, 0 MB; free on the disk after the run
  9,132 MB.
- Logs of the run, copied aside: `out/work/kept-runs/b46-70d850d/run`. /tmp between runs: 0 folders of
  `sound-test-*` older than 30 minutes, before the run and after it; 25G, 16G used, 8.9G free, 64%. Free memory
  7181 MB with no run going.
- The heartbeat: no push between 11:58 AM and the push of this text; the deciding run went alone in that time.
- `main` moved under the batch, MEASURED by git: `a67ecfde` when the run began (held by the batch),
  `ca2e0313` at the fetch of 12:45 PM MT (one commit more: `kit/PROGRESS.md` alone). It is merged in after
  this text, before the push; the five lines ran on `70d850d9`, which lacks that one file's change.
- WAIT, for batch 47, named to me after the lines began: creatures `a54cc017` (12:26 PM MT; green by n3030, C:
  one red by time alone, 419.3 s in the run, 110.3 s alone); the engine's `d1bdefc2` (12:37 PM MT; the meshopt
  decoder; its two reds alone are the hands' tests that this batch holds green with `71e0a785`); hands
  `bfcbc677` (11:20 AM MT; `71e0a785` and the idol's stone).
- NOT in this batch: hero's patch of `world/layout.json` (n3030, point 4). It is measured on a scratch tree
  over this batch, never committed, and what turns red is named in the mail after.
