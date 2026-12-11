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
