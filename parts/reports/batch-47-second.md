# Batch 47, second laying (n3040: "each further head named green")

Written 3:22 PM MT, Dec 5, from the clock. Branch `agent/tools-batch47-second`, begun on `84f1e99e`, batch 47's green head
to merge (its text is `parts/reports/batch-47.md`). Batch 47 stands by itself; this laying holds it whole.

## The heads that went in, in the order batch 40 was laid

Each was named green to me by its builder after batch 47's lines had begun (1:34:57 PM MT, Dec 5), and n3040
names "each further head named green" for batch 47. Each was checked by git first: the commit named, on its
builder's branch, not in `origin/main`, no file in its diff imports `bpy`, none over 50 MB (the largest that a
head brings: near's `public/models/boardwalk/causeway-thick-vines-that-close-the-way.glb`, 5,857,144 bytes).
Each merged unedited.

1. hero's `cdbac6ccd8e9919985dfd3952a681046f219b926` (`agent/hero`, merge `2fc77101`, clean), over `56937e5e`:
   take 14 of the fallen heads. Green whole by its own four (213 of 213 files, 2,260 passed), STATED in its
   mail of 2:01 PM MT. Its tip `cc7453b2` is not laid.
2. near's `4ad73258a144e23db85ed1eda3314e3723a9865c` (`agent/scenes-near-logrun`, merge `45917974`), over
   `f4537389`: the causeway vines' file, take 93. Green by n3030 C, STATED in its mail of 1:36 PM MT: six reds
   by time limits or an ended page in its four, those six files alone 127 of 127. One clash: `ASSETS.md`,
   mended as n2680, point 1, has it (1 line more).
3. far `49a199854811e6cac002e9938e4ed33538b6aa91` (merge `a2eeae5d`, clean) and over it
   `a0b015c7afdab193134332ee4c08b5e325fed26c` (merge `15564c16`, clean), both `agent/scenes-far`, each green
   whole by its own four (207 files, 2,244 passed), STATED in its mails of 1:45 and 2:30 PM MT. Its pushed tip
   `5b07b140` (a merge of `main` over it) is not laid: the head that ran is.
4. the engine's `9415942357473cf15eacb2010950f2da4a5e0e48` (`agent/core-state`, merge `328bd0c4`, clean), ON
   TRIAL with the hands' head, over `d1bdefc2`: the view `flooded.under` in `config/showcase.json` and its line
   in `tests/core/view-cameras.test.mjs`. Alone it has the same two reds, STATED by its builder in its mail of
   2:13 PM MT: `tests/hands/emulator.test.mjs` and `tests/hands/reading.test.mjs`.
5. perform's `280fa6c7956d1caf45628d53b6e40ad9b4fe0bd8` (`agent/perform`, merge `826da1a6`, clean), last. Green
   by its four on batch 42 with its own `src/perform` (226 of 226 files, 2,419 passed), STATED in its mail of
   1:39 PM MT. Its tip `781c9c11` is not laid.

`origin/main` did not move while this laying was made or run: it stands at `4759d893`, which batch 47 holds.

The performer's whole take MOVES with perform's head, and `tools/kept-take.json` is written again in a commit
of its own, `35c77e0e`. Kept before: 39,828 ticks, sum
`66de8156c8e2dd8c685626ffc3cd942563ac81c02b329f3636e7d4eaebf6f122`. Kept now: 38,608 ticks, sum
`ae510f42461da68243951675facf572170c52f96b83ae9c04ab455380b28201b`. MEASURED against the take made on
`84f1e99e`: the first differing tick is 8,825, and 29,783 ticks differ. STATED by perform on its own tree:
38,608 ticks, first differing tick 8,825: the two agree. The register by `npm run parts` (commits `6dae888a`
and `68a7e754`): 89 stand-in, 245 built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The
layout's sha256 and `world.layout.sha256` are both `1f699fd3...3961`. `public/models/spider/spider.glb`:
9,323,736 bytes. Free on the disk before the run: 8,980 MB; no test build lay there. Before the lines, by
themselves: `tests/core/view-cameras.test.mjs`, the tools' two status tests, `tests/scenes/hands-on-desk.test.ts`
and the tests of `src/scenes/crossing` and `src/scenes/causeway`: 14 files, 135 passed.

## The five lines, as printed

The four ran once on `68a7e754` (`68a7e7543a6d5235f88dcbb20e25cb9715b1264d`), alone, build first, 2:32:56 PM to 3:10:15 PM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 230 files
with it, 229 without it.

