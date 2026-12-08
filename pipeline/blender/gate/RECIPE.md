# The built dressing of the temple front: how it is made again

Written Dec 3, 2026, 5:25 PM MT, by `scenes_near_builder`. `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe."

## What it is

The lead's ruling of Dec 3, 2026, 4:52 PM MT (note n1700, point 2): "Roots over the top, hanging moss from bare limbs, more trunks in the fog and the far canopy move no point and no solid of the layout: they are dressing of the gate's unit, built by script as the boardwalk's is, and judged in boardwalk.look beside LOOK, its far end, side by side and unmarked." The roof tree's foot and fork were then with the manager.

The dressing stands for no thing of `world/layout.json`. It is drawn (`src/scenes/gate/draw.ts`) and it is no floor and no solid: it stops nobody.

The roof tree itself came with the lead's note of Dec 3, 2026, 5:28 PM MT, on the manager's ruling of 5:04 PM MT: "the roof tree forks low and bears leaves of its own"; "The layout's cylinder is its solid, not its shape." Its model stands under the part id of the layout's thing, `gate.giant-tree-on-the-roof-front-trunk`, and the scene draws it in the place of that thing's grey stand-in. The cylinder stays the walk's solid: nothing of the walk reads the model.

## Where the script lies

The script imports `bpy`, so it is not on this branch. It lies on the branch `agent/scenes-near-bake`, which is never merged into `main`:

- branch `agent/scenes-near-bake`, commit `e0cdbef` (the roof tree's take 3 and the moss on its limbs, written 6:27 PM MT; the tree's take 2 stood at `8e17755`; the four files of the dressing other than the moss and the far canopy are those of `65d0dec`, byte for byte)
- `far-canopy.glb` is of the commit `677feee` of the same branch (Dec 3, 2026, 6:44 PM MT; take 5 of the canopy, the lead's ruling of 6:55 PM MT, note n1850, point 3); the other files that commit writes are the same bytes as at `e0cdbef` (MEASURED)
- `pipeline/blender/gate/build.py`: the script. It reads the boardwalk's script (`pipeline/blender/boardwalk/build.py`, which bakes only when it is run as the script) as a module, for the shapes, the tubes, the cards and the writer of sheets.
- `pipeline/blender/gate/shapes.json`: every shape number the script uses, each the build's starting number, set by eye beside `LOOK`.

## What it reads

`config/showcase.json` (the seed, the path of the layout, the views, `units.gate.build.things.door`, `walk.eyeHeightM`, `walk.bodyWidthM`) and `world/layout.json` (the area of the unit: its walls as boxes of stone, the tree whose foot stands highest as the roof tree, the other trees as the rows in the fog, the round door and its travel; the bounds of the rooms, which are the areas with a floor of their own and no fog). It opens no picture itself. The one sheet it lays is the boardwalk's sheet of hanging moss, handed to the bake as a folder (`--sheets`), made by `pipeline/generated/boardwalk/sheets.py` out of `pipeline/generated/boardwalk/hanging-moss.generated.png` (`pipeline/generated/boardwalk/RECIPE.md`). No picture was generated for the dressing.

## The command

Blender 4.5.17 LTS for Linux (`blender-4.5.17-linux-x64.tar.xz`, the same archive `pipeline/blender/boardwalk/RECIPE.md` names), unpacked under `.tools/`. On the bake branch:

```
python3 pipeline/generated/boardwalk/sheets.py --out <sheets>
.tools/blender-4.5.17-linux-x64/blender -b --python pipeline/blender/gate/build.py -- --out <folder> --maps 1 --sheets <sheets>
```

`--render <png> --view <a view of the config> --far 1` adds a plain render of the shapes at that view's camera, its far end alone, with grey boxes for the layout's solids and an air by depth of the script's own: a working look at shapes only, never the world's own frame.

MEASURED (Dec 3, 2026, 5:25 PM MT): two runs at `65d0dec` on one machine wrote the same bytes for all 8 files (sha256 of each compared). UNKNOWN: the same bytes on another machine. MEASURED: with the gate's script beside it, the boardwalk's script writes the 35 files of its take of 4:23 PM MT byte for byte (run at `2dc30cb`; the boardwalk's script has not changed since). One take was made of each file at this commit, the fourth of the script; the files here are that take.

## What it writes (all in `public/models/gate/`)

- `models.json`: the table, as the boardwalk's: for each file its `part`, its material names, its triangles and its bytes; under `maps` the one sheet.
- `far-canopy.glb`: part `gate.far-canopy`, 56,320 triangles, 2,032,280 bytes, sha256 `6b84d9fcbb31dd922c032b496fe9032aba2be48dcadabd1e4b5bd6fd7aa19f84`; it wears `canopy-leaf`. Take 5, at `677feee`; two runs wrote the same bytes (MEASURED, 6:45 PM MT). The take before (at `65d0dec`): 2,032,276 bytes, sha256 `4c6ae1ee7a01d9720989b8bf5589a72909ff5388b8a68b4c3cf5d5930b9597a6`.
- `hanging-moss.glb`: part `gate.hanging-moss`, 6,208 triangles, 473,412 bytes, sha256 `60651fe9a519f4f94e0b98e22f380e22d299f5f485a134254590472eab7c921e`; it wears `hanging-moss`. Since take 3 of the roof tree it holds the tresses on the roof tree's limbs too (210 of them); the tresses on the bare limbs are those of `65d0dec`.
- `more-trunks-in-the-fog.glb`: part `gate.more-trunks-in-the-fog`, 6,912 triangles, 462,416 bytes, sha256 `c435fa4a409824057517272e30ecc331850317ae91f5b1e52359558de9ced7b4`; it wears `swamp-trunk-bark`.
- `roots-over-the-temple-top.glb`: part `gate.roots-over-the-temple-top`, 22,496 triangles, 1,553,908 bytes, sha256 `0f9bd14803ebeb3f4c49fc12a33abed201abaa36e7624b9a711ebe4c66de9eb6`; it wears `pale-root-bark-of-the-temple-tree`.
- `thin-bare-limbs.glb`: part `gate.thin-bare-limbs`, 5,928 triangles, 428,716 bytes, sha256 `4b78600b760240eb70eff74a1b1de263a0dfc434e37a0d7c2694066e17193887`; it wears `swamp-trunk-bark`.
- `thin-roots-beside-the-door.glb`: part `gate.thin-roots-beside-the-door`, 4,528 triangles, 314,104 bytes, sha256 `1d5aedc9c783db218a3a93ff28a228112b8272285e92eb9795554b79df6e8e91`; it wears `pale-root-bark-of-the-temple-tree`.
- `hanging-moss.colour.png`: the boardwalk's sheet of moss cards, byte for byte (sha256 `64c58292f7d159e2d7594901a6e12be952909d034f9304f829f52105765de88f`), laid here because the look finds a sheet in the folder of the model that wears it.

Each `.glb` is binary glTF 2.0, not packed, no map inside, in the frame of `world/layout.json`, metres, +y up, standing at its place with no pose. Each mesh carries positions, normals, one set of UVs, tangents and a vertex colour (red: where moss gathers; green: where wet gathers; blue: 1).

- The roots: tubes that leave the layout's trunk above its foot, come down like legs, lie over the blocks of the temple front and end on the second tier or down its front. A thick root comes no lower than the walker's eyes and his body's width over the floor; no root lies where the round door stands or rolls. The thin ones go over the lintel and down the jambs beside the door.
- The limbs and the moss: thin bare limbs from trunks beside the temple, with tresses of moss as cards, ending above the walker.
- More trunks in the fog: beside and behind the temple, off every room and beyond the bounds of the area.
- The far canopy: pale lumpy masses of leaf behind and beside the temple, shells without leaf cards. Open to the sun since take 5: no mass is laid where it would shade the low air (from the water up to 6.5 m over the floor; `farCanopy.clearAirM`, `openToSun01` and `sunSamples` in `shapes.json`) of the outside areas from the gate out to the look sample's, on the way to the layout's sun on arrival. Why: `look_builder` MEASURED (6:22 and 6:47 PM MT) that the take before put the far end of `boardwalk.look` in shade (colour distance beside `LOOK` 45.04; 31.26 with take 5). MEASURED by rays against the file's triangles, 12 x 12 places an area at six heights from 1.3 to 14.7 m: every ray from the gate, the causeway, the crossing and the boardwalk passes (the take before: 0.42 open at 1.3 m and 0.58 at 4.0 m over the gate).
- The trunks and limbs wear `swamp-trunk-bark` by name and no sheet of their own here: the boardwalk's three bark sheets are not laid in the repo twice (`shapes.json`, `sheetsLaid`).

- `giant-tree-on-the-roof-front-trunk.glb`: part `gate.giant-tree-on-the-roof-front-trunk`, 45,918 triangles, 4,233,900 bytes, sha256 `cc38b52f7d1f46023ee860f7cc5381754dc14e4fa692e837410a8bdf73f3396f`; it wears `pale-root-bark-of-the-temple-tree` and `canopy-leaf`. Take 3 of the tree (take 2: 48,600 triangles, 4,550,376 bytes, at `8e17755`). MEASURED (6:27 PM MT): two runs of take 3 wrote the same bytes for all 9 files; the files other than the tree and the moss kept the bytes they had at `65d0dec`.

## The roof tree

- From the layout, by code: its place (the cylinder's axis), its thickness at the roof line (the cylinder's width), its foot (the cylinder's foot) and its top (the cylinder's top).
- CHOSEN inside the manager's words (`shapes.json`, `roofTree`): 5 flanges ("4 to 6 big flanges", from `S05`), the longest reaching twice the trunk's radius at the roof line, the first straight to the front; the fork 2.0 m over the roof line ("about 1.6 to 2.4 m", from `LOOK` and `S04`); 5 limbs ("3 to 6 limbs").
- CHOSEN, no picture shows it: the top (a dome that ends at the layout's top of the tree) and the crown's radius, 5.6 m (ESTIMATED by eye from `LOOK`, unmarked, then widened once). The leaves' underside at the trunk stays under y 8.8.
- The leaves are the flat leaf pieces of the heart tree's crown, take 6 (`scenes_far_builder`, `pipeline/blender/heart/build.py` and `shapes.json` on `agent/scenes-far-bake` at `c58d7b0`, its mail of 5:34 PM MT): one lozenge of two triangles a piece, in sprays on thin twigs, with the same numbers; only the rings of sprays stand lower and closer, for the dense crown `LOOK` has from the fork up. Both crowns are of one kind.
- Take 3 (6:27 PM MT), by eye beside `LOOK` and `S04`, unmarked: moss hangs from the tree's own limbs and boughs, from 0.3 of a limb's length outward, as tresses of the boardwalk's moss cards up to 5 m long that end 0.6 m or more over the stone ("What `LOOK` shows over the front hangs on this trunk's limbs", the lead's note of 5:28 PM MT); it goes into `hanging-moss.glb`, the part `gate.hanging-moss`. Toward the rim of the crown 0.7 of the leaf pieces are laid, so that the limbs show there ("lacy and pale in `S04`"). The numbers are `roofTree` in `shapes.json`.
- Not built: a sheet for the leaves (`canopy-leaf` is the name the kit lacks).

## What these files are not

They are shapes. The surfaces, the light, the fog and the water are `look_builder`'s (`src/world/`).

- Dec 3, 2026, 8:18 PM MT, A TRIAL on the branch `agent/scenes-near-far` only (the lead's note n2000, points 2(a) and 2(d)): `public/models/gate/giant-tree-on-the-roof-front-trunk.glb` (40,046 triangles, 3,630,728 bytes, sha256 `be261d0d988151136930802fa7d87d2e0ac999b9233a1bc23860b3bf501f16dd`) and `public/models/gate/hanging-moss.glb` (5,456 triangles, 416,256 bytes, sha256 `67ebe959eb4cbc8aafa4d3188a4c2f26638a7e9126966d1b9dcfe339b651cf2f`) as take 4 of the roof tree: it forks 2.4 m over the roof line (before 2.0; the upper end of what the manager gives), its crown is 4.0 m in radius (before 5.6) and the tresses on its limbs are 3.0 m long at most (before 5.0), so that the trunk and its fork are seen under the crown; its top stays the layout's. `public/models/gate/far-canopy.glb` (68,740 triangles, 8,079,688 bytes, sha256 `0b965865a37a0d86c3ee611c9942b35b8dc3f98efd975eae0d397fd4cf090755`) as take 6 of the far canopy: each of its 44 masses, at the place and of the size take 5 gave it, is no lumpy round any more but boughs (it now wears `swamp-trunk-bark` too) and sprays of leaf pieces, 29,970 of them, the pieces of the roof tree's crown, thick at the heart of a mass and thin at its rim; the test of take 5 that no mass shades the low air still holds on the same rounds (MEASURED by the script: 1,280 rays, all pass). All MEASURED. 3 models (`.glb`, binary glTF 2.0, no picture inside); their rows of `models.json` change. Script: `pipeline/blender/gate/build.py` with `shapes.json`, on the branch `agent/scenes-near-bake` at `4c14229` (it imports `bpy` and lies only there). Tool: Blender 4.5.17 LTS, headless. Inputs: `config/showcase.json` and `world/layout.json`. No picture was generated for it, no picture-to-model tool was used, no paid call was made, and no file from outside is in it. Recipe: `pipeline/blender/gate/RECIPE.md`.

## The stone of the temple front (take 1, Dec 4, 2026, 2:51 PM MT)

- Script `pipeline/blender/gate/stone.py` with `pipeline/blender/gate/stone-shapes.json` on the branch `agent/scenes-far-bake` at `71a31a40`; it runs the hall of roots' script (`pipeline/blender/roots/build.py`) as the unit `gate` with the gate's shapes file. Run: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder>`; it writes one file a thing and a `models.json`, and the same under `rough/`.
- It reads `world/layout.json` and `config/showcase.json` by code and no picture. Each thing the shapes file names (`only`) is laid of blocks inside its own box; the hall's files come out of the same script byte for byte as before (MEASURED: 46 of 46 hashes of each set).
- The files lie under `public/models/gate/stone/`, apart from the dressing's table, and are read by `src/scenes/gate/stone.ts` through `units.gate.build.stone`.
- Ripple rings are cut into the base tier and the second tier, one set each side (`stone.faces`, `of.rings`).
- Not made yet: cap slabs, the round door, the vines, the water.
- The two trunks in the fog (Dec 4, 2026, 4:59 PM MT): laid by the same run (`trees` of the shapes file; `build_tree` of the hall's script), from `0fd7555d` on; their files lie in the stone's folder and table.
- The vines over the door (take 1, Dec 4, 2026, 7:47 PM MT): laid by the same run (`cutVines` of the shapes file; `build_cut_vines` of the hall's script), from `5f6cadf6` on. Two files of the one thing, `.whole.glb` and `.cut.glb`; the cut file holds one node a piece (`hang-NN` the stub that swings, `fall-NN[-a..]` the lengths that drop), and the table names each node's place and way (`nodes`), as the boardwalk's cut vines do, so that `src/scenes/boardwalk/models.ts` reads them. 27 strands, 72 nodes; the hall's, the heart's and the gate's other files come out the same bytes as before (MEASURED: heart 38 of 38, gate 16 of 16 of each set).
- The vines over the door, take 2 (Dec 4, 2026, 8:00 PM MT): shapes only, from `6ee0985e` on: the leafy strands in two kinds (`kinds` of `cutVines`: a heavy bunch across the low end of the box, loose ones at the other), wider sway, uneven ends. 27 strands, 718 leaves, 69 nodes; the gate's 16 other files the same bytes in both sets (MEASURED).
- The roots and the moss over the tiers (Dec 4, 2026, 11:13 PM MT): laid by the same run (`wallGrowth` of the shapes file; `build_wall_growth` of the hall's script, with `footOf` wall: a root ends on the step its own tier stands on), from `66f13482` on; the file lies in the stone's folder and table, as dressing.
- The roots and the moss over the tiers, take 2 (Dec 4, 2026, 11:29 PM MT): `runOn` of `wallGrowth` lets a root that reaches its tier's step run on over it and down the tier below (a wall growth without the key is made as before), from `70f68f15` on; fewer and thicker roots, fewer forks, larger pads.
- The roots and the moss over the tiers, take 3 (Dec 4, 2026, 11:46 PM MT): `stout` of `wallGrowth` lays roots as thick as an arm in the roof tree's pale bark down over every step of a chain of walls to its foot and out over the floor (a wall growth without the key is made as before: the heart's and the hall's files keep their bytes), from `4a8f8aa8` on.
- The roots and the moss over the tiers, take 4 (Dec 5, 2026, 12:06 AM MT): a stout root of `wallGrowth` may bridge each inner corner (`bridgeM`), run past its walls on the floor (`floorOverM`) and part there into thin ends (`ends`); a `stout` without those keys is made as in take 3, and a wall growth without `stout` as before (the heart's and the hall's files keep their bytes), from `caece4a0` on.
- The ferns on the steps (Dec 5, 2026, 12:17 AM MT): laid by the same run (`stepFerns` of the shapes file; `build_step_ferns` of the hall's script: rosettes of fronds on the free tops of the solids the shapes name, off the walker's way and clear of the door and the vines), from `2f8d12b4` on; the file lies in the stone's folder and table, as dressing.
- The fallen leaves on the paving and the sill (Dec 5, 2026, 12:21 AM MT): laid by the same run (`litter` of the shapes file; the hall's `build_litter` on this unit's two floors, with `notUnder` the door and drifts against the feet of the base tiers and of the jambs); they lie in the floors' own files, in the surface `leaf-litter`, from `9770ff8c` on.
- The vines that hang over the left of the front (Dec 5, 2026, 12:28 AM MT): laid by the same run (`hungVines` of the shapes file; `build_hung_vines` of the hall's script: strands that lie on a solid's top, bend over its front edge and hang before the face below, with the cut vines' leaves, off the walker's way and clear of the door and of the vines he cuts), from `df6f3367` on; the file lies in the stone's folder and table, as dressing.
- The roots and the moss over the tiers, take 5 (Dec 5, 2026, 12:44 AM MT): a stout root of `wallGrowth` with the key `taut` touches only the outer edge of each step and runs straight from edge to edge, then down to the floor (`from01`, `fanM`, `footOutM`); a `stout` without `taut` is made as in take 4, and a wall growth without `stout` as before (the heart's and the hall's files keep their bytes), from `30002dfb` on.
- The ferns and the hung vines, take 2 of each (Dec 5, 2026, 12:48 AM MT): shapes only (`stepFerns`: fewer places, each narrower with its ferns closer together; `hungVines`: `swayM`, `swayDeepM`, `swayScaleM`), each with its `take2Note`, from `e0cb83b6` on.
- The roots and the moss over the tiers, take 6 (12:52 AM MT, Dec 5): `taut` may carry `sag01`: between two edges the root sags that share of the way toward the inner corner; a `taut` without it is made as in take 5 (the heart's and the hall's files keep their bytes), from `1d9157de` on.
- The roots over the tiers, take 7, and the hung vines, take 3 (Dec 5, 2026, 1:01 AM MT): shapes only (`wallGrowth`: the stout roots' `radiusM`, `foot01`, `windM`, `windScaleM`, `sag01`, with its `take7Note`; `hungVines`: the left tiers' `x01` and `counts`, with its `take3Note`), from `11fe45bf` on.
- The roots and the moss over the tiers, take 8 (Dec 5, 2026, 1:40 AM MT): a stout root may carry `knot` (`cords`, `cord01`, `turnsPerM`, `lump01`, `lumpM`, `fromSides`, `least01`): its ring is no circle, cords wind round it and it is lumpy, from a seed of its own; without the key it is a round tube as before. Mended in the same commit: the sag of take 6 stood before the choice between slant, edge, tread and face, so that a slant without a sag lost its slant; it now stands after it (no handed-in file had such a root: the gate's stout roots all carry `sag01`, and the heart's and the hall's files keep their bytes). The thin roots thinner and a few more (shapes). From `de8225a0` on.
- The hung vines, take 4 (Dec 5, 2026, 1:43 AM MT): the leaves of a kind may carry `scatter` (`skip01`, `rollRad`): that share of the places down a strand stays bare, a leaf starts anywhere between two points and is rolled about its own length; without the key the leaves are made as before. Shapes: the leaves' `everyM`, `at`, `lengthM`, `width01`, `droop01`, four more places, with `take4Note`. From `80a59954` on.
- The roots over the tiers, take 9, and the hung vines, take 5 (Dec 5, 2026, 2:17 AM MT): shapes only (`wallGrowth`: the stout roots' `knot`, with its `take9Note`; `hungVines`: one more of its `places`, with its `take5Note`), from `e4a39798` on.
- The roots over the tiers, take 10, and the hung vines, take 6 (Dec 5, 2026, 3:50 AM MT): `wallGrowth`: both `stout` rows, shapes only, with its `take10Note`; `hungVines`: `leaves.bareTopM`, a key `build_hung_vines` of `pipeline/blender/roots/build.py` reads (absent: as before; the heart's and the hall's files keep their bytes), with its `take6Note`; from `c32d4f12` on.
- The front's stone worn (Dec 5, 2026, 3:56 AM MT): `stone.faces`, the rows `^Door jamb` and `^Door lintel` (`of`: edgeM, wearM, chipShare01, brokenShare01, with its `wornNote`) and the row `^Temple front|^Top blocks|^Wall above` (`of`: wearM, chipShare01, brokenShare01, with its `wornNote`), shapes only; from `f09e4381` on.
- The roots over the tiers, take 11 (Dec 5, 2026, 4:24 AM MT): `wallGrowth`: both `stout` rows carry `round` {passes, reachPts}, a key `build_wall_growth` of `pipeline/blender/roots/build.py` reads (absent: as before; no number is drawn for it; the heart's and the hall's files keep their bytes), with its `take11Note`; from `fa04262c` on.
- The roots over the tiers, take 12 (Dec 5, 2026, 4:32 AM MT): `wallGrowth`: both `stout` rows carry `flat` {wide01, thin01}, a key `build_wall_growth` and `tube` of `pipeline/blender/roots/build.py` read (absent: as before; no number is drawn for it; the heart's and the hall's files keep their bytes), with its `take12Note`; from `c458f7dc` on.
- The door's frame worn, take 2 (Dec 5, 2026, 4:43 AM MT): `stone.faces`, the rows `^Door jamb` and `^Door lintel` (`of`: edgeM [0.08, 0.16], wearM 0.07, chipShare01 0.9, brokenShare01 0.8, with its `take2Note`), shapes only; from `1b1a12a8` on.
- The roots over the tiers, take 13 (Dec 5, 2026, 5:04 AM MT): `wallGrowth`: `flat` in both `stout` rows is wide01 1.15, thin01 0.85 (1.35, 0.6), with its `take13Note`; shapes only; from `8eb8b9d0` on.
- The round door (Dec 5, 2026, 6:07 AM MT): `roundDoor.material` of the shapes file is the one line of data that names its stone: Wet wall block stone now (a row main's look holds), the door's own row later (n2940, point 3); with it the run writes `round-stone-door.glb` into the set and no longer into `held/`; from `cdf23641` on.
- The roots over the tiers, take 14 (Dec 5, 2026, 6:21 AM MT): `wallGrowth`, both `stout` rows: sides 24, the knot's cords 3 to 5 and cord01 0.12 to 0.2, radiusM 0.13 to 0.26, foot01 0.5, taut.sag01 0.75 to 0.92, ends 3 or 4 of radius01 0.45, lengthM 0.7 to 1.6, tip01 0.12, with its `take14Note`; shapes only; from `b0e00937` on.
- The roots over the tiers, take 15 (Dec 5, 2026, 6:51 AM MT): `wallGrowth`, both `stout` rows: count 3 and 2, radiusM 0.18 to 0.32, `flat` 1.0 and 1.0, taut.sag01 0.88 to 0.98, taut.fanM 0.1 to 0.6, with its `take15Note`; shapes only; from `7559e612` on.
- A cap course on the tiers (Dec 5, 2026, 7:08 AM MT): `stone.faces`, the key `cap` (highM 0.2, backM 0.06, leastM 0.12) in the `of` of the rows `^Temple front, base tier`, `^Temple front, second tier` and `^Temple front|^Top blocks|^Wall above`, with its `capNote`; `build` of `pipeline/blender/roots/build.py` reads it; from `ec71dd25` on.
- Stone in the corners of the door's opening (Dec 5, 2026, 7:18 AM MT): `doorCorners` (make ["upper"], upperFromM 2.3, lowerToM 0.8, behindM 0.02, thickM 0.2), made by `build_door_corners` of `pipeline/blender/roots/build.py`; one file, `stone-in-the-corners-of-the-round-door-opening.glb`, drawn as dressing; its row reads stand-in; from `598a26c4` on. The lower corners are made only when `make` names them, and are not handed in.

## The look's rows laid on the made files (Dec 5, 2026, 9:13 AM MT)

- The front's stone (the tiers, the top blocks, the wall above the lintel, the jambs and the lintel, the moss pads of the growth over the tiers, and the stone in the opening's upper corners) wears the look's `gate-front-stone`, and the round door wears `round-door-stone` (all wore `wet-wall-block-stone`); four lines of data (`stone.wall.material`, `wallGrowth` mossMaterial, `doorCorners.material`, `roundDoor.material`). On `agent/scenes-far-bake` at `a752d402`; run as above. 15 files of each set change, their shapes the same point for point; the others come out the same bytes.

## The round door's lower corners (Dec 5, 2026, 11:51 AM MT)

- By the lead's note n3030 of 11:45 AM MT, point 3 (the builder's own recommendation holds, the one nearest S05 from its camera; where he walks, the layout holds): the two lower corners of the door's opening are made as dressing with no stop, cut clear of the ways through the opening (MEASURED: the body on the way from the gate x -0.20 to 0.20 of the door's middle line, on the escape's way x -1.02 to -0.38; no stone nearer than 0.35 m on the right and 1.17 m on the left): on the right a low stone under the door's round and a block against the jamb, on the left the block against the jamb; seven stones in all with the upper corners' four. No point inside a solid of the layout by more than 0.01 m (1,169 points). On `agent/scenes-far-bake` at `a211f80f`; run as above. 1 files of each set change; the others come out the same bytes.

## The front's walls drier (Dec 5, 2026, 12:50 PM MT)

- The masks of the front's stone made drier by data (stone.masks: wallLowWet01 0.3 where it was 0.7, stainFrom01 0.55 where it was 0.25, stainWet01 0.7 where it was 1.0): look_builder MEASURED a mean of 0.92 in a tier's wet mask, which darkens its stone to about 0.4 times, where S05's tiers are dry. No shape changed; every file kept its triangles. On `agent/scenes-far-bake` at `9eb353b6`; run as above. 14 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (Dec 5, 2026, 12:57 PM MT)

- Each root leaves the trunk's foot as a buttress and lies out over the top blocks and the tiers, bending over each edge in a round; five of them come down to where the five stout roots of the tiers begin and end there as thick as those begin, so that one root runs from the trunk to the paving; five more end as tips on the second and third tiers and the lintel; cords wound round each. A first take of 12:50 PM MT (0.34 to 0.5 m thick at the trunk, knees at the edges) was seen alone, read as folded sacks and was not kept. On `agent/scenes-far-bake` at `dd7a6fc4`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The roots over the temple front, take 19 (Dec 5, 2026, 5:27 PM MT)

- The lead's note n3044 of Dec 5, 2026 (the gate's roots read as pale smooth tubes), the shape's share of it: the stout roots of the tiers are thinner (0.08 to 0.14 m) and stand among nine thin ones (0.035 to 0.09 m); each parts on its way down into thinner limbs that leave it sideways and cross their neighbours, thins to three tenths at its foot and wears deeper cords and closer lumps; one great root comes down the right jamb (the shapes of takes 16 and 17, never handed in, come with it). It wears the pale root bark that `main` holds: the look's row `gate-root-bark` is not on `main` yet, and the colour is the look's. On `agent/scenes-far-bake` at `de822ab1`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (Dec 5, 2026, 5:27 PM MT)

- Take 19 with the roots of the tiers: each root over the top leads to one root of the tiers and is at most twice as thick as that root where it leaves the trunk (take 17's shapes, never handed in), with deeper cords and closer lumps; three more end as tips on the tops. On `agent/scenes-far-bake` at `de822ab1`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The gate's hung vines, take 7, and the thin roots of the growth, take 20 (Dec 5, 2026, 6:45 PM MT)

- The hung vines, take 7: a strand hangs bare for at most three tenths of its own hang, so that the short strands on the faces of the left tiers carry leaves too, and six leafy strands for ten start at the lintel's left end: the green column before the left jamb is looser and the leaves reach over the left tiers (S05 has a loose net of leaves from the door's left over the left tiers). The growth, take 20: its thin roots on the tiers' faces finer (0.01 to 0.032 m) and straighter; seen alone it changed nothing to the builder's eye at 1,360 pixels. On `agent/scenes-far-bake` at `b203dd64`; run as above. 2 files of each set change; the others come out the same bytes.

## The gate's hung vines, take 8 (Dec 5, 2026, 7:36 PM MT)

- The hung vines, take 8: a strand leans as it falls, away from the middle of the door's lintel, by a lean of its own (a leafy one up to 0.38 m for each metre it hangs, a thin root up to 0.3 m, a few a little the other way), so that the strands trail slantwise outward as the roots they hang among do and no longer stand as a curtain of plumb lines (S05's trail slantwise along the roots); a strand whose lean would take it into a solid, into the round door's box or out of the area hangs plumb as before (none did). The lean is drawn from a seed of its own: every strand starts where it did. On `agent/scenes-far-bake` at `6759b4e3`; run as above. 1 files of each set change; the others come out the same bytes.

## The gate's hung vines, take 9 (Dec 5, 2026, 8:24 PM MT)

- The hung vines, take 9: the leaves of the strands that hang from the door lintel's left end begin at its edge (a place may name its own bare length below the edge: 0 to 0.1 m and 0 to 0.15 m there, where the kind's is 0 to 1.1 m), and that end carries 8 leafy strands of its second row where it had 5 (MEASURED: 135 strands, 1,788 leaves; 132 and 1,474 before). Seen by the builder at `gate.test` beside S05 in a scratch tree before this hand-in: the green begins at the lintel's edge and falls as one broad mass down the left of the door, as S05's does; before, the lintel's left end stood bare. On `agent/scenes-far-bake` at `e6209590`; run as above. 1 files of each set change; the others come out the same bytes.

## The gate's hung vines, take 10 (Dec 5, 2026, 9:15 PM MT)

- The hung vines, take 10: the leafy strands' leaves are smaller and fewer (0.07 to 0.18 m long, where they were 0.09 to 0.3 m; one to three at a place, where one to four; 45 of a hundred places left bare, where 30). No strand moves (MEASURED: 135 strands; 1,115 leaves, 1,788 before). Seen by the builder at `gate.test` beside S05 in a scratch tree before this hand-in: the green left of the door is loose, small leaves in tufts along each strand with the thin roots and the stone showing between them, as S05's is; before, it stood as one solid sheet of large leaves. On `agent/scenes-far-bake` at `7ce0fb67`; run as above. 1 files of each set change; the others come out the same bytes.

## The hung vines, take 11, and the roots over the tiers, take 21 (Dec 5, 2026, 10:02 PM MT)

- Leaves of the leafy strands' own kind lie heaped on top of the lintel's left half, along the front edges of the left tiers and on the top blocks at the left, where the strands begin (S05 has them there; before, a strand's bare top lay on bare stone): 98 tufts, 724 leaves, 47 leaves left out by the rules on the way, the boxes and the bounds; no strand moved. Before the right tiers one thick root and two thinner ones stand where two and four stood (S05's stone is nearly bare there, beside the one great root down the right jamb). On `agent/scenes-far-bake` at `49cffe46`; run as above. 2 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (Dec 5, 2026, 10:02 PM MT)

- The three roots that led over the temple top to the roots no longer made before the right tiers are gone (12 lead to the stout roots, 3 more). Its tangents are rounded to three places by the script's own step (`roundTangents` in the shapes): one tangent lay on the edge of the exporter's four-place rounding and the file came out in two forms, two bytes apart, from bake to bake (MEASURED on sets 240 and 241). On `agent/scenes-far-bake` at `49cffe46`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The gate's great root, take 22, and the ferns on the tiers, take 3 (Dec 5, 2026, 10:52 PM MT)

- the great root down the right jamb parts at its foot into seven to nine thinner roots that fan to the side away from the door over the paving; the ferns on the tiers are longer and fuller (0.42 to 0.75 m, 9 to 13 fronds) On `agent/scenes-far-bake` at `deb91a4c`; run as above. 2 files of each set change; the others come out the same bytes.

## The gate's wall growth, take 23 (Dec 5, 2026, 11:40 PM MT)

- The great root's foot parts into fewer, thicker roots that sweep to their side in curves (5 to 7 ends, each 0.8 of the root's own thickness where it parts, a power of 1.8 on its way to the side, its own winding), where take 22's foot was a fan of thin, nearly straight rays; and two heavy roots come down the left jamb beside the door, with ends that part away from the door (S05: a heavy mass of roots stands left of the door). On `agent/scenes-far-bake` at `143f7cf2`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (Dec 5, 2026, 11:40 PM MT)

