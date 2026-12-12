# The reading each second: built (n4478)

Written 5:32 AM MT, Dec 12, 2026, by /root/tools_builder. The deputy's note n4478 (5:17 AM MT), word for word:
"Your mail 217: yes, my word: build a to c on a branch of its own from main 71d40e9cc, by additions only, under the
flag only, as you wrote it: no standing case, expect or number changes; the new tests each red once on main, green
on the branch; each new test file with its list line. The shell's watcher stays beside a measured run. Hand in with
the quick set's count and the test files named."

## The hand-in

- Branch `agent/tools-seq-second`, head 7fa8ff38b643239b2f3eab57294c826df93a41f1: one commit on main
  71d40e9ccf1daebe74eea698f433e5c6baa55e41 (MEASURED: `git ls-remote` gave both, 5:31 AM MT; main had not moved,
  so there was nothing to merge).
- It changes no standing check, case, expect or number. Nothing lands but on the lead's word.
- What a player gains: nothing seen on the page. A clip drawn under `--disk-floor-mb` can no longer run the work
  disk under the stop line for the length of a frame (78 s MEASURED on Dec 11) without the run seeing it.

## What was built

a. `tools/lib/seq-core.mjs`, `floorWatch`: a new `between(place, frame)`, asked by a clock. It reads the same free
   disk as `before`, keeps the least in the same place, and counts apart (`saidBetween()` gives `{ readings }`).
   Under the stop line, or where the disk cannot be read, it says the same stop in the same words; a reading that
   throws is taken as a disk that could not be read, since a clock has no one to throw to. With `frame` null (no
   frame left to draw) it reads and keeps the least and stops nothing. `said()` keeps its three keys.
b. `tools/seq.mjs`, inside the block the flag opens: one `setInterval`, started after the start line and the
   watch, `unref()`'d, cleared first thing in the exit hook. In the drawing loop the clock is told the frames
   written and the frame in drawing before each frame; after the frame is drawn and before it is written one line
   breaks the loop where the watch has said stop, so that frame is not written. After the last frame, and where the
   run of frames ends by a fault, the clock is told no frame is left.
c. The end line and `diskDeparture` hold one new key, `readingsEachSecond`, written only where such a reading was
   taken. `freeMb.lowest` and `leastFreeMbSeen` keep their names and are now the least of both kinds.

New named number: `FLOOR_SECOND.everyMs` = 1000 (ms), a new export beside `FLOOR_LINES`, with the key and whose word
it stands on. `LOWER_FLOOR` holds no new key. No config file is touched.

## "By additions only": the four lines that were lengthened

349 lines added, 4 taken out. Each of the 4 is a standing line of code written again longer, with nothing dropped:

1. `seq-core.mjs`: `const seen = { least, readings: 0, stopped: null }` gained `between: 0`.
2. `seq-core.mjs`, the departure: after `readingsWhileDrawing: said.readings,` came `...floorSecondSaid(watch),`.
3. `seq-core.mjs`, the end line: the same, after `readingsWhileDrawing: said.readings,`.
4. `seq.mjs`: the import of `FLOOR_LINES, floorKilled, floorLines` gained `FLOOR_SECOND`.

No test file but the new one is touched; `tests/QUICK-SET.txt` gained one line.

## Two red runs of my own on the way (told plainly)

- My first placing of the "no frame is left" line in the fault path stood inside the five lines that a standing
  case holds before the second removal (`tests/tools/seq-floor.test.mjs`, line 261): that case went red (65 of 66).
  I moved my line above that block; the standing case was not touched and is green. The log of that red run was
  written over by the green one; `status.txt` in the raw folder keeps its line (`2-standing-two-on-branch RC 1`).
- One expect of my new file counted 30 characters where the text held 26: 15 of 16, then 16 of 16 once the expect
  read the text by its start. Its line is in `status.txt` too (`1-new-file-on-branch RC 1`).

## Runs (all MEASURED; raw logs with WHO, HEAD, COMMAND, RC in `seq-floor/n4478-raw/`)

