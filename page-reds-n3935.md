# Two reds of tests/core/page.test.mjs on main 84ce1ac3f (notes n3935, n3940, n3943 of Dec 10)

Written 11:20 PM MT, Dec 10, by engine. Labels: MEASURED, STATED, UNKNOWN, NOT RUN.

## Fault 3: a context taken and given back between two frames stops the page (0x502)

The case: tests/core/page.test.mjs, part faults, "counts a context that was taken and given back between two
frames, where no frame met it lost"; red with "stopped drawing. The graphics side refused a call while this frame
was drawn (WebGL error 0x502, 0x502)" from framesUntil.

### The cause: batch 64, mine (the loading line kept until the first frame is drawn through)

src/capture/loading.ts, `drawnThroughMark`: at the second frame after the world is ready a fence is laid on the
page's graphics context (`fenceSync`), and at every frame from the third on the fence is asked whether it is
through (`getSyncParameter`), until it says yes; then the loading line goes. The mark looks whether the context is
lost at each asking (`isContextLost`), and so it holds where a frame meets the context lost. Where the context is
taken AND given back with no frame between, no asking meets it lost: the context in hand is the new one, the fence
is a thing of the old one, and the graphics side refuses the asking (INVALID_OPERATION, 0x502), once at every
frame, for ever (the fence never says yes, so the loading line never goes either). The page's own check of the
first frame in new buffers (src/core/renderer.ts, `checkGraphics`; after a give-back the buffers are new) reads
those refusals and stops the page with the words above.

### MEASURED

- The case alone on main 84ce1ac3f, three runs: red, red, red (red-green/Y-ctx-84ce-1.txt to -3.txt).
- The case alone on b0f180976 (main just before batch 64; it holds batches 54 to 63): 6 runs, 6 green
  (Y-ctx-before-64.txt, Y-ctx-b63-1.txt to -5.txt).
- The case alone on 9db50e48e (the merge of batch 64): 6 runs, 6 red (Y-ctx-at-64.txt, Y-ctx-b64-1.txt to -5.txt).
  The batch changed src/capture/loading.ts, src/main.ts and its own test file, nothing else under src.
- The case's own steps by a scratch harness (red-green/page-ctx-given-back.mjs) on the light site of the tests
  built of 84ce1ac3f, 4 pages (Y-ctx-measure-84ce.txt). Before the loss, 6 frames handed: the loading line stands,
  one fence laid, asked 6 times, never yet through. After the give-back and the larger window, 2 to 3 frames
  handed: the fence asked 2 to 3 times, each time no fence of the context in hand (`isSync` false); the browser's
  console: "WebGL: INVALID_OPERATION: getSyncParameter: object does not belong to this context", once an asking;
  the page STOPPED, 4 of 4, "(WebGL error 0x502, 0x502)", shown.lost 1, the loading line still standing.
- The same steps with 400 frames handed before the loss, 3 pages (Y-ctx-measure-84ce-long.txt): the fence said
  yes after 83 to 361 askings (about 35 s of frames on this machine, drawn by the processor), the loading line
  gone before the loss; after the give-back the fence is asked no more; the page draws on, 3 of 3, shown.lost 1.
  So the red and the green are told apart by one thing: whether the fence had said yes before the context went.
  Perform's 1 green in 5 on 84ce1ac3f fits a run where it had; whether it was so there is UNKNOWN (not read).

### What else in batches 54 to 70 touches the drawing right after a give-back

- By measure: none of 54 to 63 (green 6 of 6 on the head that holds them).
- 65 (src/capture/desktop.ts), 66 (src/capture/catch-up.ts, src/core/clock.ts, 9 lines of
  src/capture/interface.ts), 70 (index.html, src/capture/key-list.ts, 4 lines of src/capture/interface.ts): STATED
  by the files changed and by reading them, none asks the graphics side; and the only call the browser names as
  refused in the measured pages is getSyncParameter, which stands in src/capture/loading.ts alone. 67 to 69 are
  not mine: NOT READ.

### Would a visitor meet the stop

Yes, in one window: while the loading line still stands after the world is ready (the fence has not said yes
yet), a context that is taken and given back with no frame between (a tab laid aside draws no frame) stops the
page at the first frame back, with those words, and reload is the only way on. Once the line is gone the fence is
asked no more and the page draws on (MEASURED above). Where a frame meets the context lost the mark holds
(STATED by the code; the older page cases of a context lost for a while are green: see the whole run).
How long that window is on a visitor's machine: UNKNOWN (the processor's drawing here: tens of seconds; a
graphics card: likely far shorter). Whether a browser gives a context back to a tab laid aside before its next
frame by itself: UNKNOWN; the test does it by WEBGL_lose_context.

### The mend, NOT BUILT (the cause is told first, by n3940 and n3943)

In src/capture/loading.ts alone: the mark asks first whether its fence is still a fence of the context in hand
(`isSync`, which raises nothing and said no for the old fence in every measured asking) and, where it is not,
says yes at once and asks no more: the line never waits on what cannot answer, as its own comment says. One name
more in `DrawingSide`. Red first is the page case as it stands; one node case beside it in
tests/core/loading-first-frame.test.ts (a fence that is no longer the context's is never asked whether it is
through). Slow file: tests/core/page.test.mjs. A second way, not built: src/main.ts listens for the canvas's
webglcontextlost and takes the line away.

