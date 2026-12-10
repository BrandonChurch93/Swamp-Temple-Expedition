# The hands' words in the headset emulator: way (3) on paper

Written 9:03 PM MT, Dec 9, by engine, on the deputy's note n3662 (item 5 of n3648, on paper only).
NO CODE IS LAID AND NOTHING WAS RUN for this paper: no test, no build, no page, no picture. Every figure below is
read from a file by code (MEASURED), said by a note or a paper (STATED), or not known to me (UNKNOWN).
Line numbers: origin main 8b2bb151c (src/core/words.ts, letters.ts, letters.test.ts and page-config.ts are the
same bytes there as on my flag head 1937a260b; config/showcase.json is main's).
Read for it: agent/hands-report 4c4e7b8e0, report.md (first section) and records/reading.json, records/places.json,
records/reading-emulator.json; agent/hands fec728586, tests/hands/reading-emulator.test.mjs (136 to 215).

CORRECTED 7:06 AM MT, Dec 10, on the deputy's note n3737 (the lead's word of 6:57 AM MT, Dec 10): three sentences
that claimed more than is held, true of the reach and not of the bytes (in sections 2, 3 and 4; each named old and
new in words-reach-laid.md, section 10.3). The key was renamed by the same word to engine.wordsStrongerLeastPx (its
Note key wordsStrongerLeastPxNote); this paper keeps the name it was written with. Its section 5's "No other
existing test line moves" was wrong (words-reach-laid.md, section 0 A). Nothing else of this paper is changed.

## 1. What is short, and where it is made

- MEASURED by hands: the far words on the landing read 3.3584 and 3.3626 to 1 in the emulator, under 4.5. Letters
  0.6957, shadow 0.1721, ground 0.2984. By the sum the shadow two pixels from a face must stand at 0.1157 or under.
- Both views draw a line by the same shader: fragAlone (src/core/words.ts 225 to 266). In a session with a look each
  eye goes through sampleOfLook (src/core/standins.ts, the call of words.layers), so the stronger shadow is in force
  in the emulator as at a desktop. fragAmong (192 to 215) has no stronger shadow; it draws only where no look draws,
  and this paper does not touch it.
- Why it is short there: every reach of the shadow is a number of heights of a capital, and the reading is taken two
  pixels from a face. At a desktop a capital is 19.2 to 22.6 pixels high (MEASURED, the 26 records: 14 in
  reading.json, 12 in places.json; the smallest 19.2144, machete.dropped). In the emulator the far words stand about
  9 pixels a capital (STATED by hands: 139 pixels wide against 321). The near shadow (engine.wordsShadowReachLetterHeights
  0.18) reaches 3.46 pixels and more at a desktop and about 1.6 pixels at 9 pixels a capital: two pixels out it is gone,
  and only the wide part (reach 0.85, laid 12 times over) is left there, thinner.

## 2. How way (3) would be laid

One sentence: where the near shadow of a line reaches fewer pixels on the screen than a least, the stronger shadow
reads the near shadow as the darkest it is within the pixels that lack, so that its dark holds that far from a stroke.

- The one new key (config/showcase.json, after line 78, two lines; allowed by the lead for this mend):
  "wordsStrongerShadowLeastReachPx": 3
  "wordsStrongerShadowLeastReachPxNote": "The least the near part of the stronger shadow of the fallback reaches past
  a letter, in pixels of the screen, for a line drawn small: where engine.wordsShadowReachLetterHeights comes to fewer
  pixels than this at the size a line is drawn, the stronger shadow is read that many pixels wider, and never past its
  own wide part (engine.wordsStrongerShadowReachLetterHeights). A line drawn so large that its shadow already reaches
  this far is drawn as before, to the byte. 0: never, and the shader is the one of before this key. The same letters
  with a stronger shadow, never a card. Starting number 3: under the 3.46 pixels the shadow reaches at the smallest
  capital of the 26 desktop readings (19.2144 pixels), so none of them is touched; whether it holds 4.5 to 1 in the
  headset emulator is read by tests/hands/reading-emulator.test.mjs."
  The number 3 WAITS on hands (section 6).
