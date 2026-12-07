# Batch 33: the report

Written by tools_builder, Dec 4, 2026, 11:04 PM MT, by the lead's notes n2620 (7:54 PM MT), n2650 (8:52 PM MT),
n2660 (9:00 PM MT), n2680 (9:28 PM MT), n2690 (9:38 PM MT) and n2710 (9:57 PM MT). Every line is MEASURED on this
machine unless it says STATED or UNKNOWN. The batch was laid twice on one branch. The first laying, four heads on
n2620's words, ran its five lines GREEN: by n2710, point 2, it is batch 33, and its head is the head for main.
The second laying, four more heads on top (n2650 and n2660 reached me at 9:11 PM MT), ran RED in one test of the
hands' folder; the head that turns it red was found, and what the second laying holds goes on as batch 34
(n2710, point 3; `parts/reports/batch-34.md`). The logs are kept aside, outside git, under
`out/work/kept-runs/b33-4d4705a/` (the first laying) and `out/work/kept-runs/b33-3b250b3/` (the second).

## The heads

- Branch: `agent/tools-batch33`, begun on batch 32's head to merge `17d0ec4a7dbe9d8f705dbd5642fe3d13333ad883`.
- **The head for main, batch 33: `4d4705a0c2931dafbcc2846726b6d98989ae602c`** (the first laying's run head; a commit
  on the branch, not its tip). All five lines ran on it.
- The branch's tip, `3b250b386a93223c1d641f1d22998b24a3566648`, is the second laying's run head: RED, not for main.
  Nothing more is laid on that branch (n2710, point 2). This report lies on `agent/tools-batch34`.

## The five lines of batch 33 (the first laying, `4d4705a0`), as printed

The four ran once on `4d4705a0`, alone, build first, with two workers, 8:45:52 to 9:15:41 PM MT;
the tree unchanged by the run (status: 0 changed). The command of the second line: `npm test -- --maxWorkers=2`; its wall
time 28 min 52 s (8:45:55 to 9:14:47 PM MT).

1. `npm run build`: exit 0. `✓ built in 2.00s`
2. `npm test -- --maxWorkers=2`: exit 0. `Test Files  214 passed (214)`; `Tests  2278 passed | 1 expected fail (2279)`;
   `Duration  1731.48s (transform 6.85s, setup 0ms, import 156.60s, tests 3267.88s, environment 20ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (9:15:41 to 9:26:02 PM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 676b33d0b97b876ec14826aed65131b361b9b080268af199c3b7e6b10844ed95`
   (batch 32: `ec2b66a6…`; the drawn sum is printed, not kept, by n2420 point 4.)
   The take made again after the four: `kept take: THE SAME: 39298 ticks, sum cf63541577b09a0675e7ea24002986d2844c7875f8d4566b96ce8bf71946e074, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 479 cues, 200 steps of the table, 0 refused.`)

Memory, read every 10 s through the four: the least free was 1622 MB at 9:06:48 PM MT (22 chrome processes, the largest 1,913,264 kB); the next least 1656 MB.
No redraw. The kernel ended no process in that run.

The register on `4d4705a0`: `node tools/parts.mjs --check`: exit 0.
`parts: 85 stand-in, 238 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder.` (Batch 32: 85 stand-in, 235 built.)

## The second laying (`3b250b38`): red in one test, and which head turns it

It ran once, alone, build first, with two workers, 9:30:05 to 9:58:23 PM MT; the tree unchanged by the run.

1. `npm run build`: exit 0.
2. `npm test -- --maxWorkers=2`: exit 1. `Test Files  1 failed | 215 passed (216)`;
   `Tests  1 failed | 2303 passed | 1 expected fail (2305)`;
   `Duration  1643.09s (transform 6.80s, setup 0ms, import 161.95s, tests 3084.84s, environment 21ms)`
