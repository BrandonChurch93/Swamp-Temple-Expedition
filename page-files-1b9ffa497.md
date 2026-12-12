# Five page files of the slow list on the first publish head (the deputy's note n4533)

Written 8:38 AM MT, Dec 12, by engine_builder. MEASURED, each file run once, one after the other, nothing beside, nothing set by me.

Head: main 1b9ffa497ae222e081f311b3d978131ecf45120b, tree ff3b1c62f1e0e6707cfe13e1b15cfb2ade164b0e, in my tree
out/work/wt-play, detached there and clean (git status shows only the three links of the tree: dist, node_modules,
references). My own work was committed and pushed first (agent/core-wall-end 906f67ffc).

The build once: npm run build -- --mode working, RC 0, 12 seconds (built in 9.98 s; the store of packed models had all
but 29 models, which it wrote: 21 MB).

| file | RC | count line | seconds | least free on the work disk, MB |
|---|---|---|---|---|
| tests/hands/reading-places.test.mjs | 0 | 1 file passed, 1 test passed | 390 | 573 |
| tests/hands/desk-run.test.mjs | 0 | 1 file passed, 2 tests passed | 150 | 683 |
| tests/hands/page.test.mjs | 0 | 1 file passed, 3 tests passed | 160 | 600 |
| tests/hands/dropped-emulator.test.mjs | 0 | 1 file passed, 1 test passed | 126 | 617 |
| tests/hands/emulator.test.mjs | 0 | 1 file passed, 1 test passed | 114 | 584 |

No red. Each by npm test -- <file>, its exit code caught by the log's own line (WHO, HEAD, COMMAND, RC).

The disk: each file builds the site into a folder of its own under out/work/ on the work disk and npm test's
reporter (tools/lib/test-builds.mjs) takes that folder away when the file ends green. Free before the first file
1,087 MB, after the last 1,063 MB; the free space was read every 2 seconds, so a shorter dip can have gone unseen.
The memory disk stayed at 2,684 MB free through the five files (2,608 at least during the build).

Logs: red-green/page5/ (the build and the five files; least-free.txt has the seconds and the readings).
