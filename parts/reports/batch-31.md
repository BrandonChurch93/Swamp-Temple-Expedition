# Batch 31: the report

Written by tools_builder, Dec 4, 2026, 6:50 PM MT, by the lead's note n2590 (5:14 PM MT).
Every line is MEASURED on this machine unless it says STATED or UNKNOWN. The logs are kept aside, outside git, under
`out/work/kept-runs/b31-c1cb54e/` (`run1/`, `run2/`, `pre/`, `bis/`).

## The heads

- Branch: `agent/tools-batch31b`, begun on batch 30's head to merge `0660956803094c4d3cedd47e6cf3c5c9aa5b183e`.
- The runs' head (the four twice, the take, the world's line): `c1cb54efbc9d7fb50a17e8680ccd3aa86dd4362b`.
- The head to merge: the branch's tip, which adds this report and `origin/main` to `c1cb54ef`; named in the mail.
  The four have not run on what lies after `c1cb54ef`.
- `agent/tools-batch31` (`88022c85`) is the first laying, with creatures in it. It was never run and is not to be
  merged; it stays where it is because no branch is pushed by force.

## The four lines, as printed

The four ran twice on `c1cb54ef`, each time alone, build first. The first run's test line was cut from outside; the
second is the proof.

### Run 2 (the proof), 6:22:02 to 6:50:10 PM MT; the tree unchanged by the run

1. `npm run build`: exit 0. `✓ built in 2.30s`
2. `npm test`: exit 0. `Test Files  212 passed (212)`; `Tests  2240 passed | 1 expected fail (2241)`;
   `Duration  1631.98s (transform 8.40s, setup 0ms, import 240.73s, tests 4609.08s, environment 20ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`

### Run 1, 5:43:20 to 6:11:01 PM MT: every test passed, but the line is no proof

