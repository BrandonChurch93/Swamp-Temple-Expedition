# The rising sheet as water at phone size (the deputy's notes n4305, n4306, n4314, n4369)

Dec 12, 2026, Mountain Time (written 12:18 AM). Builder of the room waters. No score here: the deputy looks and
scores.

## The head

- Branch `agent/roomwater-flood-water`, head `129023541f56613d74e500ffc749a8a8d332f43c`, pushed. On it: three
  trials and the numbers (819a05e05, c6bbe8282, c1d858363, 79323ebae), the merge of main 03d3dd398 (3d04a713f),
  the merge of main `06aac2f4fb7f854fa1ff03b2c6b834c5d4ced9f9` (ece41a0bc; no conflict; it brings the feet's foam
  of batch 151), and foamStretch back from 6 to 4 with main's note (129023541). Merges, no rebase.
- Against main 06aac2f4f one file differs: `config/look.json`, 32 lines (16 out, 16 in), all in my block
  `water.risen` (granted by n4237): eight numbers and their eight notes. No line of `src/`, no test line, no line
  of `src/world/pool.ts`.
- The notes keep "The build's starting number" (tests/world/look.test.ts holds every note to it) and add "set
  again the same day (the deputy's note n4305: the sheet is to read as water at phone size)".
- No kit sentence is bent; no test is touched.
- After the merge: `npm run parts`: exit 0, "parts: 2 stand-in, 344 built, 0 fallback, 2 ended; 0 unit(s) wait for
  their folder. Written: parts/PARTS.json (unchanged)". `npm run parts -- --check`: exit 0, "The register on
  disk reads as the lists give it."

## The numbers (STATED: the file)

| key | main 06aac2f4f | this head | what it does |
| --- | --- | --- | --- |
| siltColour | 0.33, 0.23, 0.13 | 0.22, 0.15, 0.09 | the silt's colour: darker |
| siltSoft01 | 0.8 | 0.35 | share of the room's even light the silt gives back: under half |
| sightOverM | 0.5 | 0.15 | the floor is lost sooner under the mud |
| rippleSlope | 0.2 | 0.3 | steeper small ripples: more faces turn to the mirror |
| foamColour | 0.62, 0.5, 0.36 | 0.66, 0.56, 0.42 | a little paler |
| foamCover01 | 0.22 | 0.12 | less foam on open water |
| foamPatchM | 0.9 | 0.6 | narrower patches |
| foamSoft01 | 0.45 | 0.3 | crisper rims |
| siltSun01, seeIntoM, runTo, runMps, foamStretch, foamSideM, foamSide01, foamFootM, foamFoot01, foamDeepM | 0.6, 0.25, (0, 1), 1.2, 4, 0.7, 0.4, 0.15, 0.6, 0.15 | the same | (kept) |

foamStretch stood at 6 on this branch until 129023541. With 6 the full foam of each foot trails half as far
again down the run: by the sheet's own lines the near sheet of the view escape.test is covered 0.64 on the mean,
and the case landed in batch 151 is red on it. With 4 it is 0.25 (foamCover01 0.12 and what the feet add), and
the case is green.

## Why these (STATED from the lines of src/world/pool.ts, read not changed)

- The top shows `mirror x share-by-angle + silt x light x (1 - share-by-angle) x (1 - what shows of the bed)`.
  On main the flood's silt gave back 0.33 x 0.8 of the room's even light where a room's still water gives back
  0.19 x 0.3: over four times as bright, so the mirror drowned in it and the sheet read as a pale tan floor.
- The silt's light is not shaped by the ripples: only the mirror's share is. So "darker in the troughs" is reached
  only through the mirror: a ripple's face that leans away from the eye mirrors the dark walls. Steeper ripples
  give more such faces; a darker silt lets them be told.
- No shine of the light stands on the top (no such line in the sheet's code): a glint is look's line. It waits
  (n4314).
- The streaks: the foam and the small ripples are read at the place the water has come from (`uRun`), so they go
  with the run at 1.2 m a second. A still cannot show it.

## MEASURED

All stills 1280 by 720, tier preview, drawn in my first clone, detached at each head with a clean tree, its own
`dist` built in place (exit 0 twice); the `dist` of `escape-record` (the ended run's) was not written.

| still | head | sha256 |
| --- | --- | --- |
| frame 17,700 of the whole take, before | main 06aac2f4f | d25f0d2fe836af8c3bde582a62c5bb35955ec5e2bf5a02f1e1d36d5d1b9a5834 |
| frame 17,700, after | 129023541 | 72c73494da3ea2062f6513a74c2ce34c84e8901c4a6a34d6b53690fe31e6682a |
| escape.test tick 900, before | main 06aac2f4f | 2ff25c0a3f828a644c183551d3ef9463d0fdbc95c75882fdf1f2da9c7e3b61a8 |
| escape.test tick 900, after | 129023541 | feb986f60e92f3e9c4e919289292a45f7b4032c816b0a72cdc0836c376627af3 |

Frame 17,700 at main has the bytes it had at main 03d3dd398.

Mean colour and the spread of luma (standard deviation, 0 to 255) in four boxes, by `out/work/q2/tone.py`
(shares of the picture: x0 y0 x1 y1):

| box | main 06aac2f4f | 129023541 |
| --- | --- | --- |
| frame 17,700, near water (0.1 0.55 0.65 0.9) | 100, 73, 41; luma 76.5; spread 13.5 | 61, 43, 23; luma 45.2; spread 13.7 |
| frame 17,700, far water (0.3 0.42 0.95 0.52) | 73, 59, 39; luma 60.3; spread 24.5 | 45, 36, 25; luma 37.4; spread 18.2 |
| escape.test, near sheet (0.3 0.85 0.7 0.98) | 109, 80, 44; luma 83.7; spread 20.1 | 91, 64, 36; luma 68.1; spread 24.4 |
| escape.test, the whole sheet (0 0.76 1 1) | 107, 81, 49; luma 84.6; spread 23.6 | 98, 75, 47; luma 77.7; spread 30.3 |

Read with care: the spread in the far water of frame 17,700 fell because the pale foam covers less; it says
nothing alone of whether the ripples can be told.

The pictures, beside this file in `flood-water/`, each 1280 by 360 by code (PIL), two stills scaled to 640 by 360
and set side by side, nothing drawn on them:

- `escape.test-before-main-06aac2f4f-beside-after-129023541.png` (457,415 bytes, sha256 begins 0cf008cea9d9e011)
- `escape.test-after-129023541-beside-S13.png` (772,847 bytes, sha256 begins ff3d1a09e4d8a96e)
- `frame-17700-before-main-06aac2f4f-beside-after-129023541.png` (325,074 bytes, sha256 begins 4c470ea6f56b21ba)

Tests at 129023541: `NO_COLOR=1 npx vitest run src/scenes/escape tests/scenes tests/world src/world
src/core/draw.test.ts src/core/particles.test.ts --reporter=default`: 74 of 74 files, 677 of 677 cases, 207 s,
exit 0. `npx tsc --noEmit -p .`: exit 0. tests/core was not run; the gate was not run.

Free space: work disk 2,982 MB before the draws, 2,959 MB after; memory disk 3,593 MB before and after.

## The trials (each a commit on the branch, each drawn from a clean tree)

| head | numbers | drawn |
| --- | --- | --- |
| 819a05e05 | silt 0.26, 0.17, 0.09; soft 0.4; slope 0.14; foam as this head | both views |
| c6bbe8282 | silt 0.22, 0.15, 0.09; soft 0.35; slope 0.26 | frame 17,700 only |
| c1d858363 | slope 0.34 | both views |
| 79323ebae | slope 0.3; sightOverM 0.15; the notes | both views |
| 3d04a713f | the same, on main 03d3dd398 | both views |
| 129023541 | the same with foamStretch 4 and the feet's foam of batch 151, on main 06aac2f4f | both views |

A lower slope (0.14) gave a calmer far mirror and a flat near sheet; a steeper one gave the dark faces back.

## What I see (no score)

- escape.test at 640 by 360, beside main: a darker, redder brown; the paving shows through less; the dark faces
  of the ripples that mirror the walls and the pale bands that mirror the falls are stronger; the foam's patches
  are narrower. The left foot's trail of foam still runs to the lower left (the next mend, n4369 point 2).
- Frame 17,700 at 640 by 360: dark brown water where main has a pale tan floor; dark curved faces of ripples in
  the middle and far part that mirror the walls; pale streaks of foam drawn out along the run. The nearest part
  is still an even brown with little to tell it by: the mirror's share by angle is low there (look's numbers),
  and the silt's light is flat.
- Beside S13: S13's water near the camera is darker still, wet and glinting, with white only at the feet of the
  falls. The sheet has no glint.

## What it does not reach

- A shine of the light, and any mirror near the eye: look's (fresnelFloor01, fresnelPower, a glint line in
  src/world/pool.ts). It waits (n4314).
- The feet's trails (3 m and 2 m at foamStretch 4): the next mend (n4369, point 2).
- The puddle of the heart wears the flood's look uncovered at escape ticks 58 to 138 (MEASURED earlier, see
  puddle-and-specks.md): it takes these darker numbers there too. Not drawn. Its mend is stopped by the lead
  (n4314).
- The flooded room's judged still (flooded.test, tick 0) has no rising water: unchanged by this.
- The streaks move with the run at 1.2 m a second; a still cannot show it, and no clip was drawn.

## Earlier states of this file

The trials' stills and the finding of the feet's foam (now mended on main, batch 151: `feet-foam.md`) stand in
this file as it was at 79e4fb801 of this branch.
