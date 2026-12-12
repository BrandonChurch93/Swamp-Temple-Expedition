# The page files of the slow list on the first publish head: tools' four

Time: 9:01 AM MT, Dec 12, 2026 (read from the clock). MEASURED on tools_builder's machine (note n4533), the main clone
detached at main 1b9ffa497ae222e081f311b3d978131ecf45120b, clean, tree ff3b1c62f1e0e6707cfe13e1b15cfb2ade164b0e.
One working build, then each file once by npm test -- <file>, no switch and no variable set by me.

| file | RC | count line | seconds | least free, work disk |
|---|---|---|---|---|
| npm run build -- --mode working | 0 | 703 files, 345 MB | 9 | 921 MB |
| tests/tools/determinism.test.mjs | 0 | Tests 3 passed (3) | 623 | 1,029 MB |
| tests/tools/preset.test.mjs | 0 | Tests 19 passed (19) | 409 | 1,046 MB |
| tests/tools/seq.test.mjs | 0 | Tests 32 passed (32) | 386 | 1,039 MB |
| tests/core/hint-session-emulator.test.mjs, first start | 143 | none: stopped by my watch, no case ran | 4 | 523 MB |
| tests/core/hint-session-emulator.test.mjs, after the move | 0 | Tests 1 passed (1) | 64 | 850 MB |

The first three ran 8:08:43 to 8:32:31 AM, 1.27 times their list seconds (487, 325, 308); my forecast of 8:32 AM
for all four was wrong. The fourth was held back by a STOP file laid by hand at 8:31:15 AM on note n4550 (the
world's line on trial g171's tree came first); the line in status.txt that says the watch stopped it is the
script's fixed wording, and the NOTE line above it says how it was.

The fourth, second part (folder second/): after the line the merge was ended (rc 0), the tree stood clean at
1b9ffa497 again, a working build was made once more (rc 0, 8 s, least 884 MB), and the file was started at
8:55:10 AM. It builds a site of its own into out/work/test-core-hint-session/dist (its lines 34 and 48): a second
built site beside dist/. I had not counted it (my slip, rule 10 of addendum 004). The work disk fell from 1,017 to
523 MB in 4 s; my watch (floor 600 MB) ended the file with SIGTERM: RC 143, no case ran, no fault of the file or
the tree. The file's build ran to its end after the stop, because the watch's pattern (vite build) did not meet
the command (vite.js build): 703 files, 345 MB, left where it is. One reading a second, the watch ending a second
after: a moment lower than 523 MB is not ruled out. Nothing was removed and nothing moved; mail 229 asks.

The fourth, third part (folder third/, note n4568, ask A): dist/ was moved to
/dev/shm/tools-moved/dist-working-1b9ffa497: the target did not exist; cp -a rc 0; sha256 of every file, 703 lines
on each side, the two lists equal (cmp rc 0), both lists kept; then the source went (rm -r dist, rc 0).
Free before: work 672 MB, memory 3,082 MB. After: work 1,016 MB, memory 2,737 MB (its stop is 2,000).
Start line, as the log has it: "free 1016 MB on the work disk; the build's peak 510 MB (counted: the size of
public/; measured near 494 at 8:55 AM); difference 506 MB; the file empties its own old folder of 345 MB first, so
the lowest is forecast about 851 MB". Started 8:59:59 AM, once, alone, clean at 1b9ffa497, test and limits
unchanged: RC 0, 1 passed (1), 64 s, least 850 MB work, 2,737 MB memory. The reporter removed the file's own
build when it ended green. Free at the end: work 1,361 MB, memory 2,737 MB. dist/ lies moved, not brought back.

Files here: 0-build-working.txt, 1- to 3-*.txt (WHO, HEAD, TREE, BUILD MODE, PROOF SWITCH, FREE, TIME, COMMAND,
the output whole, WALL SECONDS, LEAST FREE, RC); status.txt; free-all.txt (epoch, work MB, memory MB, each
second); heavy-steps.txt (figures written before each step); n4533-run.sh; second/ (the same for the second part);
third/ (move.txt, the two lists of sums, the log, status.txt, free-all.txt, n4568-run.sh).
