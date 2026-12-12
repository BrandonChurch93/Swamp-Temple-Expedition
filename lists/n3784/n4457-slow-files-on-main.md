# n4457 point 4: the other slow files of tests/SLOW-SET.txt on main 0b1baf1ec, each alone

Walk builder to the deputy; written 4:54 AM MT, Dec 12. MEASURED on this machine unless a line says otherwise.
Nothing here is marked built or complete. No test was edited; no mend of mine stood in the tree
(a detached checkout of main 0b1baf1ec424eef4c1cb5ad9ad8b0621ea4ae7fd; the tree clean before and after).

## What was run

tests/SLOW-SET.txt on 0b1baf1ec names 61 files. src/walk/person-coarse.test.ts is the one already known.
Of the other 60:
- 41 node files (.ts), each in a run of its own, my 11 of src/walk first: all 41 rc 0, no red.
- tests/tools/pictures.test.mjs, which builds no site: rc 0.
- 18 files NOT RUN, named below with the cause.

42 files run, 42 rc 0, 583 cases held, no case red, skipped or expected to fail; 3,331 s summed over the runs
(3:47 to 4:54 AM MT, with the pin's two runs between). Reds found: none.
Disk, counted before each file: 1,086 MB free on the work disk at the start, 1,075 at the end; memory disk 2,863 MB.

## The runs, in the order run

| file | rc | seconds | cases |
|---|---|---|---|
| src/walk/escapelists.test.ts | 0 | 89 | 11 held |
| src/walk/walk.test.ts | 0 | 55 | 12 held |
| src/walk/pass.test.ts | 0 | 47 | 7 held |
| src/walk/rings.test.ts | 0 | 42 | 8 held |
| src/walk/scatter.test.ts | 0 | 41 | 11 held |
| src/walk/behind.test.ts | 0 | 39 | 10 held |
| src/walk/loglists.test.ts | 0 | 33 | 9 held |
| src/walk/setbacklists.test.ts | 0 | 27 | 4 held |
| src/walk/boats.test.ts | 0 | 78 | 14 held |
| src/walk/person.test.ts | 0 | 131 | 8 held |
| src/walk/person-route-keys.test.ts | 0 | 145 | 5 held |
| src/perform/whole.test.ts | 0 | 593 | 134 held |
| tests/creatures/whole-take.test.ts | 0 | 271 | 24 held |
| tests/core/whole-take-draws.test.ts | 0 | 140 | 3 held |
| tests/creatures/alligator-gives-way.test.ts | 0 | 117 | 5 held |
| src/scenes/logrun/walk.test.ts | 0 | 43 | 5 held |
| src/scenes/escape/made.test.ts | 0 | 43 | 9 held |
| src/hands/arm.test.ts | 0 | 46 | 3 held |
| src/scenes/escape/escape.test.ts | 0 | 36 | 68 held |
| tests/scenes/hands-on.test.ts | 0 | 31 | 4 held |
| src/scenes/causeway/sample/fallen.test.ts | 0 | 26 | 18 held |
| tests/creatures/spider.test.ts | 0 | 25 | 31 held |
| tests/creatures/alligator-judged.test.ts | 0 | 34 | 2 held |
| tests/creatures/world.test.ts | 0 | 24 | 5 held |
| src/hands/messages.test.ts | 0 | 21 | 24 held |
| src/scenes/causeway/sample/head.test.ts | 0 | 22 | 48 held |
| src/perform/person.test.ts | 0 | 179 | 5 held |
| src/hands/far-words.test.ts | 0 | 88 | 1 held |
| src/scenes/escape/slow.test.ts | 0 | 49 | 6 held |
| src/scenes/landing/boat-way.test.ts | 0 | 42 | 4 held |
| tests/core/ending.test.ts | 0 | 42 | 9 held |
| src/hands/order.test.ts | 0 | 40 | 1 held |
| tests/creatures/spider-late.test.ts | 0 | 128 | 2 held |
| src/scenes/escape/gap.test.ts | 0 | 34 | 8 held |
| tests/creatures/spider-mercy-person.test.ts | 0 | 161 | 3 held |
| tests/scenes/near-held.test.ts | 0 | 137 | 3 held |
| src/scenes/heart/held.test.ts | 0 | 50 | 4 held |
| tests/hands/route-hands.test.ts | 0 | 45 | 13 held |
| src/scenes/escape/gap-angles.test.ts | 0 | 33 | 5 held |
| src/scenes/escape/gap-leads.test.ts | 0 | 52 | 4 held |
| src/scenes/escape/gap-sideways.test.ts | 0 | 48 | 4 held |
| tests/tools/pictures.test.mjs | 0 | 4 | 29 held |

The files that make the performer's whole take and test it by what happens in it hold on batch 167's take:
src/perform/whole.test.ts (134 cases), tests/creatures/whole-take.test.ts (24), tests/core/whole-take-draws.test.ts (3),
tests/creatures/spider-late.test.ts, tests/creatures/spider-mercy-person.test.ts, tests/hands/route-hands.test.ts,
tests/core/ending.test.ts, src/walk/person.test.ts, src/walk/person-route-keys.test.ts, src/perform/person.test.ts.

## The 18 not run, and why

Each of these builds the whole site for itself into a folder of its own under out/work/ (READ from each file), or reads
dist/, and opens a page of the world in a browser. MEASURED here: the one built site on this machine, dist/, is 342 MB;
none of those folders stands here yet; the work disk has 1,075 MB free, so the second such build would go under the
500 MB of rule 10, and nothing built may be removed between them. vitest.config.ts says of the page files that each
"holds some gigabytes while its page is open"; this machine has 7,957 MB of memory, 5,655 MB of it available when read.
dist/ here is an older build, not of 0b1baf1ec (n4088: nothing is run against it). So, by rule 10 and ASK 42
("walk starts nothing heavy; its heavy work goes to machines with room"), I did not start them:

| file | list's seconds | builds into / reads |
|---|---|---|
| tests/core/page.test.mjs | 1181 | out/work/test-page (two builds) |
| tests/tools/determinism.test.mjs | 487 | dist/ |
| tests/hands/reading-places.test.mjs | 363 | out/work/test-hands-places |
| tests/tools/preset.test.mjs | 325 | dist/ |
| tests/tools/seq.test.mjs | 308 | dist/ |
| tests/hands/desk-run.test.mjs | 192 | out/work/test-hands-desk |
| tests/hands/page.test.mjs | 190 | out/work/test-hands |
| tests/core/site.test.mjs | 162 | out/work/test-site (two builds) |
| tests/hands/dropped-emulator.test.mjs | 153 | out/work/test-hands-dropped |
| tests/hands/emulator.test.mjs | 142 | out/work/test-hands-emulator |
| tests/hands/lost-emulator.test.mjs | 141 | out/work/test-hands-lost |
| tests/hands/disc-emulator.test.mjs | 138 | out/work/test-hands-disc |
| tests/hands/arrive-emulator.test.mjs | 135 | out/work/test-hands-arrive |
| tests/hands/reading.test.mjs | 572 | out/work/test-hands-reading |
| src/scenes/escape/site-config.test.ts | UNKNOWN | dist/ ("it wants dist/ built") |
| tests/creatures/live-page.test.mjs | 365 | out/work/test-creatures-live |
| tests/hands/route-emulator.test.mjs | 833 | out/work/test-hands-route |
| tests/core/hint-session-emulator.test.mjs | 71 | out/work/test-core-hint-session |

If the lead wants them run here: say which, and whether dist/ may be built anew over the old one (342 MB written over
342 MB) for the four that read dist/; the 14 that build their own cannot all stand on this disk.

## The pin (n4462 point 2), for the record

agent/walk-coarse-pin 41edcbfdab00bab94a7efa3b75e8ea037f4d458c, one commit on main 0b1baf1ec: the four values of
AS_HE_WAS in src/walk/person-coarse.test.ts, nothing else. The whole file twice on that head: rc 0, 5 of 5 held, 303 s;
rc 0, 5 of 5 held, 294 s (logs out/work/scratch/n4462-pin-run-1.txt and -2.txt). Landed by the deputy as batch 175
(note n4463). A slip of mine in the mail of 4:29 AM: "17 run, 24 to go" where it was 16 and 25; corrected in the same minute.

## Held while mails were stopped (n4457), nothing else owed

Nothing was held back but this list: the reds would have stood here as found, and there are none.
What waits on a word: (1) tools/kept-take.json lines 4 and 5 still say 41152 and the old take's sum (the deputy asks
the lead whose they are); (2) the comment over AS_HE_WAS, lines 33 to 34, still names main e7569ee2e as the tree of the
numbers, by the word "not a comment"; (3) the 18 files above.
