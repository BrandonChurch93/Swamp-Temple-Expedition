# The crown of the giant tree of the heart: how its file is made again

Written Dec 3, 2026, 4:05 PM MT, by `scenes_far_builder`. `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe."

A stand-in until the lead has judged it (the lead's ruling of Dec 3, 2026, 3:27 PM MT). The manager ruled since (Dec 3, 2026, 5:04 PM MT; the lead's note of 5:28 PM MT): "`LOOK` is no target for the heart's crown"; the crown's targets are the pictures the config names for the unit (`units.heart.keys`). The script and take 6's file are left as they are, so that the file is made again from the commit named below. The page draws the crown as one grey stand-in (`src/scenes/heart/crown.ts`); the made file is not handed to the page yet. The made files lie in `public/models/heart/` with their table `models.json` (the config's `units.heart.build.models`), with a row in `ASSETS.md`, on the lead's word of Dec 3, 2026, 4:21 PM MT; this recipe lies here, and the script only on the bake branch.

## Where the script lies

The script imports `bpy`, so it is not on this branch. It lies on the branch `agent/scenes-far-bake`, which is never merged into `main`:

- branch `agent/scenes-far-bake`, commit `c58d7b0` (take 6: the leaves as many small flat pieces on twigs; take 5 was `a497a58` with the shape numbers of `9c4a423`, take 4 `ef8d4a1`)
- `pipeline/blender/heart/build.py`: the script
- `pipeline/blender/heart/shapes.json`: every shape number the script uses, each the build's starting number, and the three shares read off `LOOK`, named ESTIMATED (read before the manager's ruling; they stand as the build's starting numbers and rest on no target)

## What it reads

`config/showcase.json` (the seed, the path of the layout, the path of `LOOK` among the keys, the views), `world/layout.json` (the heart's area, its tallest tree as the trunk, the camera of `LOOK`; for a working render the rough solids of the outside areas and the sun) and `config/look.json` (the fog and the sky, for a working render only). It opens no picture.

## Where the crown's top, width and lower edge come from

- Top: the top of the layout's trunk, which is the top of the heart's bounds. The layout's note on the trunk says that height is CHOSEN so that the crown shows above the temple front from the causeway.
- Width and lower edge: the build's starting numbers. Before the manager's ruling of Dec 3, 2026, 5:04 PM MT they were read off `LOOK` by eye, unmarked, as three shares of the frame (`crown.inLook` in `shapes.json`: left and right of the width, the lowest leaves from the top; ESTIMATED), and carried by the camera the layout gives `LOOK` to the upright plane through the trunk's axis. The script writes what that gives, in metres, into `models.json` (`crown`), with what it then built (`crown.built`). Since that ruling `LOOK` is no target for them. MEASURED by code from the layout (Dec 3, 2026): the camera of the unit's judged view (`views.heart.test`, the camera of `S12`) sees the trunk only up to about y 2.6 m on the trunk's axis, so that picture gives neither the width nor the lower edge; where they come from next is the lead's to rule.
- No point and no solid of the layout moves. The crown is no solid: it stops nobody.

## The command

Blender 4.5.17 LTS for Linux (`blender-4.5.17-linux-x64.tar.xz`), unpacked outside the repo. On the bake branch:

```
blender -b --python pipeline/blender/heart/build.py -- --out <folder>
```

`--render <png> --view <a view of the config>` adds a plain render at that view's camera, and `--alone 1` one of the trunk and the crown alone, for a working look only.

MEASURED (Dec 3, 2026, 4:03 PM MT), on take 4: two runs on one machine wrote the same bytes of the crown's file. MEASURED (Dec 3, 2026, 4:25 PM MT), on take 5: of three runs on one machine two wrote the same bytes (sha256 `c7987318882576d3b982b50b7e2d4e176861f732e53bea285a1c3f29c489704a`) and one wrote other bytes of the same length (3,369,884), with the same triangles and the same measures in the table. So a second bake is not always the same bytes; why is UNKNOWN. MEASURED (Dec 3, 2026, 4:44 PM MT), on take 6, the file kept now: two runs wrote the same bytes (sha256 `ba23f9e5205ccf3a4a64b653fb8064cfdeddd22c2796a6af2cf6fd85476fa4ce`). The table holds each file's sha256.

## What it writes

- `models.json`: the table. The file of the part with its material names, its triangles, its bytes and its sha256; `maps`, empty (the crown has no map); and `crown`: the top, the lower edge, the width, left and right, in the frame of `world/layout.json`, with what was built.
- `giant-tree-of-the-heart-crown.glb`: binary glTF 2.0, in the frame of `world/layout.json`, metres, +y up, standing at its place with no pose: the limbs from the trunk's upper part, sprays of small flat leaf pieces on twigs, and short strands of moss. The leaf pieces are flat and are seen from both sides. The trunk itself is the layout's and is not in the file.

## What this file is not

A shape with no surface of its own: the surfaces, the light and the fog are `look_builder`'s. It is not judged, and nothing in the page shows it.

## The stone of the heart (take 1, Dec 4, 2026, 3:06 PM MT)

- Script `pipeline/blender/heart/stone.py` with `pipeline/blender/heart/stone-shapes.json` on the branch `agent/scenes-far-bake` at `404e0df0`; it runs the hall of roots' script (`pipeline/blender/roots/build.py`) as the unit `heart` with the heart's shapes file. Run: `blender -b --python pipeline/blender/heart/stone.py -- --out <folder>`; it writes one file a thing and a `models.json`, and the same under `rough/`.
- It reads `world/layout.json` and `config/showcase.json` by code and no picture. 32 solids, 598 blocks (the script's own count).
- The files lie under `public/models/heart/stone/`, apart from the crown's table, and are read by `src/scenes/heart/stone.ts` through `units.heart.build.stone`.
- Not made yet: the tree's flare and trunk, the roots, the waters, the flutes of the left pier.

## The tree's root flare and trunk (take 1, Dec 4, 2026, 4:48 PM MT)

- The same script and shapes file as the stone of the heart (`pipeline/blender/heart/stone.py` with `pipeline/blender/heart/stone-shapes.json`, its `tree`), on the branch `agent/scenes-far-bake` at `8ad1c838`; `build_tree` of `pipeline/blender/roots/build.py` lofts one skin up the layout's two round solids. Run as the stone is run; the stone's 32 files come out the same bytes.
- The two files lie in the stone's folder and table, `public/models/heart/stone/`, and are drawn through `units.heart.build.stone`.
- The thick root across the altar front is laid by the same run (`tree.lying` of the shapes file), from `f83db854` on.

## The tree, take 2: bark and the roots down the trunk and over the altar (Dec 4, 2026, 5:27 PM MT)

- The same script and shapes file (`pipeline/blender/heart/stone.py` with `pipeline/blender/heart/stone-shapes.json`, its `tree` and `tree.roots`), on the branch `agent/scenes-far-bake` at `a7ca276b`; `build_tree` and `tree_roots` of `pipeline/blender/roots/build.py`. Run as the stone is run; the stone's files and the thick root come out the same bytes.
- The roots are dressing: one file, `roots-of-the-tree-down-its-trunk-and-over-the-altar.glb`, in the stone's folder and table (and under the table's `dressing`), drawn through `units.heart.build.stone`.

## The tree, take 3: the crown drawn, and the low boughs under it (Dec 4, 2026, 5:41 PM MT)

- The crown's script and shapes file (`pipeline/blender/heart/build.py` with `pipeline/blender/heart/shapes.json`, its `crown` and `boughs`), on the branch `agent/scenes-far-bake` at `18cf65ae` (take 4 of the boughs; before it `0b1b77a5`, take 3). Run: `blender -b --python pipeline/blender/heart/build.py -- --out <folder>`; it writes the crown's file, the boughs' file and the table.
- The crown's file comes out the same bytes as before (sha256 `ba23f9e5205ccf3a4a64b653fb8064cfdeddd22c2796a6af2cf6fd85476fa4ce`, MEASURED). The page draws it from this take on (`src/scenes/heart/crown.ts`), through `units.heart.build.models`.
- The low boughs are dressing: one file, `low-boughs-of-the-giant-tree-with-their-leaves.glb` (36,579 triangles, 2,796,756 bytes, sha256 `541b114d4a0cbb3d1c8bec511fafd0ba839002dcd43a54332ebe771470a96af6`), in the crown's folder and table (and under the table's `dressing`): 12 limbs all round the trunk, 48 sprays, 9,432 small flat leaf pieces with both faces, 187 hanging twigs. No point of it lies under y 1.65 (the round floor, `walk.eyeHeightM` and the shapes' `overEyeM`), and none outside the area's bounds.
- No smaller set of these two files is written: the config names no key for one.

## The roots round the idol, a first built pass (Dec 4, 2026, 6:09 PM MT)

- The stone's script and shapes file (`pipeline/blender/heart/stone.py` with `pipeline/blender/heart/stone-shapes.json`, its `tree.clasp`), on the branch `agent/scenes-far-bake` at `a88bd218`; `build_tree` of `pipeline/blender/roots/build.py`. Run as the stone is run; every other file of the stone comes out the same bytes.
- One file, `roots-round-the-idol.glb` (3,936 triangles, 185,084 bytes, sha256 `57c3ac3700f78630dd461552d8269228504ba56c1dbca7f2251002a7d5bb528c`), under the layout's own thing "Roots round the idol" and inside its box: four roots that grip across the box and 15 hair roots that hang from its top. Drawn through `units.heart.build.stone` in the place of the thing's stand-in, so it is gone when the state has the roots cut.
- Not made yet: the short lengths that part at the cut, and the cut pieces that fall (`kit/03-METHOD.md`, The hands and the tools).

## The chamber's wall, take 2: ripple-ring reliefs on the runs behind the tree (Dec 4, 2026, 6:20 PM MT)

- The stone's script and shapes file (`pipeline/blender/heart/stone.py` with `pipeline/blender/heart/stone-shapes.json`, its `stone.wallRings` and the seven rows of `stone.faces` written from it), on the branch `agent/scenes-far-bake` at `7cc82c7e`. Run as the stone is run; every file but the seven runs' comes out the same bytes.
- Runs 5 to 11 (`world/layout.json`: the runs behind the tree): one relief each, six rings of 0.14 m pitch, 0.04 m deep, about the run's middle and 1.75 m over the paving, on the face toward the chamber's middle.

## The fallen leaves on the paving, take 1, and the wall's rings, take 2 (Dec 4, 2026, 6:30 PM MT)

- The stone's script and shapes file (`pipeline/blender/heart/stone.py` with `pipeline/blender/heart/stone-shapes.json`: `litter`, and `stone.wallRings` with the seven rows of `stone.faces` written from it), on the branch `agent/scenes-far-bake` at `8bd6c4d2`. Run as the stone is run; every file but the three floors' and the seven runs' comes out the same bytes.
- Leaves and twigs: the hall's `build_litter`, on this unit's three floors, with `notUnder` and `within` of the shapes file (none under a thing that stands on the floor, none beyond the round of the wall). They lie in the floors' own files, in the surface `leaf-litter`.
- Rings: five of 0.17 m pitch, 0.075 m deep.

## The ferns on the paving, take 1, and the wall's rings, take 3 (Dec 4, 2026, 6:40 PM MT)

- The stone's script and shapes file (`pipeline/blender/heart/stone.py` with `pipeline/blender/heart/stone-shapes.json`: `ferns`, `stone.wallRings`), on the branch `agent/scenes-far-bake` at `8d371ae2`. Run as the stone is run; every file but the ferns' and the seven runs' comes out the same bytes.
- Ferns: `build_ferns` of `pipeline/blender/roots/build.py`: 11 rosettes of fronds, each frond a row of pointed leaflets left and right of its rib, beside the things `ferns.places` names, off the walker's way. One part of the dressing, in the surface `fern`.
- Rings: five of 0.17 m pitch, 0.06 m deep, less green in them.

## The ferns on the paving, take 2 (Dec 4, 2026, 6:48 PM MT)

- The stone's script and shapes file (`pipeline/blender/heart/stone.py` with `pipeline/blender/heart/stone-shapes.json`: `ferns`), on the branch `agent/scenes-far-bake` at `4f7da92f`. Run as the stone is run; only `ferns-on-the-paving.glb` and the table change in each set.

## The wall's rings, take 4 (Dec 4, 2026, 6:51 PM MT)

- The stone's script and shapes file (`pipeline/blender/heart/stone.py` with `pipeline/blender/heart/stone-shapes.json`: `stone.wallRings`, the seven rows of `stone.faces`), on the branch `agent/scenes-far-bake` at `ed7d003e`. Run as the stone is run; only the seven runs behind the tree and the table change in each set.

## The fallen leaves, take 2, and the wall's rings back to take 3's (Dec 4, 2026, 6:59 PM MT)

- The stone's script and shapes file (`pipeline/blender/heart/stone.py` with `pipeline/blender/heart/stone-shapes.json`: `litter`, `stone.wallRings`, the seven rows of `stone.faces`), on the branch `agent/scenes-far-bake` at `e530b1cd`. Run as the stone is run; only the three floors, the seven runs behind the tree and the table change in each set.

## The roots round the idol: the row a stand-in again (Dec 4, 2026, 7:08 PM MT)

- By the lead's note n2610, point 2. The bake still makes `roots-round-the-idol.glb`; the heart's `parts.json` does not name it, so the page draws the thing's grey box. Nothing of the script changes.

## The heart's ground: small ferns, drifts of leaves, the carved runs laid tight (Dec 4, 2026, 7:13 PM MT)

- The stone's script and shapes file (`pipeline/blender/heart/stone.py` with `pipeline/blender/heart/stone-shapes.json`: `ferns`, `litter.heaps`, `stone.wallRings`, the seven rows of `stone.faces`) and `pipeline/blender/roots/build.py`, on the branch `agent/scenes-far-bake` at `af8ee45b`. Run as the stone is run; only the paving, the ferns, the seven runs behind the tree and the table change in each set.

## The heart's tree, take 5: bark of plates and furrows, arm-thick roots (Dec 4, 2026, 7:22 PM MT)

- The stone's script and shapes file (`pipeline/blender/heart/stone.py` with `pipeline/blender/heart/stone-shapes.json`: `tree`, `tree.roots`) and `pipeline/blender/roots/build.py`, on the branch `agent/scenes-far-bake` at `4f8927b0`. Run as the stone is run; only the root flare, the trunk, the roots down the trunk and the table change in each set.

## The tree's roots, take 6, and the roots round the idol in pieces (Dec 4, 2026, 8:16 PM MT)

- The stone's script and shapes file (`pipeline/blender/heart/stone.py` with `pipeline/blender/heart/stone-shapes.json`: `tree.roots` with its `take6Note`, and `cutVines`), with the hall's script (`pipeline/blender/roots/build.py`: `tree_roots` gives the roots the surface the shapes name; `build_cut_vines` lays cut lengths on the kinds of solid the shapes name, here the floor and the altar), on `agent/scenes-far-bake` at `5c647d83`. Run as above: `blender -b --python pipeline/blender/heart/stone.py -- --out <folder>`.
- The tree's roots: 21,544 triangles (the smaller set 4,520), thicker and further off the bark than take 5, of the surface `hanging-root-curtain`.
- The roots round the idol: `roots-round-the-idol.whole.glb` (1,984 triangles) and `roots-round-the-idol.cut.glb` (2,272 triangles, 28 nodes: 14 stubs that swing, 14 lengths that drop and topple). The file `roots-round-the-idol.glb` of the first pass is removed.
- The page: `src/scenes/heart/roots.ts` draws the whole file until the cut and the cut file's nodes from the tick of the cut on (`src/scenes/heart/system.ts` keeps that tick in the slot), since the row of `src/scenes/heart/parts.json` names the two files. The row's word stays stand-in until the lead has looked (note n2630, point 1).

## Moss on the chamber wall's top and roots down the wall, a first pass (Dec 4, 2026, 8:27 PM MT)

- The stone's script and shapes file (`pipeline/blender/heart/stone.py` with `pipeline/blender/heart/stone-shapes.json`: `wallGrowth`), with the hall's script (`pipeline/blender/roots/build.py`: `build_wall_growth` reads each wall in its own frame, so that the turned runs of the round chamber take it), on `agent/scenes-far-bake` at `89731eb7`. Run as above.
- One file, `moss-on-the-chamber-wall-and-roots-down-it.glb`: 36,342 triangles (the smaller set 12,244); pads of moss on the top's inner edge and on the face below it, roots from the top over the edge and down the face. The two runs on each side of the way in are left bare.
- The page draws it as dressing (`src/scenes/heart/stone.ts`, `dressingOf`). Its row reads stand-in until the lead has looked.

## The tree's roots, take 7, and the wall's moss and roots, take 2 (Dec 4, 2026, 8:38 PM MT)

- Shapes (`tree.roots`: 12 thick, 10 thin, `proud01` 1.5, `swayRad` 0.45, with the `take7Note`; `wallGrowth` with its `take2Note`) and one change of the script (`build_wall_growth`: a pad's own draws), on `agent/scenes-far-bake` at `e095a110`. Run as above.
- `roots-of-the-tree-down-its-trunk-and-over-the-altar.glb`: 10,376 triangles (the smaller set 2,232). `moss-on-the-chamber-wall-and-roots-down-it.glb`: 29,418 triangles (the smaller set 10,632), 33 roots and 638 pads in both sets.
- The roots round the idol, take 2 (`cutVines.kinds`, with the `take2Note`): `roots-round-the-idol.whole.glb` 2,232 triangles, `roots-round-the-idol.cut.glb` 2,552 triangles in 30 nodes.

## Roots that clasp the pier at the near right, a first pass (Dec 4, 2026, 8:40 PM MT)

- The shapes (`claspRoots` of `pipeline/blender/heart/stone-shapes.json`) with the hall's script (`pipeline/blender/roots/build.py`: `build_clasp_roots`), on `agent/scenes-far-bake` at `990da5a8`. Run as above.
- One file, `roots-that-clasp-the-pier-at-the-near-right.glb`: 5,600 triangles (the smaller set 984). The page draws it as dressing; its row reads stand-in until the lead has looked.

## The tree's roots, take 8 (Dec 4, 2026, 8:44 PM MT)

- Shapes (`tree.roots.fork`, `driftRadPerM` 0.3, with the `take8Note`) and the script (`tree_roots` of `pipeline/blender/roots/build.py`: a root forks on the skin; the forks draw from a seed of their own), on `agent/scenes-far-bake` at `a218f66c`.
- `roots-of-the-tree-down-its-trunk-and-over-the-altar.glb`: 16,098 triangles (the smaller set 3,296); 12 thick roots, 10 thin, 14 forks, the same in both sets. Every other file of the set the same bytes.

## The wall's moss and roots, take 3 (Dec 4, 2026, 8:48 PM MT)

- Shapes (`wallGrowth.roots.fork`, with the `take3Note`) and the script (`build_wall_growth` of `pipeline/blender/roots/build.py`: a root forks on the face; the forks draw from a seed of their own), on `agent/scenes-far-bake` at `9ceed092`.
- `moss-on-the-chamber-wall-and-roots-down-it.glb`: 39,198 triangles (the smaller set 13,320); 33 roots, 63 forks, 638 pads, the same in both sets. Every other file of the set the same bytes.

## The tree's roots, take 9 (Dec 4, 2026, 8:54 PM MT)

- Shapes only (`tree.roots.thick`: `radiusM` 0.075 to 0.15, `top01` 0.42, with the `take9Note`); the script is take 8's, on `agent/scenes-far-bake` at `1b101c07`.
- `roots-of-the-tree-down-its-trunk-and-over-the-altar.glb`: 16,098 triangles (the smaller set 3,296); 12 thick roots, 10 thin, 14 forks, the same in both sets. Every other file of the set the same bytes.

## The pier's roots, take 2, and the wall's roots, take 4 (Dec 4, 2026, 8:56 PM MT)

- Shapes (`claspRoots[0].fingers` with the `take2Note`; `wallGrowth.roots.proud01` 0.7, in the `take3Note`) and the script (`build_clasp_roots` of `pipeline/blender/roots/build.py`: thin ends at the foot, from a seed of their own), on `agent/scenes-far-bake` at `28eea6ad`.
- `roots-that-clasp-the-pier-at-the-near-right.glb`: 8,928 triangles (the smaller set 1,680); 7 roots, 18 thin ends. `moss-on-the-chamber-wall-and-roots-down-it.glb`: 39,198 triangles (the smaller set 13,320); 33 roots, 63 forks, 638 pads. The same things in both sets. Every other file of the set the same bytes.

## The tree's roots, take 10 (Dec 4, 2026, 8:58 PM MT)

- Shapes (`tree.roots.kinds`, `tree.roots.stout`, with the `take10Note`) and the script (`tree_roots`: the shapes may name further kinds of root), on `agent/scenes-far-bake` at `7ad0d6fd`.
- `roots-of-the-tree-down-its-trunk-and-over-the-altar.glb`: 18,898 triangles (the smaller set 3,824); 12 thick roots, 10 thin, 7 stout, 14 forks, the same in both sets. Every other file of the set the same bytes.

## The tree, take 11 (Dec 4, 2026, 9:30 PM MT)

- Shapes only (`tree.mossLow01`, `tree.mossOverM`, `tree.moss01`, `tree.mossScaleM`, `tree.mossInFurrow01`, `tree.roots.moss01`, `tree.roots.mossScaleM`, `tree.roots.material`, with the `take11Note`), on `agent/scenes-far-bake` at `5f5e02e4`.
- `giant-tree-of-the-heart-root-flare.glb`, `giant-tree-of-the-heart-trunk.glb` and `roots-of-the-tree-down-its-trunk-and-over-the-altar.glb` made again with the same triangles; every other file of the set the same bytes.

## The trunk's tangents rounded to 2 places (Dec 4, 2026, 10:01 PM MT)

- The script rounds the tangents itself, after it has written a file that the shapes name: `roundTangents` in `pipeline/blender/heart/stone-shapes.json` (digits 2, files `giant-tree-of-the-heart-trunk`), read by `round_tangents` in `pipeline/blender/roots/build.py`, on `agent/scenes-far-bake` at `8209473b` (the lead's note n2680 of Dec 4, 2026, 9:28 PM MT).
- The number of digits: 2. The three parts of each tangent's direction are rounded to 2 places, a rounded nothing is written as +0; the hand (the fourth number) stays; the file keeps its length.
- `giant-tree-of-the-heart-trunk.glb` in both sets made again; three bakes gave the same bytes (sha256 `59665007e4df58b8b3989471f84ed69c911316547718f2c01f6ded4d57a9e3df`; the smaller set `6be4502fa9ea19d867d47eab5dfc41d3170f8afa2a030911a607c12dbc5ac44b`); every other file of the set the same bytes as before.
- The hall's and the gate's shapes name no file yet: their files take the rounding when each is next baked for its own work.

## The trunk's bark, take 12: where the moss lies (Dec 4, 2026, 10:13 PM MT)

- `tree` in `pipeline/blender/heart/stone-shapes.json` (see `take12Note`): `mossFullToM` 2.5, `mossGoneByM` 4.2, patches of `mossScaleM` 0.55 and `mossFineScaleM` 0.22 between `mossPatchFrom01` 0.36 and `mossPatchTo01` 0.48, `mossHoles01` 0.75 over `mossHolesOverM` 0.5 from the flare's top, `mossHigh01` 0.25 fading at `mossOverM` 7.0, `mossInFurrow01` 0.15; read by `build_tree` in `pipeline/blender/roots/build.py`, on `agent/scenes-far-bake` at `204b2ce9`.
- A tree whose shapes have no `mossFullToM` is made as before: the heart's set with the old shapes and the new script gave the same bytes, 82 of 82 files.
- `giant-tree-of-the-heart-trunk.glb` and `giant-tree-of-the-heart-root-flare.glb` in both sets made again; three bakes gave the same bytes; the trunk's tangents rounded to 2 places as before.
- The mask is measured by code from the file, by height over the paving and round the trunk; the numbers stand in the row of `ASSETS.md`.

## The tree's roots, take 13: little moss on the roots (Dec 4, 2026, 10:16 PM MT)

- `tree.roots.moss01` 0.3 (was 0.85) in `pipeline/blender/heart/stone-shapes.json` (see `take13Note`), on `agent/scenes-far-bake` at `a5efbbcd`; shapes only.
- `roots-of-the-tree-down-its-trunk-and-over-the-altar.glb` in both sets made again; every other file of the set the same bytes as before.

## The trunk's bark, take 14: closer rings, furrows that wander, cracks across the plates (Dec 4, 2026, 10:21 PM MT)

- `tree` in `pipeline/blender/heart/stone-shapes.json` (see `take14Note`): `trunkFineStepM` 0.1 up to `trunkFineToM` 8.0, `barkWander` 4.5, `barkBreakM` 0.55, `barkBreakWideM` 0.12, `barkBreak01` 0.8; read by `build_tree` in `pipeline/blender/roots/build.py`, on `agent/scenes-far-bake` at `3d4dbed2`.
- A tree whose shapes have neither `trunkFineToM` nor `barkBreakM` is made as before (the gate's two trunks: the same bytes by a check bake).
- `giant-tree-of-the-heart-trunk.glb` and `giant-tree-of-the-heart-root-flare.glb` in both sets made again; three bakes gave the same bytes; the trunk's tangents rounded to 2 places as before.

## Openings in the tree's leaves for the light (Dec 4, 2026, 10:31 PM MT)

- `lightGaps` in `pipeline/blender/heart/shapes.json` (see its note): the light's line (`from`, `along`, `halfWideM`; look_builder's numbers), `count` [8, 8], `acrossM` [0.3, 0.8], `spreadM` [-1.6, 2.0], `deepM` 0.9; read by `light_gaps` and `in_gap` in `pipeline/blender/heart/build.py`, on `agent/scenes-far-bake` at `66d78bdb`. The openings have a seed of their own; shapes without the key are made as before.
- Both files of `public/models/heart/` made again; two bakes gave the same bytes; the table names each opening (`lightGaps.openings`: a point it passes through and its width) and how many pieces were left out.

## The fallen slab's ripple rings, take 2 (Dec 4, 2026, 10:35 PM MT)

- The face `^Fallen slab` in `pipeline/blender/heart/stone-shapes.json`: `rings` 5, `pitchM` 0.095, `deepM` 0.045 (see its note), on `agent/scenes-far-bake` at `7b372721`. The script is unchanged.
- `fallen-slab-carved-with-ripple-rings-near-left.glb` in both sets made again; every other file keeps its bytes.

## The tree's roots, take 15: fewer and thinner cords (Dec 4, 2026, 10:44 PM MT)

- `tree.roots` in `pipeline/blender/heart/stone-shapes.json` (see `take15Note`): `thick.count` 7, `thick.radiusM` [0.05, 0.1], `thin.count` 8, `stout.count` 4, `stout.radiusM` [0.09, 0.14]; on `agent/scenes-far-bake` at `0eb67e5c`; shapes only.
- `roots-of-the-tree-down-its-trunk-and-over-the-altar.glb` in both sets made again; every other file of the set the same bytes as before.

## The trunk's bark, take 16, and the tree's foot, take 17 (Dec 4, 2026, 10:58 PM MT)

- `tree` in `pipeline/blender/heart/stone-shapes.json` (see `take16Note`, `take17Note`): `barkRibs` 18, `barkCut01` 0.17; `flarePower` 1.3, `above01` 0.74, `thinsOverM` 3.2; on `agent/scenes-far-bake` at `b673ab56`.
- `giant-tree-of-the-heart-trunk.glb` and `giant-tree-of-the-heart-root-flare.glb` and `roots-of-the-tree-down-its-trunk-and-over-the-altar.glb` made again in both sets; two bakes gave the same bytes.
- The fallen slab's rings, take 3: `groove01` [0.45, 0.85] in the face `^Fallen slab`; read by `groove` in `pipeline/blender/roots/build.py`; `fallen-slab-carved-with-ripple-rings-near-left.glb` made again in both sets.

## The trunk's tangents: 3 places (Dec 4, 2026, 11:06 PM MT)

- `roundTangents.digits` 3 (2 before) in `pipeline/blender/heart/stone-shapes.json`, by the lead's note n2750, point 1; on `agent/scenes-far-bake` at `1b48c33a`.
- `giant-tree-of-the-heart-trunk.glb` made again in both sets: 1,969,848 bytes before, 1,969,848 after; three bakes gave the same bytes.

## The trunk, take 18 (Dec 4, 2026, 11:30 PM MT)

- `tree` in `pipeline/blender/heart/stone-shapes.json` (see `take18Note`): `ribsFadeOverM` 4.0, `trunkCut01` 0.2, `highCut01` 0.05, `wander` 1.1, `barkCut01` 0.13, `barkWander` 6.5; on `agent/scenes-far-bake` at `dd577ef1`.
- `giant-tree-of-the-heart-trunk.glb`, `giant-tree-of-the-heart-root-flare.glb` and `roots-of-the-tree-down-its-trunk-and-over-the-altar.glb` made again in both sets; two bakes gave the same bytes; the trunk's tangents rounded to 3 places.

## The tree's roots, take 19 (Dec 4, 2026, 11:34 PM MT)

- `tree.roots` in `pipeline/blender/heart/stone-shapes.json` (see `take19Note`): `gnarl01` 0.28, `gnarlScaleM` 0.3; on `agent/scenes-far-bake` at `3527c95e`.
- `roots-of-the-tree-down-its-trunk-and-over-the-altar.glb` made again in both sets; two bakes gave the same bytes.

## The wall's moss and roots, take 5 (Dec 4, 2026, 11:41 PM MT)

- Shapes only (`wallGrowth.roots`, with the `take5Note`): `radiusM` [0.02, 0.055], `windM` 0.45, `fork` count [0, 2], `radius01` 0.5, `driftM` [0.15, 0.6], `lengthM` [0.4, 1.6]; on `agent/scenes-far-bake` at `14a620e1`.
- `moss-on-the-chamber-wall-and-roots-down-it.glb`: 34,458 triangles (the smaller set 12,024); 33 roots, 35 forks, 638 pads, the same in both sets; two bakes gave the same bytes. Every other file of the set the same bytes.

## The pier's roots, take 3 (Dec 5, 2026, 12:12 AM MT)

- `build_clasp_roots` reads two more keys, each optional (shapes without them are made as before): `roundTop` (a root comes over the top's edge in a round) and `strands` (a root parts on its way down into strands that wind about it and each run out over the floor; they draw from a seed of their own). Shapes (`claspRoots`, with the `take3Note`): `count` 6, `radiusM` [0.014, 0.06], `turnRadPerM` [0.03, 0.22], `swayRad` 0.2, `strands` {"minRadiusM": 0.035, "count": [2, 3], "from01": [0.4, 0.65], "partOverM": 0.5, "spreadM": 0.11, "windScaleM": 0.45, "radius01": 0.55, "over01": 0.7, "groundM": [0.4, 1.4], "tip01": 0.25}; on `agent/scenes-far-bake` at `561436ff`.
- `roots-that-clasp-the-pier-at-the-near-right.glb`: 12,048 triangles (the smaller set 2,248); 6 roots, 6 strands, 15 thin ends, the same in both sets; two bakes gave the same bytes. Every other file of the set the same bytes.

## The pier's roots, take 4 (Dec 5, 2026, 12:47 AM MT)

- Shapes only (`claspRoots`, with the `take4Note`); the script is not changed: `count` 3, `radiusM` [0.035, 0.085], `turnRadPerM` [0.12, 0.45], `swayRad` 0.3, `strands` {"minRadiusM": 0.035, "count": [2, 2], "from01": [0.45, 0.7], "partOverM": 0.5, "spreadM": 0.07, "windScaleM": 0.45, "radius01": 0.55, "over01": 0.7, "groundM": [0.4, 1.4], "tip01": 0.25}; on `agent/scenes-far-bake` at `9b8a71e7`.
- `roots-that-clasp-the-pier-at-the-near-right.glb`: 7,488 triangles (the smaller set 1,392); 3 roots, 6 strands, 8 thin ends, the same in both sets; two bakes gave the same bytes. Every other file of the set the same bytes.

## The pier's roots, take 5 (Dec 5, 2026, 1:06 AM MT)

- `pipeline/blender/roots/build.py`, `build_clasp_roots`: a root may carry `knots` (`amp01`, `scaleM`): its thickness swells and narrows by that share of itself over that length along its way; without the key a root is made as before (the gate's and the hall's files keep their bytes). Shapes (`claspRoots`, with the `take5Note`): `knots` {"amp01": 0.5, "scaleM": 0.24}, `strands` {"minRadiusM": 0.035, "count": [2, 2], "from01": [0.62, 0.85], "partOverM": 0.35, "spreadM": 0.17, "windScaleM": 0.45, "radius01": 0.6, "over01": 0.7, "groundM": [0.5, 1.5], "tip01": 0.25}; on `agent/scenes-far-bake` at `a0c4e698`.
- `roots-that-clasp-the-pier-at-the-near-right.glb`: 6,784 triangles (the smaller set 1,272); 3 roots, 6 strands, 8 thin ends, the same in both sets; two bakes gave the same bytes. Every other file of the set the same bytes.

## The fluted pier, first flutes (Dec 5, 2026, 1:50 AM MT)

- `pipeline/blender/roots/build.py`, `block`: a solid's stones may carry `flute` (from `flutes` in the solid's row of `stone.faces`: `count`, `deepM`, `marginM`, `groove01`, `moss01`, `shut01`, `leastM`): upright grooves in the four upright faces, counted from the solid's own middle; a point stands at each break of a groove's shape; without the key a stone is made as before (the gate's and the hall's files keep their bytes). Shapes: `flutes` {"count": 4, "deepM": 0.06, "marginM": 0.09, "groove01": [0.55, 0.9], "moss01": 0.5, "shut01": 0.9, "leastM": 0.012}; on `agent/scenes-far-bake` at `e72ddd73`.
- `fluted-pier-near-left.glb`: 5,946 triangles (the smaller set 4,842); two bakes gave the same bytes. Every other file of the set the same bytes.

## The pier's roots, take 6 (Dec 5, 2026, 1:52 AM MT)

- Shapes only (`claspRoots`, with the `take6Note`): `count` 5, `radiusM` [0.02, 0.05], `turnRadPerM` [0.2, 0.75], `swayRad` 0.5, `swayScaleM` 0.6, `strands.minRadiusM` 0.03; on `agent/scenes-far-bake` at `5fb2ed8d`.
- `roots-that-clasp-the-pier-at-the-near-right.glb`: 8,480 triangles (the smaller set 1,592); 5 roots, 4 strands, 13 thin ends, the same in both sets; two bakes gave the same bytes. Every other file of the set the same bytes.

## The fluted pier, flutes take 2 (Dec 5, 2026, 2:16 AM MT)

- Shapes only: `flutes` {"count": 4, "deepM": 0.085, "marginM": 0.09, "groove01": [0.25, 0.75], "moss01": 0.5, "shut01": 0.9, "leastM": 0.012} (`deepM` 0.085 for 0.06, `groove01` 0.25 to 0.75 for 0.55 to 0.9), with its `take2Note`; on `agent/scenes-far-bake` at `fe3d81a6`.
- `fluted-pier-near-left.glb`: 6,078 triangles (the smaller set 4,842); two bakes gave the same bytes. Every other file of the set the same bytes.

## The pier's roots, take 7 (Dec 5, 2026, 2:21 AM MT)

- Shapes only (`claspRoots`, with the `take7Note`): `sunk01` 0.95, `tip01` 0.4, `groundM` [1.0, 2.4], `fingers.lengthM` [0.8, 2.0], `fingers.radius01` 0.6, `strands.groundM` [0.9, 2.0]. Bake `e01a599c` on `agent/scenes-far-bake`.
- `roots-that-clasp-the-pier-at-the-near-right.glb`: 9,072 triangles (the smaller set 1,680); 5 roots, 4 strands, 13 thin ends, the same in both sets; two bakes gave the same bytes. Every other file of the set the same bytes.

## The fluted pier, its stones worn and broken, take 3 (Dec 5, 2026, 2:25 AM MT)

- Shapes only: in the row `^Fluted pier` of `stone.faces`, {"edgeM": [0.03, 0.07], "wearM": 0.035, "chipShare01": 0.6, "brokenShare01": 0.55} for the set's {"edgeM": [0.015, 0.045], "wearM": 0.02, "chipShare01": 0.3, "brokenShare01": 0.14}, with their `wornNote`; on `agent/scenes-far-bake` at `e11036db`.
- `fluted-pier-near-left.glb`: 6,086 triangles (the smaller set 4,842); two bakes gave the same bytes. Every other file of the set the same bytes.

## The fluted pier, its top broken off on a slant, take 4 (Dec 5, 2026, 3:50 AM MT)

- In the row `^Fluted pier` of `stone.faces`, `brokenTop` {"deepM": 0.7, "reach01": 0.88, "toward": [0.8, 0.6], "rough01": 0.3, "roughM": 0.22, "keepM": 0.06, "rowM": 0.07} with its `brokenTopNote`, read by `block` of `pipeline/blender/roots/build.py` (`broke`); on `agent/scenes-far-bake` at `c32d4f12`.
- `fluted-pier-near-left.glb`: 7,778 triangles (the smaller set 6,682); two bakes gave the same bytes. Every other file of the set the same bytes.

## The fluted pier, its flutes, take 5 (Dec 5, 2026, 4:27 AM MT)

- In the row `^Fluted pier` of `stone.faces`, `flutes` {"count": 4, "deepM": 0.11, "marginM": 0.09, "groove01": [0.45, 0.62], "moss01": 0.5, "shut01": 0.9, "leastM": 0.012} with its `take5Note`, shapes only; on `agent/scenes-far-bake` at `62c274b0`.
- `fluted-pier-near-left.glb`: 7,646 triangles (the smaller set 6,682); two bakes gave the same bytes. Every other file of the set the same bytes.

## The fluted pier, its top broken by whole blocks, take 6 (Dec 5, 2026, 4:41 AM MT)

- In the row `^Fluted pier` of `stone.faces`, `brokenTop` {"deepM": 0.7, "reach01": 0.88, "toward": [0.8, 0.6], "rough01": 0.45, "roughM": 0.22, "keepM": 0.06, "rowM": 0.07, "cellM": 0.3, "steps": 3} with its `brokenByBlocksNote`; `block(broke=)` of `pipeline/blender/roots/build.py` reads `cellM` and `steps` (absent keys: the slant as before); on `agent/scenes-far-bake` at `65c9b867`.
- `fluted-pier-near-left.glb`: 7,646 triangles (the smaller set 6,682); two bakes gave the same bytes. Every other file of the set the same bytes.

## The fluted pier, its stones and its top, take 7 (Dec 5, 2026, 5:04 AM MT)

- In the row `^Fluted pier` of `stone.faces`: edgeM [0.015, 0.035], wearM 0.02, chipShare01 0.35, brokenShare01 0.3, `brokenTop` {"deepM": 0.7, "reach01": 0.88, "toward": [0.7, 0.7], "rough01": 0.15, "roughM": 0.22, "keepM": 0.06, "rowM": 0.07, "cellM": 0.45, "steps": 1, "from01": 0.5}, with its `take7Note`; `block(broke=)` of `pipeline/blender/roots/build.py` reads the new key `from01` (absent: as before); on `agent/scenes-far-bake` at `8eb8b9d0`.
- `fluted-pier-near-left.glb`: 7,786 triangles (the smaller set 6,866); two bakes gave the same bytes. Every other file of the set the same bytes.

## The fluted pier, its top and its flutes, take 8 (Dec 5, 2026, 6:21 AM MT)

- In the row `^Fluted pier` of `stone.faces`: `brokenTop` {"deepM": 0.7, "reach01": 0.88, "toward": [1.0, 1.0], "rough01": 0.25, "roughM": 0.3, "keepM": 0.06, "rowM": 0.07, "cellM": 0.3, "steps": 2, "from01": 0.45}, `flutes` {"count": 4, "deepM": 0.07, "marginM": 0.09, "groove01": [0.62, 0.74], "moss01": 0.5, "shut01": 0.9, "leastM": 0.012}, with its `take8Note`; shapes only; on `agent/scenes-far-bake` at `b0e00937`.
- `fluted-pier-near-left.glb`: 8,130 triangles (the smaller set 6,866); two bakes gave the same bytes. Every other file of the set the same bytes.

## The fluted pier, its courses, take 9 (Dec 5, 2026, 6:51 AM MT)

- In the row `^Fluted pier` of `stone.faces`: of.proudM [-0.006, 0.0], of.jointM [0.006, 0.014], with its `take9Note`; shapes only; on `agent/scenes-far-bake` at `7559e612`.
- `fluted-pier-near-left.glb`: 8,290 triangles (the smaller set 6,866); two bakes gave the same bytes. Every other file of the set the same bytes.

## Orchids at the foot of the tree, a first pass (Dec 5, 2026, 6:57 AM MT)

- The shapes (`orchids` of `pipeline/blender/heart/stone-shapes.json`) with the hall's script (`pipeline/blender/roots/build.py`: `build_orchids`), on `agent/scenes-far-bake` at `627a1cb8`. Run as above; every other file comes out the same bytes, and the gate's and the hall's files too (the function runs only where the shapes hold the key).
- One file, `orchids-at-the-foot-of-the-tree.glb`: 8 orchids, each a few strap leaves folded along their rib from one foot, one or two thin three-sided stems that lean out and nod, and four to seven five-petalled blossoms along each stem's upper part; 3,816 triangles. Placed as the ferns are: beside the things `orchids.places` names, on the paving's stones, off the walker's way, in no thing's box.
- Surfaces: `vine-leaf` (leaves, stems) and `pale-fungus` (blossoms), which `main` holds; `orchids.leafMaterial` and `orchids.bloomMaterial` are the two lines to change when the look has an orchid's rows. The page draws the file as dressing; its row reads stand-in until the lead has looked.

## The fluted pier, its broken top and its channels, take 10 (Dec 5, 2026, 7:03 AM MT)

- In the row `^Fluted pier` of `stone.faces`: brokenTop.grainM 0.11, brokenTop.grain01 0.09, flutes.wornM 0.22, flutes.worn01 0.55, with their notes; `block` of `pipeline/blender/roots/build.py` reads them; on `agent/scenes-far-bake` at `ff1c1f5c`.
- `fluted-pier-near-left.glb`: 8,290 triangles (the smaller set 6,866); two bakes gave the same bytes. Every other file of the set the same bytes.

## The look's rows laid on the made files (Dec 5, 2026, 9:13 AM MT)

- The orchids' blossoms wear the look's `orchid` (they wore `pale-fungus`); their leaves and stems stay on `vine-leaf` (`orchids.bloomMaterial`, one line of data). On `agent/scenes-far-bake` at `a752d402`; run as above. 1 files of each set change, their shapes the same point for point; the others come out the same bytes.

## The orchids, take 2 (Dec 5, 2026, 10:02 AM MT)

- Why: in the still at `heart.test` beside S12 under the look's `orchid`, seen by the builder, they stood one stalk here and there and each blossom was a dot, where S12 has a close cluster left of the altar. A third place: five more beside the altar on its left hand toward the walker (`turn` 2.2 to 2.75 rad, `offM` 0 to 0.3), standing closer (`apartM` 0.3 to 0.2); two or three stems each, five to nine blossoms a stem, each 0.05 to 0.07 m across. 11 orchids, 50 leaves, 27 stems, 193 blossoms; 2 found no place. Data only (`orchids` of the shapes). On `agent/scenes-far-bake` at `53d57785`; run as above. 1 files of each set change; the others come out the same bytes.

## The orchids, take 3 (Dec 5, 2026, 12:50 PM MT)

- The orchids' leaves longer and broader, their stems taller, their blossoms larger (orchids: leaves 5 to 8, leafM 0.28 to 0.46, leafWidth01 0.11 to 0.16, stemM 0.38 to 0.6, bloomM 0.07 to 0.1), so that from heart.test the leaves show and the flowers stand over them. On `agent/scenes-far-bake` at `9eb353b6`; run as above. 1 files of each set change; the others come out the same bytes.

## The passage walls fluted, take 2 (Dec 5, 2026, 1:50 PM MT)

- The passage's two walls carry upright channels on the face the walker passes (ten across each wall's length, none on its ends), each course one stone along the passage with the fluted pier's tight joints, cut inside the layout's boxes; no solid moves and the camera is not changed. Why: at heart.test, S12's camera, the left passage wall fills the left third of the frame from 0.4 m as a plain dark face where S12 shows fluted stone. On `agent/scenes-far-bake` at `d56be9d8`; run as above. 2 files of each set change; the others come out the same bytes.

## The passage walls fluted, take 3 (Dec 5, 2026, 2:32 PM MT)

- The channels of the two fluted passage walls carry the moss mask at its full share (1.0; 0.5 before), so that the look can green them as S12's near fluted stone is mossed; shapes unchanged (the same sizes of file). On `agent/scenes-far-bake` at `fc5d151c`; run as above. 2 files of each set change; the others come out the same bytes.

## A fallen block carved with ripple rings before the passage wall, a first pass (Dec 5, 2026, 3:48 PM MT)

- The shapes (`fallenBlock` of `pipeline/blender/heart/stone-shapes.json`) with the hall's script (`pipeline/blender/roots/build.py`: `build_fallen_block`), on `agent/scenes-far-bake` at `41588cd9`. Run as above; every other file of the heart comes out the same bytes (the function runs only where the shapes hold the key).
- One file, `fallen-block-carved-with-ripple-rings-before-the-passage-wall.glb`: a slab whose face is a net cut with 5 rings about its middle, its outline worn, one upper corner broken off, laid back by `block.leanDeg` from upright and turned by `block.turnDeg`, its lowest point `sunkM` under the paving's top; behind it two rubble stones of the same making without rings; 10,186 triangles. Its place (`block.at`, `rubble[].at`) is given in the layout's metres; the script stops if a point of it stands nearer the walker's way than `offWayM` or in a box of `clearOf`.
- Surface: `ripple-ring-carved-stone`. The page draws the file as dressing; its row reads stand-in until the lead has looked.

## The fallen block before the passage wall, take 2 (Dec 5, 2026, 3:53 PM MT)

- in the still of take 1 at heart.test beside S12, seen by the builder, the block stood upright as a pale smooth square cushion, where S12's is a dark mossed slab of broken outline that lies back and is turned in its own face: laid farther back (leanDeg 58, was 48), turned in its own face (rollDeg 17, a new key), facing a little to the left, its outline more broken, more moss and wet by its masks On `agent/scenes-far-bake` at `e1201bc0`; run as above. 1 files of each set change; the others come out the same bytes.

## The heart's tree roots, take 20; the wall's reliefs, take 7; the wall's roots, take 6 (Dec 5, 2026, 10:52 PM MT)

- fewer and thicker roots down the trunk (4 thick, 5 thin, 4 stout); each relief of ripple rings on the seven carved runs has seven rings of 0.14 m (1.96 m across), 0.05 m deep; the wall's roots run in longer, slower bends; the carved runs' tangents are rounded to three places On `agent/scenes-far-bake` at `deb91a4c`; run as above. 9 files of each set change; the others come out the same bytes.

## The heart's chamber wall, its top broken away (take 21) (Dec 5, 2026, 11:53 PM MT)

- The chamber wall's top is broken away: 21 stones of its upper courses are left out by a noise over the ground (the top course on every run, the course under it too on the runs without a ring relief), none left hanging and one stone of every run's top course kept; the moss and the roots on the wall's top lie on what is left. The layout's solids keep their boxes; only what is drawn of them ends lower there (S12: the wall ends in a broken line). On `agent/scenes-far-bake` at `a1d09af6`; run as above. 16 files of each set change; the others come out the same bytes.

## The ferns, take 22 (12:48 AM MT, Dec 6, 2026)

- One more fern, at the near foot of the fallen block before the passage wall, upright, as S12 has one there; every other fern stays where it was. Why: seen at heart.test beside S12, nothing stood before the block. On `agent/scenes-far-bake` at `a52c1d0f`; run as above. 1 files of each set change; the others come out the same bytes.

## The heart, take 23: the tree's roots lie on the bark; the fallen block lies whole before the passage wall (3:04 AM MT, Dec 6, 2026)

- the tree's roots stand their own radius off the trunk's skin (proud01 1.05; 1.5 before), so that they lie on the bark where air stood between root and bark; the fallen block and its two rubble stones lie 0.24 m further to the right (x -0.74), whole before the passage wall's end, which hid the block's left half; the fern beside the block follows it; no solid of the layout moves On `agent/scenes-far-bake` at `73145e0f`; run as above. 3 files of each set change; the others come out the same bytes.

## The heart, take 24: seven stout roots at the tree's foot (3:46 AM MT, Dec 6, 2026)

- the stout roots at the tree's foot are seven (four before) of 0.13 to 0.2 m radius (0.12 to 0.18), drawn last of the three kinds, so that the trunk stands on a heavier foot that pours over the altar On `agent/scenes-far-bake` at `dbaf6a6c`; run as above. 1 files of each set change; the others come out the same bytes.

## The roots round the idol, take 25: they lean, bow and cross, the gripping ones in the cracked grey bark (4:40 AM MT, Dec 6, 2026)

- Why: seen by the builder at full size beside S12, the roots round the idol hung plumb, side by side and of one length, as a row of upright orange strips, where S12's roots grip the idol slantwise, cross each other and are of the tree's own grey bark. What: each root's foot stands to one side of its top and it bows on its way (keys `leanM` and `bowM`, inside the thing's own box); the five gripping roots now wear `Cracked grey root bark` (before: `hanging-root-curtain`), the surface that `world/inventory.json` names for the root that grips the idol; the hair roots keep `hanging-root-curtain`. The change of surface is this builder's own choice on its branch, where it can be taken back by one value in the shapes file. On `agent/scenes-far-bake` at `02cc99ed`; run as above. 2 files of each set change; the others come out the same bytes.

## The roots round the idol, take 26: they wind on their way down and thin to their ends (6:55 AM MT, Dec 6, 2026)

- Why: seen by the builder in the pair of take 25 beside S12, unmarked: the roots round the idol leaned and crossed, yet each was a straight stick of one thickness with a blunt end, where S12's roots wind round the idol and thin to their ends. What: each root winds on its way down (so far to each side, so many turns, from nothing at its top; drawn from the seed of take 25's lean, after it), and a gripping root thins to under half its thickness at its foot (0.45; 0.75 before). All stay inside the thing's own box of the layout; the count, the surfaces and the heights of the cuts keep their numbers. On `agent/scenes-far-bake` at `1951f888`; run as above. 2 files of each set change; the others come out the same bytes.

## The ferns on the paving, take 27: one fern more before the fallen block (7:48 AM MT, Dec 6, 2026)

- One fern more stands at the fallen block's near foot, to its left (0.5 m left of the block's place and 0.65 m nearer the passage; 11 to 14 fronds of 0.5 to 0.7 m). A second place to the right of the block was written with it; the guard that keeps ferns off the walker's way refused it at the bake, and its row was taken out again. 26 ferns, 253 fronds. On `agent/scenes-far-bake` at `b8d251d2`; run as above. 1 files of each set change; the others come out the same bytes.

## The heart, take 28: the fallen block, take 4 (8:34 AM MT, Dec 6, 2026)

- Why (SEEN at full size beside S12 at `heart.test`, unmarked): the block lay as a soft pillow with round shoulders and its rings as round waves, where S12's is a broken slab with straight breaks and flat lands between cut grooves. The corners are now struck off straight (`chops`: one upper corner by half, the others by 0.06 to 0.2 of the side; an absent key gives the bytes as before), the outline is squarer and less chipped, the grooves are narrower (0.3 to 0.7 of the wave, 0.12 to 0.88 before) and 0.06 m deep (0.05 before). The block's place moved 0.02 m away from the walker's way (x -0.74 to -0.76): with its corners square the first bake stood 0.011 m inside the build's own guard and was refused (MEASURED: nearest 0.4387 m, least allowed 0.45 m); the fern that stands beside the block moved with it. On `agent/scenes-far-bake` at `221d1ff1`; run as above. 2 files of each set change; the others come out the same bytes.

## The heart, take 29: the fallen block, take 5 (9:21 AM MT, Dec 6, 2026)

- Why (SEEN at full size beside S12 at `heart.test`, unmarked, after take 4): the block lay far back, so that this camera saw its face at a flat angle and its rings as flat ovals, with fine upright streaks in its grooves; S12's block stands steeper and shows its rings nearly round. The block is laid back by 42 degrees from upright (58 before) and the net of its face is 0.011 m (0.014 before). Its place and its rubble are as before. On `agent/scenes-far-bake` at `f0806284`; run as above. 1 files of each set change; the others come out the same bytes.

## The heart, take 30: the fallen block, take 6 (10:08 AM MT, Dec 6, 2026)

- Why (SEEN at full size beside S12 at `heart.test`, unmarked, after take 5): the block stands well, but its edges were soft and of one roundness and its lower right corner round, where S12's is a broken slab whose face meets its sides in sharp edges, with a corner broken off on a slant. The face's rim falls away by 0.006 m (0.02 before), the corners are left nearly square, and the lower right corner is struck off straight by 0.3 of the side (`chops.byCorner01`; an absent key gives the bytes as before). On `agent/scenes-far-bake` at `a3f4e79a`; run as above. 1 files of each set change; the others come out the same bytes.

## The fallen block, take 7 (the heart's take 31) (11:31 AM MT, Dec 6, 2026)

- The block's carved face is pitted (26 pits, 12 to 45 mm wide, 4 to 16 mm deep) and one winding crack 12 mm wide and 20 mm deep runs across it from the lower edge to the upper; the rings and the outline stay. On `agent/scenes-far-bake` at `945ffa34`; run as above. 1 files of each set change; the others come out the same bytes.

## The fluted passage walls, take 4 (the heart's take 32) (12:13 PM MT, Dec 6, 2026)

- The channels of the two passage walls are wider and deeper (0.1 m; groove01 0.45 to 0.62), more worn in places, and a corner or an edge is knocked off some stones at the walls' ends. On `agent/scenes-far-bake` at `f2de169b`; run as above. 2 files of each set change; the others come out the same bytes.

## The heart's passage walls, their flutes' take 5 (the heart's take 33) (Dec 6, 2026, 1:06 PM MT)

- Seen beside S12: the two fluted walls at the passage's mouth, 0.40 m from the camera, stood as ruled boards with straight lips. The ribs now have rows of points up each stone (flutes.rowM), their faces stand in and out by a noise of their place, each stone its own (flutes.rough), and bites are taken out of the ribs' edges (flutes.nicks); no number is drawn for it; the pier, which names none of the keys, keeps its bytes. On `agent/scenes-far-bake` at `ec1be57c`; run as above. 2 files of each set change; the others come out the same bytes.

## The heart, take 34: the passage wall at the frame's left broken at its end (Dec 6, 2026, 2:07 PM MT)

- The lead's note n3047 of Dec 6, 2026, line 4 ('takes less of the frame'). The left passage wall's stones above 1.3 m over its foot end short of the wall's end toward the heart: by 0.3 m there up to 0.95 m at its top, each stone a little more or less; the end face of such a stone is made and rough; what grows in the joints lies on the stone as cut; the core ends behind the break. The solid of the layout keeps its box (n2690). On `agent/scenes-far-bake` at `9c389b32`; run as above. 1 files of each set change; the others come out the same bytes.

## The heart, take 35 (2:55 PM MT, Dec 6, 2026)

- The lead's note n3047 of Dec 6, 2026, line 5 (the trunk is smooth with thin roots where S12's is furrowed and mossed, thick roots gripping the altar; the paving is flat squares where S12 has broken, tilted slabs). The trunk and its flare carry a fine bark in their shape: narrow furrows between plates that wander, run together and part, break across and stand in steps. The roots down the trunk carry the bark of the gate's roots in their shape and end in points; two new kinds of thick root come down the trunk on the altar's two sides, over its ends and onto the paving; the thick root across the altar's front carries the same bark. The chamber's paving is laid as slabs with wider joints, each a little sunk and tilted, with cracked and broken corners. The smaller set carries no bark on the trunk and the flare. On `agent/scenes-far-bake` at `04487d39`; run as above. 9 files of the full set and 6 of the smaller set change (the smaller set keeps the bytes of `giant-tree-of-the-heart-root-flare.glb`, `giant-tree-of-the-heart-trunk.glb`, `thick-root-across-the-altar-front.glb`); the others come out the same bytes.

## The heart's fluted stone at the frame's left, takes 39 and 40 (Dec 6, 2026, 7:25 PM MT)

- The lead's note n3047, line 4 (the pier at the frame's left reads as a stack of smooth brown tiles). MEASURED by code with a depth buffer from S12's camera: the end of the chamber wall's run 15 fills 14.1 percent of the frame at its upper left, seen through the break of the left passage wall, and showed plain joint faces; the passage wall itself fills 7.0 percent, low at the left. Take 40: the stones at that end of run 15 are fluted on their end face, four channels across the wall's thickness, with flat broad ribs, rough and nicked, and a sharper worn edge (`flutes.ends` and `flutes.stone`, new keys of the script). Take 39: the left passage wall's flutes are finer, 24 along the passage and 0.06 m deep (`flutesOf`, a new key). In the smaller set a joint face is made without the line where its worn edge begins (`tiers.rough.jointNoEdgeRow`, as in the hall of roots), which changes every wall and paving file of that set alone. On `agent/scenes-far-bake` at `683aeb06`; run as above. 2 files of the full set and 19 of the smaller set change (the 2 in both sets, and 17 wall and paving files in the smaller set alone, by its saving); the others come out the same bytes.

## The heart's fluted stone at the frame's left, take 41, and the trunk's bark and moss, take 42 (Dec 6, 2026, 8:29 PM MT)

- The lead's note n3047, lines 4 and 5. Take 41 (seen beside S12: the fluted end stones of the chamber wall's run 15 parted into courses by wide dark bands, where S12's flutes run through thin joints): a fluted end stone's bed joints keep 0.3 of the joint drawn for it and its chips are smaller (0.04 m), so that the flutes run on from course to course. Take 42 (MEASURED from the trunk's file: the moss mask stood over 0.5 on 89 percent of its points in the first metre over the floor, 69 in the second, 43 in the third: the smooth green column was the mask): the moss lies in patches from the flare's top on, with bark between, and the bark's furrows and plates are cut deeper (0.12 and 0.075 of the radius; 0.085 and 0.055), as S12's grey furrowed trunk has them. On `agent/scenes-far-bake` at `6dda948c`; run as above. 3 files of the full set and 2 of the smaller set change (the smaller set keeps the bytes of `giant-tree-of-the-heart-root-flare.glb`); the others come out the same bytes.

## The heart, take 43 (Dec 7, 2026, 12:58 AM MT)

- the stepping slabs in front of the altar are laid as a few large slabs with wide, uneven joints, broken corners and chipped edges, where a ruled patch of small flat squares lay On `agent/scenes-far-bake` at `927ec22d`; run as above. 2 files of each set change; the others come out the same bytes.

## The heart, take 44 (Dec 7, 2026, 1:29 AM MT)

- the tree's roots: buttress roots stand off the trunk's foot on both sides, starting 1.5 to 2.6 m up and flaring concave to the ground (a root kind may lean out: leanOutM, leanPower); the fallen block is smaller, lies lower and further left, so that the altar shows beside it On `agent/scenes-far-bake` at `09f775f1`; run as above. 3 files of each set change; the others come out the same bytes.

## The heart, take 45 (Dec 7, 2026, 2:44 AM MT)

- The altar under the tree is laid in courses under a cap that stands over them, with ripple rings cut into its front; the pier at the near right is laid in squared blocks with open joints and broken corners, where it stood as round drums; three thicker roots clasp it, where five thin ones lay on it; the thick root across the altar's front climbs at its two ends and lies low between them, with one thin strand that falls across the front, where it lay as one band across the front's middle. The stepping slabs' file changed with it by a few hundred bytes (cause not read). On `agent/scenes-far-bake` at `39fc2754`; run as above. 5 files of each set change; the others come out the same bytes.

## The heart, take 46 (Dec 7, 2026, 7:04 AM MT)

- The deputy's note n3050 of Dec 7, 2026 ("the altar and idol cannot be found in the frame"; "The right pillar is pale flat blocks where `S12` has dark fluted stone and carved spirals on the walls"), after rays from S12's camera through the files. The pier at the near right stands in taller courses (0.55 to 0.85 m) with narrow joints, its stones in line, four flutes of 0.08 m in each face, moss low on it and damp at its foot. The altar's own marks are dry and open, its rings 0.035 m deep with more green in them. The fallen ring block and its two rubble pieces lie 0.45 m further left, out of the line from the camera to the altar; the ferns and the stepping slabs follow it. The roots round the idol are thinner (0.02 to 0.03 m) and lean less. The rings of the chamber wall's runs 5 to 11 are 0.075 m deep with green in them. The roots down the trunk and over the altar join the files whose tangents are rounded: two bakes had differed in that file alone, by the exporter's fourth place. On `agent/scenes-far-bake` at `2e33eed2`; run as above. 15 files of each set change; the others come out the same bytes.

## The heart, the roots round the idol, take 71: the head and chest of the idol open to the camera of its picture, one gripping root low, the roots darker (Dec 11, 2026, 11:33 PM MT)

- By the deputy's notes n4284 and n4289 of Dec 11, 2026 (STATED there, of the heart's own still beside S12 at phone size: the idol "cannot be found: at the trunk's middle stand a few pale crooked bars"; the plan taken: "the head and chest open, one gripping root low, hair roots thin, the roots darker, a dark hollow behind the figure so it reads by value"; "The figure's colour stays the kit's"). The two files of the one thing, `roots-round-the-idol.whole.glb` and `roots-round-the-idol.cut.glb`, are made anew in both sets; the other 41 files of each set are main's, untouched. The shape is the bake branch's take 70 (the ways of take 69's fourth form with finer plates of bark): 5 roots where 15 strands hung (10 nodes of the cut file for 31), each in the cracked grey bark; the thin strands in the curtain's surface that crossed the figure's face are gone from this part. One thing is new in take 71, the tone: the file's own mark `_TONE` (`ownTone.root01` 1.06, 1.18 becomes 0.68, 0.76; `ownTone.plain` 1.0 becomes 0.65) reads 0.504 on average over the whole file (MEASURED from the file; its least 0.092 in the furrows), which the look lays on the row's own grey of 0.2: about 0.10, the value of bark, where take 70 stood near 0.85 by the lead's word for the close camera of Dec 8, 2026. Two rulings meet in this one number; it is named in the hand-in for the lead. MEASURED by code, rays from the camera of S12 (world/layout.json) to 1,494 places on the near side of the idol's figure, past every made file of the heart: 87.3% of them are seen (48.4% with main's files); the top quarter, the head, 100% (36.2%); the quarter under it, the chest, 92.1% (47.3%); the lower middle 93.4% (56.8%); the lowest quarter 59.9% (51.9%), hid by the one gripping root. What hides the rest is this part alone, before and after. The files: whole 16,600 triangles and 749,992 bytes (2,272 and 111,956 before), cut 16,098 and 776,952 (2,608 and 213,060); in the smaller set whole 2,308 and 120,192 (2,272 and 111,948), cut 2,440 and 163,124 (2,608 and 212,868). The whole file wears `cracked-grey-root-bark`, the cut file that and `cut-vine-wood`; neither wears `hanging-root-curtain` now. The table's facts of the cut: 5 strands, 10 nodes, the longest length 0.441 m (0.397), cut 0.598 to 0.787 m over the floor (0.598 to 0.834). The full set: 43 models, 558,840 triangles and 26,033,240 bytes together (531,022 and 24,831,312 before); the smaller set under `rough/`: 178,964 triangles (179,096) and 11,745,536 bytes (11,787,036). ONE bake, written to the memory disk under `/dev/shm/far-n4284/t71` and laid from there, the sums read after the copy; that two bakes give the same bytes is not measured for this take. The bake branch's script makes six other files of the heart (the trunk, its root flare, the roots down the trunk, the wall's moss, the roots at the pier, the thick root across the altar) other than main's, from trials not handed in: none of them is laid here. Script `pipeline/blender/heart/stone.py` with `pipeline/blender/heart/stone-shapes.json`, on the branch `agent/scenes-far-bake` at `ce3254a2`. Tool: Blender 4.5.17 LTS, headless. Inputs: `world/layout.json`, `config/showcase.json` and the shapes file, read by code; no picture is read and none was generated, no paid call. No point and no solid of `world/layout.json` is moved; no key of the look changes. The hollow behind the figure is the trunk's file and is not in this take. A trial for the deputy's look; nothing here is judged.

## The heart, the wall, take 73: the rings worn and half lost (Dec 12, 2026, 4:15 AM MT)

- By the deputy's notes n4284 (point 3, STATED: the walls read as "hard grey blocks with dark drawn rings"; "S12 has a worn, mossed, lower wall with carved spirals half lost") and n4355 (point 3: one named fault against S12). The wall's one fault named: its rings are cut whole and deep on every run; MEASURED in the still of main beside S12 (the light read by distance from a relief's middle; the half height of its swing at the rings' own spacing, over the mean light): the right wall's two reliefs in shade 0.79 and 0.46, the left wall's in the rays 0.10; S12's four reliefs 0.02 to 0.07. The files of the seven runs behind the tree (`chamber-wall-run-5.glb` to `chamber-wall-run-11.glb`) are made anew in both sets, fourteen files, each at its size and its triangles of before; the other 36 files of the full set and 37 of the smaller are main's, untouched. By `pipeline/blender/heart/stone.py` on `agent/scenes-far-bake` at `c3b8a134945c0f4ae6bc600768fe885e9276fb07`: the rings 0.05 m deep (0.075 before) and worn away in patches (a carving's new key `lost`: a noise of the place on the face, 0.6 m to a patch, leaves the cut whole over 0.52 and none of it under 0.40; an absent key: every ring whole, as before). MEASURED by code on the made files (`src/scenes/heart/stone.test.ts`, a new case, red first on main's files): the deepest ring's cut 0.081 m becomes 0.060 m; the mean cut over the deepest 0.79 becomes 0.45; rings are still found in 0.65 of a run's cells at the least (1.0 before). Only the shapes file and the layout are read by code; no picture is read and none was generated, no paid call. No point and no solid of `world/layout.json` is moved; no key of the look changes; the light, the air, the stones' courses, the moss and the pillar are untouched. A trial for the deputy's look; nothing here is judged.

## The heart shape round, frame 1, a try: the ends of the chamber wall's run 15 and of the left passage wall broken lower (Dec 12, 2026, 5:57 PM MT)

- By the deputy's note n4753 of Dec 12, 2026 (STATED there: "BAKE FIRST (frame 1, shapes only: wall run 15's end and the passage wall left broken lower): yes, as a try"; "no layout solid and no walk box changes"; "the judged camera stays"). A try for the deputy's look, not a judged round. Why, MEASURED by rays from the layout's camera of `heart.test` through main's files at 1280x720 (`tools/idbuf.py` of `agent/heart-shape-report`): the end of the chamber wall's run 15 fills 8.04 percent of the frame (x 0 to 203, 1.6 to 1.8 m from the camera) and the left passage wall 7.00 percent (x 0 to 226, 0.9 to 1.0 m), together 77 percent of the frame's left 250 columns, before the fluted pier (2.67 percent) that S12 shows there. What: two files in both sets, four files: `chamber-wall-run-15.glb` (563,992 to 209,372 bytes, 13,279 to 4,474 triangles; smaller set 365,388 to 144,528 bytes, 7,647 to 2,646 triangles) and `passage-wall-left.glb` (932,672 to 823,376 bytes, 22,356 to 19,661 triangles; smaller set 581,080 to 514,208 bytes, 11,770 to 10,341 triangles), with their rows of the two tables and the tables' counts `stone.endCut` (4 to 8) and `stone.endGone` (new, 7); the other 41 files of the full set and 41 of the smaller are main's, untouched. By `pipeline/blender/heart/stone.py` on `agent/heart-shape-bake` at `f69e1a0b87b4da4c637eb88124ee50a3ec4e7ab9` (from `agent/scenes-far-bake` at `cb507b4de7fae7abc77893009a08ec2e3f6420b3`), run as above; shapes only (`pipeline/blender/heart/stone-shapes.json`): run 15 gets an `endBreak` of its own (its end by the way in, from the lowest course up, 0.7 to 1.3 m of its length), and the left passage wall's `endBreak` starts lower and reaches further (`fromUpM` 1.7 for 1.3, `reachM` 1.2 to 1.35 for 0.3 to 0.95). The script the four units share (`pipeline/blender/roots/build.py`) is not touched. MEASURED: against a bake of `cb507b4de` to the memory disk only these two files and the two tables differ, in both sets; a second bake (of `281791a76`, the notes' stamp put right) writes the same bytes in all 88 files. MEASURED after, by the same rays with the two new files among main's: neither file is seen from the camera; the fluted pier fills 7.08 percent (x 68 to 253, y 100 to 539; S12's dark fluted block, by eye, x 0 to 210, y 182 to 543); the frame's left 250 columns are the pier 36 percent, the fallen slab 16, ferns 14, the far wall's run 11 9, sky 10. Not better, and what this costs: the pier that now stands there is pale and flat where S12's is dark and mossed (its finish is not this frame's); a second ringed slab shows low at the far left that S12 does not have; the layout's solids keep their boxes, so the walker is stopped by a wall's end where no stone is drawn above the lower courses (0.7 to 1.3 m of run 15; 1.2 to 1.35 m of the passage wall above y -0.47). UNKNOWN: how the two broken ends look from the walk and from the other views of the heart: one still was drawn, `heart.test`. Tests, none changed: `src/scenes/heart/stone.test.ts` (lines 58 to 66 and 123 to 135 hold each file's bounds to its layout box within 0.15 m; the lower courses keep the end and the far stones keep the top, so the bounds stand) 7 of 7. Hosted bytes, MEASURED by two builds on this machine: 360,658,777 at `bd5306b05`, 360,208,951 with this, 449,826 fewer.

## The heart shape round, frame 2, a try: the low boughs fork and end higher, out of the judged view's top (Dec 12, 2026, 6:15 PM MT)

- By the deputy's note n4753 of Dec 12, 2026 (STATED there: "Frame 2 (boughs) and 3 (altar) after, each its own commit"). A try for the deputy's look, not a judged round. Why: the lead's reader, of the judged view: "a lid of leaves across the whole top". MEASURED by rays from the layout's camera of `heart.test` through main's files at 1280x720: the low boughs fill 8.64 percent of the frame, rows 0 to 188, and 40 percent of its top 150 rows; S12, by eye, shows sprigs by the trunk in its top 30 rows and no more. What: one file, `public/models/heart/low-boughs-of-the-giant-tree-with-their-leaves.glb` (2,683,692 to 3,045,576 bytes, 35,463 to 40,545 triangles: fewer leaves are stopped at the clear height), and its table `public/models/heart/models.json` (the boughs' row, `boughs.leafPieces` 8,874 to 9,858, `boughs.hangers` 187 to 200, `boughs.lowestM` 1.65 to 2.346, `lightGaps.leftOut.boughs` 558 to 630). The crown's file is main's, byte for byte, from the same bake. By `pipeline/blender/heart/build.py` (not touched) on `agent/heart-shape-bake` at `65b0bfd1c2757165753ad780ef5c1d7fb4f6ab34`, run as above; shapes only (`pipeline/blender/heart/shapes.json`, `boughs`): `forkOverFloorM` 5.8 to 7.0 (4.2 to 5.8 before), `endOverFloorM` 4.9 to 5.8 (2.75 to 3.4), `hangerLengthM` 0.5 to 1.45 (0.7 to 1.7). The frame's top stands 3.6 m over the floor at the trunk's middle and 4.8 m at the far wall's inner face (MEASURED from the layout's camera; an earlier line here said 4.5 m, a sum done by hand with the wrong floor). Six other sets of numbers were baked to the memory disk and measured the same way first (0.04 to 2.84 percent of the frame); MEASURED: a bake of `cb507b4de` writes main's two files byte for byte. MEASURED after, by the same rays: the boughs 0.41 percent of the frame, rows 0 to 98, by the trunk; 2 percent of the top 150 rows. Not better, and what this costs: with the lid gone the sky is 67 percent of the top 150 rows and 14.8 percent of the frame (4.8 on main), and it is one flat green where S12 has a hazy forest behind the wall; no model of that forest exists and the heart's area ends at the wall's outer face, so none can be dressing by the rule of `src/scenes/heart/stone.test.ts` (inside the area): that is an ask, not done here. The boughs no longer shade what they shaded: what the light does under them is the light builder's to read. UNKNOWN: how the boughs look from the walk, looking up. Tests, none changed: `src/scenes/heart/crown.test.ts` 8 of 8 (no leaf under the clear height, none in an opening for the light, none outside the area). Hosted bytes, MEASURED by builds on this machine: 360,208,951 after frame 1, 360,407,356 with this (198,405 more; 251,421 fewer than `bd5306b05`).

## The heart shape round, frame 3, a try: the altar's body up to its cap's face with four broad rings on its middle stone; the thick root down at the altar's ends, rebaked without the unlaid tone (Dec 12, 2026, 6:55 PM MT)

- By the deputy's notes n4753 (STATED: "Frame 2 (boughs) and 3 (altar) after, each its own commit") and n4779 of Dec 12, 2026 (STATED: the root across the altar is rebaked without the tone that was never laid, as a named setting of the committed recipe; two runs, the same bytes; its attributes compared with main's by code; the pier's clasp roots and the wall's roots are not laid in this frame). A try for the deputy's look, not a judged round. Why: the lead's reader, of the judged view: "a thin slab half hidden by roots where the altar should be"; the approved picture has a carved altar. SEEN by the builder at three times the size beside S12, unmarked: three lit cap stones over a black body, two thick strands of root crossed as an X over its front, a chopped patch where its rings are. MEASURED by rays from the layout's camera of `heart.test` at 1280x720 over the altar's front (x 498 to 796, y 485 to 572): the altar 49 of 100 (48.85), the thick root 37 (an earlier line here said 50: rounded up by hand, wrongly). What: two files in both sets, four files: `altar-under-the-tree.glb` (122,844 to 149,144 bytes, 2,802 to 3,508 triangles; smaller set 59,832 to 59,620 bytes, 1,188 to 1,190 triangles) and `thick-root-across-the-altar-front.glb` (104,624 to 81,784 bytes, 2,580 to 2,040 triangles; smaller set 52,372 to 35,456 bytes, 1,116 to 744 triangles), with their rows of the two tables; every other file is as it was. By `pipeline/blender/heart/stone.py` on `agent/heart-shape-bake` at `6eabeeea41e21010ad908feb8cf50648323602c0`, run as above. The altar, shapes only (`stone-shapes.json`, `stone.faces`, `^Altar`): `of.cap.backM` 0.006 (0.03 before) and `of.proudM` -0.004 to 0: the body stands nearly up to the cap's face (READ and SEEN in tries: 0.03 m and more behind it, the body lay in the cap's shade and was drawn black); `blockM` 0.5 to 0.6 (0.4 to 0.7): three stones, the middle one from x -0.37 to 0.12 (MEASURED from the file), which holds the rings whole; `of.rings`: `upM` 0.175 (0.17), `pitchM` 0.056 (0.042; READ in the hall's script: a ring is cut in cells of the set's `ringCellM`, 0.024 in the full set, so the rings had under two cells each), `deepM` 0.045 (0.035), `moss01` 1 (0.6); `of.jointM` 0.004 to 0.01 (0.012 to 0.03), `of.edgeM` 0.006 to 0.012 (0.02 to 0.05), `of.brokenM` 0.06 (0.14: a corner broken that deep opened a black hole in the body). The root, shapes only (`tree.lying`): two strands, both `valley` (three before, one of them `fall` across the front), `valleyPower` 10 (2.2), `humpFrom01` 0 and `humpTo01` 0.88 (0.2 and 0.9), `lowRadius01` 0.3 (0.55), `end01` 1 (0.5): it comes down at the altar's ends and lies thin along its foot. **The root is rebaked without the unlaid tone**: `stone.py` (changed on the bake branch at `f15ea568fa4f23640e7e33fa12b86971d6fef45b`; the hall's script `pipeline/blender/roots/build.py` is not touched, sha256 `112448588c8aa2d4...` as before) hands the hall's script the shapes without the keys that `stone-shapes.json` names under `leftOutOfThisBake.keys`, here `wallGrowth.rootTone` (take 58: a tone a point, the attribute `_TONE`; MEASURED on this root as the bake head made it: 0.56 to 1.85). No file with that tone was ever laid on main, and main's page tones any mesh that carries it. MEASURED: with the key left out and the shapes of before, the thick root, the wall's moss and roots and the pier's clasp roots come out byte for byte as main's files in both sets (those two are not laid here); with this frame's shapes only the altar's and the root's files and the two tables differ from that bake; two runs of `6eabeeea` write the same bytes in all 88 files; by code, the root's and the altar's files in both sets carry the attributes main's carry (COLOR_0, NORMAL, POSITION, TANGENT, TEXCOORD_0) and no `_TONE`. Five sets of numbers were baked to the memory disk and drawn as tries first (not kept). MEASURED after, by the same rays through the files as laid: the altar 67 of 100 of its front, the thick root 24, orchids 5, paving 3; the altar 2.15 percent of the frame (x 501 to 793, y 470 to 566). Bounds, MEASURED: the altar x -0.924 to 0.726, y -0.999 to -0.528, z -47.002 to -46.197; the root x -0.979 to 0.762, y -1.0 to -0.501, z -46.2 to -46.0: each in its box of the layout. Not better, and what this costs: the rings read as green bands on grey stone, not as cut relief with its own shade as in S12 (the face is in soft light; the light is not this frame's), and their edges are stepped (cells of 0.024 m); the body is one course of three stones where S12 has courses of small blocks (three courses of small blocks were tried: the joints cut the rings to pieces); the root's high end stops at the cap's far right corner as a blunt end where the tree's own root meets it; the paving under the altar's front still shows black gaps (the paving is not this frame's). UNKNOWN: how the altar and the root look from the walk and from the other views of the heart: one view was drawn. Tests, none changed, each alone: `tsc` clean; `src/scenes/heart/stone.test.ts` 7 of 7; `heart.test.ts` 13 of 13; `crown.test.ts` 8 of 8; `roots.test.ts` 8 of 8; `held.test.ts` 4 of 4; `tests/world/heart-way.test.ts` 4 of 4; `src/scenes/escape/made.test.ts` 9 of 9; `npm run parts -- --check` reads as the lists give it. Triangles of the heart's stone: 547,340 to 547,506; smaller set 172,534 to 172,164 (of 200,000). Hosted bytes, MEASURED by builds on this machine: 360,407,356 after frame 2, 360,397,523 with this (9,833 fewer; 261,254 fewer than `bd5306b05`).

## The heart shape round, frame 4, a try: the paving's stones close and level under the stepping slabs, its joints dark and not black; the stepping slabs' four sides made as faces that are seen; slabs baked from main's shapes by the named setting (Dec 12, 2026, 7:22 PM MT)

- Laid in `public/models/heart/stone/` (`heart_shape_builder`). By the deputy's note n4788 of Dec 12, 2026 (STATED: "do not build on bytes main does not hold"; two ways open: a part whose file is main's bytes, or "bake the slabs from main's shapes by the same kind of named setting in the committed recipe, two runs the same bytes, attributes equal to main's by code, named in the hand-in's first line"). A try for the deputy's look, not a judged round. Why: the lead's reader, of the judged view's front (y 580 to 720 of 1280x720): slabs over "hard black gaps" that "look as if they float". **The named setting** (`stone-shapes.json`, `leftOutOfThisBake`, read by `stone.py`; bake branch `agent/heart-shape-bake` at `49c9d90ee1adcb5f5eea7bab27fb06f22b7d63ab`; the hall's script `pipeline/blender/roots/build.py` is not touched, sha256 `112448588c8aa2d4...` as before): the strewn leaves are read as main's files were made with them (`litter.perSquareM` 70, `litter.middleShare01` 0.55, `litter.heaps` as in takes 3 to 75, no `litter.apartM`, no `litter.thinBy`: takes 75 and 76 of another builder changed them and were never laid on main), and `wallGrowth.rootTone` stays left out as in frame 3. MEASURED with the setting and the shapes of before: all 88 files of the bake equal this branch's but the trunk and the root flare (another builder's work, not laid), so the paving, the landing, the stepping slabs, the ferns and the orchids came out as main's bytes in both sets before a number was changed. MEASURED on the frame of frames 1 to 3 (`0690c83d4`) with rays from the layout's camera, over x 330 to 1100 and y 560 to 720: 14.4 of 100 pixels darker than 25 of 255 (72 of 100 of them the paving, 28 the stepping slabs); 6.5 of 100 of the region was the plain box the hall's script lays 0.06 m under a solid's stones (`stone.backM`, `stone.behind.masks`: shut, wet and bare), seen through joints and broken edges, 76 of 100 of it dark; the slabs' sides (3,360 pixels) had a mean light of 27, 71 of 100 dark: READ in the hall's script, a floor's stone has its sides made as joint faces, shut. What, shapes only (bake `048cb7594ba9009bf269c721de13db58ee0f3ad8`): `stone.faces` `^Chamber paving`: `of.jointM` 0.006 to 0.016 (0.015 to 0.06), `of.edgeM` 0.008 to 0.022 (0.012 to 0.04), `of.leanM` 0.016 (0.022), `of.chipM` 0.06 (0.09), `of.brokenShare01` 0.12 (0.35), `of.brokenM` 0.14 (0.28), `of.proudM` -0.02 to 0 (-0.045 to 0: a stone's top stood up to 0.045 m under the slabs' foot), `of.stoneMasks.shut01` 0.45 (the heart's 0.85); `^Stepping slabs`: `seen` the top and the four sides, `unseen` the underside. The box under the stones and its masks are the same for every stone of the heart and stay. No stone is cut otherwise (`courseM`, `blockM`, `crackShare01`, `seedStones` as they were). The leaves lie on the paving's stones and the ferns and orchids stand on them, so five files in both sets are laid, ten files: `chamber-paving.glb` (3,125,504 to 3,207,928 bytes, 44,075 to 45,315 triangles; smaller set 2,646,540 to 2,703,176, 32,887 to 33,525), `stepping-slabs-in-front-of-the-altar.glb` (90,712 to 96,864, 1,251 to 1,399; smaller 78,212 to 86,896, 961 to 1,157), `passage-landing.glb` (31,700 to 32,060, 532 to 536; smaller 22,800 to 23,160, 320 to 324), `ferns-on-the-paving.glb` (1,751,360 to 1,687,328, 10,056 to 9,688; smaller 1,751,356 to 1,687,324), `orchids-at-the-foot-of-the-tree.glb` (792,504 and 792,496 bytes as before, other bytes: the file's lowest point 0.025 m higher, its highest 0.02 m), with their rows of the two tables, the two boxes of the dressing, and the bake's counts `stone.litter` (5,162 to 5,313 pieces, 141 to 142 twigs) and `stone.ferns` (25 ferns as before, 246 to 239 fronds; 16 of the 25 stand at another place: a fern is tried until it stands on a stone, and the stones' edges moved). MEASURED: two runs of `048cb7594` write the same bytes in all 88 files; by code the ten files carry the attributes main's carry (COLOR_0, NORMAL, POSITION, TANGENT, TEXCOORD_0), the same materials, and no `_TONE`; bounds moved by at most 0.026 m (the ferns' file 0.171 m, inside the area). Three sets of numbers were drawn as tries first (not kept). MEASURED on the last try (paving and slabs laid, the same pixels): 4.5 of 100 darker than 25; the box under the stones 1.1 of 100 of the region; the slabs' sides mean light 47, 10 of 100 dark. **A fault of frame 3 put right here**: the table's count `stone.tree.lying` said 3 strands of the lying root; the file laid in frame 3 has 2; both tables now say 2 (no test reads it). Not better, and what this costs: two joints at the very front still show the box under the stones, black; the paving is flatter and less broken than before (the lead's note n3047 of Dec 6, 2026 asked for "broken, tilted slabs"; the stepping slabs keep their tilt and breaks); the slabs are 0.06 m thick by the layout's box, where S12 has thick slabs on dark earth; the shade on the stones is the light's and stays. UNKNOWN: how the paving looks from the walk and from the other views; whether the ferns' new places are better or worse. Tests, none changed, each alone: `tsc` clean; `src/scenes/heart/stone.test.ts` 7 of 7; `heart.test.ts` 13 of 13; `crown.test.ts` 8 of 8; `roots.test.ts` 8 of 8; `held.test.ts` 4 of 4; `tests/world/heart-way.test.ts` 4 of 4; `src/scenes/escape/made.test.ts` 9 of 9; `npm run parts -- --check` reads as the lists give it. Triangles of the heart's stone: 547,506 to 548,530; smaller set 172,164 to 172,634 (of 200,000). Hosted bytes, MEASURED by builds on this machine: 360,397,523 after frame 3, 360,431,282 with this (33,759 more; 227,495 fewer than `bd5306b05`).

## The heart shape round, frame 5, a try: the fallen block at the left a broken slab, wider than high and steeper, with seven rings; baked from main's shapes by the named setting (Dec 12, 2026, 8:02 PM MT)

- Laid in `public/models/heart/stone/` (`heart_shape_builder`). By the deputy's note n4793 of Dec 12, 2026 (STATED: "the fallen block at left, as a try, same terms: main's shapes by the named setting, no unlaid tone, tests unchanged, the still on a clean commit with its record, PARTS.json counted by name"). A try for the deputy's look, not a judged round. Why: the lead's reader has "a neat cube with a shallow spiral"; SEEN by the builder at `heart.test` beside S12, unmarked: a square block with a box's pale side and five broad faint rings, where S12 has a broken slab of uneven outline with close rings. What, shapes only, the script as it is (`stone-shapes.json`, `fallenBlock`, its `shapeFrame5Note`; bake branch `agent/heart-shape-bake` at `8e93aa28c3f47cdec692b1b31bf8cd09c4c37ef9`; the named setting `leftOutOfThisBake` as in frames 3 and 4, so no unlaid tone and the leaves as main's were made; the hall's script `pipeline/blender/roots/build.py` is not touched, sha256 `112448588c8aa2d4...` as before): `block.halfM` 0.47, 0.37, 0.075 (0.42, 0.38, 0.12), `leanDeg` 42 (52), `rollDeg` 24 (17); `cornerCut01` 0.1 to 0.3 with `cornerPower` 3 (0 to 0.04 with 9), `chip01` 0.09 with `chipTurns` 4.5 (0.035 with 3.5), `chops.others01` 0.25 to 0.4 and the lower left corner 0.5 (0.06 to 0.2; as drawn); `edgeM` 0.045 with `edgePower` 5 (0.006 with 24), `back01` 0.88 (0.985), `sunkM` 0.07 (0.02); `rings` 7 at `pitchM` 0.056 with `groove01` 0.18 to 0.82 (5 at 0.07 with 0.3 to 0.7), `deepM` 0.06 as before, `cellM` 0.01 (0.011); `masks.shut01` 0.9, `grooveMoss01` 0.75, `edgeMoss01` 0.8, `sideMoss01` 1 (0.6, 0.6, 0.5, 0.5); the rubble stone at the right `halfM` 0.19, 0.13, 0.06 and `leanDeg` 84 (0.17, 0.14, 0.11 and 70). The block's place (`block.at`) stays, so the two ferns beside it stay; no solid of the layout, no walk box and no camera is touched; the build's own guards (off the walker's way by `offWayM`, clear of the idol's boxes) pass. One file in both sets is laid, two files: `fallen-block-carved-with-ripple-rings-before-the-passage-wall.glb` (474,200 to 605,620 bytes, 11,646 to 15,190 triangles, sha256 `9a031ddfda0c...`; smaller set 75,936 to 76,716, 1,326 to 1,344, `598556a91c0d...`), with its rows of the two tables, its box of the dressing and the bake's count `stone.fallenBlock` (rings 5 to 7, points 5,829 to 7,601). MEASURED: two runs of `8e93aa28c` write the same bytes in all 88 files (the sum of the list of sums `7c85a3bddd02...`); of the 86 made files only these two differ from the clone's, the trunk and the root flare apart (the trunk branch's work, not laid, as before); by code the two files carry the attributes main's carry (COLOR_0, NORMAL, POSITION, TANGENT, TEXCOORD_0), the same material (`ripple-ring-carved-stone`) and no `_TONE`. MEASURED in the files (`tools/outline.py` of the report branch; the slab seen square on to its face): it fills 0.877 of the least rectangle about its outline (0.941 before; a rectangle is 1), its face 0.92 by 0.71 m (0.84 by 0.75). MEASURED by rays from the judged camera through the made files, nothing drawn: the block is the first thing seen in 3.21 of 100 of the frame, x 155 to 491, y 531 to 719 (5.07 of 100, x 145 to 501, y 490 to 719, before); the altar's 19,757 pixels and the thick root's 6,753 are the same; no pixel changes its file but where the block was or is. MEASURED in the drawn pixels of the last try (the same bytes as laid): the block's light 65 of 255 in the mean, its tenth darkest 42 and its tenth lightest 83 (71, 54 and 87 before): the grooves are darker, the ribs about as light. Four other sets of numbers were drawn as tries first (not kept). Not better, and what this costs: the block is smaller in the frame than before and smaller than S12's (BELIEVED, by eye); the fern before it hides its lower left as before; its side at the lower right still shows as a pale rim; the grain on its face is the look's row and stays; the light on it is the light builder's and stays. UNKNOWN: how the block looks from the walk and from the other views; whether a reader now reads a broken carved slab. Tests, none changed, each alone: `tsc` clean; `src/scenes/heart/stone.test.ts` 7 of 7; `heart.test.ts` 13 of 13; `crown.test.ts` 8 of 8; `roots.test.ts` 8 of 8; `held.test.ts` 4 of 4; `tests/world/heart-way.test.ts` 4 of 4; `src/scenes/escape/made.test.ts` 9 of 9; `npm run parts -- --check` reads as the lists give it (`parts/PARTS.json` by name: 0 added, 0 removed, 42 changed since frame 4; 44 since `bd5306b05`). Triangles of the heart's stone: 548,530 to 552,074; smaller set 172,634 to 172,652 (of 200,000). Hosted bytes, MEASURED by builds on this machine: 360,431,282 after frame 4, 360,516,068 with this (84,786 more; 142,709 fewer than `bd5306b05`).

## The heart shape round, frame 6, a try: the pier and the slab at the left (Dec 12, 2026, 8:27 PM MT)

- The heart shape round, frame 6, a try: the fluted pier at the left of whole courses with five broad channels, and the slab at the left edge mossed with four rings short of the core; baked from main's shapes by the named setting (`heart_shape_builder`). By the deputy's note n4796 of Dec 12, 2026 (STATED: "yes, the slab at the left edge and the pier behind it, as frame 6, a try, same terms: main's shapes by the named setting, no unlaid tone, places kept, tests unchanged, the still on a clean commit with its record, PARTS.json by name"). A try for the deputy's look, not a judged round. Why: the lead's reader has at the left "a huge pale tan stack" where the approved picture has a dark mossy block before a pier; SEEN by the builder at `heart.test` in frame 5 beside S12, unmarked: black gaps between the pier's courses, a top like torn paper, channels hardly seen; the slab at the left edge a flat pale board with one ring cut through in black steps. What, shapes only, the script as it is (`stone-shapes.json`, the rules `^Fluted pier` and `^Fallen slab`, each with its `shapeFrame6Note`; bake branch `agent/heart-shape-bake` at `26aed3d7b2a661aaa23a20f3165f6a97b1374fe7`; the named setting `leftOutOfThisBake` as in frames 3 to 5, so no unlaid tone and the leaves as main's were made; the hall's script `pipeline/blender/roots/build.py` is not touched, sha256 `112448588c8aa2d4...` as before). The pier: `chipM` 0.05 (the stone's 0.07), `brokenShare01` 0 (0.3), `leanM` 0.006 (the stone's 0.02), its own `stoneMasks` (`faceLow01` 0.8, `faceUp01` 0.9, `jointHigh01` 0.6, `wallLowWet01` 0.9); `brokenTop.deepM` 0.45 (0.7), `rough01` 0.1 (0.25), `cellM` 0.45 (0.3); `flutes.count` 5 (4), `deepM` 0.045 (0.07), `marginM` 0.07 (0.09), `groove01` 0.34 to 0.66 (0.62 to 0.74), `moss01` 0.8 (0.5), `shut01` 0.8 (0.9), `worn01` 0.35 (0.55). The slab: `rings` 4 at `pitchM` 0.12 (5 at 0.095), `deepM` 0.034 (0.045), `moss01` 0.9 (0.6), `groove01` 0.3 to 0.7 (0.45 to 0.85); `edgeM` 0.05 to 0.09 (0.03 to 0.07), `chipShare01` 0.6, `chipM` 0.04, `brokenShare01` 0, its own `stoneMasks` (`faceLow01` 0.9, `faceUp01` 0.9, `jointHigh01` 0.6, `wallLowWet01` 0.9, `floorWet01` 0.1, `poolTimes` 0.5). Both keep their layout boxes; no layout solid and no walk box is changed. Laid by `tools/lay-shape.py` of the report branch: `fluted-pier-near-left.glb` (315,280 to 368,000 B, 8,290 to 9,732 triangles, sha256 `4e6ccc3eaa26...`; smaller set 264,616 to 317,516, 6,866 to 8,300, `8eeff7c963bc...`) and `fallen-slab-carved-with-ripple-rings-near-left.glb` (271,660 to 271,664 B, 7,420 triangles as before, `5bcf6a5b18db...`; smaller set 83,876 B and 2,126 triangles as before, `e2aeff89d4a7...`), with their rows of the two tables. MEASURED: two runs of `26aed3d7b` write the same bytes in all 88 files (the sum of the list of sums `b4f8324f246a...`); of the 86 made files only these two in each set differ from the clone's, the trunk and the root flare apart (the trunk branch's work, not laid, as before); by code the four files carry the attributes main's carry (COLOR_0, NORMAL, POSITION, TANGENT, TEXCOORD_0), the same material (`ripple-ring-carved-stone`) and no `_TONE`. MEASURED by rays from the judged camera through the made files, nothing drawn: the pier is the first thing seen in 7.21 of 100 of the frame, x 67 to 252, y 100 to 539 (7.07, x 68 to 253, before); the slab in 3.70 of 100, x 0 to 133, y 420 to 710 (3.65, x 0 to 132, y 421 to 710); 2,592 pixels change their first file, all within x 0 to 253, y 100 to 706. MEASURED in the tries (four sets of numbers drawn first, not kept): with `flutes.deepM` 0.095 and with 0.05 the channels stood through to the black core behind the stones (`stone.backM` 0.06) as black bars or a black slot; a broken edge on the slab (`brokenM` 0.3) showed the core as a black box behind the break; the slab's ring at `deepM` 0.045 did the same in steps. The laid numbers stay short of the core. Not better, and what this costs: the channels are shallow (0.045 m) because the core lies 0.06 m behind the face: S12's are deep and dark, ours are soft bands (BELIEVED, by eye); the rings' net is the set's (`tiers.film.ringCellM`), shared with the walls' rings and left alone, so the slab's rule cannot make it finer; the pier's lowest third stands in lit air (the light builder's) and stays pale; the grain is the look's row and stays. UNKNOWN: how either looks from the walk and from the other views; whether a reader now reads a dark mossy block before a pier. Tests, none changed, each alone: `tsc` clean; `src/scenes/heart/stone.test.ts` 7 of 7; `heart.test.ts` 13 of 13; `crown.test.ts` 8 of 8; `roots.test.ts` 8 of 8; `held.test.ts` 4 of 4; `tests/world/heart-way.test.ts` 4 of 4; `src/scenes/escape/made.test.ts` 9 of 9; `npm run parts -- --check` reads as the lists give it. Triangles of the heart's stone: 552,074 to 553,516; smaller set 172,652 to 174,086 (of 200,000). Hosted bytes, MEASURED by builds on this machine: 360,516,068 after frame 5, 360,564,477 with this (48,409 more; 94,300 fewer than `bd5306b05`).
