# n4206: hands' three more files of the light gate on the mended head `f4be589b9`, MEASURED

- Head `f4be589b9cfe6b5724f8ab36e16ead31f271034b`, detached, tree `ca63d35268126d82e61be92bfa646fd5d7c2f1e4`: the tree of n4204, still clean (0 lines of status before, 0 after).
- The build: the one made for n4204 (`npm run build -- --mode working`, rc 0, 2:52 PM MT), untouched and not made again. Its plain list read again before this run: 703 files, sha256 `3fc92390004c02e5edfb00d888aaacdabe41abc5c504b62ca33ce4f66be13c5a`, byte for byte the list of n4204 (`cmp` rc 0) and the deputy's sum. The list: `raw/plain-list.txt`.
- Free disk: 1,306 MB before the run, least 856 MB on the way (floor 600), 1,306 MB at the end. Memory disk free: 1568 MB.
- Each file once by `npm test -- <file>`, its exit code caught; no switch and no variable set by the runner (`raw/slow206.sh.txt`); nothing run twice; nothing removed, no stray. Each log begins with the head, the tree, the build's mode and the proof switch (the address word catchup: not set).
- No case skipped: the count lines read every case passed, and no log holds the word skipped.
- Began 3:11 PM MT, ended 3:27 PM MT.

| file | RC | count line | seconds | raw |
|---|---|---|---|---|
| `tests/hands/reading-places.test.mjs` | 0 | Tests 1 passed (1) | 351 | `raw/01-reading-places.raw` |
| `tests/hands/desk-run.test.mjs` | 0 | Tests 2 passed (2) | 137 | `raw/02-desk-run.raw` |
| `tests/hands/reading.test.mjs` | 0 | Tests 1 passed (1) | 499 | `raw/03-reading.raw` |

Three files, not rc 0: 0, none NOT RUN; 987 s of tests in all.
