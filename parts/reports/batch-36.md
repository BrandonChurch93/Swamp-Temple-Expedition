# Batch 36: perform's head, alone (n2840, point 4)

Written 2:19 AM MT, Dec 5, from the clock. Branch `agent/tools-batch36`, begun on `5afc56bb`, batch 35's head to merge (its text
is `parts/reports/batch-35.md`).

## The head laid

perform `caaaba02ed252a29dfad1ecf67a38b295686b41f` (`agent/perform`, merge `2759bcaf`, clean and unedited). Checked
by git first: it is the commit its builder mailed (12:17 AM MT, Dec 5), it lies on its builder's branch, it is not
in `origin/main`, no file in its diff imports `bpy`, none is over 5 MB. Its own four: STATED red by ten tests, each
another folder's (the landing 1, the engine's 2, the hands' messages 7), on a tree that holds none of batch 34's
and batch 35's heads (MEASURED by git: none of `a54b4aad`, `2c4b93e4`, `33f348cc`, `398c6a3e`, `9e588165`,
`ca6a6fd4`, `d695d957` is in it).

Two lines against each other, both named. n2620: walk's `e6deb160` and `5bde8c4f` are not for a batch until the
lead's word. n2840, point 4: batch 36 is perform's `caaaba02`, alone. MEASURED by git: `caaaba02` holds both of those
walk heads (27 files under `src/walk/` are in its diff), and a branch of another builder is merged, never edited.
The reading taken: the newer note names the head as it is, so it is laid whole; the lead rules if that was not meant.
It does not hold walk's `091780c8` or `4373571f`, the hero's `4101aeb2` or hands' `707793a9`.

The kept take is written again in a commit of `tools/kept-take.json` alone (`33c03a29`; n2620; n2680, point 4).
MEASURED on this tree: 39,776 ticks and sum `8c4f49564fdfebb4e4478b5563e18b2d058d56b64b15e9344fa712cf99aff2b2`
before; 40,278 ticks and sum `8600309d9a3becd8fe26de1363dc62efc2822d957832c889c06fc221d0cef033` after. Tick against
tick, by code, over the 39,776 ticks both have: the first that differs is tick 0 and every one of them differs (the
head and the hands in all 39,776, the turn in 29,480, the move in 27,198, the grip in 9,136; the head's place by
1.0631 m at the most, at tick 23,536). STATED by `perform_builder` (12:17 AM MT): the whole take moves from tick 1,
40,086 to 40,324 ticks on its own tree, `whole.take.json` `82ebfdeb...6ee5`, `whole.inputs.json` `3a5b828d...9064`.
Both counts named: 40,324 STATED on perform's tree; 40,278 MEASURED on this one (`whole.take.json`
`fdde335be5a6c822...`, `whole.inputs.json` `0cc797fd0d015b9c...`). Why they differ by 46 ticks is UNKNOWN; hands'
`4ee5049a`, which moves the take from tick 6,570, is on this tree and not on perform's. `npm run walk` on this tree:
0 set-backs, 481 cues (474 before), 197 steps of the table, 0 refused.

The register by `npm run parts` is unchanged (86 stand-in, 243 built, 0 fallback, 2 ended; `--check` exit 0).

## The five lines, as printed

The four ran once on `33c03a29` (`33c03a29de098b5909f537b4884de90407a21485`), alone, build first, 1:34:44 AM to 2:07:40 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 222 files
with it, 221 without it.

