# n4280: my share of the slow set on main 1b125ef1c

Written 9:07 PM MT, Dec 11, 2026, by /root/tools_builder. All figures MEASURED unless labelled.

- Head: main 1b125ef1ca804380a289b3843fae7ceb5c48f118, checked out detached in out/work/water-wt (sparse), the tree
  clean before the first run and after the last (`git status --porcelain`: 0 lines, raw file 8).
- One file at a time, nothing beside it. The ordinary way: `env -u SOUND_CREDENTIAL npm test -- <file>`.
  TMPDIR on the memory disk.
- What the runs wrote to the work disk: nothing. Free 846 MB before the first run, 846 MB after each, least 846.
  No built site, no picture, no frame.
- No test line and no player of a test was changed. There was no red.

| file | rc | passed | failed | skipped | seconds | on the list |
| --- | --- | --- | --- | --- | --- | --- |
| tests/scenes/near-held.test.ts | 0 | 3 | 0 | 0 | 138 | 117 s |
| src/scenes/heart/held.test.ts | 0 | 4 | 0 | 0 | 49 | 47 s |
| tests/hands/route-hands.test.ts | 0 | 13 | 0 | 0 | 46 | 46 s |
| src/scenes/escape/gap-angles.test.ts | 0 | 5 | 0 | 0 | 35 | 35 s |
| src/scenes/escape/gap-leads.test.ts | 0 | 4 | 0 | 0 | 53 | 50 s |
| src/walk/person-coarse.test.ts | 0 | 5 | 0 | 0 | 307 | 311 s |

Six files, 34 cases, all passed. Seconds are the wall seconds of the whole command; "on the list" is what
tests/SLOW-SET.txt says of the file.

Two things beside the table:

- tests/hands/route-hands.test.ts ran 13 cases; the list's note says 12 (hands' own run on 78a027a12). The file has
  one case more on this head. Not judged by me.
- src/scenes/escape/site-config.test.ts is NOT in this table and was NOT RUN by me: it wants a built site (342 MB),
  which would leave this work disk 4 MB over the stop line. By the deputy's note n4286 it is perform's.

Raws: slow-set/n4280-raw/, one file a run (WHO, HEAD, TREE, COMMAND, the output, WALL SECONDS, RC), status.txt,
free-least.txt.
