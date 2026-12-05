# Batch 32: the report

Written by tools_builder, Dec 4, 2026, 8:00 PM MT, by the lead's note n2610 (6:51 PM MT); the second run and the
lead's word of n2620 (7:54 PM MT) written in at 8:41 PM MT.
Every line is MEASURED on this machine unless it says STATED or UNKNOWN. The logs are kept aside, outside git, under
`out/work/kept-runs/b32-fbafc1a/` (`run/`, `run2/`, `alone/`, `pre/`, `bis/`, `oom.txt`).

## The heads

- Branch: `agent/tools-batch32b`, begun on batch 31's head to merge `b922932ac8c81a2734bb56770c4d139f0686f747`.
- The run's head (the four, the take, the world's line): `fbafc1af18ee430d3d28fd0dfd2c473c0e099280`.
- The head to merge: the branch's tip, which adds this report and `origin/main` to `fbafc1af`; named in the mail.
  The four have not run on what lies after `fbafc1af`.
- `agent/tools-batch32` (`2fb0bacd`, never pushed) is the first laying, with the hands' head in it. It was never run
  and goes into nothing.

## The five lines, as printed

The four ran twice on `fbafc1af`, each time alone, build first. The first run, with the runner's own three workers
side by side, is red on its second line: the machine ran out of memory. The second, with two workers by the lead's
word (n2620, point 2), is green and is the proof. The fifth line ran once, after the first four, alone.

### Run 2 (the proof), two workers, 8:10:25 to 8:38:45 PM MT; the tree unchanged by the run

The command of its second line: `npm test -- --maxWorkers=2` (the same tests; `npm test` is `vitest run`). Its wall
time: 27 min 25 s (8:10:27 to 8:37:52 PM MT); the whole four 28 min 20 s. With three workers the same line took
29 min 0 s and the four 29 min 56 s.

1. `npm run build`: exit 0. `✓ built in 2.05s`
2. `npm test -- --maxWorkers=2`: exit 0. `Test Files  214 passed (214)`; `Tests  2272 passed | 1 expected fail (2273)`;
   `Duration  1644.16s (transform 6.80s, setup 0ms, import 152.80s, tests 3097.07s, environment 20ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`

The kernel ended no process in this run (its log holds the two lines of run 1 and no third). A quiet sampler of the
run's own script read the memory every 10 s (`ps` and `free`, nothing else beside the run): the least still to be
had was 815 MB, at 8:20:48 PM MT (22 chrome processes, the largest 2,225,296 kB); the next least 1781 MB. Two workers
hold, with little to spare.

### Run 1, three workers, 7:15:36 to 7:45:32 PM MT: red on its second line; and the fifth line

1. `npm run build`: exit 0. `✓ built in 1.83s`
2. `npm test`: exit 1. `Test Files  2 failed | 212 passed (214)`; `Tests  3 failed | 2269 passed | 1 expected fail (2273)`;
   `Duration  1739.22s (transform 8.43s, setup 0ms, import 169.08s, tests 4616.47s, environment 22ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (7:45:32 to 7:55:17 PM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash ec2b66a66440000a909bde6caef9d3e89cc9fc269c6ac929b040ff5038a271cc`
   (batch 31: `a1991afa…`; the drawn sum is printed, not kept, by n2420 point 4.)

### The three red tests of run 1, and each file once alone

| Test | Whose folder | In the four | Alone, 7:55:33 to 7:59:17 PM MT |
|---|---|---|---|
| `tests/hands/page.test.mjs`, "are taken and put away in the headset emulator …" | hands | `Error: Test timed out in 240000ms.` (the file 326.4 s) | passed, 35.0 s (the file: 3 of 3 passed, 59.9 s) |
| `tests/tools/determinism.test.mjs`, "draws the frames of a take in the world in a run, out of order and alone in fresh processes …" | tools | the tool ended with `determinism: page.evaluate: Target crashed` after 165.8 s (not by time) | passed, 134.1 s |
| `tests/tools/determinism.test.mjs`, "makes no proof of a take that brings a hand to the head at a frame it draws …" | tools | `Error: Test timed out in 240000ms.` | passed, 22.1 s (the file: 3 of 3 passed, 160.5 s) |

The cause, as far as measured: the machine ran out of memory inside the test line.

