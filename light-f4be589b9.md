# The light gate on main `f4be589b9`: look's four files (note n4204, Dec 11, 2:51 PM MT)

Every figure here is MEASURED on look's machine unless it says STATED. Raws: folder `light-f4be589b9/` on this branch.

## The head

- Main `f4be589b9cfe6b5724f8ab36e16ead31f271034b`, checked out detached, clean (0 lines of git status before and after); tree `ca63d35268126d82e61be92bfa646fd5d7c2f1e4`, the same as the note names.

## The build, once

- Command: `npm run build -- --mode working`, RC 0, 15 seconds (raw: `build.log`).
- Files in `dist`: 703. The sha256 of its plain list (`dist-plain-list.txt`: sha256 of each file, by path, sorted): `3fc92390004c02e5edfb00d888aaacdabe41abc5c504b62ca33ce4f66be13c5a`, THE SAME as the helper's staged folder (STATED in n4204).
- Audio files in it (mp3, ogg, wav, m4a, flac, opus, aac, webm): 0. The build's own line: no sound packs stand, the world it makes is silent.
- Free disk: 770 MB before, least 623 MB while it ran (sampled every 2 seconds; the floor is 600), 768 MB after. Memory disk free: 3,979 MB throughout.

## The four files, in the note's order, each by `npm test -- <file>`, nothing set, nothing run twice

| file | RC | count line | seconds |
| --- | --- | --- | --- |
| src/walk/person.test.ts | 0 | Tests 8 passed (8) | 138 |
| src/scenes/landing/boat-way.test.ts | 0 | Tests 4 passed (4) | 44 |
| src/walk/person-route-keys.test.ts | 0 | Tests 5 passed (5) | 152 |
| src/scenes/escape/gap.test.ts | 0 | Tests 8 passed (8) | 35 |

- Sum: 4 files, 25 cases passed of 25, every RC 0, 369 seconds (2:53:39 to 2:59:48 PM MT). No red.
- Each file's log begins with the head, the build's mode (working) and the proof switch: off. None of the four opens a page; each names `src/capture/desktop.ts`, one of the three mended files.
- Free disk while they ran: 768 MB at the start, least 764 MB (sampled every 5 seconds). Memory disk free: 3,979 MB throughout.
- Slow files (over 60 seconds): src/walk/person.test.ts 138, src/walk/person-route-keys.test.ts 152.

## What was not done

- No page opened, no picture, no film. No file changed, nothing removed, nothing moved. No new config number. The test-page folder on the memory disk stayed empty.
