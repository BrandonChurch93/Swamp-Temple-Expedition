# Batch 47 (n3040)

Written 2:26 PM MT, Dec 5, from the clock. Branch `agent/tools-batch47`, begun on `866be60b`, batch 46's green head to
merge (its text is `parts/reports/batch-46.md`).

## The heads that went in, in the order batch 40 was laid

Each is named by the lead's note n3040 (1:16 PM MT, Dec 5), or named green to me by its builder after it ("each
further head named green"). Each was checked by git first: the commit named, on its builder's branch, not in
`origin/main`, no file in its diff imports `bpy`, none over 50 MB (the largest that a head brings: hero's
`public/models/causeway/fallen-head-in-the-water-left.preview.glb`, 4,991,704 bytes). Each merged unedited.

1. The tools' own, commit `89fb2fae` (n3030, point 3): the three other limits of 240 s in the tools' tests are
   600 s: two cases of `tests/tools/seq.test.mjs` and one of `tests/tools/preset.test.mjs`. The limits alone
   change; no case is thinned.
2. the look's `584aff33561c958285174f50dd6f10b11fc56b67` (`agent/look`, merge `67a3f55c`, clean), over
   `8df7a274` of batch 46. Green by its four run alone (201 files, 2,222 passed), STATED in its mail of 1:17 PM
   MT.
3. hero's `56937e5e80b129a6cada919c99c56049d7ed40c6` (`agent/hero`, merge `97077664`, clean), over `cc07d728`
   of batch 46: the fallen heads' take 13. Green by n3030 C, STATED in its mail of 1:04 PM MT: 212 of 213
   files, the one red the world's case of `tests/tools/determinism.test.mjs` by its limit alone (245.7 s of
   240 s under load), alone after it 127.0 s. That limit is 600 s since batch 46. The branch's tip `4904d452`
   is not laid.
4. near: nothing newer named; `f4537389` of batch 46 stays.
5. far `c469c7c99b229a7945793c1a8fe7ceb6e0d74d50` (`agent/scenes-far`, merge `f03a8a5c`, clean), over
   `7f34da38`. Green by its own four (207 files, 2,244 passed), STATED in its mails of 12:45 and 1:20 PM MT.
   Its newer `49a19985` is NOT laid: its builder has not named it green.
6. the walk's `9cdf75fae9f37800f492863c796a67d87aa3008a` (`agent/walk-rooms`, merge `24d3ee7f`), named green to
   me by its builder at 1:23 PM MT, after n3040: green by n3030 C, STATED: the one red the world's case of
   `tests/tools/determinism.test.mjs` by its limit alone (240 s), alone 145.6 s. One clash: `ASSETS.md`, mended
   as n2680, point 1, has it (3 lines more).
7. creatures `1cc681d30c57369b3f328be050f5876f2c2f772a` (`agent/creatures`, merge `046e8c51`, clean), which
   holds `a54cc017` and `299e5a85`. Green whole by its own four (198 files, 2,146 passed, no red by time),
   STATED in its mail of 1:11 PM MT. `public/models/spider/spider.glb`: 9,323,736 bytes, under 10,000,000
   (MEASURED on the batch's head).
8. the engine's `d1bdefc29729418c9b71b64034fb5f60e3c497df` (`agent/core-state`, merge `607c4293`, clean), ON
   TRIAL in a pair with the hands' head, over `fd3d85b3`: the meshopt decoder in `src/core/models.ts` and a
   notice rule in `src/build/notices.ts`. Alone it has the same two reds, STATED by its builder:
   `tests/hands/emulator.test.mjs` and `tests/hands/reading.test.mjs`. Its branch's tip `b5720b99` (a merge of
   `main` over it) is not laid: the head that ran is.
9. hands `fd5f9e85adc20aeff9e408325223321c8c502613` (`agent/hands`, merge `b824abf9`), ON TRIAL, the other of
   the pair, over `71e0a785`; it holds `bfcbc677`. Alone it has one red, STATED by its builder:
   `tests/scenes/hands-on-desk.test.ts` on main's value; on this tree, by itself, that file is green
   (MEASURED before the lines, with the tests of `src/scenes/crossing` and `src/scenes/causeway`: 11 files, 89
   passed). One clash: `ASSETS.md`, as above (3 lines more). The hands' mail says that `lantern.glb`,
   `idol.glb` and `disc.glb` change and that a kept frame showing them is the tools' to write again: the tools
   keep no frame, only `tools/kept-take.json`, and that does not move.