- One pure function, src/core/words.ts, new and exported (the function of the node cases):
  leastReachShortPx(capitalPx, reaches, leastPx): how many pixels of the screen the near shadow lacks to the least.
  = 0 where leastPx is not over 0 or capitalPx is not over 0;
  else max(0, min(leastPx - reaches.near * capitalPx, (reaches.wide - reaches.near) * capitalPx)).
  reaches.near and reaches.wide are the two reaches as the line's picture has them, in heights of a capital
  (its reachPx and widePx over its pixels a capital: the rounded ones of frameOf, src/core/letters.ts 231 to 232).
  The second term is the bound: the widened near shadow never reaches past the wide part's reach from a stroke
  (corrected Dec 10: of the reach, not of the wide picture's bytes).
- One list, src/core/words.ts, new and exported: LEAST_REACH_RING, twelve places about a pixel (eight on a ring of
  radius 1, four on a ring of radius one half, turned by an eighth). A pattern of the reading and no number of the
  world, as the four places of the sharper read are (160 to 170). The shader's text is written FROM this list, so the
  page and the node cases read one list.
- One helper for the node cases, new and exported: widestShadowAt(read, x, y, shortPx): the largest of read(x, y) and
  of read at the twelve places times shortPx. The shader does the same sum.
- The shader: wordsFragments(sharperSteps, leastReachPx = 0) (173). With leastReachPx not over 0 the text of both
  shaders is the text of today, to the word (as sheetRead does at 0, 147 to 150). Over 0, fragAlone alone gains:
  three numbers (uLeastReach; uSheet, the sheet's width and height in heights of a capital; uReaches, the picture's
  two reaches), and between lines 256 and 257:
    the heights of a capital one pixel of the screen spans, the larger of the two ways (from dFdx and dFdy of vUv
    times uSheet); capitalPx is one over it; shortPx by the sum of leastReachShortPx;
    float g = t.g;
    if (share > 0.0 && shortPx > 0.0) { widest = the largest of t.g and of the sheet's g at the twelve places,
    each read with textureGrad at the drawer's own size; g = mix(t.g, widest, share); }
  and line 257 reads g where it reads t.g. Nothing else of the sum changes: the wide part (260), the cover, the
  discard at cover 0 (263) and the colour stand as they are.
- The drawer: line 324 hands numbers.leastReachPx to wordsFragments; three entries in the uniforms (331 to 347); the
  layer's draw (390 to 398) sets uSheet and uReaches from the line's picture. WordsNumbers gains leastReachPx
  (Math.max(0, key)); WordsKeys gains the key (44 to 65); wordsNumbers one line (72 to 91).
- src/core/letters.ts: LetterPicture (40 to 54) gains reachLetterHeights and wideLetterHeights (the two reaches as
  filled); letterPicture (288 to 298) fills them from frameOf. No byte of data or wide changes.
- src/core/page-config.ts: one line after 63 and one after 161 (the key's type and its name).
- Files, all told: config/showcase.json (2 lines, the one allowed entry), src/core/words.ts, src/core/letters.ts,
  src/core/page-config.ts, src/core/letters.test.ts. Nothing under src/hands/, tests/hands/, tools/ or kit/.

## 3. Why the terms hold, each by its own reason

- The least 4.5: untouched. No test of hands and no number of a reading is changed by me.
- The 26 desktop records equal: by construction, not by a run. At key 3 a line is touched only where 0.18 times its
  capital in pixels is under 3, that is under 16.67 pixels a capital; the smallest of the 26 is 19.2144 (MEASURED from
  the two records). Where shortPx is 0 the branch is not entered and g is t.g itself, so line 257 computes the bytes
  of today. A key over 3.4586 (0.18 times 19.2144) would touch machete.dropped first; then each line that moves is
  named. NOT PROVED by me: hands runs tests/hands/reading.test.mjs and reading-places.test.mjs on its machine and
  compares the 26.
- Never a card: the widened shadow is the near shadow moved outward by at most shortPx, and shortPx is bound so that
  near reach plus shortPx is never over the wide reach. So way (3) darkens no pixel beyond the wide part's reach from
  a stroke. That is true of the reach and NOT of the bytes: inside that reach, where the wide picture's own byte has
  rounded to nothing, a line drawn very small is darkened where no shadow lay before (corrected Dec 10, 2026; the
  old sentence and the measure: words-reach-laid.md, section 10.3). The sheet's edge keeps its two pixels of nothing
  (src/core/letters.ts 229 to 234); the discard stays. The cases: section 4, N6, and N6b of Dec 10.
- No step as he walks: shortPx grows from 0 as the line shrinks, and the widening is mixed in by the share of the
  ground's light, which is 0 over a dark ground. Over a dark ground a small line is drawn as today.

## 4. The node cases (new; src/core/letters.test.ts, one new describe after line 426)

Title of the describe: the least reach of the stronger shadow for a line drawn small.
- N1 is the key engine.wordsStrongerShadowLeastReachPx, never under 0.
- N2 at 0 the two shaders are the shaders of before the key, to the word: wordsFragments(s, 0) equals
  wordsFragments(s) for s 0 and 1, holds no word of the least reach, and the sha256 of the four texts is the one
  taken from main before the change (written into the case when it is laid).
- N3 lacks nothing for a line drawn large: exactly 0 at 19.2144 pixels a capital (the smallest desktop reading, a
  dated measure with its place and commit in the comment), at the capital the config gives at formats.preview and
  messages.readDistanceM, and at every larger one; and the config's key is under 0.18 times 19.2144.
- N4 for a line drawn small it is the pixels the near shadow lacks: leastPx minus the near reach in pixels; it grows
  as the line shrinks; it is 0 at the size where it begins (no step); it never passes the wide part's reach.
- N5 the widened shadow is the darkest of the sheet's shadow within that many pixels: on the picture of a message of
  the config brought to 9 pixels a capital, widestShadowAt is never under the shadow at the place itself and never
  under it at any of the twelve places; two pixels from a stroke it is over the shadow there.
- N6 never a card: for every message of the config, at 9 and at 4 pixels a capital and at the largest shortPx the
  bound allows, at every sampled pixel inside the line's box beyond the wide part's reach from any stroke
  the letters are 0 and widestShadowAt is 0; such pixels are there (their count is over 0); and the shader's text
  holds the discard at cover 0 once. So the ground stands unchanged there. (Corrected Dec 10, 2026. The sentence of
  Dec 9 read "where the wide picture is 0 (beyond the reach from any stroke)": the two are not the same. The wide
  picture's bytes round to nothing short of its reach, and by the bytes the case holds only at 9 pixels a capital,
  at the key's number and at 3.4586. Old and new: words-reach-laid.md, section 10.3.)
- N7 over 0 the shader's text holds the twelve places of LEAST_REACH_RING, each once, and only fragAlone changes.
What node cannot prove, said plainly: that the graphics card computes the sum as the helper does. N5 and N6 hold the
function and the list; hands' two tests hold the page.

## 5. Each existing test line that would move (named before it moves)

- src/core/letters.test.ts line 6, an import. Before:
  import { facing, fill, letterPicture, lineSize, lineWidth, type LetterFont, type LetterNumbers, type PathStep } from './letters.ts';
  After: the same line (it moves only if N5 needs a type of letters.ts; then it is named again first).
- src/core/letters.test.ts line 7, an import. Before:
  import { fadeOf, lightOf, sheetRead, strongerShareAt, wordsFragments, wordsNumbers } from './words.ts';
  After:
  import { fadeOf, LEAST_REACH_RING, leastReachShortPx, lightOf, sheetRead, strongerShareAt, wordsFragments, widestShadowAt, wordsNumbers } from './words.ts';
- No other existing test line moves. Read for it: letters.test.ts 282 to 325 (the keys), 382 to 396 and 399 to 425
  (the shaders' text: each calls wordsFragments with one number, so each then holds the text at key 0), 237 to 247
  (the bytes of a picture: data is not changed). Hands' tests stay as they are.
- If laying shows another line must move, I name it before and after first.

## 6. What waits on hands' baseline of the other 22 lines (due 10:20 PM MT)

- The key's number, 3. UNKNOWN: whether 3 holds 4.5 to 1 at the far words. The room that leaves the desktop
  untouched ends at 3.4586. If hands' test still reads under at 3.45, way (3) alone does not reach and I say so; no
  second way without the lead's word.
- Which other lines are drawn under 16.67 pixels a capital in the emulator, and so change: all of them by the ratio
  hands gives (9 against 21), UNKNOWN line by line. The baseline says which read near 4.5 today and must be read again.
- The lines above a thing seen from 4.2 m (machete.dropped 7.9993, lantern.dropped 5.4213 to 1): about 3 pixels a
  capital (by the ratio of their distance; not measured). There the bound cuts shortPx to about 2.1 pixels. Whether
  their letters' own light falls where a darker shadow lies in the same pixel as a thin stroke is UNKNOWN until read.
- The cost: twelve more reads of the sheet at a pixel of a small line over a bright ground. Not measured.
- UNKNOWN still, and not mended by this: the letters' own light in the emulator (0.6957 against 0.7605 at a desktop).

## 7. Order and time

After the join of step 1 (the deputy's mail of the base). Then: name any further line; lay it on a branch of its own
cut from main; the node cases each seen red once; tsc; the head by mail; hands proves it. Forecast after the word to
lay: 60 minutes to the head, the page not run by me.
