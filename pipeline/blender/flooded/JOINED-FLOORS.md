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

## Floors 6 and 7 at the stair mouth (Dec 14, 2026): no face of them before the made entry walls

The lead's ruling FF-19 of Dec 14, 2026, point 5: "no face of stones 6 and 7 shall stand in the room in front of the
made entry walls ... the stones' tops still run under the walls' feet with no bare place; the walk's floors and solids
stay the same bytes". The rows 6 and 7 of the table above are what stood before; this section says what stands now.
Floors 1 to 5 are the bytes they were.

- What was wrong, MEASURED on agent/flooded-floor at `3fd2d7d179b04a5428302f82d88f7fddaf981be7`: the two floors run
  from the way out under the entry walls (their boxes: x 0.6 to 1.8 and the mirror, y -2.5 to -2.0, z -31.9182 to
  -31.5273; the walls' face toward the room z -31.9, toward the way x 1.2 and -1.2; the landing's top y -2.2). Each was
  one slab as wide and long as its box. The made walls are worn: their surface stands back from the layout's face, so
  the slab's face stood before it, by up to 0.0571 m at the left and 0.0602 m at the right over the walls' foot.
- How each is laid now (`underWall` of joined-floors-beside.json; joined-floors-shapes.py with a fourth word, the
  layout): four rows of one name, so one part and one file.
  - the slab: from the joint beside floor 2 (x 0.640) to the wall's face toward the way and `mouthM` past it: to
    x -1.2178 at the left, 1.2007 at the right. Whole length, whole height. It is the floor of the mouth;
  - the bed under the joint, as before: x 0.574 to 0.760 (and its mirror), top 0.07 m under the floor;
  - the row under the wall: x from 0.06 m inside the slab (-1.1578; 1.1407) to the floor's far side (1.8), top 0.07 m
    under the floor (y -2.07), down to the floor's foot, and along the way from `shortM` 0.07 behind the floor's end
    (z -31.8482, which is 0.0518 behind the walls' layout face) to the floor's other end;
  - the row before it: the same width, from the floor's end (z -31.9182) to 0.06 m inside the row under the wall
    (z -31.7882), its top `lowM` 0.02 under the landing's top (y -2.22). The landing is read from the layout by its
    name (`floorBefore`). Without it the ground was open before the walls' feet: MEASURED in a first try with three
    rows, looks straight down between the landing's worn edge and the walls' worn surface ended on nothing at up to
    116 of 130 places across (x 1.2225 to 1.7975, z -31.9025 to -31.8725).
- MEASURED (Blender 4.5.17, the script of agent/walk-rooms-bake at `bed5407a89d37f2ca6f8b555931ab324b2c52251`, the
  layout of main at `ad22a5e4efe84fdc594cdce0f0360d6d970a34e8`; two runs gave the same bytes):

  | Floor | Film: bytes, triangles | Rough: bytes, triangles | Bounds of the film file, m (x; y; z) |
  |---|---|---|---|
  | 6 | 26,892, 442 | 23,164, 360 | -1.7967 to -0.5727; -2.4977 to -1.9982; -31.9210 to -31.5265 |
  | 7 | 26,892, 442 | 23,160, 360 | 0.5746 to 1.8001; -2.4998 to -1.9967; -31.9199 to -31.5276 |

  - sha256, film: 6 `6c354eabab7a9c3d022a9f47f2ddc54d915da1813bb721f0b8a7e92620adb8f1`, 7
    `45a8ee80a3301dae87d00ebfe276202d037f26cbf55f05e31f4a04567e754ebd`.
  - sha256, rough: 6 `4b3610904fd22d797fe82f46d48c3767857cd3ddac8b911cb81311c639b46c2d`, 7
    `da9704c5dacb1bc7295ad38071c731452e92ce884ac768ba7ae8caf3903fde6e`.
  - Floors 1 to 5 of the same runs: the sums this file gives for them above, each one met.
  - The faces. Rays along the way from the room, on a grid of 0.0025 m, across from x 1.2 to 1.8 at each side, from
    the landing's top to the floors' top (19,200 rays a side and set), against the made walls of that side as they
    stand on agent/flooded-floor (the entry wall and the stair side wall; a wall's surface is the first face a ray
    meets that looks more toward the room than any other way). The stone lies before a wall's surface at 0 rays, in
    both sets. Where a ray meets both, the stone lies behind by 0.0066 m at the least (the right stone, rough set, in
    the lowest 0.04 m; 0.0067 film; the left stone 0.0087 film, 0.0094 rough); above the lowest 0.04 m the least is
    0.0091 right and 0.0130 left (film), 0.0090 and 0.0137 (rough). With `shortM` 0.08 the least was 0.0166; 0.06
    puts the row before the walls' surface (0.0496 deep at the right).
  - Not judged, counted: where a ray meets the stone and no wall face that looks toward the room. In the film set
    the stone stands before the walls' layout face there at 495 rays at the left, all between x 1.2012 and 1.2162,
    and at 50 at the right, all at x 1.2012: the slab in the made mouth, which is wider than the layout's. At every
    other such ray the stone lies behind the layout face (under the walls' worn feet and beside their worn corners).
  - The fourth row's highest point: y -2.2228 (6) and -2.2234 (7), in both sets: nothing of it stands over the
    landing's top.
  - The tops, by looks straight down on a grid of 0.005 m, x 1.1525 to 1.8, every made file of the room near: from
    z -31.9125 to -31.8225 the only looks that end on nothing or deeper than 0.05 m under the landing lie at the
    stones' far side (x 1.7925 to 1.7975, the worn side and corner of a stone whose box ends at 1.8), as they did
    before. At z -31.9175, the stones' worn end under the landing's worn edge, 7 looks of 130 at the left and 56 at
    the right do (the film set; before: 7 and 59): at the right the landing's own edge is broken away between x 1.31
    and 1.60, and looks before the stones' end (z -31.9275 and -31.9225) end on nothing there at 12 and 13 places,
    with these stones and with the ones before. That is the landing's, not these floors'.
- Left open, MEASURED and not mended: beside the walls' worn corners at the mouth the slab does not reach the made
  stair wall's foot, and what lies under the look there is the fourth row, 0.22 m under the floor: at 9 of 76 places
  along each stair wall (z -31.8907 to -31.8457), 0.0074 to 0.0408 m wide at the left, 0.0058 to 0.0126 m at the
  right, and 0.1284 m at one place at the right where the wall's corner is worn away at the room's face. A slab wide
  enough to fill them would stand before the walls' worn corners.
- No solid moves and no floor changes: the stones are drawn only.

## Floors 6 and 7: the low row cut back, a lip under the landing's edge (the lead's ruling FF-26, point 4)

Dec 14, 2026. The lead's ruling FF-26, point 4: "The stones' low row must not lie in the plane of the landing's worn
top where the two overlap in plan: lower it or cut it back, whichever is the smaller change". Floors 1 to 5 are the
bytes they were.

- What was wrong, MEASURED on agent/flooded-floor at `dd8bb06f5919f974aaf3cb32e29eafbd7cabdf59` with the words of
  src/scenes/flooded/whole-width.test.ts (`lapOf`, PLANE_M 0.005, LAP_M 0.001): the fourth row began at the floor's
  end (z -31.9182), 0.0182 before the walls' layout face, which is the end of the landing's box (z -31.9). There it
  lay under the landing's worn edge. Where up-looking faces of the two share a field in plan (z -31.9167 to
  -31.9068) the landing's lie between y -2.2494 and -2.2063 and the row's lay between -2.2285 and -2.2234: in one
  plane over more than LAP_M at 1 pair of faces (floor 6) and 3 (floor 7) in the film set, 2 and 2 in the rough set.
- How each is laid now (`underWall.cutBackM`, `underWall.lipLowM`; joined-floors-shapes.py): five rows of one name,
  so one part and one file as before. The slab, the bed and the row under the wall are as they were.
  - the fourth row, cut back: it begins `cutBackM` 0.025 behind the floor's end (z -31.8932, which is 0.0068 behind
    the landing's box) and runs to z -31.7882 as before, its top `lowM` 0.02 under the landing's top (y -2.22) as
    before. It shares no field in plan with an up-looking face of the landing any more;
  - the fifth row, the lip: the same width, from the floor's end (z -31.9182) to 0.06 m inside the fourth row
    (z -31.8332), its top `lipLowM` 0.07 under the landing's top (y -2.27), down to the floor's foot.
- Which of the two the ruling names: cut back, by 0.025 m; and under the landing's edge, where the ground must stay
  closed, lowered by 0.05 m (from 0.02 to 0.07 under the landing's top). Neither alone:
  - cut back with no lip, the ground lies open in the first 0.025 m behind the floor's end, where measure 7 of that
    test looks straight down from 0.0066 m behind the end on;
  - the whole fourth row lowered to 0.07 and not cut back (a try, MEASURED, not kept): no pair in one plane either,
    but the slot between the row's top and the walls' worn feet (about y -2.19) grows from about 0.03 m to 0.08 m
    along the whole wall. Counted by looks from the landing (7,818 eyes, 0.4 m to 1.9 m high, 4,800 points of the
    ground before the walls' feet, 37,526,400 looks, the film set, every made file of the room): the looks that end
    on no face of the room rose from 703,675 to 1,000,445 at the left and from 431,754 to 570,802 at the right, and
    in the part at the right where the landing's own edge is broken away (x 1.31 to 1.60) from 63 to 23,385. With
    the row cut back and the lip they are 788,025 at the left, 482,879 at the right and 1,802 in that part: more
    than before by what leaves sideways through the 0.025 m between the landing's edge and the cut row, out past
    the stones' far side (x 1.8), where no made file of the room stands under the entry walls. Those looks end in
    shade behind the room, not judged here.
- MEASURED (Blender 4.5.17, the script of agent/walk-rooms-bake at `bed5407a89d37f2ca6f8b555931ab324b2c52251`, the
  layout of main at `ad22a5e4efe84fdc594cdce0f0360d6d970a34e8`; two runs gave the same bytes):

  | Floor | Film: bytes, triangles | Rough: bytes, triangles | Bounds of the film file, m (x; y; z) |
  |---|---|---|---|
  | 6 | 33,060, 550 | 28,504, 450 | -1.7967 to -0.5727; -2.4977 to -1.9982; -31.9210 to -31.5265 |
  | 7 | 33,060, 550 | 28,500, 450 | 0.5746 to 1.8001; -2.5001 to -1.9967; -31.9199 to -31.5276 |

  - sha256, film: 6 `fbf3a09cbd2186e37606acd27bdc28da824990c7fec9b980b6365aafb89fd962`, 7
    `47c5360b0643d6585dec58b979941a5a54b25f5f06578f5db00017cbaf60c09e`.
  - sha256, rough: 6 `d9a9f3d70d82c0b9372f472321cec0acc9ca01a0dfd96bf72bb1fc2dfdab2490`, 7
    `61879e8c1a56c3688bb6e435e0c239cb81473593318f0cf5f07bbcfb48c804bb`.
  - Floors 1, 2, 4 and 5 of the same runs: the sums this file gives for them above, each one met. Floor 3 is the
    door script's on agent/scenes-far-bake and is not taken from this run.
  - Pairs of faces of a stone and of the landing that look the same way and lie in one plane (PLANE_M) over more
    than LAP_M: 0, in both sets, both stones (before: 1 and 3 film, 2 and 2 rough). Where the lip lies under the
    landing, its highest point lies 0.0718 m (6) and 0.0723 m (7) under the landing's top in the film set, 0.0718
    and 0.0721 in the rough set; the landing's faces over it lie 0.0286 m (6) and 0.0402 m (7) over it at the least
    in the film set, 0.0393 and 0.0402 in the rough set.
  - Measure 7 of that test (no face before the made walls; the ground closed before and under their feet) holds as
    it did: the stone behind the walls' surface by 0.0094 m (6) and 0.0070 m (7) at the least in the film set,
    0.0101 and 0.0070 in the rough set; 22,748 looks down a stone, none on nothing.
- No solid moves and no floor changes: the stones are drawn only.