- Two more stout roots over the temple top, which feed the two heavy roots down the left jamb (the wall growth's take 23). On `agent/scenes-far-bake` at `143f7cf2`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The roots over the tiers, take 24 (12:48 AM MT, Dec 6, 2026)

- Each stout root swells and thins along its way (`swell`), the two jambs' roots thin to half toward their feet, and seven thinner roots lie over the left tiers where five did; the growth's tangents are rounded to three places so that two bakes give the same bytes. Why: seen at gate.test beside S05, every stout root was an even ribbon from its top to its foot. On `agent/scenes-far-bake` at `a52c1d0f`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (12:48 AM MT, Dec 6, 2026)

- Remade with the growth's take 24: two more of them come down to the two new thin roots over the left tiers, and each ends as thick as the root it feeds begins, which now swells and thins. On `agent/scenes-far-bake` at `a52c1d0f`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The roof tree's stout roots over the temple top, remade (2:22 AM MT, Dec 6, 2026)

- take 4: a buttress where each root leaves the trunk (0.22 m thicker there, gone within 1.6 m along its way), so that the roots stand together as a flared foot, and deeper cords along them (0.32 to 0.46 of the radius; 0.2 to 0.32 before); no number is drawn for the buttress, every root keeps its way and its end On `agent/scenes-far-bake` at `f530a32b`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The roof tree's stout roots over the temple top, remade (3:04 AM MT, Dec 6, 2026)

- take 5: five more roots from the trunk down the middle onto the door lintel's top, ending there as tips, where the trunk's cone showed bare between the left roots and the right ones; drawn after all the others from seeds of their own, so that every other root keeps its way On `agent/scenes-far-bake` at `73145e0f`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The gate's growth, take 25: the great root down the right jamb is thicker (3:46 AM MT, Dec 6, 2026)

- the great root down the right jamb is 0.17 to 0.21 m in radius (0.11 to 0.15 before), so that it covers the jamb's outer part as a heavy root where a thin straight pole stood; nothing else of the growth changes its numbers On `agent/scenes-far-bake` at `dbaf6a6c`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (3:46 AM MT, Dec 6, 2026)

- take 6: about six in ten of the roots down the middle run on over the lintel's front edge and hang 0.5 to 1.5 m down before its face (a seed of their own; the others keep their way); the root that leads from the trunk to the great root of the right jamb is thicker with it (the growth's take 25) On `agent/scenes-far-bake` at `dbaf6a6c`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The growth over the temple front, take 26: the great root bows out from the right jamb (4:40 AM MT, Dec 6, 2026)

