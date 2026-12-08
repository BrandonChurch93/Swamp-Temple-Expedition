# The test files that open a page of the whole world run one after another (n3066, n3077)

Written 6:27 PM MT, Dec 7, 2026, from the clock, by the tools' builder. Asked by the deputy's notes n3066 (9:40 AM MT, Dec 7:
"make the files that open a page of the whole world run one after another, in your own branch, by the
smallest change") and n3077 (5:31 PM MT, Dec 7: "make the whole `npm test` end inside the memory of such a
machine"). Every number here is MEASURED on the tools' machine (7,957 MB, 4 processors, no swap), alone, unless
it says otherwise.

## What was true before

The engine's paragraph (`src/core/REPORT.md`, "The cause, by the runner's file") holds. `vitest.config.ts`
named no limit of workers and no rule against files running side by side, so one plain `npm test` took the
runner's own count, three workers on this machine, and began with its longest files: three that each open a
page of the whole world, side by side.

One plain `npm test` on `f690d02c` (`main` before batch 90), build first and not counted, 4:42:29 to
5:17:56 PM MT:

- 2,127 s (35 min 27 s), exit 1. 249 files: 247 passed, 2 failed; 2,673 cases passed, 2 failed, 1 expected fail.
- Red: `tests/tools/determinism.test.mjs`, 1 of 3 ("draws the frames of a take in the world in a run, out of
  order and alone in fresh processes, and finds them the same bytes", 437,138 ms), and
  `tests/hands/reading.test.mjs`, 1 of 1 (`openPage`, `tools/lib/browser.mjs:59`).
- The lowest memory available: 90 MB. The kernel ended one browser for want of memory (its count 3 before, 4
  after).
- Browsers alive at once, the most: 5 (4:43:26 PM MT); processes of the browser of every kind, the most: 38.
- A watcher read the processes every 5 s, 414 readings: in 309 a browser stood under two or more workers, in
  104 under three. `tests/core/page.test.mjs` beside `tests/hands/reading.test.mjs` beside
  `tests/tools/determinism.test.mjs` for about 490 s; the most held side by side, 8,628,156 kB resident (the
  sum counts shared pages more than once).
- The test builds on the disk, the most: 1,307 MB.

Seven files held a browser in that run, each some gigabytes at its most, and no other file did:
`tests/core/page.test.mjs`, `tests/hands/emulator.test.mjs`, `tests/hands/page.test.mjs`,
`tests/hands/reading.test.mjs` (each opens its pages itself), `tests/tools/determinism.test.mjs`,
`tests/tools/preset.test.mjs`, `tests/tools/seq.test.mjs` (each through a tool it runs).

## The change

`vitest.config.ts` alone, and one new test of the tools' own; no test file of another builder is touched, no
case is removed, skipped or loosened, no time limit is raised.

- The runner's file names the seven in one list, `pageFiles`, and has two projects. `others`: every file but
  the seven, side by side as before. `pages`: the seven, with `fileParallelism: false`. The runner (vitest
  4.1.12) puts such a project in a group of its own, one worker, after every other file has ended.
- The root keys stay as they were: `tests/core/site.test.mjs` reads `test.testTimeout` from this file.
- A name in the list that is not there falls back among the others; no file is lost by a wrong name.
  `tests/tools/runner.test.mjs` (3 cases) says so the other way round: each name is a test file that is
  there, each once; `pages` forbids side by side; the two projects take in what the root takes in.
- The reporter's file lines now carry the project's name between the mark and the file's path: `others` or
  `pages` (written `|others|`, `|pages|` where colour is off). The summary lines (`Test Files`, `Tests`) are
  as before. A reader of the file lines by pattern must allow the name.
- The batch lines work as before, read from the runner by code and by its list of files: with
  `--maxWorkers=2 --exclude tests/core/page.test.mjs` the others run on two workers and then the six other
  page files one after another; with `--maxWorkers=1 tests/core/page.test.mjs` that file alone. A count of
  workers on the command line does not undo the rule (`pages` keeps one worker).

## What is true after

One plain `npm test` on `b5b5646e` (`f690d02c` and this change alone), build first and not counted,
5:20:58 to 6:27:00 PM MT:

- 3,962 s (66 min 2 s), exit 0. 250 files passed of 250 (the new file is the one more); 2,678 cases passed, 1
  expected fail. No red; nothing run twice.
- The lowest memory available: 4,037 MB (6:00:23 PM MT). The kernel ended nothing (its count 4 before, 4 after).
- Browsers alive at once, the most: 4, in one reading of 780, inside `tests/core/page.test.mjs` alone (a file
  may open more than one itself); 1 in 587 readings, 2 in 10, 3 in one, none in 182. Processes of the browser
  of every kind, the most: 16.
- In no reading did a browser stand under two workers.
- The others (243 files, three workers): 5:20:58 to 5:35:39 PM MT, about 881 s. The seven, one after
  another: 5:35:39 to 6:27:00 PM MT, about 3,081 s.
- The test builds on the disk, the most: 653 MB.

| File | before, side by side | after, alone |
|---|---|---|
| `tests/core/page.test.mjs` (79) | 1,598 s | 1,268 s |
| `tests/hands/reading.test.mjs` (1) | 648 s, red | 446 s |
| `tests/tools/determinism.test.mjs` (3) | 558 s, red | 469 s |
| `tests/tools/preset.test.mjs` (19) | 389 s | 313 s |
| `tests/tools/seq.test.mjs` (32) | 382 s | 299 s |
| `tests/hands/page.test.mjs` (3) | 241 s | 164 s |
| `tests/hands/emulator.test.mjs` (1) | 153 s | 115 s |

## What it costs, and what is not known

- One whole `npm test` takes 31 minutes more (35 min 27 s red, 66 min 2 s green). It is under the 90 minutes
  of n3077, point 4. While the seven run, one processor works and three wait: the runner has no way to run one
  group beside another.
- UNKNOWN: the time on a machine of two processors, and on the other builders' machines.
- UNKNOWN until batch 91's lines: what the batch's first test line costs with the six page files after the
  others instead of beside them (batch 90: 2,052 s on two workers, a browser under two workers in 111 of 600
  readings, the lowest memory available 2,144 MB).
- The change is one commit, `b5b5646e`, and can be taken back alone.
