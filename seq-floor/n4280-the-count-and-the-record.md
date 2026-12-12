# n4280, A: the lower floor of seq counts the clip first, knows a memory disk, records five things

Written 8:54 PM MT, Dec 11, 2026, by /root/tools_builder. Labels: MEASURED, STATED, DEDUCED, NOT RUN.
It follows seq-floor/n4269-the-lower-floor.md, which still stands for all it says of the first head.

## The head

- Branch `agent/tools-seq-floor`, head 54c262885446065a64158784ebc6bbb450662ffd. Main
  1b125ef1ca804380a289b3843fae7ceb5c48f118 is merged in (merge b88e904f2, not a rebase). One head.
- Against main: `tools/lib/seq-core.mjs` 159 lines in, 0 out. `tools/seq.mjs` 92 in, 1 out (the same one line as
  before). NEW `tests/tools/seq-floor.test.mjs`, 375 lines, 41 cases. `tests/QUICK-SET.txt` one line in: the new
  file's name, since a test file in neither list fails the gate beside a landing. No standing test file is touched.
- `config/showcase.json` unchanged. `--free-disk-gb`, the 10 GB figure and the kit line are untouched. Without the
  new flag no line of the run does anything it did not do: every new line stands behind `floor` or `floorEnd`.
- The lead ruled at 8:37 PM MT: "Yes, by additions, landed by the usual trial." So the kit line is bent by his word.

## What this head adds, against his words of 8:37 PM

1. "reads the real free disk". The free disk is now read by statfs at the folder of the run (or the nearest folder
   above it that stands): the disk the frames go to. Before, it was the disk of the repo. On this machine they are
   one disk. If the folder of the run turns out to stand on another disk than the one read, the run is refused.
2. "It counts the clip first and refuses unless 500 stays free after it". The count is the run's share of the
   largest clip: frames x 430 MB / 240, rounded up. 240 frames count 430 MB, 120 count 215, 1 counts 2.
   Refused unless free minus count is 500 or more. The DEPARTURE line at the start now says the count.
3. "or under 2,000 on the memory disk if frames go there". A memory disk is known by statfs: tmpfs or ramfs.
   There the line is 2,000 MB, both for the count before the run and for the stop while it draws.
4. "Each run records floor, count, free before and after, clip sum". `diskDeparture` now holds `floorMb`,
   `countMb`, `freeMbBefore`, `freeMbAfter`, `clipSum`, beside what it held. A run that reaches its record
   writes them in record.json. A run that ends without it (a fault, a page that cannot be opened, Ctrl-C, a kill by
   SIGTERM) writes them, with the fault, in `departure.json` of the same folder, when the process ends.
5. The clip sum is one a hand can check: the sha256 of the lines `sha256sum` prints of the frames, in order of
   name. In the frames folder: `sha256sum frame-*.png | sha256sum`. A run of frames encodes no file, so the clip
   is its frames.

## What it does not hold. Plainly.

1. THE COUNT IS NOT A MEASURE. No tool knows the size of a frame before it is drawn. The count leans on the lead's
   430 MB for a whole clip. The record says so (`counted`), and says whether the clip wrote more than was counted
   (`wroteOverTheCount`). Writing over the count stops nothing: the 500 line while drawing is what stops a run.
2. ON A DISK THAT IS NO MEMORY DISK THE COUNT REFUSAL CAN NEVER FIRE. The figure is 930 or more, the free disk is
   the figure or more, and the count is 430 or less: so 500 always stay. The refusal by count is reachable only on
   a memory disk, and its test and its planted fault are of the memory disk. On the work disk 930 is the count.
3. NO RUN UNDER THE FLAG WAS MADE HERE. Free disk is 846 MB, under 930; the memory disk holds 2,226 MB, under
   2,430. So departure.json, the stop while drawing and the record of a whole run were NOT RUN. They are held by
   cases on the plain functions and by cases that read the command's text.
4. A REFUSED RUN RECORDS NOTHING. A run refused by the flag's rules, by a folder that holds files or by another run
   alive has drawn nothing and writes nothing: it only prints. Records begin once the run note is written.
5. A KILL BY SIGKILL, OR A MACHINE THAT DIES, LEAVES NO RECORD. Nothing can write one then.
6. A page that cannot be opened is recorded without its own words: the fault then reads "the run ended with exit
   code 1 before its record was written; what stopped it is in what the run printed". A fault after the page is
   open is recorded in its own words.
7. departure.json makes the folder hold a file, so the same `--name` is refused next time. By design: nothing is
   cleared under the flag.
8. Whether `/dev/shm` reads as a memory disk: MEASURED here by hand (raw file 1): type 0x1021994, known as a
   memory disk; the work disk 0xef53, not. No test case rests on the machine's disks.
9. The unit is still only a name (n4269 paper, point 1).

## What was run (head 54c262885; MEASURED; raws in seq-floor/n4280-raw/)

| raw file | command | rc | counts |
| --- | --- | --- | --- |
| 1-the-tool-by-hand.txt | `node tools/seq.mjs` six ways, each refused, exit 1; statfs of the two disks | 0 | |
| 2-the-new-file.txt | `npm test -- tests/tools/seq-floor.test.mjs` | 0 | 41 of 41, 5 s |
| 3-the-standing-files-of-seq.txt | `npm test --` seq.test.mjs, seq-take.test.mjs | 0 | 37 passed, 4 skipped, 7 s |
| 4-the-other-tools-files.txt | frame-list, record, animatic-label, preset, record-list, page-door | 0 | 51 and 4, 3 s |
| 5-tsc.txt | `npx tsc --noEmit -p .` | 0 | |

- The skips need a built dist: none here. seq.test.mjs and preset.test.mjs were NOT RUN whole.
- `tests/core/page.test.mjs`: NOT RUN. Nothing the page loads is touched (DEDUCED from who reads the two files).
- NOT RUN: hostcheck, determinism, the whole suite, the gate, a build.
- Free disk 847 MB at the start and end of the runs. Nothing removed.

## Each refusal and each record line red once on a planted fault (MEASURED)

35 faults, one at a time: the code changed, the new file run, the code put back, its sum checked at the end
against the good copy (both files OK). All 35 red. `breaks.out` is the list, `break-NN-*.log` each run,
`breaks.py` the script. 01 to 19 are those of the first head, run again on this one. The new ones:

| fault | red cases of 41 |
| --- | --- |
| 20 the count refusal let by | 1 |
| 21 the memory disk held to 500 | 3 |
| 22 the clip counted at nothing | 4 |
| 23 the tool never says the frames go to a memory disk | 1 |
| 24 no disk is known as a memory disk | 1 |
| 25 the tool reads the repo's disk, not the frames' disk | 1 |
| 26 a run without its record writes none | 1 |
| 27 the record leaves out the clip sum | 1 |
| 28 the record leaves out the free disk after | 1 |
| 29 the tool does not read the free disk after | 1 |
| 30 the record leaves out the count | 1 |
| 31 the fault of a thrown run is not kept | 1 |
| 32 the clip sum takes frames out of order | 1 |
| 33 a folder on another disk let by | 1 |
| 34 the record leaves out the floor | 1 |
| 35 a run marked recorded before its record is written | 1 |

Faults 23, 25, 26, 29, 31, 33 and 35 are of the command's own lines and are caught by cases that read its text,
not by a run: see point 3 above.

## The stray named before

`out/work/water-wt/out/work/seq/lower-floor-run.json` (168 bytes) still stands, unchanged since 8:35 PM MT. No run
of this round wrote to it or beside it.
