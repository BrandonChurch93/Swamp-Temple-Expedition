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
