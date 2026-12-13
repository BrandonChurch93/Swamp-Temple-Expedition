# The landing's two near-edge files: the script and its takes

Written Dec 12, 2026, by `landing_quality_builder` (round 1 of the landing's quality work; the deputy's notes n4618 and n4621).

This branch, `agent/landing-quality-bake`, is cut from `agent/scenes-near-bake` at `d1565f3ba69e` (the branch that the row of `landing.step-off` in `src/scenes/landing/parts.json` named). It is never merged: `build.py` imports `bpy` (addendum 004, rule 13).

## What it makes

- `landing-step-off.glb`: the bow step (`units.landing.build.stairs.step-off`) as a low step of the dock: two boards square to the dock's edge on two bearers, between the dock and the boat's bow at its rest, so that no board lies over the bow. From take 3: one board, the one nearest the boat, on two short bearers; the bow's board hides it from the walker's first view.
- `landing-flat-boat.dressing.glb`: what lies in and on the flat boat (the piece `dressing` of the part `landing.flat-boat`). From take 2: a top strake on each side, on its edge on the hull's rim, leaning out, the whole boat long; a board on its edge across the bow and one across the stern; a thwart across the bow; a short deck of five planks fore and aft under and behind it, on a bearer; a rope from the thwart's top over its rear edge into a loose coil on the deck, both ends frayed. From take 3 the strakes lean out less and are drier and less ragged, the thwart is broader, and the boards' ends and the deck's seams are drier. (Take 1: two boards across the bow and a coil of rope on them.) The hull is the escape's made file; this script holds no board of it.

Both stand in the frame of `world/layout.json` with no pose. The script stops if a point of the step leaves the step's own box, or if a thing in the boat leaves the boat's box by more than `units.escape.build.stone.proudM`.

## The command

Blender 4.5.17 LTS (linux x64), no window:

    blender -b --python pipeline/blender/landing/build.py -- --root <the unit's tree> --out <a folder> [--table <the unit's tree>/public/models/boardwalk/landing.models.json]

`--root` is the tree whose `config/showcase.json` and `world/layout.json` are read. With `--table` the two files' rows of that table take the triangles, bytes and materials of what was written; no other row is touched. The numbers are in `shapes.json` beside the script. Nothing is random but through the config's seed; nothing reads a clock. Two runs of one commit write the same bytes (MEASURED for the step's file: takes 1 and 2).

## The takes

Each take: the commit of this branch it was baked at, and what it wrote.

- Take 1 (Dec 12, 2026, 1:55 PM MT), at commit `6af10954ee467571f5094ef2d617e7f4235a2459` of this branch, read against `agent/landing-quality` (main `8f77a8ff6` with the landing's two rows of `config/look.json`): `landing-step-off.glb` 440 triangles, 28,632 bytes, sha256 `349f27f180052a5ab3631ba0d6cc86f43f4fed4b8d64d189be43811f383ed7bc`, materials `broken-plank-wood`, `dock-and-boardwalk-wood`; `landing-flat-boat.dressing.glb` 2,696 triangles, 178,360 bytes, sha256 `1183e49c800ba7b3762b97ed089731dc7bff30b9000044547b60d654069d9158`, materials `boat-wood`, `hemp-rope`. MEASURED: baked twice, the same bytes both times.
- Take 2 (Dec 12, 2026, 4:01 PM MT), at commit `7484b3e07ca6f2c8daa91daaffa54b18ab061b75` of this branch, read against `agent/landing-quality` at `432591c9` (the script reads its `config/showcase.json` and `world/layout.json`): `landing-flat-boat.dressing.glb` 6,716 triangles, 411,268 bytes, sha256 `bd7d613b3e1a7caa78f9fcc3996523888c5227533f81f7a80cbe6112e01fac37`, materials `boat-wood`, `hemp-rope`; its points lie from [2.378, -0.970, 64.819] to [3.821, -0.766, 69.476] (the boat's box: x 2.5 to 3.7, y -1.35 to -0.9, z 64.95 to 69.45; the most out of it: 0.134 m over the rim, 0.131 m past the bow end, 0.122 m aside). `landing-step-off.glb` is written with take 1's bytes (sha256 `349f27f1...`, MEASURED), and is not laid again. MEASURED: baked three times, the same bytes each time.
- Take 3 (Dec 12, 2026, 5:53 PM MT), at commit `290e11d1966158d3d49b2bef40a1cb2877841583` of this branch, read against `agent/landing-quality` at `3cba142f` (the script reads its `config/showcase.json` and `world/layout.json`): `landing-step-off.glb` 300 triangles, 20,840 bytes, sha256 `d696220f8f34bed83f6ff837a2bbe1eff24f47deb262fd0044c7e318ab952da2`, materials `broken-plank-wood`, `dock-and-boardwalk-wood`; its points lie from [2.901, -1.039, 64.448] to [3.739, -0.911, 64.767]. `landing-flat-boat.dressing.glb` 6,736 triangles, 412,616 bytes, sha256 `68d555d39edc4e650fa35417597db9cc83ba619d72b9d4241d251935adcce8d3`, materials `boat-wood`, `hemp-rope`; its points lie from [2.401, -0.970, 64.822] to [3.799, -0.764, 69.473] (the most out of the boat's box: 0.136 m over the rim, 0.128 m past the bow end, 0.099 m aside). MEASURED: baked three times, the same bytes each time.
