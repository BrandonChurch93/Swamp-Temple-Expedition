# Boardwalk quality, round 2: the hanging vines

Written 3:02 PM MT, December 12, 2026 (read from the machine). Nothing here is called finished; no score is given by the builder.

Nothing in this round bends a kit sentence or changes what an existing test proves (MEASURED: no existing line of a test, of RECIPE.md or of ASSETS.md is changed; additions only).

## The fault taken

Reader C (STATED, brief n4607): "Vines | One thing reads as another | Yellow patterned cords like rope or snakes."

## Head

- Code branch: agent/boardwalk-quality, head 97addb54ecd1e91a6a24c94298e536b412bc0d23, cut from main 8f77a8ff6e78805de4325f560918f555af3e98d4 (MEASURED; main is still there at the time of writing).
- Two commits in this round: d930b72b (the vines) and 97addb54 (parts register by npm run parts, a commit of its own).

## Pictures in this folder

- p1.png and p2.png: main as it stands and this build, the judged view boardwalk.test at tick 479, by the brief's own command (preview tier, 1280 by 720). Which is which is told to the deputy alone.
- build-beside-S02.png: this build (left) beside the approved picture SR2 02 Break (right). Unmarked.
- look-beside-LOOK.png: this build at boardwalk.look (left) beside the approved picture R2 A2 (right). Unmarked.
- landing-p1.png and landing-p2.png: landing.test at the rough tier, in the same order as p1 and p2, because that view changed (see below).

## What changed (ten lines)

1. A new step, pipeline/blender/boardwalk/weather_vines.py with weather_vines.json (no bpy; numpy only; it reads weather_planks.py for its file reading), reads lianas.glb as main laid it and writes it again under public/models/boardwalk/ only.
2. The laid file held 25 vines: 19 plaits of three even strands wound nine turns round one line (the "patterned cords"), and 6 single climbers.
3. Each plait is now one woody stem along the plait's own line, 1.9 to 2.9 times a strand's girth, swelling, rippled and knotted, with a little wander between its fixed ends.
4. On each stem lies a thinner climber in one and a half to three and a half slow turns, lifting off for a stretch; beside it hangs a thin creeper. So the vines come in three thicknesses.
5. The single climbers keep their line and girth; their skin is welded, with normals round the tube.
6. Masks are laid anew (moss in patches, more on faces turned up and near the water; wet near the water) and each vine has a tone of its own.
7. The file now names the trunks' bark (swamp-trunk-bark) for its one surface, where it named leafy-door-vines; the curtain's thick vines wear bark already. Bark has no bright rim against the sun in the look, and that gold rim was half of what read as rope. No row of config/look.json is changed.
8. public/models/boardwalk/models.json: the lianas row (materials, triangles, bytes) and a row of its own under mapsByFile naming the grey bark sheet that already lies in the folder. No sheet is made.
9. One line appended at the end of pipeline/blender/boardwalk/RECIPE.md and one row at the end of ASSETS.md; four tests added to src/scenes/boardwalk/weather.test.ts.
10. Nothing shared was changed: no file under config, world, src/world, src/core, tools, tests, kit or references.

## Seen by eye, unmarked (MEASURED)

- In boardwalk.test the plait at the left is a dark woody stem with a thinner vine on it; the gold coil at the lower right edge is gone.
- Still gold in boardwalk.test: thin arcs and short stubs on the two trunks right of middle. By projection through the view's camera these are the vine and bracket-fungus shapes of crossing-trunk-crossing-right-1.glb and crossing-trunk-crossing-right-2.glb. They are round 3's work, by the deputy's yes of n4637, as a commit of its own.
- In boardwalk.look the two lianas that hold the cut log ends are the curtain's own and are as they were.

## Two runs, the same bytes (MEASURED)

lianas.glb: 125,320 triangles (was 63,000), 5,880,344 bytes (was 4,857,484), sha256 9d692712e59ceafcc89e0c1a9df50e4359c2d520e69ea80a9c1a7e5ffcb80819, the same from two runs into two empty folders and the same as the file at the head.

## Tests (MEASURED, one file at a time, at the head, all green)

tsc exit 0. src/scenes/boardwalk: models 20, boardwalk 9, far-end 2, moves 6, swings 4, weather 7 (3 of round 1 and 4 new). tests/world/surfaces 71, tests/world/maps 21, tests/tools/hostcheck 18, src/scenes/landing/models 7. Not run, by the brief: the whole-world page tests, npm run gate, the whole npm test.

## Other places' views (MEASURED, rough tier, 1280 by 720, main against this build, pixels differing of 921,600)

| view | pixels differing |
| --- | --- |
| landing.test | 56,237 (19,210 by more than 8 of 255; 1,122 by more than 64; largest step 147) |
| crossing.test | 0 |
| causeway.test | 0 |
| gate.test | 0 |
| logrun.test | 0 |
| roots.test | 0 |
| heart.test | 0 |

landing.test is not 0, and it is more than round 1's 851. The boardwalk's own hanging vines (lianas.glb reaches from z 36.8 to z 52.3) are seen from the landing and throw shade on its planks and into its light shafts; thicker, darker stems are drawn there in the place of thin gold cords. No file of the landing is changed. The pair is in this folder for the deputy's and the lead's eye.

## The frame's cost (MEASURED, from each still's own record)

| view, tier | draw calls, main then build | triangles, main then build | seconds, main then build |
| --- | --- | --- | --- |
| boardwalk.test, preview | 3938, 3938 | 40,079,825, 40,761,233 | 102.5, 104.2 |
| boardwalk.test, rough | 1505, 1505 | 6,859,883, 7,087,019 | 57.9, 62.2 |
| boardwalk.look, preview | 4290, 4290 | 40,395,241, 41,076,649 | not kept for main, 126.9 |

## The two questions of n4629

- Hosted total against its limit (MEASURED on dist/ of this head, 704 files): 369,959,650 bytes, 352.8 MB, against budgets.site.totalMb 400 of config/showcase.json. Main by sum, not drawn again: 359,555,872 bytes (round 1 added 9,380,918, round 2 adds 1,022,860). The largest file is 9,158,698 bytes against the 10 MB limit, and is not mine.
- Could the plank sheet be smaller with no pixel lost in the judged view? No (MEASURED). Packed again without loss it does not shrink (8,672,048 bytes against 8,670,398). At 1024 square it is 2,494,706 bytes (6,175,692 fewer), and a trial draw of boardwalk.test at the preview tier then differs from this head's in 95,641 pixels, 9 of them by more than 8 of 255, the largest step 10. The trial was put back; the sheet at the head is the 2048 one. If a step of 10 is allowed, the smaller sheet is one line of weather_planks.json and a new run.

## UNKNOWN

- Whether a fresh reader still reads rope or snake anywhere in the frame.
- How the vines read at the final tier and in motion.
