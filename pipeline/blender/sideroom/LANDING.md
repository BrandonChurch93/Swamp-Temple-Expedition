# The side passage's landing: a new take, its one flag cracked in two

The deputy's notes n4118 and n4124 of Dec 11, 2026 ("One first-pass take of each of the four, each by its script";
"a first-pass take with a real change of its shapes, by its script"). A first pass. Nobody has looked at it: no
render, no picture written, drawn or opened.

- The side room's script and shapes are walk's and stand on `agent/walk-rooms-bake`. This take runs them unchanged
  at commit `bed5407a89d37f2ca6f8b555931ab324b2c52251`, with main's config, look, layout and inventory at
  `2ef19f1c03712d01b45c7342d2603eef3b01b74b` beside them.
- The command, from this branch, Blender 4.5.17 headless:
  `bash pipeline/blender/sideroom/landing.sh <the repository> <a folder to work in> <the folder to write> <blender>`
- What differs from walk's take, in the shapes alone (`landing-shapes.py` writes the copy): `only` names the one
  solid, and the landing's row in `stone.faces` is given `crackShare01` 1 and `crackAt01` 0.3 to 0.7. The landing
  is one flag. The cell's floor, which it meets at the cell's mouth, has two in five of its flags cracked in two
  (`crackShare01` 0.4, `crackAt01` 0.3 to 0.7; take 27 of walk's recipe). With the share at 1 the one flag lies
  cracked in two, off its middle, across its longer way. The share is this take's own number; `crackAt01` is the
  cell floor's. No other number differs.
- MEASURED (run land3, 6:41 AM MT, RC 0; the script's line `STONE` reads `blocks` 2, where walk's take reads 1):
  - `side-passage-landing.glb`: 180,260 bytes, 4,304 triangles, sha256
    `8af332b9033181f493afc214407ca99d0631834e9d51ac9f54121655d99b28c2` (it stood at 168,464 bytes, 4,138 triangles).
  - `rough/side-passage-landing.glb`: 24,032 bytes, 410 triangles, sha256
    `89f376128be23f374fa84bd3e261c5609676b78fc0004b6f187f9e2828343af6` (it stood at 19,000 bytes, 332 triangles).
  - Material `wet-wall-block-stone`, as before.
- MEASURED first, two changes that give nothing and were not taken:
  - `of.near.withinM` 3.0, step up 3's change (run land1): main's bytes again (168,464 and 19,000 bytes, the same
    sha256). The landing has the hewn skin already.
  - The cell floor's own share, `crackShare01` 0.4 (run land2): the flag stays whole (`blocks` 1) and only the
    seed's draws shift (3,948 triangles, 161,264 bytes). No change of shape, so no take.
- The script writes the room's things beside the solid (20 files); of the take only the landing's two files and
  its two rows go to main.
- No solid moves and no floor changes: the walk's ground is the box of `world/layout.json`, as it was. The crack
  is drawn only.
- To take it back: the two files and the two rows as they stand on main at `2ef19f1c0`.