- Why: seen by the builder at full size beside S05, take 25's great root stood as one thick column on the right jamb and hid the jamb's face, where S05 shows a bundle of arm-thick roots that leaves the lintel's corner and runs down at the jamb's outer edge and past it, the jamb's face bare. What: the root down the right jamb is thinner again (0.13 to 0.17 m; take 25 had 0.17 to 0.21) and bows outward on its way down (key `sideBow` of its row in the shapes file: 0.45 m at its foot), its forks following the bow. On `agent/scenes-far-bake` at `02cc99ed`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (4:40 AM MT, Dec 6, 2026)

- Take 7: the leading root over the lintel's right corner ends as thick as the great root down the right jamb begins (the growth's take 26 thinned that root); nothing else of these roots changes. On `agent/scenes-far-bake` at `02cc99ed`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The growth over the temple front, take 27: six thin roots more down the left jamb (5:24 AM MT, Dec 6, 2026)

- Why: seen by the builder in the whole still of take 26 beside S05: at the door's left S05 has a mass of many thin roots that hangs from the lintel over the left jamb and flares into a foot on the paving, where this front had two straight roots on the left jamb. What: one more row of stout roots with a seed of its own, so that every root made before keeps its numbers: six roots of 0.025 to 0.06 m down the left jamb, each bowing away from the door and winding about its bowed line. A first form (five thicker roots at the left, three more at the right) was baked and seen and not kept: the left ones stood as broad straps and the right ones hid the right jamb's face, which S05 shows bare. On `agent/scenes-far-bake` at `59e16a07`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (5:24 AM MT, Dec 6, 2026)

