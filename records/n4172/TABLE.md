# n4172: hands' slice of the slow set on the candidate `609b3e776`, MEASURED

- Head `609b3e776dda2c86e8b919e66a4d820374f52740`, detached, tree `939e0f2f324f4f5d7aeb3e4de0a26f9ebe82614a` (the deputy's), clean before and after (0 lines of status).
- The build: `npm run build -- --mode working`, once, rc 0, 14 s.
- The build's plain list (sha256sum lines, no ./ before the names, sorted by name with `LC_ALL=C sort -k2`): 703 files, sha256 `107c2d69263da62ffd4a5782326461506bebd1775a0414555ca404c28b874efb`: the same sum as the deputy's (n4173). The list: `raw/plain-list.txt`.
- Free disk: 1,479 MB before the build, least 1010 MB on the way (floor 600), 1,479 MB at the end. Memory disk free: 1,872 MB before and after.
- Each file once by `npm test -- <file>`, in the list's order, its exit code caught; no switch and no variable set by the runner (`raw/slow172.sh.txt`); nothing run twice; nothing removed, no stray. Each log begins with the head, the tree, the build's mode and the proof switch (the address word catchup: not set).
- Began 11:07 AM MT, ended 11:38 AM MT.

| place | file | RC | count line | seconds | raw |
|---|---|---|---|---|---|
| 4 | `tests/hands/reading-places.test.mjs` | 0 | Tests 1 passed (1) | 361 | `raw/01-reading-places.raw` |
| 8 | `tests/hands/desk-run.test.mjs` | 0 | Tests 2 passed (2) | 149 | `raw/02-desk-run.raw` |
| 9 | `tests/hands/page.test.mjs` | 0 | Tests 3 passed (3) | 170 | `raw/03-page.raw` |
| 11 | `tests/hands/dropped-emulator.test.mjs` | 0 | Tests 1 passed (1) | 136 | `raw/04-dropped-emulator.raw` |
| 12 | `tests/hands/emulator.test.mjs` | 0 | Tests 1 passed (1) | 116 | `raw/05-emulator.raw` |
| 13 | `tests/hands/lost-emulator.test.mjs` | 0 | Tests 1 passed (1) | 133 | `raw/06-lost-emulator.raw` |
| 14 | `tests/hands/disc-emulator.test.mjs` | 0 | Tests 1 passed (1) | 117 | `raw/07-disc-emulator.raw` |
| 15 | `tests/hands/arrive-emulator.test.mjs` | 0 | Tests 1 passed (1) | 113 | `raw/08-arrive-emulator.raw` |
| 50 | `tests/hands/reading.test.mjs` | 0 | Tests 1 passed (1) | 487 | `raw/09-reading.raw` |
| 56 | `tests/core/hint-session-emulator.test.mjs` | 0 | Tests 1 passed (1) | 72 | `raw/10-hint-session-emulator.raw` |

Ten files, not rc 0: 0, none NOT RUN; 1854 s of tests in all.

The places are the files' places in `tests/SLOW-SET.txt` on that head, comment lines not counted (60 files). Place 50 is hands' by n4172 (n4148 gave it to hands, n4170 named it under tools; n4172, the latest, settles it).
