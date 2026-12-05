# Report of scenes_far_builder: first built passes (the lead's notes n2500 and n2510, Dec 4, 2026)

My report of this round lies here and no longer in `src/scenes/logrun/REPORT-far.md`: the log run's folder is `scenes_near_builder`'s from n2510 on, and I change nothing there.

## The gate and the temple front: the stone, take 1 (written 3:04 PM MT)

- What: 14 things of `world/layout.json` are drawn as made files in the place of their grey boxes: the base, second and third tier left and right, the top blocks left and right, the two jambs, the lintel, the wall above the lintel, the forecourt's paving, the sill slabs. Coursed blocks with cushioned faces and open joints; one ripple-ring relief each side on the base tier and on the second tier. Full set 81,370 triangles, 3,672,216 bytes; rough set 35,548 triangles, 1,901,868 bytes (MEASURED from the tables).
- Where: `public/models/gate/stone/` (and `rough/`), `src/scenes/gate/stone.ts`, `draw.ts`, `parts.json` (14 rows now `built`, by script), `stone.test.ts` (new, 5 tests, each with its broken copy; one more shown red on a config with `proudM` 0.05).
- Script: `pipeline/blender/gate/stone.py` with `stone-shapes.json` on `agent/scenes-far-bake` at `71a31a40`; it runs the hall of roots' script, which now takes a unit's own shapes file. MEASURED: the hall's 46 files of each set come out the same bytes as on main.
- Key added, on the lead's word (n2510, point 1): `units.gate.build.stone` (`models`, `files.rough`, `proudM` 0.15 with its note) and `stoneNote`.
- MEASURED: no point of a file stands more than 0.114 m out of its thing's box. The boxes stay the walk's solids and floors; no point and no solid of the layout moves.
- The pair: still of the view `gate.test` on `034f88c2` (2720x1530, film tier, 463.19 s to draw, sha256 `1a0915aa…4696`) beside S05, unmarked.
- Its three largest gaps, by my eye, nothing judged:
  1. The middle of the picture is still grey: the round door, the sheet of vines over it and the water each side are stand-ins; and the jambs and the lintel read as dark as the walls where S05 has pale single stones round the door.
  2. The stone is near black, bare and unlit: S05's is grey-green, mossy on every ledge, warm where the light from the upper right falls. The cap slabs that stand out at the top of each tier are not made.
  3. The paving reads as loose slabs with wide black joints and raised edges: S05's is tight wet flagstones with leaves and shallow puddles.
