# Way 3 laid: a least reach in pixels for the stronger shadow of a line drawn small

Written 6:47 AM MT, Dec 10, by engine, on the deputy's note n3731 (the lead's word of 6:28 AM MT, Dec 10).
Branch agent/core-words-reach, head 363e9a48e1d5a1a32281ec0cfc5c8ac91ee94bdb, ONE commit over main
6bb77535190828a032d26d6ceb7752ac7fada920. Nothing lands by it. No page was run, no build, no draw, no picture opened.
Each figure is MEASURED (run or read by code by me, with its log), STATED (said by a note or a paper) or UNKNOWN.
Raw logs: this branch, red-green/W-*.txt (each carries who, head, the tree against the head, when, command, rc).

## 0. Three things to rule, before anything else

A. BLOCKED: one existing test line in a SIXTH file is red on the head. It is NOT touched.
   src/core/page-config.test.ts line 62:   expect(text.length).toBeLessThan(2700);
   It holds the cut of the config that the page carries under 2,700 characters. The new key takes the cut from
   2,668 to 2,704 characters (MEASURED: red-green/W-cut-main.txt, W-cut-head.txt; the red run W-red-page-config.txt,
   rc 1, 1 of 7 red; W-beside-head.txt, 1 of 94 red, this one).
   Asked, before it moves (mailed 6:44 AM MT, Dec 10):
   old 62:  expect(text.length).toBeLessThan(2700);
   new 62:  expect(text.length).toBeLessThan(2800);
   old 59 to 61 (the comment): ... 2,605 with the key of the sharper read of the letters' sheet (Dec 5, 2026; 2,600
   was the bound before it).
   new: the same words, and after them: 2,704 with the key of the least reach of the stronger shadow (Dec 10, 2026;
   2,700 was the bound before it).
   It raises a bound. The bound was raised the same way on Dec 4 (2,500) and Dec 5 (2,600), as its comment says. The
   other way is to keep the key out of the page's cut (src/core/page-config.ts 64 and 163): then the page reads no
   key and the mend is off there, so it is no way. Line 63 (under a tenth of the whole config) stays green.
   TWO LINES THAT READ AGAINST EACH OTHER: my paper hands-words-way3.md, section 5, said "No other existing test
   line moves." That was wrong: I had not run the test beside. This line must move, or the head stays red there.

B. N6 is NOT word for word as section 4 of my paper had it. The paper's N6: "at every pixel inside the line's box
   where the wide picture is 0 (beyond the reach from any stroke) the letters are 0 and widestShadowAt is 0", at the
   largest shortPx the bound allows. Written so, it is RED on the laid code (MEASURED, my first run: 3,242 of 14,133
   sampled places lit in the first message). The reason: the wide picture's BYTES round to nothing at about 66 of its
   81 pixels of reach, so "the wide picture is 0" is not the same as "beyond the reach from any stroke". The laid N6
   holds two things (section 3). The lead's own words of the term (n3648: "inside the line's box, beyond the reach
   from any stroke, the ground stands unchanged") are held, by geometry. What is NOT held, said plainly: a place
   inside the wide part's reach where the wide byte is 0 can be darkened by the widened shadow where a line is drawn
   very small (section 5). My paper's sentence in section 3 ("way (3) darkens no pixel the wide part could not
   already reach") is true of the reach and not of the bytes. Yours and the lead's to rule whether that is enough.

C. By an estimate in node, 3 probably does NOT reach 4.5 at the far words; 3.4586 probably does (section 6). It is
   an estimate from the pictures and hands' three numbers, not a reading of the page: UNKNOWN until hands reads it.
   The number is laid at 3, as ordered, and I have not raised it. No second way, no other key.

## 1. Files and counts (git diff --numstat 6bb775351 363e9a48e; five files, no others)

- config/showcase.json            2 added, 0 removed: lines 79 and 80, the key engine.wordsStrongerShadowLeastReachPx
  (number 3) and its Note, after line 78. The Note is the text of my paper, section 2. Laid as two lines of text;
  no other byte of the file moves.
