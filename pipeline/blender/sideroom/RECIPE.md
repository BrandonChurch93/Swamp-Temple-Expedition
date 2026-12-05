# The side room: how its made files are made again

Written Dec 4, 2026, 9:24 PM MT, by `walk_builder`, as the third scene builder (the lead's note n2650 of Dec 4, 2026, 8:52 PM MT, point 3). `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe." The recipe is `scenes_far_builder`'s (its mail of Dec 4, 2026, 9:16 PM MT), followed step by step.

The made files lie in `public/models/sideroom/` with their table `models.json` (the config's `units.sideroom.build.models`), a smaller set for the tier `rough` in `public/models/sideroom/rough/` with its own table (`units.sideroom.build.files`), with a line in `ASSETS.md`. The page draws them: `src/scenes/sideroom/draw.ts` hands in each thing of the layout whose row in `src/scenes/sideroom/parts.json` names a made file as that file, in the place of its grey stand-in (`src/scenes/sideroom/made.ts`). Every row reads stand-in: a row's word is the lead's.

## Where the script lies

The script imports `bpy`, so it is not on this branch. It lies on the branch `agent/walk-rooms-bake`, which is never merged into `main`. That branch was begun from `agent/scenes-far-bake` at `d07864b1`, for the hall's script.

- branch `agent/walk-rooms-bake`, commit `d5b6469d` (take 1)
- `pipeline/blender/sideroom/build.py`: the script. It runs the hall's script (`pipeline/blender/roots/build.py`, of `scenes_far_builder`, as it stands at that commit) as a file of its own folder for the stone, and hands it the cell's things (the raised slab, the lantern, the cans and the mug) between its stone and its writing, so that one table names every file.
- `pipeline/blender/sideroom/shapes.json`: every shape number the script uses, each the build's starting number, each with a note.

## What it reads

`config/showcase.json` (the seed, the path of the layout, the tiers), `world/layout.json` (the area of the unit: every solid's box), `world/inventory.json` and `config/look.json` (the surface names the look holds: a file that would wear another is written into `held/` and is not handed in). It opens no picture.

## The command

Blender 4.5.17 LTS for Linux (`blender-4.5.17-linux-x64.tar.xz`, sha256 `b7d09d1aa7c346fed1e56390e815dbf1589d47324734fbad9e2007fe75ca0b8d`, from https://mirrors.ocf.berkeley.edu/blender/release/Blender4.5/, the archive `pipeline/blender/boardwalk/RECIPE.md` names), unpacked under `.tools/`, which git ignores. In the bake branch's worktree:

```
blender -b --python pipeline/blender/sideroom/build.py -- --out <folder>
```

`<folder>` lies outside git (`out/work/sideroom/models1`). About 2 seconds. One run writes both sets. MEASURED (Dec 4, 2026, 9:24 PM MT): two runs on one machine wrote the same bytes of 44 of 44 files. UNKNOWN: the same bytes on another machine.

## What it writes

- `models.json`: the table. Each file with its part, its surface names, its triangles, its bytes and its sha256.
- 22 files, one for each thing: the full set 17,054 triangles and 1,002,120 bytes, the smaller set 12,534 triangles and 791,932 bytes.
- Every file is binary glTF 2.0, in the frame of `world/layout.json`, metres, +y up, standing at its place with no pose, inside its own thing's box (the most a point stands out of it: 0.080 m, MEASURED; `units.sideroom.build.proudM` holds every file).

## What is not built

The skeleton, the bedroll, the journal and the candle stub: `config/look.json` holds no surface for bone, canvas, paper or wax. The water in the passage. The bracket fungi on the back wall and the webs that S11 shows are dressing and no thing of the layout: not begun.

## What these files are not

Shapes with a surface name and masks, no colour of their own: the surfaces and the light are the look's. No point and no solid of the layout moves; the walk reads the layout's boxes as before.

## Take 2 (Dec 4, 2026, 9:36 PM MT)

- branch `agent/walk-rooms-bake`, commit `40e4e6e3`; the same command as take 1.
- What changed: the side room's own stone numbers in `shapes.json` (`stone.take2Note`): tighter joints, flatter faces, smaller worn edges, fewer chips.
- 22 files, one for each thing: the full set 17,713 triangles and 1,032,168 bytes, the smaller set 12,653 triangles and 797,680 bytes.
- Held, not handed in: `bedroll.glb`, `journal-on-the-raised-slab.glb`. Their surfaces (`khaki-canvas`, `stained-paper`, `journal-leather`) are no names of `config/look.json` yet.
