# The eye case of tests/core/page.test.mjs: 57,599 of 57,600 (n3913, n3916, n3918; Dec 10, 2026)

WAITS FOR THE LEAD'S RULING: the mend changes how the page counts a pixel of an eye as drawn, and so what the
cases that read the count prove. Branch agent/core-eye-drawn, head 646879dcaba974f16fffc0fdea0368c487a92df4, two
commits on main 84ce1ac3fe0236814453c25856a3d290815c04e0. The old case's own words are untouched.

## The cause, MEASURED

- The case alone is red in my tree, steady: on main 8e18f3920 (`Y-eye-4-red-main`) and on 84ce1ac3f with the new
  case beside it (`Y-eye-7-red-case`): "expected 57599 to be 57600".
- The eye's own buffer, read beside the page's answer (harness `red-green/page-eye-no-size.mjs`, the light site
  of the tests, 320 x 180): one pixel, x 185, y 71 from the bottom, is 0, 0, 0 with alpha 255; round it 119 grey,
  45 dark, 210 grey and a tan. No other pixel has a sum of 3 or under (`Y-eye-1-page`, two runs, the same).
- It came with batch 34, my least reach of the stronger shadow of small words: the light site built at
  5d548964c gives 57,599 (`Y-eye-3-at-34`), at its first parent fa7d32a43 57,600 and no pixel under 253 in sum
  (`Y-eye-2-before-34`). With the floating words turned off: 57,600, none under 253.
- STATED from src/core/words.ts: the shadow's colour is 0, 0, 0 and its strongest part covers a pixel whole over
  a light ground; the shader divides by a cover it has tested to be over 0. So the pixel is drawn, and black.

## Where the count lives, before and after

- Before, src/capture/interface.ts line 696 (at 84ce1ac3f), inside the frame of a session, where a test has
  asked for the eyes: `if (rgba[i] + rgba[i + 1] + rgba[i + 2] > 0) drawn += 1;`
- After, src/capture/interface.ts line 705: `const drawn = eyeDrawn(rgba, marked![at]);` and
  src/capture/eye-drawn.ts line 22: `const cleared = shown[i] + shown[i + 1] + shown[i + 2] === 0 && marked[i]
  === mark[0] && marked[i + 1] === mark[1] && marked[i + 2] === mark[2];` then `if (!cleared) drawn += 1;`

## Why a pixel drawn black is told from one nothing drew: by a cleared value, read twice

- The session's layer is cleared before the eyes are drawn (src/core/standins.ts), to black, alpha 1. The layer
  of the emulator has no alpha of its own (every pixel reads 255), so the alpha tells nothing.
- The frame whose eyes are asked (showcase.headsetEyes, a test's call and no visitor's) is now drawn twice, at
  the one tick and the one pose: first over a clear of a mark's colour (255, 0, 255), and read; then as every
  frame is drawn, over black, and read. `drawInSession` takes the clear's colour as a fourth word, black where
  none is handed in.
- A pixel is not drawn where it holds the clear's colour both times (black, then the mark), and nowhere else.
  One drawn black is black over both. One drawn in the mark's own colour is that colour over the black clear.
  One a shadow covers in part is not the mark over the mark. Nothing rests on the mark being a colour the world
  never draws.
- What stays: the frame is counted once (`framesDrawn`); the layer is left as every frame leaves it; `mark` and
  `colours` are read from the second draw; a frame nobody asks the eyes of is drawn once, as before.
- What it costs: a second draw of the frames a test reads the eyes of. The emulator part, both sites built anew:
  14 cases in 5 min 2 s; 13 cases in 4 min 41 s before (my run on 8e18f3920).

## That an eye truly not drawn is still caught

- New case, at the end of the emulator part: "an emulator run: an eye the passes lay over half its part alone is
  counted as half drawn, and as whole where they lay it whole, its black pixels with it: a pixel nothing drew is
  told from one drawn black". The test cuts every draw into the layer to the layer's left part (a scissor of its
  own round each draw, the state put back; no clear is cut), so the rest keeps the clear. Laid whole: 57,600.
  Over the left half: 28,800, to the pixel. Over one column: 180. Whole again: 57,600 and the same picture.
- Red first, on the count as main has it (`Y-eye-7-red-case`, commit 293a895b6: the case alone on 84ce1ac3f):
  "expected 57599 to be 57600", for the old case and the new.
- Red made on purpose against a loosened count (`Y-eye-8-red-loosened`; one scratch line, never committed, that
  takes every pixel whose alpha is over 0): the new page case "expected 57600 to be 28800"; two node cases red.
- Six node cases of the count itself, tests/core/eye-drawn.test.ts.

## Every case that reads the count, at 646879dca (`Y-eye-9-green-part`: the emulator part whole, 14 of 14)

All in tests/core/page.test.mjs; `headsetEyes` is named in no other test file (searched by code).

- "the world is drawn into the session, both eyes; each eye holds drawn pixels ..." (over half of an eye): green.
- "the words that float are drawn into the session too, each eye: a line against the dark adds drawn pixels
  ..." (more than without the line): green.
- "the call that turns the floating words off and on holds in the session too ..." (the count equal to the
  page opened without them, and more with them): green.
