# The escape: recipes of what is made by script

The scripts themselves import `bpy` and live only on the bake branch (`agent/scenes-far-bake`), which is never merged into `main`. This file says how each made file of the escape comes to be.

## The stone of the escape (take 1, Dec 4, 2026, 3:22 PM MT)

- Script `pipeline/blender/escape/stone.py` with `pipeline/blender/escape/stone-shapes.json` on the branch `agent/scenes-far-bake` at `987df671`; it runs the hall of roots' script (`pipeline/blender/roots/build.py`) as the unit `escape` with the escape's shapes file. Run: `blender -b --python pipeline/blender/escape/stone.py -- --out <folder>`; it writes one file a thing and a `models.json`, and the same under `rough/`.
- It reads `world/layout.json` and `config/showcase.json` by code and no picture. 1 solid, 1 block (the script's own count): the block that falls from the roof of the hall of roots, one stone with every face made.
- The escape has no floor of its own in the layout; the shapes file names the unit whose floor the stone's masks are counted from (`floorOfUnit`), and the hall's script reads that floor from the layout.
- The files lie under `public/models/escape/stone/` and are read by `src/scenes/escape/stone.ts` through `units.escape.build.stone`.
- Not made yet: the flat boat, the wave, the rising water, the swamp over the temple.
