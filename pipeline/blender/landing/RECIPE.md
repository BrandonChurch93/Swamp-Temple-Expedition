# The landing's two near-edge files: the script and its takes

Written Dec 12, 2026, by `landing_quality_builder` (round 1 of the landing's quality work; the deputy's notes n4618 and n4621).

This branch, `agent/landing-quality-bake`, is cut from `agent/scenes-near-bake` at `d1565f3ba69e` (the branch that the row of `landing.step-off` in `src/scenes/landing/parts.json` named). It is never merged: `build.py` imports `bpy` (addendum 004, rule 13).

## What it makes

- `landing-step-off.glb`: the bow step (`units.landing.build.stairs.step-off`) as a low step of the dock: two boards square to the dock's edge on two bearers, between the dock and the boat's bow at its rest, so that no board lies over the bow.
- `landing-flat-boat.dressing.glb`: what lies in the flat boat (the piece `dressing` of the part `landing.flat-boat`): two boards across the bow, laid over the rim, and a coil of rope on them with its loose end across the boards. The hull is the escape's made file; this script holds no board of it.

Both stand in the frame of `world/layout.json` with no pose. The script stops if a point of the step leaves the step's own box, or if a thing in the boat leaves the boat's box by more than `units.escape.build.stone.proudM`.

## The command

Blender 4.5.17 LTS (linux x64), no window:

    blender -b --python pipeline/blender/landing/build.py -- --root <the unit's tree> --out <a folder> [--table <the unit's tree>/public/models/boardwalk/landing.models.json]

`--root` is the tree whose `config/showcase.json` and `world/layout.json` are read. With `--table` the two files' rows of that table take the triangles, bytes and materials of what was written; no other row is touched. The numbers are in `shapes.json` beside the script. Nothing is random but through the config's seed; nothing reads a clock. Two runs of one commit write the same bytes (MEASURED for the step's file: takes 1 and 2).

## The takes

Each take: the commit of this branch it was baked at, and what it wrote.
