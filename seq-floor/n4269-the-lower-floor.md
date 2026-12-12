# n4269: the lower disk floor of seq, for one preview clip of one unit

Written 8:41 PM MT, Dec 11, 2026, by /root/tools_builder. Labels: MEASURED, STATED, DEDUCED, FORECAST, NOT RUN.

THIS BRANCH BENDS A KIT SENTENCE AND WAITS FOR THE LEAD'S WORD. kit/05-ARCHITECTURE.md line 235:
"Every render checks free disk (`work.freeDiskGb`) and deletes frames once their chunk is encoded."
Under the new flag a run is held to a lower figure than work.freeDiskGb, and it deletes no frame.

## The branch

- Branch `agent/tools-seq-floor`, head 5173532e1a78129895c986b374f369e4c2a3995a, one commit on main
  617d257260aeee659d0e91897f5461f004553fb6. Main had not moved at 8:37 PM MT (fetched), so no merge was needed.
- Files: `tools/lib/seq-core.mjs` 105 lines in, 0 out. `tools/seq.mjs` 58 in, 1 out. NEW
  `tests/tools/seq-floor.test.mjs`, 262 lines, 34 cases. No other test file is touched. No words of the page.
- `config/showcase.json` is unchanged. `--free-disk-gb` and its cases are unchanged.
- The one line out of `tools/seq.mjs`: `rmSync(framesDir, ...)` at the start of the run became
  `if (!floor) rmSync(framesDir, ...)`. Without the flag the tool does what it did.
- What a player gains: nothing on the page. A builder may draw one preview clip of one unit on a machine that
  holds less than 10 GB free, by the lead's words of 8:22 PM MT.

## What was built, against a. to f. of the note

a. The flag is `--disk-floor-mb <MB>`, given with `--unit <unit>`. It stands in the place of work.freeDiskGb for
   that one run. The free disk is the machine's own, read at the start. Given beside `--free-disk-gb` it is
   refused: no handed figure reaches it. One MB is 1,048,576 bytes, rounded down.
b. Taken only at the tier named by `tools.judged.clipTiers.working` (preview), for one unit, for a run of no more
   frames than `quality.clipSeconds` times the tier's frames a second (8 x 30 = 240). Refused, each in its own
   words and before the disk is read: beside a handed figure; for a blockout or motion run; at any other tier
   (the film tier is told "a clip of the film tier stays refused"); with no unit; with more than one unit; with a
   name that is no unit; for a longer run; for a figure that is no whole number; for a figure under 930. Then:
   the disk cannot be read; the disk holds less than the figure.
c. While it draws, the free disk is read again before every frame. Under 500 MB, or where it cannot be read, the
   run stops before that frame and prints `seq: STOPPED: ...` with the free figure, the frame and the folder.
   The record of a stopped run is written with ok false.
d. The record holds a new key `diskDeparture`, only when the flag is given: the flag, its figure, the setting it
   stands in the place of (work.freeDiskGb, 10, edited false), the free MB at the start, the least free MB seen,
   the count of readings, where it stopped, the unit, the frames, and that nothing was removed. The key `disk` is
   as it was. The run also prints `seq: DEPARTURE: ...` at its start.
e. Frames are kept. Under the flag the tool removes nothing: a folder that already holds anything is refused
   ("Give another --name"), and after a fault the frames written stay and are named in the fault.
f. The numbers 930, 500 and 430 stand in code, `LOWER_FLOOR` in tools/lib/seq-core.mjs line 265, with the lead's
   name and time. They are NEW NUMBERS OUTSIDE THE CONFIG, by f. of the note. Say the word and they move.

"One clip at a time" is held two ways: one unit a run, and a run note `out/work/seq/lower-floor-run.json` that
names the pid of the run. A second run under the flag is refused while that pid lives. The note is never removed:
it is written again with `ended` when the run ends.

## What it does not hold. Read this before the ruling.

1. THE UNIT IS A NAME. The tool holds that `--unit` is exactly one key of `units`. It does not hold that the
   frames drawn are that unit's frames: the frames come from `--from`, `--seconds` and the take, as before.
2. THE STOP WHILE DRAWING WAS NOT RUN ON A PAGE. It is held by cases on the watch alone (500 goes on, 499 stops,
   an unreadable disk stops) and by a case that reads the command for the line that asks the watch before each
   frame. No run here drew a frame under the flag: dist is not built on this machine and a build is not mine.
3. A RUN THAT THROWS WRITES NO RECORD, as before. Its departure is then only in what it printed.
4. WITHOUT THE FLAG the standing behaviour is untouched, and that behaviour removes frames after a fault.
   Under the flag it differs: frames stay, and an empty frames folder may be left behind.
5. ON MY MACHINE THE FLAG REFUSES. Free disk is 850 MB, under 930. MEASURED by hand, raw file 1:
   "seq: Free disk is 850 MB and this run needs 930 MB (--disk-floor-mb, in the place of work.freeDiskGb for this
   one run). Nothing was drawn." No clip can be drawn here unless something is moved off the work disk.
