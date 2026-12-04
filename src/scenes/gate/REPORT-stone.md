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

## Slips of this round

- 54: after the memory cut of about 2:47 PM MT I made four tool calls (the gate's `stone.ts`, `draw.ts`, `parts.json`, two test runs) before reading the note, the brief and my memory file.
- 55: at about 2:58 PM MT a search over `src/scenes/flooded/draw.ts` printed three lines of it, though I keep away from the flooded room; nothing of it was used.
- 56: after the memory cut of about 3:09 PM MT five calls of the escape's bake stand before my reading of the notes, the brief and my memory file; whether they ran before or after the cut is UNKNOWN.
