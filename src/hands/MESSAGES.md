# The pick-up messages as the page draws them now, and what a built form asks

The lead's note n2510 (Dec 4, 2026, 2:59 PM MT), point 2. The drawing of the words is engine_builder's
(`src/core/words.ts`); the words, where each message stands, how large and how long are the hands'
(`src/hands/messages.ts`, `config/showcase.json` `messages` and `hands.build.words*`). This file is the measure
and the list. It changes no code.

## What was measured, and how

MEASURED by `tests/hands/reading.test.mjs` and `tests/hands/emulator.test.mjs` inside the four of Dec 4, 2026,
3:03 PM MT, on the commit `b436f055` (hand take 46 with main `ce5b3be6`), on the built page, by code: each
message is drawn at its tick, and the same tick is drawn again without the words, so the letters and what lies
behind them are read apart. Desktop view, 1280 x 720, 70 degrees wide, preview tier. Brightness is the relative
luminance of sRGB, 0 to 1. Contrast is (letters + 0.05) / (ground + 0.05). The frames lie, unmarked, under
`out/work/hands/reading/` (git-ignored): one with the words and one without, for each row.

NOT DONE: one film-tier frame for each message. The numbers below are of the preview tier.

| message | words | from the eyes, m | capital, px | line, px wide | letters | ground (middle) | ground (brightest) | contrast |
|---|---|---|---|---|---|---|---|---|
| machete, at the start | Take the machete. | 1.48 | 21.3 | 265 | 0.74 | 0.086 | 0.88 | 5.8 |
| the same, walked past | Take the machete. | 0.73 | 21.3 | 266 | 0.75 | 0.097 | 0.86 | 5.4 |
| lantern, at the start | Take the lantern. | 1.48 | 21.3 | 250 | 0.74 | 0.135 | 0.17 | 4.3 |
| the same, walked past | Take the lantern. | 0.74 | 21.3 | 251 | 0.73 | 0.177 | 0.19 | 3.4 |
| machete, dropped | Pick up your machete. | 1.66 | 19.3 | 292 | 0.75 | 0.184 | 0.65 | 3.4 |
| machete, dropped, far | Pick up your machete. | 1.52 | 21.0 | 318 | 0.72 | 0.040 | 0.19 | 8.6 |
| lantern, dropped | Pick up your lantern. | 1.42 | 22.6 | 326 | 0.72 | 0.153 | 0.46 | 3.8 |
| lantern, dropped, far | Pick up your lantern. | 1.52 | 21.0 | 302 | 0.72 | 0.038 | 0.18 | 8.7 |
| machete, left behind | Your machete is still in the mooring post. | 1.44 | 21.3 | 603 | 0.73 | 0.003 | 0.54 | 14.9 |
| lantern, left behind | Your lantern is still on its hook at the dock. | 1.44 | 21.3 | 625 | 0.73 | 0.003 | 0.54 | 14.6 |
| both dropped, at the shut way | Pick up your machete. / Pick up your lantern. | 0.78 | 21.3 | 322 / 308 | 0.73 | 0.011 / 0.035 | 0.42 / 0.77 | 12.7 / 9.2 |

The brightest place the test found is the dropped machete on the landing (contrast 3.4), the darkest the words
at the shut way (14.9). In the headset emulator's view (tick 617, the two start messages) the letters are
darker than on the desktop: 0.48 and 0.59 against 0.74, on grounds of 0.088 and 0.145 (contrast 3.9 and 3.3).

STATED from `config/showcase.json`, read by code: letters 0.035 m high, read at 1.5 m (1.3 degrees of the
view); warm white 1 / 0.84 / 0.55; shadow strength 0.85, reach 0.18, drop 0.05, spread 2.4; the stronger shadow
(`engine.wordsStrongerShadow01`) stands at 0; a line stands 0.15 m above its thing or 0.12 m beside it, lines
0.05 m apart; dropped words come after 3 s, far words past 4 m show for 4 s. The face is Literata, weight 500.

UNKNOWN: how the words read in a headset itself (none here), and how they read at the film tier.

## What a built form asks of engine_builder

1. The letters as bright in the headset's view as on the desktop. They lose a third of their brightness there
   (0.48 and 0.59 against 0.74): the look's own curve seems to be laid over them. The words should be drawn
   after it, or be left out of it.
2. The stronger shadow where the ground is bright (the sheet, line 337: "If floating letters cannot be read
   against a bright place, the same letters get a stronger shadow. They never get a card."). Four rows stand
   under 4.5 to 1, and each of them is over a lit ground: the lantern at the start (4.3, 3.4 walked past), the
   dropped machete (3.4), the dropped lantern (3.8). The key is there and stands at 0. Asked: the shadow grows
   with the brightness of what lies behind the line, read by the drawer, so that no line falls under 4.5 to 1,
   and stays as it is in the dark.
3. A line that comes and goes softly: a fade in and a fade out of a set length, read from the config, in the
   place of a line that is there in one tick and gone in the next. UNKNOWN whether the drawer fades now; no
   test of mine reads it.
4. A line never cut by a thing beside it. STATED from the code: the words are drawn with the depth test on,
   so a line above a thing dropped against a post or under the boards can be cut by them. Not measured. Asked: the words drawn over what stands within an
   arm of them, and still hidden by a wall between the walker and the thing.
5. The same letters at the film tier as at the others: no blur and no bloom of the film tier laid on the
   words. UNKNOWN today: no film-tier frame of a message is drawn yet.

## What stays the hands'

The words themselves (`messages.items`, `messages.neededLater`), the place of each line (above, or beside on
the free side where two things are close), the times, and the reading test in the brightest and the darkest
place. Owed by the hands: the film-tier frame of each message; one size in the view whatever the distance (the
dropped machete's capital is 19.3 px where the others are 21.3, because its words stand 1.66 m from the eyes
and the size is held to 0.035 m: `src/hands/messages.ts` sizes a nearer line down and a farther line not up);
and the reading test held to 4.5 to 1 once point 2 is built (it holds today that the letters are brighter than
their ground and stand in rows of their own).