`origin/main` moved while the lines ran: `ca2e0313` when they began (held by the batch), `4759d893` at the fetch of 2:26 PM MT (two commits more, `5efbdfc0` and `4759d893`: `kit/CLOCK.json` and `kit/PROGRESS.md` alone). It is merged in after this text, before the push; the five lines ran on `668bc569`, which lacks those two files' change.

The performer's whole take does not move: `npm run take` printed THE SAME against `tools/kept-take.json` (39,828
ticks, sum `66de8156c8e2dd8c685626ffc3cd942563ac81c02b329f3636e7d4eaebf6f122`) before the lines.
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `668bc569`): 89 stand-in, 245
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`: hero's patch of `world/layout.json` is NOT in this batch (it
was measured on a scratch tree; see the end of this text). Free on the disk before the run: 9,051 MB; no test
build lay there.

## The five lines, as printed

The four ran once on `668bc569` (`668bc5690d2728d3e2457bdd8e6f1c7602482f89`), alone, build first, 1:34:57 PM to 2:14:07 PM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 230 files
with it, 229 without it.

1. `npm run build`: exit 0. `✓ built in 2.80s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 229 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 26 min 0 s
   (1:35:01 PM to 2:01:01 PM MT). `Test Files 229 passed (229)`; `Tests 2391 passed | 1 expected fail (2392)`;
   `Duration 1559.35s (transform 7.29s, setup 0ms, import 164.79s, tests 2912.91s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 12 min 11 s
   (2:01:01 PM to 2:13:12 PM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 730.57s (transform 1.16s, setup 0ms, import 1.56s, tests 728.73s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (2:14:07 PM to 2:26:01 PM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 31bd76033b0b935af51e26124d6288c3d0dc7a5a928ba51c343368374795c71f`
   (batch 46: `70d699836b614c26086d13456feaff7db5361bc979f57993dae980d5e7f10fcb`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39828 ticks, sum 66de8156c8e2dd8c685626ffc3cd942563ac81c02b329f3636e7d4eaebf6f122, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 481 cues, 194 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 229 files with two workers the least free was 2,415 MB at 1:52:03 PM MT (13 chrome processes, 5,438,976 kB together, the largest 2,080,008 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,806 MB at 2:10:36 PM MT (13 chrome processes, 6,420,692 kB together, the largest 3,013,144 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 229 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in batch 47 over `866be60b`, read by code (n2590, point 2): none added, gone
or changed. Keys of `config/look.json`, the look's own, all from the look's head: 151 added, 30 changed, none
gone. Added: nine rows more of `surround.sideLightByPlace` (`Round stone door`, `Door lintel`, `Door jamb,
right`, `Wall above the lintel`, `Passage wall, left`, `Temple front, base tier, right`, `Temple front, second
tier, right`, `Temple front, third tier, right`, `Top blocks, right`; each `surface`, `toLight`, `colour`,
`strength`, `shade01`, `easeM` and their notes) and one surface, `surfaces.byName.gate-root-bark` (43 keys).
Changed, numbers (each with its note): `surround.sideLightByPlace` of the crossing's fallen head `shade01` 0.2
to 0.03; `alligator-hide` `sheetTint` and `rim01` 0.6 to 0.1; `alligator-teeth` `roughness01` 0.3 to 0.6;
`round-door-stone` and `gate-front-stone` `colour` and `moss01`; `torrent-water` `colour`, `roughness01`,
`grainM`, `reliefM`, `through01` 0 to 0.5 and `secondTint`; `fallen-causeway-head-stone-pale-with-lichen`
`moss01` 0.25 to 0.39. The whole list by code: `node out/work/b34/lookkeys.cjs 866be60b HEAD config/look.json`.

The times of the slow tests in this run (seconds; beside them batch 46's run, made the same way):

| Test | batch 47 | batch 46 |
|---|---|---|
| `tests/core/page.test.mjs` | 728.7 (alone) | 601.8 |
| `tests/hands/reading.test.mjs` | 360.0 | 341.9 |
| `src/perform/whole.test.ts` | 341.6 | 330.1 |
| `tests/creatures/whole-take.test.ts` | 258.2 | 258.7 |
| `tests/tools/determinism.test.mjs` | 244.1 | 209.6 |
| `tests/tools/seq.test.mjs` | 201.5 | 179.1 |
| `tests/tools/preset.test.mjs` | 196.2 | 164.5 |
| `tests/core/site.test.mjs` | 140.4 | 141.0 |
| `tests/core/whole-take-draws.test.ts` | 116.5 | 111.3 |
| `tests/creatures/alligator-gives-way.test.ts` | 115.8 | 111.1 |
| `tests/hands/page.test.mjs` | 102.5 | 88.8 |
| `tests/hands/emulator.test.mjs` | 72.7 | 67.7 |
| `src/walk/walk.test.ts` | 61.0 | 55.0 |
| `src/walk/pass.test.ts` | 42.1 | 40.4 |

## After batch 47: what is green, what is red, what is open

Written 2:26 PM MT, Dec 5, from the clock.

- GREEN: all five lines on `668bc569`, alone, 1:34:57 PM to 2:26:01 PM MT, each exit 0. RED: nothing; no
  head was taken out.
- The pair on trial is green in the batch and stays: the engine's `d1bdefc2` with hands `fd5f9e85`
  (`tests/hands/emulator.test.mjs`, `tests/hands/reading.test.mjs` and `tests/scenes/hands-on-desk.test.ts`
  are green in the run). Near's `f4537389` of batch 46 stays.
- `public/models/spider/spider.glb` in this batch: 9,323,736 bytes, under 10,000,000, MEASURED by git on the
  head. The largest file under `public/`: `public/models/causeway/head-wrapped-in-roots.glb`, 9,334,132 bytes.
- The world's line prints another drawn sum than batch 46 (`31bd7603...c71f` for `70d69983...0fcb`): the
  look's rows, hero's fallen heads, far's and creatures' files and the hands' three models are in. Printed,
  not kept (n2420, point 4). The page's take hash stands (`03a35478...dd81`). The kept take stands.
- The three limits raised in this batch (n3030, point 3) were not needed by this run: `tests/tools/seq.test.mjs`
  201.5 s and `tests/tools/preset.test.mjs` 196.2 s for the whole files. `tests/tools/determinism.test.mjs`
  244.1 s for the whole file.
- The test builds (n3010, point 5), MEASURED on this run (`disk.log`, every 20 s, 153 readings): the most on the
  disk at once 755 MB (2:01:21 PM MT); left when the run ended, 0 MB; free on the disk after the run 9,024 MB.
- Logs of the run, copied aside: `out/work/kept-runs/b47-668bc56/run`. /tmp between runs: 0 folders of
  `sound-test-*` older than 30 minutes before the run.
- The heartbeat: no push between 1:34 PM and the push of this text; the deciding run went alone in that time.
- WAIT, for the next laying, each named green to me by its builder after the lines began (1:34:57 PM MT): near's
  `4ad73258` (1:36 PM MT; green by n3030, C: six reds by time or an ended page, those six files alone 127 of
  127); perform's `280fa6c7` (1:39 PM MT; green by its four on batch 42 with its own `src/perform`; the whole
  take there 38,608 ticks, so `tools/kept-take.json` will be written again with it); far `49a19985` (1:45 PM
  MT; green whole; over `c469c7c9`); hero's `cdbac6cc` (2:01 PM MT; green whole; over `56937e5e`); the
  engine's `94159423` (2:13 PM MT; the view `flooded.under` in `config/showcase.json`; its two reds alone are
  the hands' tests, green in this batch). They are laid on this batch next, as `agent/tools-batch47-second`,
  perform last; this batch stands by itself if that laying is red.
- NOT in this batch, and not to be laid by a builder (n3042): hero's patch of `world/layout.json`. MEASURED on a
  scratch tree over batch 46 (`866be60b`), never committed, 12:46:57 to 1:11:31 PM MT: 225 of 227 files green,
  2,372 tests passed, 3 red, all three hero's own: two in `src/scenes/causeway/sample/before.test.ts` and one
  in `src/scenes/causeway/sample/head.test.ts`. `tests/core/page.test.mjs` alone on that tree: ended by a
  signal the first time (no red, no green), green the second, 69 of 69, 608.66 s. `npx tsc` exit 0. The
  patched file's sha256, MEASURED: `25ac283074479457c5370369f16167dc9906e03a27c7a7386b7ddab9f6701153`; hero
  STATED `934c4cd9b29444e1146983e65afd66e4f55385156eda92fb91d271ccc136ef22`: the two differ, both named.
