# The built dressing of the temple front: how it is made again

Written Dec 3, 2026, 5:25 PM MT, by `scenes_near_builder`. `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe."

## What it is

The lead's ruling of Dec 3, 2026, 4:52 PM MT (note n1700, point 2): "Roots over the top, hanging moss from bare limbs, more trunks in the fog and the far canopy move no point and no solid of the layout: they are dressing of the gate's unit, built by script as the boardwalk's is, and judged in boardwalk.look beside LOOK, its far end, side by side and unmarked." The roof tree's foot and fork are not built here: they are with the manager.

The dressing stands for no thing of `world/layout.json`. It is drawn (`src/scenes/gate/draw.ts`) and it is no floor and no solid: it stops nobody.

## Where the script lies

The script imports `bpy`, so it is not on this branch. It lies on the branch `agent/scenes-near-bake`, which is never merged into `main`:

- branch `agent/scenes-near-bake`, commit `65d0dec`
- `far-canopy.glb` alone is of a later commit of the same branch, `677feee` (Dec 3, 2026, 6:44 PM MT; take 5 of the canopy, the lead's ruling of 6:55 PM MT, note n1850, point 3). That script bakes the roof tree too, which is not on this branch; the five other files here are those of `65d0dec`.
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
- `hanging-moss.glb`: part `gate.hanging-moss`, 4,528 triangles, 345,728 bytes, sha256 `11afbd2d175df4f9cce2b2181f090b92b52720bb16d3275c44d6ab58577ee13f`; it wears `hanging-moss`.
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

## What these files are not

They are shapes. The surfaces, the light, the fog and the water are `look_builder`'s (`src/world/`). The roof tree itself, its foot and its fork, is still the layout's grey box.