- Still stand-ins at the gate: the water left and right, the round door (waits for the look's surface `round-door-stone`, n2510 point 2), the vines over the door, the two trunks in the fog, the stone disc and its socket.

## The flooded room and the side room: what is half done, for the third builder (n2500, point 3)

- On `620261b5`: 22 things of the flooded room are made files (`public/models/flooded/`, read by `src/scenes/flooded/made.ts` through `units.flooded.build.models` and `.files`; bake `pipeline/blender/flooded/build.py` on `agent/scenes-far-bake` at `7fc82198`): the ten steps down, the stair's two side walls and roof, the entry wall above, left and right of the stair mouth, the back wall left, right and above the far door, the far door, the roof slabs. They were made for what the hall of roots shows through its way on, not for the room's own view.
- Half done: the ten steps, the far door and the entry wall above the stair mouth are each one plain box of stone, no blocks cut. Not begun: the three carved heads on the back wall, the rings, the water, everything else of the room; the room's own view was never set beside its picture.
- The side room: nothing built by me; every row a stand-in.

## The heart: the stone, take 1 (written 3:06 PM MT)

- What: 32 things of `world/layout.json` are drawn as made files in the place of their grey boxes: six steps up, the passage's two walls, roof and landing, the chamber's paving and the fifteen runs of its wall, two piers, the altar, the stepping slabs, the two fallen carved pieces. Full set 71,099 triangles, 3,824,212 bytes; rough set 46,899 triangles, 2,944,564 bytes (MEASURED from the tables).
- Where: `public/models/heart/stone/` (and `rough/`), `src/scenes/heart/stone.ts`, `draw.ts`, `parts.json` (32 rows now `built`, by script), `stone.test.ts` (new, 5 tests, each with its broken copy), `heart.test.ts` (the checks of size and place read each made thing as the grey box the layout gives it; a new check holds every built row to its script).
- Script: `pipeline/blender/heart/stone.py` with `stone-shapes.json` on `agent/scenes-far-bake` at `404e0df0`.
- Key added, on the lead's word (n2510, point 1): `units.heart.build.stone` (`models`, `files.rough`, `proudM` 0.15 with its note) and `stoneNote`.
- A reading of mine to rule on: the two fallen pieces' rows name Scenery from the pictures, which is off; I made them the baseline way (The places) and left the rows' `method` as it stands.
- Still stand-ins at the heart: the tree's flare and trunk, the crown, the thick root, the roots round the idol, the two waters.
- The pair: view `heart.test` (the camera of S12, the preset heart at tick 0), half size 1360x765, film tier, 227.62 s to draw, sha256 17fb98ac...575d (MEASURED), beside the picture S12, unmarked. The still reads: STAND-IN in part.
- Its three largest gaps, by my eye, nothing judged:
  1. The middle is white stand-ins and the top is black: the tree with its flare, its roots round the idol and the thick root is plain white boxes, the water in front a white sheet, and over the wall there is no crown and no sky; the picture's middle is the mossy trunk gripping the altar under an open, sunlit crown with shafts of light.
  2. The round wall is plain coursed blocks with an even top: the picture's wall is carved with large ripple rings from end to end, broken and stepped at its top, with moss and hanging roots on it. The fallen ring-carved piece at the front does not read in the frame at all.
  3. The stone is dark, bare and unlit, on flat dark paving: the picture has warm sun on grey-green mossy stone, the piers fluted and weathered, and a floor of earth, leaves, ferns and a shallow pool.

## The escape: the falling block and the flat boat, take 1 (written 3:48 PM MT)

- What: two of the escape's five things are made files in place of their grey boxes: the block that falls in the hall (144 triangles, 10,120 bytes; rough 120 and 9,072) and the flat boat (26 boards, 8,904 triangles, 422,436 bytes; rough 4,584 and 235,232) (MEASURED from the bake's table).
- Where: `public/models/escape/made/` (two files, `models.json`, `rough/`); `src/scenes/escape/made.ts` reads the table and `draw.ts` draws each made file in place of its box, moved by the state's place less the layout's centre; `made.test.ts` (5 tests, each shown red once on a broken copy inside the test). `escape.test.ts` and `sinking.test.ts` are mended to read the grey list where they measure boxes.
- Script: `pipeline/blender/escape/stone.py` with `stone-shapes.json`, on `agent/scenes-far-bake` (block: commit 987df671; boat: commit dcb90899). It runs the hall's script, to which two things were added: a floor for an area that has none of its own (`floorOfUnit`) and boards (`build_boards`). The hall's own files are unchanged by them: STATED from reading, not run again.
- Key, on the lead's word (n2530, point 1; n2540, point 2): `units.escape.build.stone` (`models`, `files.rough`, `proudM` 0.15, each with its note) and `stoneNote`. One run of the script writes one table, so this table also holds the boat, which is wood; the note says so.
- Rows: `escape.falling-blocks-in-the-hall` and `escape.flat-boat-waiting` read built on this branch, on my word (n2530, point 4).
- Still stand-ins at the escape: the wave, the rising water, the swamp over the temple. Not made: the boat's rake at the bow, its seat, rope and pole. The block falls whole: it does not turn and does not break. The same boat at the landing is the landing's and stays as it is there.
- The pair of the hall: view `escape.test` (the camera of S13), half size 1360x765, film tier, sha256 97ee6e17...4f08 (MEASURED), drawn from the block's commit 2d51a950, beside the picture S13, unmarked. The still reads: STAND-IN in part.
- Its three largest gaps, by my eye, nothing judged:
  1. The water is one flat grey sheet over the floor: the picture has brown torrents bursting through both walls, with spray and foam.
  2. No falling block is in the frame at the view's state (the still counts 153 built models and 172 stand-in pieces, the same as before the block was made: MEASURED), where the picture has three blocks falling in a shaft of light. The view's state is not mine to change.
  3. Flat even light, a dark stair mouth at the far end and a grey figure at the left: the picture has warm shafts from the hole in the roof, the round door rolling shut at the far end and wet dark stone.
