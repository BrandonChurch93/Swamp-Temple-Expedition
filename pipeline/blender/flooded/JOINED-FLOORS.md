# The flooded room's three joined floors: a first take, each one worn stone of the room's floor

The deputy's notes n4118 and n4126 of Dec 11, 2026 ("after them the three floors, one first pass each"; "A floor is
held to its own box or area of the layout, never left out of a check"). A first pass. Nobody has looked at it: no
render, no picture written, drawn or opened.

- Where the layout lists no floor under the room's way, the walk joins the floors on both sides with a box
  (`joinsOf`, src/scenes/logrun/blockout.ts). STATED by the note of walk's shapes: 1 is the sill between the hall's paving and the first step down; 2
  lies between the last step down and the landing at the foot of the stair; 3 lies under the far door. Main has
  drawn each as a grey box with no made file.
- The flooded room's script and shapes are walk's and stand on `agent/walk-rooms-bake`. Since its take 55 the
  script builds each joined floor as one worn stone of the room's floor (`things.joins`), and since take 56 lays
  it 0.034 m wider on either side across the way. This take runs them unchanged at commit
  `bed5407a89d37f2ca6f8b555931ab324b2c52251`, with main's config, look, layout and inventory at
  `ad22a5e4efe84fdc594cdce0f0360d6d970a34e8` beside them.
- The command, from this branch (the runner and the shapes as committed at `b4476878e`), Blender 4.5.17 headless:
  `bash pipeline/blender/flooded/joined-floors.sh <the repository> <a folder to work in> <the folder to write> <blender>`
- What differs from walk's take, in the shapes alone (`joined-floors-shapes.py` writes the copy): `only` is empty
  and of `things` only `joins` is kept, so that nothing but the three floors is written. No number of
  `things.joins` differs.
- MEASURED (run floors-b, 7:59 AM MT, RC 0, at `b4476878e`; the same bytes as the run before the commit, floors-t):

  | Floor | Film: bytes, triangles | Rough: bytes, triangles | Most out of its box, m (x, y, z) |
  |---|---|---|---|
  | 1 | 22,428, 448 | 10,460, 164 | 0.037, 0.002, 0.002 |
  | 2 | 11,152, 180 | 7,952, 108 | 0.037, 0.003, 0.003 |
  | 3 | 10,656, 168 | 7,952, 108 | 0.036, 0.003, 0.001 |

  - sha256, film: 1 `67ebfcd74db44c7e590623f10aa205a560d832a88989178c04711c2dec82a285`, 2
    `439239ecb8a1960e35e8133e7ce4add92b529095b1b45e934738abffaacc25a3`, 3
    `435393c7ed36440bf2041b08b25a6b97d63a7d463989dd5cc5b9c299e8d22158`.
  - Material `wet-wall-block-stone`. No node is posed.
  - The boxes are the rows of `things.joins`, the walk's own numbers: x -0.6 to 0.6 each; 1: y -2.5 to 0, z -28.673
    to -27.995; 2: y -2.5 to -2.0, z -31.918 to -31.527; 3: y -2.5 to -2.2, z -39.6 to -38.886. Across the way each
    stone stands out of its box by the 0.034 m of take 56 and its worn edge; main's config lets a made file of
    the room stand 0.15 m out of its box (`units.flooded.build.proudM`), and the unit's test holds each file to the
    box `joinsOf` gives that day.
- The script writes its tables beside the files; of the take only the three floors' files and rows go to main.
- No solid moves and no floor changes: what carries the walker is the walk's joined floor, the box, as it was. The
  stones are drawn only.

## The four floors beside them (Dec 14, 2026): a first take, each a worn slab of the room's floor and a bed under its joint

The lead's ruling FF-4 of Dec 14, 2026 (flooded-1: the joined floors across the whole width of the way). A first pass.
Nobody has looked at it: no render, no picture written, drawn or opened.

- Since that ruling `joinsOf` lays a joined floor out to the walls: beside floor 1 (the sill) the floors 4 (left) and 5
  (right), beside floor 2 (the stair foot) the floors 6 (left) and 7 (right), each the box of its floor moved by its
  width across the way. Floor 3 (the far door) has none. The four boxes stand as rows in `joined-floors-beside.json`,
  the walk's own numbers as `joinsOf` gives them on `agent/flooded-floor`.
