# n4220: hands' files of the light gate on the new head `2f62d0b37`, MEASURED

- Head `2f62d0b374dfc52ef0f1772267e70fc49360b036`, detached, tree `719fb5a91f3d231f3dfd6d544cd1e9a5d0e812a9` (the deputy's), clean before and after (0 lines of status after).
- The build: `npm run build -- --mode working`, once, rc 0, 11 s (`raw/build.raw`).
- The sound step's one line, word for word: `[plugin showcase-sound-packs] sound: NO PACK, 0 pieces, 0 bytes: no sound packs stand in the private sound repo on this machine; the world of this build is silent`
- The build's plain list (sha256sum lines, no ./ before the names, sorted by name with `LC_ALL=C sort -k2`): 703 files, sha256 `54b3c95d809548c5e13492f3b313fed9724cececb7d861f569c18cc43d3aa4fb`: the same sum as the deputy's. The list: `raw/plain-list.txt`.
- Audio files in the build: none. Its files by ending: 575 glb, 95 png, 24 json, 7 js, 1 txt, 1 html.
- Free disk: 1,304 MB before the build, least 796 MB on the way (floor 600), 1,304 MB at the end. Memory disk free: 1568 MB (it holds the moved PNGs of Preview 06).
- Each file once by `npm test -- <file>`, its exit code caught; no switch and no variable set by the runner (`raw/slow220.sh.txt`); nothing run twice; nothing removed, no stray. Each log begins with the head, the tree, the build's mode and the proof switch (the address word catchup): off.
- Began 5:37 PM MT, ended 6:07 PM MT (`raw/disk.log`).

| file | RC | count line | seconds | raw |
|---|---|---|---|---|
| `tests/hands/page.test.mjs` | 0 | Tests 3 passed (3) | 158 | `raw/01-page.raw` |
| `tests/hands/dropped-emulator.test.mjs` | 0 | Tests 1 passed (1) | 130 | `raw/02-dropped-emulator.raw` |
| `tests/hands/emulator.test.mjs` | 0 | Tests 1 passed (1) | 118 | `raw/03-emulator.raw` |
| `tests/hands/lost-emulator.test.mjs` | 0 | Tests 1 passed (1) | 127 | `raw/04-lost-emulator.raw` |
| `tests/hands/disc-emulator.test.mjs` | 0 | Tests 1 passed (1) | 113 | `raw/05-disc-emulator.raw` |
| `tests/hands/arrive-emulator.test.mjs` | 0 | Tests 1 passed (1) | 114 | `raw/06-arrive-emulator.raw` |
| `tests/core/hint-session-emulator.test.mjs` | 0 | Tests 1 passed (1) | 68 | `raw/07-hint-session-emulator.raw` |
| `tests/hands/desk-run.test.mjs` | 0 | Tests 2 passed (2) | 133 | `raw/08-desk-run.raw` |
| `tests/hands/reading-places.test.mjs` | 0 | Tests 1 passed (1) | 344 | `raw/09-reading-places.raw` |
| `tests/hands/reading.test.mjs` | 0 | Tests 1 passed (1) | 480 | `raw/10-reading.raw` |

Ten files, not rc 0: 0, none NOT RUN; 1785 s of tests in all. No case skipped in any raw (by a count of the raws).
