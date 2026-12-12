# The light gate on main `2f62d0b37`: look's seven files (note n4220, Dec 11, 5:37 PM MT)

Every figure here is MEASURED on look's machine unless it says STATED. Raws: folder `light-2f62d0b37/` on this branch.

## The head

- Main `2f62d0b374dfc52ef0f1772267e70fc49360b036`, checked out detached, clean (0 lines of git status before and after); tree `719fb5a91f3d231f3dfd6d544cd1e9a5d0e812a9`, the same as the note names.

## The build, once

- Command: `npm run build -- --mode working`, RC 0, 7 seconds (raw: `build.log`).
- The sound step's one line, word for word: `[plugin showcase-sound-packs] sound: NO PACK, 0 pieces, 0 bytes: no sound packs stand in the private sound repo on this machine; the world of this build is silent`
- Files in `dist`: 703. The sha256 of its plain list (`dist-plain-list.txt`: sha256 of each file, by path, sorted): `54b3c95d809548c5e13492f3b313fed9724cececb7d861f569c18cc43d3aa4fb`, THE SAME as the helper's staged folder (STATED in n4220); read again after the seven files, the same.
- Audio files in it (mp3, ogg, wav, m4a, flac, opus, aac, webm): 0.
- Free disk: 767 MB before, least 617 MB while it ran (sampled every second; the floor is 600), 766 MB after. Memory disk free: 3,979 MB throughout.
- A guard stood beside the build: under 600 MB free it would have stopped the build. It did not fire.

## The seven files, in the note's order, each by `npm test -- <file>`, nothing set, nothing run twice

| file | RC | count line | seconds |
| --- | --- | --- | --- |
| src/walk/person.test.ts | 0 | Tests 8 passed (8) | 133 |
| src/scenes/landing/boat-way.test.ts | 0 | Tests 4 passed (4) | 43 |
| src/walk/person-route-keys.test.ts | 0 | Tests 5 passed (5) | 149 |
| src/scenes/escape/gap.test.ts | 0 | Tests 8 passed (8) | 35 |
| src/walk/person-coarse.test.ts | 0 | Tests 5 passed (5) | 305 |
| tests/creatures/spider-late.test.ts | 0 | Tests 2 passed (2) | 131 |
| tests/creatures/spider-mercy-person.test.ts | 0 | Tests 3 passed (3) | 166 |

- Sum: 7 files, 35 cases passed of 35, every RC 0, 962 seconds (5:38:21 to 5:54:23 PM MT). No red. No case skipped.
- Each file's log begins with the head, the build's mode (working) and the proof switch: off. None of the seven opens a page.
- Free disk while they ran: 766 MB at the start, least 762 MB (sampled every 5 seconds). Memory disk free: 3,979 MB throughout.
- Slow files (over 60 seconds): person 133, person-route-keys 149, person-coarse 305, spider-late 131, spider-mercy-person 166.

## What was not done

- No page opened, no picture, no film. No file changed, nothing removed, nothing moved. No new config number. The test-page folder on the memory disk stayed empty.
- One thing for the helper to know: the build's least free disk, 617 MB, stands 17 MB over look's floor.
