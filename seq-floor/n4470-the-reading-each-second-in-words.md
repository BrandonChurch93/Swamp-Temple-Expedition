# n4470 point 3: the free space read each second while a run under the flag draws. IN WORDS, nothing built.

Written Dec 12, 2026, 5:13 AM MT by the tools builder. It would change two tools that tests read (tools/seq.mjs,
tools/lib/seq-core.mjs; tests/tools/seq-floor.test.mjs, tests/tools/seq-floor-lines.test.mjs): so words first.

## What is so now (MEASURED on room waters' machine, Dec 11)

The tool reads the free disk at the start, once before each frame, and at the end. At 78 s a frame that is one
reading in 78 seconds. Its lowest was 3,074 MB; the shell's watcher, reading each second, saw 3,069 MB.
The stop line (500 MB; 2,000 MB on a memory disk) is asked at the same readings only: before each frame.

## The change, by additions only

1. tools/lib/seq-core.mjs, `floorWatch`: one new method, `between(place, frame)`. It reads the free disk as
   `before` does, keeps the least in the same place (so `leastFreeMb` is the least of every reading), and counts
   its readings apart. Under the stop line, or where the disk cannot be read, it sets the same stop `before`
   sets, in the same words. A new method `saidBetween()` gives its count. `said()` keeps its three keys.
2. tools/seq.mjs, under the flag only: a timer of the node process, once a second from the start line to the
   exit hook, calls `between`. It is outside the drawing loop: the loop waits on the page, so the timer runs
   while a frame is drawn. It never holds the process open. The second is a named number beside FLOOR_LINES
   (a new export; `LOWER_FLOOR` is not touched, a standing test holds it whole).
3. The drawing loop: after a frame is drawn and before it is written, one more line: where the watch has said
   stop, the loop ends and that frame is not written. Today a stop is acted on only before the next frame.
4. The end line and `diskDeparture`: one new key, the count of the readings each second, written only where
   such readings were taken. `freeMb.lowest` and `leastFreeMbSeen` keep their names and become the least of all.

## What it does not change

No standing case, expect or number: the standing tests take no reading each second, so every value they hold
stays. 430, 930, 500 and 2,000 stay. The lines' file, the refusals and the start line stay as they are.

## Its tests, each red once on main and green on the branch, both raws

- `between` keeps the least, counts apart, and leaves `said()` as it was where no such reading was taken;
- a reading each second under the stop line stops the run, and the frame in drawing is not written;
- the end line carries the new count, and its lowest is the least of the readings of both kinds;
- by the source: the timer starts after the start line, ends in the exit hook, and holds nothing open.
With planted faults in a copy of the tree, as before.

## Its limits, plainly

- It is inside the node process: while node itself is busy (a frame's file written, the sums at the end) the
  timer waits. So for a measured run the shell's watcher of mail 211 stays beside it, and both are reported.
- A reading each second still misses a dip shorter than a second.
- Truly outside would be a second process started by the tool, writing its readings to a file: more parts and
  one more thing to end at a kill. I do not propose it; it is yours to ask for.

Until the word comes nothing is changed: the reading each second is the shell's watcher (command 5 of mail 211).
Free: work disk 790 MB, memory disk 2224 MB.
