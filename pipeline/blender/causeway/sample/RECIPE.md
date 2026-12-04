# The sample causeway head: how each made file is made again

One causeway head (`Near left head (wrapped in roots)` of `world/layout.json`, unit `causeway`), sculpted by Blender script from its sheet, the key `T-G` of `config/showcase.json`. `kit/03-METHOD.md`, Hero things; `kit/06-ASSETS.md`, Built assets, Recipes.

## The files this covers

| File | What it is | Bytes | sha256 |
|---|---|---|---|
| `public/models/causeway/head-wrapped-in-roots.glb` | the model the site ships for the tier `film`: the stone and the roots (with the trunk) as two meshes, each with its own tangent normal map inside (WebP, 2048 px a side, OpenGL, green up), one UV set, tangents, vertex colour (red moss, green wet, blue how open a point lies); and the ferns as a third mesh of the material `fern`, plain triangles with no map, each leaf with a back of its own, blue less toward a frond's foot | 10358580 | `1e6ad284f149f537551fff04a19f3d3a62130852f68e790b4b42069b8f445489` |
| `public/models/causeway/head-wrapped-in-roots.rough.glb` | the same head for the tier `rough`, lighter, by the same script from the same sculpt: 19768 triangles (the config allows 20000), maps 1024 px a side | 2255872 | `81093559d1c4e53c084242a2eacc14db1a108fd89b84e592f23c2af39958a154` |
| `public/models/causeway/head-wrapped-in-roots.preview.glb` | the same head for the tier `preview`, lighter, by the same script from the same sculpt: 59770 triangles (the config allows 60000), maps 2048 px a side | 6175712 | `407301d6c1f67dedf36ec6a5899e4dba5e1e4e6eca55c6e34b8c9759c514fb4d` |
| `pipeline/blender/causeway/sample/maps/head-wrapped-in-roots.height.png` | the stone's height map of the tier `film`, 2048 px, 16 bit grey: beside the scripts, not shipped, read by nothing today (the lead's word of Dec 3, 2026, 3:50 PM MT: it stays beside the recipe) | 3466974 | `068f5ac1812df18e422c6b3a3a4d8383227200a209c6cc82ba3b2e2f7a6fbf09` |
| `pipeline/blender/causeway/sample/floors.json` | the walk's own ground as the bake of the tier `film` reads it: the floors and the solids the walk makes of the layout, the height of the walker's eyes and the width of his body, one line of text written by `groundText` (`src/scenes/causeway/sample/checks.ts`); a test holds it to what the walk makes today, and the table of the made models names it by its sha256 | 38140 | `889e2e082a07e87ca7bda914ab32cf250385991ce817b25e16528ae4667c3cd5` |
| `public/models/causeway/models.json` | the table of the made models, a record a tier, written by the bake and joined by `join_records.py`, read by the scene's code and its test | 4711 | `a5ba5f0beb501c750c18deb7531e2c5e72a3e42307ab405b063310025d876e58` |

## The tool

Blender 4.5.17 LTS for Linux, headless, unpacked under `.tools/` (git ignores it), fetched from https://mirrors.ocf.berkeley.edu/blender/release/Blender4.5/ with the sha256 list of the same folder; the archive's sha256 was checked against that list. No add-on, no picture-to-model service, no paid call, no generated picture.

## The scripts

The scripts import Blender's module, so they are not on this branch. They live on the branch `agent/hero-bake`, which is never merged into `main`, at the commit `f3a1721a14fc98727c6d4d4e14f8cf14a63e008c`, under `pipeline/blender/causeway/sample/`: `sculpt_head.py` (the run), `form.py` (the stone as a field of distances: the block, the band, the face cut in planes, the ears, the joints, the wear), `roots.py` (the trunk on the crown and the roots as one field of distances: each root begins on the trunk and is laid by the seed down over the stone, out over the plinth, down its side and on over the platform, where it goes in; they taper, fork, fuse where they meet and lie flattened on what they grip; kept off one eye, the nose and the mouth), `bake.py` (the lighter copies, their UV, the stone's normal and height maps baked from the fine form, the bark's normal map baked from the full roots, the vertex colour, the `.glb`), `fern.py` (the ferns: each clump rooted where a line from outside first meets the stone or a root, at the place the data file names; fronds fanned out and hanging, leaflets in pairs; fewer pairs at a lighter tier, counted before the tier's triangles are shared out).

