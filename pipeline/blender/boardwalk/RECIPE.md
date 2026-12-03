# The built files of the boardwalk: how they are made again

Written Dec 3, 2026, 8:32 AM MT, by `scenes_near_builder`. `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe."

## Where the script lies

The script imports `bpy`, so it is not on this branch (note of the lead, Dec 3, 2026, 7:46 AM MT, step 4). It lies on the branch `agent/scenes-near-bake`, which is never merged into `main`:

- branch `agent/scenes-near-bake`, commit `f224519`
- `pipeline/blender/boardwalk/build.py`: the script
- `pipeline/blender/boardwalk/shapes.json`: every shape number the script uses, each the build's starting number

## What it reads

`config/showcase.json` (the seed, the path of the layout, the views) and `world/layout.json` (the area of the unit, its solids, its heights, the sun on arrival, the solids of the other outside areas for the way of each shaft to the sun). It opens no picture itself. The sheets of the surfaces are made out of generated pictures by `pipeline/generated/boardwalk/sheets.py` on this branch (its own `RECIPE.md` beside it) and handed to the bake as a folder (`--sheets`). Where the shafts land was set by eye beside the two pictures of the unit that `keys` names (`LOOK` and `S02`), and stands in `shapes.json`, section `canopy`.

## The command

Blender 4.5.17 LTS for Linux (`blender-4.5.17-linux-x64.tar.xz`, sha256 `b7d09d1aa7c346fed1e56390e815dbf1589d47324734fbad9e2007fe75ca0b8d`, from https://mirrors.ocf.berkeley.edu/blender/release/Blender4.5/), unpacked under `.tools/`. On the bake branch:

```
python3 pipeline/generated/boardwalk/sheets.py --out <sheets>
.tools/blender-4.5.17-linux-x64/blender -b --python pipeline/blender/boardwalk/build.py -- --out <folder> --maps 1 --sheets <sheets>
```

The first line runs on this branch and needs no Blender; `<sheets>` is a folder git ignores.

`--render <png> --view <a view of the config>` adds a plain render of the shapes at that view's camera, for a working look only. One take was made of each file at this commit; the files here are that take.

MEASURED (Dec 3, 2026, 8:31 AM MT): two runs at `2155f9b`, an earlier commit of the script, on one machine wrote the same bytes for all 27 files (sha256 of each compared). MEASURED (Dec 3, 2026, 9:41 AM MT): two runs at `81368da`, an earlier commit, on one machine wrote the same bytes for 26 of the 27 files; `canopy.glb` differed in 2 bytes of 2,715,460 between the runs. MEASURED (Dec 3, 2026, before 10:28 AM MT), what the two bytes are: one number, the x of the tangent of one corner of the canopy (vertex 42559, at 27.33, 10.19, 58.18), -0.4431 in one file and -0.4432 in the other. The writer of the file rounds a tangent to four places; that corner's tangent lies on the edge between two rounded values, so a change in its last bits shows. Places, normals, UVs, masks and the JSON of the two files are the same bytes. What changes those last bits from run to run is UNKNOWN: MEASURED (10:39 to 10:49 AM MT), 20 more runs of the script as it stood at `81368da` all wrote the first of the two files (6 on one thread, `-t 1`; 6 on all threads; 12 more with the processor loaded, half of them on one thread; 2 with a render), so the second outcome did not come again. MEASURED at `b656c2e`, `56accfb`, `495da8d`, `6f703aa`, `839e430`, `6f58c59`, `7e8699e`, `88bbd83`, `ec14df3`, `c9c512a`, `e9bd1b8` and `f224519`: `canopy.glb` is the same bytes in the seventeen takes kept from 19 to 40 (takes 30, 33, 35 and 38 were not kept) and in four more runs on one thread at `56accfb`, and every `.glb` of such a run was the same bytes as the take of that commit. MEASURED (Dec 3, 2026, 12:16 PM MT): two runs at `6f58c59` wrote the same bytes for all 35 files; MEASURED (12:37 PM MT): two runs at `7e8699e` did the same. MEASURED (12:51 to 12:53 PM MT): of three runs at `88bbd83`, two wrote the same bytes for all 35 files (the first of them is the take that is shipped); the third differed from them in 2 bytes of the 2,297,192 of `near-trunk-right-of-the-break.glb` and in nothing else: one number again, the z of the tangent of one corner (vertex 24633, at 5.07, 6.64, 37.63), 0.8523 in the two and 0.8524 in the one. It is the same kind of change as the canopy's above, in another file, and its cause is as UNKNOWN. MEASURED (1:23 to 1:26 PM MT): three runs of take 34 (two before the commit `ec14df3`, whose only change after them is a note in `shapes.json`, and one at it) wrote the same bytes for all 35 files. MEASURED (1:43 to 1:45 PM MT): three runs of take 36 (before the commit `c9c512a`, which holds the script and the numbers as they ran) wrote the same bytes for all 35 files; 33 of them are the bytes of take 34. MEASURED (1:59 to 2:01 PM MT): take 37 is the same script and numbers at `c9c512a`, run with the second take of the moss sheet (`pipeline/generated/boardwalk/RECIPE.md`); two runs wrote the same bytes for all 35 files, and 32 of them are the bytes of take 36 (`hanging-moss.glb`, `hanging-moss.colour.png` and `models.json` are new). MEASURED (2:15 to 2:18 PM MT): three runs of take 39 (before the commit `e9bd1b8`, which holds the script and the numbers as they ran) wrote the same bytes for all 35 files; 33 of them are the bytes of take 37. MEASURED (2:30 to 2:32 PM MT): two runs of take 40 (before the commit `f224519`, which holds the script and the numbers as they ran) wrote the same bytes for all 35 files; 33 of them are the bytes of take 39. UNKNOWN: the same on another machine.

## What it writes (all in `public/models/boardwalk/`)

- `models.json`: the table. For each file its `part`, its `piece` where a part has more than one, its material names, its triangles and its bytes; for each kind of surface with maps, the two maps, their size, the metres one tile covers and the metres of relief.
- One `.glb` for each part (binary glTF 2.0, no packing, no map inside): in the frame of `world/layout.json`, metres, +y up, standing at its place with no pose. Each mesh carries positions, normals, one set of UVs, tangents and a vertex colour (red: where moss gathers; green: where wet gathers; blue: how open the skin is, 1 in the open and lower in the hollows between the flutes of a trunk's foot, 1 on every other shape), and a material that is a name only.
- The vine curtain is two files of one part: piece `whole` (the curtain hanging) and piece `cut` (the stubs above and the lengths lying on the boards). The `cut` file is in nodes, each with its origin at its pivot: `still` (what does not move), a `hang-NN` for each stub (its origin where it hangs from) and a `fall-NN` for each length under the cut (its origin at its foot). The file holds each node at its rest, so the file drawn whole is the cut curtain come to rest. The table names each node, its rest (`at`) and how it moves (`moves`: a stub's axis, width and turns of swing; a length's place before the cut, where it drops to, and its shares of the time of the fall, which is the config's `units.boardwalk.build.cut.fallSeconds`). `src/scenes/boardwalk/moves.ts` reads that into a pose at a share of the time. A length that fell is the very length that hung, with its leaves. Its stems stand in three girths; the thick ones wear the trunks' bark; a vine carries the red of the moss mask where it meets its trunk; the thin ones carry leaves, small shapes of two faces each with no card and no alpha, which wear `canopy-leaf` until the look names a surface for a vine's leaf. A cut end is torn, not flat, and wears the stem's surface until the look names one for bare wood.
- `canopy.glb`: the leaves over the outside areas, a caster of shadow, and `canopy-gaps.json`: its bounds, and for each shaft where it lands on the water plane, its radius, and the point of the gap it passes; with the script's own check by rays of where the sun reaches.
- Nine sheets, PNG, 8 bits a channel, for `swamp-trunk-bark`, `dock-and-boardwalk-wood` and `leafy-door-vines`: `<material>.colour.png` (sRGB), `<material>.normal.png` (linear, +y up in the map, tangent frame of the mesh) and `<material>.height.png` (linear). Each repeats. They are made out of generated pictures (`pipeline/generated/boardwalk/RECIPE.md`): the colour from the picture, the height and the normal map by script from the colour's brightness. A material that has no such sheet gets a height and a normal map written by rule and by the seed; at this commit none does.
- The fallen branch: bark over a body that is no true round, both ends torn with bare old wood in them (`dock-and-boardwalk-wood`), the stub of a limb, three twigs.

## What these files are not

They are shapes with relief. The surfaces, the light, the fog, the shafts and the water are `look_builder`'s (`src/world/`).

## The fallback, logged

`kit/06-ASSETS.md`, Sizes and formats: "Textures: KTX2 (Basis) where the workspace can make and read it, with PNG or WebP as the fallback, logged." The maps here are PNG, the fallback: no tool that writes KTX2 is installed in the workspace and the kit names none, and the drawer of `src/core/` does not read KTX2 today (the lead's word, Dec 3, 2026, 9:00 AM MT). The models are plain `.glb`, not packed with meshopt or Draco: the drawer does not read those today, and the lead rules on meshopt with the size budget. The row of these files stands in `ASSETS.md`, Built files.