- Take 8: the roof tree leads one root more over the lintel's left corner to each of the six new roots of the growth's take 27; the roots made before keep their way. On `agent/scenes-far-bake` at `59e16a07`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The growth over the temple front, take 28: the left roots wind and cross, the great root parts into more limbs, deeper cords (6:07 AM MT, Dec 6, 2026)

- Why: seen by the builder at full size in the still of take 27 beside S05: the thin roots at the door's left ran straight and side by side where S05's twist round each other, the great root at the right had a thin straight fan at its foot, and every root read smooth along its length (the lead's word on this front: pale smooth tubes). What: the six thin roots of the left jamb wind twice as far on a shorter scale, so that they cross; the great root parts into three or four limbs, lower down and spreading wider; the cords that wind round every stout root of the growth stand deeper (0.36 to 0.5 of the radius), as the roots over the top have them. No root's way moves but those named. On `agent/scenes-far-bake` at `b8f1b841`; run as above. 1 files of each set change; the others come out the same bytes.

## The growth over the temple front, take 29: thinner roots, more of them, over the tiers; shorter ends on the paving (6:55 AM MT, Dec 6, 2026)

- Why: seen by the builder in the still of take 28 beside S05, unmarked: over the left tiers stood some ten broad pale roots, each as wide as a hand or an arm, and on the paving before them their thin ends lay as a broad flat fan of pale strings one to two metres long, where S05 shows the tiers' stone between many thin roots and each root ends in a short, knuckled foot (the lead's note n3043: thinner, more of them, parting and crossing). What: the thinner roots over the left tiers are ten (seven before) of 0.018 to 0.045 m in radius (0.035 to 0.09 before), those over the right tiers three (two before) of the same; the heavy roots over the left tiers are two (three before) of 0.06 to 0.1 m (0.08 to 0.14 before); the ends a root parts into on the paving are shorter (0.5 to 1.1 m at the left jamb and for the heavy roots of the left tiers) and the thinner roots part into one end or none, of 0.3 to 0.8 m. The great root at the right jamb, the roots of the left jamb and the heavy root over the right tiers keep their way. On `agent/scenes-far-bake` at `1951f888`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (6:55 AM MT, Dec 6, 2026)

