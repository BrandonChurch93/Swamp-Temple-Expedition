# The heart's puddle in front of the altar: its rim (n4230, n4244, n4251)

hero_second_builder, Dec 11, 2026. Labels: MEASURED (by a command run here, its log named), STATED (read from a paper or a note), UNKNOWN.
Nothing here is scored, closed, or marked as more than a first pass: the rows stay as they were, the unit stays recorded 4, the deputy looks.

## 1. Heads

- Branch `agent/hero-heart-puddle`, from main `4ab7a43efa3c17d7ded96ecf9317945920fe3bd1`.
- `426c2e080ec0f6f042235989fe0368f0d1431ec7` the rim (puddle.ts new, draw.ts, heart.test.ts, tests/scenes/hero-heart-water.test.ts).
- `484e887d1136506cb202ef87b407b468de5ababd` the register's sums of `src/scenes/heart/draw.ts` (46 rows, by `npm run parts`).
- `4dc4fd491207a63a6ad46dfeacaeab751515eb3f` the fifth case and the triangles case. far's YES is to this head (section 8). The after-still is drawn on this head.
- `9d63aa00daadb00f7ec0941130fcb3c56b658de7` main `592a510f8` merged in (kit files only).
- `9fe840a64513d435fb6aae40d7a599e6b7c7df4b` main `0dae9b1ae2c9a7410ae4a99732f7830a19a7486f` merged in. This is the head handed in at 8:49 PM MT. MEASURED: `git diff --stat 4dc4fd491 9fe840a64 -- src parts tests/scenes public` is empty, so the picture's sources are those of the still's head.
- `144745c358c6e8e09c33bc187f7ced8a57d09dca` main `1d92cb6990ce6c7aafde7c5b4488446d7b83b88c` merged in (batches 139 to 141: look's own block for the escape's risen water in `config/look.json`, `src/world/look.ts`, `src/world/pool.ts`, `src/world/index.ts`; rows' sums of those files in `parts/PARTS.json`; tests; kit). The merge is clean. MEASURED on it: tsc 0, parts check 0, quick list whole 0 (315 files, 3144 passed, 1 expected fail, 2 skipped). `git diff --stat 4dc4fd491 144745c35 -- src/scenes tests/scenes` is empty. No still is drawn on this head: whether batch 140 changes how the heart's water is drawn is UNKNOWN to me (its line names the escape's risen water alone).

## 2. What changed, file by file (MEASURED: `git diff --numstat 4ab7a43ef..4dc4fd491`)

| file | in | out |
|---|---|---|
| `src/scenes/heart/puddle.ts` (new) | 63 | 0 |
| `src/scenes/heart/draw.ts` | 3 | 1 |
| `src/scenes/heart/heart.test.ts` (test, far's folder) | 4 | 2 |
| `tests/scenes/hero-heart-water.test.ts` (test) | 161 | 3 |
| `parts/PARTS.json` (sums only, by the command) | 46 | 46 |

`puddle.ts` gives `PUDDLE`, `RIM` (26 unit points), `BETWEEN = 3`, `rimIn(box)` (a closed curve through the 26 points, set to its own box so that it touches each side of the stand-in's rectangle) and `puddleOf(sheet)` (the stand-in's pose and depth, a rim of 78 points inside the stand-in's rectangle). `draw.ts` draws the puddle by `puddleOf` and the water at the foot of the steps by `builtWaterOf` as before.

### The two test lines changed on the lead's word of Dec 11, 7:37 PM MT (ASK 43)

A. `tests/scenes/hero-heart-water.test.ts`, line 45.
   Was: `expect(built[0], id).toEqual(builtWaterOf(under[0]));`
   Is: `const same = builtWaterOf(under[0]);` and `expect(built[0], id).toEqual(part === PUDDLE ? { ...same, shape: { ...same.shape, outline: built[0].shape.outline } } : same);`
   So for the puddle everything but the outline must still equal the stand-in's built sheet; the other water is held whole as before.

B. `src/scenes/heart/heart.test.ts`, line 70.
   Was: `...toEqual(greyWaters.map((sheet) => builtWaterOf(sheet)));`
   Is: `...toEqual(greyWaters.map((sheet) => (sheet.part === PUDDLE ? puddleOf(sheet) : builtWaterOf(sheet))));` with one import and the comment above it.

### Cases added (tests/scenes/hero-heart-water.test.ts, a new describe, six cases)

1. It is the puddle of the layout, and the points it is drawn through are the 26 of the record.
2. It keeps the place, the height and the depth of the stand-in sheet, in every state on the way.
3. It lies inside the stand-in sheet and touches its four sides, crosses itself nowhere, and is no rectangle.
4. (the fifth of the ruling) It holds no less than 0.68 of the stand-in's rectangle; a rim narrowed to 0.9 of its depth is caught. MEASURED today: 0.9406 m2 of 1.3800 m2 = 0.6816; the share stated is 0.68.
5. (rings and steps) The look draws the heart's water from the sheet's own triangles. With the eyes in the heart (area 8, eyes at 0, 0.6, -45) the triangles of room water are the puddle's alone, every corner of every triangle is a point of the rim, they cover the rim's area and nothing past it, in 4 of 4 states on the way.
6. It fails on a broken copy: the rectangle put back, a rim past the sheet, a rim that crosses itself.

## 3. The walk's ground, before and after (MEASURED)

Probe `probes/zz-ground-probe.test.ts`, run at main `13767c9c2` and at `484e887d1` (the rim's code; `4dc4fd491` adds test lines only). Outputs `probes/probe-before-13767c9c2.txt`, `probes/probe-after-484e887d1.txt`; `diff` of the two gives one line, the puddle's.

| list | before | after |
|---|---|---|
| ground.floors | 155, sha256 fcfe0c9b...6a1d | the same |
| ground.solids | 143, sha256 3d59e917...bbfc | the same |
| ground.waters | 11, sha256 da09965d...eae1 | the same |
| ground.ceilings | 19, sha256 83ffabdd...590b | the same |
| ground.places | 57, sha256 0fc8eb94...c9f3 | the same |
| ground whole | sha256 3f9c5a15...e3d6 | the same |
| the heart's 44 other drawn things | sha256 2364ebe2...773f | the same |
| water at the foot of the steps | pose [0,-1.2,-40.25], depth 0.02, 4 points, 2.1000 m2, sha256 9f57a67a...a8b4 | the same |
| the puddle | pose [0.05,-0.99,-43.9], depth 0.02, 4 points, 1.3800 m2 | pose [0.05,-0.99,-43.9], depth 0.02, 78 points, 0.9406 m2 |

So the rim moves no floor and no solid; the sheet's height and the heart's other water are unchanged.

## 4. The 26 points and how each was cast

`cast.py` (run: `python3 cast.py`), `cast.json` (the 26 pixel points, the 26 plan points, the 26 unit points).
- Pixels: read by eye, within about 20 px, from two unmarked crops of S12 at twice their size (`references/approved/Swamp Temple Expedition - SR3 12 Heart Fix - 2720x1530.png`, 760..1440 and 1440..2120 by 1250..1530). No mark was drawn on any picture.
- Camera: the layout's area 8, cameras[0]: p [-0.301, 0.225, -39.8], look_at [-0.175, 0.179, -44.798], vertical field 34.62 degrees, 2720 by 1530.
- Plane: the sheet's, y -0.99.
- Result in plan: x -1.09..1.08 (2.17 m), z -44.86..-43.88 (0.97 m). The layout's box of the puddle is x -1.10..1.20, z -44.2..-43.6 (2.3 by 0.6 m).
- The unit points keep the outline's shape and are set into the stand-in's rectangle; the rim does not leave it (ASK 43: the outline of the puddle alone).

Lines that read against each other, not settled by me: by this cast S12's pool lies 0.3 to 0.65 m nearer the altar than the layout's box and is 0.97 m deep against 0.6 m. The camera of the layout fits S12 only to about 55 px in the mean, so this is weak. The place is the layout's and the lead's.

## 5. Is the puddle hidden under stone? (MEASURED)

Probe `probes/zz-cover-probe.test.ts`, output `probes/probe-cover-4dc4fd491.txt`: points 1 cm apart inside the outline, against the triangles of the heart's 44 drawn files that lie wholly under y -0.5 (what hangs over the eye, the crown and the boughs, is left out).
- Before (rectangle): 1.3800 m2, open 1.1784 m2 (85.4 percent); under the fallen block with ripple rings 0.1370, under the paving 0.0364, under the ferns 0.0282 m2.
- After (rim): 0.9413 m2, open 0.8308 m2 (88.3 percent); under the fallen block 0.0862, under the ferns 0.0242, under the paving 0.0001 m2.
- The made top under the sheet: least -1.060, middle -1.033 (the sheet stands at -0.99, so 4 to 7 cm of nothing between water and stone; the sheet's depth is 0.02).
So the water is not hidden by stone from above. Earlier output of this probe (all open, no file found; then all under the crown) was wrong twice, by a wrong path and by counting what hangs overhead; both are mended in the source kept here.

## 6. The stills (film tier, 2720 by 1530 as S12's file, view heart.test, the camera of S12)

| | before | after |
|---|---|---|
| head | main `13767c9c23b972231e8baeab2f16a6e06af99ab8` (differs from `4ab7a43ef` in kit/CLOCK.json and kit/PROGRESS.md only) | `4dc4fd491207a63a6ad46dfeacaeab751515eb3f` |
| file (work disk, under out/work/heart-waters/; a copy in stills/ here) | `main-13767c9c2.heart.test.png` | `rim-4dc4fd491.heart.test.png` |
| sha256 | e58def4605f2f8425d83d5607657705b28d4e911908cdd6328d5b87b88acd153 | 53d159406d7790dee5d2085797bce890aa563c2e84735b3a61a6f544b5ce7549 |
| state | the preset heart at tick 0 | the preset heart at tick 0 |
| size, tier | 2720 by 1530, film, 16 samples | 2720 by 1530, film, 16 samples |
| time to draw | 2822 s | 2752 s |
| the tool's line of stand-ins | "No stand-in piece is in the list the picture is drawn from: it names 318 built models of 314 parts and 11 built sheets of water of 11 parts." | the same line, word for word |
| written | 5,111,459 B png, 55,891 B json | 5,113,061 B png, 55,888 B json |
| code of the command | 0 | 143 (see below) |

The after-still's command ended with code 143, not 0. MEASURED: the tool printed all its lines (the picture's name, the state, the time, the sha256, the line of stand-ins) and wrote both files at 8:45:11 PM MT; the code came 3 s later. The png's own sha256, taken again from the file, is the one the tool printed; the png opens whole at 2720 by 1530. What ended the command is UNKNOWN (the kernel's log names a fork of the machine at about that time; that is a guess, not a cause). I named it as a red of mine (mail of 8:49 PM MT) and drew again: the same command on the same head, 8:45:35 to 9:22:06 PM MT, 2167 s to draw, log `logs/still-4dc4fd491-again.log`. MEASURED: code 0; sha256 53d159406d7790dee5d2085797bce890aa563c2e84735b3a61a6f544b5ce7549, the first draw's; `cmp` of the two png files finds them the same byte for byte; the tool's line of stand-ins is the same. So the picture attached to the hand-in is the picture of a command that ended 0.

Side by side, unmarked, no line or mark on any picture (made by `probes/side.py`, a plain gap between the pictures):
- `stills/heart-test.side-by-side.half.jpg`: before, after, S12, each at half size.
- `stills/heart-test.pool-one-over-the-other.jpg`: the pool's part of each (560..2240 by 1230..1530) at whole size, before over after over S12.

Before against after, by code (MEASURED, the two png files): 40,293 of 4,161,600 pixels differ at all, all inside x 814..2204, y 1413..1528; 1,706 differ by more than 8 of 255 in a channel, inside x 938..2062, y 1414..1517. To my eye the two are the same picture. So from the camera of S12 the rim changes next to nothing that a visitor sees today.

What I saw, as a builder and not as a score: S12 shows a broad, open, warm mirror of water in a hollow of wet earth, leaves afloat, a root dipping in, slabs behind it. Both stills of the build show lit paving slabs with dark seams where the pool should be; no water reads.

## 7. What of the two waters stands furthest from S12 and S12b, largest first

Largest first. The largest are not mine to mend; I began with the largest that is (line 7).
1. From S12's camera the pool does not read as water at all. MEASURED: the sheet lies open to the eye (85 to 88 percent of it has no stone over it) 4 to 7 cm above the paving's tops, and changing its outline moved 1,706 pixels by more than 8 of 255; so the heart's water is drawn nearly clear over lit stone, where S12 has a warm gold mirror. The tone and the mirror are look's. How look sets them here I have not read: UNKNOWN.
2. The ground under it: S12 has a hollow of dark wet earth; the build has made paving slabs under the whole pool. far's place.
3. No leaves afloat or round the rim; the heart's parts name no such piece. far's dressing.
4. A hard edge where S12 has a soft, shallow, wet rim. look's.
5. Place and size: by my cast S12's pool lies 0.3 to 0.65 m nearer the altar and is 0.97 m deep against the layout's 0.6 m (weak: the camera fits to about 55 px). The layout's, the lead's.
6. No root dipping into the pool. far's.
7. The outline: a rectangle of 4 points, now S12's uneven rim of 78. Mine, mended on this branch; it will show only when lines 1 and 2 are met.
8. The fallen block with ripple rings stands over 0.086 m2 of the rim (0.137 m2 of the rectangle); in S12 the carved stone stands clear of the water. far's or the layout's.
9. The water at the foot of the steps: in neither picture (it lies under S12's camera, below the frame: its middle at z -40.25, y -1.2, the camera at z -39.8, y 0.225); a rectangle of 4 points, 2.1 m2. Nothing to hold it against; left as it was.
10. S12b shows no water of the heart at all, so it gives no measure for either sheet.

## 8. far's line (7:49 PM MT, saved word for word in out/work/note-far-puddle.md)

"far to hero, Dec 11: YES to agent/hero-heart-puddle at 4dc4fd491207a63a6ad46dfeacaeab751515eb3f for my folder as it stands (READ: src/scenes/heart/puddle.ts new, draw.ts one import and the waters' line, heart.test.ts one import with line 70 and its comment, on the lead's ruling ASK 43); nothing to change. Not run by me: my machine draws an evidence still now."

## 9. Commands and codes (raw logs under logs/, each with WHO, HEAD, COMMAND, RC)

| what | head | code | log |
|---|---|---|---|
| tsc | 4dc4fd491 | 0 | logs/tsc-final.log |
| parts check | 4dc4fd491 | 0 | logs/parts-check-final.log |
| quick list whole | 4dc4fd491 | 0; 311 files, 3035 passed, 1 expected fail, 2 skipped | logs/quick-4dc4fd491.log |
| quick list whole | 9d63aa00d | 0; 311 files, 3035 passed, 1 expected fail, 2 skipped | logs/quick-9d63aa00d.log |
| quick list whole | 9fe840a64 | 0; 313 files, 3093 passed, 1 expected fail, 2 skipped | logs/quick-9fe840a64.log |
| tsc, parts check, quick list whole | 144745c35 | 0, 0, 0; 315 files, 3144 passed, 1 expected fail, 2 skipped | logs/tsc-144745c35.log, logs/parts-check-144745c35.log, logs/quick-144745c35.log |
| build | 13767c9c2 | 0 | logs/build-main.log |
| build | 4dc4fd491 | 0 | logs/build-4dc4fd491.log |
| still, before | 13767c9c2 | 0 | logs/still-main-clean.log |
| still, after | 4dc4fd491 | 143 after the picture was written; drawn again, section 6 | logs/still-4dc4fd491.log |
| still, after, drawn again | 4dc4fd491 | 0; the same sha256 | logs/still-4dc4fd491-again.log |

`tests/core/page.test.mjs`: not run by me (it runs alone, beside nothing, and a still draws here). Whether it passes on my machine is UNKNOWN; the browser it needs is the one the stills use here (MEASURED by the stills). On a word it is run alone on the handed-in head.

## 10. Open, named, not settled by me

- The row of the puddle lists `src/core/draw.ts` and `src/scenes/heart/draw.ts` as its files, not `src/scenes/heart/puddle.ts`. The rows are untouched; if the row should name the new file, that is a word of the lead's.
- `tests/scenes/hero-heart-water.test.ts` line 75 holds that each row "reads built"; the notes say rows stay stand-in. Not touched.
- Needs in others' places, one line each: section 7.

## 11. Added 9:39 PM MT (first written here as 9:45 PM, a slip of mine: the clock read 9:39) on the deputy's n4295: numbers for look (the pool does not read as water)

The deputy's word (n4295): the rim waits on its branch, pair kept, and lands together with the first change that makes the pool read as water at phone size; "send look your numbers and ask its yes".

MEASURED, `probes/probe-through-144745c35.txt` (look's own `poolThrough` from `src/world/pool.ts`, run by `probes/zz-through-probe.test.ts` on 144745c35):
- poolHue(deepColour) 1.000, 0.824, 0.529; roomSeeIntoM 0.9; roomSightOverM 1.8.
- What comes through to an eye straight over it, red, green, blue: at 0.02 m 0.989, 0.985, 0.975; at 0.04 m 0.978, 0.970, 0.951; at 0.07 m 0.962, 0.947, 0.915; at 0.15 m 0.920, 0.891, 0.828; at 0.3 m 0.846, 0.793, 0.685; at 0.6 m 0.717, 0.630, 0.469.
- The sheet's depth is 0.02 m and the paving's tops lie 4 to 7 cm under its top (section 5): so 92 to 99 percent of the paving comes through. Which depth the shader takes for this sheet (the sheet's own, or the way down to the stone) I have not read: UNKNOWN; in both it is nearly clear.

MEASURED, `probes/probe-tone-4dc4fd491.txt` (masks are separate images; nothing is drawn on a picture):
- S12 inside the pool as traced: mean red 125.9, green 101.2, blue 55.0 of 255; light mean 103.1 (tenth part 45.6, middle 94.5, ninetieth part 180.2); 27.8 percent brighter than 128.
- The after-still inside the rim: mean 54.1, 51.3, 36.1; light mean 50.8 (19.9, 46.6, 96.0); 2.4 percent brighter than 128. The before-still on the same pixels: 54.0, 51.2, 36.1; 50.8.
- The build's rim casts to x 827..2215, y 1420..1524 of a frame that ends at y 1530; S12's pool lies at x 885..2070, y 1332..1470. So the build's pool is a band at the very foot of the frame. The place is the layout's.
- The eye of S12 stands 1.22 m over the sheet and 3.8 to 4.4 m off: its sight meets the water at 15 to 18 degrees. With fresnelFloor01 0.04 and fresnelPower 7.5 in the form 0.04 + 0.96 (1 - sin)^7.5 the mirror's share would be 0.10 to 0.14. That form is my arithmetic; the shader's own I have not read.
