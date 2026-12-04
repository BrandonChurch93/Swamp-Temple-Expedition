# The stone of the flooded room: how its files are made again

Written Dec 4, 2026, 1:41 PM MT, by `scenes_far_builder`. `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe."

First built for take 37 of the hall of roots (the lead's note n2482 of Dec 4, 2026, 1:35 PM MT, points 1 and 2): the stair mouth and what stands behind the hall's way on, in stone. The rest of the room is not built yet.

## Where the script lies

The script imports `bpy`, so it is not on this branch. It lies on the branch `agent/scenes-far-bake`, which is never merged into `main`:

- branch `agent/scenes-far-bake`, commit `7fc82198` (take 1, handed in Dec 4, 2026, 1:41 PM MT)
- `pipeline/blender/flooded/build.py`: runs the hall's script, `pipeline/blender/roots/build.py`, as a file of this folder; that script builds the unit whose folder its file lies in
- `pipeline/blender/flooded/shapes.json`: `only`, the names of the layout's solids that are built; `stone`, the hall's numbers for its blocks, without its growth in the joints; `stone.plain`, the solids laid as one plain box (the steps, the far door, a wall thinner than 0.05 m); `tiers`, the two sets

## What it reads

`config/showcase.json` (the seed, the paths of the layout, the inventory and the look file, the tiers' names), `world/layout.json` (the room's area and its solids), `world/inventory.json`, `config/look.json` (the names of its surfaces only). No picture is read.

## The command

Blender 4.5.17 LTS for Linux (`blender-4.5.17-linux-x64.tar.xz`), unpacked outside the repo. On the bake branch:

```
blender -b --python pipeline/blender/flooded/build.py -- --out <folder>
```

## What it writes

- `models.json` and, under `rough/`, the smaller set's `models.json`: the table. Each file with its part, its material names, its triangles, its bytes and its sha256.
- 22 files of binary glTF 2.0 a set, each a thing of the layout under its own name, in the frame of `world/layout.json`, metres, +y up, standing at its place with no pose. Nothing stands past its layout's box.

## What this file is not

A shape with no surface of its own: the surfaces, the light and the fog are `look_builder`'s.