- Take 9: the roof tree leads one root to each start of the growth's take 29 (ten thinner roots over the left tiers, three over the right, two heavy ones at the left), so the roots over the top run to where the growth's roots now begin; the roots that lead to the door's jambs keep their way. On `agent/scenes-far-bake` at `1951f888`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The growth over the temple front, take 30: the great root's foot swells and arches off the paving at the right jamb (7:48 AM MT, Dec 6, 2026)

- The great root down the right jamb swells by half its radius where it comes onto the paving (over 0.35 m of its way to either side of the landing), stays thick along its run on the paving (0.8 of its radius at the landing; 0.5 before) and its first half on the paving arches 0.1 m off it as a knuckle; every other root is made as in take 29. Two forms before this one gave the roots of the left jamb the same foot: seen beside S05 they ran together into one pale lump there, and those two rows went back to take 29's values. On `agent/scenes-far-bake` at `b8d251d2`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (7:48 AM MT, Dec 6, 2026)

- Take 10: the roof tree's roots follow the growth's take 30 (the same count, places a little moved with the great root's foot) On `agent/scenes-far-bake` at `b8d251d2`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The gate's growth, take 31, and the door's hanging roots and vines, take 2 (8:34 AM MT, Dec 6, 2026)

- Why (SEEN at full size beside S05 at `gate.test`, unmarked): the stout roots before the two jambs stood as straight flat bands, because a taut root's winding was held inside the jamb's own width of 0.5 m; and over the door the strands hung plumb, side by side, all thin and nearly of one length, where S05's are of mixed thickness, lean across each other, wind and end at different heights. The growth: a stout root with a side bow may now wind past the jamb on the side away from the door (`windRoomM`, `windRoomOverM`; an absent key gives the bytes as before); the great root down the right jamb winds by up to 0.4 m and 0.5 m over it, and the two heavy roots at the left jamb bow out and wind likewise. The hanging roots and vines: every kind leans, bows and winds inside the thing's own box; the thin roots are 0.006 to 0.03 m thick (0.005 to 0.016 before), thin more to their ends and end between the lintel and 2.0 m over the foot; the counts stay the inventory's (12 leafy strands, 15 thin roots). On `agent/scenes-far-bake` at `221d1ff1`; run as above. 3 files of each set change; the others come out the same bytes.

## The gate's growth, take 32 (9:21 AM MT, Dec 6, 2026)

- Why (SEEN at full size beside S05 at `gate.test`, unmarked, after take 31): the great root down the right jamb winds, but kept one width from the lintel to the paving, its limbs lying against it inside the jamb's width; S05's parts into a fan of limbs from half its height, which come down to the paving apart, on the side away from the door. A stout root's limbs may now part to the side away from the door and leave the jamb's span on that side (`forks.away`, drawn from a seed of its own; an absent key gives the bytes as before). The great root has 4 or 5 limbs (3 or 4 before), each 0.45 to 0.75 of its thickness (0.3 to 0.55), leaving it between 0.3 and 0.55 of its way down, 0.85 of them to the side away from the door and up to 1.6 m past the jamb at their ends; the root itself thins to 0.55 of its thickness at its foot (0.8 before). Two forms were baked and seen; the first (thin limbs beside a root of one width) was not kept. Never nearer the door than before. On `agent/scenes-far-bake` at `f0806284`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (9:21 AM MT, Dec 6, 2026)

- Take 11: the roof tree's roots follow the growth's take 32 (the same triangles and bytes as take 10; other bytes). On `agent/scenes-far-bake` at `f0806284`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The gate's growth, take 33, and the door's hanging roots and vines, take 3 (10:08 AM MT, Dec 6, 2026)

- Why (SEEN at full size beside S05 at `gate.test`, unmarked, after take 32): the great root's limbs came down as a narrow sheaf, nearly side by side and straight, where S05's fan opens wide at the paving; and the thin roots over the door's right half ran down together as one bunch. The growth: the great root's limbs spread by 0.9 to 2.4 m (0.5 to 1.8 before), evenly along their way (power 1.0; 0.7 before), wind by 0.5 m (0.35) and may stand up to 2.4 m past the jamb at their ends (1.6); a first form (power 1.5) kept them bundled high and was not kept. The hanging roots and vines: every strand's lean, bow and winding are fitted inside the thing's own box, mirrored where that fits better, so that none runs flat along its side (`leanFit`); the thin roots stand spread over the width, each within its own share of it by the place it drew (`evenAcross`); absent keys give the bytes as before. No count, thickness or length changes; the counts stay the inventory's (12 leafy strands, 15 thin roots). Never nearer the door than before. On `agent/scenes-far-bake` at `a3f4e79a`; run as above. 3 files of each set change; the others come out the same bytes.

## The gate's growth, take 34 (10:49 AM MT, Dec 6, 2026)

- Why (SEEN at full size beside S05 at `gate.test`, unmarked, after take 33): my great root ran down the front of the right jamb to the paving and hid it, a broad pale pillar; S05's comes over the jamb's upper outer corner, leaves its face and comes down beside it, free before the tiers, and the jamb's face stands bare below; and S05's limbs bend, each its own way, where mine were straight spokes. The root starts at the jamb's outer edge (its middle before) and bows out by 1.2 m at its foot, by the square of its way (0.45 m and the power 0.8 before), so that it leaves the jamb's face by about half its height; its limbs spread by 0.5 to 1.8 m, each sweeping out by a power of its own between 0.5 and 2.2 (a key of the shapes file, `forks.powerRange`, with a seed of its own; without it the bytes are as before); its ends on the paving may run 3.2 m past the jamb. MEASURED from the layout by code: the paving reaches x 5.5 and the base tier's face stands 0.3 m behind the jamb's. Never nearer the door than before. The lead's note n3043 says "one great root down the right jamb": it starts on the jamb and comes to the paving beside it, as the approved picture has it; two values of the shapes file take it back onto the jamb's face. On `agent/scenes-far-bake` at `6db393dc`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (10:49 AM MT, Dec 6, 2026)

- take 12: the roots over the temple top follow the growth's take 34 (the great root starts at the right jamb's outer edge, so the root that feeds it on the top runs to that place) On `agent/scenes-far-bake` at `6db393dc`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The growth over the temple front, take 35, and the cut vines at the door, take 4 (11:31 AM MT, Dec 6, 2026)

