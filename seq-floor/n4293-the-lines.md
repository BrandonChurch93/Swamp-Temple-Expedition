# n4293, n4298: under the lower floor a refusal writes a line, a run a start line and an end line

Written 9:45 PM MT, Dec 11, 2026, by /root/tools_builder. Labels: MEASURED, STATED, DEDUCED, NOT RUN, NOT HELD.

The lead, 9:17 PM MT: "First a refusal writes a line, and a run writes a start line before any work and an end line
after, so a kill shows; each tested red once. Once landed green the first run is the measurement: free space at
start, lowest and end; its figure then replaces 430 by a tested commit. Until then the floor stays 930." And at
9:31 PM: "each test red once on the old behaviour."

## The branch

- Branch `agent/tools-seq-lines`, head 925ef04ede33ab3bd2e09a1dfcd406b60a5104fc. Main's head
  6cadd4c7a76e9b3879ea4dcbb221fa0369e6d7f1 is merged in (a merge, no rebase).
- Against main: `tools/lib/seq-core.mjs` 94 lines in, none out. `tools/seq.mjs` 38 in, 1 out. NEW
  `tests/tools/seq-floor-lines.test.mjs`, 394 lines, 25 cases. `tests/QUICK-SET.txt` 1 line in.
- The one line out is the last line of the command, which catches a fault: it now hands the fault to the lines
  first, then says it and ends as before.
- No line of a standing test is changed: no test file but the new one is in the diff. 430 and 930 stand as they
  were (`LOWER_FLOOR` is untouched, and a case holds both). No config number is new. No kit file is touched.
- What a player gains: nothing on the page.
- No clip was run, by the flag or otherwise. The command was started only on lines it refuses.

## Where the lines are written

One file: `out/work/seq/lower-floor-lines.jsonl`, the folder of the runs (`tools.seq.folder`) and the name
`FLOOR_LINES.file` of tools/lib/seq-core.mjs. One JSON object a line. The file is only ever added to: the command
never writes it over, moves it or removes it. Each line is handed to the system before the write returns
(appendFileSync), so a kill of the process cannot lose a line already written. No flag and no variable moves the
file: nothing can send a line elsewhere. Without `--disk-floor-mb` the file is not made and not touched.

| line | when | what it holds |
| --- | --- | --- |
| refusal | the command ends by a fault before a run began | at, pid, figure, unit, name, tier, freeMb, words |
| start | after the last refusal, before any work | run, at, pid, floorMb, countMb, stopMb, freeMbAtStart, unit, folder |
| end | when the process ends, by any way but a kill | run, ok, exitCode, record, fault, stopped, freeMb, clipBytes |

- (a) A REFUSAL. One line, once. Said aloud as before, with the same words in the line.
- (b) A RUN. The start line is the last thing before work. Where it cannot be written the command stops: no start
  line, no run. The end line is the first thing in the hook of the end, before the record is asked for, at every
  ending: a whole run, a stop under the stop line, a fault, a hand (SIGINT, SIGTERM).
- THE KILL. A run that is killed (SIGKILL, or the machine stops) writes no end line: its start line stands alone.
  `floorLinesRead` names it (`noEnd`). The next run under the flag says it aloud: "seq: NOTE: a run under the lower
  floor has a start line and no end line: it was killed, or its machine stopped (process, unit, folder, started)".
- (c) THE FREE SPACE. The end line holds `freeMb: { atStart, lowest, atEnd }`. `lowest` is the least of the reading
  at the start, each reading before a frame, and the reading at the end. The run prints them too: "seq: END LINE:
  free disk at the start .. MB, lowest seen .. MB, at the end .. MB; .. frames, .. bytes". The bytes of the frames
  (`clipBytes`) stand in the same line: that and start less lowest are the figures for the 430.

A refusal as the command left it (MEASURED, raw file 1):

    {"line":"refusal","at":"2026-12-12T04:4...Z","pid":...,"flag":"--disk-floor-mb","figure":"929","unit":"alligator",
     "name":"n4293-by-hand","tier":"preview","freeMb":841,"memory":false,"words":"--disk-floor-mb is never under 930 MB:
     ...","drawn":"nothing","argv":[...]}

## Green on the branch (head 925ef04ed; MEASURED; raws in seq-floor/n4293-raw/green-on-the-branch/)

| raw file | command | rc | counts |
| --- | --- | --- | --- |
| 1-the-tool-by-hand.txt | four lines refused under the flag, one refused without it | 0 | 4 lines written, 0 |
| 2-the-new-file.txt | `npm test -- tests/tools/seq-floor-lines.test.mjs`, no network | 0 | 25 of 25, 3 s |
| 3-the-standing-files-of-seq.txt | seq-floor, seq, seq-take, no network | 0 | 78 passed, 4 skipped |
| 4-the-other-tools-files.txt | frame-list, record, animatic-label, preset, record-list, page-door | 0 | 51, 4 skipped |
| 5-tsc.txt | `npx tsc --noEmit -p .` | 0 | |

The skips are the standing ones (the same 4 and 4 as on main in mail 205). File 4 runs with the network of the
machine: page-door needs the loopback. NOT RUN: hostcheck, determinism, the whole suite, the gate, a build, the page
test (the page loads none of this). Free disk 841 MB; least during the runs 841.

## Red on main as it stands (head 6cadd4c7a; MEASURED; raws in seq-floor/n4293-raw/red-on-main/)

The tree was main's head with the new test file laid beside it and nothing else (raw file 0: no tracked file
changed). `npm test -- tests/tools/seq-floor-lines.test.mjs`: rc 1, 25 failed of 25. What each is red for:

- 1 case, the command started: "expected [] to have a length of 1": the refused command wrote no line.
- 2 cases, the real kill: the stand-in run cannot start, main has no writer of lines.
- 4 cases that read the command's code: the start line, the end line, the refusal's hand-over are not there.
- 17 cases of the writer and the reader, and 1 of the name of the file: main has neither. They are red for a
  thing that is absent, not for a thing done wrong: I say so plainly.

## Each thing held, red once on a planted fault (MEASURED: 30 of 30 red, code put back, sums OK)

Raws in seq-floor/n4293-raw/planted-faults/ (breaks.py plants them; breaks.out is the list). Red cases of 25:

| fault | red |
| --- | --- |
| a1 a refusal writes no line | 6 |
| a2 the command does not hand its refusal to the lines | 2 |
| a3 a refusal writes two lines | 5 |
| a4 a refusal writes a line without the flag too | 2 |
| a5 the line does not hold the words of the refusal | 4 |
| a6 a fault after the start line is written as a refusal | 1 |
| a7 a line that cannot be written throws and hides the refusal | 1 |
| a8 the free disk that was read is not in the line | 2 |
| a9 a second refusal writes a second line | 1 |
| b1 the start line is written after the note of the run | 1 |
| b2 the start line is kept back and written with the end line | 8 |
| b3 a run writes no start line | 15 |
| b4 the start line is written before the last refusal | 1 |
| b5 the file is written over, not added to | 2 |
| b6 the start line lacks the free disk at the start | 2 |
| b7 a run goes on where its start line could not be written | 1 |
| e1 a run writes no end line | 11 |
| e2 the end line only where the run ended without its record | 1 |
| e3 a start with no end is not named | 4 |
| e4 an end line answers any start line | 1 |
| e5 a run that still draws is called killed | 1 |
| e6 the command does not look for a run that was killed | 1 |
| e7 a second end line is written | 1 |
| e8 an end line with no start line | 1 |
| c1 the lowest seen leaves out the reading at the end | 1 |
| c2 the lowest seen leaves out the readings while drawing | 3 |
| c3 the free disk at the end is not read by the command | 1 |
| c4 the end line lacks the free disk at the start | 7 |
| c5 a run without its record is a pass in its end line | 2 |
| n1 the floor of 930 is lowered | 2 |

## NOT HELD, and choices of mine. Say the word and they change.

1. THE KILL OF A TRUE RUN IS NOT RUN. No clip may be run, so the kill is a real SIGKILL on a small process of the
   test's own, wired as the command is wired (the writer, the start line first, the end line in the hook of the
   end). That the command is wired so is held by reading its code, line for line. The first true run will show it.
2. ANY REFUSAL UNDER THE FLAG WRITES A LINE, not only the floor's own: a wrong tier, a bad take, a folder that
   holds something, another run alive. Each is an ending before a run began.
3. THE TESTS WRITE TO THE SAME FILE. The standing file seq-floor.test.mjs starts the command on six refused lines
   and the new file on three: nine refusal lines in the file of the tree a run of them is made in, each known by its
   name ("test-lower-floor-refused-..", "test-floor-lines-.."). I gave the file no door to move it, so the tests
   cannot be sent elsewhere either. If the lead wants the file clean of tests, that needs such a door, and a ruling.
4. MY SLIP: planted fault b5 (the file written over) wrote over this tree's own file of lines while it was red. It
   held only lines of tests and of my by-hand refusals, no line of a run; the by-hand lines of the head stand in raw
   file 1. A fault of that kind belongs in a copy of the tree.
5. The lowest seen is of readings, not a watch without gaps: one before each frame, one at the start, one at the
   end. With frames only added, the least is near the end.
6. A line is handed to the system at once; it is not forced to the platter (no fsync). A kill keeps it; a power
   cut within seconds could lose it.
7. A run whose end line cannot be written (disk full) says so and still writes its record as before.
8. The record of a run (record.json, departure.json) is as it was: `diskDeparture` already held freeMbBefore,
   leastFreeMbSeen and freeMbAfter. I added no key there, so no standing case changes.
9. The free disk here is 841 MB, under 930: on this machine every good line under the flag is refused.

## Point 3 of n4293: tests/hands/route-hands.test.ts, 13 cases or 12

13 is right for main today (MEASURED on 1b125ef1c: 13 passed, 46 s). The list's "12 cases" is hands' own run on
78a027a12; commit 1361bf894 (Dec 11, "the disc lifted by a visitor's hands", n4049) then added one case: 5 `it(`
lines became 6, and the loops make the rest. The list's words are true of their head and stale by one; a mend by
addition would read: "; 13 cases on 1b125ef1c, tools' own run, 46 s". I have not touched the list.