6. Whether 430 MB is the largest clip is the lead's count. The tool does not measure what a clip writes
   before it draws: it reads free disk before every frame and stops under 500.

## What was run (all on the head above; MEASURED; raws in seq-floor/n4269-raw/)

| raw file | command | rc | counts |
| --- | --- | --- | --- |
| 1-the-tool-by-hand.txt | `node tools/seq.mjs` seven ways, each refused in its words, exit 1 | 0 | 7 lines |
| 2-the-new-file.txt | `npm test -- tests/tools/seq-floor.test.mjs` | 0 | 34 of 34, 4 s |
| 3-the-standing-files-of-seq.txt | `npm test --` seq.test.mjs, seq-take.test.mjs | 0 | 37 passed, 4 skipped, 8 s |
| 4-the-other-tools-files.txt | frame-list, record, animatic-label, preset, record-list, page-door | 0 | 51 and 4, 3 s |
| 5-tsc.txt | `npx tsc --noEmit -p .` | 0 | |

- In file 4 the counts are 51 passed and 4 skipped; all six are files of tests/tools.
- The skipped cases are the standing ones that need a built dist: they skip here as they did before this branch.
  So `tests/tools/seq.test.mjs` and `tests/tools/preset.test.mjs` (both of the slow set, 308 s and 325 s with a
  dist) were NOT RUN whole here. With a dist they are the deputy's or mine on his word.
- The ordinary way, `env -u SOUND_CREDENTIAL` in front: no sound test is among them.
- The new file is quick (4 s) and opens no page: it belongs on the quick list. I did not edit tests/QUICK-SET.txt.
- `tests/core/page.test.mjs`: NOT RUN. No file the page loads is touched (tools/seq.mjs and tools/lib/seq-core.mjs
  are read by tools only: package.json, tools/determinism.mjs, tools/lib/record-list.mjs).
- NOT RUN: hostcheck, determinism, the whole suite, the gate, a build.
- Free disk 851 MB before and after, least 851. Nothing removed.

## Each refusal red once on a planted fault (MEASURED)

19 faults, one at a time, each planted in the code, the new file run, the code put back and its sum checked
against the good copy. Every one turned the new file red. Logs `break-NN-*.log`, the script `breaks.py`.

| fault | red cases of 34 |
| --- | --- |
| 01 a handed figure beside it let by | 2 |
| 02 blockout and motion let by | 2 |
| 03 any tier let by (so the film tier too) | 3 |
| 04 no unit let by | 2 |
| 05 more than one unit let by | 2 |
| 06 a name that is no unit let by | 1 |
| 07 a longer run let by | 2 |
| 08 a figure that is no whole number let by | 3 |
| 09 a figure under 930 let by | 3 |
| 10 a disk that cannot be read let by | 1 |
| 11 free disk under the figure let by | 2 |
| 12 the stop line at 400 | 2 |
| 13 a folder that holds files let by | 1 |
| 14 a second run let by | 1 |
| 15 the tool clears the folder under the floor | 1 |
| 16 the tool does not ask the watch in the loop | 1 |
| 17 the tool removes frames after a fault under the floor | 1 |
| 18 the tool hands the floor a figure of a flag | 1 |
| 19 the tool leaves the departure out of the record | 1 |

## A stray of mine, named, not removed

`out/work/water-wt/out/work/seq/lower-floor-run.json`, 168 bytes, untracked and ignored. In my first round of
faults, fault 11 let the command past the disk refusal, so the tool wrote its own run note and then stopped at
"seq: dist/ is not built". Nothing was drawn. I then mended the test file so that this cannot happen again: every
command the file starts names a folder the test has laid a file in, so with any refusal broken the command still
stops at that folder, before its note and before a page. The 19 faults were run again after that mend (the logs
here are of that second round) and the note was not written again. The test makes that folder
(`out/work/seq/test-lower-floor-refused-<pid>`, one small file) and takes it away when it ends: its own scratch.

## How long a clip of 240 frames takes on my machine

NOT RUN: no dist here, and the flag refuses at 850 MB free. FORECAST from records MEASURED on this machine
on Dec 3 and 4 at the rough tier, 1280 x 720 (out/work/seq/*/record.json, drawSeconds over framesDrawn):

| record | frames | draw seconds | a frame | 240 frames |
| --- | --- | --- | --- | --- |
| motion | 597 | 114.06 | 0.19 s | 46 s |
| blockout-trial | 840 | 166.96 | 0.20 s | 48 s |
| blockout-before-b13 | 1320 | 303.88 | 0.23 s | 55 s |
| blockout | 1320 | 1963.61 | 1.49 s | 357 s |

So about 1 to 6 minutes of drawing at rough-tier rates. The preview tier is UNKNOWN on this machine and will be
slower by what it draws more; the build before it is not in these figures.

## The line a builder gives

`npm run seq -- --tier preview --scene world --take <file> --from 300 --seconds 8 --unit alligator`
`  --name alligator-clip-r2 --disk-floor-mb 930`
