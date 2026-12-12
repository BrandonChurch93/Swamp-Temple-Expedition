# Report 123. The falls' feet, the second take: a boil that lands (note n4530, point 2)

Hero, Dec 12, 2026. Labels: MEASURED (by code on my machine), STATED (read or reckoned, not measured), UNKNOWN.
Nothing here is marked built or complete. The part stays a stand-in. No builder scores its own unit: the look below is mine and is not a score.

- Branch `agent/hero-escape-froth`, head `3c68086737a0e9791dfef2fe9cf3c7a8a38a0c32`: one new commit on top of `9ed5189bb`, which stays as it is. Main is not merged in.
- No kit sentence bent, no test's proof changed, no standing case edited. What a hand-in of this kind does touch: the dressing's box in the two `models.json` moves along z with the file (below).
- What a visitor gains at `escape.test`: heaps of pale froth of uneven height stand at the falls' feet and run out along the hall, where take 1 had a flat skirt and main two smooth mounds.

## What changed

The stand-in's two files alone (`public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb` and its `rough/` twin), made again from main's files by `foot-boil.py` (same points and triangles, same order), their sums in the two `models.json` with the box's z, and `parts/PARTS.json` by `node tools/parts.mjs` (`logs/parts-boil2.log`). No row, no number of `config/showcase.json`, no code, no case.

- Heights between 0.18 and 0.70 m are scaled by a share that changes over the plan, 0.15 to 1.4: ridged noise of three sizes (0.80, 0.26 and 0.10 m) raised to the power 1.5, so wide troughs lie between sharp crests; lumps of 6 cm on top; eased back into the fall by 1.20 m.
- Tint toward the row's foam, more on the crests; the mask's blue (open) to 1; normals from the new faces.
- `foot-boil2.out`, MEASURED, fine file: the foot's height mean 0.342 -> 0.309 m, tenth 0.195, nine tenths 0.489, highest 0.700 -> 0.876; tint mean 0.452 -> 0.857. Rough file: 0.354 -> 0.319, highest 0.830.

## What moves in the plan

- z only. Fine file -20.149..-16.313 -> -20.572..-15.858; rough -20.136..-16.334 -> -20.492..-15.881. The farthest a point went: 0.496 m (fine), 0.455 m (rough). MEASURED.
- x is untouched, -2.700..2.700. Nearest to the walker's way out (the path of the area whose unit is escape, `world/layout.json`): 0.450 m before and after. MEASURED.
- No collider is touched: STATED. The dressing is a drawn file; I changed no file of the colliders, the walk or the layout. `src/walk/person-coarse.test.ts` was run alone on this head (below).
- The box stays inside the bounds `made.test.ts` asks (lines 86-97, 219-232): that file is green unchanged.

## Read by code, beside S13

`froth.py`, the same code as report 121. Pale = luma over 150, rows 480..719 of 1280 by 720.

| | pale share of frame | pale's mean colour | left / middle / right thirds | half of the pale between rows |
|---|---|---|---|---|
| S13 | 3.66 % | 201 168 137 | 0.67 / 1.74 / 1.25 % | 520..629 |
| main 65dcc1e81 | 3.24 % | 191 171 139 | 0.91 / 0.57 / 1.77 % | 499..546 |
| take 1, 9ed5189bb | 4.00 % | 190 170 140 | (in `froth-take-9ed5189bb.txt`) | 504..544 |
| take 2, 3c6808673 | 5.40 % | 191 171 140 | 1.39 / 0.91 / 3.10 % | 502..554 |

- The colour of the pale holds within 10 of S13's in each of the three. The share is over S13's by about half (5.40 against 3.66), most of it on the right, where the lit patch on the water also lies (not mine). The middle third is half of S13's: S13 has its pale spread over the floor between the falls and lower in the frame; the take has none there.
- In the foot's cast place (13.22 % of the frame; main 12.55, take 1 6.66): the take 156 133 99 left and 179 158 125 right; main 136 112 78 and 158 135 102; S13 in the same place 125 100 78 and 120 98 79. The take is paler there than S13: over, not under.

`line.py`, new: the upper outline of the foot as cast into the frame, per 80 columns (15 bands hold it). Spread = tenth to nine tenths of the outline's rows in a band.

- main: least 15 px, middle 39 px. Take 2: least 17 px, middle 47 px. Flattest bands of main (columns 240..319: 16 px; 960..1039: 15 px) are 57 px and 30 px in the take; one band of the take is flatter than main's (320..399: 17 against 32).
- This reads the file's cast, with nothing nearer reckoned: it is not what the eye meets where a fall hangs before the foot.

## The frame's time