3. `npx tsc --noEmit -p .`: exit 0.
4. `npm run determinism`: exit 0.
5. The take made again after the four: perform exit 0, walk exit 0,
   `kept take: THE SAME: 39776 ticks, sum c2a43f0bf1056722b74b0f0a970302f107c4c2762e2d9b25a93db5b994babd6b, as tools/kept-take.json keeps it`.
   The world's line: stopped by me at its start (9:59 PM MT) and not run, to win the time for the search below; the
   four were red already. On `3b250b38` it is UNKNOWN.

Memory through the four: the least free 1359 MB, the next least 1452 MB; the kernel ended no process.

The red, in the hands' folder: `tests/hands/reading.test.mjs` (1 test | 1 failed), 144550ms. Its own words:

`AssertionError: machete.dropped.far: letters 0.7534434558190547 against 0.157491890944494 round them (ground 0.3121475360493055): expected 3.872167978043939 to be greater than or equal to 4.5`
(`tests/hands/reading.test.mjs:339`, called from line 501). Not red by time: the file's own bound is 30 minutes.

Which head: that file alone, one worker, on the merges of the second laying in order.

| Commit | What it holds | The file |
|---|---|---|
| `4d4705a0` | the first laying | passed in the four, 328367ms |
| `2f7e73a7` | `4d4705a0` and creatures `1a165b3b` | passed alone, 214352ms (10:01:48 to 10:05:24 PM MT) |
| `9e81f6ac` | `2f7e73a7` and look `c7252ae6` | FAILED alone, 95397ms (10:00:01 to 10:01:39 PM MT), the same words and numbers |
| `3b250b38` | the second laying whole | FAILED in the four, 144550ms |

So look_builder's `c7252ae6` turns it red on the batch's tree. Its own four on `c7252ae6` were green (STATED, its
mail of 9:14 PM MT); its tree is without the hands' `e694c7db` (the soft shadow of the words). The two heads together
make the red; which of the two is to move is the lead's to rule (asked 10:10 PM MT). Which commit inside look's head
it is: UNKNOWN, not searched. It is not the known pair of n2710, point 3: the hands' head that pairs with the soft
shadow is in the tree, and the pair's lines are others (`emulator.test.mjs:245`, `reading.test.mjs:596`).
Named in one line to look_builder and to hands_builder at 10:10 PM MT. I changed no test and nothing in their folders.

## The performer's take: what moved, which ticks, from what to what