1. `npm run build`: exit 0. `✓ built in 2.04s`
2. `npm test`: exit 143 at 6:09:37 PM MT; the log holds one line `Terminated`. The npm process was ended by a
   SIGTERM from outside, 52 s before its tests ended. Its vitest lived on and printed at 6:10:29 PM MT:
   `Test Files  212 passed (212)`; `Tests  2240 passed | 1 expected fail (2241)`;
   `Duration  1625.63s (transform 9.47s, setup 0ms, import 266.40s, tests 4545.81s, environment 21ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes; and 4. `npm run determinism`: exit 0,
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`,
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`. Both started while the last tests
   still ran (49 s side by side), so neither was alone.

Who ended npm is UNKNOWN (see below). No test failed and none was red by time, so I read the run as cut, not as red,
and ran the four once more; the lead was told at 6:11 PM MT, before the second run began.

The register on `c1cb54ef`: `node tools/parts.mjs --check`: exit 0.
`parts: 113 stand-in, 205 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder.`
(Batch 30: 126 stand-in, 189 built.)

## The kept take and the world's line

- The kept take was not written: it stands as batch 30 wrote it (39302 ticks, sum
  `765f4701a1096a246937b0e1075565717fe929a62da58a4f50f5a27aba91adb7`).
- Before the four (5:41:12 to 5:43:11 PM MT) and once more after the first four (6:11:01 to 6:13:01 PM MT), alone:
  `npm run perform -- --take whole`: exit 0; `npm run walk -- --inputs …`: exit 0
  (`walk: 0 set-backs, 479 cues, 200 steps of the table, 0 refused.`); `npm run take`: exit 0, both times
  `kept take: THE SAME: 39302 ticks, sum 765f4701a1096a246937b0e1075565717fe929a62da58a4f50f5a27aba91adb7, as tools/kept-take.json keeps it`
- The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
  alone, 6:13:01 to 6:21:46 PM MT: exit 0.
  `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
  `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
  `take hash a1991afac3f071fe82447298c658fffd53516aa0b730d1f03338ff980278eee4`
  (batch 30: `4f719b0a…`; the drawn sum is printed, not kept, by n2420 point 4.)

## The heads laid, in the lead's order

Each by `git merge --no-ff` with a message that names the branch and the commit; each head checked by git before it
was laid (it lies in the branch its builder or the lead named, no file in its diff imports bpy, no file over 50 MB).

| # | Whose | Head | The merge |
|---|---|---|---|
| 1 | walk, `agent/walk` (check 73) | `f1691e6a` | `a5c42a405fe0d5a8bf96e6cac6bd76740db6e230` |
| 2 | hero, `agent/hero` | `57b42e3f` | `241793fc7aafb9415d4109d159b3eb201ec0a89f` |
| 3 | the engine's words, `agent/core-state` | `f8f5fd6c` | `95245e8e5052a4108e1a481c2642b9182dd2d8ad` |
| 4 | hands, `agent/hands` | `89489297` | `33d9413b4a404040360bc7ae512471ebdccf7587` |
| 5 | perform, `agent/perform` | `89f4eef0` | `1792f6be70122dbb9e34cfbfffc02613c3f96d93` |
| 6 | look, `agent/look` | `dccd583f` | `3469bf7e49723909bbd142c9e9f074d1cc39c3e6` |
| 7 | far, `agent/scenes-far` (in the place of `3fdb0704`, which it holds; mailed green 5:33 PM MT) | `5bd1fb95` | `d559655c84f443c82abf5ae47c1c90c06adf6fa5` |
| 8 | near, `agent/scenes-near-logrun` (mailed green 5:29 PM MT) | `a25bfc22` | `3085590039678d631bc35c757f2a5d3b4b4e4b2a` |

- The register written again (mine) with head 2 and after head 8: `c1cb54ef`. `origin/main` (`128c56ce`) lay in
  batch 30's head already.
- Green by their builders: STATED in the lead's note for 1 to 6; by their own mails for 7 and 8.
- `config/showcase.json` over batch 30: 9 keys added, 0 gone, 5 changed. Named by the lead (n2590, point 2): the
  engine's `wordsFadeInSeconds`, `wordsFadeOutSeconds` (added, with their notes) and `wordsStrongerShadow01`,
  `wordsStrongerShadowSpreadTimes` (changed, with their notes). Named in no note of the lead: five under
  `units.escape.build` (`stone.models`, `stone.files.rough`, `stone.proudM`, `stone.proudNote`, `stoneNote`) and the
  change of `units.heart.build.stoneNote`, all far's. By the lead's word such a key is listed and does not hold the batch.

## Left out: creatures, and why

- `ff959719` (and `d12285d2`, mailed green at 5:36 PM MT, and `0a987e90`, mailed green at 6:17 PM MT: each holds
  the same commit) moves the performer's whole take, and no mail had stated the move. By n2420, point 3, the kept
  take was not written, the head was left out and the rest laid; the lead and creatures_builder were mailed in the
  same minute (5:40 PM MT).
- How it was found: laid with all nine heads (`agent/tools-batch31` `88022c85`) the take read
  `kept take: DIFFERS`, `ticks: 39302 made, 39302 kept (the same count)`,
  `sum: 974720cdfbd1eebc6f31fa16ce77dd404f5753d852e875a6e47d39b39b5151e8 made, 765f4701… kept`. The take was then made
  on the batch's merges one by one: `whole.take.json` is `7bc63e48…` (the kept one's) after walk, hero, the engine's
  words and hands, and `391e7ee3…` with creatures merged on top.
- What moves: 688 of 39302 ticks, ticks 38548 to 39245, in the escape: the head's turn in 677, the hands in 685,
  `turnDeg` in 278; the head's place moves 0 m in every tick; the turns differ from about the seventh decimal place.
- The commit is `9270d9b1` ("Alligator: the two of the escape float higher at their rests", the lead's key
  `creatures.alligator.build.escapeRestUpM`, 0.04). STATED by creatures_builder at 5:40 PM MT: it did not know of the
  move and had not measured the take across that commit; the cause it gives is that the performer's glance aims at
  where the animal lies. Whether the move is meant is the lead's to rule; asked at 5:40 PM MT, open.
- Also not laid, each mailed green after the batch was laid and named in no note of the lead: walk `1de7fdac`,
  hero `66a24b09`, far `76ae4619` and then `3834a6fd` (6:50 PM MT), look `bba63c68` (6:33 PM MT), near `5c92b47a` (6:28 PM MT, while the second run went), perform `683e07a2` (STATED by its builder to move the take: same length,
  `whole.take.json` `350ba372…`).

## The mends

- Head 2, hero: `parts/PARTS.json` alone met; it is written again by `npm run parts`, never brought over.
- No other file met; `ASSETS.md` merged by git with no clash. No clash in a builder's logic.

## The times of the slow tests (seconds; run 2, with run 1 and batch 30 beside it)

| Test | run 2 | run 1 | batch 30 |
|---|---|---|---|
| `tests/core/page.test.mjs` | 864.7 | 826.2 | 813.8 |
| `src/perform/whole.test.ts` | 510.6 | 516.6 | 580.4 |
| `tests/hands/reading.test.mjs` | 392.8 | 394.9 | 398.9 |
| `tests/creatures/alligator-gives-way-take.test.ts` | 277.3 | 275.6 | 328.8 |
| `tests/creatures/alligator-gives-way.test.ts` | 255.9 | 242.5 | 266.9 |
| `tests/tools/determinism.test.mjs` | 229.3 | 215.5 | 185.9 |
| `tests/tools/seq.test.mjs` | 182.8 | 169.6 | 168.0 |
| `tests/creatures/spider-falls-aside.test.ts` | 164.7 | 165.9 | 198.4 |
| `tests/core/whole-take-draws.test.ts` | 142.8 | 153.7 | 167.0 |
| `tests/tools/preset.test.mjs` | 131.9 | 137.6 | 147.2 |
| `tests/core/site.test.mjs` | 117.0 | 105.7 | 98.7 |
| `src/scenes/logrun/walk.test.ts` | 97.5 | 92.8 | 112.9 |
| `src/walk/pass.test.ts` | 89.5 | 88.7 | 129.5 |
| `tests/hands/page.test.mjs` | 88.3 | 78.8 | not listed |

No test was red by time in either run; none was run a second time alone. The whole test took 1632 s in run 2 and
1626 s in run 1, against 1744 s in batch 30, with five more files (212). `tests/core/page.test.mjs` is the slowest
and grows: 813.8, 826.2, 864.7 s.

## UNKNOWN

- Who ended the npm process of run 1. Nothing of mine ran a kill; the repo holds no `pkill`, `killall` or
  `process.kill`; the kernel's log holds no line of lost memory (3.1 GB free at the time). Seen once in the process
  list at 6:10:03 PM MT: `sh -c sleep 1; kill <pid>` with parent 1, which is not from the repo (the machine's own
  command runner). Batches 28 to 30 had no such end.
- Whether the heads look right together in a picture: no picture was opened for this batch.
- Which head of batch 28 moved the world's landing pictures (n2510, point 4): not traced.
- Free disk: `df -h /tmp` reads 7.9G free of 25G before run 1 and 7.7G before run 2; `/tmp/sound-test-*`: 0 folders,
  nothing removed. `work.freeDiskGb` asks 10.
- Why `npx tsc` took 1 s in run 2 where it took 3 s in run 1: not looked into; both printed nothing and ended 0.
