# Preview 06, range 3 on look's machine: what stands, and the old builds on the memory disk (the helper's notes n4183 and n4188)

Written 12:40 PM MT, Dec 11, 2026 (the clock). By code alone; no picture opened; no frame was drawn at all.

## What happened (MEASURED unless marked)

- Tree: main 609b3e776dda2c86e8b919e66a4d820374f52740, detached; tools' scratch diff prev-scratch-3.diff (sha256
  ca7216e2...) applied uncommitted: git apply --check RC 0; tools/seq.mjs reads sha256
  2a7dc051629455e572d1704289748e060f8b689f45834a4efec0744949ca479b.
- npm run build: RC 0, 703 files in dist; least free disk in the build 785 MB.
- The take by perform's three lines, 12:08:26 to 12:09:52 PM MT: perform RC 0, walk RC 0, take RC 0 and
  "kept take: THE SAME: 41152 ticks, sum 620e0983a1a3562d0fc39b3e3b2213f7c877f9fe23e004ca57c265b1a0b31700".
  The three take files of Dec 4 that lay in out/work/takes were moved before, to out/work/prev06/takes-of-dec4/.
- Tools' runner as it stands (prev06-sweep.py, range 3, take frames 7712 to 10440, noextra), begun 12:10:21 PM MT
  with 783 MB free disk and 3,640 MB of memory available:
  - run 0, try 0, 12:10:21: "seq: the page at ?mode=capture&tier=rough&scene=world refused the take: Target crashed",
    exit 1, 0 of 100 frames, 125 s; counted as a closed browser.
  - run 0, try 1, 12:12:27: the same line, exit 1, 0 frames, 520 s; counted. In its first seconds memory available
    fell from 3,640 MB to 1,072 MB (no swap on this machine), load 12; from then the machine answered no command.
  - run 0, try 2, 12:21:07: no frame for 900 s; the runner stopped the run and itself at 12:36:42 ("drew no frame
    for 900 s and was stopped by the script"), RC 9.
- The machine answered again at 12:38 PM MT. Nothing runs (no runner, no seq, no browser).
- LIKELY CAUSE, not proven: memory. The machine has 7,957 MB; the memory disk holds 3,405 MB of it (the list
  below); the page with the whole take needs more than the rest. On Dec 9 the same range drew here when the memory
  disk held less (STATED from my notes of then).

## What stands now (MEASURED 12:39 PM MT)

- Free disk 772 MB; memory disk 575 MB free of 3,979; memory available 3,661 MB.
- Drawn: nothing. No frame, no keep file, no video. /dev/shm/prev06-moved was never made.
- out/work/prev06/: the two attachments, prev06-sweep.py (a copy of the runner), build.log, take.log,
  dist-plain-list.txt, takes-of-dec4/ (the three old take files, moved), r3-sweep.out, and r3/ with runs.log,
  repeats.json (two repeats), the three run logs and an empty keep/.
- out/work/seq/r3-s1-r0000/frames: an empty folder the tool made.
- out/work/takes/: the three take files of this head (about 40 MB); out/work/walk/whole.inputs.take.json (about 20 MB).
- dist: the build of 609b3e776 (340 MB), in the place of the build of Dec 10 (the build tool wrote over it).
- tools/seq.mjs: still patched, uncommitted; the one line of git status. It goes back by git checkout on the
  helper's word.
- Removed by me: nothing. Moved by me: the three old take files alone, as named above.

## The old builds on the memory disk, /dev/shm/look (MEASURED: sizes, counts, times; STATED from my notes: what each is)

Each is a built site (a copy of dist after npm run build on the head named), used for page runs by code. None is
read by any open work of mine. Each can be made again by a build of its head; every head named is a commit in
git here, and all but one are in main's history on origin.

| folder | MB | files | the folder's time (MT) | what it is | made again by |
|---|---|---|---|---|---|
| build-main | 343 | 702 | Dec 10, 6:02 PM | site of main 3be963e78 (the roofed waters' before) | a build of 3be963e78 (in main) |
| build-before | 340 | 697 | Dec 10, 7:37 PM | site of 579b3f4cb (the passes' before) | a build of 579b3f4cb (in main) |
| build-after | 343 | 702 | Dec 10, 7:43 PM | site of c87cc63cf (agent/look-roofed-waters) | a build of c87cc63cf (in main) |
| build-head | 340 | 697 | Dec 10, 8:28 PM | site of bf8e06298 (agent/look-passes) | a build of bf8e06298 (in main) |
| build-lamp | 340 | 697 | Dec 10, 10:56 PM | site of d953d8e55 (the lantern readings) | a build of d953d8e55 (in main) |
| build-way | 346 | 713 | Dec 11, 12:13 AM | site of eaee7d9e0 with the heart's number at 3.9 (a trial value, not committed there) | a build of eaee7d9e0 with that one number set; the readings from it are on the report branch |
| build-23 | 340 | 697 | Dec 11, 12:50 AM | site of ce3c2c869 (local branch look-merge-23, never pushed) | a build of ce3c2c869 (a commit here alone) |
| build-main3a | 340 | 697 | Dec 11, 1:01 AM | site of main 3aeefb12c (the way-on readings) | a build of 3aeefb12c (in main) |
| test-page | 678 | 1,413 | Dec 11, 12:31 AM | the two built sites (dist, dist-light) and built.json that tests/core/page.test.mjs made for itself; out/work/test-page is a link to it | the page file makes them again when it runs (17 minutes here); that file is another builder's now |

Together 3,405 MB (MEASURED by du; the memory disk says the same). What could go where: the disk has 772 MB free
against a floor of 600, so at most one build of 340 MB could move to it and none within the floor. I move and
remove nothing without the word.
