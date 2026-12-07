# Batch 45 (n3010, point 4d)

Written 11:52 AM MT, Dec 5, from the clock. Branch `agent/tools-batch45-second`, begun on `de470101`, batch 44's green
head to merge (its text is `parts/reports/batch-44.md`).

## The heads that went in, in the order batch 40 was laid

Each was named green by its own four to me, STATED in its builder's mail, after n3010 and before the lines began.
Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, no file in its
diff imports `bpy`, none over 50 MB (the largest that a head brings: the creatures'
`public/models/spider/spider.glb`, 9,323,736 bytes, where the batches before had 10,316,060). Each merged
unedited.

1. far `57f7aac60922cac4b4d17f6e2143fa363e8cde47` (`agent/scenes-far`, merge `ac0ee9b5`, clean), which holds
   `8737ad20` of batch 43. Its mail of 10:00 AM MT.
2. walk `cc0994ef6ca55c963aa33e46c3006b20c5db41ec` (`agent/walk-rooms`, merge `60aad8a1`), which holds `f75fe1f0`
   of batch 43. Its mail of 10:30 AM MT. One clash: `ASSETS.md`, mended as n2680, point 1, has it (3 lines more).
3. creatures `299e5a850a65bf72175d4747ee0c07b642b20364` (`agent/creatures`, merge `ac9419b7`, clean), which holds
   `5c2b0a14`. Its mail of 10:35 AM MT: green by its own four on this head.

## The head that was taken out: hero `9c1d1cbd` (n2930, point 5)

The first laying, `7631368827c776e19eedbf0e85159cffb425f769` on `agent/tools-batch45` (not to merge), held hero
`9c1d1cbd78065a5a07446751f7aefa8ef199a99f` (`agent/hero`; named green by its own four in its mail of 10:33 AM MT)
before the three above. MEASURED on it, the 227 files with two workers, 10:39:09 to 11:03:04 AM MT, exit 1:
`Test Files 1 failed | 226 passed (227)`; `Tests 2 failed | 2361 passed | 1 expected fail (2364)`. Both reds in
`src/scenes/crossing/crossing.test.ts`: "draws every thing of its area of the layout at its size and place, as a
stand-in under its part id, and beside them only the built way of steps" (the id
`crossing.fallen-head-lying-in-the-water-left-of-the-steps` twice, 16 ids for 15) and "lists in parts.json every
part it draws under a heading of the kit" (that part with 53 files, the first
`public/models/causeway/fallen-head-lying-in-the-water-left-of-the-steps.mound.glb`, where the test holds none).
The file is green on batch 44 and on this laying, which lacks hero's head alone. I stopped that run at 11:05 AM MT
when the red stood: the page's file, tsc and determinism are NOT RUN on `76313688`. Its logs:
`out/work/kept-runs/b45-7631368/run`. Named to hero, to near (whose `647c6209`, in batch 44, draws the same
fallen head) and to the lead at 11:08 and 11:09 AM MT.

The performer's whole take does not move: `npm run take` printed THE SAME against `tools/kept-take.json` (39,828
ticks, sum `66de8156c8e2dd8c685626ffc3cd942563ac81c02b329f3636e7d4eaebf6f122`) before the lines.
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `17eb3390`): 89 stand-in, 245
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. `origin/main` was `7ad3b2dc` at the fetch
before the push, held by the batch already. The layout's sha256 and `world.layout.sha256` are both
`1f699fd3...3961`. Free on the disk before the run: 9,151 MB; no test build lay there.

## The five lines, as printed

The four ran once on `17eb3390` (`17eb33901576bad65c56622344b4eca710263d13`), alone, build first, 11:07:40 AM to 11:41:43 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 228 files
with it, 227 without it.

