# The built body of the alligator: how it is made again

Written Dec 3, 2026, 10:24 AM MT, by `creatures_builder`; brought to the take with its UVs in tiles at 12:07 PM MT. `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe."

## Where the script lies

The script imports `bpy`, so it is not on this branch. It lies on the branch `agent/creatures-bake`, which is never merged into `main`:

- branch `agent/creatures-bake`, commit `07a5c8d` (committed Dec 3, 2026, 11:04 AM MT): the take whose UVs count in tiles of the hide's sheets, which the lead's word of Dec 3, 2026, 10:50 AM MT put in the place of the take chosen at 10:04 AM MT (`12b8d03` of the same branch)
- `pipeline/blender/alligator/build.py`: the script
- `pipeline/blender/alligator/proportions.json`: every shape number the script uses, each the build's starting number
- `pipeline/blender/alligator/sheet.json`: the outline of the back, measured on the sheet by `pipeline/blender/alligator/measure.py` (no `bpy`)
- `pipeline/blender/alligator/record.py` (no `bpy`), at commit `470ccc2` of the same branch: writes the record of the skeleton that the page reads, the legs' bones with it

## What it reads

`config/showcase.json` (the unit, the path of the layout, `creatures.alligator`) and `world/layout.json` (the solid of the alligator and the height of the water at its line). `measure.py` reads one picture, the sheet of the unit that `keys` names (`T-F`), unmarked, for the outline of the back as shares of the length. The script itself reads no generated picture; the size of one tile of the hide's sheets, which the UVs count in (`proportions.json`, `uv.tileM`), is the one `pipeline/generated/alligator/sheets.py` says in `src/creatures/alligator/sheets.json`. The shares of the shape that are not measured were set by eye beside that sheet and stand in `proportions.json`, each said to be so.

## The command

Blender 4.5.17 LTS for Linux (`blender-4.5.17-linux-x64.tar.xz`, sha256 `b7d09d1aa7c346fed1e56390e815dbf1589d47324734fbad9e2007fe75ca0b8d`, from https://mirrors.ocf.berkeley.edu/blender/release/Blender4.5/), unpacked under `.tools/`. On the bake branch at `07a5c8d` (`record.py` is taken as at `470ccc2`, where it writes the legs' bones too; it reads what the build wrote and runs no Blender):

```
.tools/blender-4.5.17-linux-x64/blender -b --python pipeline/blender/alligator/build.py -- --out <folder>
python3 pipeline/blender/alligator/record.py <folder>
```

`--render <png> --view sheet` or `--view meeting` adds a plain render of the shape, for a working look only; with `--sheet <colour.png> --relief <height.png>` the render wears the hide's sheets, repeating by the UVs. The file here is one take of that commit, copied as it was written. Two runs wrote the same bytes (MEASURED, Dec 3, 2026, 11:04 AM MT).

## What it writes

- `alligator.glb` (binary glTF 2.0, no packing, no map inside), which lies here as `public/models/alligator/alligator.glb`: 830,904 bytes, sha256 `43b3456400f523422a6001b22c5e569a373a1b2fd6948d3bfc87febe5110d273`; 10,153 points, 18,134 triangles. One mesh, `alligator`, of one material, `alligator-hide`, with positions, normals, one set of UVs and tangents, and no vertex colour, hung on one skeleton, `alligator-skeleton`, of 21 bones: the spine and tail as one chain of 8 from the nose to the tip of the tail (`head`, `trunk-1` to `trunk-3`, `tail-1` to `tail-4`), the `jaw` on the head, and three bones a leg (`leg-front-left-upper`, `-lower`, `-foot` and so on). The frame is the layout's: metres, +y up, the nose toward -z, the origin at the middle of the solid. No action is inside: the bones are set by the build's code at every tick (`src/creatures/alligator/skin.ts`).
- `alligator.skeleton.json`: every bone with its ends and its rest, and the script's own proof of the rest pose afloat (which points lie over the water of the layout, by kind). It stays on the machine of the bake.
- `alligator.body.json`, by `record.py`: what `src/creatures/alligator/body.json` holds, with the folder `under` and a note added.

## The sheets it wears

The UVs count in tiles (`src/world/maps.ts` of the look: every sheet tiles, and the mesh's `TEXCOORD_0` counts in tiles). One tile is 0.1611 m along the animal and 0.1781 m round it. Round the body the sheet counts by the metre along the skin, from the middle of the back down both sides alike, so that the two sides meet on the belly with no seam; the lower jaw counts by its own rings, a leg has a whole count of tiles round it, a toe counts by its own length and girth. The three sheets, `alligator-hide.colour.png`, `alligator-hide.normal.png` and `alligator-hide.height.png`, lie beside the file and are listed in the folder's table, `models.json`, under `maps` by the material's name; they are made out of a generated picture by `pipeline/generated/alligator/sheets.py` (its recipe: `pipeline/generated/alligator/RECIPE.md`).

MEASURED by the bake script, the share of the area on which a tile is drawn out more than 2 times as long as wide: the skin 0.142 (none of it on the tail; the most, 0.298, in the third tenth of the length, at the folds of the neck), the legs 0.230, the lower jaw 0.474, the scutes 0.621 (their steep sides), the eyes 0.573 (their undersides).

## What this file is not

A working shape with a skeleton. It is not yet the alligator of its sheet (the lead, Dec 3, 2026, 10:50 AM MT: the legs, the plates, a fuller trunk and a broader head, a larger eye and deeper folds are still to come). Known faults of this take: the teeth and the eyes have no material of their own and wear the hide; the body passes its solid of `world/layout.json` by 0.557 m to a side with its legs spread at the file's rest, and by 0.098 m downward (MEASURED by the script); the rig sets the spine's bones and, while the animal glides, lays the four legs back along the flanks, each bone of a leg along the bone it hangs on (the lead's word of Dec 3, 2026, 11:58 AM MT: with the legs at the file's rest the skin met the walker's body at the pass); so laid the skin passes the solid by 0.097 m to a side (MEASURED off the repo by a script of numbers) and creases at the shoulder and the hip, under the water; the jaw stays at the file's rest. The rows of `src/creatures/alligator/parts.json` read `stand-in`.
