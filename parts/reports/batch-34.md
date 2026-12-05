# Batch 34: the report

Written by tools_builder, Dec 4, 2026, 11:04 PM MT, by the lead's notes n2680 (9:28 PM MT), n2690 (9:38 PM MT),
n2710 (9:57 PM MT), n2730 (10:17 PM MT), n2740 (10:25 PM MT) and n2750 (11:01 PM MT). Every line is MEASURED on this machine unless it says STATED or UNKNOWN. Batch 34 is what the
second laying of batch 33 held, laid again on top of batch 33's head for main, `4d4705a0` (n2710, point 3), without
the one head that turned that laying red (look `c7252ae6`; `parts/reports/batch-33.md` has the search), and with the
heads the lead named since. The logs are kept aside, outside git, under `out/work/kept-runs/b34-442cfb2/`.

## The heads

- Branch: `agent/tools-batch34`, begun on `4d4705a0c2931dafbcc2846726b6d98989ae602c`.
- The run head of the first laying (the four, the take, the world's line): `442cfb2bddc036a9c136bb97311b07f042bf0505`.
- The head to merge: named in the mail. What lies after `442cfb2b` on the branch when this report is committed is
  the two reports and `origin/main`; the four have not run on that.

## The five lines of the first laying, as printed

The four ran once on `442cfb2b`, alone, build first, with two workers, 10:09:40 to 10:42:46 PM MT;
the tree unchanged by the run (status: 0 changed). The command of the second line: `npm test -- --maxWorkers=2`; its wall
time 32 min 10 s (10:09:42 to 10:41:52 PM MT).

1. `npm run build`: exit 0. `✓ built in 2.07s`
2. `npm test -- --maxWorkers=2`: exit 1. `Test Files  1 failed | 216 passed (217)`; `Tests  1 failed | 2297 passed | 1 expected fail (2299)`;
   `Duration  1929.53s (transform 6.88s, setup 0ms, import 161.58s, tests 3657.86s, environment 21ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (10:42:46 to 10:52:50 PM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 8c19ceb2974454037a2a819233f1245c5f4120dd9d850b9a013395e403457262`
   (batch 33: `676b33d0…`; the drawn sum is printed, not kept, by n2420 point 4.)
   The take made again after the four: `kept take: THE SAME: 39776 ticks, sum c2a43f0bf1056722b74b0f0a970302f107c4c2762e2d9b25a93db5b994babd6b, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 474 cues, 197 steps of the table, 0 refused.`)

Memory, read every 10 s through the four: the least free was 55 MB at 10:20:02 PM MT (24 chrome processes, the largest 2,593,544 kB); the next least 246 MB.
One browser was ended by the machine at about 10:20 PM MT; the next section has it.

## The red of the whole run, and the file alone

The whole run's one red, as printed (line 2 above: `Test Files  1 failed | 216 passed (217)`,
`Tests  1 failed | 2297 passed | 1 expected fail (2299)`):

- File: `tests/core/page.test.mjs`, the engine's folder; 69 tests, 1 failed, 932,881 ms in the whole run.
- Test: "the world on the page > on the site as it ships, a look is of the part it is given: ...", line 2415:
  `AssertionError: boardwalk.loose-plank-standing-on-end-at-the-break, built: its own pixels in the look, over the
  whole view's 1910: expected 0 to be greater than 1910`.