- The kernel's log holds two lines `Out of memory: Killed process … (chrome)`, at 7:30:54 PM MT (anon-rss 660,332 kB)
  and at 7:35:12 PM MT (anon-rss 1,721,948 kB), each a global lack (`constraint=CONSTRAINT_NONE`, `global_oom`). The
  machine has 7957 MB. None came in the alone runs or in the fifth line. Copied to `oom.txt` beside the logs.
- Alone, sampled every 5 s: while `tests/hands/page.test.mjs` ran, the memory still to be had fell from 7190 MB to
  3286 MB (13 chrome processes, the largest 1,913,204 kB); while `tests/tools/determinism.test.mjs` ran, to 5224 MB
  (9 chrome processes, the largest about 1,060,000 kB). In the test line three files run side by side, and
  `tests/core/page.test.mjs` holds a page for most of it; the three together ask for more than the machine has.
- `tests/core/page.test.mjs` alone, measured after that (8:00:58 PM MT on; cut off after nine minutes when the
  lead's word for run 2 came, so its end is not known): the memory still to be had fell to 2198 MB (13 chrome
  processes, the largest 2,780,148 kB).
- Nothing of mine ran beside the four: four mails were saved as text files and logs were read.
- The cure for a lost graphics context (`4ef9f306`) does not cover a browser that the kernel ends: the tool says one
  line and exits, which is what the second test saw. That is as n2590, point 1, has it (a lost context is drawn
  again; a crash is not hidden).

The register on `fbafc1af`: `node tools/parts.mjs --check`: exit 0.
`parts: 85 stand-in, 235 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder.`
(Batch 31: 113 stand-in, 205 built.)

## The performer's take: what moved, which ticks, from what to what

The kept take is written anew in this batch (`0a6184b4`, `tools/kept-take.json` alone), by n2610, points 2 and 3.

- Kept before (batch 30 and 31): 39302 ticks, sum `765f4701a1096a246937b0e1075565717fe929a62da58a4f50f5a27aba91adb7`.
- Kept now: 39302 ticks, sum `78204313d49d1b85133dab980730f3bfd5fa1c57ade209ff9c0ec99f1ac66557`.
- After the four, the take made again on `fbafc1af`: `kept take: THE SAME: 39302 ticks, sum 78204313d49d1b85133dab980730f3bfd5fa1c57ade209ff9c0ec99f1ac66557, as tools/kept-take.json keeps it`
  (`walk: 0 set-backs, 479 cues, 200 steps of the table, 0 refused.`)

Two heads move it, each stated; no tick is added or lost, and the head's place is the same in every tick. The take
was made on the batch's merges one by one (`npm run build`, `npm run perform -- --take whole`; the sums below are the
sha256 of `out/work/takes/whole.take.json`, which is not the kept sum's form but moves with it):

| After the merge of | Ticks | `whole.take.json` | Ticks that differ from the row above |
|---|---|---|---|
| near `5c92b47a` (`d43fe127`) | 39302 | `7bc63e4831b85afc2b96b4b813e28d2c3bfdc4ef08e3dcf22b52dd42bf0404e9` | 0 against batch 31's take |
| creatures `8b519700` (`4af40d09`) | 39302 | `391e7ee344e9cd70415518222fdc35d7b345047f5f23b748fdc0a7aa353f4fc6` | 688, ticks 38548 to 39245 |
| look `bba63c68` (`17a4b4f0`) | 39302 | the same | 0 |
| perform `60866e36` (`10f5b429`) | 39302 | `3b09ee64b1932419466ed7491ca07e016abf307307c96b999602ac83a2b0389f` | 1516, ticks 16296 to 31061 |
| tools `4ef9f306`, near `f0501493`, the register (`ee58b14f`) | 39302 | the same | 0 |

1. Creatures, `8b519700` (it holds `9270d9b1`, "Alligator: the two of the escape float higher at their rests",
   `creatures.alligator.build.escapeRestUpM` 0.04). Ruled meant in n2610, point 2. Ticks 38548 to 39245, in the
   escape (entered at tick 32411): of these 698 ticks 688 differ; the head's turn in 677, the hands in 685, `turnDeg`
   in 278; `move` and `grip` in none; the head's place moves 0 m. From: his glance at where the animal lay. To: his
   glance at where it rests 0.04 m higher (STATED by creatures_builder; on its own tree it counts 387 ticks, 38,036
   to 38,439, because its tree does not hold the same other heads).