- src/core/words.ts             103 added, 8 removed: WordsNumbers.leastReachPx (45), WordsKeys' key (63),
  wordsNumbers (93), leastReachShortPx (190), LEAST_REACH_RING (204), widestShadowAt (214), the shader's words for it
  (leastReachRead, 230), wordsFragments(sharperSteps, leastReachPx = 0) (262), fragAlone (314; 331, 339, 346), the
  drawer (413; 436 to 438; 488, 489). The 8 removed lines: the comment and the head of wordsFragments (2), its
  return, the head of fragAlone, three lines of the shader and one of the drawer; each stands again in its new
  form. The shader of a line among the things (fragAmong) is not changed.
- src/core/letters.ts             5 added, 0 removed: LetterPicture.reachLetterHeights and wideLetterHeights (55,
  56), filled at 301 and 302. No byte of a picture changes (the older case "fills the same text into the same
  bytes" is green).
- src/core/page-config.ts         2 added, 0 removed: 64 (the key's type), 163 (its name in the page's cut).
- src/core/letters.test.ts      251 added, 1 removed: line 7; the new describe, 428 to 676.
Nothing under src/hands/, tests/hands/, tools/ or kit/. No row of parts/PARTS.json names one of the five files
(MEASURED by code), so the parts check has no stale sum from this head.

## 2. Every existing test line changed or removed

- src/core/letters.test.ts line 7, as allowed. Old:
  import { fadeOf, lightOf, sheetRead, strongerShareAt, wordsFragments, wordsNumbers } from './words.ts';
  New:
  import { fadeOf, LEAST_REACH_RING, leastReachShortPx, lightOf, sheetRead, strongerShareAt, wordsFragments, widestShadowAt, wordsNumbers } from './words.ts';
- Line 6 stays. No other existing line of any test file is changed or removed (git diff: 1 line removed in tests).
- src/core/page-config.test.ts 62 and its comment: NOT changed; named in section 0 A; waits for your word.

## 3. The node cases (src/core/letters.test.ts 428 to 676, one describe:
"the least reach of the stronger shadow for a line drawn small")

- N1 (472) is the key, never under 0: the config's key is the number wordsNumbers gives; 0 and -3 give 0; 2.5 gives 2.5.
- N2 (481) at 0 the two shaders are the shaders of before the key, to the word: wordsFragments(s, 0), (s, -2) and
  (s, NaN) equal wordsFragments(s) for s 0 and 1; neither text holds a word of the least reach; the sha256 of the
  four texts is ec4a28a6aa0c2bf33be065398cf915e3ea728189f5c7109d72434249e93c9b72, TAKEN FROM MAIN 6bb775351 BEFORE
  THE CHANGE (red-green/W-sha-main.txt, rc 0; its scratch file W-sha-main.test.ts.txt).
- N3 (495) lacks nothing for a line drawn large: exactly 0 at 19.2144 pixels a capital (the smallest of the 26
  desktop readings; read by me by code from agent/hands-report 4c4e7b8e0, records/reading.json and places.json), at
  the capital the config gives at formats.preview from messages.readDistanceM, at twice that, at the picture's own 96 and at 400, for
  every message's own reaches; every message's filled reach is the key's 0.18 or over; and the config's number is
  under 0.18 times 19.2144 (3.4586). A number over that turns N3 red (copy B10).
- N4 (514) it is the pixels the near shadow lacks: the least minus the near reach in pixels; 0 where it begins, no
  step; it grows as the line shrinks down to the bound; near reach plus it is never past the wide reach at any
  size from 0.05 to 40 pixels a capital; no step between sizes; 0 for a size or a least of 0, under 0 or NaN.
- N5 (546) the widened shadow is the darkest of the sheet's shadow within the pixels that lack: on the first
  message brought to 9 pixels a capital (each pixel the mean of what it covers), widestShadowAt is never under the
  shadow at the place nor at any of the twelve places; at 0 it is the place's own; and at every place two pixels
  from a stroke in its row it is OVER the shadow there (all of them, and there are such places).
- N6 (575) never a card, in every message of the config: (a) at 9 and at 4 pixels a capital, at the most the bound
  allows: at every sampled place (every third pixel each way) beyond the wide part's reach from any lowered stroke
  (the square a softening of that reach can fill) there is no letter and the widened shadow is 0; such places are
  there. (b) at 9 pixels a capital, at the key's number and at 3.4586: wherever the wide picture's own byte is 0,
  no letter and the widened shadow 0. (c) the shader's text holds "if (cover <= 0.0) discard;" once.
