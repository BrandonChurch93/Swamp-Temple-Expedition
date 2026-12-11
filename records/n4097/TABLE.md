# n4097 and n4101: my slice of the slow set on the candidate, main 24469526b

Written 5:21 AM MT, Dec 11, 2026, from the clock. MEASURED, all of it; the figures below are read from the logs by code.

- Head `24469526bb9813812c26706c73dbff5be94600ff`, tree id `79f37d0dafdfa15931749e21b498d928cf86d382`; a clean
  tree, detached. My own work was committed and pushed first (`agent/hands-messages-built` `196ad8801`).
- The build: `npm run build -- --mode working`, once, RC 0, 6 s, `dist` 340 MB (`raw/build.raw`).
- Each file once, in the list's order, by `npm test -- <file>`, its exit code caught. No switch and no variable
  was set by me. Nothing was run twice. Nothing was mended.
- The proof switch (the address word `catchup`): set by me in no run; named in the own text of none of the
  thirteen files (counted by code, last column).
- Free disk: free before the build MB 1841 at 4:36:03 AM; build rc 0 seconds 6 free after MB 1500; end 5:11:08 AM free MB 1500 least MB 1011; end of the two added 5:20:46 AM free MB 1500 least MB 1011. The floor
  is the lead's 600 MB free (n4100): the least was 1,011 MB.
- Thirteen files, thirteen RC 0, no red. 2673 s of files in all.

| No. in the list | File | RC | Count line | Seconds | Start (MT) | "catchup" in the file's own text | Raw |
|---|---|---|---|---|---|---|---|
| 4 | `tests/hands/reading-places.test.mjs` | 0 | Tests 1 passed (1) | 354 | 4:36:09 AM | 0 time(s) | `raw/01-reading-places.raw` |
| 5 | `tests/tools/preset.test.mjs` | 0 | Tests 19 passed (19) | 291 | 4:42:03 AM | 0 time(s) | `raw/02-preset.raw` |
| 6 | `tests/tools/seq.test.mjs` | 0 | Tests 32 passed (32) | 258 | 4:46:54 AM | 0 time(s) | `raw/03-seq.raw` |
| 7 | `tests/creatures/whole-take.test.ts` | 0 | Tests 24 passed (24) | 276 | 4:51:13 AM | 0 time(s) | `raw/04-whole-take.raw` |
| 8 | `tests/hands/desk-run.test.mjs` | 0 | Tests 2 passed (2) | 136 | 4:55:49 AM | 0 time(s) | `raw/05-desk-run.raw` |
| 9 | `tests/hands/page.test.mjs` | 0 | Tests 3 passed (3) | 163 | 4:58:05 AM | 0 time(s) | `raw/06-page.raw` |
| 11 | `tests/hands/dropped-emulator.test.mjs` | 0 | Tests 1 passed (1) | 134 | 5:00:48 AM | 0 time(s) | `raw/07-dropped-emulator.raw` |
| 12 | `tests/hands/emulator.test.mjs` | 0 | Tests 1 passed (1) | 117 | 5:03:02 AM | 0 time(s) | `raw/08-emulator.raw` |
| 13 | `tests/hands/lost-emulator.test.mjs` | 0 | Tests 1 passed (1) | 130 | 5:04:59 AM | 0 time(s) | `raw/09-lost-emulator.raw` |
| 14 | `tests/hands/disc-emulator.test.mjs` | 0 | Tests 1 passed (1) | 117 | 5:07:09 AM | 0 time(s) | `raw/10-disc-emulator.raw` |
| 15 | `tests/hands/arrive-emulator.test.mjs` | 0 | Tests 1 passed (1) | 122 | 5:09:06 AM | 0 time(s) | `raw/11-arrive-emulator.raw` |
| 50 | `tests/hands/reading.test.mjs` | 0 | Tests 1 passed (1) | 488 | 5:11:11 AM | 0 time(s) | `raw/12-reading.raw` |
| 56 | `tests/core/hint-session-emulator.test.mjs` | 0 | Tests 1 passed (1) | 87 | 5:19:19 AM | 0 time(s) | `raw/13-hint-session-emulator.raw` |

The first eleven are files 4 to 9 and 11 to 15 (n4097); the last two were added after file 15 on the same tree
and the same build (n4101). Each raw begins with the head, the tree, the build's mode and RC, and the line on the
switch. The raws of files 4 to 15 were written before n4100 named the switch: their line says that no switch and
no variable was set and lists the tests' own env names found set (none); the raws of files 50 and 56 name the
word. The raws carry the colour codes of the terminal as they were written.
