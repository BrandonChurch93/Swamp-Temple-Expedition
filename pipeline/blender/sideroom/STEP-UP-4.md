# The side passage's step up 4: a new take, an edge of each of its stones broken away

The deputy's notes n4118, n4126 and n4130 of Dec 11, 2026 ("One first-pass take of each of the four, each by its
script"; "a take is a real change of shape"; "then step up 4"). A first pass. Nobody has looked at it: no render,
no picture written, drawn or opened.

- The side room's script and shapes are walk's and stand on `agent/walk-rooms-bake`. This take runs them unchanged
  at commit `bed5407a89d37f2ca6f8b555931ab324b2c52251`, with main's config, look, layout and inventory at
  `ad22a5e4efe84fdc594cdce0f0360d6d970a34e8` beside them.
- The command, from this branch, Blender 4.5.17 headless:
  `bash pipeline/blender/sideroom/step-up-4.sh <the repository> <a folder to work in> <the folder to write> <blender>`
- What differs from walk's take, in the shapes alone (`step-up-4-shapes.py` writes the copy): `only` names the one
  solid, and a row of its own stands before the steps' row in `stone.faces`, the same but for `of.brokenShare01` 1.
  In the set about one block in eight has an edge broken away (`stone.brokenShare01` 0.12: two corners that share
  an edge, knocked off as deep as `stone.brokenM`, 0.07 m, at most). With the share at 1 each stone of this step
  has one. The share is this take's own number. No other number differs.
- MEASURED (run step4b, 7:18 AM MT, RC 0; the script's line `STONE` reads `blocks` 2, as walk's take does):
  - `side-passage-step-up-4.glb`: 741,052 bytes, 19,456 triangles, sha256
    `11dd2bb947d898f69d20e3c47f6452e3a5af9d10c9106ebdacf6df05d081d3c4` (it stood at 723,036 bytes, 18,964 triangles).
  - `rough/side-passage-step-up-4.glb`: 48,796 bytes, 1,036 triangles, sha256
    `893aa3456335c66e84d36090897359dedad1fad6eee4d85528ef3994c86f66dc` (it stood at 47,384 bytes, 1,000 triangles).
  - Material `wet-wall-block-stone`, as before. No node is posed.
  - Against the step's box of `world/layout.json` (x -4.1 to -3.8, y -2.5 to -1.4, z -37.2 to -36.2), both sets:
    the file stands 0.002 m out of it at most (it stood 0.001 m). The corner of the tread at the back of the step
    by the passage's south wall (x -4.1, y -1.4, z -37.2), where step up 5's riser stands on it: the file's nearest
    point lies 0.072 m from it (it lay 0.016 m). The other seven corners of the box: as before, within 0.005 m.
  - UNKNOWN: where the second stone's broken edge lies; it is at no corner of the step's box.
- MEASURED first (run step4a, 7:17 AM MT, RC 0): with a row of its own and no key changed, the script writes main's
  bytes again (723,036 and 47,384 bytes, the same sha256). So step up 3's change (`near.withinM`) gives nothing
  here: the step has the hewn skin already.
- The script writes the room's things beside the solid (20 files); of the take only the step's two files and its
  two rows go to main.
- No solid moves and no floor changes: the walk's ground is the box of `world/layout.json`, as it was. The broken
  edge is drawn only.
- To take it back: the two files and the two rows as they stand on main at `ad22a5e4e`.
