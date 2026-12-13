# The Landing's light: a try, for the lead's ruling

Written by the look builder, Dec 12, 2026 (times MT, from the clock). Nothing here is called passed or built: the
rows stay tries until a blind reading and the lead's ruling. Labels: MEASURED (read from a run or a file),
STATED (read in code or a note, not run), UNKNOWN (not known).

## What was asked

The helper's note n4729 (5:26 PM) and n4742 (5:37 PM): the Landing's light, the reader's b ("The right third
'blown out to flat white', no sun disc, no golden colour") and the warm light of d ("No warm light anywhere in
the builds."), on `agent/look-landing-light` cut from `agent/landing-quality` 3cba142f, the look's rows alone.

## The line

- Base: `agent/landing-quality` 3cba142f1a92cbe87a0deb9827f6e935cf7b905a.
- c8fcb396b766bd48ebc2d9faca92d2986845c717, step 1: code and numbers.
- 67966f8925a70d0a13b824dd4e00fd4a0bb4fc20, step 2: numbers.
- c42023c4a9f95d0a5bf073800b83cd6c7ce38967, step 3: numbers. The head handed in.
- Six files against the base, 148 lines in, 11 out: `config/look.json`, `src/world/index.ts`, `src/world/look.ts`,
  `src/world/outside.ts`, `tests/world/sun-tint.test.ts` (new), `tests/QUICK-SET.txt` (one sorted line for it).

## NAMED FOR THE LEAD: what a test proves

The new table tints the sun's share in the MIST only. The fog bank (the far bank the water mirrors and the
surroundings wear; `fogSunLight`) is not tinted, so at the Landing the bank is paler than the mist in front of it.
No standing case is changed: the source line the cases of `tests/world/by-place.test.ts` (lines 235, 290) and
`tests/world/outside.test.ts` (line 246) pin letter for letter stands as it stood, and the tint is one new line
after it. If the lead wants the bank tinted too, those cases would have to expect another line: that waits.

## Why a new table

MEASURED on the base's rows by count: the mist is the sun's light times the row's sunScatter plus the sky's light
times skyScatter times ambientTint. The one colour key the sun's share had by place, `sunPale01`, only goes toward
grey. The sun's own colour (1, 0.7, 0.42), twelve times over, through the tone curve comes out cream, and with the
base's numbers (sunScatter 0.8, skyScatter 0.52, ambientTint [1.5, 1.1, 0.7]) the right third reaches the curve's
top in all three channels: flat white. No number that stood could give gold there.

`fog.sunTintByArea` (optional; a place with no row is as it was): `tint`, three numbers of 0 or more that the sun's
colour in the mist is multiplied by, and `fromEdgeM`, the two depths over which the tint comes in from the place's
edge, as `fog.byArea` has them. One row: "1", the Landing. `fogSunTintAtOf` in `src/world/outside.ts` gives the
tint at the eyes; `outsideAtOf` gives what it gave.

## The numbers, row "1"

| Key | Base | Step 1 | Step 2 | Step 3 (head) |
|---|---|---|---|---|
| fog.byArea skyScatter | 0.52 | 0.3 | 0.34 | 0.36 |
| fog.byArea sunScatter | 0.8 | 0.4 | 0.55 | 0.7 |
| fog.byArea sunPale01 | 0.1 | 0 | 0 | 0 |
| fog.byArea ambientTint | [1.5, 1.1, 0.7] | [1.0, 1.0, 0.9] | [1.0, 1.0, 0.8] | [1.0, 1.0, 0.76] |
| fog.sunTintByArea tint | none | [1.0, 0.5, 0.2] | [1.0, 0.45, 0.12] | [1.0, 0.47, 0.1] |

Every change has a LOG line with its time in the number's own note in `config/look.json`. Density, depths, the sky's
row and the grade are as the base has them. No shared row, no water, no model, no camera, no check was touched.

## Measured against the approved picture

Stills by the drawing machine (landing.test, tick 600, preview, 1280x720, seed 1936; code from GitHub alone). The
approved picture is `references/approved/Swamp Temple Expedition - SR1 01 Landing - 2720x1530.png`, scaled to
1280x720 for the count. Means of 0 to 255. Raw lines: `measures-raw.txt`; tools: `table.py`, `patch.py`. No still of
the base was drawn in this round, so the base's column is the reader's words, not a count.

