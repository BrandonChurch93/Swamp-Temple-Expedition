# The sample causeway head: how each made file is made again

One causeway head (`Near left head (wrapped in roots)` of `world/layout.json`, unit `causeway`), sculpted by Blender script from its sheet, the key `T-G` of `config/showcase.json`. `kit/03-METHOD.md`, Hero things; `kit/06-ASSETS.md`, Built assets, Recipes.

## The files this covers

| File | What it is | Bytes | sha256 |
|---|---|---|---|
| `public/models/causeway/head-wrapped-in-roots.glb` | the model the site ships for the tier `film`: the stone and the roots (with the trunk) as two meshes, each with its own tangent normal map inside (WebP, 2048 px a side, OpenGL, green up), one UV set, tangents, vertex colour (red moss, green wet, blue how open a point lies) | 9799292 | `265dbb0a4f3acd743ad17c503d778919b817b11a84fcb845666f21ed2844f32e` |
| `public/models/causeway/head-wrapped-in-roots.rough.glb` | the same head for the tier `rough`, lighter, by the same script from the same sculpt: 19635 triangles (the config allows 20000), maps 1024 px a side | 2058148 | `22a6e7660bad7081ff384749ce253c5bb1a1052ffac4d26c660b9f4d3b1c4f74` |
| `public/models/causeway/head-wrapped-in-roots.preview.glb` | the same head for the tier `preview`, lighter, by the same script from the same sculpt: 59638 triangles (the config allows 60000), maps 2048 px a side | 5946812 | `80a70a8f4efa2c021a71532560de90d7b87754539e7f958a8b4dea5effb9dc86` |
| `pipeline/blender/causeway/sample/maps/head-wrapped-in-roots.height.png` | the stone's height map of the tier `film`, 2048 px, 16 bit grey: beside the scripts, not shipped, read by nothing today (the lead's word of Dec 3, 2026, 3:50 PM MT: it stays beside the recipe) | 3344225 | `51da988e68ca92f27a7a9d31cd054fe2a77c6f79a59baa0a8e1c5f57c94af7ea` |
| `public/models/causeway/models.json` | the table of the made models, a record a tier, written by the bake and joined by `join_records.py`, read by the scene's code and its test | 3005 | `398d4a3ef599f1764b11a4fb139fc7e6c1d7ced26360105b07ebbb684069acdf` |

## The tool

Blender 4.5.17 LTS for Linux, headless, unpacked under `.tools/` (git ignores it), fetched from https://mirrors.ocf.berkeley.edu/blender/release/Blender4.5/ with the sha256 list of the same folder; the archive's sha256 was checked against that list. No add-on, no picture-to-model service, no paid call, no generated picture.

## The scripts

The scripts import Blender's module, so they are not on this branch. They live on the branch `agent/hero-bake`, which is never merged into `main`, at the commit `7ac303c`, under `pipeline/blender/causeway/sample/`: `sculpt_head.py` (the run), `form.py` (the stone as a field of distances: the block, the band, the face cut in planes, the ears, the joints, the wear), `roots.py` (the trunk on the crown and the roots as one field of distances: each root begins on the trunk and is laid by the seed down over the stone, out over the plinth, down its side and on over the platform, where it goes in; they taper, fork, fuse where they meet and lie flattened on what they grip; kept off one eye, the nose and the mouth), `bake.py` (the lighter copies, their UV, the stone's normal and height maps baked from the fine form, the bark's normal map baked from the full roots, the vertex colour, the `.glb`).

## The inputs

