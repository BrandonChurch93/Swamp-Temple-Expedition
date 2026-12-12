# The cover of the scene while the loading line stands (n4212, n4214, n4220)

Written 5:38 PM MT, Dec 11, 2026, by engine_builder. Labels: MEASURED, STATED, UNKNOWN, NOT RUN.

## What it is

Branch agent/core-loading-cover, head 333d2cf6214bceed0eb3557c5cce5cefe885f320, cut from main
b111ee8daf150655d84ff3c2fb594f09a445c375. STATED by the deputy (n4220): it landed as batch 136 on his trial.

Files touched, four: index.html, src/capture/loading.ts, src/main.ts, tests/core/page.test.mjs (the one test file).

- index.html: the canvas's box carries the class "covered" from the first paint; one new style rule,
  #stage.covered::after, lays black over the whole box and takes no click.
- src/capture/loading.ts: the two names (STAGE_ID, COVERED) and why.
- src/main.ts: loaded(), the call that hides the line, takes the class off in the same call.
- tests/core/page.test.mjs: one case added at the end of the file, part window, group "the page in a window".
  No existing case changed, loosened or removed.

The ground behind the line is black (#000). The page names no darker ground of its own: black is the ground of
the line itself and of the page's body.

What is not covered: the page's own words that lie over the canvas's box (the list of the keys, a tell, the
start panel, a notice, the stats line). While the line stands they are on black.

## The one new case

Title: "while the loading line stands nothing of the scene shows, in a window of 1280 by 835 through a load held
by code: with the world part loaded and with it ready and drawn the window is the line and the page's own words
on black, no row of it over half pale; when the line goes the cover goes with it and the window shows the canvas".

The site as it ships, address words mode=live and tier=rough, in a window of 1,280 by 835. Every file the page
fetches waits until the case lets the load go; the display's frames are handed out by the case. The window is
read as the browser paints it and decoded in memory; no picture is kept or opened.

- The load held, frames 1 and 2: the line stands; the canvas under the cover is over half not black; no row of
  the window over half pale (each channel 200 or more) outside the line's own box; 0 pixels not black outside
  the line and the page's own words; the line's words are painted; the class is on; files wait; the world is
  not ready.
- The load let go, the world ready, two frames of it drawn: the same checks.
- Frames until the line goes: the line and the class are gone together; 0 pixels of the window differ from the
  canvas outside the page's own words; over half of them are not black.

## The runs (MEASURED, raws in red-green/loading-cover/ on this branch)

Command of both: env PAGE_PART=window npx vitest run tests/core/page.test.mjs -t "while the loading line stands
nothing of the scene shows" (run inside out/work/wt-play through the raw-log wrapper).

| Run | Tree | RC | The case's line | Seconds | Raw |
| --- | --- | --- | --- | --- | --- |
| RED | main b111ee8da with only tests/core/page.test.mjs of the branch laid over it | 1 | failed, 8619 ms; Tests 1 failed, 23 skipped (24) | 79.71 | C-cover-case-main.txt |
| GREEN | 333d2cf62, clean | 0 | passed, 107818 ms; Tests 1 passed, 23 skipped (24) | 183.87 | C-cover-case-branch.txt |

The red's first fault line: "AssertionError: the load held, frame 1 handed out: rows of the window over half pale
(each channel 200 or more) outside the line's own box, of 835: the first 0, the last 394: expected 339 to be +0".

Beside them, on 333d2cf62, clean:

| What | RC | Count line | Seconds | Raw |
| --- | --- | --- | --- | --- |
| npx tsc --noEmit | 0 | no line | 5 | C-cover-branch-tsc.txt |
| loading, lines-readable and papers node files | 0 | Test Files 3 passed (3), Tests 22 passed (22) | 3 | C-cover-branch-node.txt |
| The part window whole (PAGE_PART=window) | 0 | Tests 24 passed (24) | 305.02 | C-cover-branch-window.txt |

NOT RUN by me on the branch: the whole of tests/core/page.test.mjs, tests/core/site.test.mjs, the quick list.

## How the first frame after the line is known to be whole

The cover goes in the call that hides the line and nowhere else. That call runs at the third frame or a later
one after the world is ready, when the drawing side says that everything asked before the second is drawn
through (firstFrameAfter and drawnThroughMark in src/capture/loading.ts, unchanged). MEASURED in the case: when
the line has gone, 0 pixels of the window differ from the canvas outside the page's own words.

## Capture, takes and probes

At every address but the plain one and mode=live, loaded() runs when the page's code starts, as it did for the
line, before any frame is made; a frame is read from the canvas, which the cover is no part of. MEASURED by a
search: page.screenshot is called nowhere in tools/ or src/, only in tests/core/page.test.mjs. NOT RUN by me on
the branch: the capture files; the light gate's three files (determinism, preset, seq) on main 2f62d0b37 follow.

## Before and after by one measure (MEASURED, added 6:12 PM MT, Dec 11)

The measure: red-green/loading-cover/cover-steps.mjs.txt, run inside out/work/wt-play. A built site at its plain
address in a window of 1,280 by 835. The display's frames are handed out by the script; every file the page
fetches waits for the first 6 frames and is then let go (a slowed load, by code). After every frame the canvas is
read in the page and the window is captured, decoded in memory and kept nowhere. A row is pale where over half its
pixels have every channel 200 or more; of the window the rows that cross the line's own box are left out while the
line stands. It runs until 10 frames after the line has gone.

- BEFORE: the build of main b111ee8da (made 4:52 PM, C-cover-main-build.txt of the first run). 23 frames, 280.3 s.
- AFTER: the light gate's build of main 2f62d0b37, which holds the cover (batch 136). 24 frames, 280.1 s.

| What | Before (b111ee8da) | After (2f62d0b37) |
| --- | --- | --- |
| Frames with the line standing | 13 | 14 |
| a. Of them, frames with a row of the window over half pale | 7 (frames 1 to 7) | 0 |
| a. Most pale rows of the window in one frame | 339 | 0 |
| Frames with a pale row of the canvas itself, most rows | 7, 470 | 8, 473 |
| b. The ground: the window's most frequent colour outside the line | pale (240,235,228 to 245,241,235) in frames 1 to 7, then dark (12,11,8; 15,13,10) | 0,0,0 in all 14 |
| b. Share of pixels outside the line that differ from that colour | 99.1 to 99.3 percent | 2.9 to 3.1 percent |
| b. Share of pixels outside the line that are not black | 100 percent | 2.9 to 3.1 percent |
| b. The line seen: its lit pixels, least | 3,563 | 3,393 |
| The class on the canvas's box in every such frame | no | yes |
| The line went at frame | 14 | 15 |
| c. Ten frames after: frames with a row over half pale | 0 | 0 |
| c. Share of the window not black, least | 99.998 percent | 99.998 percent |

The 2.9 to 3.1 percent after are the page's own words over the canvas's box (the list of the keys), which this
script does not leave out. The page case leaves them out by their boxes and finds 0 pixels not black (at the
address words mode=live and tier=rough).

c, the settled frame, the tenth after the line went, row by row (the mean of a row's channels): largest
difference between before and after 8.5 of 255 (row 165), mean over the 835 rows 0.95. The two are not the same
frame of the world: 23 against 24 frames handed out, and the page's clock ran on its own time in both.

Raws: C-cover-steps3-before.txt, C-cover-steps3-after.txt; every frame's numbers in
before-b111ee8da-steps-1280x835.json.txt and after-2f62d0b37-steps-1280x835.json.txt.

Faults of the script on the way, none of the page: three runs ended at the limit of a wait, RC 1
(C-cover-steps-branch.txt, C-cover-steps-main.txt, C-cover-steps2-after.txt). The wait asked the page at each
frame of the display, and the script holds the display's frames, so it was never asked. MEASURED 6:01 PM by
cover-plain-probe.mjs.txt: at the plain address the interface stands, one frame waits and 22 files wait within
4 s. What this paper said at 5:38 PM, that the plain address asks for no file before a frame, was wrong and is
taken back here. The script now asks by a timer.

The first measure of all (4:52 PM, main b111ee8da, the page running free, 5 samples in 405 s) read too few
frames to count and is not used.

/dev/shm/cover-main-dist (342 MB, the copy of main b111ee8da's build on the memory disk) still stands; it can be
made again. I move nothing without a word.

## The same measure again on main fb5b11846 (MEASURED, added 5:06 AM MT, Dec 12; the deputy's notes n4278 and n4409)

The same script, window and slowed load, on the working build of main fb5b1184659c51fa93558040646e75b254ef434a
(through batch 175; wt-play detached there), 4:46 to 4:51 AM MT, Dec 12, rc 0, 275.8 s, 24 frames; the page
said nothing.

| What | main fb5b11846 |
| --- | --- |
| Frames with the line standing | 14 |
| a. Of them, frames with a row of the window over half pale | 0 |
| a. Most pale rows of the window in one frame | 0 |
| Frames with a pale row of the canvas itself, most rows | 8, 465 |
| b. The ground: the window's most frequent colour outside the line | 0,0,0, covered in all 14 |
| b. Share of pixels outside the line that are not black | 2.857 percent (the page's own words, as above) |
| b. The line seen: its lit pixels, least | 3,393 |
| The line went at frame | 15 |
| c. Ten frames after: frames with a row over half pale | 0 |

The lead's words for this measure were "42 frames" and "against 19"; this script hands out 23 or 24 frames and
counted 7 of 13 before the mend. The want is the same: 0 frames with a pale row of the window while the line
stands, and that is what stands on main. The canvas under the cover still holds pale rows (the part-loaded sky)
in 8 frames; the cover hides every one.

Raw: red-green/loading-cover/main-fb5b11846-steps-sum.json.txt (the sums); every frame's numbers stay in
out/work/cover/main-fb5b11846-steps-1280x835.json (19 KB, local).

## A slip of mine

At about 5:05 PM MT I typed a line that began with "rm -f /dev/null". It was refused (Permission denied);
nothing was removed. The rule is that I type no rm. Told to the deputy.

## Local only

A merge of main 22d75d15b into the branch stands in my worktree alone (b40f81fb6), made before n4220 came. It is
not pushed: the branch landed as 333d2cf62.

## Removed, on the lead's word (ASK 39, the deputy's note n4226)

- Dec 11, 2026, 6:53 PM MT: removed from the memory disk of engine_builder: /dev/shm/cover-main-dist, 342 MB by
  du -sm, 703 files, the copy of the build of main b111ee8da (made 4:52 PM MT in out/work/wt-play at that head by
  npm run build -- --mode working, log C-cover-main-build.txt) that the before measure above read. No link pointed
  at it and no step used it. A build of that commit makes it again. Read whole before it went: addendum 002,
  Part A, rule 5; addendum 004, rule 10. Memory disk free before 995 MB, after 1,336 MB (MEASURED); disk 712 MB,
  unchanged. Nothing else was removed or moved.
