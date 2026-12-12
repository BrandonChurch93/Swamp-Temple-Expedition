# n4565 point 1: tests/creatures/live-page.test.mjs once more on main 1b9ffa497, and the cause as read

Written Dec 12, 2026, 9:15 AM MT (clock read). Nothing mended. Nothing marked complete.

## The two runs (MEASURED; raw logs beside this file)

| run | when (MT) | RC | seconds | case 1 | case 2 | load at start | load at end | least free MB |
|---|---|---|---|---|---|---|---|---|
| first (`raw-04-…log`) | 8:14:33 to 8:28:48 AM | 1 | 855 | 816,796 ms: "after 500 frames and 0 ticks he stands in boardwalk.end at 0.00, 40.60, 0 of 6 points reached, through boardwalk.end: expected 0 to be greater than 2000" (:252:32) | 25,243 ms: "after 434 frames and 1176 ticks he stands in roots.fallen, the spider's action fall, hits [602, 782, 974, 1166: 4 of 4]: expected 1176 to be greater than 1736" (:313:32) | not read | 12.99 / 17.84 / 11.92 at 8:29:05 | 524 |
| rerun (`rerun-raw-…log`, `rerun-load.txt`) | 8:55:38 to 9:12:14 AM | 1 | 996 | 932,148 ms: "Error: Test timed out in 900000ms." (:204:3) | 26,542 ms: "after 440 frames and 1176 ticks he stands in roots.fallen, the spider's action fall, hits 4 of 4: expected 1176 to be greater than 1760" (:313:32) | 0.10 / 0.70 / 3.56 | 12.20 / 19.31 / 14.85; highest read 24.71 at 9:11:17 | 616 |

Both on `1b9ffa497ae222e081f311b3d978131ecf45120b`, detached, tree `ff3b1c62f1e0e6707cfe13e1b15cfb2ade164b0e`, 0 changed files, `npm test -- tests/creatures/live-page.test.mjs`, test and limits unchanged.

What else ran on the machine:
- First run: no build, no test, no still. One 60-line script written to `out/work` at 8:18 AM; my waiting and reading commands (date, tail of the summary, a sed of the log, df), about six of which hung and stood stacked from 8:21 to 8:28 AM. The three emulator files had ended before it (8:14:33).
- Rerun: one waiting loop (a file test every 10 s) and one clock read (`date`, the load file) that I sent while the machine stood still and that hung. No working build before the rerun (the file builds its own site; the first run had one working build 6 minutes before the file).

The machine stood still in both: in the rerun the run's own watch, which writes a line every 30 s, wrote nothing between 8:56:08 and 9:11:17 AM.

Disk, rerun: counted least 519 MB (688 free + 345 the standing site the file's build empties first, less the peak 513 measured in the first run); measured least 616 MB: lighter than counted. The site `ste-pairs/out/work/test-creatures-live` (345 MB) stays (n4565: red again).

## The cause, READ from the code (RECKONED from the lines and the two logs; not proven by a run)

1. Since batch 184 the walk holds its start. `src/capture/interface.ts` lines 1402 to 1411: while the page's stage is covered by the loading line, `startHold.frame()` is true, the time handed to the clock is nought and no tick runs. `src/capture/loading.ts` lines 58 to 91 (`StartHold`): the hold lets go at the first frame that finds the cover gone. Commits `cadfd4223` ("Engine: the walk holds its start until the loading line is gone") and `1c97989c0`, both in main 65dcc1e81.
2. In `mode=live` the line goes only when the drawing side says the first frame after the world is ready is drawn through (`src/main.ts` line 110, `firstFrameAfter` and `drawnThroughMark` in `loading.ts`: a fence on the WebGL2 context, asked at each frame). The file's own words there: "measured in software drawing: the frame after it came 23 s later, and the drawing was through 34 s after that".
3. The test file was last changed Dec 11 (`74aaef07c`), before the hold. It opens `mode=live` (line 124), hands the display's frames out itself from the first, counts every frame it hands, and asks at lines 252 and 313 that the ticks run be more than frames times `clock.maxCatchUpTicks` (4), with at most 500 frames a case (line 57) and 900 s (line 53).
4. My machine draws by its processors alone. What the two logs give:
   - Case 2: 1,176 ticks both times = 98 frames of 12 ticks exactly. 434 - 98 = 336 frames in the first run and 440 - 98 = 342 in the rerun ran no tick: the frames handed out while the line stood. Asked: more than 4 a frame over all 434 (440) frames. The fight itself came through as the case wants: four hits of four, the spider fallen, no fault told before that line.
   - Case 1 (the first page the file opens): the line stood for all 500 frames in the first run (0 ticks, the walker at the set-back point), and past the 900 s in the rerun.
5. So the cases fail on frames handed out while the page waits under its loading line. By the case's own arithmetic case 2 passes where the line goes within 195 frames (98 x 12 > (98 + h) x 4), which a machine that draws the first frame through quickly gives.

NOT KNOWN: whether case 1 comes through once the hold lets go; whether the file is green on a machine with a drawing card or a quieter one; why the first page's line stood longer than the second's (RECKONED: the first page makes the programs and hands the pictures over cold). The machine standing still: RECKONED the software drawing on all four processors (load 12 to 25); not measured apart.

A mend is not mine: either the file waits for the hold to let go before it counts frames (that changes what a standing test proves) or the hold changes (the engine's). Both are the lead's.