| Log | What | RC | Count |
| --- | --- | --- | --- |
| `0-the-tree-is-mains` | the tree is main 71d40e9cc plus the new test file, nothing else | 0 | 0 changed |
| `0-new-file-on-main-as-it-stands` | the new file on main: red | 1 | 16 of 16 red |
| `3-new-file-at-head` | the new file at the head | 0 | 16 of 16 |
| `4-standing-two-at-head` | `seq-floor.test.mjs`, `seq-floor-lines.test.mjs`, untouched | 0 | 66 of 66 |
| `5-tsc` | `npx tsc --noEmit -p .` | 0 | |
| `9-quick-list-whole` | the quick list whole, no network, 320 s | 1 | 3,257 of 3,267 |
| `9b-the-two-loopback-files` | `capture-lib.test.mjs`, `page-door.test.mjs` with the loopback | 0 | 11 of 11 |
| `6b-the-four-red-files-on-mains-tree` | the four other red files, on main's tree | 1 | 5 red, the same |

The quick list: 330 files, 324 passed, 6 red; 3,267 cases: 3,257 passed, 7 red, 1 expected fail, 2 skipped.

- 2 of the 7 red cases are the two loopback files, which need the loopback the no-network run takes away: green
  without `unshare` (11 of 11).
- 5 are in four files that read pictures my sparse tree does not hold: `src/scenes/boardwalk/models.test.ts`,
  `src/scenes/gate/models.test.ts`, `tests/creatures/alligator-model.test.ts` (2), `tests/tools/parts.test.mjs`.
  The same five cases by name are red on main's own tree on this machine (`6b`, compared line by line): not mine.
- So, on this machine: nothing is red on the branch that is green on main. UNKNOWN: those four files on a whole tree.

NOT RUN: the command itself with the flag (it needs a build and draws a clip: no run of a clip by me); a build; the
whole `npx vitest run`; hostcheck; determinism; the gate. `tests/core/page.test.mjs`: not touched and not run: the
page loads neither `tools/seq.mjs` nor `tools/lib/seq-core.mjs`. `src/walk/person-coarse.test.ts`: not in scope
(no walk, creature, config, engine, layout or collider file is touched).

## The new test file: `tests/tools/seq-floor-second.test.mjs` (16 cases, 0.3 s; list line in `tests/QUICK-SET.txt`)

The watch (a), 7 cases: the named number; the least of both kinds and the count apart; `said()` as it was where no
such reading was taken; the same stop in the same words (and the memory disk named); once stopped the disk is not
asked again; an unreadable or throwing disk stops the run; no frame left stops nothing.

The end line and the departure (c), 4 cases: the count under its key and the lowest of both kinds; a stopped run is
no pass; with no such reading the end line holds its twelve standing keys and no more; the departure the same.

The command (b), 5 cases: four read `tools/seq.mjs` by its text (one clock, after the start line and the watch,
inside the flag's block, `unref()`'d; cleared in the exit hook before the end line; the clock told where the run
stands; the break between the drawing and the writing). The fifth runs the same lines in their order over a clock
of the test's own: a frame of 78 s is read 78 times, and a stop 40 s into the second frame leaves it unwritten and
the third not begun.

What the fifth case is not: it is not the command. The command's own clock is proved by its text only, until a
measured run under the flag shows `readingsEachSecond` in its end line. That run is perform's.

## For a measured run

The shell's watcher stays beside it (the six commands of mail 211 stand as they are). After this lands, the end
line of the run gives `freeMb.lowest` as the least of both kinds and `readingsEachSecond` beside
`readingsWhileDrawing`; the watcher's least should then differ from it by what one second can write, not by what
a frame can.

## Disk (rule 10; `seq-floor/n4478-raw/heavy-steps.txt`)

- The checkout of main and the laying: counted 13.6 MB, took 65 MB (785 to 720 MB on the work disk): HEAVIER THAN
  COUNTED; a checkout takes the laid files out of the sparse tree and 46 were written again. Lowest 720 MB.
- The trial of the quick list: counted 20 MB on each disk. Both were read each second from outside (327 readings,
  `free-each-second.txt`). Work disk: least 703 MB, inside the count. Memory disk: least 2,164 MB, 60 MB under the
  2,224 MB before: HEAVIER THAN COUNTED there; never under 2,000 MB. Both came back: 720 MB and 2,223 MB after.
