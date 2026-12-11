# n4110: my slice of the slow set on the new candidate, main 2ef19f1c0

Written 6:49 AM MT, Dec 11, 2026, from the clock. MEASURED, all of it; the figures below are read from the logs by code.

- Head `2ef19f1c03712d01b45c7342d2603eef3b01b74b`, tree id `b96313593455217fc2df3802254062934ead9077`; a clean
  tree, detached. Nothing of mine was uncommitted.
- The build: `npm run build -- --mode working`, once, RC 0, 8 s (`raw/build.raw`).
- The build's plain list: 697 files, sha256 `4d8b761a79caffc4447f6ad29f4fd2d5adbcb62e62abd84c60928975e1c5b681`,
  the same as the deputy's of the staged folder. Made by code: each file under `dist` as "<sha256 of the
  file>, two spaces, <its path from dist>", the lines sorted by path, a line end after each, then the sha256
  of that text.
- Each file once, in the list's order, by `npm test -- <file>`, its exit code caught. No switch and no variable
  was set by me. Nothing was run twice. Nothing was mended.
- The proof switch (the address word `catchup`): set by me in no run; named in the own text of none of the
  thirteen files (counted by code, last column; each raw's head says both).
- Free disk: free before the build MB 1499 at 6:03:37 AM; build rc 0 seconds 8 free after MB 1499; end 6:49:33 AM free MB 1499 least MB 994. The floor is 600 MB free: the least was 994 MB.
- Thirteen files, thirteen RC 0, no red. 2746 s of files in all.

| No. in the list | File | RC | Count line | Seconds | Start (MT) | "catchup" in the file's own text | Raw |
|---|---|---|---|---|---|---|---|
| 4 | `tests/hands/reading-places.test.mjs` | 0 | Tests 1 passed (1) | 361 | 6:03:45 AM | 0 time(s) | `raw/01-reading-places.raw` |
| 5 | `tests/tools/preset.test.mjs` | 0 | Tests 19 passed (19) | 318 | 6:09:47 AM | 0 time(s) | `raw/02-preset.raw` |
| 6 | `tests/tools/seq.test.mjs` | 0 | Tests 32 passed (32) | 309 | 6:15:05 AM | 0 time(s) | `raw/03-seq.raw` |
| 7 | `tests/creatures/whole-take.test.ts` | 0 | Tests 24 passed (24) | 293 | 6:20:15 AM | 0 time(s) | `raw/04-whole-take.raw` |
| 8 | `tests/hands/desk-run.test.mjs` | 0 | Tests 2 passed (2) | 142 | 6:25:08 AM | 0 time(s) | `raw/05-desk-run.raw` |
| 9 | `tests/hands/page.test.mjs` | 0 | Tests 3 passed (3) | 174 | 6:27:30 AM | 0 time(s) | `raw/06-page.raw` |
| 11 | `tests/hands/dropped-emulator.test.mjs` | 0 | Tests 1 passed (1) | 133 | 6:30:24 AM | 0 time(s) | `raw/07-dropped-emulator.raw` |
| 12 | `tests/hands/emulator.test.mjs` | 0 | Tests 1 passed (1) | 112 | 6:32:37 AM | 0 time(s) | `raw/08-emulator.raw` |
| 13 | `tests/hands/lost-emulator.test.mjs` | 0 | Tests 1 passed (1) | 117 | 6:34:29 AM | 0 time(s) | `raw/09-lost-emulator.raw` |
| 14 | `tests/hands/disc-emulator.test.mjs` | 0 | Tests 1 passed (1) | 118 | 6:36:26 AM | 0 time(s) | `raw/10-disc-emulator.raw` |
| 15 | `tests/hands/arrive-emulator.test.mjs` | 0 | Tests 1 passed (1) | 111 | 6:38:24 AM | 0 time(s) | `raw/11-arrive-emulator.raw` |
| 50 | `tests/hands/reading.test.mjs` | 0 | Tests 1 passed (1) | 486 | 6:40:15 AM | 0 time(s) | `raw/12-reading.raw` |
| 56 | `tests/core/hint-session-emulator.test.mjs` | 0 | Tests 1 passed (1) | 72 | 6:48:21 AM | 0 time(s) | `raw/13-hint-session-emulator.raw` |

The raws carry the colour codes of the terminal as they were written.