- The great root at the right jamb thins toward its fan (foot01 0.55 to 0.4, the knee's swell 0.5 to 0.3, the limbs' radius [0.45,0.75] to [0.6,0.95] of the root's); the leafy strands the walker cuts carry their leaves in clumps with bare stretches between (a noise along each strand keeps or drops a leaf; no strand moves), the leaves a little longer. On `agent/scenes-far-bake` at `945ffa34`; run as above. 3 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (11:31 AM MT, Dec 6, 2026)

- The roots over the temple top follow the great root's new start at the lintel's outer corner (take 13; same triangles and bytes, other places). On `agent/scenes-far-bake` at `945ffa34`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The growth over the temple front, take 36 (12:13 PM MT, Dec 6, 2026)

- The great root at the right jamb and its limbs, where they have left the jamb's face, lie on the base tier's face beside it (they hung free in the jamb's plane, up to 0.49 m before that face); they step out again to their foot on the paving over the last 0.45 m. No number is drawn for it; no solid moves. On `agent/scenes-far-bake` at `f2de169b`; run as above. 1 files of each set change; the others come out the same bytes.

## The gate's wall growth, take 37 (Dec 6, 2026, 1:06 PM MT)

- Seen at twice the frame's size beside S05: a stout root came over the lintel's front edge straight at the camera and stood there as a domed post, and a limb began on its root as a sawn stub. A taut root may now start nearer the door's middle line on the lintel's top and come onto its own line over its first stretch (stout.lead), so that it crosses the edge on a slant, in line with the root from the trunk; a limb starts thin inside its root (forks.start01, forks.startPts). No number is drawn for either; shapes without the keys are made as before. On `agent/scenes-far-bake` at `ec1be57c`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (Dec 6, 2026, 1:06 PM MT)

- Take 14: the roots over the temple top end where the stout roots of the wall growth start, and those starts moved with the growth's take 37 (a taut root starts nearer the door's middle line on the lintel's top); the roots follow them. Nothing else in their making changes. On `agent/scenes-far-bake` at `ec1be57c`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The gate's growth, take 38, the round door, take 2, and the tiers (Dec 6, 2026, 2:07 PM MT)

- The lead's note n3047 of Dec 6, 2026, lines 1 to 3. The stout roots carry their bark in the shape: the ring of a root is cut into plates between furrows that wander along it, with burls, and a root ends in a point; twigs and hair roots stand off the roots and their limbs. The round door: its field and rings cut deeper, wider and deeper notches, a chipped rim, and round the seat's cup the surround's floor cut down to 0.22 m from the front, so that the pictured hole is a deep ring round the disc; inside the surround the look's blue mask shuts whole; the seat and its keyways are unchanged. The tiers: wider and deeper joints, more broken corners and edges, deeper rings on the two lower tiers, more green on what looks up, more ferns on the ledges. Of three bakes one after another two gave the same bytes for every file; the third differed in one number of one tangent in the smaller set's growth file (-0.102 against -0.101: the edge of the rounding of tangents). On `agent/scenes-far-bake` at `9c389b32`; run as above. 12 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (Dec 6, 2026, 2:07 PM MT)

- Take 15 (the lead's note n3047 of Dec 6, 2026, line 1): the roots over the temple top carry the same bark in the shape as the stout roots of the front, in longer steps and wider plates (topRoots.barkOver), without the pointed end. On `agent/scenes-far-bake` at `9c389b32`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The gate's growth, take 40 (Dec 6, 2026, 4:20 PM MT)

- The great root of each jamb is made as thick as a trunk against its limbs (the lead's note n3047 of Dec 6, 2026, line 1, again; seen beside S05 after take 38: the roots stood as many tubes of nearly one width side by side, where S05 has one great root down each jamb, about three times as wide as the limbs it parts into): the right jamb's root 0.2 to 0.25 m in radius (0.13 to 0.17 before), its limbs 0.34 to 0.62 of it (0.6 to 0.95) and its ends 0.55 (0.8); of the left jamb's two roots one may be 0.2 m (0.07 to 0.12 before). No count changes and no draw is added: the roots keep their places. On `agent/scenes-far-bake` at `9787b610`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (Dec 6, 2026, 4:20 PM MT)

- Take 16: the roots over the top begin where the stout roots of the front begin, and those are wider since the growth's take 40; nothing of their own shapes changed. On `agent/scenes-far-bake` at `9787b610`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The roots and moss over the tiers of the temple front, take 41 (Dec 6, 2026, 5:12 PM MT)

- The lead's note n3047 of Dec 6, 2026, line 1, again ('they pour like wax and end in blunt knobs. S05's taper, fork down to hair roots, wrap the tier edges'): the great root down the right jamb stays one to about the base tier's top and parts there into more and straighter fingers that splay to the paving (take 40's limbs left it high and arced out before the tiers); the ends on the paving of the three jamb rows wander less, those of the left rows longer and thinner; the two rows of the left jamb cling to the left base tier's face as the right jamb's row clings to the right one's. On `agent/scenes-far-bake` at `480212a9`; run as above. 1 files of each set change; the others come out the same bytes.

## The roots and moss over the tiers of the temple front, take 42 (Dec 6, 2026, 5:36 PM MT)

- The lead's note n3047 of Dec 6, 2026, line 1, again (S05's roots 'wrap the tier edges and press into the joints'): the four rows of roots over the three tiers (left and right, stout and thinner) bend closely over each tier's edge and through each inner corner (rounded over 14 passes and lifted over 3 points; 28 and 4 before), where they swept so wide that they stood off the stone as handles. No number is drawn for it: every root keeps its place along the front. On `agent/scenes-far-bake` at `d1fa0a50`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (Dec 6, 2026, 5:36 PM MT)

- Take 17: the roots over the temple top begin where the stout roots of the front begin, and those bend more closely over the tiers' edges since the growth's take 42 (none of their own shapes changed). On `agent/scenes-far-bake` at `d1fa0a50`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The roots and moss over the tiers of the temple front, take 43 (Dec 6, 2026, 6:27 PM MT)

- The lead's note n3047 of Dec 6, 2026, line 1, again (SEEN beside S05 after take 42: the roots over the right tiers ran straight down, one a straight pipe on the third tier, where S05's sweep on a slant away from the door): the stout root over the right tiers is drawn 1.4 to 2.4 m to the side over the first 0.4 of its way (fanM, from01), and the thinner ones 0.8 to 2.6 m over the first 0.6, so that they cross the tiers on a slant. Shapes alone; no number is drawn for it: every other root keeps its place. On `agent/scenes-far-bake` at `f403948c`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (Dec 6, 2026, 6:27 PM MT)

- Take 18: the roots over the temple top begin where the stout roots of the front begin, and those over the right tiers cross them on a slant since the growth's take 43 (none of their own shapes changed). On `agent/scenes-far-bake` at `f403948c`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The gate's growth, take 44 (Dec 6, 2026, 7:25 PM MT)

