# Batch 35: one laying (n2840, point 3)

Written 1:31 AM MT, Dec 5, from the clock. Branch `agent/tools-batch35`, begun on `dec63a53`, the pair's head to merge (batch 34's
third laying; its text is `parts/reports/batch-34.md`).

## The heads laid, in this order

By n2840, point 3, a head goes in when its builder's own four made it green, its builder named it to me, and it is
not on `main` yet; by point 2, hands' `8c15fe69` goes in as well. Each checked by git first: it is the commit its
builder mailed, it lies on its builder's branch, it is not in `origin/main`, no file in its diff imports `bpy`,
none is over 50 MB (the largest: near's `public/models/boardwalk/swamp-trunk-bark-grey.colour.png`, 7,442,762
bytes). Each merged unedited.

1. look `398c6a3eda931e11ed0f8e915d891187dbfc467b` (`agent/look`, merge `952a9ab4`, clean). Green by its four,
   STATED in its mail of 11:54 PM MT, Dec 4. It holds `c7252ae6` and `fce4bf23`, which n2730, point 3, kept out
   until look named a head green with `tests/hands/reading.test.mjs` on my tree; it did (the far case 4.755
   against 4.5). Two lines against each other, both named here: n2770, point 1, has the landing's lost mist mended
   on look's branch before this head is offered; n2840, point 3, the newer note, names `398c6a3e` for batch 35.
   The newer note is followed; the mist's mend is look's and follows in a later batch.
2. far `9e5881652127e46021dcb3227eda8d2145d21236` (`agent/scenes-far`, merge `3da9c542`). Green by its four, STATED
   in its mail of 12:34 AM MT. n2840 names `b7b6a4c4` "as they stand at 12:20 AM MT"; `9e588165` holds it (MEASURED
   by git) and is the newer head far named green to me, so it is taken by the note's own rule and `b7b6a4c4` is not
   laid a second time. One clash: `ASSETS.md`, mended as n2680, point 1, has it (12 lines more).
3. near `ca6a6fd4fd19904855ae7d1a6faea34467cfe672` (`agent/scenes-near-logrun`, merge `4ba9cc7a`). Green by its
   four, STATED in its mail of 11:59 PM MT; it replaces `bab24098`. One clash: `ASSETS.md`, mended the same way
   (2 lines more).
4. creatures `d695d9572d23f6872b6b29823382fd308bfd15c9` (`agent/creatures`, merge `6c108f3a`, clean). Green by its
   four on its second run, STATED in its mail of 12:06 AM MT (the first was red by `tests/core/page.test.mjs`,
   "Target crashed").
5. hands `8c15fe69f8af6af8af15ccdeb8110a3d7efc1074` (`agent/hands`, merge `31505a2c`). Its own four STATED red by
   `tests/scenes/hands-on-desk.test.ts` alone and that test green with `engine.desktopHandFarM` 0.9, which this
   tree holds by the pair (n2840, point 2). One clash: `ASSETS.md`, mended the same way (3 lines more). It holds
   `world/layout.json` as the pair laid it: MEASURED after the merge, the layout's sha256 and
   `world.layout.sha256` are both `1f699fd336d97f272fd7e03721def2e6fea1c7ebc5d73abc02c2c95f105f3961` (n2650, point 3).