- `pipeline/blender/causeway/sample/head.json` (this branch): every number of the shape, each with its name and its note; the rows measured on the sheet (`measured`), written by `measure_sheet.py` from the sheet's pixels; the material names.
- The sheet, key `T-G`: read by `measure_sheet.py` (the rows) and by `measure_root_colour.py` (the median colour of a window on a thick root and of one on the bare stone beside it: the stand-by colour of the roots in the file keeps their ratio) only. The bake itself opens no picture.
- `world/layout.json`: the size of `Near left head (wrapped in roots)`, which the stone fills; the solid that carries it (its plinth) and the solid that carries that (the platform), over which the roots run.
- `config/showcase.json`: `seed` (1936 at this bake), which seeds the wear, the chips and the sway of the roots; `units.causeway.build.sampleHead` (the layout's thing, the file, the triangles of the lighter tiers, the side of the maps at each tier); `tiers` (their names).

## The command

From the root of this branch's tree, with the bake branch checked out beside it as `../ste-bake` (`git worktree add ../ste-bake agent/hero-bake`):

```
python3 pipeline/blender/causeway/sample/measure_sheet.py
python3 pipeline/blender/causeway/sample/measure_root_colour.py
.tools/blender-4.5.17-linux-x64/blender -b --python ../ste-bake/pipeline/blender/causeway/sample/sculpt_head.py -- --repo "$PWD" --out out/work/hero/looks --name head.v68.film --fine --roots --export --tier film --record out/work/hero/looks/head.v68.film.model.json
cp out/work/hero/looks/head.v68.film.glb public/models/causeway/head-wrapped-in-roots.glb
.tools/blender-4.5.17-linux-x64/blender -b --python ../ste-bake/pipeline/blender/causeway/sample/sculpt_head.py -- --repo "$PWD" --out out/work/hero/looks --name head.v68.rough --fine --roots --export --tier rough --record out/work/hero/looks/head.v68.rough.model.json
cp out/work/hero/looks/head.v68.rough.glb public/models/causeway/head-wrapped-in-roots.rough.glb
.tools/blender-4.5.17-linux-x64/blender -b --python ../ste-bake/pipeline/blender/causeway/sample/sculpt_head.py -- --repo "$PWD" --out out/work/hero/looks --name head.v68.preview --fine --roots --export --tier preview --record out/work/hero/looks/head.v68.preview.model.json
cp out/work/hero/looks/head.v68.preview.glb public/models/causeway/head-wrapped-in-roots.preview.glb
cp out/work/hero/looks/head.v68.film.height.png pipeline/blender/causeway/sample/maps/head-wrapped-in-roots.height.png
python3 pipeline/blender/causeway/sample/join_records.py out/work/hero/looks/head.v68.film.model.json out/work/hero/looks/head.v68.rough.model.json out/work/hero/looks/head.v68.preview.model.json
```

The tier's name, the file's name, the triangles of a lighter tier and the side of the maps are read from `units.causeway.build.sampleHead` of the config; the working looks under `looks/` were drawn in the run of the tier `film` (`--looks front,threequarter,walker,whole`).

The fine form is cut at 0.007 m a cell; at the tier `film` the stone ships as 89999 triangles, the roots as 52640.
At the tier `rough` the stone ships as 12585 triangles, the roots as 7050.
At the tier `preview` the stone ships as 37761 triangles, the roots as 21877.

## Takes, and why this one is kept

Each run of the script is a take; this is run `head.v68`. It is kept because it is the newest: each earlier run was looked at beside the sheet, unmarked, and its differences were mended in the script or in the numbers. The looks under `looks/` are working looks at shapes from Blender, never the world's own frame.

Ten takes were looked at and not kept, and none was shipped: run `head.v43` (the roots tapering harder to the foot: the thick root down the temple became two thin ones and a net of thin roots lay over the face again), run `head.v48` (one fork a root at most: the seed then laid the roots anew, and more thin roots crossed the face than in `head.v47`), run `head.v52` (the buttresses under the trunk as fins: they read as flat-cut stubs), run `head.v57` (deeper bark on 64000 triangles of wood: the file came out at 10,760,776 bytes, over the size the site may ship), run `head.v59` (the broader block with more air round the field: the bake then took the field's top for the head's height and the band lost half its high moss; mended on the bake branch in `0cfe98b`), run `head.v60` (the same numbers with that mend: the outline three quarters on was 0.797 of the height against the sheet's 0.851), run `head.v61` (a squarer and deeper block: its back stood 0.11 m past the layout's box and past the plinth's edge), run `head.v62`, stopped before its end (in v59 to v62 the ears, which were set to the side of the layout's box, lay buried in the broader block; mended on the bake branch for `head.v63`), run `head.v64` (the first take of the deeper carving and of the sure fork: the flap behind the ear stood 0.028 m proud and brought the stone's side to the plinth's edge, two roots left the trunk at the same 55 degrees and fused into one broad strap down the temple, a chance fork's joint still stood under the band, and the file was 10,019,192 bytes) and run `head.v65` (the second root 6 degrees further round: the two made a loop over the band and joined in a knot under it).

## Whether a second run gives the same bytes

No. MEASURED once, on Dec 3, 2026: run `head.v66` and the film tier of run `head.v67` came from the same script's sculpt, numbers and seed, and gave the same counts of triangles (89999 and 52626) and the same height map byte for byte, but two model files of different bytes (9812268 and 9814036 bytes; sha256 `0022600fdab59bc101d90de5debef13fe368261268c24be102ac8068e0b778a6` and `06613dcb172e7b68213a6ab0c1c915e1027be413514bc5a31c2015a1a7b79d24`). Where in the file they part is UNKNOWN. So a bake is not made again to prove a file: the table of the made models holds the sha256 of each tier's file, and the test beside the scene's code holds each shipped file to it.

## The date

Dec 3, 2026, 4:41 PM MT, by the clock of the machine that baked it.
