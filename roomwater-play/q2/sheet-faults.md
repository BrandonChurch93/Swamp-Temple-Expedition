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

# The take (n4418, point 2), Dec 12, 2:48 AM MT

Branch `agent/roomwater-sheet-faults`, from main 0b1baf1ec424eef4c1cb5ad9ad8b0621ea4ae7fd (the near foam is batch
165 there). Head 80dc035a10622807ab7e43c700c7a10f4f671f48. Two commits, no merge:

- 880ae734f2c0724b452b737f5199b94c0f45fffe: one case, by addition, in `tests/world/risen-water.test.ts`: describe
  "the mirror on the risen water at the bottom edge of the view escape.test", case "is not thrown far by the
  ripples: where the water stands at the picture's bottom edge, a ripple of the block's slope along the line of
  sight shifts the mirror by under a fiftieth of the picture". Red on main's numbers: "AssertionError: expected
  0.02774524831764255 to be less than 0.02" at tests/world/risen-water.test.ts:463:19. No standing case touched.
- 80dc035a1: `config/look.json`, `water.risen.rippleSlope` 0.3 to 0.15 and `water.risen.siltSoft01` 0.35 to 0.6,
  those two numbers alone; each note keeps every sentence it had and has its reason appended.

## What the case holds, and what it does not

The sheet bends the mirror by the level part of its normal times `water.rippleBend` 0.1 over (1 + the way to the
eye times `water.bendFadePerM` 0.12). At the bottom edge of the view the water is 0.30 m from the eye, and a ripple
of slope 0.3 shifts the mirror by 0.0277 of the picture (20 of 720 rows); of slope 0.15 by 0.0143 (10 rows). The
case asks for under 0.02. It holds the ripples' part of the blotch (the darkest places, under a luma of 25, fell
with the slope alone on four trial stills: 9.8% at 0.55, 7.1% at 0.3, 4.4% at 0.2, 2.4% at 0.15). It does NOT hold
the silt's part (siltSoft01): no case draws a picture, and I found no sum that ties the silt's light to a share of
dark places. It also bounds the flood's ripple for this view: rippleSlope under about 0.21 from now on.

## Measured before and after (MEASURED; main 0b1baf1ec and the take, drawn afresh, 1280 by 720, preview tier)

| measure | main 0b1baf1ec | take 80dc035a1 | S13 |
|---|---|---|---|
| the blotch (0.55 0.9 0.68 0.99): dark under 25 | 7.1% | 0.3% | |
| the blotch: dark under 40 | 18.9% | 9.8% | |
| the blotch: slope, spread | 11.76, 27.5 | 9.97, 21.8 | |
| near water (0.1 0.8 0.9 0.98): lined / turn | 0.70 / 0.30 | 0.65 / 0.44 | 0.65 / 0.10 |
| near water at 390 across: luma, rgb, saturation | 83.3, 104 80 51, 0.53 | 85.9, 108 83 53, 0.53 | 115 to 118, -, 0.32 |
| near water at 390 across: pale over 140 | 4.1% | 3.3% | 26.5 to 30.0% |
| near water at 390 across: step down / across | 9.12 / 5.14 | 7.98 / 5.34 | 15.2 / 8.7 |
| the whole water (0 0.76 1 1) at 390 across: luma, pale over 140 | 85.6, 5.3% | 87.8, 4.9% | |
| the strip at the feet (0.1 0.76 0.9 0.8): lined / turn | 0.93 / 0.01 | 0.90 / 0.02 | 0.63 / 0.52 |

## What goes the wrong way (named plainly)

- The pale share of the near water falls, 4.1% to 3.3%, and its fine detail down the picture falls, 9.12 to 7.98:
  both further from S13. The calmer ripples throw less of the falls' pale mirror about.
- "turn" rises, 0.30 to 0.44, away from S13's 0.10: with calmer ripples the mirror's upright streaks stand beside
  the foam's level ones, so the lines run more ways than before. The swirls are fewer to my eye; the measure does
  not say so, and I do not score.
- The dark place in the middle of the near water stays (RECKONED, not traced: the mirror of a dark place over
  the far opening).

## What of batch 155 it turns back, in numbers

| | before batch 155 | batch 155 | the take |
|---|---|---|---|
| rippleSlope | 0.2 | 0.3 | 0.15 (past the old number: calmer than before 155) |
| siltSoft01 | 0.8 | 0.35 | 0.6 (5/9 of the way back) |
| siltColour, sightOverM (untouched) | 0.33 0.23 0.13; 0.5 | 0.22 0.15 0.09; 0.15 | as batch 155 |

MEASURED on the stills of that hand-in (06aac2f4f and 129023541, with the foam of that hour): batch 155 took the
near water's luma from 82.9 to 75.6, 7.3 down. The take lifts it 2.6 (83.3 to 85.9) and the whole water 2.2
(85.6 to 87.8); the colour stays brown (saturation 0.53 and 0.53). Every room the flood stands in takes both
numbers; only the hall was drawn.

## Tests

The list (src/scenes/escape tests/scenes tests/world src/world src/core/draw.test.ts src/core/particles.test.ts)
at 80dc035a1: 79 files of 79, 707 cases of 707, exit 0; `npx tsc --noEmit -p .` exit 0; risen-water.test.ts 13 of
13 (12 before). One test file touched: tests/world/risen-water.test.ts, by addition only. `npm run parts` not run:
no merge on this branch.

## Stills

`roomwater-play/q2/sheet-faults/escape.test-main-0b1baf1ec-beside-take-80dc035a1.png` (1280 by 360, main left) and
`escape.test-take-80dc035a1-beside-S13.png` (1280 by 360, the take left), both unmarked.

## Point 3 of n4418, read only (the take after this one)

The reader takes `foamColour` as any three finite numbers (look.ts, `triple`: no clamp), the pool sets the sheet's
tone from it as it stands, and the sheet does not clamp it. Two standing cases name it: that it has a note, and
that the sheet's tone equals it. Neither forbids a number over 1. But the key's own note calls it "the share of the
light on it that comes back" and names the bound of 0.9, 0.84, 0.72: a number over 1 bends that sentence.

Free MB at this hour: work 2826, memory 3593.