- The lead's note n3047, lines 1 and 3. Shapes alone: the great root down the right jamb parts higher and wider (its limbs leave it from 0.4 to 0.62 of its way and spread up to 2.6 m); the one thick root over the right tiers is thin (0.03 to 0.05 m), so that more of the tiers' stone shows, as in S05. On `agent/scenes-far-bake` at `683aeb06`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (Dec 6, 2026, 7:25 PM MT)

- Take 19: the top root that leads to the thick root over the right tiers follows that root's new, thinner end (take 44 of the growth); the others as they were. On `agent/scenes-far-bake` at `683aeb06`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The gate's growth, takes 45 and 46 (Dec 6, 2026, 8:29 PM MT)

- The lead's note n3047, line 1. Shapes, and one bound in the script. Take 45: the limbs of the great root down the right jamb leave it earlier and fan up to 2.2 m beside the jamb (1.0 m), and the root thins to 0.3 of its thickness at its foot; at the left jamb's foot the two thick roots' ends are thicker, longer and straighter; and every point of a stout root, a limb, an end or a twig that lies on the floor is kept inside the paving's width (MEASURED before: 122 points of the bark lay beyond the paving's side edge, in the air over the water; now none). Take 46 (MEASURED: fifteen tubes came onto the floor within 0.8 m of one another at the left jamb's foot, a wad): the thin roots of the bundle there are three (6) and end soon after they come onto the floor. On `agent/scenes-far-bake` at `137822bd`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (Dec 6, 2026, 8:29 PM MT)

- Take 20: three thin top roots fewer lead down to the left jamb (the bundle there has three roots, take 46 of the growth), and the top root over the right jamb follows that root's new way (take 45); the others as they were. On `agent/scenes-far-bake` at `137822bd`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The gate's stone, takes 47 and 48 (Dec 6, 2026, 9:26 PM MT)

- Take 47: the inner core of each solid stands behind the furthest-back face a stone of its kind may have (`stone.behind.clearM`; under the cap of a tier the stones stand back, and the core stood before them: MEASURED from S05's camera, over eight tenths of what was seen of a tier was that one flat shut face); the upper corners of the door's opening are wound toward the walker (they looked away from him). Take 48: stones beside the door's round against each jamb, behind the door's plane, between the lower corners and the upper ones (`doorCorners.sides`), and the fronts of the stone behind the door carry a lowered open mask (`doorCorners.masks.front01`): the disc sits in dark stone. On `agent/scenes-far-bake` at `6c29baad`; run as above. 15 files of each set change; the others come out the same bytes.

## The gate's growth, take 49 (Dec 6, 2026, 10:12 PM MT)

- Take 49 (the lead's note n3047, line 1: the bark in the shape itself): between the cords of a stout root the bark folds in as a crease, not as a soft swell (the knot's wave is drawn to a cusp between two cords: `wallGrowth.bark.crease01` 0.8, `creasePower` 0.6, `knotLeast01` 0.55), the cords stand further apart from one another (`cord01Times` 0.5 to 0.7), and the ridges and furrows are deeper (`ridgeM` 0.07 to 0.085, `furrow01` 0.3 to 0.38, `deep01` 0.22 to 0.34). On `agent/scenes-far-bake` at `ec04ad55`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (Dec 6, 2026, 10:12 PM MT)

- Take 21: the same bark as the growth's take 49 (creases between the cords, deeper ridges and furrows); the roots' ways are as in take 20. On `agent/scenes-far-bake` at `ec04ad55`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The growth over the temple front, take 50 (Dec 6, 2026, 11:14 PM MT)

- Fewer thin roots hang alone over the tiers and more of them leave in bunches that fan (wallGrowth.roots.bunch; count [4,7] to [2,5]); at the left jamb's foot the great roots turn away from the door on the paving (floorSplay), their limbs leave higher and part early (forks.from01, forks.power), and they swing out from the tier's face over a longer way (cling.footM 0.45 to 0.9). On `agent/scenes-far-bake` at `35464a78`; run as above. 1 files of each set change; the others come out the same bytes.

## The gate's growth, take 51 (Dec 7, 2026, 12:01 AM MT)

- the limbs and thin roots of the great roots lie on the tiers' faces and across their ledges (cling.limbsOn, cling.ledge), and the tiers' own taut roots lie on the stone between two edges instead of sagging from edge to edge (taut.lie01) On `agent/scenes-far-bake` at `12c77744`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (Dec 7, 2026, 12:01 AM MT)

- take 22: the roots over the temple top meet the starts of the tiers' roots of the growth's take 51 (the same bake as that take) On `agent/scenes-far-bake` at `12c77744`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The gate's growth, take 52 (Dec 7, 2026, 12:20 AM MT)

- Shapes only. The ends and forks of the great root at the right jamb stay nearer the jamb (S05's ends in a few short claws there); the right tiers' roots come down steeper; the left jamb's roots run a short way out and then along the wall's foot, and their ends are shorter; fewer thin strands hang at the lintel's left and under the three left tiers. On `agent/scenes-far-bake` at `b7a4dd33`; run as above. 2 files of each set change; the others come out the same bytes.

## The gate, take 53: the tiers in tighter courses, the moss on them flat (Dec 7, 2026, 4:01 AM MT)

- The tiers' rows (the base tier, the second tier, the third tier, the top blocks and the wall above the lintel): joints 0.018 to 0.04 m and worn edges 0.015 to 0.04 m (0.035 to 0.07 and 0.03 to 0.07 before); on the base and second tiers the stones stand back by at most 0.035 m (0.07), 0.22 of them carry a broken edge (0.4) and a break is at most 0.22 m (0.32). The moss on the tiers: a cushion rises by 0.12 of its radius (0.5) and is 0.12 to 0.32 m in radius (0.08 to 0.22); 6 stand on a metre of ledge (8) and 1.5 on a metre of the face under it (8). Shapes alone; no script changed. On `agent/scenes-far-bake` at `99bca968`; run as above. 10 files of each set change; the others come out the same bytes.

## The gate, take 54: the great roots taper and part into limbs (Dec 7, 2026, 4:59 AM MT)

- The roots' outline (n3047, line 1), two forms, each seen beside S05 before the next; one new pair of keys in `pipeline/blender/roots/build.py` (`partsTo`: a stout root thins between two shares of its way; `forks.ownTaper`: a limb is as thick as its root where it leaves it, times its share) and shapes. The great root down the right jamb thins between 0.2 and 0.5 of its way to 0.5 of its thickness; its limbs leave it at 0.3 to 0.55 of its way (0.4 to 0.62 before) at 0.25 to 0.45 of its thickness (0.34 to 0.62); it ends in 2 to 4 toes (5 to 7). The root down the left jamb parts into 3 to 5 limbs (1 to 2) and ends in 4 to 6 toes (3 to 4) of 0.5 to 1.6 m (0.6 to 1.4) that part by 0.1 to 1.8 m (0.2 to 1.4). The thinner roots over the left tiers: 5 (10); fewer vines hang from the left tiers' ledges. On `agent/scenes-far-bake` at `06404fb3`; run as above. 2 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (Dec 7, 2026, 4:59 AM MT)

- take 23: the roots over the temple top meet the starts of the tiers' roots of the growth's take 54 (five fewer of them over the left tiers; the same shapes and scripts as that take). On `agent/scenes-far-bake` at `06404fb3`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The gate, take 55: the limbs part to one side and end soon on the paving; the roots name the gate's bark (Dec 7, 2026, 5:50 AM MT)

- The roots' outline (n3047, line 1) and the surface they name (the deputy's note n3050). One new key in `pipeline/blender/roots/build.py` (`forks.floorM`: a limb ends that far after it reaches the floor) and shapes. The great root down the right jamb parts into 5 to 6 limbs (6 to 8 before) at 0.35 to 0.6 of its thickness (0.25 to 0.45); they wind by 0.08 m (0.18), all part to one side, and end 0.2 to 0.7 m after they reach the paving. Down the left jamb: 3 roots (2) of 0.08 to 0.13 m (0.09 to 0.2); their limbs at 0.4 to 0.65 of the root's thickness (0.3 to 0.5), ending 0.2 to 0.8 m after the paving. The seven material lines of the tiers' stout roots name the look's row `gate-root-bark` (the pale root bark before); the roots over the top keep the pale bark's name, which the test of the gate's dressing asks for (a name of the kit's list), and wear the gate's bark by the look's table `surfaces.wearByUnit`. On `agent/scenes-far-bake` at `508222a1`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (Dec 7, 2026, 5:53 AM MT)

- take 24: the roots over the temple top meet the starts of the tiers' roots of the growth's take 55 (one more root down the left jamb; the same scripts as that take). The file keeps the pale bark's name and wears the gate's bark by the look's table. On `agent/scenes-far-bake` at `4effcf31`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The gate's round door, take 3 (Dec 7, 2026, 6:49 AM MT)

