# n4144 and n4148: my slice of the slow set on the candidate, main c7636729f

Written 9:04 AM MT, Dec 11, 2026, from the clock. MEASURED, all of it; the figures below are read from the logs by code.

- Head `c7636729f50b7cee7ba66a73c1c8f55e42f00fb2`, tree id `8ae0a77d713981eae6b0f8719a5309ac86bf3cc5`; a clean
  tree, detached. Nothing of mine was uncommitted.
- The build: `npm run build -- --mode working`, once, RC 0, 19 s (`raw/build.raw`).
- The build's plain list: 697 files, sha256 `385a0f8dec2c9c3fe8128c76fbb500d52de9ca6f7b3bf459da0b9cab1d70f19e`,
  the same as the deputy's of the staged folder (his notes n4145 and n4148). Made by code: each file under `dist`
  as "<sha256 of the file>, two spaces, <its path from dist>", the lines sorted by path, a line end after each,
  then the sha256 of that text.
- Each file once, in the list's order, by `npm test -- <file>`, its exit code caught. No switch and no variable
  was set by me. Nothing was run twice. Nothing was mended. File 50 was added by n4148 and ran after my nine, on
  the same tree and the same build.
- The proof switch (the address word `catchup`): set by me in no run; named 0 time(s) in all in the own text
  of the ten files (counted by code, seventh column; each raw's head says both).
- Free disk: free before the build MB 1485 at 8:31:39 AM; build rc 0 seconds 19 free after MB 1485; my nine: end 8:55:33 AM free MB 1484 least MB 979; file 50: end of file 50 9:03:50 AM free MB 1484 least MB while it ran 1054.
  The floor is 600 MB free (350 MB for file 50 while it runs): the least over my nine was 979 MB, the least
  while file 50 ran was 1054 MB. No reading under either floor.
- Ten files, 10 RC 0, no red. 1909 s of files in all.
- The headset pass on the emulator (n4151), from the rows below: dropped-emulator RC 0, 1 passed (1); emulator RC 0, 1 passed (1); lost-emulator RC 0, 1 passed (1); disc-emulator RC 0, 1 passed (1); arrive-emulator RC 0, 1 passed (1); hint-session-emulator RC 0, 1 passed (1). The route's file
  (`tests/hands/route-emulator.test.mjs`, place 55) is not in my slice: it is near's machine's (n4154).

| No. in the list | File | RC | Count line | Seconds | Start (MT) | "catchup" in the file's own text | Raw |
|---|---|---|---|---|---|---|---|
| 4 | `tests/hands/reading-places.test.mjs` | 0 | Tests 1 passed (1) | 362 | 8:31:58 AM | 0 time(s) | `raw/01-reading-places.raw` |
| 8 | `tests/hands/desk-run.test.mjs` | 0 | Tests 2 passed (2) | 152 | 8:38:00 AM | 0 time(s) | `raw/02-desk-run.raw` |
| 9 | `tests/hands/page.test.mjs` | 0 | Tests 3 passed (3) | 183 | 8:40:32 AM | 0 time(s) | `raw/03-page.raw` |
| 11 | `tests/hands/dropped-emulator.test.mjs` | 0 | Tests 1 passed (1) | 139 | 8:43:35 AM | 0 time(s) | `raw/04-dropped-emulator.raw` |
| 12 | `tests/hands/emulator.test.mjs` | 0 | Tests 1 passed (1) | 124 | 8:45:54 AM | 0 time(s) | `raw/05-emulator.raw` |
| 13 | `tests/hands/lost-emulator.test.mjs` | 0 | Tests 1 passed (1) | 133 | 8:47:58 AM | 0 time(s) | `raw/06-lost-emulator.raw` |
| 14 | `tests/hands/disc-emulator.test.mjs` | 0 | Tests 1 passed (1) | 119 | 8:50:11 AM | 0 time(s) | `raw/07-disc-emulator.raw` |
| 15 | `tests/hands/arrive-emulator.test.mjs` | 0 | Tests 1 passed (1) | 120 | 8:52:10 AM | 0 time(s) | `raw/08-arrive-emulator.raw` |
| 56 | `tests/core/hint-session-emulator.test.mjs` | 0 | Tests 1 passed (1) | 83 | 8:54:10 AM | 0 time(s) | `raw/09-hint-session-emulator.raw` |
| 50 | `tests/hands/reading.test.mjs` | 0 | Tests 1 passed (1) | 494 | 8:55:36 AM | 0 time(s) | `raw/10-reading.raw` |

The tree stays detached at c7636729f with its build until the deputy says.