The kept take is written again once in batch 33 (the hands' move) and once more in the second laying (the
performer's move), each time in a commit of `tools/kept-take.json` alone, right after the merge that moves it
(n2620, points 4 and 6). Batch 33's head for main keeps the first: 39298 ticks.

- Kept before (batch 32): 39302 ticks, sum `78204313d49d1b85133dab980730f3bfd5fa1c57ade209ff9c0ec99f1ac66557`.
- After the hands' head (`0dda4c0c`): 39298 ticks, sum `cf63541577b09a0675e7ea24002986d2844c7875f8d4566b96ce8bf71946e074`.
- After the performer's head (`32802842`, the second laying; in batch 34 `4ad1c258`, the same bytes): 39776 ticks, sum
  `c2a43f0bf1056722b74b0f0a970302f107c4c2762e2d9b25a93db5b994babd6b`.

The first move: hands `e694c7db`, by its commit `cb9a0ae6` ("The post's hook, its second form"). Ruled meant in
n2620, point 1; stated by hands_builder at 8:11 PM MT.

- From: `hands.build.postHookOutM` 0.15, the lantern 0.15 m out from the mooring post. To: 0.125, the lantern
  0.025 m nearer the post; he reaches it sooner (the cause STATED by its builder).
- Which ticks: the first tick that differs is 1523, on the landing, before the lantern is taken (the head's turn,
  from about the fifth decimal place; then the hands). From there to the end 36422 of the 39298 ticks differ: the
  head in 35973, the hands in 36308, `turnDeg` in 13432, `move` in 19697, `grip` in 26. The head's place moves by
  0.0414 m at the most (tick 1567).
- The length: 39302 ticks to 39298, 4 fewer; 19652 frames to 19650.
- Where he enters each part, by `npm run walk`: the boardwalk at tick 2547 before and 2546 after, the crossing 4642
  and 4641, the causeway 7161 and 7160, the gate 10965 and 10964, the log run 14000 and 13999; the roots (16014),
  the flooded hall (23180), the side room (26698), the heart (29774) and the escape (32411) at the same ticks.
- `whole.take.json` (sha256; not the kept sum's form): `3b09ee64b1932419466ed7491ca07e016abf307307c96b999602ac83a2b0389f`
  on batch 32, `f4e49f00eb2bd8649b9398db63bfbda5e46cf2fe9e2e4209cf5504495b408d08` after the hands' merge.

The second move: perform `35f219c7`. Its three changed files lie under `src/perform/`; its commit over `60866e36`
is `1f8c709f` ("at the heart he looks first at the foot of the tree and the idol, then up"). The lead's n2650,
point 1, names the head for the batch; its builder's mail of 9:13 PM MT states its take's length, 39,776 ticks.
I read the head's naming with its builder's stated count as the statement n2420, point 3, asks for, wrote the
file, and asked the lead at 9:16 PM MT. Ruled in n2680, point 2: "yes, that is my reading. perform_builder's mailed
count and sum are its statement of the move."

- Which head: MEASURED by stage. On `4015e112` (creatures `1a165b3b`, look `c7252ae6` and hero `b122603b` laid)
  `whole.take.json` is `f4e49f00…`, the bytes of the first laying: those three and far `87fb9451` move no tick.
  With `35f219c7` laid on top (`cd5b587c`) it is `f30be01528d2100108fc24ea5f33d104127a45559f1cb18cf8ac1804eaa45b6f`.
- Which ticks: the first tick that differs is 16464, in the hall of roots; ticks 0 to 16463 are the same. From
  there to tick 39297 22834 ticks differ: the head and the hands in all 22834, `turnDeg` in 15666, `move` in
  14460, `grip` in 2659. The head's place moves by 1.0537 m at the most (tick 24089).
- The length: 39298 ticks to 39776, 478 more (662.93 s, 11.05 min); 19650 frames to 19889. 77 of the 77 acts.
- Where he enters each part: the landing to the roots at the same ticks (boardwalk 2546, crossing 4641, causeway
  7160, gate 10964, log run 13999, roots 16014); the flooded hall 23180 before and 23242 after, the side room
  26698 and 26766, the heart 29774 and 29932, the escape 32411 and 32887.
- What he does in those ticks (which looks, which stops) is its builder's to say: STATED by its commit's words
  for the heart alone; for the hall of roots and the flooded hall UNKNOWN to me.
- Both sums of the file, by n2420, point 4(1): its builder mails `whole.take.json`
  `b55d12014030f8730fc2364b61eb452e3931100de7df9aafb9beae238e063b30` and `whole.inputs.json`
  `71c9845850018c24267d57feea04c770324da666e5224595697e9651da66583f`, of its own tree, 39,776 ticks; this batch's
  tree gives `f30be015…` and `9e7b1d7ca4b1528524a7e7531d8c09394d6ff7830fd5777bcd6b4206b0b0fb1d`, 39776 ticks.
  The counts agree; the bytes do not, since its tree lacks the hands' hook and the other heads of batches 28 to 33.

## The heads laid, in the lead's order (1 to 4: batch 33; 5 to 8: the second laying)

Each by `git merge --no-ff` with a message that names the branch and the commit; each head checked by git before it
was laid (it lies in the branch named, no file in its diff imports bpy, no file over 50 MB; the largest
9,334,132 bytes).

| # | Whose | Head | The merge |
|---|---|---|---|
| 1 | hands, `agent/hands` (n2650 point 2; mailed green 8:11 PM MT; it holds `6c8cb44e`, the engine's `9a265e37` and the pair of n2660 point 2, `004243d7` with `0d7b2e41`) | `e694c7db` | `6928cda29d166c1e3dd713e2d6fc804e565d7004` |
| 2 | creatures, `agent/creatures` (n2620) | `4fe48593` | `a285c4185b5f48c1579bb77c223e3a2793865fd7` |
| 3 | look, `agent/look` (n2620) | `19959f9d` | `a332488e4ed458e34b273b3b62aba24335242dbe` |
| 4 | far, `agent/scenes-far` (n2650 point 2; mailed green 8:06 PM MT) | `87fb9451` | `eafec1f6bd42eafa98f8c24c3ae295e2b8176d1f` |
| 5 | creatures, `agent/creatures` (n2660 point 1; mailed green 8:45 PM MT; it holds `cc1ab536` and `4fe48593`) | `1a165b3b` | `2f7e73a7f28b50497555510a409d03312861bba5` |
| 6 | look, `agent/look` (its newest green head, n2650 point 2; mailed green 9:14 PM MT; it holds `19959f9d`) | `c7252ae6` | `9e81f6ac9f64182f7b0949b45de5d561cbce0274` |
| 7 | hero, `agent/hero` (n2650 point 1; mailed green 8:19 PM MT) | `b122603b` | `4015e1127201d87ab9adccf009d53d26c273cdf9` |
| 8 | perform, `agent/perform` (n2650 point 1; its printed ends mailed 9:13 PM MT) | `35f219c7` | `cd5b587ca88115aff34a456ee080c5523e610e91` |

- Between and after: the kept take (`0dda4c0c` after head 1, `32802842` after head 8), the register written again
  (`f62c20f1`, `e3263e19`), `origin/main` (`2bb4fb1f` in `4d4705a0`, `db0ec408` in `3b250b38`).
- Green by their builders: STATED in their mails. The performer's four left `tests/hands/reading.test.mjs` out
  ("as the lead asked", its builder's words); in this batch's run that file ran with the rest.
- The pair of n2660, point 2: both commits lie in `e694c7db` already (`git merge-base --is-ancestor`, exit 0 for
  each), so the four of both layings ran on the pair. No other head was named to me for it.
- `config/showcase.json` over batch 32: 7 keys added, 0 gone, 5 changed, none named for this batch in a note to
  me. With the hands' head: added `engine.wordsStrongerShadowReachLetterHeights`, `engine.wordsStrongerShadowSoftTimes`
  (each with its note), `hands.build.toolModels.idol`; changed `engine.wordsStrongerShadowSpreadTimes` and its note,
  `hands.build.postHookOutM` and its note (the hook, n2560 point 1), `hands.build.toolModelsNote`. With the
  creatures' head: added `creatures.alligator.build.restUpM` (0.04) and its note. By the lead's word such a key is
  listed and does not hold the batch.

## Left out of both layings: near, and why

- Near's green head `e70ee00e` (mailed 8:16 PM MT; n2650 point 2 names it) was laid in the first laying and met in
  two files: `ASSETS.md` and `src/scenes/landing/landing.test.ts`. By n2485 a clash outside `ASSETS.md` leaves the
  head out; the merge was taken back and the rest stands. scenes_near_builder was told at 8:44 PM MT; the lead was
  asked at 9:16 PM MT (ASK 1) whether the owner's file may be taken whole. No answer had come when the second
  laying began, so near is not in it.
- What met in `src/scenes/landing/landing.test.ts`: one line, `const here = …`. The batch's side is near's own older
  line, as on `f0501493` (`standInsOf(drawn(UNIT, state)).filter((t) => t.part === boat)`); near's side is its line
  of `2f6b0c49` (`drawn(UNIT, state).filter((t) => 'part' in t && t.part === boat)`). No other head of the batch
  changed that line; git finds two bases for the merge (`f150df65` and `f0501493`) and makes the clash from them.
  Taking near's file whole gives near's own bytes (compared with `cmp`). I did not take it: the rule names two kinds
  I may mend, and this is neither.
- In `ASSETS.md`, beside the rows at the end (hands 7:32 PM MT, near 7:36 PM MT), a block of far's 22 rows met
  with nothing on near's side; not mended, since the head was left out.
- Its newer head `be12023a` (mailed green 9:11 PM MT) changes the same line again: named in no note to me.
- Ruled in n2680, point 1 (reached me 9:50 PM MT, in the second run): the owner's newer file is taken whole. Near
  goes into batch 34 by `be12023a` (n2690, point 1).

## Not laid

- near `e70ee00e` and `be12023a`: above.
- hero `6bb0c96c` (mailed green 9:13 PM MT): named in no note when the second laying was made; in batch 34 by
  n2680, point 3. far `e17fb397`: named in no note to me.
- hands `99b4c10f` and `0a6c427e`, on top of `e694c7db`: no four ran on them. hands `4ee5049a`: by n2650, point 3.
- walk `e6deb160` and `5bde8c4f`, hero `4101aeb2`: by n2620, point 5, and n2650, point 3, not for a batch.

## The mends

- Head 1, hands: `ASSETS.md` met where helpers added rows at its end; every row is kept, in the order of their
  times (n2480, point 3): 14 rows from 3:50 PM MT to 7:32 PM MT.
- Heads 2 to 8: no clash; git merged `ASSETS.md`, `config/showcase.json` and `parts/PARTS.json` by itself where
  they were touched. `parts/PARTS.json` is written again by `npm run parts` after each laying.

## The times of the slow tests (seconds; two workers in all three runs)

| Test | second laying (red) | first laying (batch 33) | batch 32 |
|---|---|---|---|
| `tests/core/page.test.mjs` | 735.9 | 783.8 | 765.2 |
| `tests/creatures/whole-take.test.ts` | 261.3 | 230.0 | 211.1 |
| `src/perform/whole.test.ts` | 228.5 | 234.6 | 220.2 |
| `tests/tools/determinism.test.mjs` | 204.1 | 205.9 | 176.2 |
| `tests/hands/reading.test.mjs` | 144.6 | 328.4 | 314.1 |
| `tests/tools/seq.test.mjs` | 143.6 | 148.1 | 150.8 |
| `tests/tools/preset.test.mjs` | 133.8 | 129.7 | 118.6 |
| `tests/core/site.test.mjs` | 120.0 | 120.2 | 114.1 |
| `tests/core/whole-take-draws.test.ts` | 106.0 | 104.5 | 103.9 |
| `tests/creatures/alligator-gives-way.test.ts` | 103.9 | 107.2 | 101.4 |
| `tests/hands/page.test.mjs` | 84.7 | 75.2 | 70.7 |
| `tests/hands/emulator.test.mjs` | 72.5 | 63.4 | 58.8 |
| `src/walk/walk.test.ts` | 55.4 | 55.2 | 51.1 |
| `src/walk/pass.test.ts` | 40.2 | 40.7 | 38.1 |


## A slip of mine

After my memory was cut at about 9:30 PM MT I committed the register, merged main, pushed and started the second
run before I had read the briefs again. I read them whole at 9:31 to 9:32 PM MT, beside the run. Nothing in them
changes what was laid.

## UNKNOWN

- Whose it is to mend the red of look's `c7252ae6` with the hands' soft shadow: asked (10:10 PM MT).
- The world's line on the second laying: not run.
- Whether three workers hold in memory: not measured again; both runs had two.
- Whether the heads look right together in a picture: no picture was opened for this batch.
- Which head of batch 28 moved the world's landing pictures (n2510, point 4): not traced.
- `config/look.json`, changed by look's heads: not read key by key.
- Free disk: `df -h /tmp` reads 7.3G free of 25G before the second run; `/tmp/sound-test-*` older than 30 minutes:
  0 folders, nothing removed. `work.freeDiskGb` asks 10.
