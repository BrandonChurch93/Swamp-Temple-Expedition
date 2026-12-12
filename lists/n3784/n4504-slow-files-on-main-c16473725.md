# n4504: the slow node files on main c16473725, each alone

Written 7:45 AM MT, Dec 12, by the walk builder. MEASURED on this machine, one run a file, each file alone (npx vitest run <file>), nothing heavy beside. Nothing here is marked built.

- Head: main c16473725cd5617673ea7f64ed68cb02f79db526, fetched by its name (the fetch wrote 16 MB; counted first: 23 new files, 25 MB at most), a detached checkout in the walk builder's one tree, git status empty. Not a tree apart: that would write 1,646 MB against 974 MB free (told to the deputy at 6:39 AM MT).
- That tree differs from main 65dcc1e81 (batch 184) in tools/kept-take.json and kit/PROGRESS.md alone (READ: git diff --stat c16473725 65dcc1e81, 2 files).
- Files: the 41 slow node files of tests/SLOW-SET.txt other than person-coarse, tests/tools/pictures.test.mjs, and src/walk/person-coarse.test.ts once: 43.
- 43 of 43 rc 0. 588 cases run, 588 held, no red, none skipped.
- The slowest three: src/perform/whole.test.ts 597 s; src/walk/person-coarse.test.ts 296 s; tests/creatures/whole-take.test.ts 266 s. 3,638 s summed over the 43 lines (DERIVED).
- Before (6:39 AM MT): work disk 974 MB free, memory disk 2,863 MB free; RAM 7,957 MB, 2,453 free, 6,047 available.
- After (7:40 AM MT): work disk 973 MB free, memory disk 2,863 MB free; RAM 7,957 MB, 2,456 free, 6,050 available.
- NOT RUN, by n4504: the page files, src/scenes/escape/site-config.test.ts, the built site.

One line a file, as written by the run (rc, file, seconds, vitest's count, free MB on the work disk before the file):

```
rc 0 src/walk/escapelists.test.ts 89 s | Tests 11 passed (11) | 974 MB free before
rc 0 src/walk/walk.test.ts 55 s | Tests 12 passed (12) | 974 MB free before
rc 0 src/walk/pass.test.ts 45 s | Tests 7 passed (7) | 974 MB free before
rc 0 src/walk/rings.test.ts 40 s | Tests 8 passed (8) | 974 MB free before
rc 0 src/walk/scatter.test.ts 41 s | Tests 11 passed (11) | 974 MB free before
rc 0 src/walk/behind.test.ts 39 s | Tests 10 passed (10) | 974 MB free before
rc 0 src/walk/loglists.test.ts 33 s | Tests 9 passed (9) | 974 MB free before
rc 0 src/walk/setbacklists.test.ts 26 s | Tests 4 passed (4) | 974 MB free before
rc 0 src/walk/boats.test.ts 78 s | Tests 14 passed (14) | 974 MB free before
rc 0 src/walk/person.test.ts 128 s | Tests 8 passed (8) | 974 MB free before
rc 0 src/walk/person-route-keys.test.ts 145 s | Tests 5 passed (5) | 974 MB free before
rc 0 src/perform/whole.test.ts 597 s | Tests 134 passed (134) | 974 MB free before
rc 0 tests/creatures/whole-take.test.ts 266 s | Tests 24 passed (24) | 973 MB free before
rc 0 tests/core/whole-take-draws.test.ts 140 s | Tests 3 passed (3) | 973 MB free before
rc 0 tests/creatures/alligator-gives-way.test.ts 119 s | Tests 5 passed (5) | 973 MB free before
rc 0 src/scenes/logrun/walk.test.ts 43 s | Tests 5 passed (5) | 973 MB free before
rc 0 src/scenes/escape/made.test.ts 44 s | Tests 9 passed (9) | 973 MB free before
rc 0 src/hands/arm.test.ts 46 s | Tests 3 passed (3) | 973 MB free before
rc 0 src/scenes/escape/escape.test.ts 37 s | Tests 68 passed (68) | 973 MB free before
rc 0 tests/scenes/hands-on.test.ts 31 s | Tests 4 passed (4) | 973 MB free before
rc 0 src/scenes/causeway/sample/fallen.test.ts 27 s | Tests 18 passed (18) | 973 MB free before
rc 0 tests/creatures/spider.test.ts 27 s | Tests 31 passed (31) | 973 MB free before
rc 0 tests/creatures/alligator-judged.test.ts 29 s | Tests 2 passed (2) | 973 MB free before
rc 0 tests/creatures/world.test.ts 24 s | Tests 5 passed (5) | 973 MB free before
rc 0 src/hands/messages.test.ts 22 s | Tests 24 passed (24) | 973 MB free before
rc 0 src/scenes/causeway/sample/head.test.ts 19 s | Tests 48 passed (48) | 973 MB free before
rc 0 src/perform/person.test.ts 182 s | Tests 5 passed (5) | 973 MB free before
rc 0 src/hands/far-words.test.ts 92 s | Tests 1 passed (1) | 973 MB free before
rc 0 src/scenes/escape/slow.test.ts 50 s | Tests 6 passed (6) | 973 MB free before
rc 0 src/scenes/landing/boat-way.test.ts 43 s | Tests 4 passed (4) | 973 MB free before
rc 0 tests/core/ending.test.ts 42 s | Tests 9 passed (9) | 973 MB free before
rc 0 src/hands/order.test.ts 41 s | Tests 1 passed (1) | 973 MB free before
rc 0 tests/creatures/spider-late.test.ts 133 s | Tests 2 passed (2) | 973 MB free before
rc 0 src/scenes/escape/gap.test.ts 34 s | Tests 8 passed (8) | 973 MB free before
rc 0 tests/creatures/spider-mercy-person.test.ts 163 s | Tests 3 passed (3) | 973 MB free before
rc 0 tests/scenes/near-held.test.ts 142 s | Tests 3 passed (3) | 973 MB free before
rc 0 src/scenes/heart/held.test.ts 48 s | Tests 4 passed (4) | 973 MB free before
rc 0 tests/hands/route-hands.test.ts 44 s | Tests 13 passed (13) | 973 MB free before
rc 0 src/scenes/escape/gap-angles.test.ts 34 s | Tests 5 passed (5) | 973 MB free before
rc 0 src/scenes/escape/gap-leads.test.ts 51 s | Tests 4 passed (4) | 973 MB free before
rc 0 src/scenes/escape/gap-sideways.test.ts 49 s | Tests 4 passed (4) | 973 MB free before
rc 0 tests/tools/pictures.test.mjs 4 s | Tests 29 passed (29) | 973 MB free before
rc 0 src/walk/person-coarse.test.ts 296 s | Tests 5 passed (5) | 973 MB free before
```
