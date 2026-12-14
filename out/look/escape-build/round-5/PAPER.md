# The Escape, round 5: the reader's three faults of round 4

Builder: escape_light_builder. Round: 5:00 PM to 6:00 PM MT, Dec 13, 2026. Code: branch `agent/escape-build`, head `e5c570da1`, one commit on round 4's `4641c9f1a`. Nothing here is a score: a reader scores. Nothing here is landed.

## Why

The lead's ruling by the deputy's note n4806 (5:00 PM MT), a fresh reader's words on round 4 in the 1280 x 720 panel of escape.test, tick 900: 1. the centre fog column (x 490 to 830, y 150 to 530) "reads as a white sheet, not lit air"; 2. "black streaky blobs on the floor" (x 480 to 1000, y 560 to 720); 3. the upper-right shaft's "hard straight edge" (x 1150 to 1210, y 0 to 240), "it should fade softly". Also named: the left wall (x 0 to 200, y 100 to 520) very dark; a blown white patch on the floor (x 780 to 980, y 540 to 558).

## What was found, by code and by draws

- Drawn at 640x360 with the far shaft's air off, and with the near hole's air off (scratch numbers, not kept): the white sheet and the fan in it are the far shaft's light in the room's mist. The near hole gives only a faint grey column. The dark blobs on the water are the hanging roots mirrored against that sheet.
- The far shaft's rays and its light in the air are held by `tests/world/risen-air.test.ts` (rays the way in's; light at 7.9755 or over). The room's mist is the one number left that thins the sheet.
- The beam's share added up along each eye ray of the judged camera (even mist, nothing in the way): the gap's edge the reader names is the beam's lower near corner; its gaps are counted from where the middle of the light meets the opening, 0.3 m from that corner.

## What was done

`e5c570da1`: the hall's row of `inside.risenAirByArea` in `config/look.json`, numbers and their notes only. No code, no test, no kit line, no way-in number, no camera, no opening.

- `mistTimes` 4.0 to 2.0; `backTimes` 0.7 to 0.99; `softTimes` 0.25 to 0.6.
- Gap high in the right wall: a `split` of its own (one gap, `across` 0, 0.5, -0.866, `passM` 0.3, `softM` 0.35, no wander, no haze; the way in's is 1.1 m wide with a haze of 0.6 of the whole beam); an `airTint` 5.2, 4.6, 4.0; `tint` 5.2, 4.6, 4.0 to 2.9, 2.57, 2.24; `mistTimes` 1.6 to 2.79.
- Near hole in the roof: a `split` of its own (one gap across x, `passM` 0.9, `softM` 0.9).

## Measured

Preview, 1280x720, escape.test, tick 900, seed 1936, plain means of 0 to 255, round 4 then round 5:

- 1. Box x 490 to 830, y 150 to 530, red, green, blue: 135, 125, 108; 111, 100, 81. The column's core (x 620 to 700, y 330 to 500): 192, 185, 170; 155, 147, 130. The reader's warm measure of the picture: 127, 113, 99.
- 1. The cut at the floor line, mean of x 490 to 830 at rows 518, 530, 542: 163, 165, 100; 139, 160, 90. Not better.
- 2. Box x 480 to 1000, y 560 to 720: share darker than 0.4 of the box's middle value 4.3%; 0.5%.
- 3. Row 120, x 1164 to x 1194: 164 to 30; 116 to 15.
- Left wall, mean and share under 40: 24.9 and 96%; 32.0 and 76%. The approved picture scaled: 30.4 and 78%.
- Patch, share over 240 and mean: 31.3% and 199; 0% and 186.
- Whole frame 78.7; 78.7. Share under 40: 34.4%; 25.7%. Upper 15 parts in a hundred: 47.1; 51.1. Left and right tenth: 33.3 and 45.3; 40.9 and 50.7. The middle: 141.4; 109.7 (the approved picture 116.0).
- Tests: 68 files, 603 tests passed, one file at a time, before the commit; `tsc` rc 0; build rc 0.
- OTHER UNITS: roots.test and spider.test drawn at rough, 1360x765, at `e5c570da1` against main `8f77a8ff6`'s stills: 0 px differ of 1,040,400 each. The other eighteen views were not drawn again. Main `bd5306b05` is not merged and was not drawn.
- HOSTED: bytes added to `public/`: 0.
- Disk: 4,645 MB free after the last draw, read at 5:58 PM MT. The figure before the draws was not kept.
- The far shaft's light in the air, 8.0092 (the way in's 8.0558), and `uSoftM` 0.1 were read at 6:00 PM MT from the room's pass by a scratch copy of the test's own set-up, removed after; the tree is clean.

## What stands in the way, in numbers

- The column's core stays near white: the far shaft's air tint may not go warmer (each colour at or under the way in's, and the three together at 7.9755 or over: 8.0092 now).
- The cut at the floor line: the low mist is held at the way in's 0.003 a metre, and the mist is not mirrored in the water.
- The gap's opening edge is soft over 0.1 m for every shaft (`uSoftM`, held as on the way in); the gap softens the beam, not the opening.

## The stills

Four stills as PNG, each with its draw record (commit, clean, view, tick, tier), unedited; two plain pastes, nothing drawn on any. The key of a and b stands in the mail to the deputy.
