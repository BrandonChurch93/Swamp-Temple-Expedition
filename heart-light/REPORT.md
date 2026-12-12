# The heart's light: one try (the deputy's note n4585, Dec 12, 2026)

Written by the heart light builder. Times are Mountain Time. A number here is a measure, not a score; no builder scores its own unit.
Which side of a pair is the try is not written on this branch: the deputy was told alone.

## First: the try is not shown to be inside its bounds

1. The brief's bound is that nothing outside the heart draws differently. Counted at rough, five of eight other views still differ from main after the mend (flooded.test 2,480 pixels of 1,040,400, escape.walker 450, escape.test 122, logrun.test 53, roots.test 45; three views 0).
2. Why: a shaft's cone has no end, casts no shadow and is not held to its room (src/world/inside.ts makes it a spot light with no reach; src/world/pool.ts is built with every room's shafts). On main the heart's shaft falls steeply and ends on the heart's own floor; the try's shaft is low, as S12's light is, and passes over the rooms beyond.
3. Holding a shaft to its room is code, and code is outside this try. It was not widened; the try waits on its branch as it stands. What the remaining pixels are was not traced to its end: not checked.

## Head

- The try: branch `agent/heart-light-try`, head `f0c2d3bc077461603742b46782584f7c6beef727`, cut from main `8b1ba72c31efe30036ff50287d7ea91304e948f3`. Two commits, one file: `config/look.json`.
  - `41659d3fb` (pushed 10:41 AM MT): the try.
  - `f0c2d3bc0` (pushed 11:58 AM MT): the same try mended on its own count: the shaft's light on the stone set to next to nothing, since that light passed the heart's walls (before the mend: flooded.test 306,222 pixels differing, roots.test 308,521, escape.test 325,194, escape.walker 247,703, logrun.test 33,085, sideroom.test 428).
- No code, no test, no model, no view, camera or state changed. No test was loosened or skipped.

## What changed, in ten lines

