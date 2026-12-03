# The sample causeway head: how each made file is made again

One causeway head (`Near left head (wrapped in roots)` of `world/layout.json`, unit `causeway`), sculpted by Blender script from its sheet, the key `T-G` of `config/showcase.json`. `kit/03-METHOD.md`, Hero things; `kit/06-ASSETS.md`, Built assets, Recipes.

## The files this covers

| File | What it is | Bytes | sha256 |
|---|---|---|---|
| `public/models/causeway/head-wrapped-in-roots.glb` | the model the site ships: the stone and the roots as two meshes, the stone's tangent normal map inside (PNG, 2048 px, OpenGL, green up), one UV set, tangents, vertex colour (red moss, green wet, blue how open a point lies) | 5612576 | `f91b3e26d3150e7b5e4fa06111cd384ca2fedd522e00422cdf69dc8274bea322` |
| `pipeline/blender/causeway/sample/maps/head-wrapped-in-roots.height.png` | the stone's height map, 2048 px, 16 bit grey: beside the scripts, not shipped, read by nothing today | 2226675 | `f2fb5768e7cd96a1f6923cc8c72413f87805e65a85533c7c979e4c32695f3298` |
| `src/scenes/causeway/sample/model.json` | the table of the made model, written by the bake, read by the scene's code and its test | 922 | `1cef932b60120672e4721a5ed9f628c1bbe640e9ea68b02ac5fecd9be761f339` |

## The tool

Blender 4.5.17 LTS for Linux, headless, unpacked under `.tools/` (git ignores it), fetched from https://mirrors.ocf.berkeley.edu/blender/release/Blender4.5/ with the sha256 list of the same folder; the archive's sha256 was checked against that list. No add-on, no picture-to-model service, no paid call, no generated picture.

## The scripts

The scripts import Blender's module, so they are not on this branch. They live on the branch `agent/hero-bake`, which is never merged into `main`, at the commit `09a6cda`, under `pipeline/blender/causeway/sample/`: `sculpt_head.py` (the run), `form.py` (the stone as a field of distances: the block, the band, the face cut in planes, the ears, the joints, the wear), `roots.py` (the roots steered over that field: a trunk on the crown, a few thick roots that taper and fork, kept off one eye, the nose and the mouth, out over the plinth at the foot), `bake.py` (the lighter copy, its UV, the normal and height maps baked from the fine form, the vertex colour, the `.glb`).

## The inputs

- `pipeline/blender/causeway/sample/head.json` (this branch): every number of the shape, each with its name and its note; the rows measured on the sheet (`measured`), written by `measure_sheet.py` from the sheet's pixels; the material names; the model's path.
- The sheet, key `T-G`: read by `measure_sheet.py` only. The bake itself opens no picture.
- `world/layout.json`: the size of `Near left head (wrapped in roots)`, which the stone fills.
- `config/showcase.json`: `seed` (1936 at this bake), which seeds the wear, the chips and the sway of the roots.

## The command

From the root of this branch's tree, with the bake branch checked out beside it as `../ste-bake` (`git worktree add ../ste-bake agent/hero-bake`):

```
python3 pipeline/blender/causeway/sample/measure_sheet.py
.tools/blender-4.5.17-linux-x64/blender -b --python ../ste-bake/pipeline/blender/causeway/sample/sculpt_head.py -- --repo "$PWD" --out out/work/hero/looks --name head.v21 --fine --roots --export --record out/work/hero/looks/head.v21.model.json
cp out/work/hero/looks/head.v21.glb public/models/causeway/head-wrapped-in-roots.glb
cp out/work/hero/looks/head.v21.height.png pipeline/blender/causeway/sample/maps/head-wrapped-in-roots.height.png
cp out/work/hero/looks/head.v21.model.json src/scenes/causeway/sample/model.json
```

The fine form is cut at 0.007 m a cell; the stone ships as 90000 triangles, the roots as 32652.

## Takes, and why this one is kept

Each run of the script is a take; this is run `head.v21`. It is kept because it is the newest: each earlier run was looked at beside the sheet, unmarked, and its differences were mended in the script or in the numbers. The looks under `looks/` are working looks at shapes from Blender, never the world's own frame.

## Whether a second run gives the same bytes

UNKNOWN: the same script, numbers and seed give the same form, but a second run has not been compared byte for byte with the first. The test beside the scene's code holds the shipped file to the sha256 above.

## The date

Dec 3, 2026, 9:36 AM MT, by the clock of the machine that baked it.
