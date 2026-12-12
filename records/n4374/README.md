# The murals, the counting dots (note n4374): take 61 of the hall of roots

Written Dec 12, 2026, 1:09 AM MT, by far (the agent scenes_far_builder). A trial for the deputy's look; nothing here is judged or scored.

No kit sentence is bent. The test changes by additions only; what it proves is new (two cases), nothing that stood is changed.

## Heads

- `agent/scenes-far-murals-dots` at `21a62235c8763cc695cb2460a641e257142f63b1` (pushed): one commit `3e6668e06d6c010ac4b2b414f6020283d2a28843` on main 8f8401fca, then a merge of main `1dff1468c3ff0fdc7e7c3bcdbecab2e05b65cac9` (main had moved by config/look.json and kit/PROGRESS.md).
- The script: `agent/scenes-far-bake` at `f7ddb86e4fd0e97693c7c92622510df3f22794c5` (pushed).

## What changed

Two numbers of `pipeline/blender/roots/shapes.json` on the bake branch, both under `murals.paintOn.film.sunk.dots`:

- `flake01` 0.8 becomes 0: no piece of a dot's pale disc flakes away. In take 60 a dot kept 6 to 20 of its 20 pieces; the wedges the reviewers name are the pieces that were gone.
- `roundM` 0.033 becomes 0.036: the cup's flat floor reaches past the dot's rim of 0.03 m. Before, the outer ring of the disc lay under the cup's slope, inside the stone.

On the branch: `public/models/roots/murals-on-the-right-wall.glb` of the full set (78,565 to 78,627 triangles; 3,666,676 to 3,678,952 bytes), its row and the paint's count in `public/models/roots/models.json`, the row's script commit in `src/scenes/roots/parts.json` (fe0f1a58 to f7ddb86e), `parts/PARTS.json` by `npm run parts`, the take's record in `pipeline/blender/roots/RECIPE.md`, one line of `ASSETS.md` (line 557; outside my folders, named here), and the test. The smaller set's file came out of the bake with the bytes it had and is not touched. Layout, look, light, the words at the murals: untouched.

## MEASURED by code: the share of each dot's disc that is pale

`dots-share.py` here, from the made file and its table, no picture read. Laid: the area of the pale pieces over the disc's area (a whole disc of 20 sides lays 0.984). Seen: of 600 places spread over the disc, the share at which a ray from the eye of the view `roots.murals` meets pale paint, the stone's own cut not standing before it.

| turn | right m | up m | take 60 pieces | laid | seen | take 61 pieces | laid | seen |
|---|---|---|---|---|---|---|---|---|
| 1 | -0.001 | -0.360 | 6 | 0.295 | 0.253 | 20 | 0.983 | 0.978 |
| 2 | 0.125 | 0.000 | 20 | 0.984 | 0.907 | 20 | 0.983 | 0.973 |
| 2 | 0.235 | 0.000 | 18 | 0.885 | 0.843 | 20 | 0.983 | 0.982 |
| 3 | 0.125 | 0.322 | 13 | 0.639 | 0.622 | 20 | 0.983 | 0.985 |
| 3 | 0.235 | 0.322 | 20 | 0.984 | 0.948 | 20 | 0.983 | 0.985 |
| 3 | 0.180 | 0.415 | 11 | 0.541 | 0.508 | 20 | 0.983 | 0.985 |
| 4 | -0.224 | 0.316 | 17 | 0.836 | 0.758 | 20 | 0.983 | 0.982 |
| 4 | -0.136 | 0.316 | 8 | 0.393 | 0.363 | 20 | 0.983 | 0.982 |
| 4 | -0.224 | 0.404 | 6 | 0.295 | 0.287 | 20 | 0.983 | 0.983 |
| 4 | -0.136 | 0.404 | 19 | 0.934 | 0.885 | 20 | 0.983 | 0.983 |

The least of the ten: laid 0.295 becomes 0.983; seen 0.253 becomes 0.973. The lowest dot (turn 1) was the least in take 60.

The signs from the stop at 640 wide (`signs-t61.json`): 93.7 to 100.7 px as before; the counting cups 17.4 to 20.3 px (15.3 to 17.9 in take 60), no fault. The dots' pale tone is not changed: the file's own mark reads 0.35 to 0.49 a dot in both takes.

## Test, by additions only

`src/scenes/roots/dressing.test.ts` +135/-0: a new describe, 'the counting dots of the order are whole and round, the lowest as the top', two cases. The first holds, for each of the ten dots, at least 0.95 of its disc pale as laid and as seen from the stop, one to four dots a sign, and the lowest dot no more than 0.02 under the best. The second is its broken copy (every fourth piece of the lowest dot gone; the eye 4 m along the hall; a table that does not place the stone).

RED first on main's file at 12:31 AM MT: 2 failed, 15 passed (`dots-red.raw.log`). Told plainly: I expected one red. The first case is red as meant (18 faults). The second is red on main too, because its broken copy takes every fourth piece from a lowest dot that on main has only 6 of 20 left, so that no dot is found there at all; on take 61 it reads as written. GREEN: `src/scenes/roots` 3 files, 52 passed (dressing.test.ts 17).

## Guards, at the merge 21a62235c

- `npm run parts`, then `npm run parts -- --check`: rc 0 after the change and again after the merge ("unchanged").
- `npx tsc --noEmit`: rc 0 (before the merge).
- The quick list whole: 317 of 317 files, 3,188 passed, 1 expected fail, 2 skipped (12:35 to 12:41 AM MT).
- Slow guards, 5 files, 120 passed (12:41 to 12:46 AM MT): tests/core/whole-take-draws.test.ts 3, src/scenes/escape/escape.test.ts 68, tests/creatures/spider.test.ts 31, src/scenes/logrun/walk.test.ts 5, tests/hands/route-hands.test.ts 13.
- `tests/core/page.test.mjs`: named, not run (the page loads the file).

## The still and the pairs

- The still: `out/work/wt-far2/out/work/n4291/murals-trial-t61.png`, view roots.murals, film tier, 16 samples, from the pushed head 21a62235c, tree clean, 12:47 to 1:09 AM MT, 1,306.74 s to draw, 4,440,112 bytes, sha256 786e57aeab1d184052ff1e8baa3475d6ed066325241e7927776fea424055ff01; no stand-in piece in its list.
- `murals-pair-t61.jpg` here: the still left, the hall's approved picture right, each 640 wide, unmarked (1280 by 360, 150,682 bytes, sha256 dec0d8d43fb642149bd247285e52cd34a1405da62afa220e0ed84c83ab86b373). Made as pair t60 was, from the same eye.
- `murals-t60-t61.jpg` here: take 60's still left, take 61's right, each 640 wide, unmarked (133,407 bytes).

## Which ring comes first

What the stone says: the sign with one dot. It stands alone and lowest, under the water's wavy line, as the first ring is the one under the surface; the sign with two is on the line, three and four above it. Nothing on the stone says that the count starts at one and not at four: no mark of a start and no path from sign to sign. Whether a walker takes fewer dots as earlier is his own reading. If the direction is to be held by the stone, that is a second mend with a new shape, and a new shape is an ask first.

## The bake and the disks

One bake to the memory disk under `/dev/shm/far-n4291/t61` (110 files, 38 MB), 12:29:43 to 12:30:06 AM MT: memory disk 3,198 to 3,161 MB, work disk 853 to 853 MB. Laid by the bake's own step, the sums read after the copy. Two bakes giving the same bytes: not measured for this take.

Through the whole of the work: work disk 853 down to 831 MB (the lowest, after the build and the still; the build left 15 MB less than counted), memory disk 3,161 MB.