2. Perform, `60866e36`. Stated by perform_builder in its mail of 6:14 PM MT ("the raised lantern stands elsewhere";
   the keys under `performer.build.lanternLook`). Ticks 16296 to 31061, from the roots (entered at tick 16014) into
   the heart (entered at tick 29774): 1516 ticks differ, in the hands alone; the head's turn, the head's place,
   `turnDeg`, `move` and `grip` are the same in every tick. From: the lantern raised where `lanternLook` had it
   before. To: where its four changed numbers have it now.
   Its builder's own sums (`whole.take.json` `350ba372…1d75b`, `whole.inputs.json` `1d7481c9…e588`) are those of its
   own tree, which does not hold creatures' move; the batch's are `3b09ee64…389f` and `127e1750…82e5`.

## The heads laid, in the lead's order

Each by `git merge --no-ff` with a message that names the branch and the commit; each head checked by git before it
was laid (it lies in the branch the lead named, no file in its diff imports bpy, no file over 50 MB).

| # | Whose | Head | The merge |
|---|---|---|---|
| 1 | walk, `agent/walk` (check 74) | `1de7fdac` | `4df01b7aea32edf222416c63179beda5613ecd3f` |
| 2 | hero, `agent/hero` | `656031c8` | `3239be613b16b0ffa96bde1afe22f3807944bb3b` |
| 3 | far, `agent/scenes-far` (it holds `76ae4619`) | `3834a6fd` | `2ad4d76509aaef369517e58d39e798ea691d286f` |
| 4 | near, `agent/scenes-near-logrun` | `5c92b47a` | `d43fe127b82c14e9379fb18b13c27887cde3995c` |
| 5 | creatures, `agent/creatures` (it holds `9270d9b1`) | `8b519700` | `4af40d0979ac40f7e3fd014a81fe6bf15827f29d` |
| 6 | look, `agent/look` | `bba63c68` | `17a4b4f037f98597fe2811fafb23727279298d81` |
| 7 | perform, `agent/perform` (the newest head its own four passed) | `60866e36` | `10f5b429e1cc8f7009bb80458624b98af60ebb00` |
| 8 | tools, `agent/tools` (the cure for a lost graphics context) | `4ef9f306` | `6d597a2e5331ef03ad8a206ac4de1ba143d14df7` |
| 9 | near once more, in the place of `5c92b47a`, which it holds (mailed green to me 7:12 PM MT, before the four began) | `f0501493` | `38523e9007c4c7f761ee9676c2d52000cbfd2078` |

- Then the register written again (`ee58b14f`), the kept take (`0a6184b4`) and `origin/main` `b41bb516`
  (`fbafc1af`; over `096d8407` it changes `kit/PROGRESS.md` alone).