- One line in a file of the near builder, on the lead's word (n2550, point 1): line 214 of `src/scenes/landing/landing.test.ts` counted the escape's waiting boat among stand-ins alone, so a made boat read as no boat (1 test red, MEASURED). It now counts any drawn thing of that part: `drawn(ESCAPE, state).filter((t) => 'part' in t && t.part === waiting.part).length` (the `'part' in t` is what the types ask for, since words in the world carry no part). Shown red once on a broken copy that draws no boat (`escape.altar: expected [0, 0] to equal [0, 1]`). No other line of that file is changed.
- The boat has not been seen on the page: no view shows the foot of the causeway's flight in a state of the escape (the set-back points of the escape are all inside, and no view stands beside S14). Its pair is the file alone, drawn by Blender with one plain colour and no surface, beside the picture S01, which shows the same boat at the dock. Its three largest gaps, by my eye: (1) plain even boards with no wear, wet, moss or gaps, where the picture's are grey, split and wet; (2) no seat across it, no rope, no flare of the sides and no rake at the bow; (3) it is not seen in its water, at dusk, with the temple going down behind it, which is what S14 shows. A view beside S14 is the lead's to give.
- For the hall of roots, when it comes round (n2530, point 6; n2540, point 3): the far end behind the web, my stair mouth, a stand-in that reads flat and pale, is first on the list of its next take.

## The hall of roots: take 38, heavier roots (written 4:38 PM MT)

- On the lead's note n2550, point 4 (look_builder's reading beside S07: ours are thin pale strands where the picture has heavy masses; the shape is mine, the colour the look's).
- What changed, four files of 48 in each set, every other file the same bytes (MEASURED by the hand-in script): the two thick hanging curtains (`hanging-roots-thick-near-left` 24,862 triangles, `hanging-roots-thick-right-over-the-murals` 14,033) keep every root at its place, each thicker (radius 0.02 to 0.06 m, more than a third stout, up to 2.3 times that; before 0.014 to 0.044, three in ten, 1.7 times); and two new parts of dressing, `roots.root-mass-down-the-left-wall-at-the-far-end` (17,850) and `roots.root-mass-down-the-right-wall-at-the-far-end` (15,864): trunks of 0.05 to 0.12 m radius with flared feet, between the last pier and the webs. The full set: 338,617 triangles.
- Script: `pipeline/blender/roots/build.py` with `shapes.json` on `agent/scenes-far-bake` at 6775919e (a group of strands may now have a thickness, a flare and a hold off the wall of its own, and may leave the floor's litter where it lies). No key of the config is added. Rows: two new, built, in `src/scenes/roots/parts.json`.
- What I left alone: the pale blocks behind the web are the stair down, files of `public/models/flooded/`, which are the third builder's now (n2500, point 3).
- The pair: view `roots.test` (the camera of S07), half size 1360x765, film tier, 925.93 s to draw beside a running four, sha256 55e962a6...f6d6 (MEASURED), beside the picture S07, unmarked. The still reads: STAND-IN in part (155 built models, 172 stand-in pieces).
- Seen: the two near curtains read thicker than in take 36, and a brown mass of trunks stands at each side of the web at the far end, where there was bare wall.
- Its three largest gaps, by my eye, nothing judged:
  1. At the near left the picture has trunks as thick as a leg, grown into one mass that clings to the pier, with flared feet running out over the floor: ours is still a curtain of separate, nearly straight strands, the thickest about an arm thick.
  2. The far end is a flat pale sheet of web with pale blocks behind it, and nothing hangs across it: the picture's far end is dark, behind many lit roots that hang across the whole width. The two new masses stand only at the walls.
  3. At the near right the picture has a few dark thick roots that snake down the wall and bend out at the foot: ours hang straight as a curtain and hide more of the murals than before.
- What I mend next: trunks grown together at the near left, with feet over the floor; roots hanging from the vault across the far end, before the webs.

## The hall of roots: take 39, trunks at the near left and roots before the webs (written 4:52 PM MT)

- On the lead's notes n2550, point 4, and n2570, point 2 (heavier root masses at the near sides and at the far end; the roots in front of the pale blocks, which are the flooded room's stair and are left alone), and on my own two largest gaps of take 38.
- What changed, two files of 49 in each set, every other file the same bytes (MEASURED by the hand-in script): `hanging-roots-thick-near-left` (49,364 triangles, 24,862 before) keeps every root it had at its place and has, inside the same solid's box, trunks of 0.07 to 0.115 m radius that start apart under the roof, are bound into one mass at the first left pier and run their feet out over the floor, with thinner stems wound round them (35 tubes); and one new part of dressing, `roots.roots-hanging-from-the-vault-before-the-webs` (7,331 triangles; 70 roots, 4 not made under the open roof): roots from the underside of the vault across the hall's width, 0.45 to 1.6 m before the webs, none ending lower than 2.6 m over the floor (the clear height the roots through the holes keep). The full set: 370,450 triangles.
- Script: `pipeline/blender/roots/build.py` with `shapes.json` (`roots.thick.trunks`, `vaultRoots`) on `agent/scenes-far-bake` at d06b5dae. No key of the config is added. Rows: one new, built, in `src/scenes/roots/parts.json` (51 rows, 49 built).
- Locally: tsc 0; `src/scenes/roots`, `tests/tools/parts.test.mjs`, `src/core/models.test.ts`: 4 files, 72 passed.
- The pair: view `roots.test` (the camera of S07), half size 1360x765, film tier, 441.66 s to draw beside a running four, sha256 9c3704c4...4935 (MEASURED), beside the picture S07, unmarked. The still reads: STAND-IN in part (156 built models, 172 stand-in pieces).
- Seen: at the near left the curtain now has thick stems among its strands and feet that run out over the floor; across the top half of the far end roots hang before the web, where there were none.
- Its three largest gaps, by my eye, nothing judged:
  1. The far end is still a flat pale sheet of web, the brightest thing in the frame, and the new roots before it are thin and stop above head height: the picture's far end is dark, with lit roots hanging to the floor across its whole width.
  2. The near left is still mostly straight, parallel strands of one pale straw tone, and the pier behind them does not read as gripped: the picture has a few heavy, dark, twisting trunks that hold the pier, with a mat of roots over the floor at its foot.
  3. The floor and the right wall: ours is bare, clean paving, with straight roots hanging over the murals; the picture's floor is strewn with litter and crossed by roots, and a few thick dark roots snake down the right wall.