- "where a look draws the sample of the flat view it draws each eye of a session too ..." (every pixel): green.
- "an eye the device gives no size is not drawn ..." (every pixel of the sized eye): green, its words untouched.
- "a session the device ends by itself is over for the page too ..." (over half, on entering again): green.
- The new case: green. The other seven of the part read no count: green.
- `Y-eye-10-core`: tsc rc 0; tests/core by file names, all but site, page and capture-lib: 38 files, 291 of 291.
- NOT RUN: the other parts of tests/core/page.test.mjs, site.test.mjs, capture-lib.test.mjs (the room on the
  disk); parts --check (my tree is thin, its verdict there is UNKNOWN). No headset: the emulator alone.

## A second way, named and not built: the one pixel no longer black

- In src/core/words.ts the stronger shadow could be held a step under full (its darkest 1 of 255 over a light
  ground, not 0), or the least reach taken back. What a person would see: the darkest pixels of the shadow under
  small floating words one step of 255 lighter. STATED, not judged by eye: no screen shows that step.
- It leaves the count as it is, and the count would err again at the next pixel anything draws black: a dark
  thing at night in the swamp itself. The case would be green by the small world's colours, not by the count.

## A first try, dropped

Before n3916 came I had turned the floating words off in the old case by one line (green, 13 of 13). It edits
the case; it was taken back at n3916's word and never committed.

## The lead's condition: one page case through the look (written 12:33 AM MT, Dec 11)

The lead's ruling of Dec 10, 11:34 PM (note n3943): yes on one condition: one page case through the look as the
session draws it, an eye nothing drew reads 0 of 57,600; if the mark's colour does not come through unchanged,
hold and tell. Line 4085 stays untouched.

- The case, at the end of the emulator part of tests/core/page.test.mjs: "an emulator run: an eye nothing drew
  reads 0 of its pixels, through the look as the session draws it: the clear's mark comes through to the read
  unchanged at every pixel, and the eye is whole again after". The session draws the look and the floating
  words; the eye is whole, 57,600 of 57,600. Then every draw into the session's layer is cut away by the test (a
  scissor of no size round the draw, the state it found put back; no clear is cut), the same passes asked: the
  eye reads 0 of 57,600 and is 0, 0, 0 at every pixel as the frame leaves it. Then whole again, the very picture
  it was (the same mark of its bytes).
- MEASURED: the mark's colour comes through unchanged. The count is 0 only where every pixel of the first read
  holds 255, 0, 255 to the byte; it is 0 (red-green/E-none-1-case.txt, 1 passed).
- That the case bites, red on purpose and never committed: the source in the tree compared the first read with
  254, 0, 255 where the clear is 255, 0, 255: "an eye nothing drew: expected 57600 to be +0"
  (E-none-2-red-on-purpose.txt). So a mark that came through changed by one step in one part would be caught.
- Heads. agent/core-eye-drawn a7de5f846dcb55c534126db7975dcd64ea843f1f: the eye mend (646879dca) and one commit
  more, the case; tests/core/page.test.mjs alone changes in it, 54 lines in, none out; still on 84ce1ac3f.
  agent/core-eye-on-mends bfbfea7499233ea5540d577321d5f3f3e19013df: that head with agent/core-mends 2b7517b29
  merged under it (clean, src/capture/interface.ts merged by git), made for the gate only.
- MEASURED on bfbfea749: tsc 0 (E-none-3-tsc.txt); tests/core/page.test.mjs whole and alone: 83 of 83, 1,012.10 s,
  12:12 to 12:29 AM MT (E-none-4-page-whole.txt): the 81 of main, the two new of the eye mend; the eye with no
  size (line 4085), the list (line 3502) and the context taken and given back are green; tests/core by file names
  without site, page and capture-lib: 38 files, 294 of 294, 129.63 s (E-none-5-core-by-names.txt).
- NOT RUN by me: the page file on a7de5f846 alone (without the two mends the list's case and the context's case
  are red there, as on 84ce1ac3f); the quick set; tests/core/site.test.mjs and capture-lib.test.mjs.
- The frame whose eyes are asked is drawn twice, as said above; a frame nobody asks about is drawn once, as
  before. What the second draw costs a test that asks: UNKNOWN in seconds; the emulator part ran in 5 min 2 s
  with it before this case was added.

## The eye mend over main ca04403f6 (note n4004; written 12:55 AM MT, Dec 11)

- agent/core-eye-drawn a7de5f846 merged with main ca04403f671c786cc5b647c1be7072403a68afd9 (batches 79 to 84 on
  it): read by git merge-tree first, clean, tree 0ae8f0ba1f73ab97ae98a78a332d0c005eb6ecc2; then a local commit
  56a37fc8c9a36e372af2ccbe1b19c676b9e91a55 with that very tree, not pushed (src/capture/interface.ts merged by
  git).
- MEASURED on 56a37fc8c: tsc 0 (red-green/E-main-1-tsc.txt); tests/core/page.test.mjs whole and alone, the
  address's switch (catchup) absent as the file runs it: 83 of 83, 1,024.72 s, 12:37 to 12:54 AM MT, rc 0
  (E-main-2-page-whole.txt).
- Test files touched by the eye mend against that main: tests/core/eye-drawn.test.ts 38 lines in, none out (a
  new file, six cases); tests/core/page.test.mjs 105 lines in, none out (two new cases at the end of the emulator
  part). No line of an old case moves.
- NOT RUN by me on 56a37fc8c: the quick set and tests/core by names (the deputy trials them on the same merge).
