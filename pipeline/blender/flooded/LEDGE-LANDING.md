# The flooded room's wading ledge at the foot of the stair: a new take, four of its nine flags cracked in two

The deputy's notes n4118 and n4126 of Dec 11, 2026 ("One first-pass take of each of the four, each by its script";
"a take is a real change of shape"). A first pass. Nobody has looked at it: no render, no picture written, drawn
or opened.

- The flooded room's script and shapes are walk's and stand on `agent/walk-rooms-bake`. This take runs them
  unchanged at commit `bed5407a89d37f2ca6f8b555931ab324b2c52251`, with main's config, look, layout and inventory
  at `ad22a5e4efe84fdc594cdce0f0360d6d970a34e8` beside them.
- The command, from this branch (the runner and the shapes as committed at `81aca86e2`), Blender 4.5.17 headless:
  `bash pipeline/blender/flooded/ledge-landing.sh <the repository> <a folder to work in> <the folder to write> <blender>`
- What differs from walk's take, in the shapes alone (`ledge-landing-shapes.py` writes the copy): `only` names the
  one solid, and a row of its own stands before the ledges' row in `stone.faces`, the same but for `of`:
  `crackShare01` 0.4 and `crackAt01` 0.3 to 0.7, the numbers of the side room's cell floor (take 27 of walk's
  recipe). The flooded room's paving has had no cracked flag. No other number differs.
- MEASURED (run ledge-b, 7:25 AM MT, RC 0, at `81aca86e2`; the script's line `STONE` reads `blocks` 13, where
  walk's take reads 9: four of the nine flags lie cracked in two):
  - `wading-ledge-landing-at-the-foot-of-the-stair.glb`: 72,032 bytes, 1,154 triangles, sha256
    `07019fc0427851b7d844df9c2f40b27f7fb520e3f218d7e78858a7f26532d3d5` (it stood at 55,980 bytes, 910 triangles).
  - `rough/wading-ledge-landing-at-the-foot-of-the-stair.glb`: 58,384 bytes, 870 triangles, sha256
    `6888cc52bad90e5f7bd2f628926db26c1a907ba4b92fdf00c3d78e6e3193053a` (it stood at 41,436 bytes, 606 triangles).
  - Material `wet-wall-block-stone`, as before. No node is posed.
  - Against the ledge's box of `world/layout.json` (x -2.05 to 2.05, y -3.5 to -2.2, z -33.1 to -31.9): both sets
    lie inside it (no point out of it; the file stood 0.002 m out of it at most).
- MEASURED first (run ledge-a, 7:24 AM MT, RC 0): with a row of its own and no key given, the script writes main's
  bytes again (55,980 and 41,436 bytes, the same sha256).
- The script writes the room's things beside the solid (62 files); of the take only the landing's two files and
  its two rows go to main.
- No solid moves and no floor changes: the walk's ground is the box of `world/layout.json`, as it was. The cracks
  are drawn only.
- To take it back: the two files and the two rows as they stand on main at `ad22a5e4e`.
