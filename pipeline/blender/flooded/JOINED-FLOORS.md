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

## Floor 3 made again: the stone under the far door (the lead's ruling FF-15 of Dec 14, 2026, point 2)

- Why: the far door is a block of `world/layout.json` (x -0.7 to 0.7, z -39.5 to -38.9) that stands on this floor
  and sinks its own height. Once down, its top IS the floor of the doorway, at y -2.2. The stone above had its whole
  top in that plane, under the door's top, and stopped at 0.636 while the made walls' feet stand back to between
  0.710 and 0.748 from the middle: one plane drawn twice with the door down, and a bare strip at each side.
- What is made: three rows of the one name, written as one part and one file (`joined-floors-door-shapes.py` from
  `joined-floors-door.json`, a further run in `joined-floors.sh`; the first run is untouched):
  - a sill, x -0.72 to 0.72, y -2.5 to -2.37, z -39.6 to -38.886: its top 0.17 under the floor;
  - two cheeks at the floor's height, x 0.706 to 0.74 at each side, y -2.39 to -2.2, z -39.494 to -38.906.
  No number of a place is typed: the floor's box is the row of `things.joins`, the door's box and travel are read
  from the layout, the joint (0.006) is the narrowest of the room's paving.
- Two numbers are bounded by main's own measures, and the shapes script stops outside either bound:
  - a cheek ends at 0.74, not at the 0.76 the ruling named: the walk's box is 0.6 to each side and does not move,
    and main holds a made file of the room to LESS than 0.15 m out of its box (`units.flooded.build.proudM`,
    src/scenes/flooded/made.test.ts). 0.76 stands 0.16 out. It can be had with a `leavesM` row for this part in
    config/showcase.json, as three other parts of the room have; that is the lead's to rule.
  - the sill's top lies MORE than `proudM` under the floor: main's measure of the made stones
    (src/scenes/flooded/whole-width.test.ts, `bareStone`) reads an up-looking face within `proudM` of the floor's
    top as the floor's stone, and holds that the run under the standing door is bare where nothing is counted as
    standing. A first trial with the sill 0.07 under turned that case red; at 0.17 the top is truly left out.
- MEASURED (run d2, 4:51 PM MT, Dec 14, 2026, RC 0, 2 s, Blender 4.5.17 headless; the first run of the same script
  wrote floors 1, 2 and 3 with the sums of the table above, byte for byte):

  | Floor 3, made again | Bytes | Triangles | sha256 |
  |---|---|---|---|
  | film | 23,904 | 404 | `e5bac05673d6b72a172f55b44e22e40e9a697ee7550d7cb0dc3c5c01ae77f78d` |
  | rough | 18,644 | 288 | `ada7e167422919f9e3a2ac61177480e66a1e34743d7db2359a6ffcbac2e739d2` |

  - Material `wet-wall-block-stone`. No node is posed. Written to `<out>/door/` and `<out>/door/rough/`.
  - Most out of its box, m (x, y, z): film 0.1435, 0.0036, 0.0012; rough 0.142, 0.0023, 0.0012.
  - The highest up-looking point over the door's plan lies 0.1672 under the floor, in both sets.
  - At the doorway (x -1 to 1, y -2.6 to 1.6, z -39.75 to -38.75), against every made file of the room there and
    the Heart's passage walls, roof and first step, door standing and door down, both sets: 0 pairs of faces that
    look the same way and lie in one plane (nearer than 0.005 m) over more than 0.001 m. The stone above, with the
    door down: 52 pairs of triangles over 0.746 square metres (film), 28 over 0.745 (rough).
  - Faces that look at each other, hidden: the sill's front on the wading ledge's back, 0.101 square metres (film).
  - Beside the door, at 120 places along its plan at each side: the cheek's top begins 0.007 to 0.016 from the
    door's side (the joint and the cheek's worn edge, with the sill under it) and ends between 0.724 and 0.743;
    the wall's foot stands between 0.710 and 0.748. Bare between cheek and wall's foot: 0 m but at 1 place on the
    left (0.0085 m) and 3 on the right (0.0001, 0.0022, 0.0125 m), all within 0.03 m of the cheeks' front end.
    The stone above was bare at every place, by up to 0.048 m.
- No solid moves and no floor changes: the walk's joined floor 3 is the box it was. The stone is drawn only.
