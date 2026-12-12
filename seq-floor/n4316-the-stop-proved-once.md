# n4316: the stop proved once, on main 8cc32a9a7

Written 10:23 PM MT, Dec 11, 2026, by /root/tools_builder. Labels: MEASURED, STATED, DEDUCED, NOT RUN.

The lead, 10:17 PM MT: "Land it when green, then prove the stop once: a run with the floor above the free space
must stop before it writes a frame."

## The one run (MEASURED; raw: seq-floor/n4316-raw/1-the-stop-proved-once.txt; the script beside it)

- Tree: out/work/water-wt on main's head 8cc32a9a7c2bd789eafc9a369f3dabd669279bc3, no file changed. 10:22:59 PM MT.
- Free space before, by code (statfs at out/work/seq, bavail x bsize / 1048576, rounded down): 836 MB.
- The floor asked: 930 MB, the least the flag takes, and above the free space.
- The command: `npm run seq -- --tier preview --scene world --from 300 --seconds 8 --unit alligator
  --name n4316-stop-proof --disk-floor-mb 930`
- Its printed line: "seq: Free disk is 836 MB and this run needs 930 MB (--disk-floor-mb, in the place of
  work.freeDiskGb for this one run). Nothing was drawn."
- Its exit code: 1. A watch stood beside it to kill it had the run's folder appeared: it did not act.
- Free space after, by code: 836 MB.
- The refusal's line in out/work/seq/lower-floor-lines.jsonl: one line of that name, where none was (61 lines in
  the file, 60 before): "line":"refusal", "at":"2026-12-12T05:23:01.226Z", "pid":1279, "figure":"930",
  "unit":"alligator", "name":"n4316-stop-proof", "tier":"preview", "freeMb":836, "memory":false, "words" the
  printed line word for word, "drawn":"nothing", and the words of the command. The raw holds it whole.
- By find: `find out/work/seq/n4316-stop-proof`: "No such file or directory": the run's folder was never made.
  Files in it: 0. Everything under out/work/seq newer than a stamp laid before the run: the file of lines alone.
  Files named frame-* under out/ newer than the stamp: 0. No page and no browser was left running: 0.

## What this run shows and what it does not

- It shows the stop at the start: the floor is asked before a folder is made, a page opened or a frame drawn, and
  where the free space is under the floor the run ends there, says so, exits 1 and leaves its line.
- It does not show the stop while drawing (free space falling under 500 MB between frames): no run got that far.
  That one is held by cases on plain functions only, and by the first true run if the disk falls.
- It is not the measurement.

## Two lines owed

1. MY SLIP, a planted fault wrote over its tree's file of lines: NOT MENDED as to the lines, they are gone and
   cannot be remade. They were lines of tests and four by-hand refusals of mine, none of a run; the four stand
   whole in my first raw (out/work/play/n4293-raw/1-the-tool-by-hand.txt). The file has only been added to since:
   61 lines. Mended as to the way: a fault that changes how or where a file is written is planted in a copy of the
   tree from now on, never in the tree.
2. A TRUE RUN'S KILL WITHOUT A FILM RENDER: yes. Under the flag a run is always of the preview tier; the film
   tier is refused. It needs what any true run under the flag needs: 930 MB free or more, and a site built from
   the head (STATED by the tool: "The site is drawn only where dist/ was built from the tree's head"). Kill it
   with SIGKILL once it prints "seq: START LINE": a few frames at most. Then the file shows a start line with no
   end line, and the next run under the flag prints the NOTE. Not on my machine as it stands: 836 MB free, no
   built site, and a build is not mine to run.
