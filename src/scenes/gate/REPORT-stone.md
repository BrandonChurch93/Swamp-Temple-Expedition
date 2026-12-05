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
  2. The round wall is plain coursed blocks with a level top: the picture's wall is carved with large ripple rings from end to end, broken and stepped at its top, with moss and hanging roots on it. The fallen ring-carved piece at the front does not read in the frame at all.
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

## Slips of this round

- 54: after the memory cut of about 2:47 PM MT I made four tool calls (the gate's `stone.ts`, `draw.ts`, `parts.json`, two test runs) before reading the note, the brief and my memory file.
- 55: at about 2:58 PM MT a search over `src/scenes/flooded/draw.ts` printed three lines of it, though I keep away from the flooded room; nothing of it was used.
- 56: after the memory cut of about 3:09 PM MT five calls of the escape's bake stand before my reading of the notes, the brief and my memory file; whether they ran before or after the cut is UNKNOWN.
- 57: after the memory cut of about 3:44 PM MT seven calls stand before my reading of the notes, the brief and my memory file: polls of the gate's four, its two green mails and an own look at the boat's file.