## The inputs

- `pipeline/blender/causeway/sample/head.json` (this branch): every number of the shape, each with its name and its note; the rows measured on the sheet (`measured`), written by `measure_sheet.py` from the sheet's pixels; the material names.
- The sheet, key `T-G`: read by `measure_sheet.py` (the rows) and by `measure_root_colour.py` (the median colour of a window on a thick root and of one on the bare stone beside it: the stand-by colour of the roots in the file keeps their ratio) only. The bake itself opens no picture.
- `pipeline/blender/causeway/sample/floors.json` (this branch): the walk's own ground, read by the bake of the heaviest tier for the eye places (`--floors`).
- `world/layout.json`: the size of `Near left head (wrapped in roots)`, which the stone fills; the solid that carries it (its plinth) and the solid that carries that (the platform), over which the roots run.
- `config/showcase.json`: `seed` (1936 at this bake), which seeds the wear, the chips and the sway of the roots; `units.causeway.build.sampleHead` (the layout's thing, the file, the triangles of the lighter tiers, the side of the maps at each tier); `tiers` (their names).

## The command

From the root of this branch's tree, with the bake branch checked out beside it as `../ste-bake` (`git worktree add ../ste-bake agent/hero-bake`):

```
python3 pipeline/blender/causeway/sample/measure_sheet.py
python3 pipeline/blender/causeway/sample/measure_root_colour.py
.tools/blender-4.5.17-linux-x64/blender -b --python ../ste-bake/pipeline/blender/causeway/sample/sculpt_head.py -- --repo "$PWD" --out out/work/hero/looks --name head.v88.film --fine --roots --export --tier film --floors pipeline/blender/causeway/sample/floors.json --record out/work/hero/looks/head.v88.film.model.json
cp out/work/hero/looks/head.v88.film.glb public/models/causeway/head-wrapped-in-roots.glb
.tools/blender-4.5.17-linux-x64/blender -b --python ../ste-bake/pipeline/blender/causeway/sample/sculpt_head.py -- --repo "$PWD" --out out/work/hero/looks --name head.v88.rough --fine --roots --export --tier rough --record out/work/hero/looks/head.v88.rough.model.json
cp out/work/hero/looks/head.v88.rough.glb public/models/causeway/head-wrapped-in-roots.rough.glb
.tools/blender-4.5.17-linux-x64/blender -b --python ../ste-bake/pipeline/blender/causeway/sample/sculpt_head.py -- --repo "$PWD" --out out/work/hero/looks --name head.v88.preview --fine --roots --export --tier preview --record out/work/hero/looks/head.v88.preview.model.json
cp out/work/hero/looks/head.v88.preview.glb public/models/causeway/head-wrapped-in-roots.preview.glb
cp out/work/hero/looks/head.v88.film.height.png pipeline/blender/causeway/sample/maps/head-wrapped-in-roots.height.png
python3 pipeline/blender/causeway/sample/join_records.py out/work/hero/looks/head.v88.film.model.json out/work/hero/looks/head.v88.rough.model.json out/work/hero/looks/head.v88.preview.model.json
```

The tier's name, the file's name, the triangles of a lighter tier and the side of the maps are read from `units.causeway.build.sampleHead` of the config; the working looks under `looks/` were drawn in the run of the tier `film` (`--looks front,threequarter,walker,whole`).

The fine form is cut at 0.007 m a cell; at the tier `film` the stone ships as 84034 triangles, the roots as 60781, the ferns as 1184.
At the tier `rough` the stone ships as 11303 triangles, the roots as 7649, the ferns as 816.
At the tier `preview` the stone ships as 34655 triangles, the roots as 23931, the ferns as 1184.
The lighter copies are thinned on the far side of the head first (`thinAway`, `thinAwayFactor` of the data file): the side the walker's path passes is read from `world/layout.json` by `sideThePathPasses` (`src/scenes/causeway/sample/working-frame.ts`) and held to the data file's number by a test, so the triangles go where he sees the outline near. The maps are written into each file as WebP at the quality `fileMapQuality` of the data file. The roots' sheet has a gap of its own between islands (`rootUvMargin`), since the roots are thin tubes whose sheet is thousands of narrow islands. The roots' mesh also carries, a point, the way the wood runs there: the row the data file names (`attributes.along`), three floats of length 1 in the file's own space, along the nearest root and upright on the trunk; the page lays the bark's grain along it, and the test holds it at every tier (there, of length 1, in the skin).

What no eye of the walker sees (`unseen.py` on the bake branch, the tier `film` alone; the lighter tiers keep what they have). After the maps are made, the bake lays eye places over the walk's own ground (`floors.json`: every floor, his eyes at the config's height over it, his body's half width kept off a floor's edge, none inside a solid; and along the lines the flat boats run in the layout), by the lattice `unseenEyes` of the data file, and casts sight lines to every point and every triangle of the stone, with the stone itself, the roots, the plinth and the platform hiding them. An unseen triangle that shares a point with a seen one (the ring) stays as it is; the unseen triangles inside the ring are thinned by `unseenThin`; then it is measured again that no seen triangle and no triangle of the ring moved and that none came into sight, and the bake stops if one did. At this bake: 10108 eye places (2116 more lay inside a solid and were left out); of the stone's 87499 triangles 10309 were unseen, 5215 of them the ring, 4620 inside it with a point that may move; 3465 went in 1 turns; the nearest eye place to a thinned triangle is 0.443 m off; seen triangles moved 0, triangles of the ring moved 0, came into sight 0. The far side of the head is seen from eye places, so since run `head.v88` it keeps only as much of its own thinning (`thinAwayFactor`) as the bound of a file the site ships forces. The roots are not thinned by this step.

