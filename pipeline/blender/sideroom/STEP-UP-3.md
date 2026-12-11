# The side passage's step up 3: a new take with the hewn skin

The deputy's notes n4053 and n4058 of Dec 11, 2026 ("each as a built piece, first pass, unjudged"; "Step up 3 with
its hewn skin: yes"). A first pass. Nobody has looked at it: no render, no picture written, drawn or opened.

- The side room's script and shapes are walk's and stand on `agent/walk-rooms-bake`. This take runs them unchanged
  at commit `bed5407a89d37f2ca6f8b555931ab324b2c52251`, with main's config, look, layout and inventory at
  `3be963e789e60591a30eec339371a38d32f0c140` beside them.
- The command, from this branch, Blender 4.5.17 headless:
  `bash pipeline/blender/sideroom/step-up-3.sh <the repository> <a folder to work in> <the folder to write> <blender>`
- What differs from walk's take, in the shapes alone (`step-up-3-shapes.py` writes the copy): `only` names the one
  solid, and a row `^Side passage step up 3$` stands before the steps' row in `stone.faces` with
  `of.near.withinM` 3.0. The step lies about 2.4 m from the eye of the area's view, past the 1.9 m within which a
  step is given its finer cells and its hewn, pitted skin; so it stood as plain faces. No other number differs.
- MEASURED, run twice with the same bytes (the second by this runner, 2:55 AM MT, RC 0):
  - `side-passage-step-up-3.glb`: 450,344 bytes, 11,876 triangles, sha256
    `7bf3e9767173b8e3edf2a4f3788640a2bc3a5763d4f96d4ff9ab983c6c4054d2` (it stood at 19,160 bytes, 356 triangles).
  - `rough/side-passage-step-up-3.glb`: 29,596 bytes, 616 triangles, sha256
    `102154f678d1ffed5eabccd9885b045508d45c1010b48c4a0dd17fe17ab17b2f` (it stood at 7,544 bytes, 84 triangles).
  - Material `wet-wall-block-stone`, as before.
- MEASURED first: the same script with `only` and no row of its own writes main's bytes of the step again (19,160
  and 7,544 bytes), so the tree and the program here make what walk's made.
- The script writes the room's things beside the solid (20 files); of the take only the step's two files and its
  two rows go to main.
- No solid moves and no floor changes: the walk's ground is the box of `world/layout.json`, as it was.
- To take it back: the two files and the two rows as they stand on main at `3be963e78`.