| Where | Step 1 | Step 2 | Step 3 | Approved |
|---|---|---|---|---|
| Right third, upper half | 165,136,108 | 175,144,105 | 182,152,104 | 183,152,112 |
| Share of it at white (235 or more) | 0.000 | 0.001 | 0.004 | 0.075 |
| Top right corner cell | 201,162,125 | 213,172,120 | 220,183,119 | 203,168,125 |
| Mist at the left | 151,144,140 | 162,153,139 | 170,159,139 | 166,158,152 |
| Mist under the sun | 215,182,151 | 225,191,147 | 231,201,146 | 250,217,170 |
| Mist at the far right | 216,182,147 | 226,191,143 | 232,201,142 | 223,175,114 |
| Whole frame | 81,71,57 | 85,74,57 | 87,76,56 | 119,103,85 |

Stills: step 1 sha256 416e6e38d8b32b2f012aef821a1c4cd170cce52a7887444cdfbfd9f59e910cf4 (115 s); step 2
eefc9c006b19ab57c6d820e304a1af8815bdc3fc78244a312371d0c0834c87b0 (108 s); step 3
480131658ca1c3890da21939edb7e570cb72432c13a5b3a57aaf4bf35873a815 (109 s). The stills are in no branch of mine.

## What the head does not reach, said plainly

1. No sun disc. The sun's light enters at the top edge of the frame near x 950 to 1050, so the sun seems to stand
   above the frame's top (seen, not projected: UNKNOWN as a number). Its direction is the layout's, not a row of
   the look. The approved picture has a white heart inside the frame; the head has a bright gold streak at the edge.
2. The white share is 0.004 against 0.075: with a tint whose blue is 0.1 the mist cannot turn white. A whiter
   heart costs the gold; I chose the gold, the reader's word.
3. The far right is paler and yellower than the approved deep amber (232,201,142 against 223,175,114), and the mist
   at the left warmer than the approved grey: one air light for the whole place cannot be grey at the left and deep
   amber at the right. The sun's share falls with the angle from the sun; that fall is the engine's.
4. The middle of the frame (the windows "mid" and "left of sun") stays far darker than the approved picture: the
   build has a broad trunk and dark hanging growth there where the approved picture has open lit mist. The scene's.
5. The whole frame is darker (87,76,56 against 119,103,85): mostly the dark water and the broad dark trunks at the
   left and middle. Water and models are not mine. `exposure.byArea` could lift the whole place; not touched.
6. The reader's pale trunk and pale disc (x 1040 to 1170, y 0 to 330; x 1020 to 1090, y 180 to 270) still show, now
   in gold: they look like a far trunk in mist and light water or sky between far trunks' feet. Not removed by
   light alone.

## The warm light of d: not begun, and why

STATED from code, nothing run. The only warm light is the carried light. Its place is the hands' (`src/hands/
light.ts`: lit on the post's hook where it waits). Its colour [1, 0.6, 0.3], strength 8, reach 5.5 m and least
distance 3 m are the shared row `lightGroups.lantern`: a surface nearer than 3 m is lit as if 3 m away, so on the
post it adds under 0.9 where the sun's light is about twelve. Outside it burns times 1 (`carriedLightOf`,
`src/world/index.ts`); `inside.lanternTimesByArea` is for rooms.

A number of its own for the Landing (strength times a row, a nearer least distance) is within my files, but a
standing case stands against it, and by n4434 I stop there:

- `tests/world/index.test.ts`, the case "burns the carried light stronger inside, by the look file's one number,
  and as the file has it outside and between areas", lines 168 and 169: it expects the light at the middle of the
  first outside place to equal `carriedLightOf(look, without)` with the file's own strength (8); with a row for
  the Landing it would have to expect that strength times the row there, if the first outside place is the
  Landing (likely: the layout's first row is "1"; not run).

Also STATED: a warmer lamp helps little while the lantern is small and hangs at the post's left (the reader's d);
its model and place are the scene builder's.

## What ran on the head c42023c4a (this machine: no build, no still)

See `runs.txt`.