1. The finding: on main the heart's shaft fell steeply and to the left (`along` [-0.42, -0.9, -0.1]); in this narrow view (34.62 degrees high) its lit air stood left of the trunk and no ray was seen. S12's rays leave one point over the upper right, where the world's own low sun stands (world/layout.json, sun.on_arrival).
2. `inside.shaftAlongByFire["Open sky over the heart"].along` to [-0.33, -0.259, 0.908]: the sun's own way, turned about: low, from behind the wall at the upper right, toward the eyes.
3. `shaftFromMByFire` 12 to 13 m with the row's `spread01` 1: the glow thins down the shaft's way, bright by the wall's top, thin over the paving (at 29.5 m the lit air lay heaviest over the near paving, a yellow wash; 80 m was refused by the look's own case).
4. `shaftMistTimesByFire`: a new `airTint` [0.78, 0.64, 0.36] for the air alone, a pale gold; `times` 11 to 34. `shaftTintByFire` (the stone) [4.0, 3.1, 1.65] to [8e-10, 5.3e-10, 2.2e-10]: the low shaft lights the air and next to nothing on the stone (the mend; a row may not be 0 on all three).
5. `shaftSplitByFire`: `across` [1, 0, 0] to [1, -0.045, 0]; `everyM` 2.6 to 6.6; `passM` 0.85 to 1.6; `softM` 0.85 to 1.45; `crossEveryM` 6 to 10; `crossPassM` 1.8 to 5: one broad soft shaft right of the trunk, the idol clear of it.
6. `openSkyByArea["8"]`: `shaftHalfWidthM` 3.4 to 12 (the low light's middle passes high over the court); `sunGlow01` 0 to 0.35 (the sun's glow in the sky where the shaft comes from).
7. `openSkyByArea["8"]`: `horizonColour` [0.12, 0.16, 0.09] to [0.3, 0.29, 0.16], `zenithColour` [0.1, 0.13, 0.07] to [0.16, 0.18, 0.1], `mistSky01` 0.01 to 0.02, `crowns.colour` [0.05, 0.075, 0.045] to [0.11, 0.13, 0.075], `crowns.farPale01` 0.5 to 0.65: a paler, warmer sky.
8. Two rows were tried and withdrawn because a test refused them, and the tests were left as they are: `bounceTimesByArea["8"].times` 3.9 to 3.2 (tests/world/heart-way.test.ts holds 3.9 or over) and a new `lowMistTimesByArea["8"]` (tests/world/open-sky.test.ts proves the open room's low mist as it stands). So the shade is not deeper than on main and the low mist is as on main.
9. Every changed number carries a LOG line at the end of its own note; the new `airTint` has a note of its own.
10. What this try does not reach: S12's many thin rays (the look's own case holds two to four shafts over the light's width with soft gaps, and a shaft casts no shadow: one broad shaft); warm light on the walls (the stone has none of the shaft now); a sky with trees in haze (still pale and plain); deep shade.

## Reach, by code

The changed paths of `config/look.json` lie under six roots: `inside.openSkyByArea.8` and the rows `Open sky over the heart` of `shaftAlongByFire`, `shaftFromMByFire`, `shaftTintByFire`, `shaftMistTimesByFire`, `shaftSplitByFire`. world/layout.json carries the fire `Open sky over the heart` in area 8 (unit heart) and in no other. The rows' keys are the heart's; their reach in the picture is not the heart's alone, as the counts show.

Counted by code, rough tier, 1360 by 765, main `8b1ba72c3` against the try `f0c2d3bc0`, each view in its own state (pixels differing in any channel, of 1,040,400; the greatest difference of 255):

| view | pixels differing | greatest |
|---|---|---|
| flooded.test | 2,480 (0.238 %) | 70 |
| escape.walker | 450 (0.043 %) | 21 |
| escape.test | 122 (0.012 %) | 23 |
| logrun.test | 53 (0.005 %) | 17 |
| roots.test | 45 (0.004 %) | 11 |
| sideroom.test | 0 | 0 |
| gate.test | 0 | 0 |
| crossing.test | 0 | 0 |

No pixel of these views differs by 80 or more. heart.test itself: 956,423 pixels differing (91.9 %) at rough.

The stills are the same from draw to draw: main's heart.test drawn at 10:13 AM and at 11:47 AM differs in 0 pixels.

## The frame's cost, by the still tool's own line (view heart.test, software drawing, 4 processors, each drawn alone)

| tier, size, samples | main `8b1ba72c3` | the try | the try's head |
|---|---|---|---|
| film, 2720 by 1530, 16 | 1638.50 s | 1634.87 s | `41659d3fb` (before the mend; not drawn on `f0c2d3bc0`: not checked) |
| film, 1360 by 765, 16 | 468.38 s | 464.63 s | `f0c2d3bc0` |
| preview, 1280 by 720, 4 | not drawn: not checked | 104.30 s | `f0c2d3bc0` |
| rough, 1360 by 765, 1 | 34.50 s | 34.36 s | `f0c2d3bc0` |

Draw calls and triangles of the frame are the same on both (123 calls, 781,234 triangles at rough).

`npm run budget` (the heavy test scene) was not run: not checked.

## Measures of the frame (findings, not bars)

The measure once used (the share of the frame changed by 80 of 255 or more in any channel, main against the try), view heart.test on `f0c2d3bc0`: film 1360 by 765: 25.01 %; rough: 25.49 %. On `41659d3fb` at film 2720 by 1530: 25.81 %.

Mean grey of the frame (0 to 255), the share of pixels under 25, and the 5th, 50th and 95th hundredths, film tier, 1360 by 765 (S12 at its own 2720 by 1530):

| | mean | under 25 | 5 / 50 / 95 |
|---|---|---|---|
| S12 | 87.6 | 7.3 % | 20 / 78 / 196 |
| main | 79.0 | 5.3 % | 24 / 71 / 152 |
| the try | 77.1 | 4.5 % | 25 / 66 / 168 |

The try is not darker in its shade than main, and S12 is darker than both.

## Checks

- One at a time, on the tree of `f0c2d3bc0`, 11:57 AM MT: tests/world/open-sky, inside, air, spread, room-tint, surfaces, low-mist, by-place, heart-way, glow, index, room-roof, wet-floor (.test.ts): 13 files, 212 tests, all passed. `npx tsc --noEmit`: exit 0. `npm run build`: built.
- Not run, as briefed: the whole-world page test; tests/creatures/live-page.test.mjs was not touched.
- Not checked: any walk or take through the heart, the other tiers in the page, the hosted size, the tiers' budgets, the film tier at 2720 by 1530 on the mended head.

## Files here

- `heart.test-film-1360x765-pair.png`: main against the try (`f0c2d3bc0`), film tier, sides p1 and p2.
- `heart.test-rough-1360x765-pair.png`: the same at the rough tier, the same sides.
- `heart.test-film-1360x765-beside-S12.png`: the try (`f0c2d3bc0`, film) beside S12, S12 fitted to the still's height.
- `try-preview-1280.png`: the try (`f0c2d3bc0`) by the judged copy's own command (preview, 1280 by 720), unmarked (the deputy's note n4600). sha256 81e2c652cb6250a3a2ad3d167037845170502a871fce617f1ab0b335511d336b.
- `earlier-head-41659d3fb-film-2720x1530-pair.png` and `earlier-head-41659d3fb-film-2720x1530-beside-S12.png`: the film tier at the picture's own size, drawn before the mend (the same sides). The mended head differs from it at heart.test in 22 % of pixels at rough, 0.06 % of them by 80 or more: the stone's share of the shaft.

No line, number, cell or ruler is drawn on any picture; a side's name stands in the plain band under it.
