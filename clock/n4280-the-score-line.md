# n4280 B, n4285: the score line of npm run clock keeps readings apart from scores

Written 9:10 PM MT, Dec 11, 2026, by /root/tools_builder. Labels: MEASURED, STATED, DEDUCED, NOT RUN.

## The branch

- Branch `agent/tools-clock-readings`, head da82f932aabbad5c9f73e2fc522f5cce2fd8012e, one commit on main
  2e155f0f80c0b3861084a20cb2ad3e1e62cbb4a6 (the head that holds the deputy's list of readings). No merge needed.
- Files: `tools/lib/clock-core.mjs` 49 lines in, 8 out. `tools/clock.mjs` 3 in, 1 out. NEW
  `tests/tools/clock-score.test.mjs`, 136 lines, 12 cases. `tests/QUICK-SET.txt` one line in (the new file's name).
- `kit/PROGRESS.md` is not changed. No config number is new. No standing test is touched: the clock had none.
- What a player gains: nothing on the page. Every status now says no score for the project while units are unjudged.

## What the line says now

On main's own kit/PROGRESS.md (MEASURED, raw file 1; the code of the command's lines 53 and 54, by hand):

    Project score: none yet, 1 of 14 units judged, alligator 5. Lowest in hand: heart 3, escape 3, readings, not scores.

Before this branch the same file gave: "Project score: 5 so far (1 of 14 units judged). Lowest scene: alligator (5
(the lowest reading in hand, ...))." (STATED: kit/PROGRESS.md line 318 holds that printed line.)

The first sentence reads the Score column of the Units table alone:

| the table | the sentence |
| --- | --- |
| no Units table | Project score: none yet. Lowest scene: none yet (no Units table found). (as it was) |
| some or no units judged | Project score: none yet, 1 of 14 units judged, alligator 5. |
| two judged | Project score: none yet, 2 of 14 units judged, alligator 5, spider 6. |
| none judged | Project score: none yet, 0 of 14 units judged. |
| every unit judged | Project score: 7. Lowest scene: gate (7, strong). (as it was: rule 3) |

The second sentence reads the list under "### Readings" alone, up to the next heading:

| the list | the sentence |
| --- | --- |
| one unit lowest | Lowest in hand: heart 3, a reading, not a score. |
| a tie | Lowest in hand: heart 3, escape 3, readings, not scores. (in the order of the Units table) |
| no list, or an empty one | Lowest in hand: none. |

Both sentences stand on one line, as the old two did.

## Choices of mine the notes did not name. Say the word and they change.

1. A LINE OF THE LIST OUT OF ITS FORM IS SAID ALOUD. A line under the heading that begins "- " and is not
   "- `unit`: number, whose eye, when" is not read, and the command prints one more line: "Readings not read: 1 line
   of the list of readings in kit/PROGRESS.md is not in the form ...", with the line. Else a slip of a hand in the
   list would silently lift the lowest in hand. With the list read whole, nothing more than the two sentences prints.
2. A UNIT NAMED TWICE: the first line stands, the second is said aloud the same way.
3. A UNIT THAT HAS BOTH A SCORE AND A READING: the note says such a unit has no line. If it has one, the reading
   is still read as in hand; the first sentence does not move.
4. A reading of a name that is no unit of the table is read, and in a tie stands after the units of the table.
5. `--json` keeps its key `lowest` (the lowest scored unit, as it was) and gains `projectScore` (null until every
   unit has a score) and `lowestInHand`. Nothing in the repo reads that JSON (DEDUCED: no reader found by search).
6. The list is found by its heading, the first line that is exactly "### Readings", wherever it stands in the file.

## A kit sentence

None bent, as far as I read: kit/05-ARCHITECTURE.md line 244 (what the clock keeps; "The script decides nothing"),
kit/shared/quality-bar.md rules 3 and 5, kit/07-QUALITY-BAR.md line 195. Rule 3 stands: with every unit judged the
project's score is the lowest. The lead's words of 8:37 PM order the rest. kit/PROGRESS.md line 318 holds an old
printed line of the clock; it is a record of a status and I did not touch it.

## What was run (head da82f932a; MEASURED; raws in clock/n4280-raw/)

| raw file | command | rc | counts |
| --- | --- | --- | --- |
| 1-the-line-of-the-kit-file.txt | the code's two sentences of main's kit/PROGRESS.md | 0 | 13 read, 0 not |
| 2-the-new-file.txt | `npm test -- tests/tools/clock-score.test.mjs` | 0 | 12 of 12, 1 s |
| 5-tsc.txt | `npx tsc --noEmit -p .` | 0 | |

- `npm run clock` itself was NOT RUN: it writes kit/CLOCK.json, a tracked file, at every start. The two lines of
  the command that read the file and print (53, 54) are unchanged and a case reads them.
- No test case reads the kit's own file, so none turns when the list is written to.
- `tests/core/page.test.mjs`: NOT RUN; nothing the page loads is touched (only tools/clock.mjs reads clock-core).
- NOT RUN: hostcheck, determinism, the whole suite, the gate, a build. Free disk 844 MB. Nothing removed.

## Each thing held, red once on a planted fault (MEASURED: 14 of 14 red, code put back, sums OK)

| fault | red cases of 12 |
| --- | --- |
| 01 the project is given a number while units are unjudged | 6 |
| 02 a reading taken for a score | 5 |
| 03 a tie names one unit only | 1 |
| 04 a tie in the order of the list, not of the table | 1 |
| 05 no list says other than "none." | 3 |
| 06 the list runs on past the next heading | 1 |
| 07 a score taken for a reading in hand | 6 |
| 08 a reading under the lowest score changes the first sentence | 4 |
| 09 the reading is not called "a reading, not a score" | 6 |
| 10 a line out of form is dropped in silence | 1 |
| 11 a unit named twice is read twice | 1 |
| 12 the JSON gives the project the lowest score | 1 |
| 13 the old line, "5 so far" | 6 |
| 14 the highest reading named in the place of the lowest | 5 |