`pageDrawSeconds` at `escape.test`, preview, 1280 by 720, each drawn alone: main 65dcc1e81 172.850 s; take 2 167.430 s: -3.14 %. Under the cap of 5 percent. (Take 1 was 174.195, +0.78 %.) One draw each: the spread between two draws of one head is UNKNOWN.

## My look (not a score)

- Heaps now stand at the outer ends of both feet and near the way on the right, pale, uneven, and they cross the water's line there.
- Between them the lower body of each fall is creased where the crests lift it: it reads as crumpled paper more than as water. A first try of this take (04ebe3cf2, never pushed; `stills/take-04ebe3cf2-960.jpg`, `foot-boil-take2a.py`) kept the falls smooth but its lumps stayed under the eye's height (0.275 m) and its outline was flatter than main's by the same code, so it was not handed in.
- Still missing against the reviewer's words: no white cloud or mist rising over the floor, no push outward across the floor water. Both need what a bent file cannot give: froth as triangles of its own lying on the water, and air or mist (the light and the air are not mine).
- STATED: the foot and the fall are one skin in this file, so every heap drags the fall's hem. The next honest step of form is a separate low piece of froth per foot inside the same file, leaving the fall's hem alone.

## Movement (nothing built)

It would need a term of time in the running-water lines of `src/world/surfaces.ts` (look's file; I found no time term there: lines 852-858 and 895-906 and a search for a time uniform, STATED), or else a moving part in my own code under `src/scenes/escape`.

## Cases on 3c6808673

All MEASURED, raw logs in `logs/`, each with WHO, HEAD, COMMAND, RC.

- `tsc --noEmit`: RC 0 (`tsc-3c6808673.log`).
- The escape's group, 32 files: 323 of 324, RC 1 (`cases-group-3c6808673.log`). The one red is `src/scenes/escape/site-config.test.ts`, which reads a built site and the worktree I run cases in has none; run alone in the worktree that holds this head's built site it is 4 of 4, RC 0 (`cases-site-config-3c6808673.log`). The same as on take 1.
- `made.test.ts`, `torrents.test.ts`, `tests/scenes/hero-escape-torrents.test.ts`: 21 of 21 before the commit, on the tree that became it (`pre-three-take2b.log`), and green again inside the group.
- The parts' files (six): 90 of 90, RC 0 (`cases-parts-3c6808673.log`).
- `src/walk/person-coarse.test.ts` alone: 5 of 5, RC 0, 309 s (`cases-person-coarse-3c6808673.log`). It holds 41,158 ticks and the sums inputs b8a368bc4328c5fa, calls f60dd14efed2ae95, stood 13e9fa01ad4788db (first 16 of each) in its own lines 36-41, and passed against them.
- Not run by me: `tests/core/page.test.mjs`; the quick list whole; the slow list.

## Files here

`foot-boil.py` (the take), `foot-boil-take2a.py` (the first try), `glb.py`, `froth.py`, `line.py`, `cast.py`, `chain4.sh`; `foot-boil2.out`, `foot-boil.out` (first try); `froth-*.txt`, `line-*.txt`; `pair/` (main beside take, take beside S13, 640 px each, unmarked); `stills/` (960 px copies, unmarked); `logs/` (raw, with WHO, HEAD, COMMAND, RC).

## Added after note n4546: where the crease is made (nothing built)

My words "foot and fall are one skin" were wrong about the file. `skin.py` on main's fine file (`skin.out`), MEASURED: 13,306 pieces joined by shared places. 10,528 of them lie wholly under 0.70 m (heaps and crumbs, 83,900 triangles); 86 reach from under 0.70 m to over it, and two of those are the falls' sheets (21,700 and 21,616 triangles, 0.00 to 2.97 m); 2,692 lie wholly over.

The crease is made by my script, not by the file: `foot-boil.py` lines 26 to 31 choose and weigh points by height alone, so 6,581 points of the sheets between 0.18 and 1.20 m are scaled, lumped and eased with the heaps (lifted by -0.166 at the tenth to +0.033 at nine tenths, at most 0.441 m), and line 56 gives them the new faces' normals.

The smallest mend: in `foot-boil.py` give weight 0 to every point of a piece that reaches over 0.70 m (the piece ids as `skin.py` finds them), so heights, plan and normals of the sheets and of the pieces above stay as main has them; tint and the mask's blue can stay by height as now. It would move: 10,346 points back to main's places (7,632 of the sheets, 2,714 of the pieces above); the 66,557 points of the heaps as in the take; the two files, their sums in the two `models.json`, `parts/PARTS.json`. x untouched; the box's z as the take's or narrower (the sheets lie within -19.50..-17.03); no code, no case, no collider. UNKNOWN until drawn: whether the heaps then hide the straight hem behind them.
