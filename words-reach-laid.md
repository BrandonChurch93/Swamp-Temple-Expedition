# Way 3 laid: a least reach in pixels for the stronger shadow of a line drawn small

Written 6:47 AM MT, Dec 10, by engine, on the deputy's note n3731 (the lead's word of 6:28 AM MT, Dec 10).
Branch agent/core-words-reach, head 363e9a48e1d5a1a32281ec0cfc5c8ac91ee94bdb, ONE commit over main
6bb77535190828a032d26d6ceb7752ac7fada920. Nothing lands by it. No page was run, no build, no draw, no picture opened.
Each figure is MEASURED (run or read by code by me, with its log), STATED (said by a note or a paper) or UNKNOWN.
Raw logs: this branch, red-green/W-*.txt (each carries who, head, the tree against the head, when, command, rc).

ADDED 7:06 AM MT, Dec 10, on the deputy's note n3737 (the lead's word of 6:57 AM MT, Dec 10): section 10. The head
is now 8a5d88116979acbffd4b908a7add6ce32b1fa954, ONE commit over 363e9a48e: the key renamed to
engine.wordsStrongerLeastPx, and one case N6b. Sections 0 to 9 describe 363e9a48e and keep the key's old name; two
sentences in them are corrected, each named old and new in section 10.3. Raw logs of section 10: red-green/X-*.txt.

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
   RULED (the lead, 6:57 AM MT, Dec 10): no. Line 62 and its comment stay to the byte; the key is renamed shorter
   (section 10.1). On the new head the cut is 2,693 characters and the line is green, untouched.

B. N6 is NOT word for word as section 4 of my paper had it. The paper's N6: "at every pixel inside the line's box
   where the wide picture is 0 (beyond the reach from any stroke) the letters are 0 and widestShadowAt is 0", at the
   largest shortPx the bound allows. Written so, it is RED on the laid code (MEASURED, my first run: 3,242 of 14,133
   sampled places lit in the first message). The reason: the wide picture's BYTES round to nothing at about 66 of its
   81 pixels of reach, so "the wide picture is 0" is not the same as "beyond the reach from any stroke". The laid N6
   holds two things (section 3). The lead's own words of the term (n3648: "inside the line's box, beyond the reach
   from any stroke, the ground stands unchanged") are held OF THE REACH, by geometry: beyond the wide part's reach
   from any stroke N6 finds no letter and no widened shadow (corrected Dec 10; section 10.3; that the wide picture's
   own byte is nothing there too is MEASURED by a probe and held by no case). What is NOT held, said plainly: a place
   inside the wide part's reach where the wide byte is 0 can be darkened by the widened shadow where a line is drawn
   very small (section 5). My paper's sentence in section 3 ("way (3) darkens no pixel the wide part could not
   already reach") is true of the reach and not of the bytes. Yours and the lead's to rule whether that is enough.
   RULED (the lead, 6:57 AM MT, Dec 10): enough to go to proof; N6 stays as laid; one case more, N6b (section 10.2).