- The script and the two commits it reads are the ones named above, unchanged. `joined-floors.sh` runs the script a
  second time with the shapes `joined-floors-shapes.py` writes when it is given `joined-floors-beside.json`. The first
  run is as it was. MEASURED (Blender 4.5.17 headless, RC 0): the three floors' six files are the bytes they were
  (film 1 `67ebfcd74db44c7e590623f10aa205a560d832a88989178c04711c2dec82a285`, 2
  `439239ecb8a1960e35e8133e7ce4add92b529095b1b45e934738abffaacc25a3`, 3
  `435393c7ed36440bf2041b08b25a6b97d63a7d463989dd5cc5b9c299e8d22158`).
- How a floor beside is laid (the ruling's point 5 d: no two made stones have top faces lying over each other in one
  plane). The script lays floors 1 to 3 wider by 0.034 m on either side (`sidesOutM`), so their faces stand at x -0.634
  and 0.634. Each floor beside is two rows of one name, written as one part and one file:
  - the slab: the floor's own box, cut back across the way to that face less one joint of the room's paving
    (`stone.floor.jointM`, its narrowest, 0.006 m): from x 0.640 to 1.8 (and its mirror). Its top is the floor's. It
    does not lap the stone beside it;
  - the bed: under the joint, 0.07 m under the floor (`bed.underM`), 0.18 m deep, from 0.06 m under the stone beside it
    to 0.12 m under the slab: x 0.574 to 0.760 (and its mirror).
  - `of`: no knocked-off corner and no broken edge on these rows (the note in the file says what was MEASURED with them).
- MEASURED (the same run):

  | Floor | Film: bytes, triangles | Rough: bytes, triangles | Bounds of the film file, m (x; y; z) |
  |---|---|---|---|
  | 4 | 28,600, 556 | 14,688, 228 | -1.8009 to -0.5744; -2.5004 to 0.0041; -28.6754 to -27.9936 |
  | 5 | 28,596, 556 | 14,684, 228 | 0.5711 to 1.8034; -2.4965 to 0.0026; -28.6754 to -27.9930 |
  | 6 | 16,500, 270 | 12,476, 180 | -1.7972 to -0.5727; -2.4976 to -1.9957; -31.9210 to -31.5265 |
  | 7 | 16,496, 270 | 12,472, 180 | 0.5746 to 1.8001; -2.4992 to -1.9967; -31.9191 to -31.5275 |

  - sha256, film: 4 `9a283757de9ff0951053dca93698dd9a11794dc730a2e578a06a4f788774a536`, 5
    `4f5ebe9720e2056affd1b8ae85da7426fdc4b338ebb32f8381801bb617ac34e0`, 6
    `2f8c12ce664e1df7901212d16b8f8952904aa3feb977008584e90633c06273ab`, 7
    `d70bb642208f43e3576c22390d22ed2c577f0665d57e7555fc701c06c7be67a1`.
  - sha256, rough: 4 `0a2c23790611fae2d504889126762663db260423eca993edc5fb23f7ebeb3761`, 5
    `3d337d215aeb11017d72b15822d2d6e641733985323b656681456544c1e5ac77`, 6
    `c15f5584b994d8ab9046111544de0e436b3860b7939dc06fbc62c55bb76f170b`, 7
    `10d0461b29d200bce7f6d82bdfcc99619b8beedb1800f6b8d95cc7adc1dcb5bb`.
  - Material `wet-wall-block-stone`.
  - By rays straight down on a grid between the wall faces (x -1.2 to 1.2), 0.012 m inside the ends of each floor's
    length: stone lies under every point, nowhere more than 0.1 m under the floor. Where two files both have a face
    that looks up (its normal's y over 0.9) over one point, the least height between them is 0.0156 m at the sill
    (floor 4's bed under the knocked-off corner of floor 1) and 0.0665 m at the stair foot; no lap in one plane.
- No solid moves and no floor changes: what carries the walker is the walk's joined floor, the box. The stones are
  drawn only.
