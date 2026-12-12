# Boardwalk quality, round 4: the vines alone on main's planks

Written 4:12 PM MT, December 12, 2026 (read from the machine). Nothing here is called finished; no score is given by the builder.

First line owed: nothing here bends a kit sentence. No test that is on main is changed. One thing a reader of tests should know: src/scenes/boardwalk/weather.test.ts is a file of this branch only (not on main); its three tests of round 1's planks left it together with the planks' step, by the lead's ruling that the planks' green comes out. The vines' tests stay and two are added (MEASURED).

## The ruling taken (STATED, the deputy's note n4660, the lead at 3:32 PM MT)

"the vines alone on main's planks: keep the woody brown of the left vine, of the vine right of centre and of the root at the trunk's foot; mend the right vine's blurred see-through band; keep clear roots climbing the right trunk, in wood brown; drop the green on the plank tops and the darkened centre post".

## Head

- Code branch agent/boardwalk-quality, head 1766e3badb28eb20fa3a67510a2d71598bb1934b; main is 8f77a8ff6e78805de4325f560918f555af3e98d4 (MEASURED at the time of writing).
- The branch is not cut anew: it may not be rebased or deleted, so round 1 is taken out by a new commit on top. What the tree holds against main (MEASURED, git diff --name-only 8f77a8ff): ASSETS.md, parts/PARTS.json, pipeline/blender/boardwalk/RECIPE.md, weather_vines.json, weather_vines.py, the three vine files (lianas.glb, crossing-trunk-crossing-right-1.glb, crossing-trunk-crossing-right-2.glb), crossing.models.json, models.json, src/scenes/boardwalk/weather.test.ts. No plank file, no plank sheet, no plank step: the six plank files are main's bytes.
- Commits new in this push: 4e0f85e8 (round 3: the vines on the two trunks, a commit of its own), 5320aef2 (parts), 979596b8 (round 1's planks taken back out), 2b6b3ce3 (the vines' take 2), 1766e3ba (parts, by npm run parts, a commit of its own).
- Round 3 (4e0f85e8) holds nothing beyond the vines on the two trunks right of the break: two trunk files, their two rows of crossing.models.json, the numbers' rows among and amongStem, one line each at the end of RECIPE.md and ASSETS.md, two tests.

## Pictures in this folder (all JPG, quality 92, unmarked, none attached to a mail)

Every panel is drawn at one tier, preview (4 samples), 1280 by 720, each view's own tick and the seed 1936, by the brief's own command: npm run still -- --scene world --view <view> --tier preview --width 1280 --height 720 --out <path>.

- p1.jpg, p2.jpg: boardwalk.test (tick 479), main as it stands and this build. Which is which is told to the deputy alone.
- crossing-p1.jpg, crossing-p2.jpg and landing-p1.jpg, landing-p2.jpg: the two other judged views that change, in the same order as p1 and p2.
- look-p1.jpg, look-p2.jpg: boardwalk.look, the same order.
- build-beside-S02.jpg: this build (left) beside the approved picture SR2 02 Break (right).
- look-beside-LOOK.jpg: this build at boardwalk.look (left) beside the approved picture R2 A2 (right).

## What changed (ten lines)