C. By an estimate in node, 3 probably does NOT reach 4.5 at the far words; 3.4586 probably does (section 6). It is
   an estimate from the pictures and hands' three numbers, not a reading of the page: UNKNOWN until hands reads it.
   The number is laid at 3, as ordered, and I have not raised it. No second way, no other key.
   RULED (the lead, by the deputy's note n3737): "the number stays 3 as laid."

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
  wide picture's bytes have already rounded to nothing. Inside the reach from a stroke: a shadow about the letters.
  That it is no card is held of the reach (N6 a), not of the bytes: there a place is darkened that no shadow darkened
  before (corrected Dec 10; old and new in section 10.3). Whether it reads well there is UNKNOWN until hands reads
  those lines.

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
- All three are ruled by n3737 (the lead's word of 6:57 AM MT, Dec 10): section 10.

## 10. n3737 (the lead's word of 6:57 AM MT, Dec 10): the rename, the case N6b, the corrected sentences, the runs

Head: agent/core-words-reach 8a5d88116979acbffd4b908a7add6ce32b1fa954, ONE commit over 363e9a48e (MEASURED, git
ls-remote). git diff --numstat 363e9a48e 8a5d88116: config/showcase.json 2 2; src/core/letters.test.ts 43 2;
src/core/page-config.ts 2 2; src/core/words.ts 3 3. Four of the five files; src/core/letters.ts holds no word of the
name and is not touched. NO SIXTH FILE: src/core/page-config.test.ts on the head is the same bytes as main's
(MEASURED, cmp against git show 6bb775351). Against main the head is: config 2 0; letters.test.ts 292 1; letters.ts
5 0; page-config.ts 2 0; words.ts 103 8. The number stays 3. Nothing lands by it. No page, no build, no draw.

### 10.1 The rename: every line, old and new

Nine lines; in each the one word wordsStrongerShadowLeastReachPx becomes wordsStrongerLeastPx and nothing else moves
(MEASURED, grep before and after: red-green/X-rename-old-lines.txt, X-rename-new-lines.txt; no place of the old name
is left in the five files).
- config/showcase.json 79. Old:     "wordsStrongerShadowLeastReachPx": 3,
  New:     "wordsStrongerLeastPx": 3,
- config/showcase.json 80. Old:     "wordsStrongerShadowLeastReachPxNote": "The least the near part of ...
  New:     "wordsStrongerLeastPxNote": "The least the near part of ...
  The Note's own text after the key is the same bytes (MEASURED, by code).
- src/core/words.ts 63. Old:   wordsStrongerShadowLeastReachPx: number;
  New:   wordsStrongerLeastPx: number;
- src/core/words.ts 93. Old:     leastReachPx: e.wordsStrongerShadowLeastReachPx > 0 ? e.wordsStrongerShadowLeastReachPx : 0,
  New:     leastReachPx: e.wordsStrongerLeastPx > 0 ? e.wordsStrongerLeastPx : 0,
- src/core/words.ts 181 (a comment). Old:  * letter (engine.wordsStrongerShadowLeastReachPx). Every reach of a shadow is a number of heights of a capital, so
  New:  * letter (engine.wordsStrongerLeastPx). Every reach of a shadow is a number of heights of a capital, so
- src/core/page-config.ts 64. Old:     wordsStrongerShadowLeastReachPx: number;
  New:     wordsStrongerLeastPx: number;
- src/core/page-config.ts 163. Old:   'engine.wordsStrongerShadowLeastReachPx': 'number',
  New:   'engine.wordsStrongerLeastPx': 'number',
- src/core/letters.test.ts 433 (a test line; a line of my own commit 363e9a48e, no standing line of main). Old:
    const KEY = 'wordsStrongerShadowLeastReachPx';
  New:
    const KEY = 'wordsStrongerLeastPx';
- src/core/letters.test.ts 472 (a test line, the title of N1; a line of my own commit 363e9a48e). Old:
    it('N1: is the key engine.wordsStrongerShadowLeastReachPx, never under 0', () => {
  New:
    it('N1: is the key engine.wordsStrongerLeastPx, never under 0', () => {
No other existing test line is changed or removed: git diff 363e9a48e 8a5d88116 removes 2 lines in the test file,
these two. No expect changes value. Line 62 of src/core/page-config.test.ts and its comment: untouched.
Names inside the code are NOT renamed (leastReachPx, leastReachShortPx, LEAST_REACH_RING, uLeastReach): the lead's
word names the key. The shader's text is the same, so N2's sha256 from main stands as it was.

The cut's length, MEASURED (red-green/X-cut-head.txt, a scratch run on the head, rc 0; its file X-cut.test.ts.txt;
the same before the commit, X-cut-tree.txt):
- at the key's number 3: 2,693 characters (2,704 with the long name; 2,668 on main; the bound is 2,700);
- at 3.4586, in memory alone, no file changed: 2,698 characters.
Both equal the lead's sums. src/core/page-config.test.ts on the head: 7 of 7, rc 0 (X-page-config.txt).

### 10.2 The new case, named apart: N6b (src/core/letters.test.ts 639 to 678, additions only; N6 stays as laid)

Title: N6b: inside the reach, where the wide picture is nothing, a line drawn very small is darkened no more than
was measured.
It costs ONE case and no more: no helper is added, no line of N6 or of any other case moves (the diff's third piece
is 41 added lines after 636, the case and one empty line).
What it holds, for each of the 8 messages, every third pixel each way, at the places where the wide picture's own
byte is 0: such places are there; and the count of them that the widened shadow darkens, and the darkest there of
255, are not over the highest figures of my probe (red-green/W-probe-card.txt):
- at 4 pixels a capital and the least 3: at most 1,634 places and 26 of 255;
- at the most the bound allows, at 9 and at 4 pixels a capital: at most 6,947 places and 105 of 255.
One choice of mine, to rule if you see it otherwise: the first ceiling is taken at the least 3 as a written number,
as the probe took it, not at the key's number. So if the lead moves the key inside its room (up to 3.4586) the case
stays what was measured; it does not then say what the key's own number gives at 4 pixels a capital. The second
ceiling bounds every number.
Red first (MEASURED, each rc 1, before the commit, the tree restored by cp and checked by cmp):
- X-red-first-B6.txt: src/core/words.ts broken in one place (the twelve places read twice as far): N5, N6 and N6b
  red, 3 of 26.
- X-red-first-T1.txt to T4.txt: each ceiling lowered by one in the test (1634 to 1633; 26 to 25; 6947 to 6946 at 9
  pixels; 105 to 104 at 4 pixels): N6b red, 1 of 26 each. So each of the four numbers is the measured highest.
- On the head: X-red-head-B6.txt, rc 1, N5, N6, N6b red; the tree put back by git.
The broken copies: red-green/X-break.py.txt.
What N6b does NOT hold, said plainly:
- Its comment says of the second ceiling "no number of the key gives more". That is MEASURED by a probe and held
  by no case: red-green/X-probe-scan.txt (rc 0): for every whole number of pixels of the picture that can lack, 0 to
  63, places and darkest never fall from one pixel to the next in any message, and the highest stand at 63 (6,947;
  105). Between whole pixels it is not measured.
- By the same scan, at the places where the wide byte is 0 nothing is darkened while 36 pixels of the picture or
  fewer lack, and 0 to 15 places a message, at most 1 of 255, at 45. In pixels a capital (my sum from the bound, not a
  run): at the least 3 nothing down to about 5.3 pixels a capital, a first trace by about 4.6; at 3.4586, about
  6.1 and 5.3. The far words (about 9 pixels a capital) are clear of it: N6 (b) holds that at 9.
- Whether a line so darkened reads well: UNKNOWN until hands reads the lines seen from 4.2 m.

### 10.3 The corrected sentences: true of the reach, not of the bytes (papers only; each old and new)

What is held (the lead's bar): beyond the wide part's reach from any stroke, no letter and no widened shadow (N6 a;
the probe W-probe-card.txt: 0 places in 56 rows). MEASURED besides, by a probe on every pixel, held by no case
(red-green/X-probe-wide.txt, rc 0): beyond that reach no letter, no near shadow and no byte of the wide picture, 0 of
55,075 to 240,623 pixels a message; inside the reach the wide byte is 0 at 63,413 to 138,454 pixels a message.
What is NOT held, and taken by the lead as what way 3 is: inside that reach, where the wide picture's byte is 0, a
line drawn very small is darkened (at 4 pixels a capital and least 3: 673 to 1,634 places a message).

In hands-words-way3.md (this branch):
1. Section 2, the function. Old: "The second term is the bound: the widened near shadow never reaches past the wide
   part." New: "The second term is the bound: the widened near shadow never reaches past the wide part's reach from
   a stroke (corrected Dec 10: of the reach, not of the wide picture's bytes)."
2. Section 3, never a card. Old: "So way (3) darkens no pixel the wide part could not already reach; the sheet's
   edge keeps its two pixels of nothing (src/core/letters.ts 229 to 234); the discard stays. The case: section 4,
   N6." New: "So way (3) darkens no pixel beyond the wide part's reach from a stroke. That is true of the reach and
   NOT of the bytes: inside that reach, where the wide picture's own byte has rounded to nothing, a line drawn very
   small is darkened where no shadow lay before (corrected Dec 10, 2026; the old sentence and the measure:
   words-reach-laid.md, section 10.3). The sheet's edge keeps its two pixels of nothing (src/core/letters.ts 229 to
   234); the discard stays. The cases: section 4, N6, and N6b of Dec 10."
3. Section 4, N6. Old: "at every pixel inside the line's box where the wide picture is 0 (beyond the reach from any
   stroke) the letters are 0 and widestShadowAt is 0". New: "at every sampled pixel inside the line's box beyond the
   wide part's reach from any stroke the letters are 0 and widestShadowAt is 0", and after the entry's last sentence
   a bracket that says so: the two are not the same; by the bytes the case holds only at 9 pixels a capital, at the
   key's number and at 3.4586.
   A note of five lines stands at the head of that paper and says what was corrected and that the key was renamed.
In this paper:
4. Section 0 B. Old: "are held, by geometry." New: "are held OF THE REACH, by geometry: beyond the wide part's reach
   from any stroke N6 finds no letter and no widened shadow (corrected Dec 10; section 10.3; that the wide picture's
   own byte is nothing there too is MEASURED by a probe and held by no case)."
5. Section 5, its last lines. Old: "Inside the reach from a stroke; a shadow about the letters, no card. Whether it
   reads well there is UNKNOWN until hands reads those lines." New: "Inside the reach from a stroke: a shadow about
   the letters. That it is no card is held of the reach (N6 a), not of the bytes: there a place is darkened that no
   shadow darkened before (corrected Dec 10; old and new in section 10.3). Whether it reads well there is UNKNOWN
   until hands reads those lines."
Besides, added and marked RULED, nothing taken out: one line each under sections 0 A, 0 B, 0 C and 9, and the note
at the head.
My quote of n3648 in section 0 B, checked again against my saved note: n3648 has "never a card, proved by a case
(inside the line's box, beyond the reach from any stroke, the ground stands unchanged)"; my quote is the words inside
the brackets, letter for letter.

Read and LEFT, because they are no papers (the word was: in the papers only). Each is true of the reach as worded,
and can be read as more:
- config/showcase.json 80, the Note: "the stronger shadow is read that many pixels wider, and never past its own
  wide part".
- src/core/words.ts 187 to 188, a comment: "so the widened shadow never lies where the wide part could not".
- src/core/letters.test.ts 628, N6's own comment: "Inside the reach from a stroke; no card."
TWO LINES THAT READ AGAINST EACH OTHER: the first two of these against section 10.3's "NOT held". If you want them
turned, name them: it is three lines in two of the five files and one comment line of N6.

### 10.4 The runs on the head 8a5d88116 (MEASURED; each log carries who, head, the tree against the head, when, command, rc)

- red-green/X-page-config.txt: src/core/page-config.test.ts, 7 of 7, rc 0. The cut: 2,693 characters (X-cut-head.txt).
- red-green/X-green.txt: src/core/letters.test.ts, 26 of 26, rc 0.
- red-green/X-beside-head.txt: the same ten node test files beside as in section 4, one call: 10 files, 94 of 94,
  rc 0. As before, for this run alone an untracked link to the main tree's references/ stood in my scratch tree (its
  27 pictures of references/approved are the head's own blobs, 0 not equal, by git hash-object just before) and was
  taken away after.
- red-green/X-tsc.txt: tsc, rc 0.
- Before the commit, on the tree that became the head: X-green-letters.txt 26 of 26; X-page-config-tree.txt 7 of 7;
  X-cut-tree.txt 2,693 and 2,698.

### 10.5 NOT RUN, and not proved (as section 8; nothing of it is run since)

- NOT RUN: any page; a build; a draw, a still or a frame; tests/core/page.test.mjs; hands' three tests; the whole
  npm test; tests/core/types.test.mjs; the parts check; every other test file of the tree.
- NOT PROVED: that a graphics card compiles the shader's text; that the card computes the sum as widestShadowAt
  does; that the 26 desktop records are equal before and after; that any line reads 4.5 (my estimate of section 6
  says 3 is likely short at the far words; the number stays 3 by the lead's word).
- For hands: the key it reads in the config is now engine.wordsStrongerLeastPx.

## 11. n3742 A (the lead's word of 7:36 AM MT, Dec 10): N6b's first ceiling is read at the key's number

Written 7:45 AM MT, Dec 10, by engine. Branch agent/core-words-reach, head 60f06a79752f0c90c8ca7189da5302d042eb4106, ONE commit over
8a5d88116979acbffd4b908a7add6ce32b1fa954 (MEASURED, git ls-remote and git rev-parse HEAD^). git diff --numstat of the two: src/core/letters.test.ts
2 added 2 removed, and no other file (MEASURED). Nothing lands by it. No page, no build, no draw.

### 11.1 The line and the sentence, before and after (copied from git by code, whole; red-green/Z-paper-gen.py.txt)

The line, src/core/letters.test.ts 648, before (8a5d88116):
    648:       { capitalPx: 4, least: 3, places: 1634, shadow: 26 },
After (60f06a797):
    648:       { capitalPx: 4, least: look.leastReachPx, places: 1634, shadow: 26 },
The sentence of the comment stands on src/core/letters.test.ts 644 to 645; line 644 is the same bytes before and after (it ends
"At 4 pixels a capital"), and line 645 alone changes. Before:
    644:     // that it grows by no change unseen: the places of one message, and the widened shadow there of 255. At 4 pixels a capital
    645:     // and the least 3 (the number the key started at): 673 to 1,634 places, 17 to 26 of 255. At the most the bound allows, at
After:
    644:     // that it grows by no change unseen: the places of one message, and the widened shadow there of 255. At 4 pixels a capital
    645:     // and the key's own number, look.leastReachPx (these were measured at 3, where the key started): 673 to 1,634 places, 17 to 26 of 255. At the most the bound allows, at
Said plainly: line 645 also holds the first words of the next sentence ("At the most the bound allows, at"); those
words are the same bytes. No number changes: 1,634 and 26 stay. The row's message in a red run now prints the
key's number where it printed 3.

### 11.2 The runs (MEASURED; who: engine_builder, in out/work/wt-reclist; each log carries who, head, the tree against the head, when, command, rc)

On the head 60f06a797, the key at 3 as laid, one at a time:
- red-green/Z-A-head-letters.txt: timeout 250 npx vitest run src/core/letters.test.ts, whole: 26 of 26, rc 0.
- red-green/Z-A-head-page-config.txt: timeout 250 npx vitest run src/core/page-config.test.ts: 7 of 7, rc 0. The
  file is not touched: git diff of main against the head for it is empty.
- red-green/Z-A-head-tsc.txt: timeout 280 npx tsc --noEmit -p tsconfig.json: rc 0, no error.
Before the commit, on the tree that became the head: Z-A-tree-tsc.txt rc 0; Z-A-tree-letters.txt 26 of 26, rc 0.
The edit itself, by code, each old text standing once: red-green/Z-A-edit.py.txt.

### 11.3 The scratch run, the key at 3.4586: N6b is RED there (MEASURED)

The scratch copy, never committed: the head 60f06a797 with config/showcase.json line 79 alone changed, the key
engine.wordsStrongerLeastPx at 3.4586 in place of 3 (red-green/Z-A-scratch.py.txt; git diff --numstat 1 added
1 removed). N6b run once, alone: red-green/Z-A-scratch-N6b.txt, command
"timeout 250 npx vitest run src/core/letters.test.ts -t N6b", rc 1, 1 failed, 25 skipped. Its raw words:
    AssertionError: Take the machete. at 4 pixels a capital, least 3.4586: places where the wide picture is nothing that the widened shadow darkens: expected 3242 to be less than or equal to 1634
    at src/core/letters.test.ts:674
So what it read: 3,242 places of the first message, against the ceiling 1,634. The run stops at its first red
expect; it names no other message and no figure of the shadow. The config was put back by git and is equal to its
keep copy by cmp; git status clean.

The other figures at 3.4586, by a probe that is not N6b (red-green/Z-A-probe-n6b.txt, rc 0; its file kept as
red-green/Z-A-probe-n6b.test.ts.txt, never committed; the config as laid, the least handed in by its number; N6b's
own count copied): at 4 pixels a capital,
- at the least 3: the near shadow lacks 2.2500 pixels of the screen; 673 to 1,634 places, 17 to 26 of 255 (the
  ceilings as laid; highest 1,634 and 26, in "Your machete is still in the mooring post.");
- at the least 3.4586: it lacks 2.6250 pixels, which IS the most the bound allows at 4 pixels a capital, so each
  message reads there what it reads at the bound: 2,964 to 6,947 places, 95 to 105 of 255. Each of the 8 messages
  is over both first ceilings (the least of them 2,964 places and 95 of 255, against 1,634 and 26).
So with the key at 3.4586 the first row is red for every message, by places and by shadow, and its figures equal
the third row's (4 pixels a capital at the most the bound allows: ceilings 6,947 and 105, which hold).
TWO LINES THAT READ AGAINST EACH OTHER, named: the comment's sentence says the figures were "measured at 3, where
the key started"; the row now reads whatever the key holds. That is the lead's word: the ceiling follows the key
and goes red when the key moves, and the figures are then measured anew or the move is refused.

### 11.4 NOT RUN

Any page; a build; a draw, a still or a frame; tests/core/page.test.mjs; hands' tests; the whole npm test; the ten
files beside (not asked by this note; no source file changed); the parts check; every other test file of the tree.

## 12. n3748 (the lead's word of 8:17 AM MT, Dec 10, lead-0817 point 4): the written figure at line 629 is 3.4585

Written 8:20 AM MT, Dec 10. ONE commit over 60f06a79752f0c90c8ca7189da5302d042eb4106 on agent/core-words-reach: head
40e265dc3d58890fbffe89ad23ea4c9b971b92f6 (MEASURED, git ls-remote after the push and git rev-parse HEAD^).
In no batch. Nothing else in this paper moves: the sections above stand as written, and where they tell of a scratch run
with the key at 3.4586 they tell what was run then.

### 12.1 The one line, before and after, copied by git (git diff -U0; red-green/Z-C-diff-U0.txt)

    (git's hunk line: -629 +629, in describe('the least reach of the stronger shadow for a line drawn small'); its at-signs left out here, whole in the log)
    -      for (const least of [look.leastReachPx, 3.4586]) {
    +      for (const least of [look.leastReachPx, 3.4585]) {

git diff --numstat (red-green/Z-C-numstat.txt): 1 file, 1 line added, 1 removed:

    1 1 src/core/letters.test.ts

The written figure alone: no other character of the line, no other line, no comment, no expect, no other file (MEASURED: the
two lines differ in one character, the last digit). The line stands in the case N6 (the file's line 575).
N3's bound is not touched. After the change the figure 3.4586 stands nowhere under src/, tools/, kit/shared/ or config/ on
this head (MEASURED, rg; its rc 1 for 3.4586).

### 12.2 The runs on the new head, each alone, raw

Free disk read first: 1,174 MB (df -m); the need: no file of size is written (vitest's cache; tsc with --noEmit writes
none); the floor is 600 MB.

| log (red-green/) | who | head | command | rc | counts, word for word |
|---|---|---|---|---|---|
| Z-C-head-letters.txt | engine_builder, out/work/wt-reclist | 40e265dc3 | timeout 280 npx vitest run src/core/letters.test.ts | 0 | "Test Files  1 passed (1)", "Tests  26 passed (26)" |
| Z-C-head-tsc.txt | engine_builder, out/work/wt-reclist | 40e265dc3 | timeout 280 npx tsc --noEmit | 0 | no output |

Each log carries who, head, the tree against the head (nothing listed: equal), when, command, rc. Green at 3.4585: no stop.

### 12.3 Named, not acted on

- origin main read b90d0c04da26e09f779881274a01ca986765873a by git ls-remote at the push (it was 6bb775351 at 7:55 AM MT). This
  branch still stands on 6bb775351; nothing was merged, by no word.
- The lead's word of 8:02 AM MT (lead-0802) did not come to me as a note; I hold it by n3748's words alone (STATED).

### 12.4 NOT RUN

Any page; a build; a draw, a still or a frame; src/core/page-config.test.ts and the ten files beside (not asked by this
note; no source file changed); the whole npm test; the parts check; every other test file of the tree.
