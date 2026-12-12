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

---

# The second take (the deputy's note n4531, Dec 12, 7:55 AM MT)

The first take b84fb85b9 does not ride: a reviewer read it as a smooth mirror with no pale churn and main as broken
by pale matter and streaks that run toward the viewer.

Head **63780517dc6f0c3d61ea8b346cfb1ad504fd3521** on `agent/roomwater-churn-place`: the take
678b262b93212492dd667c0b5a2485e92b8408e5 (one commit on top of b84fb85b9) and a merge of main 1b9ffa497 on top
(batches 187 to 189; merged, not rebased). The merge leaves `config/look.json` the only file that differs from main.

## What changed (678b262b9, `water.risen` only, eight lines)

| number | b84fb85b9 | take 2 | why |
|---|---|---|---|
| foamCover01 | 0.15 | 0.2 | more of the open water carries foam |
| foamPatchM | 0.24 | 0.18 | narrower streaks, more of them |
| foamStretch | 2.5 | 3 | longer streaks down the run; a foot's foam trails farther toward the eye |
| foamFootM | 0.22 | 0.05 | with foamStretch 3 the left foot's foam ends 2.40 m down the run, 0.81 m from the camera |

**What it turns back, plainly:** foamStretch went 4 to 2.5 on n4369 because at 4 the left foot's foam ran past the
camera. 3 goes part of the way back; the standing case written for that fault still holds (0.81 m against 0.75).

## MEASURED: the foam's share by rows (same measure, same twin)

| | far band (the feet) | second | third | nearest the eye | whole | largest piece |
|---|---|---|---|---|---|---|
| main d8275c992 | 75.1% | 39.0% | 37.5% | 36.4% | 45.6% | 33,002 places, 43% of the foam |
| take 1 b84fb85b9 | 47.0% | 4.3% | 1.5% | 4.2% | 12.7% | 17,073, 79% |
| take 2 678b262b9 | 54.1% | 9.3% | 7.7% | 4.9% | 17.2% | 20,772, 71% |
| S13 | 46.1% | 39.4% | 8.3% | 1.6% | 23.6% | 10,650, 70% |
| within a quarter of S13 | 34.6-57.6 | 29.6-49.3 | 6.2-10.4 | 1.2-2.0 | 17.7-29.5 | |

Within a quarter: the far band and the third band. Not within: the second band (9.3 against 39.4), the nearest (4.9
against 1.6; it is bare beside main's 36.4), the whole by a hair (17.2 against 17.7).

The four of n4505 on take 2: pale 5.9%, middle piece 659, run 13.0, mean 90.9, darkest tenth 50.5.

## What stops the second band: an ask, nothing changed

The second band is the water 0.66 to 1.0 m before the eye. The open water's cover is one number for the whole sheet,
so only the foam round the falls' feet can make that band denser than the bands nearer the eye. The standing case

> tests/world/risen-water.test.ts, line 306: "keep their foam round themselves and leave the near sheet of the view
> escape.test its own tones ..."
> line 384: `expect(Math.max(...wide)).toBeLessThan(r.foamFoot01 / 10);` (from the camera to 0.75 m before it, half
> a metre to each side, no foot adds a tenth of what a foot adds)
> line 389: `expect(down - ends).toBeGreaterThan(0.75);` (each foot's foam ends over 0.75 m up the run from the camera)

holds the feet's foam out of all but the far edge of it. RECKONED from the sheet's own sums (`churn-place/casesim.py`;
cover 0.2, patch 0.18, foamStretch 3; the reckoning reads a few points under the still: 50.3 / 7.4 / 2.8 / 5.0 for
take 2 against 54.1 / 9.3 / 7.7 / 4.9 measured):

| foamFootM | by rows, far to near | the left foot's foam ends | the case |
|---|---|---|---|
| 0.05 (take 2) | 50.3 / 7.4 / 2.8 / 5.0 | 0.81 m before the camera | holds |
| 0.12 | 54.9 / 12.1 / 2.8 / 5.0 | 0.60 m | breaks, lines 384 and 389 |
| 0.2 | 61.0 / 23.1 / 3.1 / 5.0 | 0.36 m | breaks |
| 0.25 | 64.9 / 29.8 / 4.1 / 5.0 | 0.21 m | breaks |
| 0.3 | 68.2 / 36.4 / 5.7 / 5.0 | 0.06 m | breaks |

So the second band within a quarter of S13's needs the left foot's foam to end about 0.2 m before the camera or
nearer: both lines would have to give. The case was written on n4333 and n4369, when the feet's foam covered the
sheet before the camera from side to side in one even tone and its trail lay to the lower left of the still. That
is the lead's to rule; I changed nothing.

What the eye's height does not allow, whatever the case: S13's "middle distance" is, on the page, the water from 1 m
to the feet at 3.2 m, and at an eye 8 cm over the water all of it lies in rows 0.75 to 0.80.

## Tests and parts

- On 678b262b9: the deputy's list 82 files, 724 cases, green; tsc rc 0.
- After the merge of main: `npm run parts` rc 0 ("parts/PARTS.json (unchanged)"), `npm run parts -- --check` rc 0
  ("The register on disk reads as the lists give it.").
- On the merged head 63780517d: the deputy's list 82 files, 724 cases, green; tsc rc 0.
- No test file touched. The head touches none of walk, creatures, config/showcase.json, the engine, the layout or the
  colliders; person-coarse not run.

## Pictures (unmarked, 640 wide each half)

- `churn-place/main-beside-take2.png`: main d8275c992 beside take 2 (drawn on 678b262b9, before the merge). The
  still drawn again on the merged head 63780517d is the same file to the byte (MEASURED, cmp), so the merge of main
  1b9ffa497 moves nothing in this view of the take. Main's own still was drawn on d8275c992, not on 1b9ffa497: that
  the two mains draw alike here is RECKONED from this, not measured.
- `churn-place/take2-beside-s13.png`: take 2 beside S13.