## Takes, and why this one is kept

Each run of the script is a take; this is run `head.v88`. It is kept because it is the newest: each earlier run was looked at beside the sheet, unmarked, and its differences were mended in the script or in the numbers. The looks under `looks/` are working looks at shapes from Blender, never the world's own frame.

Eleven takes were looked at and not kept, and none was shipped: run `head.v43` (the roots tapering harder to the foot: the thick root down the temple became two thin ones and a net of thin roots lay over the face again), run `head.v48` (one fork a root at most: the seed then laid the roots anew, and more thin roots crossed the face than in `head.v47`), run `head.v52` (the buttresses under the trunk as fins: they read as flat-cut stubs), run `head.v57` (deeper bark on 64000 triangles of wood: the file came out at 10,760,776 bytes, over the size the site may ship), run `head.v59` (the broader block with more air round the field: the bake then took the field's top for the head's height and the band lost half its high moss; mended on the bake branch in `0cfe98b`), run `head.v60` (the same numbers with that mend: the outline three quarters on was 0.797 of the height against the sheet's 0.851), run `head.v61` (a squarer and deeper block: its back stood 0.11 m past the layout's box and past the plinth's edge), run `head.v62`, stopped before its end (in v59 to v62 the ears, which were set to the side of the layout's box, lay buried in the broader block; mended on the bake branch for `head.v63`), run `head.v64` (the first take of the deeper carving and of the sure fork: the flap behind the ear stood 0.028 m proud and brought the stone's side to the plinth's edge, two roots left the trunk at the same 55 degrees and fused into one broad strap down the temple, a chance fork's joint still stood under the band, and the file was 10,019,192 bytes), run `head.v65` (the second root 6 degrees further round: the two made a loop over the band and joined in a knot under it) and run `head.v73` (the first take of the ferns at the sheet's size: its clumps came out under the sheet's, 0.31 m wide and 0.22 m tall where the sheet's is 0.38 m by 0.32 m, and the clump at the cheek rooted on the thick root and stood half behind it; its film and rough files were made, its preview file was not).

## Whether a second run gives the same bytes

No. MEASURED once, on Dec 3, 2026: run `head.v66` and the film tier of run `head.v67` came from the same script's sculpt, numbers and seed, and gave the same counts of triangles (89999 and 52626) and the same height map byte for byte, but two model files of different bytes (9812268 and 9814036 bytes; sha256 `0022600fdab59bc101d90de5debef13fe368261268c24be102ac8068e0b778a6` and `06613dcb172e7b68213a6ab0c1c915e1027be413514bc5a31c2015a1a7b79d24`). Where in the file they part is UNKNOWN. So a bake is not made again to prove a file: the table of the made models holds the sha256 of each tier's file, and the test beside the scene's code holds each shipped file to it.

## The date

Dec 4, 2026, 5:32 AM MT, by the clock of the machine that baked it.