1. `npm run build`: exit 0. `✓ built in 2.20s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 227 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 23 min 42 s
   (11:07:43 AM to 11:31:25 AM MT). `Test Files 227 passed (227)`; `Tests 2362 passed | 1 expected fail (2363)`;
   `Duration 1421.48s (transform 7.05s, setup 0ms, import 163.15s, tests 2638.50s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 9 min 22 s
   (11:31:25 AM to 11:40:47 AM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 561.92s (transform 1.22s, setup 0ms, import 1.72s, tests 559.91s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (11:41:43 AM to 11:52:26 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash ffa7775327aab2fd4a5b77586b294c76cd6c97a8a55362839d20fa46ffb12a22`
   (batch 44: `d3c305d0301f498ec34cabaadb8b97fae969919926a4f61af26a5b390e421cba`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39828 ticks, sum 66de8156c8e2dd8c685626ffc3cd942563ac81c02b329f3636e7d4eaebf6f122, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 481 cues, 198 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 227 files with two workers the least free was 2,569 MB at 11:22:54 AM MT (13 chrome processes, 5,318,116 kB together, the largest 2,061,968 kB).
Under `tests/core/page.test.mjs` alone the least free was 2,028 MB at 11:38:28 AM MT (13 chrome processes, 6,213,932 kB together, the largest 2,803,512 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 227 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in batch 45 over `de470101`, read by code (n2590, point 2): none added, changed or
gone. Keys of `config/look.json`: none added, changed or gone.

The times of the slow tests in this run (seconds; beside them batch 44's run, made the same way):

| Test | batch 45 | batch 44 |
|---|---|---|
| `tests/core/page.test.mjs` | 559.9 (alone) | 616.0 |
| `src/perform/whole.test.ts` | 317.9 | 322.4 |
| `tests/hands/reading.test.mjs` | 305.0 | 311.9 |
| `tests/creatures/whole-take.test.ts` | 253.9 | 261.8 |
| `tests/tools/determinism.test.mjs` | 192.4 | 204.5 |
| `tests/tools/preset.test.mjs` | 154.1 | 163.5 |
| `tests/tools/seq.test.mjs` | 153.7 | 163.5 |
| `tests/core/site.test.mjs` | 135.3 | 147.4 |
| `tests/creatures/alligator-gives-way.test.ts` | 111.6 | 121.0 |
| `tests/core/whole-take-draws.test.ts` | 110.1 | 118.5 |
| `tests/hands/page.test.mjs` | 85.4 | 89.3 |
| `tests/hands/emulator.test.mjs` | 63.9 | 66.1 |
| `src/walk/walk.test.ts` | 57.0 | 58.9 |
| `src/walk/pass.test.ts` | 40.3 | 43.1 |

## After batch 45: what is green, what is red, what is open

Written 11:53 AM MT, Dec 5, from the clock.

- GREEN: all five lines on `17eb3390`, alone, 11:07:40 to 11:52:26 AM MT, each exit 0. RED on this laying:
  nothing. The one head taken out is hero's `9c1d1cbd`, as told above; by the lead's note n3030 it goes into
  batch 46 with its one patch of the crossing.
- `public/models/spider/spider.glb` in this batch: 9,323,736 bytes, MEASURED by git on the head (`git cat-file
  -s`); under 10,000,000 bytes and under 10 x 2^20.
- The world's line prints another drawn sum than batch 44 (`ffa77753...2a22` for `d3c305d0...1cba`): far's,
  walk's and the creatures' files are in. Printed, not kept (n2420, point 4). The page's take hash stands
  (`03a35478...dd81`).
- The test builds (n3010, point 5), MEASURED on this run (`disk.log`, every 20 s): left on the disk when the run
  ended, 0 MB; free on the disk after the run 9,149 MB.
- Logs of the run, copied aside: `out/work/kept-runs/b45-17eb339/run`. /tmp between runs: 0 folders of
  `sound-test-*` older than 30 minutes, before the run and after it; 25G, 16G used, 9.0G free, 64%. Free memory
  7187 MB with no run going.
- The heartbeat: no push between 11:07 AM and the push of this text; the deciding run went alone in that time.
- `main` did not move under the batch, MEASURED by git: `7ad3b2dc` when the run began and at the fetch of
  11:52 AM MT.
- WAIT, for batch 46 (the lead's note n3030): the look's `8df7a274`; hero's `cc07d728` with its patch of the
  crossing; far `7f34da38`; on trial the pair (the engine's `fd3d85b3`, hands `71e0a785`) and near's
  `f4537389`.
