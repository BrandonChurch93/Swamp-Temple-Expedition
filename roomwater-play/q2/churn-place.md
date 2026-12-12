# Where the churn lies (the deputy's notes n4516 and n4517, Dec 12)

Branch `agent/roomwater-churn-place`, head **b84fb85b98b8f04bda57ec327ff57bda17908a59**, cut from main
d8275c99205ed87537e7d452236290b5787b2c80 (the mirror is in it), one commit. Main had not moved at the hand-in, so
nothing was merged and the parts were not run.

## What changed

`config/look.json`, block `water.risen` only (the risen water alone; seven lines):

| number | main | take | its note |
|---|---|---|---|
| foamCover01 | 0.4 | 0.15 | says from what, on whose note, why, and what it turns back |
| foamPatchM | 0.15 | 0.24 | the same; the standing case holds it under 0.254 m |
| foamFootM | 0.15 | 0.22 | the same; the standing case holds it under 0.236 m at foamStretch 2.5 |
| foamColour | 0.8, 0.72, 0.58 | the same | its note takes the card's numbers and nothing else |

No line of the sheets, no test file, no standing case, nothing of the flooded room's pool, none of the falls' files.
foamFoot01 stays at 0.6 (n4418).

**What it turns back, plainly:** foamCover01 went 0.12 to 0.4 this morning on n4389 and n4398 ("next to bare of foam"
at phone size). 0.15 is nearly where it stood. The note says so. foamPatchM went 0.6 to 0.15 on the same notes; 0.24
is still inside that case (four turns of the foam across the picture at half a metre).

## MEASURED: the foam's share by rows

Stills of escape.test, preview, 1280x720, drawn in the first clone. A place is foam where the still differs from a
twin of the same head without foam (foamCover01 0, foamFoot01 0, foamSide01 0, foamSoft01 0.001; local scratch
dbe147077, not pushed) in any channel by more than 8 of 255. Water's area x 0.1 to 0.9. Script: `churn-place/rows.py`.
S13's rows are its pale places (luma over 150) in four even bands of its own water (x 0.35 to 0.85).

| | far band (the feet) | | | nearest the eye | whole | largest piece |
|---|---|---|---|---|---|---|
| page's rows | 0.75-0.80 | 0.80-0.84 | 0.84-0.91 | 0.91-0.98 | 0.75-0.98 | |
| main d8275c992 | 75.1% | 39.0% | 37.5% | 36.4% | 45.6% | 33,002 places, 43% of the foam, 118 pieces |
| take b84fb85b9 | 47.0% | 4.3% | 1.5% | 4.2% | 12.7% | 17,073 places, 79% of the foam, 85 pieces |
| S13's rows | 0.840-0.875 | 0.875-0.910 | 0.910-0.945 | 0.945-0.980 | | |
| S13 | 46.1% | 39.4% | 8.3% | 1.6% | 23.6% | 10,650 places, 70% of the pale, 174 pieces |

So: the near water is bare as S13's is (1.5 to 4.3% against 1.6 to 8.3%), the far band is as dense as S13's densest
(47.0 against 46.1), and the churn is one piece (79% against 70%).

**What it does not reach: "about a quarter of the water".** The take's churn is 12.7% of the water's area in the
picture, S13's 23.6%. Two reasons, both outside this block's numbers:

1. The page's eye stands 8 cm over the water (READ: camera y 0.275, water 0.197). Everything from 1 m before the eye
   to the falls' feet at 3.2 m lies in rows 0.75 to 0.80, a fifth of the water's rows. S13's eye stands higher: its
   churn band is half of its water's rows.
2. The standing case of tests/world/risen-water.test.ts holds each foot's foam to end 0.75 m up the run from the
   camera (row 0.827 of the picture) and the band before the camera free of what a foot adds. At foamFootM 0.22 the
   left foot's foam ends 0.79 m before the camera. So the second band (rows 0.80 to 0.84) cannot fill.

In plan (RECKONED from the sheet's sums, not measured): the left foot's foam runs 2.4 m of the 3.2 m between the
foot and the eye.

## MEASURED: the four numbers of n4505 (churn.py, rows 0.80 to 0.98, luma over 150)

| | pale | middle piece | run | sheet's mean | darkest tenth |
|---|---|---|---|---|---|
| S13 | 23.6% | 10,650 | 13.8 | 118.5 | 43.1 |
| within a quarter | 17.7-29.5 | 7,990-13,310 | 10.4-17.3 | 88.9-148.1 | 32.3-53.9 |
| main d8275c992 | 4.0% | 514 | 10.9 | 93.9 | 55.2 |
| take b84fb85b9 | 6.3% | 1,054 | 13.4 | 90.5 | 50.3 |

Run, mean and darkest tenth are within; pale and piece are not: the foam is not pale by S13's bound (the card,
below), and the pale places counted here are the mirror's bright bands.

## MEASURED: the card (n4517 point 1)

A matte card of 0.9 (roughness 1, no metal) 5 mm over the water at each foot the sheet knows (two at the view's
state), as wide as the foot; working tree only, in no commit; `churn-place/card.py` reads it.

| | places | luma mean | middle | brightest tenth | darkest tenth | over 150 | main's foam there |
|---|---|---|---|---|---|---|---|
| left foot | 1,527 | 134.7 | 136.6 | 154.1 | 109.6 | 12.2% | 110.0 |
| right foot | 978 | 168.6 | 153.6 | 249.9 | 136.0 | 68.4% | 140.3 |

The falls' spray and the mist are drawn over the card, so each number is the place in the picture.

## Trials before the take (main 65dcc1e81, before the mirror; local scratch, not pushed)

| trial | numbers | rows 0.75-0.80 | 0.80-0.84 | 0.84-0.91 | 0.91-0.98 | whole | largest piece |
|---|---|---|---|---|---|---|---|
| main | | 74.9% | 42.0% | 40.5% | 39.7% | 48.0% | 33,067 (41%) |
| d1 | cover 0.2, patch 0.24, footM 0.22 | 52.6% | 9.4% | 5.8% | 10.6% | 18.0% | 18,757 (61%) |
| d2 | cover 0.12, patch 0.24, footM 0.22 | 45.4% | 2.5% | 1.1% | 2.1% | 11.2% | 16,529 (86%) |

0.15 was chosen between them for a near water inside S13's 1.6 to 8.3%. A third trial (foamStretch 3, foamFootM 0.05)
was not drawn: I stopped the job for the card.

## Tests

The deputy's list on b84fb85b9 (src/scenes/escape, tests/scenes, tests/world, src/world, src/core/draw.test.ts,
src/core/particles.test.ts): 82 files, 724 cases, all green, 330 s; tsc rc 0, no line. No test file touched. The
head touches none of walk, creatures, config/showcase.json, the engine, the layout or the colliders, so
person-coarse was not run.

## Pictures (unmarked, 640 wide each half)

- `churn-place/main-beside-take.png`: main d8275c992 beside the take b84fb85b9.
- `churn-place/take-beside-s13.png`: the take beside S13.
- Stills' sha256, first 16: main c85f31bdb07d94c3, take fceb4a00030d3e46, twin f3b108ca034827e1.
