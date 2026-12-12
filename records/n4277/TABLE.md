# n4277: the hands' ten files of the whole slow set on main `1b125ef1c` (batch 139), MEASURED

- Head `1b125ef1ca804380a289b3843fae7ceb5c48f118`, detached, tree `4983f710e79b36d742082fb50ac3c5b3a747f067`, clean before and after (0 lines of status after).
- The build: `npm run build -- --mode working`, once, rc 0, 14 s (`raw/build.raw`).
- The sound step's one line, word for word: `[plugin showcase-sound-packs] sound: NO PACK, 0 pieces, 0 bytes: no sound packs stand in the private sound repo on this machine; the world of this build is silent`
- The build's plain list (sha256sum lines, no ./ before the names, sorted by name with `LC_ALL=C sort -k2`): 703 files, sha256 `078e0e20f416a8ae22db07397f0922aca64eb59eafee20a41324a4bdc3596618`. The list: `raw/plain-list.txt`.
- Audio files in the build: none. Its files by ending: 575 glb, 95 png, 24 json, 7 js, 1 txt, 1 html.
- The count sent before the first run (8:46 PM MT): the built site 342 MB written over in place; at n4220 the same ten took 508 MB on the way and gave it back whole.
- Free disk: 1,249 MB before the build, least 745 MB on the way (floor 500), 1,248 MB at the end. Nothing kept by a run but these raws (about 1 MB).
- Each file once by `npm test -- <file>`, its exit code caught, in the order of the note; no switch and no variable set by the runner (`raw/slow277.sh.txt`); nothing run twice; no test line changed; nothing removed, no stray.
- Began 8:59 PM MT, ended 9:28 PM MT, Dec 11, 2026 (`raw/disk.log`).
- Order: the second set's one draw of n4272 was already running when n4277 came (started 8:42:43 PM, ended 8:58:57 PM); it was not stopped, and these ten began 14 seconds after it ended. Named to the deputy at 8:46 PM.

| file | RC | passed | failed | skipped | seconds | raw |
|---|---|---|---|---|---|---|
| `tests/hands/reading-places.test.mjs` | 0 | 1 | 0 | 0 | 347 | `raw/01-reading-places.raw` |
| `tests/hands/desk-run.test.mjs` | 0 | 2 | 0 | 0 | 138 | `raw/02-desk-run.raw` |
| `tests/hands/page.test.mjs` | 0 | 3 | 0 | 0 | 154 | `raw/03-page.raw` |
| `tests/hands/dropped-emulator.test.mjs` | 0 | 1 | 0 | 0 | 125 | `raw/04-dropped-emulator.raw` |
| `tests/hands/emulator.test.mjs` | 0 | 1 | 0 | 0 | 110 | `raw/05-emulator.raw` |
| `tests/hands/lost-emulator.test.mjs` | 0 | 1 | 0 | 0 | 117 | `raw/06-lost-emulator.raw` |
| `tests/hands/disc-emulator.test.mjs` | 0 | 1 | 0 | 0 | 111 | `raw/07-disc-emulator.raw` |
| `tests/hands/arrive-emulator.test.mjs` | 0 | 1 | 0 | 0 | 111 | `raw/08-arrive-emulator.raw` |
| `tests/hands/reading.test.mjs` | 0 | 1 | 0 | 0 | 468 | `raw/09-reading.raw` |
| `tests/core/hint-session-emulator.test.mjs` | 0 | 1 | 0 | 0 | 72 | `raw/10-hint-session-emulator.raw` |

Ten files, not rc 0: 0, none NOT RUN; 13 cases passed, 0 failed, 0 skipped (no such word in any raw, by a count); 1753 s of tests in all.
