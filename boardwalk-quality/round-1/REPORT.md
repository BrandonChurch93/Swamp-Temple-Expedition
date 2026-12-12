# Boardwalk quality, round 1: the near planks

Written 2:25 PM MT, December 12, 2026 (read from the machine). Nothing here is called finished; no score is given by the builder.

## The fault taken

Readers A and C (STATED, brief n4607): "near planks | Flat or plastic material | Clean pale boards; no moss or rot." / "Planks, bottom | Flat or plastic | Clean flat boards, no moss or rot."

## Head

- Code branch: agent/boardwalk-quality, head a0d45329d0284562701c76fbb1c29f17ece054a1, cut from main 8f77a8ff6e78805de4325f560918f555af3e98d4 (MEASURED).
- Two commits: 81f03912 (the planks weathered) and a0d45329 (parts register by npm run parts, a commit of its own).

## Pictures in this folder

- p1.png and p2.png: main as it stands and this build, the judged view boardwalk.test at tick 479, by the brief's own command (preview tier, 1280 by 720). Which is which is told to the deputy alone.
- build-beside-S02.png: this build (left) beside the approved picture SR2 02 Break (right). Unmarked.
- look-beside-LOOK.png: this build at boardwalk.look (left) beside the approved picture R2 A2 (right). Unmarked.

## What changed (ten lines)

1. A new step, pipeline/blender/boardwalk/weather_planks.py with weather_planks.json (no bpy; numpy and PIL), reads the laid plank files of main and writes six plank files and one colour sheet under public/models/boardwalk/ only.
2. A colour sheet of the planks' own, boardwalk-plank-wood.colour.png (2048 square), made from the shared dock wood sheet: greyer, with cracks, end splits, stains and worm holes. The shared sheet itself is untouched.
3. public/models/boardwalk/models.json names that sheet under mapsByFile for the six plank files only; the look's sheetTint and mossColour are as they were.
4. Every board now carries a tone of its own (the file attribute _TONE), so no two neighbouring boards are the same grey.
5. The masks (COLOR_0) are drawn anew: moss gathers at board ends, edges, gaps and near the water; damp climbs from the waterline.
6. The three break files (torn planks, loose plank, snapped posts) are cut four times finer; their ends are bitten (at most 0.05 m) and edges nibbled (at most 0.012 m), so the breaks read as rot, not as sawn blocks.
7. The three deck files keep their shape; only masks, tone and sheet change.
8. One line appended to pipeline/blender/boardwalk/RECIPE.md and one row appended to ASSETS.md; no existing line of either changed.
9. A test file added beside the scene, src/scenes/boardwalk/weather.test.ts (3 tests, an addition; no existing test changed).
10. Nothing shared was changed: no file under config, world, src/world, src/core, tools, tests, kit or references.

## Two runs, the same bytes (MEASURED)

The step was run twice from the laid files; all seven written files had the same sha256 both times, and the files at the head have these sums:

| file | triangles | bytes | sha256 |
| --- | --- | --- | --- |
| torn-planks-at-the-break.glb | 11392 (was 2848) | 517388 | e2ef1fb6feb6981b32ed49b3eaa91ed0400684e6d499e294df3b5d933d0266cc |
| loose-plank-standing-on-end-at-the-break.glb | 1392 (was 348) | 62460 | 7713268d31dc60be99f4199a98052765418c3a65d026b615c02a61febad055c4 |
| snapped-posts-at-the-break.glb | 5072 (was 1268) | 330796 | 7b7c0294c26f0fa9c9330b714352fccce07937a3bf6610872a32d4b58257feaa |
| boardwalk-last-run-to-the-break.glb | 10588 (same) | 597544 | 91d338efbbd2269293b0fa6b3e9d061e7c2099714a11e2455daeddb44e57e989 |
| boardwalk-bend-2.glb | 6660 (same) | 379756 | 09675f7a7f99a03eb34b773d77b28d746aa923b94334f95ead012c2ac09bad1b |
| boardwalk-bend-1.glb | 10024 (same) | 595556 | 9dbb61878d7a6003b9939a0c50bcd9b43f5a071915b29dadc4cacc18e5f3f570 |
| boardwalk-plank-wood.colour.png | 2048 x 2048 px | 8670398 | 9a7a06a82ae086fa27e34da316b57bacb2e7d6fef5a570af22fb8c197f6e8b9b |

## Tests (MEASURED, one file at a time, at the head, all green)

tsc exit 0. src/scenes/boardwalk: models 20, boardwalk 9, far-end 2, moves 6, swings 4, weather 3. tests/world/surfaces 71, tests/world/maps 21, tests/tools/hostcheck 18, src/scenes/landing/models 7. Earlier in the round, also green: src/scenes/crossing/models 9, src/scenes/logrun/logs 4. Not run, by the brief: the whole-world page tests, npm run gate, the whole npm test.

## Other places' views (MEASURED, rough tier, 1280 by 720, main against this build, pixels differing of 921,600)

| view | pixels differing |
| --- | --- |
| landing.test | 851 (largest step 24 of 255) |
| crossing.test | 0 |
| causeway.test | 0 |
| gate.test | 0 |
| logrun.test | 0 |
| roots.test | 0 |
| heart.test | 0 |

The 851 in landing.test all lie in one small box (x 542 to 638, y 265 to 291): it is the Boardwalk's own first deck (boardwalk-bend-1) seen far off from the Landing, a little greyer. No thing of the Landing's draws differently. Six views are at 0.

## The frame's cost by the tier's own record (MEASURED)

| view and tier | draw calls before / after | triangles before / after | seconds to draw before / after |
| --- | --- | --- | --- |
| boardwalk.test, preview | 3938 / 3938 | 40,079,825 / 40,200,353 | 102.5 / 101.9 |
| boardwalk.test, rough | 1505 / 1505 | 6,859,883 / 6,900,059 | 57.9 / 59.4 |
| boardwalk.look, preview | 4290 / 4290 | 40,395,241 / 40,515,769 | 122.0 / 122.5 |

Triangles rise by 0.3 percent at preview; draw calls are the same. Hosted bytes of the unit's folder rise by 9,380,918 bytes (about 9.4 MB), of which 8,670,398 are the new colour sheet (each file under the 10 MB bar; hostcheck green).

## What is still short, said plainly (MEASURED by eye on the pictures here)

- The planks now read as grey weathered wood with cracks, uneven boards and dark moss, but they are still dimmer and less brightly mossed than the approved picture: the moss colour is the look's shared mossColour, and the frame's light is the look's. Neither was asked for or touched.
- In boardwalk.look the standing posts now read greyer than the warm brown posts of R2 A2; the two approved pictures disagree, and the judged view is SR2 02.
- Not taken this round: the vines (yellow patterned cords), the boards that stick up like wreckage. Not this unit's: the murky frame and sun, the water, the far temple, the dark hump.
