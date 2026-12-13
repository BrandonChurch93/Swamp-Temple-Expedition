# The Escape, round 4: light and air only

Builder: escape_light_builder. Round: 5:26 PM to 5:58 PM MT, Dec 12, 2026. Code: branch `agent/escape-build`, head `4641c9f1a`, two commits on round 3's `b1ed019d6`. Nothing here is a score: a reader scores. Nothing here is landed.

## Why

The lead's ruling by the deputy's note n4727 (5:26 PM MT): "light and air only, 2a, weightiest first: darkness at the edges and on the ceiling, warm backlit haze, a source for the light from above with broad slanting warm shafts, mist at the far end's foot." Its reader: "Air: essentially none."

## What was done

- `b1619aed2`: the guard of the hall's far end with the water risen (the lead's ruling by n4749), an added case of `tests/world/risen-air.test.ts`, and the far shaft's `mistTimes` 1.19 to 1.198. Far shaft's light in the air, risen: 8.0092; the way in's (main's) 8.0558; floor 7.9755. Red on round 3's row (7.9557).
- `4641c9f1a`: the hall's row of `inside.risenAirByArea` in `config/look.json`, numbers and their notes only:
  - `mistTimes` 1.0 to 4.0 (the room's thin mist: 0.01 a metre to 0.04).
  - `softTimes` 0.95 to 0.25 (the daylight thrown back on what the eye sees).
  - `backTimes` 0.99 to 0.7, `backTint` 1.0, 0.98, 0.94 to 1.0, 0.86, 0.66 (the mist's own glow between the shafts).
  - Near hole in the roof, `tint` 0.84, 0.92, 1.05 to 0.84, 0.89, 0.99.
  - Gap high in the right wall, `tint` 5.2, 4.75, 4.15 to 5.2, 4.6, 4.0; `mistTimes` 2.59 to 1.6.
- No code, no standing test line, no way-in number, no camera, no opening, no light without a source: the three shafts are the hall's three of the layout.

## What stands in the way, in numbers

1. WARM SHAFTS. `tests/world/risen-air.test.ts`, the case "holds the hall's roof daylight weaker and paler than on the way in", holds every shaft's light in the air nearer white than on the way in (the share its weakest colour lacks of its strongest). For the near hole that is 0.157 at most. A warm column was drawn in a trial (`tint` 0.84, 0.72, 0.52): it stands at 0.554 and fails that line. Kept: 0.151. For the gap: 0.2308 on the stone against the way in's 0.2321.
2. SLANTING SHAFTS. The same file, the case at line 95, holds every shaft's place and way (`uFrom`, `uAlong`) as on the way in. The near hole's light falls straight down (`inside.shaftAlong` 0, -1, 0); the gap's slants (-0.603, -0.737, 0.306). So the column at the centre is upright.
3. MIST AT THE FOOT. The case named in 1 holds the low mist no thicker than on the way in: `lowMistPerM` 0.015 times 0.2, that is 0.003 a metre in the lowest 0.5 m. Not moved.

## Measured

- `tests/world/risen-air.test.ts` 11 passed; `look.test.ts` 8; `inside.test.ts` 19; `tsc` rc 0; build rc 0. The other test files were not run again this round.
- Preview, 1280x720, escape.test, tick 900, seed 1936, plain mean of the three colours, 0 to 255 (round 3, then round 4, then the approved picture scaled):
  - whole frame 89.8, 78.7, 84.8
  - share of the frame under 40: 18.0%, 34.4%, 23.9%
  - upper 15 parts in a hundred: 61.0, 47.1, 73.3
  - left tenth and right tenth: 50.3 and 62.0; 33.3 and 45.3; 17.3 and 38.5
  - the middle (two fifths to three fifths across, three tenths to seven tenths down): 98.2, 141.4, 116.0
- Round 4's still: pixelSha256 `eaafe807dab26acd0a825302ce8bb0f2a0b127fe494f2f73c66696e0c2d503a7`.
- OTHER UNITS: roots.test and spider.test drawn at rough, 1360x765, at the head against main `8f77a8ff6`'s: 0 px differ of 1,040,400 each. The other eighteen views were not drawn again this round; the row is read only while the hall's water has risen.
- HOSTED: bytes added to `public/`: 0.
- Disk: 4,696 MB free before the last draw; 4,694 MB after.
