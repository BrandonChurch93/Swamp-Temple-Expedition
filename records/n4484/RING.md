# The wire ring on the lantern's lid (the deputy's note n4484, point 2)

Written 6:50 AM MT, Dec 12, 2026. Not looked at by the deputy; the hands stay 4.

Head: `agent/hands-ring` `767473f08` (two commits on the grain `19acbdb8e`: `0706581aa` the ring, `767473f08` the mend of its row). Script: `agent/hands-bake` `8a0b6f2f` (tools take k193).

## What was made

- One loop of round wire lying on the crown of the lid, held at its right end by a tab of the lid's metal folded over it. MEASURED from the record the script writes (`src/hands/model.json`, the lantern's row, `lidRing`): the wire 1.526 mm thick, the loop 31.291 mm across on a lid 76.32 mm wide (0.41 of it), its middle 7.632 mm (a tenth of the lid) off the lantern's axis towards the filler cap, its highest point 7.587 mm over the crown's top; its far side lifted 14 degrees. The lid's metal (`rusted-tin`), plain: too thin for a place of its own on the sheet.
- Its numbers are shares of the lid's width in `tools.json` (`lantern.lidRing`); the lines are in `tools.py`, at the end of `lantern()`.
- Three trial stills were drawn: lifted 8 and then 18 degrees on what proved the wrong side (it read as a line, then as a slanted line), then turned a quarter about the lantern's axis (`turnDeg` 90), so that its left is the left from the walker's eye, and lifted 14 degrees: the still of the pairs.

## The case, red first

- `tests/hands/lid-ring.test.mjs`, 3 tests, its line in `tests/QUICK-SET.txt`. Red before the ring was made: `red.txt` (3 of 3 failed: the record names no ring). Green on the head: 3 of 3.
- It holds the built file to the record, point by point of the file: points of the lid's metal stand over the crown; round the middle the record gives they reach as far as the record's width; none within a quarter of that width of the middle (a loop, not a disc); the highest as high as the record says; the ring smaller than half the lid, wholly over it, of thinner wire than the bail's.

## What else in `lantern.glb` moves (MEASURED, `glb.txt`: the served file against the new)

- The file: 3,446,668 bytes before, 3,488,120 after; 63,800 triangles before, 64,436 after. The box is the same: 0.1945, 0.1368, 0.4006 m.
- `rusted-tin`: 1,158 points and 1,008 triangles before, 1,837 and 1,644 after (the ring and its tab: 636 triangles). Every old point stands where it stood.
- `lantern-tin`: 57,260 triangles before and after; 47,431 points before, 47,424 after. No old point lies farther than 0.0007 mm from a new one.
- `lantern-glass`: 2,488 points, 3,200 triangles, every place and normal the same.
- `tool-brass`, `tool-copper`, the flame: every number the same.
- What moves beside the ring: the places on the sheets (the texture coordinates) of the tin, the glass and the lid's metal are laid out anew by the bake, and with them the sheets `lantern-tin.colour.png`, `rusted-tin.colour.png` and `tool-brass.colour.png` are drawn anew. The same happens when the ring's lines stand elsewhere in `lantern()`. `machete.glb` and `sheath.glb` are the served files byte for byte.
- No hold of the hand moves: `src/hands/things.json` is unchanged; the bail's ring in the record (`ring`: wire 3.52 mm, outer 35.04 mm, rise 84 mm) is unchanged.

## The stills (phone, 1360 by 765, the grain's head against the ring's, the same main in both)

- `ring.pair-close.png`: the lid close, before | after | T-B. `ring.pair-phone.png`: the lantern, before | after.
- MEASURED (`dots.txt`): 50,462 of 1,040,400 dots differ at all, 3,462 by over 8 of 255; outside the lantern's cut 1,139 at all and 91 by over 8; over the lid 220 by over 8.
- By my own eye: the ring shows over the lid as a thin flat oval left of the middle with its tab at the right, faint against the dark trunk behind; at the phone's size it is a few dots. The marks of light in the glass under the hood stand elsewhere than before.

## Two lines that read against each other

- n4484, point 2: "a part of its own by the command". `src/hands/draw.test.ts`: "draws the parts that ./parts.json lists and no other", and `tests/hands/all-drawn.test.ts` holds every row with a built file to a model of its own in the page's list.
- A row `hands.lidRing` was written and pushed (`0706581aa`); four tests of those two files went red. Reading taken: no test changed; the row came out again, the lantern's row names the ring. `npm run parts` would not drop the row from the register ("nothing is removed from the register"), so `parts/PARTS.json` was set back to the grain's by git and written anew by the command. A row of its own waits for the lead's word on those two tests.

## Checks on the head 767473f08

- `tsc` rc 0; `npm run parts` rc 0; `npm run parts -- --check` rc 0 (2 stand-in, 344 built, 2 ended).
- The quick set with the new case: 42 files, 414 tests passed, 115 s.
- `src/walk/person-coarse.test.ts` alone: 5 of 5 passed, 303 s (its sums are held inside the file; the run prints none).