- N7 (639) over 0 the shader of a line alone reads the shadow at the twelve places, and no other shader changes:
  the list is 8 places on radius 1 and 4 on radius one half; fragAmong's text is the same; the text holds each
  place once, as written from the list, in 12 reads; the sum of leastReachShortPx once; the entry (share over 0 and
  shortPx over 0) once; every line of the shader of before stands in the new one in its order but the one that
  reads the near shadow, which reads the widened shadow; the least is a number handed in, not a word of the text.

## 4. Red first (each N seen red; all MEASURED, raw)

- red-green/W-red-first-R0.txt, rc 1, BEFORE the commit: the new test over main's own words.ts, letters.ts,
  page-config.ts and config (put back from keep copies, then restored and checked by cmp): N1, N3, N4, N5, N6, N7
  red; N2 green, as it must be on the shaders of before the key; the 18 older cases green. 6 of 25 red.
- Broken copies of the laid tree, ONE place each (red-green/W-break.py.txt), before the commit; each restored by
  cp and checked equal by cmp:
  B1 the key not held at 0 or over -> N1 red (W-red-first-B1.txt, 1 of 25).
  B2 a word of the least reach written at 0 -> N2 red (B2, 1 of 25).
  B3 the sum without its floor of 0 -> N3 and N4 red (B3, 2 of 25).
  B4 the bound by the wide part dropped -> N4 and N6 red (B4, 2 of 25).
  B5 the twelve places not read by widestShadowAt -> N5 red (B5, 1 of 25).
  B6 the twelve places read twice as far -> N5 and N6 red (B6, 2 of 25).
  B7 one place left out of the shader's text -> N7 red (B7, 1 of 25).
  B8 the bound dropped from the shader's text -> N7 red (B8, 1 of 25).
  B9 the shader's near line reads the sheet's own shadow over 0 -> N7 red (B9, 1 of 25).
  B10 the config's number at 3.6 -> N3 red (B10, 1 of 25).
- On the head: W-red-head-B4.txt (N4, N6 red) and W-red-head-B10.txt (N3 red), each rc 1; the tree put back by git.
- Green on the head: W-green.txt, src/core/letters.test.ts 25 of 25, rc 0. W-tsc.txt, rc 0.
- Beside, on the head, ten node test files in one call (src/core/config.test.ts, page-config.test.ts,
  src/walk/config-paths.test.ts, tests/core/config-paths.test.ts, words-length.test.mjs, papers.test.ts,
  desktop.test.ts, headset.test.ts, no-wall-clock.test.ts, src/scenes/logrun/words.test.ts): W-beside-head.txt,
  rc 1, 93 of 94: the ONE red is page-config.test.ts 62 (section 0 A).
  Said plainly: my scratch tree holds no references/ (left out to spare the disk), and a first run of the ten
  (W-beside-no-pictures.txt, rc 1; 10 cases red and two files not loaded) failed, all but the one of
  page-config.test.ts 62, on the 26 key pictures missing there, not on this head. For the second run an untracked link to the main tree's references/ stood in the scratch tree (its 27
  pictures are the head's own blobs, checked by git hash-object) and was taken away after. The first log's "what"
  line says GREEN; it was written before the run and is wrong; the log is kept as it is.

## 5. N6 and the card, in full (MEASURED: red-green/W-probe-card.txt, a probe, rc 0; its file W-probe-card.test.ts.txt)

For each of the 8 messages, every third pixel each way:
- Beyond the wide part's reach from any lowered stroke (by geometry): 0 places lit in all 56 rows of the probe
  (8 messages, 7 pairs of size and least, the most the bound allows among them).
