# n4533: near's four page files of the slow list on main 1b9ffa497 (the first publish head)

WHO scenes_near_builder. Tree: `ste-pairs`, detached at `1b9ffa497ae222e081f311b3d978131ecf45120b`, tree id `ff3b1c62f1e0e6707cfe13e1b15cfb2ade164b0e`, clean (0 changed files before each step, in each raw log). Dec 12, 2026, 8:08:20 AM to 8:28:48 AM MT (clock, in the logs). One working build, then the files one after the other, each by `npm test -- <file>`, its exit code caught, no switch, no variable set, nothing run twice, nothing heavy beside (the runner: `run.sh`). All figures MEASURED.

| step | RC | count line | seconds | least free disk (MB) |
|---|---|---|---|---|
| `npm run build -- --mode working` | 0 | "built in 8.03s" | 9 | 936 |
| `tests/hands/lost-emulator.test.mjs` | 0 | Test Files 1 passed (1); Tests 1 passed (1) | 125 | 524 |
| `tests/hands/disc-emulator.test.mjs` | 0 | Test Files 1 passed (1); Tests 1 passed (1) | 114 | 525 |
| `tests/hands/arrive-emulator.test.mjs` | 0 | Test Files 1 passed (1); Tests 1 passed (1) | 125 | 566 |
| `tests/creatures/live-page.test.mjs` | **1** | Test Files 1 failed (1); Tests 2 failed (2) | 855 | 524 |

Least free disk of the whole run: 524 MB (the stop is 500). COUNTED before the run: about 532. The run was 8 MB heavier than counted. Memory disk 3,139 MB before and after; nothing written there.

## The red, as mailed at 8:29 AM MT (mail 83); nothing mended, nothing run again

`tests/creatures/live-page.test.mjs` > "both creatures on a live page, the display's frames handed out by the test":

1. "a walker by the keys alone wades from the set-back point before the water past the alligators to the bank beyond, and is not set back" (816,796 ms). First fault line: `AssertionError: after 500 frames and 0 ticks he stands in boardwalk.end at 0.00, 40.60, 0 of 6 points reached, through boardwalk.end: expected 0 to be greater than 2000` at `tests/creatures/live-page.test.mjs:252:32`.
2. "a walker by the keys and the mouse alone fells the spider from the set-back point at the webs: every hit is his, and he is not set back" (25,243 ms). First fault line: `AssertionError: after 434 frames and 1176 ticks he stands in roots.fallen, the spider's action fall, hits [{"tick":602,"hits":1,"of":4},{"tick":782,"hits":2,"of":4},{"tick":974,"hits":3,"of":4},{"tick":1166,"hits":4,"of":4}]: expected 1176 to be greater than 1736` at `tests/creatures/live-page.test.mjs:313:32`.

Both faults are the same line of the case: the ticks that the page ran in the frames handed out are fewer than the case asks (`frames * config.clock.m…`, the line is cut in the log). In case 1 the page ran no tick at all in 500 frames and 817 seconds.

MEASURED beside it: load average 12.99 / 17.84 / 11.92 (1, 5, 15 minutes) on 4 cores at 8:29:05 AM MT, seventeen seconds after the file ended; from about 8:21 to 8:28 AM my own small commands (a clock read, a tail of the summary) timed out. Nothing heavy of mine ran beside: file reads and waiting loops only. Whether the machine was too slow for the case or the head is at fault is UNKNOWN: the file was run once, as the note asks.

The reporter left the red file's built site in place ("test builds: left for its builder, the file ended red: out/work/test-creatures-live"), 345 MB: the work disk stands at 692 MB free after the run, not 1,037. Asked of the deputy in mail 83; nothing removed.

## Files here

`raw-00-build.log`, `raw-01…` to `raw-04…` (WHO, HEAD, COMMAND, RC, SECONDS, LEAST FREE, each), `summary.txt`, `files.txt`, `run.sh`, `run.rule10.txt`, `fetch.rule10.txt`.