- What I mend next: fewer, heavier, twisting trunks at the near left in the place of part of the straight strands; the roots before the webs thicker, and longer at the two sides, off the walker's way.

## The heart: the tree's root flare, its trunk and the thick root, take 1 (written 4:57 PM MT)

- On the lead's note n2500 (every area gets a first built look in place of its stand-ins) and my own largest gap of the heart's stone beside S12 (the middle is white stand-ins).
- What: three more things of `world/layout.json` are drawn as made files in the place of their white boxes: `giant-tree-of-the-heart-root-flare` (1,344 triangles), `giant-tree-of-the-heart-trunk` (8,344) and `thick-root-across-the-altar-front` (2,232). Flare and trunk are one skin lofted up the layout's two round solids, as wide as each is, with nine ribs and furrows between them, deepest in the flare; the root is three strands laid along the layout's box of it, humped. All wear the look's `bark-of-the-heart-tree`; the colour is the look's. The stone's 32 files are the same bytes (MEASURED by the hand-in script). Full set 35 models, 83,019 triangles; rough set 50,451.
- Where: `public/models/heart/stone/` (and `rough/`), the stone's own table, drawn through `units.heart.build.stone` by `src/scenes/heart/stone.ts` unchanged in its code (its head comment and the key's note now name the tree). No key added. Three rows of `src/scenes/heart/parts.json` now read `built`, by script (35 of 39); they keep their `method` (Scenery from the pictures, which is off), as the two fallen pieces do (n2530).
- Script: `pipeline/blender/heart/stone.py` with `stone-shapes.json` (`tree`, `tree.lying`), which runs `pipeline/blender/roots/build.py` (`build_tree`), on `agent/scenes-far-bake` at 8ad1c838 (flare, trunk) and f83db854 (the root).
- No new test: the heart's own tests hold each new file as they hold the stone (its bytes and hash, a surface the look holds, inside its thing's box within `proudM`, drawn once with no grey box beside it, the same things in the smaller set). Locally: tsc 0; `src/scenes/heart`, `tests/tools/parts.test.mjs`, `src/core/models.test.ts`: 5 files, 61 passed.
- Still stand-ins at the heart: the roots round the idol (the hands cut them), the two waters, the crown.
- The pair: view `heart.test` (the camera of S12), half size 1360x765, film tier, 54.76 s to draw, sha256 df99d17c...78b4 (MEASURED), beside the picture S12, unmarked. The still reads: STAND-IN in part (159 built models, 169 stand-in pieces).
- Seen: a brown trunk of bark stands where the white box stood, and a brown root humps across the altar's front where the long white box lay; the altar's stone shows behind it. The flare hardly shows: it stands behind the altar.
- Its three largest gaps, by my eye, nothing judged:
  1. The trunk reads as a smooth, even, red-brown post: the picture's trunk is wider, grey and mossy, deeply furrowed, with roots that run down it, grip the altar and the idol and spread over the ground toward the eye.
  2. Above the wall all is black: no crown, no sky, no shafts of light; the picture's top is an open sunlit crown.
  3. White stand-ins remain in the middle of the frame (the roots round the idol, the water in front), on bare dark paving: the picture has earth, leaves, ferns and a shallow pool.
