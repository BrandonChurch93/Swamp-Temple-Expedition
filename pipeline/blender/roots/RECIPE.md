# The stone and the roots of the hall of roots: how its files are made again

Written Dec 3, 2026, 6:55 PM MT, by `scenes_far_builder`. `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe."

Stand-ins until the lead has judged them. The made files lie in `public/models/roots/` with their table `models.json` (the config's `units.roots.build.models`), with a row in `ASSETS.md`, on the lead's word of Dec 3, 2026, 6:45 PM MT (note n1845, point 2). They are take 8 of the hall. The page loads none of them yet: it draws the layout's things as grey stand-ins, and each part of the dressing as one grey box where the script built it (`src/scenes/roots/dressing.ts`).

## Where the script lies

The script imports `bpy`, so it is not on this branch. It lies on the branch `agent/scenes-far-bake`, which is never merged into `main`:

- branch `agent/scenes-far-bake`, commit `7dcfb23` (take 8's shapes are those of `7d554a8`; `7dcfb23` adds each file's sha256 and the dressing's boxes to the table and changes no shape)
- `pipeline/blender/roots/build.py`: the script
- `pipeline/blender/roots/shapes.json`: every shape number the script uses, each the build's starting number; no key of the config holds them

## What it reads

`config/showcase.json` (the seed, the path of the layout, the views) and `world/layout.json` (the hall's area: its solids, its openings, its path; for a working render the camera of the view asked for). It opens no picture.

## The command

Blender 4.5.17 LTS for Linux (`blender-4.5.17-linux-x64.tar.xz`), unpacked outside the repo. On the bake branch:

```
blender -b --python pipeline/blender/roots/build.py -- --out <folder>
```

`--render <png> --view <a view of the config>` adds a plain working render at that view's camera, for a working look only.

MEASURED (Dec 3, 2026, 6:53 PM MT): two runs on one machine wrote the same bytes of all 34 models. The table holds each file's sha256.

## What it writes

- `models.json`: the table. Each file with its part, its material names, its triangles, its bytes and its sha256; `maps`, empty (no file has a map); `triangles`, their sum; `dressing`, for each part of the dressing the layout's solid it lies against and its box as built, in the frame of `world/layout.json`; `stone`, how many blocks, roots, strands and pieces of litter were laid.
- 29 files for things of the layout, one for each: the walls, the vault's courses, the piers and the floor's slabs, each laid up of blocks inside its own box, a hole of the layout left open; the three curtains of hanging roots as they hang uncut and the roots that sprawl over the floor, each inside its own solid; the litter on the floor's slabs.
- 5 files for the hall's dressing, which are no things of the layout (the manager's ruling of Dec 3, 2026, 6:21 PM MT): strands down the left and the right wall face, strands twisting into one trunk at the pier, clinging roots on the left wall, loose strands before the pier. They carry no state, are never cut and stop nobody.
- Every file is binary glTF 2.0, in the frame of `world/layout.json`, metres, +y up, standing at its place with no pose.

## What these files are not

Shapes with no surface of their own: the surfaces, the light and the mist are `look_builder`'s. They are not judged. What a hand does to the roots is the unit's system's and is in no file. No point and no solid of the layout moves.
