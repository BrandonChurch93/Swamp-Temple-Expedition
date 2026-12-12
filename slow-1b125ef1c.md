# The slow set, look's share of twelve files, on main 1b125ef1c (note n4276, Dec 11, 2026)

WHO: /root/look_builder. WHEN: Dec 11, 2026, 8:48 PM to 9:13 PM MT (the clock).
HEAD: main 1b125ef1ca804380a289b3843fae7ceb5c48f118 (batch 139), detached, tree clean before and after
(git status: 0 lines), tree 4983f710e79b36d742082fb50ac3c5b3a747f067.
BUILD: `npm run build -- --mode working`, once, RC 0, 57 s, dist 342 MB.
COMMAND per file: `npm test -- <file>`, one at a time, in the note's order, each run once. No test line and no
part of a test was changed; nothing was set in the environment.

## Result (MEASURED; every row from that file's raw log)

| # | File | RC | Passed | Failed | Skipped | Seconds |
|---|---|---|---|---|---|---|
| 01 | tests/creatures/whole-take.test.ts | 0 | 24 | 0 | 0 | 277 |
| 02 | src/perform/person.test.ts | 0 | 5 | 0 | 0 | 187 |
| 03 | src/walk/person.test.ts | 0 | 8 | 0 | 0 | 142 |
| 04 | src/hands/far-words.test.ts | 0 | 1 | 0 | 0 | 99 |
| 05 | src/scenes/escape/slow.test.ts | 0 | 6 | 0 | 0 | 58 |
| 06 | src/scenes/landing/boat-way.test.ts | 0 | 4 | 0 | 0 | 49 |
| 07 | tests/core/ending.test.ts | 0 | 9 | 0 | 0 | 48 |
| 08 | src/hands/order.test.ts | 0 | 1 | 0 | 0 | 45 |
| 09 | tests/creatures/spider-late.test.ts | 0 | 2 | 0 | 0 | 136 |
| 10 | src/walk/person-route-keys.test.ts | 0 | 5 | 0 | 0 | 150 |
| 11 | src/scenes/escape/gap.test.ts | 0 | 8 | 0 | 0 | 40 |
| 12 | tests/creatures/spider-mercy-person.test.ts | 0 | 3 | 0 | 0 | 168 |
| | all twelve | 0 | 76 | 0 | 0 | 1,399 |

No red. The seconds are the wall time of `npm test` for the file, the start of the test runner included.

## What the runs wrote (MEASURED)

- Free on the work disk: 725 MB at the start, 721 MB at the end. The twelve test runs together took about 2 MB net;
  the least while a test ran was 715 MB.
- The build made dist (342 MB) in the place of the dist that stood: net about 0; the least free while it was made
  was 572 MB. That is over the note's stop of 500 MB and under my own floor of 600 MB for builds: named, not hidden.
- The raw logs: 85 KB in all. No picture and no frame was kept.
- The guard (stop what runs under 500 MB free) did not fire.

## One slip of my runner, named

The lines `FILE n ...` of summary.txt carry a free-disk figure where the file's name should stand (the guard's
sampler wrote into the loop's own variable after the command had been started). The command of each run was right:
each raw log names its file in its `FILE:` and `COMMAND:` lines, and the table above is read from those logs by
table.py. No file was run under a wrong name and none twice.

## Files (this folder, slow-1b125ef1c/)

build.log; 01 to 12, one raw log a file; summary.txt; table.md; table.py; run.sh (the runner as run); runner.out
(empty: the runner printed nothing); free-mb.txt, free-mb-shm.txt, build-free-mb.txt, build-free-mb-shm.txt (the
free figures sampled every 3 s).