1. `npm run build`: exit 0. `✓ built in 2.14s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 229 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 24 min 59 s
   (2:32:59 PM to 2:57:58 PM MT). `Test Files 229 passed (229)`; `Tests 2397 passed | 1 expected fail (2398)`;
   `Duration 1498.14s (transform 7.49s, setup 0ms, import 166.57s, tests 2787.33s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 11 min 22 s
   (2:57:58 PM to 3:09:20 PM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 681.76s (transform 1.11s, setup 0ms, import 1.66s, tests 679.71s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (3:10:15 PM to 3:22:09 PM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 5f8dc57f3c8434cbe2ec16eb228005a724ae6c54438fa6f4c78d93b0dc52d3f1`
   (batch 47: `31bd76033b0b935af51e26124d6288c3d0dc7a5a928ba51c343368374795c71f`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 38608 ticks, sum ae510f42461da68243951675facf572170c52f96b83ae9c04ab455380b28201b, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 479 cues, 193 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 229 files with two workers the least free was 2,099 MB at 2:49:21 PM MT (22 chrome processes, 6,449,024 kB together, the largest 2,099,188 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,819 MB at 3:06:54 PM MT (13 chrome processes, 6,411,320 kB together, the largest 3,033,112 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 229 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this laying over `84f1e99e`, read by code (n2590, point 2): 7 added, all the
engine's, under `views.flooded.under`: `unit`, `camera`, `beside`, `state.preset`, `state.tick`, `state.note`,
`note`; none gone or changed. The engine STATES that the lead ruled the view added in n3040. Keys of
`config/look.json`: none added, gone or changed.

The times of the slow tests in this run (seconds; beside them batch 47's run, made the same way):

| Test | second laying | batch 47 |
|---|---|---|
| `tests/core/page.test.mjs` | 679.7 (alone) | 728.7 |
| `tests/hands/reading.test.mjs` | 336.4 | 360.0 |
| `src/perform/whole.test.ts` | 314.4 | 341.6 |
| `tests/creatures/whole-take.test.ts` | 248.8 | 258.2 |
| `tests/tools/determinism.test.mjs` | 226.5 | 244.1 |
| `tests/tools/seq.test.mjs` | 185.8 | 201.5 |
| `tests/tools/preset.test.mjs` | 181.4 | 196.2 |
| `tests/core/site.test.mjs` | 136.7 | 140.4 |
| `tests/creatures/alligator-gives-way.test.ts` | 110.6 | 115.8 |
| `tests/core/whole-take-draws.test.ts` | 107.0 | 116.5 |
| `tests/hands/page.test.mjs` | 98.4 | 102.5 |
| `tests/hands/emulator.test.mjs` | 73.9 | 72.7 |
| `src/walk/walk.test.ts` | 59.5 | 61.0 |
| `src/walk/pass.test.ts` | 40.4 | 42.1 |

## After the second laying: what is green, what is red, what is open

Written 3:22 PM MT, Dec 5, from the clock.

- GREEN: all five lines on `68a7e754`, alone, 2:32:56 PM to 3:22:09 PM MT, each exit 0. RED: nothing; no
  head was taken out.
- The pair on trial is green in the laying and stays: the engine's `94159423` with hands `fd5f9e85`
  (`tests/hands/emulator.test.mjs`, `tests/hands/reading.test.mjs`, `tests/scenes/hands-on-desk.test.ts` and
  `tests/core/view-cameras.test.mjs` are green in the run). Near's `4ad73258`, green by n3030 C on its own
  machine, is green whole here.
- Perform's `280fa6c7` is green on this tree with every other head: `src/perform/whole.test.ts` is green in
  the run, and the kept take, written again in `35c77e0e`, was held THE SAME by the take made inside the run.
- `public/models/spider/spider.glb`: 9,323,736 bytes, under 10,000,000, MEASURED by git on the head. The
  largest file under `public/`: `public/models/causeway/head-wrapped-in-roots.glb`, 9,334,132 bytes.
- The world's line prints another drawn sum than batch 47 (`5f8dc57f...d3f1` for `31bd7603...c71f`): the
  performer's take is another, and hero's, near's and far's files are in. Printed, not kept (n2420, point 4).
  The page's take hash stands (`03a35478...dd81`).
- The test builds (n3010, point 5), MEASURED on this run (`disk.log`, every 20 s, 147 readings): the most on the
  disk at once 754 MB (2:49:18 PM MT); left when the run ended, 0 MB; free on the disk after the run 8,958 MB.
- Logs of the run, copied aside: `out/work/kept-runs/b47s-68a7e75/run`. /tmp: 0 folders of `sound-test-*`
  older than 30 minutes before the run.
- The heartbeat: no push between 2:32 PM and the push of this text; the deciding run went alone in that time.
- `main` did not move under the laying, MEASURED by git: `4759d893` when the lines began and at the fetch of
  3:22 PM MT; the laying holds it.
- WAIT, for the next laying, each named green to me by its builder after these lines had begun: the look's
  `87245db1` (3:02 PM MT); hero's `74399ac5` (2:55 PM MT); far `6b7b8b2b` (3:12 PM MT); the walk's
  `54294623` (2:35 PM MT); hands `deb4a77d` (2:37 PM MT; the pair; its branch head `8631621d` is a merge of
  `main` and text over it); perform's `ef54130d` (2:47 PM MT; last; it carries one changed value of
  `config/showcase.json`, `performer.build.readCarryLowerM` 0.57 to 0.52, and moves the take again).
- NOT for a batch, by its builder's word: the engine's `agent/core-pack` `0f86de48`, a trial until the lead
  rules.
- NOT written by the tools: `hands.build.postHookBelowTopM` 0.15 to 0.2, which the hands STATE the lead ruled
  yes in n3040; `config/` is not a builder's.
