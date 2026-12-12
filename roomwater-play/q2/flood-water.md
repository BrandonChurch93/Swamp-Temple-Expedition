# The rising sheet as water at phone size (the deputy's notes n4305, n4306, n4314)

Dec 11, 2026, Mountain Time. Builder of the room waters. No score here: the deputy looks and scores.

## The head

- Branch `agent/roomwater-flood-water`, head `79323ebae723adb80e1129877e64adbe3b7fd811`, pushed; four commits on main
  `169445e4176e8b2fbf8e762c7268bc66493812f5` (three trials and the numbers that stay), no merge needed yet.
- One file: `config/look.json`, 18 lines, all in my block `water.risen` (granted by n4237): nine numbers and their
  nine notes. No line of `src/`, no test line, no line of `src/world/pool.ts`.
- The notes keep "The build's starting number" (tests/world/look.test.ts holds every note to it) and add "set again
  the same day (the deputy's note n4305: the sheet is to read as water at phone size)".

## The numbers (STATED: the file)

| key | main | this head | what it does |
| --- | --- | --- | --- |
| siltColour | 0.33, 0.23, 0.13 | 0.22, 0.15, 0.09 | the silt's colour: darker |
| siltSoft01 | 0.8 | 0.35 | share of the room's even light the silt gives back: under half |
| siltSun01 | 0.6 | 0.6 | (kept: a shaft still lights the mud up) |
| sightOverM | 0.5 | 0.15 | the floor is lost sooner under the mud |
| seeIntoM | 0.25 | 0.25 | (kept) |
| rippleSlope | 0.2 | 0.3 | steeper small ripples: more faces turn to the mirror |
| runTo, runMps | 0, 1; 1.2 | the same | (kept) |
| foamColour | 0.62, 0.5, 0.36 | 0.66, 0.56, 0.42 | a little paler |
| foamCover01 | 0.22 | 0.12 | less foam on open water |
| foamPatchM | 0.9 | 0.6 | narrower patches |
| foamStretch | 4 | 6 | longer along the run |
| foamSoft01 | 0.45 | 0.3 | crisper rims |
| foamSideM, foamSide01, foamFootM, foamFoot01, foamDeepM | 0.7, 0.4, 1.6, 0.6, 0.15 | the same | (kept) |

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

All stills 1280 by 720, tier preview, clean tree (0 changed files at each draw's start and end).

| still | head | sha256 |
| --- | --- | --- |
| frame 17,700 of the whole take, before | main 169445e41 | fc678392a7a64c224530bc98da027ce94649a0ae85700dbdea5c21b0502543ff |
| frame 17,700, after | 79323ebae | 88b25a6ef4031ac02b8c165d51f99e0b22c0975d87134616f34e84f4ab5ed692 |
| escape.test tick 900, before | main 169445e41 | 26123de6a04450fcc1541d900aac4b389dbc1346acb231c19dcd2aa947947d5c |
| escape.test tick 900, after | 79323ebae | 50c7805f52367caa69e1226ba2c723680e4cc780c2d2e676b23afbf666d3f7a6 |

The two befores have the same bytes as the stills held before (frame 17,700 at 7c345c1e0; escape.test at
2e155f0f8): main moved, these pictures did not.

Mean colour and the spread of luma (standard deviation, 0 to 255) in three boxes, by `out/work/q2/tone.py`
(shares of the picture: x0 y0 x1 y1):

| box | before | after |
| --- | --- | --- |
| frame 17,700, near water (0.1 0.55 0.65 0.9) | 100, 73, 41; luma 76.5; spread 13.5 | 61, 42, 22; luma 44.6; spread 12.3 |
| frame 17,700, far water (0.3 0.42 0.95 0.52) | 73, 59, 39; luma 60.3; spread 24.5 | 45, 36, 25; luma 37.0; spread 17.4 |
| escape.test, near sheet (0.3 0.85 0.7 0.98) | 101, 75, 42; luma 78.3; spread 11.6 | 89, 67, 41; luma 70.0; spread 14.5 |

Read with care: the spread in frame 17,700 fell because the pale foam covers less; it says nothing alone of
whether the ripples can be told.

Tests at 79323ebae: `NO_COLOR=1 npx vitest run src/scenes/escape tests/scenes tests/world src/world
src/core/draw.test.ts src/core/particles.test.ts`: 74 of 74 files, 676 of 676 cases. `npx tsc --noEmit -p .`: 0.
`dist` holds one world file.

## The trials (each a commit on the branch, each drawn from a clean tree)

| head | numbers | drawn |
| --- | --- | --- |
| 819a05e05 | silt 0.26, 0.17, 0.09; soft 0.4; slope 0.14; foam as this head | both views |
| c6bbe8282 | silt 0.22, 0.15, 0.09; soft 0.35; slope 0.26 | frame 17,700 only |
| c1d858363 | slope 0.34 | both views |
| 79323ebae | slope 0.3; sightOverM 0.15; the notes | both views |

A lower slope (0.14) gave a calmer far mirror and a flat near sheet; a steeper one gave the dark faces back.

## What I see (no score)

- Frame 17,700 at 640 by 360: dark brown water; dark curved faces of ripples in the middle and far part that
  mirror the walls; pale streaks of foam drawn out along the run. The near third is still an even brown with
  little to tell it by: the mirror's share by angle is low there (look's numbers), and the silt's light is flat.
- escape.test at 640 by 360: the paving no longer shows through the near sheet; a brown sheet with wavering bands
  that mirror the falls.

## What it does not reach

- A shine of the light, and any mirror near the eye: look's (fresnelFloor01, fresnelPower, a glint line in
  src/world/pool.ts).