1. Round 1's planks are out: the six plank files, their rows of models.json and the plank sheet are main's again; weather_planks.py and weather_planks.json leave the branch (they stay in its history at 81f03912). So no green on the plank tops and no darkened centre post: the planks and the post are main's own.
2. weather_vines.py now carries the four small functions it used to read from the planks' step; before any number was changed it wrote the same bytes as round 3 (MEASURED, cmp).
3. The right vine (the one that hangs before the dark trunk right of the middle, vine 6 of the laid order): its stem thinner (thinnestM 0.03 to 0.02), paler than the trunk behind it (tone [1.1, 2.1] to [2.3, 2.5]), its thin creeper close by it (leanM [0.08, 0.3] to [0.03, 0.07]). The cause of the band, as mailed at 3:38 PM: a stem twice the old plait's width in the trunk's own bark at the trunk's own darkness, with hair-thin strands hanging 8 to 30 cm off it.
4. That vine has its numbers by a new row of weather_vines.json, each, by the vine's number; every other hanging vine is made as in round 2 (the left vine, the vine right of centre, the root at the trunk's foot).
5. The stems that climb the two trunks right of the break (round 3 made them of the trunk's bark, and they sank into it as dark arcs): paler, tone [1.1, 2.1] to [2.3, 3.0] with bounds of their own [0.4, 3.4]. Their lines and girth are as laid.
6. The step's take is 2; each written file says so.
7. One line more at the end of RECIPE.md and one at the end of ASSETS.md; no existing line of either is changed.
8. Tests by additions: two in weather.test.ts (a vine's own numbers name only what the numbers have; the tone of the trunks' stems lies inside their bounds).
9. parts/PARTS.json by npm run parts, a commit of its own.
10. Nothing shared is changed: no file under config, world, src/world, src/core, tools, tests, kit or references; no row of the look; no sheet made.

## Seen by eye, unmarked (MEASURED, the builder's eye; not a score)

- boardwalk.test: the right vine is one thin pale-brown stem with a clear edge against the dark trunk; the roots on that trunk show as grey-brown lines where main's are gold; the left vine and the root at the lower right edge are round 2's brown wood; the deck and the centre post are main's.
- Still unlike S02 and not touched here: the fallen branch (a wavy striped ribbon), the yellow reeds, the gold fungus stubs, the left trunk (dark and bare where S02's is mossy), the dark olive frame.
- crossing.test and landing.test: I see no difference between the panels of either pair.

## Two runs, the same bytes (MEASURED)

Two runs into two empty folders, and the files at the head, the same:
- lianas.glb: 25 vines, 125,320 triangles, 5,880,344 bytes, sha256 4cb284fccbee75726678176e3564e7b03aa83baa4388b1d69a02ba19f55b54fe
- crossing-trunk-crossing-right-1.glb: 4 vines, 27,592 triangles, 1,795,892 bytes, sha256 17fb30ac05987f6bca659824bb01200590b26c96a773bff75754622c623cb356
- crossing-trunk-crossing-right-2.glb: 6 vines, 29,232 triangles, 1,812,748 bytes, sha256 506ac3b15fe1e2b4c39ed7c0acaaa20b6810fa13ab813f51224483f9049b9f80

## Tests (MEASURED, one file at a time, at the head, all green)

tsc exit 0. src/scenes/boardwalk: weather 8, models 20, boardwalk 9, far-end 2, moves 6, swings 4. src/scenes/crossing: models 9, crossing 6. src/scenes/landing/models 7. tests/scenes: near 5, near-held 3. tests/world: surfaces 71, maps 21. tests/tools/hostcheck 18. Not run, by the brief: the whole-world page tests, npm run gate, the whole npm test, the sound's tests.

## The counts (MEASURED, main against this build, pixels differing of 921,600)

The counts are at the rough tier (1 sample), where two draws of one build have the same bytes (floor 0, measured in round 2's landing paper); the panels are at preview. The preview pairs' own counts are in the last column.

| view | rough | preview pair |
| --- | --- | --- |
| boardwalk.test | 68,743 | 78,090 (34,560 by more than 8 of 255) |
| landing.test | 55,791 | 94,351 (14,188 by more than 8) |
| crossing.test | 5,788 | 9,004 (480 by more than 8, all in the right quarter) |
| causeway.test | 0 | not drawn |
| gate.test | 0 | not drawn |
| logrun.test | 0 | not drawn |
| roots.test | 0 | not drawn |
| heart.test | 0 | not drawn |

boardwalk.look, preview pair: 96,262 (40,640 by more than 8).

The split of the two other views (rough; split.py beside this paper; masks from the scene's shapes through the view's camera into empty arrays, never onto a picture; shade is where the tool's own light view, the sun alone on white, differs between the two builds, grown 1 px):

| landing.test | pixels | by more than 8 | where |
| --- | --- | --- | --- |
| the thing: vines 19,050, their mirror image 10,073, planks 0 | 29,123 | 11,741 | x 0 to 1119 |
| its shade | 26,361 | 7,339 | the landing's bark 12,962; the landing's wood 2,822 (x 1020 to 1279); the boardwalk's bark 1,006; water, mist and shafts 9,571 |
| neither | 307 | 17 | landing's wood 131 (largest step 3), landing's bark 62 (largest step 4), elsewhere 114 |

Round 2's split of this view was 29,621, 26,306 and 310: the same picture, the planks' 336 gone.

| crossing.test | pixels | by more than 8 | where |
| --- | --- | --- | --- |
| the thing: the trunks' vines | 559 | 467 | x 1178 to 1279, y 0 to 88: the upper right corner |
| its shade | 4,269 | 7 (largest step 16) | x 366 to 1279, water and mist |
| neither | 960 | 0 | 956 of them a step of 1 of 255, the largest 7; all within 20 px of where the light changed: with the light's difference grown 3 px 310 stay, 8 px 16, 20 px 0 |

No pixel of crossing.test or landing.test differs by more than 8 outside the thing and its shade, but the 17 of landing.test that round 2's paper names.

## The frame's cost (MEASURED, each still's own record; the tier's own measure)

| view, tier | draw calls, main then build | triangles, main then build | seconds, main then build |
| --- | --- | --- | --- |
| boardwalk.test, preview | 3938, 3938 | 40,079,825, 40,687,361 | 102.5, 99.6 |
| boardwalk.look, preview | 4290, 4290 | 40,395,241, 41,002,777 | 122.0, 121.8 |
| crossing.test, preview | 3745, 3745 | 39,233,681, 39,841,217 | 115.5, 113.8 |
| boardwalk.test, rough | 1505, 1505 | 6,859,883 (STATED, round 2's paper), 7,062,395 | 57.9 (STATED), 58.0 |

## Hosted (MEASURED)

- Bytes added to public/ against main, by git's trees (git ls-tree -r -l, summed): 534,230,305 less 533,085,252 = 1,145,053 bytes (1.15 MB). Rounds 1 and 2 as pushed before stood at 9.9 MB added; the planks' 8.9 MB are out.
- dist/ of this head: 703 files, 360,914,982 bytes, against budgets.site.totalMb 400. The largest of my files is lianas.glb, 5,880,344 bytes, against 10 MB a file.

## S03 (n4637)

S03's two right trunks show furrowed bark with pale lichen, green moss at the foot and grey hanging moss from bare limbs; no golden vines.

## UNKNOWN

- Whether a fresh reader reads the right vine as mended, and the trunk's roots as clear.
- How the vines read at the final tier and in motion.
