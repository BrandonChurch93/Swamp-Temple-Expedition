# The sample causeway head: how each made file is made again

One causeway head (`Near left head (wrapped in roots)` of `world/layout.json`, unit `causeway`), sculpted by Blender script from its sheet, the key `T-G` of `config/showcase.json`. `kit/03-METHOD.md`, Hero things; `kit/06-ASSETS.md`, Built assets, Recipes.

## The files this covers

| File | What it is | Bytes | sha256 |
|---|---|---|---|
| `public/models/causeway/head-wrapped-in-roots.glb` | the model the site ships: the stone and the roots (with the trunk) as two meshes, each with its own tangent normal map inside (WebP, 2048 px for the stone's marks and 2048 px for the roots' bark, OpenGL, green up), one UV set, tangents, vertex colour (red moss, green wet, blue how open a point lies) | 9361344 | `fdb204e11674f5c316071fc51ed57935c09c4ebafceab1d65aeeba703f9c18f5` |
| `pipeline/blender/causeway/sample/maps/head-wrapped-in-roots.height.png` | the stone's height map, 2048 px, 16 bit grey: beside the scripts, not shipped, read by nothing today | 3101868 | `293bbfe2468e883591e58b3c333922afb48657a5b89465460eedbeb2c8535455` |
| `src/scenes/causeway/sample/model.json` | the table of the made model, written by the bake, read by the scene's code and its test | 924 | `c31be7dc00345a456ef20b5ccd7b3f6629288538a0f690f3c516035b56d89764` |

## The tool

Blender 4.5.17 LTS for Linux, headless, unpacked under `.tools/` (git ignores it), fetched from https://mirrors.ocf.berkeley.edu/blender/release/Blender4.5/ with the sha256 list of the same folder; the archive's sha256 was checked against that list. No add-on, no picture-to-model service, no paid call, no generated picture.

## The scripts

The scripts import Blender's module, so they are not on this branch. They live on the branch `agent/hero-bake`, which is never merged into `main`, at the commit `fff6947`, under `pipeline/blender/causeway/sample/`: `sculpt_head.py` (the run), `form.py` (the stone as a field of distances: the block, the band, the face cut in planes, the ears, the joints, the wear), `roots.py` (the trunk on the crown and the roots as one field of distances: each root begins on the trunk and is laid by the seed down over the stone, out over the plinth, down its side and on over the platform, where it goes in; they taper, fork, fuse where they meet and lie flattened on what they grip; kept off one eye, the nose and the mouth), `bake.py` (the lighter copies, their UV, the stone's normal and height maps baked from the fine form, the bark's normal map baked from the full roots, the vertex colour, the `.glb`).

## The inputs

- `pipeline/blender/causeway/sample/head.json` (this branch): every number of the shape, each with its name and its note; the rows measured on the sheet (`measured`), written by `measure_sheet.py` from the sheet's pixels; the material names; the model's path.
- The sheet, key `T-G`: read by `measure_sheet.py` (the rows) and by `measure_root_colour.py` (the median colour of a window on a thick root and of one on the bare stone beside it: the stand-by colour of the roots in the file keeps their ratio) only. The bake itself opens no picture.
- `world/layout.json`: the size of `Near left head (wrapped in roots)`, which the stone fills; the solid that carries it (its plinth) and the solid that carries that (the platform), over which the roots run.
- `config/showcase.json`: `seed` (1936 at this bake), which seeds the wear, the chips and the sway of the roots.

## The command

From the root of this branch's tree, with the bake branch checked out beside it as `../ste-bake` (`git worktree add ../ste-bake agent/hero-bake`):

```
python3 pipeline/blender/causeway/sample/measure_sheet.py
python3 pipeline/blender/causeway/sample/measure_root_colour.py
.tools/blender-4.5.17-linux-x64/blender -b --python ../ste-bake/pipeline/blender/causeway/sample/sculpt_head.py -- --repo "$PWD" --out out/work/hero/looks --name head.v47 --fine --roots --export --record out/work/hero/looks/head.v47.model.json
cp out/work/hero/looks/head.v47.glb public/models/causeway/head-wrapped-in-roots.glb
cp out/work/hero/looks/head.v47.height.png pipeline/blender/causeway/sample/maps/head-wrapped-in-roots.height.png
cp out/work/hero/looks/head.v47.model.json src/scenes/causeway/sample/model.json
```

The fine form is cut at 0.007 m a cell; the stone ships as 90000 triangles, the roots as 64000.

## Takes, and why this one is kept

Each run of the script is a take; this is run `head.v47`. It is kept because it is the newest: each earlier run was looked at beside the sheet, unmarked, and its differences were mended in the script or in the numbers. The looks under `looks/` are working looks at shapes from Blender, never the world's own frame.

Two takes were looked at beside the sheet and not kept, and neither was shipped: run `head.v43` (the roots tapering harder to the foot: the thick root down the temple became two thin ones and a net of thin roots lay over the face again) and run `head.v48` (one fork a root at most, `rootForks` first number 1 in place of 2: the seed then lays the roots anew, and more thin roots crossed the face than in `head.v47`). The numbers stand as they made `head.v47`.

## Whether a second run gives the same bytes

UNKNOWN: the same script, numbers and seed give the same form, but a second run has not been compared byte for byte with the first. The test beside the scene's code holds the shipped file to the sha256 above.

## The date

Dec 3, 2026, 12:39 PM MT, by the clock of the machine that baked it.
