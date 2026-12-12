# The blue-grey patches, the flat grey band and the hard line at the falls' feet (n4444 points 3 and 4, n4448 point 4)

Room waters, Dec 12, 3:40 AM MT. Measuring only: nothing built, nothing drawn, no branch touched. All by code on stills I
already had of the one view escape.test, 1280 by 720, each differing from main 0b1baf1ec in one number of water.risen:

| still | what differs from main |
|---|---|
| main2 | nothing (main 0b1baf1ec) |
| o1, o2 | siltSoft01 0.35 -> 0.6, -> 1 (the silt's even light alone) |
| pa, pale, pc | foamColour x1.5, x2.3, x3 (the foam's colour alone) |

A place of the sheet that the silt's light does not change shows no silt; one that the foam's colour does not change
shows no foam; what is left is the mirror (pool.ts, read only: `shown = refl * fres + silt...`, foam mixed over; the
mirror is not tinted by any number of water.risen).

READ, the eye: 0.275 m up, the water's top at 0.197: the eye is 7.8 cm over the sheet. So the far end of the sheet is
row 524 of 720, the falls' feet rows 539 to 544, a place 1 m off row 576: everything beyond 1 m lies in 52 rows.

## 1. The blue-grey patches (MEASURED)

Blue-grey = red less than 20 over blue, luma 15 to 200 (the sheet's brown has red 52 over blue: rgb 106, 83, 54).

- Where: 0.57% of the picture under row 0.76, in two groups: far left x 0.07 to 0.12, y 0.84 to 0.87 and far right
  x 0.86 to 0.93, y 0.825 to 0.85; on the water 0.7 to 0.9 m from the eye, at x -0.42 and x +0.55. In the boxes
  0.03 0.78 0.2 0.88 and 0.83 0.78 1.0 0.88 they are 3.5% and 6.2%. rgb 38 to 61, 39 to 63, 31 to 57 (grey, green a
  hair over red).
- What the sheet shows there: the MIRROR. siltSoft01 0.35 -> 1 moves them 0.0 to 0.3 luma (the rest of the sheet 4.3);
  foamColour x2.3 moves them 4 to 8 (the rest 22.6).
- Of what: the side walls' stone. The eye's ray turned over at the water's flat top lands at x 0.11 to 0.14, y 0.60 to
  0.61 (left) and x 0.85 to 0.90, y 0.61 to 0.62 (right): there, between the roots and the falls, a third of the wall
  boxes (0.03 0.5 0.2 0.7: 33.3%; 0.83 0.5 1.0 0.7: 34.6%) is the same grey, rgb 28, 28, 24.
- Whose: the stone of the walls and the light on it: the world's and look's. No number of water.risen colours the
  mirror. Mine could only cover it with foam at the sides (foamSideM, foamSide01); not proposed.

## 2. The flat grey band at the far edge (MEASURED)

- Where: left of the middle, x 0.05 to 0.45, rows 546 to 560 (y 0.758 to 0.778): rgb 112 to 116, 95, 66 to 68, luma 97;
  the spread of luma along a row is 6.6 to 8.4 there, against 18 to 36 on the falls' feet over it and 20 to 30 on the
  rippled sheet under it.
- What: FOAM, whole. foamColour x2.3 moves it 29 to 53 luma; siltSoft01 1 moves it 0.0 to 0.9.
- Why flat: round a fall's foot the cover is foamCover01 0.4 + foamFoot01 0.6 = 1: no patches, and foam mirrors nothing
  and has no ripple in its light. foamStretch 2.5 draws it 2.5 times as far down the run as the foot is wide.
  RECKONED from the numbers, and it meets the measure: the left foot (z -18.30, half 0.75) is whole foam down to
  z -16.43 = row 562, fading out at z -16.05 = row 577; the band ends at rows 560 to 562.
- Whose: mine (foamFoot01, foamStretch, foamFootM, foamCover01). n4418 point 4 says foamFoot01 stays.

## 3. The straight hard line where each fall meets the sheet (MEASURED)

- What draws it: the SHEET'S RIM, the flat top of the sheet cut by the fall's foot. The first row that the foam's
  colour changes (pc against main2, 4 rows in a row over 12 luma), column by column:
  - left fall, x 0.03 to 0.45: median row 548, tilted 21 rows over the span, 3.05 rows (rms) off a ruled line over 538
    columns. Over it (the foot; neither number changes it: 0 to 3 luma) rgb 118, 93, 62, luma 96; under it (the band
    of §2) rgb 114, 95, 66, luma 97. No step of light: the line is the ruled cut and the flat band under it.
  - right fall: the top row of a white strip, row 542, x 0.63 to 0.76, rows 542 to 556: 1,156 places over luma 245 in
    main2; 1,559 at foamColour x1.5, 1,863 at x2.3, 2,024 at x3, the same places each time: foam under the shaft's
    light, clipped to white. Over it the foot, luma 123 to 124.
  - between the falls, x 0.47 to 0.58: the sheet's far end, row 524, 0.87 rows off a ruled line.
- Does a number of mine soften it without touching the falls: the line itself, NO. The sheet is a flat plane; the
  ripples are in its light, not in its height, and no number of water.risen moves its rim. With the eye 7.8 cm over
  it, any cut 2.5 to 3 m off falls within rows 539 to 544.
- What mine can change is what lies under the line: the whole foam there (§2). RECKONED, not drawn: with less of it
  (foamFoot01 down, or foamStretch 1, which ends the whole foam at the rim) the patches, rings and mirror of the open
  sheet would run up to the line instead of the flat band, and the white strip would shrink. That changes the band,
  not the cut.

Helpers (git-ignored, first clone out/work): bluegrey.py, footline.py. Free MB: work 2,783, memory 3,593.