- The puddle of the heart wears the flood's look uncovered at escape ticks 58 to 138 (MEASURED earlier, see
  puddle-and-specks.md): it takes these darker numbers there too. Not drawn. Its mend is stopped by the lead
  (n4314).
- The flooded room's judged still (flooded.test, tick 0) has no rising water: unchanged by this.

## Where the stills lie (git-ignored, on the work disk)

`/home/user/workspace/escape-record/out/work/q2/handin/`:
`flooded-frame-17700-before-main-169445e41.png`, `flooded-frame-17700-after-flood-79323ebae.png`,
`escape.test-before-main-169445e41.png`, `escape.test-after-flood-79323ebae.png`.
Side by sides at 640 by 360 a picture, unmarked: `out/work/q2/w-t4/pair-flooded-frame-17700.png`,
`out/work/q2/w-t4/pair-escape.test.png`.

## The order of things

The stills of 79323ebae were drawn 10:18 to 10:24 PM on that commit with a clean tree; the push of the same commit
followed the tests (10:28 PM, by the reflog). Disk: 3,167 MB free before the trials, 3,144 MB after.

## After the merge of main 03d3dd398 (the deputy's note n4321) — the hand-in is HELD for one more trial

- Main `03d3dd3984f18080666de7a357da98402ec693e2` merged into the branch (merge, no rebase): head
  `3d04a713fa9e4b212596d396c4fb4f6496f107f3`, pushed. Against main the branch still differs by 18 lines of
  `config/look.json` only.
- `npm run parts`: exit 0, "Written: parts/PARTS.json (unchanged)". `npm run parts -- --check`: exit 0, "The
  register on disk reads as the lists give it."
- Tests at 3d04a713f (the same list): 74 of 74 files, 676 of 676 cases. `npx tsc --noEmit -p .`: 0.
- Stills drawn again, clean tree, each from its pushed head:

| still | head | sha256 |
| --- | --- | --- |
| frame 17,700, before | main 03d3dd398 | d25f0d2fe836af8c3bde582a62c5bb35955ec5e2bf5a02f1e1d36d5d1b9a5834 |
| frame 17,700, after | 3d04a713f | da96d044435b92611eed1982cba4beab488723c53f50f368d3c2967ff84c20de |
| escape.test tick 900, before | main 03d3dd398 | 53a337763857a37970ed3a0c2e6a0ff03b19ab2fe19a24015c6f4804e7885f6d |
| escape.test tick 900, after | 3d04a713f | d71b4b4b28881eab6ad30d8d65ec857e779a2fbb4cb63535a7c302bda9b1b417 |

| box | before (main 03d3dd398) | after (3d04a713f) |
| --- | --- | --- |
| frame 17,700, near water | 100, 73, 41; luma 76.5; spread 13.5 | 61, 42, 22; luma 44.6; spread 12.3 |
| frame 17,700, far water | 73, 59, 39; luma 60.3; spread 24.5 | 45, 36, 25; luma 37.0; spread 17.4 |
| escape.test, near sheet | 97, 76, 48; luma 78.3; spread 1.7 | 99, 82, 55; luma 83.4; spread 2.7 |

### The finding (MEASURED; the cause RECKONED from the code), and it is mine

The near sheet in `escape.test` is one even pale foam since batch 145 (the torrents' numbers, my own):

| still of escape.test | near sheet box (0.3 0.85 0.7 0.98): luma spread |
| --- | --- |
| main 2e155f0f8 (before the torrents' numbers) | 11.6 |
| e697b4cf7 (torrents, second numbers) | 2.4 |
| 5bb09fc38 (torrents, third numbers: landed as batch 145) | 1.7 |
| main 03d3dd398 | 1.7 |
| 79323ebae (flood numbers on the old main: before batch 145) | 14.5 |
| 3d04a713f (flood numbers with main merged) | 2.7 |

- Cause, RECKONED: the sheet's foam stands round each place where water that flies comes down
  (src/world/pool.ts, `feetOf`). The torrents' numbers moved those places from 1.55 m to 0.58 m of the hall's
  middle line. A foot's half width is half the longer side of the source's box of birth, and that side is the
  lip's length along the hall; the foam round it is `foamFoot01` (0.6) of cover out to `foamFootM` (1.6 m) past
  that half width, and down the run the whole reach is `foamStretch` times as long. So the foam of the feet lies
  over all of the near sheet, and the mirror and the ripples are under it.
- What I failed in: the detail of the torrents' hand-in said the places moved ("the sheet changes too"); it did
  not say what that does to the picture, and my hand-in's words did not name it.
- What reaches it, by my numbers: `foamFoot01` and `foamFootM` of `water.risen`. One more trial, then both
  stills again. It needs the tree, which the measured run of n4323 holds until about 4:00 AM MT (RECKONED).
- Not reached by a number: that a foot is taken as round and as wide as the lip is long. That is a line of
  `feetOf` in src/world/pool.ts (written by me in batch 140; the file is look's).

Stills by head: `escape-record/out/work/q2/handin/` (`…-before-main-03d3dd398.png`, `…-after-flood-3d04a713f.png`
for both views); pairs at 640 by 360: `out/work/q2/w-m-after/pair-flooded-frame-17700.png`,
`out/work/q2/w-m-after/pair-escape.test.png`.