- The deputy's note n3050 of Dec 7, 2026 ("The door is a flat tan disc: `S05`'s has deep rings, a sunk hole with notches, a heavy stone frame") and the lead's note n3047, line 2. The disc's field is 0.03 m deep with a leaning step; three grooves, each 0.06 m deep, are cut into it at 0.665, 0.99 and 1.07 m from the middle, their floors marked shut and damp so that the look draws them dark; the hole inside the collar is marked shut and damp with no moss; the four notches are 0.2 by 0.11 m. New keys of the door's builder, each absent as before: `field.slopeM`, a ring's `slopeM`, `masks.grooveShut01`, `masks.grooveWet01`, `masks.holeMoss01`, `masks.holeWet01`. The heavy stone frame is not in this take. On `agent/scenes-far-bake` at `73b70c30`; run as above. 1 files of each set change; the others come out the same bytes.

## The gate, take 57: the maker's tone on the laid stones and the round door, more moss (Dec 7, 2026, 3:09 PM MT)

- The maker's tone (the files' attribute `_TONE`, one number a point, which the look lays onto the surface's own colour) on the laid stones of the tiers, the top blocks and the wall above the lintel: each stone a number of its own between 0.28 and 0.58, patches of 1.6 m (0.35), darker low (0.25 over 2.5 m) and behind the face (0.3); on the jambs and the lintel between 0.38 and 0.66; on the round door the face between 0.36 and 0.62, darker the deeper a point lies behind its front (down by 0.8 at 0.08 m and deeper: the hole, the grooves and the field stand dark), darker low (0.3). More moss in the masks (the tiers' `faceLow01` 0.7 over 4.5 m, `jointHigh01` 0.55; the door's `mossSunk01` 0.7, `mossLow01` 0.8). No point and no face of a shape moves. Why: the deputy's line of 1:39 PM MT, Dec 7 (STATED): "the door is a flat pale plate ... the right tiers are cream brick with hard joints (S05: dark mossy blocks)". The take is numbered 57 after the gate's own takes 55 and 56; it is not the hall's take 56 (the murals). On `agent/scenes-far-bake` at `a919aff0`; run as above. 13 files of each set change; the others come out the same bytes.

## The gate, take 58: each root a tone of its own, shallower furrows and cords (6:10 PM MT)

- Each root of the gate that is a tube carries the maker's tone (the files' attribute `_TONE`, one number a point, which the look lays onto the surface's own colour): a number of its own for the whole root between 0.42 and 0.92, from the place it starts at (no seed draws for it, so every root stays where it is), darker in the bed of a bark furrow (by 0.5) and in places along its length (by 0.3, gain 0.8, every 0.9 m); a point of such a shape that is no tube's: 0.75. The furrows and the cords are shallower (`wallGrowth.bark.deep01` 0.2; `topRoots.knot.cord01` 0.16 to 0.26). No root is added, removed or moved. Why: the deputy's line of 1:39 PM MT, Dec 7 (STATED): "the roots are many bright ribbed ropes of one tone (S05: few, thick, smooth, lit warm from the right)". This take mends the one tone and softens the ribs; the count and the thickness of the roots are not touched by it. On `agent/scenes-far-bake` at `5bfb52f6`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (6:10 PM MT)

- Take 58 of the gate: Each root of the gate that is a tube carries the maker's tone (the files' attribute `_TONE`, one number a point, which the look lays onto the surface's own colour): a number of its own for the whole root between 0.42 and 0.92, from the place it starts at (no seed draws for it, so every root stays where it is), darker in the bed of a bark furrow (by 0.5) and in places along its length (by 0.3, gain 0.8, every 0.9 m); a point of such a shape that is no tube's: 0.75. The furrows and the cords are shallower (`wallGrowth.bark.deep01` 0.2; `topRoots.knot.cord01` 0.16 to 0.26). No root is added, removed or moved. Why: the deputy's line of 1:39 PM MT, Dec 7 (STATED): "the roots are many bright ribbed ropes of one tone (S05: few, thick, smooth, lit warm from the right)". This take mends the one tone and softens the ribs; the count and the thickness of the roots are not touched by it. On `agent/scenes-far-bake` at `5bfb52f6`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The gate, take 59: the roots fewer, thicker and smoother (Dec 7, 2026, 9:07 PM MT)

- The gate's roots fewer, thicker and smoother, by numbers of the shapes file alone (the builder is not touched). The stout roots: 10 in the 7 rows where 18 were (2, 1, 5, 3, 1, 3, 3 before, 2, 1, 2, 1, 1, 2, 1 now); thicker in 6 rows, the great root as it was (1 row unchanged); the thin roots that hang from each, 1 to 2 where 2 to 5 were; each stout root twisted of 2 to 3 cords (3 to 5 before), each cord 0.1 to 0.16 of the root's radius deep (0.2 to 0.3); the bark's furrows 3 to 9 round a root (4 to 18), `deep01` 0.12 (0.2), `furrow01` 0.18 (0.3); the roots over the top of 2 to 3 cords, 0.08 to 0.14 deep (0.16 to 0.26). Why: the deputy's line of 1:39 PM MT, Dec 7 (STATED): "the roots are many bright ribbed ropes of one tone (S05: few, thick, smooth, lit warm from the right)", and its line of 8:29 PM MT on batch 91 (STATED): "the roots are many thin ribbed ropes of one colour". This take answers "many", "thin" and "ribbed"; the colour and the light are the look's rows. On `agent/scenes-far-bake` at `1295467f`; run as above. 1 files of each set change; the others come out the same bytes.

## The roof tree's stout roots over the temple top, remade (Dec 7, 2026, 9:07 PM MT)

- Take 59 of the gate: The gate's roots fewer, thicker and smoother, by numbers of the shapes file alone (the builder is not touched). The stout roots: 10 in the 7 rows where 18 were (2, 1, 5, 3, 1, 3, 3 before, 2, 1, 2, 1, 1, 2, 1 now); thicker in 6 rows, the great root as it was (1 row unchanged); the thin roots that hang from each, 1 to 2 where 2 to 5 were; each stout root twisted of 2 to 3 cords (3 to 5 before), each cord 0.1 to 0.16 of the root's radius deep (0.2 to 0.3); the bark's furrows 3 to 9 round a root (4 to 18), `deep01` 0.12 (0.2), `furrow01` 0.18 (0.3); the roots over the top of 2 to 3 cords, 0.08 to 0.14 deep (0.16 to 0.26). Why: the deputy's line of 1:39 PM MT, Dec 7 (STATED): "the roots are many bright ribbed ropes of one tone (S05: few, thick, smooth, lit warm from the right)", and its line of 8:29 PM MT on batch 91 (STATED): "the roots are many thin ribbed ropes of one colour". This take answers "many", "thin" and "ribbed"; the colour and the light are the look's rows. On `agent/scenes-far-bake` at `1295467f`: `blender -b --python pipeline/blender/gate/stone.py -- --out <folder> --top-roots 1`; the one file `roots-over-the-temple-top.glb` of the folder goes to `public/models/gate/`, its row of `public/models/gate/models.json` takes its triangles and bytes.

## The gate, take 60: the round door nearer worn stone (Dec 8, 2026, 1:53 AM MT)

- The round door nearer worn stone, by numbers of the shapes file alone (the builder is not touched). The sunk field: one faint ring at 0.83 m (0.04 m wide, 0.008 m deep) where 3 narrow rings were cut (0.06, 0.06, 0.06 m deep); the field itself 0.045 m deep with a slope of 0.045 m (0.03 and 0.03); the raised band at the rim 0.24 m wide (0.17); the four notches of the pictured hole 0.12 m wide and 0.07 m deep (0.2 and 0.11); the maker's tone on the face `face01` [0.5, 0.9] in patches of 0.28 m, `dark01` 0.55 ([0.36, 0.62], 0.5 m, 0.8); the masks: `grooveShut01` 0.15 and `grooveWet01` 0.15 (1.0 and 1.0), `shut01` 0.3 (0.5), `mossSunk01` 1.0 (0.7), `mossLow01` 1.0 over 2.0 m (0.8 over 1.6 m). Why: the deputy's line of 12:44 AM MT, Dec 8 (STATED): "the door's disc still reads as wood"; SEEN beside S05, the door alone, unmarked: take 59's a smooth brown disc with three thin black rings, as a turned wooden wheel, where S05's is pale pitted stone with a broad rim band, a plain shallow field and small notches. A second form (a new key of the builder that cut the front into rings and pushed it in by hollows and pits of 0.012 m) was baked, SEEN with no gain from the judged camera at twice the bytes, and taken back whole. Of the repeat: the two bakes with the roots over the top gave the same bytes for every file but `temple-front-base-tier-right.glb`, where one tangent row of 13,123 differed by 0.0001 (the exporter's non-repeat, MEASURED by code; not this take); the set handed in holds that file's bytes as they were. On `agent/scenes-far-bake` at `0417c2e2`; run as above. 1 files of each set change; the others come out the same bytes.
