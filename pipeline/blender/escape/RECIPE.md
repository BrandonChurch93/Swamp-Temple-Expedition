# The escape: recipes of what is made by script

The scripts themselves import `bpy` and live only on the bake branch (`agent/scenes-far-bake`), which is never merged into `main`. This file says how each made file of the escape comes to be.

## The stone of the escape (take 1, Dec 4, 2026, 3:22 PM MT)

- Script `pipeline/blender/escape/stone.py` with `pipeline/blender/escape/stone-shapes.json` on the branch `agent/scenes-far-bake` at `987df671`; it runs the hall of roots' script (`pipeline/blender/roots/build.py`) as the unit `escape` with the escape's shapes file. Run: `blender -b --python pipeline/blender/escape/stone.py -- --out <folder>`; it writes one file a thing and a `models.json`, and the same under `rough/`.
- It reads `world/layout.json` and `config/showcase.json` by code and no picture. 1 solid, 1 block (the script's own count): the block that falls from the roof of the hall of roots, one stone with every face made.
- The escape has no floor of its own in the layout; the shapes file names the unit whose floor the stone's masks are counted from (`floorOfUnit`), and the hall's script reads that floor from the layout.
- The files lie under `public/models/escape/made/` and are read by `src/scenes/escape/made.ts` through `units.escape.build.stone`.
- Not made yet: the wave, the rising water, the swamp over the temple.

## The flat boat (take 1, Dec 4, 2026, 3:35 PM MT)

- The same script and shapes file on the branch `agent/scenes-far-bake` at `dcb90899`: the shapes' `boards` name the flat boat's boards, and the hall's script lays them (`build_boards`): each board one worn box, set in the boat's box of the layout by shares of it; the deck's top is the height the layout's path has the walker stand at inside the boat's plan. 26 boards (the script's own count).
- The same run writes the falling block and the boat; the block's file is the same bytes as in take 1 of the stone.
- Not made yet: the rake of the boat's ends, a pole, rope, nails.
