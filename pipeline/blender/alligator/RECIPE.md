# The built body of the alligator: how it is made again

Written Dec 3, 2026, 10:24 AM MT, by `creatures_builder`; brought to the take with its UVs in tiles at 12:07 PM MT to the take of `ca76a73` at 3:44 PM MT to the take of `830cca5`, with the hide's tone and wet in the file, at 5:30 PM MT and to the take of `df9f92b0` at 7:34 PM MT. `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe."

## Where the script lies

The script imports `bpy`, so it is not on this branch. It lies on the branch `agent/creatures-bake`, which is never merged into `main`:

- branch `agent/creatures-bake`, commit `df9f92b0` (committed Dec 3, 2026, 7:29 PM MT): the newest take beside the sheet in the round of 6:10 PM MT, handed in on the lead's word of 7:31 PM MT; its points carry the hide's tone and wet as those of `830cca5` did (the lead's ruling of Dec 3, 2026, 4:52 PM MT), written with the body's one material by the flag `--materials one`; it takes the place of the take of `830cca5`
- `pipeline/blender/alligator/build.py`: the script
- `pipeline/blender/alligator/proportions.json`: every shape number the script uses, each the build's starting number
- `pipeline/blender/alligator/sheet.json`: the outline of the back, measured on the sheet by `pipeline/blender/alligator/measure.py` (no `bpy`)
- `pipeline/blender/alligator/record.py` (no `bpy`), as it stands since commit `7599b60` of the same branch: writes the record of the skeleton that the page reads, the legs' bones and what the file says of its hide with it

## What it reads

`config/showcase.json` (the unit, the path of the layout, `creatures.alligator`) and `world/layout.json` (the solid of the alligator and the height of the water at its line). `measure.py` reads one picture, the sheet of the unit that `keys` names (`T-F`), unmarked, for the outline of the back as shares of the length. The script itself reads no generated picture; the size of one tile of the hide's sheets, which the UVs count in (`proportions.json`, `uv.tileM`), is the one `pipeline/generated/alligator/sheets.py` says in `src/creatures/alligator/sheets.json`. The shares of the shape that are not measured were set by eye beside that sheet and stand in `proportions.json`, each said to be so.

## The command

Blender 4.5.17 LTS for Linux (`blender-4.5.17-linux-x64.tar.xz`, sha256 `b7d09d1aa7c346fed1e56390e815dbf1589d47324734fbad9e2007fe75ca0b8d`, from https://mirrors.ocf.berkeley.edu/blender/release/Blender4.5/), unpacked under `.tools/`. On the bake branch at `df9f92b0` (`record.py` stands there as at `7599b60`; it reads what the build wrote and runs no Blender):

```
.tools/blender-4.5.17-linux-x64/blender -b --python pipeline/blender/alligator/build.py -- --out <folder> --materials one --tone on
python3 pipeline/blender/alligator/record.py <folder>
```

`--render <png> --view sheet` or `--view meeting` adds a plain render of the shape, for a working look only; with `--sheet <colour.png> --relief <height.png>` the render wears the hide's sheets, repeating by the UVs. Without `--materials one` the teeth and the eyes are written with working materials of their own (`proportions.json`, `material.own`), which the file here does not carry: the hand-in stays one material until a green head of the look that knows their names (`alligator-teeth`, `alligator-eye`) is on `main`. `--tone on` touches the working render alone, which then shows the tone and the wet of the file's points; the file carries both with or without it. The file here is one take of that commit, copied as it was written.

## What it writes

- `alligator.glb` (binary glTF 2.0, no packing, no map inside), which lies here as `public/models/alligator/alligator.glb`: 1,070,148 bytes, sha256 `884bccba8c5a359b59fcded367753266e28502251c27922fbf1c1cd500e426df`; 11,335 points and 20,224 triangles by the script's count, 11,764 points in the file, where the writer parts a point that two faces see differently. One mesh, `alligator`, of one material, `alligator-hide`, with positions, normals, one set of UVs and tangents, the hide's tone and the look's masks (the next heading), hung on one skeleton, `alligator-skeleton`, of 21 bones: the spine and tail as one chain of 8 from the nose to the tip of the tail (`head`, `trunk-1` to `trunk-3`, `tail-1` to `tail-4`), the `jaw` on the head, and three bones a leg (`leg-front-left-upper`, `-lower`, `-foot` and so on). The frame is the layout's: metres, +y up, the nose toward -z, the origin at the middle of the solid. No action is inside: the bones are set by the build's code at every tick (`src/creatures/alligator/skin.ts`).
- `alligator.skeleton.json`: every bone with its ends and its rest, and the script's own proof of the rest pose afloat (which points lie over the water of the layout, by kind). It stays on the machine of the bake.
- `alligator.body.json`, by `record.py`: what `src/creatures/alligator/body.json` holds, with the folder `under` and a note added.

## The hide in the file's own points

The lead's ruling of Dec 3, 2026, 4:52 PM MT: "the hide's tone goes into the file as one number a point, an attribute of its own beside COLOR_0, made by the bake's script; the look multiplies it onto the sheet. The wet goes into the wet mask of COLOR_0." The name was agreed with `look_builder` the same day (4:57 PM MT): `_TONE`, one float a point, not a share of a whole number, so that it may pass 1; 1 is the sheet as it is, under 1 darker, over 1 lighter. `COLOR_0` is the look's masks and never a colour: red (moss) nought, green the wet, blue (open to the sky) one, and a fourth number that is one; it is held as shares of whole numbers of 16 bits. The numbers that shape both stand in `proportions.json` under `hide`, the builder's starting numbers by eye beside the sheet: near black on the back, paler in bands low on the flank and the tail, pale under the jaw, wet in patches. MEASURED by the script, read back out of the file it wrote: the tone runs from 0.32 to 1.7, the wet from 0 to 0.8, red at most 0, blue at least 1; `src/creatures/alligator/body.json` holds them under `hide`, and `tests/creatures/alligator-model.test.ts` holds the file to them. UNKNOWN: how the tone reads under the look in the page; the look's side stands on `agent/look`, not on `main`, at the time of this hand-in.

## The sheets it wears

The UVs count in tiles (`src/world/maps.ts` of the look: every sheet tiles, and the mesh's `TEXCOORD_0` counts in tiles). In this take one tile is 0.097 m along the animal and 0.107 m round it (`proportions.json`, `uv.tileM`, since `7860c18` of the bake branch: the plates and the scales between them asked for a finer hide), where `sheets.py` says 0.1611 m and 0.1781 m in `src/creatures/alligator/sheets.json` for the sheet's own scales: a scale is drawn at 0.6 of the size the sheet was cut for. Named to the lead as an open point; the sheets are the ones that stood. Round the body the sheet counts by the metre along the skin, from the middle of the back down both sides alike, so that the two sides meet on the belly with no seam; the lower jaw counts by its own rings, a leg has a whole count of tiles round it, a toe counts by its own length and girth. The three sheets, `alligator-hide.colour.png`, `alligator-hide.normal.png` and `alligator-hide.height.png`, lie beside the file and are listed in the folder's table, `models.json`, under `maps` by the material's name; they are made out of a generated picture by `pipeline/generated/alligator/sheets.py` (its recipe: `pipeline/generated/alligator/RECIPE.md`).

MEASURED by the bake script, the share of the area on which a tile is drawn out more than 2 times as long as wide: the skin 0.169 (the most, 0.297, in the third tenth of the length), the legs 0.237, the lower jaw 0.507, the scutes 0.485 (their steep sides), the eyes 0.332 (their undersides).

## What this file is not

A working shape with a skeleton. It is not yet the alligator of its sheet (the lead, Dec 3, 2026, 4:21 PM MT, on the take before: "the flank is still even ribs; the head is a straight wedge and the snout's tip is cut square"; since then the snout's tip, the head, the flank and the tail have had a step each beside the sheet, and the lead has not yet read them). Known faults of this take: the teeth and the eyes have no material of their own and wear the hide; the body passes its solid of `world/layout.json` by 0.649 m to a side with its legs spread at the file's rest, and by 0.126 m downward (MEASURED off the file by a script of numbers); the rig sets the spine's bones and, while the animal glides, lays the four legs back along the flanks, each bone of a leg along the bone it hangs on (the lead's word of Dec 3, 2026, 11:58 AM MT: with the legs at the file's rest the skin met the walker's body at the pass); so laid the skin passes the solid by 0.077 m to a side (MEASURED off the file by a script of numbers) and creases at the shoulder and the hip, under the water; the jaw stays at the file's rest. No word of a row of `src/creatures/alligator/parts.json` is changed by this hand-in: the rows name the commit of the script that made the file, and they read `built` by the lead's ruling of Dec 3, 2026 (his notes of 5:38 and 7:31 PM MT: built by the method, its look not finished).