- Green by their builders: STATED in the lead's note n2610 for 1 to 8; by its builder's mail for 9.
- Not laid, mailed to me while the first four ran (batch 33 takes them by n2620, point 4, but for walk's): far `4be35665` (green, 7:28 PM MT; it
  holds `3834a6fd`), creatures `4fe48593` (green, 7:38 PM MT; STATED to move no tick over `8b519700`), walk `e6deb160`
  (7:31 PM MT; STATED by its builder to move every tick of the take and to be for no batch before the lead's word).
- Not laid, though mailed green: look `19959f9d` (7:11 PM MT; `bba63c68` with its report and main: the note names
  `bba63c68`); perform `683e07a2` (`60866e36` with its report and main: the note asks for the head its four passed).
- `config/showcase.json` over batch 31: 2 keys added, 0 gone, 6 changed. Named by the lead (n2590):
  `creatures.alligator.build.escapeRestUpM` and its note (added). Named in no note of the lead: perform's
  `performer.build.lanternLook.leftM`, `.belowM`, `.aheadM`, `.nearestM` and `performer.build.lanternLookNote`
  (changed; named in its builder's mail), and `units.gate.build.stoneNote` (changed). By the lead's word such a key
  is listed and does not hold the batch.

## Left out: hands, and why

- `6c8cb44e` (the report alone on `20b270d0`) moves the performer's whole take, and no mail to me states the move. By
  n2420, point 3, the kept take was not written for it, the head was left out and the rest laid; the lead and
  hands_builder were mailed in the same minute (7:14 PM MT).
- How it was found: laid with all nine heads (`agent/tools-batch32` `2fb0bacd`) the take read
  `kept take: DIFFERS`, 39298 ticks made against 39302 kept, sum
  `cf63541577b09a0675e7ea24002986d2844c7875f8d4566b96ce8bf71946e074`. Made merge by merge, `whole.take.json` is
  `3b09ee64…389f` before the hands' head (39302 ticks) and
  `f4e49f00eb2bd8649b9398db63bfbda5e46cf2fe9e2e4209cf5504495b408d08` with it (39298 ticks).
- What moves: the take is 4 ticks shorter. The first tick that differs is 1523, on the landing (the head's turn,
  from about the fifth decimal place; then the hands). Of the 39298 ticks 36422 differ, most of them by the shift:
  the head in 35973, the hands in 36308, `turnDeg` in 13432, `move` in 19697, `grip` in 26; the head's place moves
  by 0.0414 m at the most (tick 1567).
- The likely commit, read from the head's diff and not bisected inside it: `cb9a0ae6` ("The post's hook, its second
  form"), which changes `hands.build.postHookOutM` from 0.15 to 0.125: the lantern hangs elsewhere on the mooring
  post, and he reaches for it there. No head of this batch holds `20b270d0`.
- The lead's word (n2620, point 1, 7:54 PM MT): the move is meant; it is the hook's number. hands_builder stated it
  to me at 8:11 PM MT. The hands' newest green head goes first into batch 33, and the kept take is written again there.

## The mends

- Head 2, hero: `parts/PARTS.json` alone met; it is written again by `npm run parts`, never brought over.
- Heads 3, 4 and 9: `ASSETS.md` met where two helpers added rows at its end; every row is kept, in the order of
  their times (n2480, point 3): far 5:41 PM MT, near 5:55 PM MT twice, far 6:00 PM MT, near 6:39 PM MT twice.
- No other file met. No clash in a builder's logic.

## The times of the slow tests (seconds; run 2, with run 1 and batch 31's second run beside it)

| Test | run 2, two workers | run 1, three workers | batch 31, three workers |
|---|---|---|---|
| `tests/core/page.test.mjs` | 765.2 | 1245.5 | 864.7 |
| `tests/hands/reading.test.mjs` | 314.1 | 405.0 | 392.8 |
| `src/perform/whole.test.ts` | 220.2 | 291.5 | 510.6 |
| `tests/creatures/whole-take.test.ts` | 211.1 | 192.9 | not listed |
| `tests/tools/determinism.test.mjs` | 176.2 | 459.2 | 229.3 |
| `tests/tools/seq.test.mjs` | 150.8 | 204.4 | 182.8 |
| `tests/tools/preset.test.mjs` | 118.6 | 192.2 | 131.9 |
| `tests/core/site.test.mjs` | 114.1 | 141.6 | 117.0 |
| `tests/core/whole-take-draws.test.ts` | 103.9 | 132.3 | 142.8 |
| `tests/creatures/alligator-gives-way.test.ts` | 101.4 | 137.9 | 255.9 |
| `tests/hands/page.test.mjs` | 70.7 | 326.4 | 88.3 |
| `tests/hands/emulator.test.mjs` | 58.8 | 94.8 | not listed |
| `src/walk/walk.test.ts` | 51.1 | 56.5 | not listed |
| `src/walk/pass.test.ts` | 38.1 | 44.9 | 89.5 |

In run 1 the two red files and `tests/core/page.test.mjs` (1245.5 s) ran while the machine was short of memory.
`tests/creatures/whole-take.test.ts` is new in this batch and stands for the two take files of the alligator that are
gone (277.3 s and 255.9 s in batch 31). `tests/core/page.test.mjs` is the engine's to mend in this round (n2610,
point 5). With two workers the sum of the tests' own times falls from 4616 s to 3097 s and the line is 95 s shorter.

## UNKNOWN

- Which page each browser the kernel ended had open, and which head of the batch makes the pages heavier than in
  batch 31 (85 stand-ins now, 113 then: more built models are loaded). How much memory the same tests took in
  batch 31 was not measured.
- Whether two workers hold on a heavier tree than this one: 815 MB were left at the least.
- Which commit inside the hands' head moves the take: `cb9a0ae6` by its diff and by its builder's word (STATED,
  8:11 PM MT); not measured commit by commit.
- Whether the heads look right together in a picture: no picture was opened for this batch.
- Which head of batch 28 moved the world's landing pictures (n2510, point 4): not traced.
- Free disk: `df -h /tmp` reads 7.3G free of 25G before the run; `/tmp/sound-test-*`: 0 folders, nothing removed.
  `work.freeDiskGb` asks 10.
