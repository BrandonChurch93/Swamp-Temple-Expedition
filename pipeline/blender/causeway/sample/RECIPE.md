# The sample causeway head: how each made file is made again

One causeway head (`Near left head (wrapped in roots)` of `world/layout.json`, unit `causeway`), sculpted by Blender script from its sheet, the key `T-G` of `config/showcase.json`. `kit/03-METHOD.md`, Hero things; `kit/06-ASSETS.md`, Built assets, Recipes.

## The files this covers

| File | What it is | Bytes | sha256 |
|---|---|---|---|
| `public/models/causeway/head-wrapped-in-roots.glb` | the model the site ships for the tier `film`: the stone and the roots (with the trunk) as two meshes, each with its own tangent normal map inside (WebP, 2048 px a side, OpenGL, green up), one UV set, tangents, vertex colour (red moss, green wet, blue how open a point lies) | 9814036 | `06613dcb172e7b68213a6ab0c1c915e1027be413514bc5a31c2015a1a7b79d24` |
| `public/models/causeway/head-wrapped-in-roots.rough.glb` | the same head for the tier `rough`, lighter, by the same script from the same sculpt: 19624 triangles (the config allows 20000), maps 1024 px a side | 2063396 | `a49012e6b2c0a21001b65cfd6b932323f8af8bd4747e9e8c41ca52178488368a` |
| `public/models/causeway/head-wrapped-in-roots.preview.glb` | the same head for the tier `preview`, lighter, by the same script from the same sculpt: 59626 triangles (the config allows 60000), maps 2048 px a side | 5925264 | `13d5b875737988eba5cbdde0c45d388f24c4111bd2be1f9af76b29560848d017` |
| `pipeline/blender/causeway/sample/maps/head-wrapped-in-roots.height.png` | the stone's height map of the tier `film`, 2048 px, 16 bit grey: beside the scripts, not shipped, read by nothing today (the lead's word of Dec 3, 2026, 3:50 PM MT: it stays beside the recipe) | 3337900 | `e0cc944aeb23125b46603230be1ce3077a947f320e44392d06f796d53ccb4c45` |
| `src/scenes/causeway/sample/model.json` | the table of the made models, a record a tier, written by the bake and joined by `join_records.py`, read by the scene's code and its test | 2806 | `c1a6bf0d2d7a40d61d6f04ceb77d19e1db84eaaf7720a70bc8493431567940a8` |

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
.tools/blender-4.5.17-linux-x64/blender -b --python ../ste-bake/pipeline/blender/causeway/sample/sculpt_head.py -- --repo "$PWD" --out out/work/hero/looks --name head.v67.film --fine --roots --export --tier film --record out/work/hero/looks/head.v67.film.model.json
cp out/work/hero/looks/head.v67.film.glb public/models/causeway/head-wrapped-in-roots.glb
.tools/blender-4.5.17-linux-x64/blender -b --python ../ste-bake/pipeline/blender/causeway/sample/sculpt_head.py -- --repo "$PWD" --out out/work/hero/looks --name head.v67.rough --fine --roots --export --tier rough --record out/work/hero/looks/head.v67.rough.model.json
cp out/work/hero/looks/head.v67.rough.glb public/models/causeway/head-wrapped-in-roots.rough.glb
.tools/blender-4.5.17-linux-x64/blender -b --python ../ste-bake/pipeline/blender/causeway/sample/sculpt_head.py -- --repo "$PWD" --out out/work/hero/looks --name head.v67.preview --fine --roots --export --tier preview --record out/work/hero/looks/head.v67.preview.model.json
cp out/work/hero/looks/head.v67.preview.glb public/models/causeway/head-wrapped-in-roots.preview.glb
cp out/work/hero/looks/head.v67.film.height.png pipeline/blender/causeway/sample/maps/head-wrapped-in-roots.height.png
python3 pipeline/blender/causeway/sample/join_records.py out/work/hero/looks/head.v67.film.model.json out/work/hero/looks/head.v67.rough.model.json out/work/hero/looks/head.v67.preview.model.json
```

The tier's name, the file's name, the triangles of a lighter tier and the side of the maps are read from `units.causeway.build.sampleHead` of the config; the working looks under `looks/` were drawn in the run of the tier `film` (`--looks front,threequarter,walker,whole`).

The fine form is cut at 0.007 m a cell; at the tier `film` the stone ships as 89999 triangles, the roots as 52626.
At the tier `rough` the stone ships as 12585 triangles, the roots as 7039.
At the tier `preview` the stone ships as 37761 triangles, the roots as 21865.

## Takes, and why this one is kept

Each run of the script is a take; this is run `head.v67`. It is kept because it is the newest: each earlier run was looked at beside the sheet, unmarked, and its differences were mended in the script or in the numbers. The looks under `looks/` are working looks at shapes from Blender, never the world's own frame.

Ten takes were looked at and not kept, and none was shipped: run `head.v43` (the roots tapering harder to the foot: the thick root down the temple became two thin ones and a net of thin roots lay over the face again), run `head.v48` (one fork a root at most: the seed then laid the roots anew, and more thin roots crossed the face than in `head.v47`), run `head.v52` (the buttresses under the trunk as fins: they read as flat-cut stubs), run `head.v57` (deeper bark on 64000 triangles of wood: the file came out at 10,760,776 bytes, over the size the site may ship), run `head.v59` (the broader block with more air round the field: the bake then took the field's top for the head's height and the band lost half its high moss; mended on the bake branch in `0cfe98b`), run `head.v60` (the same numbers with that mend: the outline three quarters on was 0.797 of the height against the sheet's 0.851), run `head.v61` (a squarer and deeper block: its back stood 0.11 m past the layout's box and past the plinth's edge), run `head.v62`, stopped before its end (in v59 to v62 the ears, which were set to the side of the layout's box, lay buried in the broader block; mended on the bake branch for `head.v63`), run `head.v64` (the first take of the deeper carving and of the sure fork: the flap behind the ear stood 0.028 m proud and brought the stone's side to the plinth's edge, two roots left the trunk at the same 55 degrees and fused into one broad strap down the temple, a chance fork's joint still stood under the band, and the file was 10,019,192 bytes) and run `head.v65` (the second root 6 degrees further round: the two made a loop over the band and joined in a knot under it).

## Whether a second run gives the same bytes

UNKNOWN: the same script, numbers and seed give the same form, but a second run has not been compared byte for byte with the first. The test beside the scene's code holds the shipped file to the sha256 above.

## The date

Dec 3, 2026, 4:19 PM MT, by the clock of the machine that baked it.