## Fault 1: the list of the keys, 21 lines for 13 (line 3502)

- The old case: `document.getElementById('keys').textContent.split('\n')` equals `info().world.device.keys`,
  which was `keyLines()` as it comes: 13 rows. Since batch 70 the page lays the list inside its panel
  (`listInPanel`, src/capture/key-list.ts): 21 lines in capture.
- With src/capture/key-list.ts alone both cannot hold. The old case wants the page's text to be the 13 rows to
  the letter, joined by line breaks: `listInPanel` could then break nothing and indent nothing. The landed cases of
  tests/core/lines-readable.test.ts want of the same function that no line is longer than 96 and that the page's
  list is 22 lines, and that the page sets its text by it.
- Both hold, neither case edited, with one line of src/capture/interface.ts (line 800 on 84ce1ac3f): the page
  tells `keys: listInPanel(keyLines())`, the list as its panel lays it. Built before the ruling of n3943 came, as
  agent/core-keys-told f7cfdc5699bbeb07c00152cc4b4eb0bcf244e8ec, one commit on 84ce1ac3f, nothing merged.
  What it changes: info().world.device.keys is 21 lines (long rows broken, carried on indented) where it was 13
  rows; and so what line 3502 proves: that the page shows the lines it tells, no longer that it shows the rows as
  they come. Three new node cases in tests/core/lines-readable.test.ts hold the rest: the statement; the lines
  told are the first lines of the list shown, with the pause line after them on a visitor's page; every row of
  the device's own list is told whole and in its order. No other file reads device.keys (searched src, tests,
  tools).
- MEASURED: the new cases before the mend 1 failed, 10 passed (red-green/Y-keys-1-red.txt); after, 11 of 11
  (Y-keys-2-green.txt); tsc 0. The whole page file on that head: see below.
- Owned plainly: tests/core/page.test.mjs was not run beside batch 70 (it stood as NOT RUN in the hand-in of
  10:05 PM), and it was the slow file of that change.

## Do tools' lines meet mine

No. Tools' agent/tools-hint-headset 74a4e9ff9 changes src/capture/interface.ts at the imports, above showWorld,
304 to 309 and 618 to 629. Mine: the keys line 800; the eye mend 35 to 36, 683 to 708 and about 1095. MEASURED by
git merge-tree, nothing written to a tree: keys with tools' clean, eye with tools' clean, eye with keys clean.

## After the rulings (n3951, n3964): the two mends on one head, agent/core-mends

Written 12:10 AM MT, Dec 11.

- agent/core-mends 2b7517b29343aa8218da6d9027010ff68d08be91, on 84ce1ac3f: first commit f7cfdc569 itself (the
  list mend, the lead's yes of 11:34 PM), second the loading mend, src/capture/loading.ts alone (10 lines in, 4
  out). The second commit was first made alone as agent/core-fence-own a6f8ebe9c (on 84ce1ac3f); the file is the
  same to the byte on both heads.
- The loading mend: `drawnThroughMark` asks the context whether the fence is still its own (`isSync`) before it
  asks the fence; a fence that is not says yes like a lost context, and is neither asked nor dropped. `isSync` is
  read where the drawing side has it (every browser's WebGL2 context has; the node cases' stand-in has not, and
  those cases stand as they were).
- MEASURED on a6f8ebe9c: the node cases of the loading line 11 of 11 (red-green/Z-fence-1-node.txt); the case by
  name, alone, 6 of 6 green (Z-fence-2-case-1.txt to -6.txt); the harness on the light site of that head, 4
  pages: the loading line stands before the loss, after the give-back the fence is asked no more, the line is
  gone, the page draws on, 0 of 4 stopped (Z-fence-4-measure.txt); tests/core/page.test.mjs whole and alone: 2
  failed, 79 passed of 81, 998.61 s, the reds the list at line 3502 (its mend is not on that head) and the eye
  with no size (Z-fence-5-page-whole.txt).
- MEASURED on 2b7517b29: tsc 0 (M-1-tsc.txt); the case by name, alone, 5 of 5 green (M-2-case-1.txt to -5.txt);
  tests/core/page.test.mjs whole and alone: 1 failed, 80 passed of 81, 999.40 s, 11:50 PM to 12:07 AM MT, the one
  red the eye with no size, 57,599 of 57,600 (M-3-page-whole.txt); tests/core by file names without site, page
  and capture-lib: 37 files, 288 of 288, 129.41 s (M-4-core-by-names.txt).
- MEASURED on f7cfdc569 alone: tests/core/page.test.mjs whole and alone: 2 failed, 79 passed of 81, 1,011.55 s,
  the reds the eye and the context (Y-keys-3-page-whole.txt).
- NOT RUN by me on 2b7517b29: the quick set, the site settings, the dock cases, the keys' route (the deputy's
  gate); tests/core/site.test.mjs and capture-lib.test.mjs.