- What I mend next: roots of the tree down the trunk's front and over the altar's sides to the paving, as dressing; deeper furrows up the trunk.

## The gate: the two trunks in the fog, take 1 (written 5:14 PM MT)

- On the lead's note n2500 (every area gets a first built look in place of its stand-ins): two of the gate's remaining stand-ins.
- What: `trunk-in-the-fog-left-of-the-front` and `trunk-in-the-fog-right-of-the-front` are drawn as made files in the place of their grey boxes. Each is one skin up its own round solid of `world/layout.json`: as wide as the solid at its foot, a ribbed, furrowed buttress over its lowest 5 m, then narrowing to about 0.4 of that width (the layout's own note on these trunks). Each 3,960 triangles (smaller set 1,020), surface `swamp-trunk-bark` of the look; the colour is the look's. The stone's 14 files are the same bytes (MEASURED by the hand-in script). Full set 16 models, 89,290 triangles; smaller set 37,588.
- Where: `public/models/gate/stone/` (and `rough/`), the stone's own table, drawn through `units.gate.build.stone` by `src/scenes/gate/stone.ts` unchanged in its code (its head comment and the key's note now name the trunks). No key added. Two rows of `src/scenes/gate/parts.json` now read `built`, by script (23 of 27); they keep their `method`.
- Script: `pipeline/blender/gate/stone.py` with `stone-shapes.json` (`trees`), which runs `pipeline/blender/roots/build.py` (`build_tree`, made general for a trunk with no flare of its own in the layout), on `agent/scenes-far-bake` at 0fd7555d. The heart's files baked again by the changed script are the same bytes (MEASURED).
- No new test: the gate's own tests hold each new file as they hold the stone. Locally: `src/scenes/gate`, `tests/tools/parts.test.mjs`, `src/core/models.test.ts`: 5 files, 63 passed.
- Still stand-ins at the gate: the round door (it waits for the look's surface `round-door-stone` on a main in my tree, n2510), the vines over the door (the hands cut them), the waters.
- The pair: view `gate.test` (the camera of S05), half size 1360x765, film tier, 647.69 s to draw beside a running four, sha256 55f810d2...183d (MEASURED), beside the picture S05, unmarked. The still reads: STAND-IN in part (161 built models, 167 stand-in pieces).
- Seen: the temple front as before, with the roof tree's pale roots, the round door a grey stand-in, flat pale sheets of water at the foot and sides. The two trunks do not show: by code from the layout's camera of S05 and the trunks' own solids both stand outside this frame (the left trunk's inner edge at 1.00 to 1.05 of the half width, the right one's at 1.22 to 1.28; MEASURED). So a second pair shows the left trunk's file alone, drawn whole by Blender with no marks, beside S05: a tall pale post with shallow ribs, a little wider at its foot.
- Its three largest gaps, by my eye, nothing judged:
  1. The file is a straight, even post: the picture's trunks at the frame's edges are far heavier, lean, widen into a broad buttress at the water and carry hanging moss and boughs.
  2. No view of mine shows the trunks in place: whether they read through the fog from the causeway's and the boardwalk's views (near's) is UNKNOWN.
  3. The gate's frame itself still has the round door and the vines as grey stand-ins in its middle, the roof tree's roots thin and pale where the picture has heavy brown roots with leaves, and flat pale water.
- What I mend next: a broader, deeper-ribbed buttress and a lean for each trunk within its solid; then heavier roots of the roof tree over the front.

## Slips of this round

- 54: after the memory cut of about 2:47 PM MT I made four tool calls (the gate's `stone.ts`, `draw.ts`, `parts.json`, two test runs) before reading the note, the brief and my memory file.
- 55: at about 2:58 PM MT a search over `src/scenes/flooded/draw.ts` printed three lines of it, though I keep away from the flooded room; nothing of it was used.
- 56: after the memory cut of about 3:09 PM MT five calls of the escape's bake stand before my reading of the notes, the brief and my memory file; whether they ran before or after the cut is UNKNOWN.
- 57: after the memory cut of about 3:44 PM MT seven calls stand before my reading of the notes, the brief and my memory file: polls of the gate's four, its two green mails and an own look at the boat's file.
- 58: after the memory cut of about 5:11 PM MT five calls stand before my reading of the notes, the brief and my memory file: the gate view's camera read by code from `world/layout.json`, a difference of two own pairs by code, and an own look at a trunk's file.