1. `npm run build`: exit 0. `✓ built in 2.09s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 221 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 23 min 12 s
   (1:34:47 AM to 1:57:59 AM MT). `Test Files 221 passed (221)`; `Tests 2281 passed | 1 expected fail (2282)`;
   `Duration 1392.32s (transform 6.77s, setup 0ms, import 162.74s, tests 2582.60s, environment 21ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npx vitest run --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 8 min 46 s
   (1:57:59 AM to 2:06:45 AM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 524.33s (transform 1.20s, setup 0ms, import 1.66s, tests 522.50s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (2:07:40 AM to 2:18:36 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash ffaf389793a595abeaf0aff4f33f0113ba8971c870d1cbeab32a7031930b8533`
   (batch 35: `4ccd3036efb20878377394122f69b2653eb7943292ad24b7b9645f9a41f11b3c`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 40278 ticks, sum 8600309d9a3becd8fe26de1363dc62efc2822d957832c889c06fc221d0cef033, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 481 cues, 197 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 221 files with two workers the least free was 1,242 MB at 1:49:48 AM MT (22 chrome processes, 7,242,316 kB together, the largest 1,930,032 kB).
Under `tests/core/page.test.mjs` alone the least free was 2,100 MB at 2:04:31 AM MT (13 chrome processes, 6,130,144 kB together, the largest 2,768,276 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 221 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys in batch 36 over `5afc56bb`, read by code (n2590, point 2). Added: `performer.build.readCarryLowerM` with its
note. Changed: none. Gone: none.

The times of the slow tests in this run (seconds; beside them batch 35's run, made the same way):

| Test | batch 36 | batch 35 |
|---|---|---|
| `tests/core/page.test.mjs` | 522.5 (alone) | 538.7 |
| `src/perform/whole.test.ts` | 300.0 | 229.7 |
| `tests/hands/reading.test.mjs` | 287.5 | 280.0 |
| `tests/creatures/whole-take.test.ts` | 281.9 | 272.7 |
| `tests/tools/determinism.test.mjs` | 183.7 | 186.5 |
| `tests/tools/seq.test.mjs` | 143.4 | 150.1 |
| `tests/tools/preset.test.mjs` | 135.2 | 147.4 |
| `tests/core/site.test.mjs` | 128.1 | 125.4 |
| `tests/creatures/alligator-gives-way.test.ts` | 106.7 | 109.0 |
| `tests/core/whole-take-draws.test.ts` | 105.5 | 105.1 |
| `tests/hands/page.test.mjs` | 90.9 | 72.2 |
| `tests/hands/emulator.test.mjs` | 66.3 | 60.1 |
| `src/walk/walk.test.ts` | 53.0 | 54.9 |
| `src/walk/pass.test.ts` | 41.2 | 41.2 |

## After batch 36: what is green, what is red, what is open

Written 2:19 AM MT, Dec 5, from the clock.

- GREEN: all five lines on `33c03a29`, alone, 1:34:44 to 2:18:36 AM MT, each exit 0. RED: nothing. The ten reds
  that `perform_builder` STATED on its own tree (each another folder's) are not red on this tree, which holds batch
  34's and batch 35's heads: no red is left to name to an owner (n2840, point 4), and no second laying is needed.
- Logs of the run, copied aside: `out/work/kept-runs/b36-33c03a2/run`. /tmp between runs: 0 folders of
  `sound-test-*` older than 30 minutes; 25G, 18G used, 6.7G free, 73%, before and after. Free on the disk 6813 MB; free memory 7177 MB
  with no run going.
- The heartbeat: no push between 1:34 AM and the push of this text; the deciding run went alone in that time.
- A fetch at 1:34 AM MT answered "The requested URL returned error: 503" once; the push in the same minute went
  through and the fetch at 2:09 AM MT did too.
- On `main` at 2:09 AM MT (`3748a33c`), MEASURED by git: none of `a54b4aad`, `d1d44a10`, `dec63a53`, `5afc56bb` yet.
- NEXT, batch 37, on this head, by the rule of n2840, point 3 (a head goes in when its builder's own four made it
  green, its builder named it to me, and it is not on `main`; one that came after a laying started "waits for the
  next batch"). No note names a batch 37 in so many words; the lead rules if this reading is not meant. As named to
  me: look `507082b6` (1:45 AM; it replaces `4bbd5281` and `398c6a3e` and holds the landing's mist mend), far
  `514174ea` (2:06 AM; holds `e2137be0`), near `409f8d80` (2:01 AM; holds `3a0ef8a6`), hero's successor
  `7c50cd16` (1:38 AM; holds `5043590d`; laid after near's).
- Not laid, not green by its own four or not named: the engine's `3d751fa9` (STATED red alone by hands' two files,
  "a head for a laying with hands', as the pair is"; the world's line's printed sum moves with its key; no ruling
  has reached me) with hands' `fb99f249` or `682b2e24` (red alone, or no four); perform's `1b715e91` and
  `b1d5939c` (STATED: no part of batch 36 unless the lead says; each moves the take again); walk's `091780c8` (not
  named green to me by its builder).
