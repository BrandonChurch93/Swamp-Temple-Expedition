# The rising sheet's next faults (n4417, point 2): trials before the take

Room waters, Dec 12, 2:28 AM MT. Trial stills only, on scratch branches of my clone from the near foam's head
72fc91fd31ff2395fe47b5f14ac125876269d6db (not pushed). The take is not begun: it waits for the word that the near
foam is on main. Nothing is scored here.

## What was read (READ in src/world/pool.ts, nothing changed)

- (a) The small cells at the bottom edge, right of the middle: RECKONED by the picture's geometry to be the mirror of
  the right fall's spray drops (hero's; the same 0.57 to 0.63 of the width, and the bottom rows mirror the picture's
  row 0.53 where the spray stands), on a dark ground. Smaller foam patches (the near foam, 0.6 m to 0.15 m) uncover
  more of that mirror between them, which is why it is worse than in main.
- (b) The fine swirled lines: the mirror of thin upright streaks (the falls' own streaks, the lianas) bent round by
  the ripples. The sheet's one number there is `water.risen.rippleSlope`.
- (c) The straight hard line at the falls' feet: the feet stand at (-0.58, -18.30, half 0.75 m) and (0.58, -18.06,
  half 0.51 m), the picture's row 0.75. The foam there is whole already (foamCover01 0.4 + foamFoot01 0.6 = 1), and
  at that distance it is finer than the picture holds, so the sheet draws it as its even share: one flat tone on a
  flat plane, up to the line where the falls stand on it.

## Measured (MEASURED by code; out/work/lines.py at 640 across, phone.py at 390 across)

Boxes, as shares of the picture: near water 0.1 0.8 0.9 0.98; the blotch 0.55 0.9 0.68 0.99; the strip at the feet
0.1 0.76 0.9 0.8. "lined": the share of the slope that lies along one direction (1 is ruled lines); "turn": how
much that direction differs from place to place (0 is all one way).

| still | numbers changed from 72fc91fd3 | near lined / turn | blotch slope, dark<40, dark<25 | feet lined / turn | pale>140, luma, step down/across |
|---|---|---|---|---|---|
| main 7913246f1 | (main's foam: patch 0.6 m, cover 0.12, soft 0.3, colour 0.66, 0.56, 0.42) | 0.66 / 0.39 | 7.73, 18.2%, - | 0.92 / 0.01 | 6.7%, 76.5, 6.63/4.36 |
| 72fc91fd3 | none | 0.70 / 0.30 | 11.76, 18.9%, 7.1% | 0.93 / 0.01 | 4.1%, 83.3, 9.12/5.14 |
| t1 af8e83b56 | siltSoft01 0.6, rippleSlope 0.15, foamFoot01 1 | 0.65 / 0.44 | 9.97, 9.8%, 0.3% | 0.90 / 0.02 | 3.3%, 85.9, 7.98/5.34 |
| t2 703c0d7dc | siltSoft01 0.6, rippleSlope 0.55, foamFoot01 1 | 0.76 / 0.20 | 11.61, 17.6%, 9.8% | 0.94 / 0.01 | 4.1%, 83.7, 9.59/4.66 |
| t3 24754804a | rippleSlope 0.15, foamCover01 0.48 | 0.68 / 0.37 | 9.94, 10.5%, 1.2% | 0.91 / 0.02 | 2.4%, 88.1, 7.94/4.87 |
| t4 a00e1e5e3 | rippleSlope 0.08, foamCover01 0.48, foamPatchM 0.1 | 0.61 / 0.48 | 7.56, 3.7%, 0.0% | 0.90 / 0.03 | 0.5%, 87.6, 7.17/5.16 |
| t5 6cbca8750 | rippleSlope 0.15 | 0.65 / 0.44 | 10.32, 17.2%, 2.4% | 0.90 / 0.02 | 3.2%, 84.1, 8.27/5.51 |
| t6 6dbde431e | rippleSlope 0.2 | 0.67 / 0.37 | 10.80, 17.9%, 4.4% | 0.91 / 0.01 | 3.7%, 83.9, 8.59/5.34 |
| S13 (0.35 0.84 0.85 0.98; feet 0.3 0.72 0.9 0.8) | | 0.65 / 0.10 | | 0.63 / 0.52 | 26.5 to 30.0%, 115 to 118, 15.2/8.7 |

## What the trials say

- The blotch's dark places fall with both numbers together (the silt's light alone, at the ripple of 0.3, was not
  drawn; with a steeper ripple of 0.55 it left 17.6% dark): rippleSlope 0.3 to 0.15 takes
  the darkest (under 25) from 7.1% to 2.4%; the silt's light 0.35 to 0.6 on top of it takes the dark (under 40) from
  17.2% to 9.8% and the darkest to 0.3%. The cells themselves (the mirror of the drops) stay: they are not the
  sheet's.
- A steeper ripple (0.55) makes the lines run more one way (turn 0.20) and makes the rings round the dark place in
  the middle larger; a flatter one (0.15) leaves the mirror's upright streaks standing, wavering less.
- More foam (cover 0.48) joins into large blobs, and with a smaller patch (0.1 m) into one flat tone; and the pale
  share FALLS with it (4.1% to 2.4% and 0.5%): the pale places of the near water are the mirror of the falls, not
  the foam, which the hall's soft light leaves at a luma of about 100.
- foamFoot01 0.6 to 1 does nothing at the feet: the strip is 0.93 / 0.01 before and 0.90 / 0.02 after, against
  S13's 0.63 / 0.52.

## What the sheet's numbers do not reach

- (c): a splash or a boil stands over the water; the sheet is a plane, and its foam at the feet is whole and
  even. It would take the falls' spray (hero's) or a new line of the sheet (pool.ts, look's).
- The cells of (a) themselves, and the thin streaks of (b): they are the mirror of hero's pieces and of the lianas.
- The pale foam: the light (the mail of 2:07 AM).

## What each number also moves (to be named in the hand-in)

- rippleSlope 0.3 to 0.15 turns back, and past, the sheet's own step of 0.2 to 0.3 (batch 155): the whole sheet is
  calmer, in every room the flood stands in.
- siltSoft01 0.35 to 0.6 turns back half of the sheet's step of 0.8 to 0.35: the whole sheet's own tone is lighter
  (the near water's luma 83.3 to 85.9).