Then the register by `npm run parts` (86 stand-in, 243 built, 0 fallback, 2 ended; `node tools/parts.mjs --check`
exit 0). The performer's whole take does not move: made before the run, `kept take: THE SAME: 39776 ticks, sum
8c4f49564fdfebb4e4478b5563e18b2d058d56b64b15e9344fa712cf99aff2b2`; `tools/kept-take.json` is not written.

NOT in this laying: walk's `091780c8` and a head of the hero's successor (neither named green to me by its builder
when the laying started, n2840, point 3); the engine's `a1835840` (STATED not yet green by its own mail of 12:28
AM MT); perform's `caaaba02` (batch 36, alone, n2840, point 4).

## The five lines, as printed

The four ran once on `39737f4f` (`39737f4ff374b2342fb1ec1312466802e87112b9`), alone, build first, 12:48:40 AM to 1:21:01 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 222 files
with it, 221 without it.

1. `npm run build`: exit 0. `✓ built in 1.93s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 221 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 22 min 21 s
   (12:48:43 AM to 1:11:04 AM MT). `Test Files 221 passed (221)`; `Tests 2265 passed | 1 expected fail (2266)`;
   `Duration 1340.31s (transform 6.84s, setup 0ms, import 160.39s, tests 2480.22s, environment 21ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npx vitest run --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 9 min 1 s
   (1:11:04 AM to 1:20:05 AM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 540.58s (transform 1.21s, setup 0ms, import 1.69s, tests 538.66s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (1:21:01 AM to 1:31:23 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 4ccd3036efb20878377394122f69b2653eb7943292ad24b7b9645f9a41f11b3c`
   (the pair: `120936d72b9358072e2a38c3f89de67bfa43f39a00c26d960e7b4bc960276f54`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39776 ticks, sum 8c4f49564fdfebb4e4478b5563e18b2d058d56b64b15e9344fa712cf99aff2b2, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 474 cues, 197 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 221 files with two workers the least free was 2,635 MB at 1:02:24 AM MT (13 chrome processes, 5,147,244 kB together, the largest 1,976,812 kB).
Under `tests/core/page.test.mjs` alone the least free was 2,379 MB at 1:17:47 AM MT (13 chrome processes, 5,841,224 kB together, the largest 2,434,468 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 221 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys in batch 35 over `dec63a53`, read by code (n2590, point 2). Added: `units.boardwalk.build.workingViews` with its
note and one view in it, `causeway.vines.up` (near's mail of 11:59 PM MT names it and n2750, ruling 2);
`creatures.alligator.build.escapeDrawnDownM` 0.02 with its note (creatures' mail of 12:06 AM MT names n2750, ruling
1). Changed: none. Gone: none. `config/look.json` is changed by look's and creatures' heads and parses.

The times of the slow tests in this run (seconds; beside them the pair's run, made the same way):

| Test | batch 35 | the pair |
|---|---|---|
| `tests/core/page.test.mjs` | 538.7 (alone) | 550.4 |
| `tests/hands/reading.test.mjs` | 280.0 | 279.3 |
| `tests/creatures/whole-take.test.ts` | 272.7 | 270.2 |
| `src/perform/whole.test.ts` | 229.7 | 230.8 |
| `tests/tools/determinism.test.mjs` | 186.5 | 187.0 |
| `tests/tools/seq.test.mjs` | 150.1 | 157.7 |
| `tests/tools/preset.test.mjs` | 147.4 | 150.2 |
| `tests/core/site.test.mjs` | 125.4 | 124.6 |
| `tests/creatures/alligator-gives-way.test.ts` | 109.0 | 111.6 |
| `tests/core/whole-take-draws.test.ts` | 105.1 | 107.2 |
| `tests/hands/page.test.mjs` | 72.2 | 75.3 |
| `tests/hands/emulator.test.mjs` | 60.1 | 62.3 |
| `src/walk/walk.test.ts` | 54.9 | 57.5 |
| `src/walk/pass.test.ts` | 41.2 | 40.7 |

The world's line prints another sum than on the pair (`4ccd3036...1b3c`, was `120936d7...6f54`): the drawn frames
changed with the heads laid (look's, near's, far's, creatures'); the performer's take did not (THE SAME as kept).
The drawn sum is printed, not kept (n2420, point 4).

## After batch 35: what is green, what is red, what is open

Written 1:31 AM MT, Dec 5, from the clock.

- GREEN: all five lines on `39737f4f`, alone, 12:48:40 to 1:31:23 AM MT, each exit 0. RED: nothing.
- Logs of the run, copied aside: `out/work/kept-runs/b35-39737f4/run`. /tmp between runs: 0 folders of
  `sound-test-*` older than 30 minutes; 25G, 18G used, 6.7G free, 73% before and after. Free on the disk
   MB; free memory  MB with no run going.
- The heartbeat: no push between 12:48 AM and the push of this text; the deciding run went alone in that time
  (no commit, merge or checkout while one goes), as in the layings before.
- On `main` at 1:32 AM MT (`a3ffc093`), MEASURED by git: none of `a54b4aad`, `d1d44a10`, `dec63a53` yet.
- Green heads named to me AFTER this laying started (12:48:40 AM MT); by n2840, point 3, they wait for the next
  batch: look `4bbd5281` (12:58 AM; it replaces `398c6a3e` and holds the landing's mist mend,
  `fog.byArea.<id>.sunScatter`), near `3a0ef8a6` (1:22 AM; holds `ca6a6fd4`), far `e2137be0` (1:30 AM).
- Two lines against each other, both named: n2840, point 3, "waits for the next batch", and point 4, "BATCH 36,
  straight after: perform's `caaaba02`, alone". The reading taken: batch 36 is perform's head alone, as point 4
  says in so many words; the three green heads go into the laying after it (batch 37) unless the lead rules
  otherwise.
- Not laid, not green or not named: the engine's `a1835840` and `3d751fa9` (its five run until about 1:55 AM MT;
  STATED by it: the world's line's printed sum moves with its key, the takes' sums do not); perform's `1b715e91`
  (later than `caaaba02`; STATED by it: no part of batch 36 unless the lead says; it moves the take again, ticks
  27,382 to 30,038); walk's `091780c8` and the hero's successor (not named green to me).
- NEXT: batch 36 on this head: perform's `caaaba02` alone. STATED by perform_builder (12:17 AM MT): ten reds, each
  another folder's; the performer's take moves from tick 1, 40,086 to 40,324 ticks. The kept take is written again
  for it in a commit of its own, with both sums, the first tick and the count.