- Where the wide picture's BYTE is 0:
  at 9 pixels a capital, least 3 and least 3.45: 0 lit in every message (16 rows);
  at 4 pixels a capital, least 3: 673 to 1,634 places lit a message, the widened shadow there up to 17 to 26 of 255;
  at the most the bound allows (9 or 4 pixels a capital), at 3 pixels a capital at least 3, and at 3.5 at least 3.45:
  2,964 to 6,947 places lit a message, up to 95 to 105 of 255.
  So for the lines above a thing seen from 4.2 m (about 3 pixels a capital, STATED in my first paper, not measured)
  the widened shadow lies up to the wide part's full reach (0.84 of a capital, about 2.5 pixels there), where the
  wide picture's bytes have already rounded to nothing. Inside the reach from a stroke; a shadow about the letters,
  no card. Whether it reads well there is UNKNOWN until hands reads those lines.

## 6. The estimate for the number (MEASURED in node as an ESTIMATE; red-green/W-estimate.txt, rc 0; UNKNOWN for the page)

What it does: on the pictures of the 8 messages brought to 9 pixels a capital, at the 4,173 places whose nearest
half-covered pixel lies two pixels off, it does the shader's sum with and without the widened read, and turns the
shade into a ratio with hands' numbers (letters 0.6957, shadow 0.1721, ground 0.2984; STATED by hands). The share
of the stronger shadow under the far words is not known to me, so it is fitted: the share at which today's median
shade is hands' reading of today (0.4233, ratio 3.36) comes to 0.49.
- With that share: least 3 -> ratio about 4.19 to 4.21 at the median (1,775 to 1,799 of 4,173 places at 4.5 or
  over); least 3.4586 -> about 5.22 to 5.25 (2,557 to 2,581 of 4,173).
- With the share the ground as hands read it would give (0.636), today would read 4.0 (hands read 3.36, so this
  model is off), least 3 about 5.4, least 3.4586 about 7.3 to 7.4.
- Not known and not in it: the graphics card's filtering of the sheet, the ground under the words in linear light,
  the display's curve, which places hands' test takes, the letters' own light.
My reading: at 3 the far words are likely still short of 4.5; near 3.45 they likely reach. By the lead's point 3
("at 3, or at any number up to 3.45") the number is his and hands' to move inside the room; I laid 3.

## 7. Where the laid code differs from my paper, each small

- The near reach used is the PICTURE's (reachLetterHeights, 18 of 96 pixels = 0.1875), as the paper's section 2 says
  ("as the line's picture has them"), not the key's 0.18. So at the number 3 a line is touched under 16 pixels a
  capital, not under 16.67 as the paper's section 3 computed. TWO LINES THAT READ AGAINST EACH OTHER: the config's
  Note says "where engine.wordsShadowReachLetterHeights comes to fewer pixels than this"; the code takes the
  picture's whole pixels of that reach. The desktop's room is not smaller by it: N3 holds every message's filled
  reach at 0.18 or over, and the number under 0.18 times 19.2144.
- The key is held by "over 0, else 0" and not by Math.max(0, key): the same for every number, and NaN gives 0.
- The four inner places of the ring lie on the slanted ways (the paper: "turned by an eighth").
- One pixel's span on the sheet (dFdx, dFdy of vUv) is taken at the top of the shader, before any pixel is left
  out, and the widened reads use it (textureGrad). At 0 none of these words is in the text (N2).
- The widened read is entered only where the share is over 0 and pixels lack; elsewhere the near line computes
  what it did.

## 8. NOT RUN, and what is not proved

- NOT RUN: any page; a build; a draw, a still or a frame; tests/core/page.test.mjs; hands' tests
  (tests/hands/reading.test.mjs, reading-places.test.mjs, reading-emulator.test.mjs); the whole npm test;
  tests/core/types.test.mjs (it starts a process; tsc was run by me instead); the parts check; every other test
  file of the tree.
- NOT PROVED: that a graphics card compiles the new text of the shader (it was never compiled: node holds it as
  text alone); that the card computes the sum as widestShadowAt does; that the 26 desktop records are equal before
  and after (by construction and N3 only); that any line reads 4.5; the cost of twelve more reads at a pixel.
- For hands, after the head is in: the desktop test and the emulator test on its machine; the lines drawn under
  16 pixels a capital are the ones that change.

## 9. Open

- Section 0 A: your word on page-config.test.ts 62 (one more commit on the same branch, that file alone, and the
  beside run again).
- Section 0 B: whether N6 as laid is taken.
- Section 0 C: the number.
