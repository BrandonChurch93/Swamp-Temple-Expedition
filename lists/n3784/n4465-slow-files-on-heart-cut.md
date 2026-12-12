# n4465, follow-up: the slow node files on agent/walk-heart-cut 0b8b83fbd, each alone

Written 6:37 AM MT, Dec 12, by the walk builder. MEASURED on this machine, one run a file, each file alone (npx vitest run <file>), on the branch's head 0b8b83fbd981ef5abdd0d9d838a57ee2a1a0a3ed, the tree clean.

- 42 files run: the 41 slow node files of tests/SLOW-SET.txt other than src/walk/person-coarse.test.ts, and tests/tools/pictures.test.mjs. The same 42 as on main 0b1baf1ec (n4457).
- 42 of 42 rc 0. 583 cases, 583 held, no red, none skipped. Each file's count of cases is the same as on main 0b1baf1ec.
- 3,478 s summed over the 42 lines (DERIVED from the lines below).
- src/walk/person-coarse.test.ts itself: twice alone on this head, rc 0, 5 of 5 each (see n4465-heart-cut-numbers.md).
- NOT RUN: the 18 page files and src/scenes/escape/site-config.test.ts (not walk's now, by n4465); the built site.

One line a file, as written by the run:

```
rc 0 src/walk/escapelists.test.ts 90 s | Tests 11 passed (11) | 1049 MB free before
rc 0 src/walk/walk.test.ts 55 s | Tests 12 passed (12) | 1049 MB free before
rc 0 src/walk/pass.test.ts 46 s | Tests 7 passed (7) | 1049 MB free before
rc 0 src/walk/rings.test.ts 41 s | Tests 8 passed (8) | 1049 MB free before
rc 0 src/walk/scatter.test.ts 41 s | Tests 11 passed (11) | 1049 MB free before
rc 0 src/walk/behind.test.ts 39 s | Tests 10 passed (10) | 1049 MB free before
rc 0 src/walk/loglists.test.ts 35 s | Tests 9 passed (9) | 1049 MB free before
rc 0 src/walk/setbacklists.test.ts 28 s | Tests 4 passed (4) | 1049 MB free before
rc 0 src/walk/boats.test.ts 79 s | Tests 14 passed (14) | 1049 MB free before
rc 0 src/walk/person.test.ts 133 s | Tests 8 passed (8) | 1049 MB free before
rc 0 src/walk/person-route-keys.test.ts 151 s | Tests 5 passed (5) | 1049 MB free before
rc 0 src/perform/whole.test.ts 602 s | Tests 134 passed (134) | 1049 MB free before
rc 0 tests/creatures/whole-take.test.ts 288 s | Tests 24 passed (24) | 1049 MB free before
rc 0 tests/core/whole-take-draws.test.ts 148 s | Tests 3 passed (3) | 1049 MB free before
rc 0 tests/creatures/alligator-gives-way.test.ts 129 s | Tests 5 passed (5) | 1049 MB free before
rc 0 src/scenes/logrun/walk.test.ts 46 s | Tests 5 passed (5) | 1049 MB free before
rc 0 src/scenes/escape/made.test.ts 46 s | Tests 9 passed (9) | 1049 MB free before
rc 0 src/hands/arm.test.ts 47 s | Tests 3 passed (3) | 1049 MB free before
rc 0 src/scenes/escape/escape.test.ts 40 s | Tests 68 passed (68) | 1049 MB free before
rc 0 tests/scenes/hands-on.test.ts 34 s | Tests 4 passed (4) | 1049 MB free before
rc 0 src/scenes/causeway/sample/fallen.test.ts 29 s | Tests 18 passed (18) | 1049 MB free before
rc 0 tests/creatures/spider.test.ts 30 s | Tests 31 passed (31) | 1049 MB free before
rc 0 tests/creatures/alligator-judged.test.ts 43 s | Tests 2 passed (2) | 1049 MB free before
rc 0 tests/creatures/world.test.ts 26 s | Tests 5 passed (5) | 1049 MB free before
rc 0 src/hands/messages.test.ts 23 s | Tests 24 passed (24) | 1049 MB free before
rc 0 src/scenes/causeway/sample/head.test.ts 22 s | Tests 48 passed (48) | 1049 MB free before
rc 0 src/perform/person.test.ts 190 s | Tests 5 passed (5) | 1049 MB free before
rc 0 src/hands/far-words.test.ts 97 s | Tests 1 passed (1) | 1049 MB free before
rc 0 src/scenes/escape/slow.test.ts 51 s | Tests 6 passed (6) | 1049 MB free before
rc 0 src/scenes/landing/boat-way.test.ts 45 s | Tests 4 passed (4) | 1049 MB free before
rc 0 tests/core/ending.test.ts 44 s | Tests 9 passed (9) | 1049 MB free before
rc 0 src/hands/order.test.ts 43 s | Tests 1 passed (1) | 1049 MB free before
rc 0 tests/creatures/spider-late.test.ts 134 s | Tests 2 passed (2) | 1049 MB free before
rc 0 src/scenes/escape/gap.test.ts 36 s | Tests 8 passed (8) | 1049 MB free before
rc 0 tests/creatures/spider-mercy-person.test.ts 173 s | Tests 3 passed (3) | 1049 MB free before
rc 0 tests/scenes/near-held.test.ts 141 s | Tests 3 passed (3) | 1049 MB free before
rc 0 src/scenes/heart/held.test.ts 51 s | Tests 4 passed (4) | 1049 MB free before
rc 0 tests/hands/route-hands.test.ts 45 s | Tests 13 passed (13) | 1049 MB free before
rc 0 src/scenes/escape/gap-angles.test.ts 35 s | Tests 5 passed (5) | 1049 MB free before
rc 0 src/scenes/escape/gap-leads.test.ts 51 s | Tests 4 passed (4) | 1048 MB free before
rc 0 src/scenes/escape/gap-sideways.test.ts 48 s | Tests 4 passed (4) | 1048 MB free before
rc 0 tests/tools/pictures.test.mjs 3 s | Tests 29 passed (29) | 1048 MB free before
```
