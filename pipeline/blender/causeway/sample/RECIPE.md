# The sample causeway head: how each made file is made again

One causeway head (`Near left head (wrapped in roots)` of `world/layout.json`, unit `causeway`), sculpted by Blender script from its sheet, the key `T-G` of `config/showcase.json`. `kit/03-METHOD.md`, Hero things; `kit/06-ASSETS.md`, Built assets, Recipes.

## The files this covers

| File | What it is | Bytes | sha256 |
|---|---|---|---|
| `public/models/causeway/head-wrapped-in-roots.glb` | the model the site ships: the stone and the roots (with the trunk) as two meshes, each with its own tangent normal map inside (WebP, 2048 px for the stone's marks and 2048 px for the roots' bark, OpenGL, green up), one UV set, tangents, vertex colour (red moss, green wet, blue how open a point lies) | 9892624 | `c641740a48cf50b215d701aa36d6b4bd5a46c9a6bb53f582d3dc36673b826174` |
| `pipeline/blender/causeway/sample/maps/head-wrapped-in-roots.height.png` | the stone's height map, 2048 px, 16 bit grey: beside the scripts, not shipped, read by nothing today | 3281378 | `8afa5616a5401c4252b48c0b3b07081dc581127334afd1bfe9bf5a87ea245fb4` |
| `src/scenes/causeway/sample/model.json` | the table of the made model, written by the bake, read by the scene's code and its test | 925 | `c22b9e76bc56a8a11a155f73795ff16b2bde16979358f33d6c288864f279dada` |

## The tool

Blender 4.5.17 LTS for Linux, headless, unpacked under `.tools/` (git ignores it), fetched from https://mirrors.ocf.berkeley.edu/blender/release/Blender4.5/ with the sha256 list of the same folder; the archive's sha256 was checked against that list. No add-on, no picture-to-model service, no paid call, no generated picture.

## The scripts

The scripts import Blender's module, so they are not on this branch. They live on the branch `agent/hero-bake`, which is never merged into `main`, at the commit `3a69acb`, under `pipeline/blender/causeway/sample/`: `sculpt_head.py` (the run), `form.py` (the stone as a field of distances: the block, the band, the face cut in planes, the ears, the joints, the wear), `roots.py` (the trunk on the crown and the roots as one field of distances: each root begins on the trunk and is laid by the seed down over the stone, out over the plinth, down its side and on over the platform, where it goes in; they taper, fork, fuse where they meet and lie flattened on what they grip; kept off one eye, the nose and the mouth), `bake.py` (the lighter copies, their UV, the stone's normal and height maps baked from the fine form, the bark's normal map baked from the full roots, the vertex colour, the `.glb`).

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
.tools/blender-4.5.17-linux-x64/blender -b --python ../ste-bake/pipeline/blender/causeway/sample/sculpt_head.py -- --repo "$PWD" --out out/work/hero/looks --name head.v63 --fine --roots --export --record out/work/hero/looks/head.v63.model.json
cp out/work/hero/looks/head.v63.glb public/models/causeway/head-wrapped-in-roots.glb
cp out/work/hero/looks/head.v63.height.png pipeline/blender/causeway/sample/maps/head-wrapped-in-roots.height.png
cp out/work/hero/looks/head.v63.model.json src/scenes/causeway/sample/model.json
```

The fine form is cut at 0.007 m a cell; the stone ships as 90000 triangles, the roots as 55460.

## Takes, and why this one is kept

Each run of the script is a take; this is run `head.v63`. It is kept because it is the newest: each earlier run was looked at beside the sheet, unmarked, and its differences were mended in the script or in the numbers. The looks under `looks/` are working looks at shapes from Blender, never the world's own frame.

Eight takes were looked at and not kept, and none was shipped: run `head.v43` (the roots tapering harder to the foot: the thick root down the temple became two thin ones and a net of thin roots lay over the face again), run `head.v48` (one fork a root at most: the seed then laid the roots anew, and more thin roots crossed the face than in `head.v47`), run `head.v52` (the buttresses under the trunk as fins: they read as flat-cut stubs), run `head.v57` (deeper bark on 64000 triangles of wood: the file came out at 10,760,776 bytes, over the size the site may ship), run `head.v59` (the broader block with more air round the field: the bake then took the field's top for the head's height and the band lost half its high moss; mended on the bake branch in `0cfe98b`), run `head.v60` (the same numbers with that mend: the outline three quarters on was 0.797 of the height against the sheet's 0.851), run `head.v61` (a squarer and deeper block: its back stood 0.11 m past the layout's box and past the plinth's edge) and run `head.v62`, stopped before its end (in v59 to v62 the ears, which were set to the side of the layout's box, lay buried in the broader block; mended on the bake branch for `head.v63`).

## Whether a second run gives the same bytes

UNKNOWN: the same script, numbers and seed give the same form, but a second run has not been compared byte for byte with the first. The test beside the scene's code holds the shipped file to the sha256 above.

## The date

Dec 3, 2026, 3:28 PM MT, by the clock of the machine that baked it.
