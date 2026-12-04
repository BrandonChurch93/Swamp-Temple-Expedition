# The stone and the roots of the hall of roots: how its files are made again

Written Dec 3, 2026, 6:55 PM MT, by `scenes_far_builder`; brought to take 15 and its two sets on Dec 3, 2026, 9:14 PM MT. `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe."

Stand-ins until the lead has judged them. The made files lie in `public/models/roots/` with their table `models.json` (the config's `units.roots.build.models`), with a row in `ASSETS.md`, on the lead's word of Dec 3, 2026, 6:45 PM MT (note n1845, point 2). They are take 15 of the hall, in two sets from one run (the lead's note of Dec 3, 2026, 8:44 PM MT, point 3): the full set in that folder, and a smaller one for the tier `rough` in `public/models/roots/rough/` with its own `models.json` (the config's `units.roots.build.files`). The page loads none of them yet: it draws the layout's things as grey stand-ins, and each part of the dressing as one grey box where the script built it (`src/scenes/roots/dressing.ts`).

## Where the script lies

The script imports `bpy`, so it is not on this branch. It lies on the branch `agent/scenes-far-bake`, which is never merged into `main`:

- branch `agent/scenes-far-bake`, commit `077503b` (take 15: the two sets, the lying roots by addendum 014, rule 5, the gap's light cut at the wall's inner face; its last change keeps the kit's material names in a set made after another)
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

One run writes both sets: the full set into `<folder>`, the smaller one into `<folder>/rough`, each with its table. The tiers and what each thins (sides, segments, the thin strands merged) stand in `shapes.json` under `tiers`.

MEASURED (Dec 3, 2026, 9:04 PM MT): two runs on one machine wrote the same bytes of all 34 models of the smaller set. The full set was made once since the script's last change and is UNKNOWN on that. Each table holds each file's sha256.

## What it writes

- `models.json`: the table. Each file with its part, its material names, its triangles, its bytes and its sha256; `maps`, empty (no file has a map); `triangles`, their sum; `dressing`, for each part of the dressing the layout's solid it lies against and its box as built, in the frame of `world/layout.json`; `stone`, how many blocks, roots, strands and pieces of litter were laid.
- 29 files for things of the layout, one for each: the walls, the vault's courses, the piers and the floor's slabs, each laid up of blocks inside its own box, a hole of the layout left open; the three curtains of hanging roots as they hang uncut, each inside its own solid; the roots that sprawl over the floor, laid by addendum 014, rule 5, from the foot of the left wall's roots to about x -0.1 at z -16.2, outside the layout's box in part (the box stays in the layout, and the walk reads the layout's box as before); the litter on the floor's slabs.
- 5 files for the hall's dressing, which are no things of the layout (the manager's ruling of Dec 3, 2026, 6:21 PM MT): strands down the left and the right wall face, strands twisting into one trunk at the pier, clinging roots on the left wall, loose strands before the pier. They carry no state, are never cut and stop nobody.
- The smaller set holds the same 34 files under the same names, each thing in the same place.
- Every file is binary glTF 2.0, in the frame of `world/layout.json`, metres, +y up, standing at its place with no pose.

## What these files are not

Shapes with no surface of their own: the surfaces, the light and the mist are `look_builder`'s. They are not judged. What a hand does to the roots is the unit's system's and is in no file. No point and no solid of the layout moves.