- The machine ended a browser under that run. The kernel's log: `Out of memory: Killed process 24895 (chrome)
  total-vm:55664060kB, anon-rss:2608972kB`. Free memory read every 10 s: 1,214 MB at 10:19:12 PM MT, 246 MB at
  10:19:22 PM MT (24 chrome processes, 7,667,724 kB together), 55 MB at 10:20:02 PM MT; no reading between the last
  two, the reader itself stood for 40 s. The log holds no line "has been closed"; the red is the assertion above.
  The machine: 7,957 MB, 4 cores, no swap; two workers (n2620, point 2).
- `tests/hands/reading.test.mjs` passed in that run (497,861 ms), and every other file.

The file alone, on the same commit `442cfb2b`, one worker, nothing beside it (n2450: "run it once alone and name both
results"; n2620, point 3: "The red files alone, one worker, both results named, and I rule."), 10:53:04 to
11:02:55 PM MT, `npx vitest run --maxWorkers=1 tests/core/page.test.mjs`: exit 0.
`Test Files  1 passed (1)`; `Tests  69 passed (69)`; `Duration  590.10s (transform 1.14s, setup 0ms, import 1.65s,
tests 588.27s, environment 0ms)`. The least free memory in it: 2,132 MB at 11:01:07 PM MT (13 chrome processes, the
largest 2,727,892 kB). No browser was ended (the kernel's log holds no new line). The tree unchanged by the run.

Both results: RED in the whole run with a browser ended by the machine; GREEN alone, 69 of 69. No third whole run
was made (n2620, point 3). Two lines of the lead's notes meet here, and both are named: n2620, point 3, "both
results named, and I rule", and n2750 (11:01 PM MT, written before the alone run's end reached the lead), ASK 3:
"Where the machine ends a browser again, say so with the free memory you measure, and run that file once more before
you call it red." Reading taken, the newer note's: the file ran once more, alone, and is green, so the first laying
is not called red; whether it goes onto `main` so is the lead's to rule. From the second laying on that file runs by
itself, in a process of its own after the others, inside the same four (n2750, ASK 3).

The register on `442cfb2b`: `node tools/parts.mjs --check`: exit 0.
`parts: 85 stand-in, 243 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder.` (Batch 33: 85 stand-in, 238 built.)

## The performer's take: which ticks, from what to what

Written by me in a commit of `tools/kept-take.json` alone (`4ad1c258`), right after the merge that moves it
(n2620, points 4 and 6). The move is meant: n2680, point 2, "perform_builder's mailed count and sum are its statement
of the move."

- Which head: perform `35f219c7` alone (MEASURED by stage in batch 33's second laying: before it `whole.take.json`
  is `f4e49f00eb2bd8649b9398db63bfbda5e46cf2fe9e2e4209cf5504495b408d08`, after it
  `f30be01528d2100108fc24ea5f33d104127a45559f1cb18cf8ac1804eaa45b6f`). Creatures `1a165b3b`, far `d69e78d3`, near
  `be12023a` and hero `6bb0c96c` move no tick: with them laid, the take made on `0597d56d` has the bytes it had on
  batch 33's second laying, and `tools/kept-take.json` of `4ad1c258` is byte for byte that of `32802842`.
- From: 39298 ticks, sum `cf63541577b09a0675e7ea24002986d2844c7875f8d4566b96ce8bf71946e074` (batch 33).
- To: 39776 ticks, sum `c2a43f0bf1056722b74b0f0a970302f107c4c2762e2d9b25a93db5b994babd6b`.
- Which ticks: the first tick that differs is 16464, in the hall of roots; ticks 0 to 16463 are the same. From there
  to tick 39297 22834 ticks differ: the head and the hands in all 22834, `turnDeg` in 15666, `move` in 14460, `grip`
  in 2659. The head's place moves by 1.0537 m at the most (tick 24089). 478 ticks more at the end.
- The length: 662.93 s (11.05 min); 19650 frames to 19889. 77 of the 77 acts.
- Where he enters each part: the landing to the roots at the same ticks (boardwalk 2546, crossing 4641, causeway
  7160, gate 10964, log run 13999, roots 16014); the flooded hall 23180 before and 23242 after, the side room 26698
  and 26766, the heart 29774 and 29932, the escape 32411 and 32887.
- Both sums of the files (n2420, point 4(1); n2680, point 2): its builder mails `whole.take.json`
  `b55d12014030f8730fc2364b61eb452e3931100de7df9aafb9beae238e063b30` and `whole.inputs.json`
  `71c9845850018c24267d57feea04c770324da666e5224595697e9651da66583f`, of its own tree (STATED); the batch's tree gives
  `f30be01528d2100108fc24ea5f33d104127a45559f1cb18cf8ac1804eaa45b6f` and
  `9e7b1d7ca4b1528524a7e7531d8c09394d6ff7830fd5777bcd6b4206b0b0fb1d` (MEASURED). Both 39776 ticks; the bytes differ
  since its tree lacks the hands' hook and the other heads of batches 28 to 33.

## The heads laid, in the lead's order

Each by `git merge --no-ff` with a message that names the branch and the commit; each head checked by git before it
was laid (it is the commit its builder mailed, it lies in the branch named, no file in its diff imports bpy, no file
over 50 MB: the largest 8,780,348 bytes).

| # | Whose | Head | The merge |
|---|---|---|---|
| 1 | creatures, `agent/creatures` (n2660 point 1, n2680 point 4; mailed green 8:45 PM MT) | `1a165b3b` | `afd5bf5e15d1ba114b69889ebe7a985830483df9` |
| 2 | far, `agent/scenes-far` (n2690 point 2: "Lay nothing of that head before its green ends reach you"; they reached me 9:58 PM MT; it holds `87fb9451`) | `d69e78d3` | `c72076a844c0cf117750231a4544d55903bafe34` |
| 3 | near, `agent/scenes-near-logrun` (n2690 point 1; mailed green 9:11 PM MT; it holds `e70ee00e`, read by git) | `be12023a` | `693a4804a5c99ec5a2cdc5ca9d57c4b6f109c7be` |
| 4 | hero, `agent/hero` (n2680 point 3; mailed green 9:13 PM MT; it holds `b122603b`, read by git) | `6bb0c96c` | `8902941d34d35eee4283c6ffcbe0f215af85bd7c` |
| 5 | perform, `agent/perform` (n2650 point 1, n2680 point 4; its printed ends mailed 9:13 PM MT) | `35f219c7` | `0597d56da119c3e125d498d8dedae57ef60ae5ea` |

- After them: the kept take (`4ad1c258`), the register written again (`22c71f31`), `origin/main` `675648c7`
  (`442cfb2b`; `kit/CLOCK.json` and `kit/PROGRESS.md` alone).
- Green by their builders: STATED in their mails. The performer's four left `tests/hands/reading.test.mjs` out
  ("as the lead asked", its builder's words); in this batch's run that file ran with the rest.
- Far: I read n2690, point 2, as naming `d69e78d3` for the batch once its green ends had reached me. If that
  reading is wrong, the head to fall back on is in the mail.
- `config/showcase.json` over batch 33's head: 2 keys added, 0 gone, 0 changed: `creatures.alligator.build.restUpM`
  (0.04) and its note, with the creatures' head (listed to the lead before; n2680, point 5: "they are known to me
  and stand").

## Left out: look, and why

- look `c7252ae6` (n2680, point 4) turns `tests/hands/reading.test.mjs` red on the batch's tree:
  `machete.dropped.far: letters 0.7534434558190547 against 0.157491890944494 round them (ground 0.3121475360493055): expected 3.872167978043939 to be greater than or equal to 4.5`.
  Found by that file alone on the merges in order (`parts/reports/batch-33.md`). Ruled by n2730, point 1:
  look_builder mends it on its own side; the test and its 4.5 stand; until look_builder names a head that is green
  with that test on this tree, `c7252ae6` and `fce4bf23` stay out of a laying. look_builder has the tree and the
  command in one line (10:28 PM MT): `origin/agent/tools-batch34` at `442cfb2b`, its head merged onto it,
  `npx vitest run --maxWorkers=1 tests/hands/reading.test.mjs`.
- look `fce4bf23` (mailed green 9:58 PM MT; it holds `c7252ae6`): out by the same point, not tried.

## The mends

- Head 3, near: two files met.
  `src/scenes/landing/landing.test.ts`: the owner's newer file taken whole (n2680, point 1): the file of `be12023a`,
  last changed there by `9eb2f368`; the batch's side was the owner's older text, last changed on the batch's line by
  `d559655c`; no other head of batch 34 changed the file (`git log 4d4705a0..` names none). After the merge the file
  has `be12023a`'s bytes (`git diff --quiet`, exit 0).
  `ASSETS.md`: the rows of both sides at the end, by time: the hands' row of 7:32 PM MT, then near's rows of
  7:36 PM MT and 8:34 PM MT. A second place met higher up, where near's side was empty: far's 34 lines stand there
  as they are. Over the batch's side the file gains near's two rows and loses none.
- Heads 1, 2, 4, 5: no clash; git merged `ASSETS.md`, `config/showcase.json` and `parts/PARTS.json` by itself where
  they were touched. `parts/PARTS.json` is written again by `npm run parts`.

## Not laid

- look `c7252ae6` and `fce4bf23`: above.
- Mailed to me green since the laying and named for a laying in no note to me (all STATED): near `3a640ac2`
  (9:53 PM MT) and `7b587ed8` over it (10:31 PM MT); far `69dcf326` (10:40 PM MT; it holds `d69e78d3`); creatures
  `9cca33af` (10:42 PM MT; the spider; it moves no take). Asked of the lead at 10:48 PM MT which ride; ruled by
  n2750, ASK 2: near `7b587ed8` and creatures `9cca33af` into the second laying; far `69dcf326`, hands `33f348cc`,
  near `bab24098` and the look's mend only if green when it starts.
- hero `66abf932` (fallen heads take 4; green, STATED 10:14 PM MT; it holds `6bb0c96c`): by n2740, point 1, into the
  next laying after this first one (hero_builder mailed at 11:01 PM MT a newer head, `5043590d`, green by its own
  four, STATED; the lead has named `66abf932`, and that is the one for the laying); by its point 2 a head of hero's that holds near's lies after near's.
- perform `8172e4e7`: not green (10 reds, STATED by its builder 10:26 PM MT). Not for a laying.
- hands `707793a9` (a reach trial and looks): by n2740, point 3, not before its four has run.
- The pair of n2710, point 3: engine `7872a39a` and hands `4ec429f9`, both named to me at 10:04 PM MT. Not in the
  first laying: no one has run the two together (engine's four red alone in the hands' two tests, hands' four red
  alone in `tests/scenes/hands-on-desk.test.ts`, both STATED), and `4ec429f9` changes `world/layout.json` and moves
  the take from tick 6570 (STATED), so the layout's sum and the kept take are written with it. By n2730, point 2, the pair is the second laying, after
  this first one is green. engine_builder mailed at 10:47 PM MT (STATED) that `7872a39a` is red by its own test,
  `tests/core/page.test.mjs` line 1202, and mended on `agent/core-state` `2c4b93e4`, whose four ran from 10:46 PM MT.
  Asked of the lead at 10:48 PM MT which of the two lies with `4ec429f9`; ruled by n2750, ASK 1: `2c4b93e4`, once
  its four is green alone; `7872a39a` is not laid.
- walk `e6deb160` and `5bde8c4f`, hero `4101aeb2`: by n2620, point 5, and n2650, point 3, not for a batch.

## The times of the slow tests (seconds; two workers in both runs)

| Test | batch 34 | batch 33 |
|---|---|---|
| `tests/core/page.test.mjs` | 932.9 | 783.8 |
| `tests/hands/reading.test.mjs` | 497.9 | 328.4 |
| `tests/creatures/whole-take.test.ts` | 266.3 | 230.0 |
| `src/perform/whole.test.ts` | 240.8 | 234.6 |
| `tests/tools/determinism.test.mjs` | 227.6 | 205.9 |
| `tests/tools/seq.test.mjs` | 151.9 | 148.1 |
| `tests/tools/preset.test.mjs` | 123.9 | 129.7 |
| `tests/core/site.test.mjs` | 120.2 | 120.2 |
| `tests/creatures/alligator-gives-way.test.ts` | 107.0 | 107.2 |
| `tests/core/whole-take-draws.test.ts` | 105.7 | 104.5 |
| `tests/hands/page.test.mjs` | 80.6 | 75.2 |
| `tests/hands/emulator.test.mjs` | 64.8 | 63.4 |
| `src/walk/walk.test.ts` | 52.0 | 55.2 |
| `src/walk/pass.test.ts` | 40.1 | 40.7 |

The tools' own slow files (n2510, point 5; n2610, point 6): not begun. The machine was in a deciding run or a search
from 8:45 PM MT on; a file's time alone is not measured beside a run. Nothing of them is changed.

## UNKNOWN

- Whether two workers hold in memory with `tests/core/page.test.mjs` among the files: they did not in this run
  (above). Three workers: not measured again.
- Which file ran beside `tests/core/page.test.mjs` when the chrome was ended: the log prints a file at its end,
  not at its start.
- Whether the heads look right together in a picture: no picture was opened for this batch.
- Which head of batch 28 moved the world's landing pictures (n2510, point 4): not traced.
- Free disk: `df -h /tmp` reads 7.2G free of 25G before the run; `/tmp/sound-test-*` older than 30 minutes:
  0 folders, nothing removed. `work.freeDiskGb` asks 10.

## `out/look/` in a batch's tree (n2740, point 4)

By `git ls-tree -r -l`: `out/look/` is tracked (`.gitignore` names `out/work/` and `out/status/`, not `out/look/`), so
it comes into a batch's tree with a head. hands `4ec429f9`: 163 files, 95,151,980 bytes there. This batch's tree
(`442cfb2b`, and `4d4705a0` alike): 163 files, 94,190,886 bytes, from earlier heads. `origin/main`: 163 files,
95,151,980 bytes. Over the batch `4ec429f9` brings 1 file in (5,485,805 bytes) and takes 1 out. hands `707793a9`:
168 files, 98,618,632 bytes. Beside it the tree holds `out/keep/batch-15/` (2 files). No file is over 50 MB.

## A slip of mine

My memory was cut at 10:47 PM MT. The mail of 10:48 PM MT (the red, written before the cut) went out before I had
read the briefs again; I read them whole right after it, beside the world's line, and before any commit. Nothing in
that mail reads against them. My memory was cut once more at about 10:54 PM MT, while the file ran alone; I read
the briefs and every note again, whole, from 10:55 to 10:59 PM MT, beside that run, before this report was written.
