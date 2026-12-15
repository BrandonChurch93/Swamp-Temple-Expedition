# The flooded room, shut at its walls: sheets laid into made files that stand already

The lead's rulings FF-32, FF-37, FF-39, FF-41, FF-44, FF-47, FF-50, FF-51, FF-64, FF-67 and FF-70 of Dec 14, 2026
and FF-73 of Dec 15, 2026 ("The room is shut at
its walls: the holes are closed at the room's own walls, floor and doors, and no other unit is moved, hidden or
changed to mend it"). Nobody has looked
at it: no render, no picture written, drawn or opened. Every number here was measured by casting looks against the
made files, by the case `src/scenes/flooded/shut.test.ts` of the line `agent/flooded-floor-shut`.

## What it is

- `shut.mjs` lays flat sheets into 16 made files of each set (32 files), with no run of the modelling program, and
  writes the rows of the two tables `models.json` that name them. `shut.json` is its table: for each file the
  sheets, the sha256 of the file taken in (set by set) and the script that made that file before, as the register
  named it until now (`madeBy`).
- The command, from this branch, node 20, no package:
  `node pipeline/blender/flooded/shut.mjs <public/models/flooded of the tree> <the folder to write>`
- The files taken in are those of `agent/flooded-floor` at `80287af47fc894f8a152e5c76d21a76eb5c3074d`.
- A file whose sha256 is not the one the table names is REFUSED and nothing is written: the sheets cannot be laid
  twice, or on another bake. To lay other sheets, take the same files in again and change the table.
- Every earlier corner and face of a file stays as it was, byte for byte (the script reads its own file back and
  compares); the new corners and faces follow them in the first mesh of the file and wear its surface,
  `wet-wall-block-stone`. A new corner carries what a plain face of the room's bake carries: the normal of its
  side, the plane's UV in metres, that UV's tangent, the colour 0, 1, 0, 1 and, where the mesh has a tone, the
  tone 1.
- Run twice on the same files, it writes the same bytes (MEASURED Dec 14, 2026: 32 files, the same 32 sums; with
  the fourth pass: 34 files, the 32 made files and the two tables, the same 34 sums).
- 51 sheets stand in the table: 25 of the first pass, 21 of the second (the heads of the walls and the two ends
  of the stair side walls), 2 of the third (the two top corners of the side doorway, FF-64, point 4) and 3 of the
  fourth (the end faces at the stair's mouth, FF-70, point 2). The table has no writer: it is written by hand and
  is the source; `shut.mjs` reads it and writes the made files and the rows of `models.json`. The table is laid whole on the files taken in each time, so a sheet of an earlier pass
  can be changed or left out in the table: one was, see the row of the lid below.

## Why each sheet stands where it does

Metres, in the frame of `world/layout.json`: x across (left is negative), y up, z along. The room's floor stands at
y -2.2, its water at -1.2. A made file may stand 0.15 out of its thing's box (`proudM`, held by
`src/scenes/flooded/made.test.ts`, which asks for less than 0.15); every sheet stays within 0.145, so the sheets
over a wall's head end at 1.645 over a box that ends at 1.5, and at 3.545 over one that ends at 3.4.

| Hole, as the case found it on the files taken in | Sheets | Seen from the room? |
| --- | --- | --- |
| Under the shut far door: the door's block is a plain box with its foot at -2.2, the stone under it lies lower | 1 riser in `floor-joined-where-the-layout-lists-none-3.glb`, z -38.93, y -2.45 to -2.2 | no: under the door's foot |
| The feet of the back walls beside the far door: the made blocks end at about -2.19, the ledge's worn top lies lower | 1 foot sheet in each back-wall file, z -38.922 (clear by more than 0.005 of the front of the stone under the door, which stands at -38.910 to -38.914 beside the door, and of the riser at -38.93: measure 6 of whole-width.test.ts), y -2.345 to -2.0 | under the water, at the wall's foot |
| The two far corners: in the layout the side wall and the back wall meet only at an upright edge and the corner behind it is empty; the made stones leave a slit of 0.03 to 0.11 m there, floor to top | 2 sheets a corner in the back-wall files: z -39.0 behind the back wall's face, and x -2.19 / 2.19 inside the side wall's stone, y -2.345 to 1.6 | only as stone at the back of the slit |
| The two near corners, between the side wall's near end and the entry wall | 1 sheet in each entry-wall file, x -2.115 / 2.115, z -31.965 to -31.835, y -2.3 to 1.6 | only as stone at the back of the slit |
| The shut far door, at its sides: the block's sides stand at x -0.7 and 0.7, the made jambs at 0.717 to 0.76 | 2 tongues in the door's own file, z -39.2, x 0.70 to 0.765 and its mirror, y -2.345 to 0.4; they ride with the door | no: inside the jambs' stone |
| The shut far door, over its top and beside the wall above it: the door's top stands at 0.400, the made underside of the wall above at 0.413 to 0.49; that wall's made ends stand 0.05 to 0.09 inside the jambs | in `back-wall-above-the-far-door.glb`: 1 lip, z -39.2, x -0.765 to 0.765, y 0.4 to 0.55; 2 side sheets, x 0.64 to 0.765 and its mirror, y 0.55 to 1.6; 2 caps over the slits at y 1.5 | THE LIP IS SEEN when the door is down: it hangs 0.01 to 0.09 under the made underside of the wall above the doorway, in the middle of the wall's depth, in the wall's own stone; its lower edge stands at the door's top, 0.400 (the lead's ruling FF-39, point 2) |
| The feet of the left wall along the ledges and at the side doorway's jambs | 1 foot sheet in each left-wall file, x -2.10, y -2.345 to -2.0; skirts and returns under the jambs in the widened ledge's file and the kerb front's file, x -2.12, y down to the files' own depth | under the water, at the wall's foot |
| Under the left wall by the pool, where the wall's box ends at the floor's height and the pool's bed lies lower | a foot course in `left-wall-near-part.glb`: a riser at x -1.905, z -36.0 to -33.1, y -2.345 to -2.2, and its sole at y -2.345 | yes, under the water: a course of the wall's own stone, 0.145 before the wall's face and 0.145 deep (the lead's ruling FF-37, point 6) |
| The head of the back wall under the opening of the roof: the made head stones stand at 1.44 to 1.49 with joints between them, the wall's box ends at 1.5 and no roof stands over it across -1.6 to -0.4 | 1 lid, flat at y 1.5, z -39.5 to -38.9, turned down: x -1.7 to -0.7 in `back-wall-left-of-the-far-door.glb` and x -0.7 to -0.3 in `back-wall-above-the-far-door.glb`. It reaches 0.1 past the opening at each end, because the made roof slab begins short of its box there (FF-51, point 2). THE LEFT CAP OF THE SLIT IS LEFT OUT of the table: it lay wholly inside the lid, in the same plane (FF-51, point 3); the right cap stays | from below only, through the joints of the worn head: the wall's own stone, 0.01 to 0.06 over the made head stones |
| The heads of the back walls under the roof: the roof's made underside stands at 1.545 to 1.56, the head stones at 1.44 to 1.49 | strips at z -39.2, the middle of the wall's depth, turned to the room: under the roof y 1.35 to 1.645 (x -2.19 to -1.7 left, x -0.3 to 0.64 above the far door, x 0.765 to 2.19 right); under the lid y 1.35 to 1.5 (x -1.7 to -0.765 left, x -0.64 to -0.3 above the far door) | yes: a band of the wall's own stone between the head stones and the roof, 0.05 to 0.12 high, 0.3 behind the wall's face |
| The heads of the two entry walls, which stand outside the room's roof: box top 1.5, nothing over it | a hood in each entry-wall file (FF-44): a lid at y 1.645, x 1.3 to 2.645 and its mirror, z -31.9 to -31.6, turned down; a back at z -31.6, y 1.35 to 1.645, turned to the room; an outer side at x 2.645 and its mirror, turned inward. The hood begins at 1.3 and not at the wall's end 1.2, so that its edge stays 0.1 inside the stair side wall's stone | yes: the back is the wall's own stone over the entry wall's head, 0.3 behind its face, 0.15 high over the box |
| The heads of the side walls under the roof | 1 strip in each file of the left wall (`left-wall-near-part.glb` z -36.1 to -31.9, `left-wall-above-the-doorway.glb` z -37.3 to -36.1, `left-wall-beyond-the-doorway.glb` z -38.9 to -37.3) at x -2.35, and 1 in `right-wall.glb` at x 2.35, z -38.9 to -31.9: the middle of the wall's depth, y 1.35 to 1.645, turned to the room | as the strips of the back walls. NOT HELD BY THE CASE YET: see the open rows |
| The room end of each stair side wall under the stair's roof: sight lines crossed z -31.9 at 1.203 to 1.294 across and 3.401 to 3.501 up, over the wall's box top 3.4 | 1 upright sheet in each stair-side-wall file at z -31.895, x 1.2 to 1.8 and its mirror, y 3.25 to 3.545, turned to the stair, +z (FF-47, point 4). It stands in place of a strip for these two walls | from the stair: the wall's own stone over its head at its room end |
| The hall end of each stair side wall: the made stones at the wall's end are worn, with open joints deeper than 0.15, and sight lines left through the wall's inner side there | 1 upright sheet in each stair-side-wall file at x 1.21 and its mirror, 0.01 behind the wall's inner side, z -28.7 to -28.6, y -2.2 to 3.545, turned inward (FF-50, point 1: this way alone, no sheet across the end; since the fourth pass a sheet across the end stands as well, see the last row of this table) | only as stone at the back of the open joints |
| The two top corners of the side doorway (FF-64, point 4): the made stones of the wall above the doorway and of the wall at each side of it leave a joint open through the whole thickness of the wall, over the head of the doorway. Far corner, between `left-wall-beyond-the-doorway.glb` and `left-wall-above-the-doorway.glb`: stone to stone 0.0045 to 0.0083 at the room's face, 0.03 to 0.10 inside. Near corner, between `left-wall-above-the-doorway.glb` and `left-wall-near-part.glb`: 0.02 to 0.10. Sight lines left the wall's back at x -2.65, 0.8 to 1.5 up, over the side passage's roof, onto nothing | 1 upright sheet a corner in `left-wall-above-the-doorway.glb`, x -2.6 (0.05 inside the wall's back), y 0.5 to 1.6, turned to the room: z -37.4 to -37.24 at the far corner, z -36.18 to -36.02 at the near one. Each stands 0.10 and 0.08 past the end of its wall's box along and 0.10 over its top; none of it stands under the head of the doorway, 0.5 | only as stone at the back of the joint |
| The end faces at the stair's mouth (FF-69, FF-70, point 2): at the plane z -28.6 the worn ends of the two stair side walls and of the stair roof left a slit open beside the mouth's rectangle and over it, and sight lines from the room crossed the plane up to 0.0859 beside the rectangle (0.1245 at a grid 3 times as fine) onto unit roots | 1 upright sheet on the end face of each stair side wall, in `stair-side-wall-left.glb` and `stair-side-wall-right.glb`: z -28.6, x 1.2 to 1.8 and its mirror, y -2.2 to 3.4; 1 on the end face of the stair roof, in `stair-roof.glb`, the first sheet of that file: z -28.6, x -1.8 to 1.8, y 3.4 to 3.55. All three are turned to the hall, -z, and lie in the plane itself, set back by 0. The wall sheets end at the wall's box top 3.4 and the roof's sheet lies over both of them, so the three cover x -1.8 to -1.2 and 1.2 to 1.8 from -2.2 to 3.55 and the band over the mouth from 3.4 to 3.55, no sheet lies over another, and no sheet leaves its file's box | from the room: flat stone of the wall's own surface at the back of the worn edge, where unit roots' stone showed before. FROM THE HALL AND FROM THE THRESHOLD THE SHEETS ARE SEEN (the page draws a sheet from both sides): see the fourth pass and the row for the quality pass below |

## The second pass, measured

Dec 14, 2026, by the case's own casting against the files of `agent/flooded-floor-shut` at `cab6954a`, both sets
(film set first, the rough set in brackets), no picture:

- Before the second pass 7098 (7173) sight lines of the case ended on another unit past a head of a wall or in the
  rest. With the 46 sheets laid, cast again on the made files: 0 (0).
- The lid's reach past the opening: with none, 71 (71) are left (65 above the far door, 6 left of it); with 0.03,
  1 (1); with 0.05, 0 (0). Laid: 0.1.
- The hall-end sheet, across: 1.19 to 1.24 reads 0 (0); at 1.245, 0 (1) is left; at 1.4, 37 (50). Its start along:
  -28.6625 or further from the end reads 0 (0); -28.66 leaves 10 (10). Its end along: -28.635 or nearer the end
  reads 0 (0); -28.64 leaves 109 (127). Its top: 3.4 or higher reads 0 (0); 3.35 leaves 0 (1). Laid: across 1.21,
  along -28.7 to -28.6, top 3.545.
- Without the hall-end sheets, the rest: 124 (149), and past the head under a roof, kept aims: 12 (14).

## The third pass, measured

Dec 14, 2026, on the files of `agent/flooded-floor-shut` at `52568df8` and again with the two sheets laid, both
sets (film set first, the rough set in brackets), no picture. Sight lines from the case's own 291 eyes through a
grid 0.005 apart on the plane of the side doorway, 0.15 to each side of each jamb line, from 0.3 under the head to
0.3 over it at the far corner and 0.8 over it at the near one:

| Sight lines that end on nothing | Before | With the two sheets |
| --- | --- | --- |
| Far top corner | 95 (107), from 3 standing places | 0 (0) |
| Near top corner | 530 (536), from 1 standing place | 0 (0) |

- A grid 0.01 apart over the whole height of the doorway, floor to 1.5: sight lines that leave the wall's back over
  the head of the doorway onto nothing: far side 254 (278), near side 104 (106) before; 0 (0) and 0 (0) with the
  sheets. The other sight lines that end on nothing there are as they were: 2980 (3239) and 3249 (3290) go down
  under the sill, 32 (38) and 83 (83) run through the doorway into the side passage, 20 (22) and 21 (24) pass a jamb
  at its foot, lower than 0.006 over the floor.
- The case's own grid: the sight lines that end on nothing fell from 53962 (61661) to 53952 (61651) at the kept
  aims: 5 (5) and 3 (3) through the near corner and 2 (2) through the far one are gone. The row
  `through an opening the layout names`, side doorway onto unit sideroom, fell from 1174 (1177) to 1151 (1159): 23
  (18) sight lines had passed the two joints onto the side passage's stone and were counted as allowed.
- Where the sheets stand was read from the sight lines themselves: at x -2.6 they lie at z -37.344 to -37.300 and y
  0.685 to 1.472 (far), z -36.111 to -36.099 and y 0.999 to 1.559 (near). At x -2.5 four of the far ones are still
  under the head of the doorway; at x -2.64 some stand over 1.5. Tables on the builder's machine:
  `out/sidecorner-film-before.txt`, `-after.txt` and the like for the rough set and the wide grid.

## The fourth pass, measured

Dec 14 and 15, 2026, on the files of `agent/flooded-floor-shut` at `c4409bef` and again with the three end sheets
laid,
both sets (film set first, the rough set in brackets), no picture. Asked by FF-67, point 4 (the mend at the cause);
FF-69 found that a lining on the mouth's edge stops none of the sight lines and that sheets on the end faces stop
all of them; FF-70 ruled the end sheets and lifted FF-50, point 1 for these three sheets alone.

| Sight lines of the case's own grid at the stair's mouth | Before | With the three sheets |
| --- | --- | --- |
| Kept aims, beside the rectangle and past the plane | 8750 (9452) | 0 (0) |
| Further aims, beside the rectangle and past the plane | 76 (90) | 0 (0) |
| Kept aims, inside the rectangle | 10050 (10218) | 10050 (10218) |
| Further aims, inside the rectangle | 30 (38) | 30 (38) |
| Kept aims, ended short of the plane | 17999 (16617), the farthest 0.0638 | 17999 (16617), the farthest 0.0638 |
| Further aims, ended short of the plane | 2847 (2836), the farthest 0.0617 | 2847 (2836), the farthest 0.0617 |

- The rest and the rows of a wall's head read 0 (0) before and after. The side doorway's 1151 (1159) and the sight
  lines that end on nothing, 53952 (61651) and 175 (156), are as they were. No sight line inside the rectangle of
  the mouth is stopped.
- The case's ceilings beside the rectangle went down with it, in `src/scenes/flooded/shut.test.ts`: 8750 to 0 and
  76 to 0 in the film set, 9452 to 0 and 90 to 0 in the rough set. The ceilings of the part ended short stand.
- A grid 3 times as fine (6552 standing points): beside the rectangle and past the plane 0 (0) at the kept aims and
  0 (0) at the further aims, where the farthest was 0.0943 (0.1182) and 0.0984 (0.1245) before. Ended short: 3855525
  (3517604) and 786251 (763922), the farthest short 0.0647 (0.0647) and 0.0642 (0.0642), the farthest beside
  0.0737 (0.0749) and 0.0734 (0.0758).
- THE PART ENDED SHORT IS NOT MENDED (FF-67, point 4 (e)): those sight lines end before the plane on unit roots'
  own stone, which stands into the mouth: its arched head 12869 (11603), its broken left jamb 2883 (2854) and its
  broken right jamb 2247 (2160) at the kept aims; its arched head 2847 (2836) at the further aims. No sheet of this
  room stands there, and another unit's stone is not moved here.
- Tried and not laid (FF-69): a lining on the edge of the mouth, square to the plane, stops 0 (0) of the 8750
  (9452); set 0.01 back it stops 7591 (7877), leaves 1159 (1575) and stops 29 (31) sight lines inside the
  rectangle.
- One plane (FF-70, point 6): no drawn face of the made stone lies in one plane with a sheet over any area. The
  walls' own end stone stands 0.0073 and 0.0081 behind the sheets. The riser of the first step down lies in the
  same plane between the two wall sheets and meets them at edges only. Two faces of unit roots' arched head lean
  across the left sheet at 4.8 and 10.9 degrees (4.7 and 5.7), at x -1.62, y 2.61: 0.0019 (0.0035) square metres
  of them lie within 0.005 of the sheet. Setting the sheet back makes it worse (0.0043 (0.0078) at 0.0025; 0.025
  (0.024) at 0.005; 0.211 (0.209) at 0.01), so the sheets are set back by 0. A known small place (FF-73, point 3).
- THE BAND BESIDE A RECTANGLE IS NARROWED FROM 0.15 TO 0.10 (FF-73, point 4, Dec 15, 2026): `shutBesideOpeningM`
  in `config/showcase.json` of `agent/flooded-floor-shut`, read by the case alone. With the end sheets no sight
  line crosses a plane beside a rectangle, and the number bounds only how far beside the rectangle a sight line
  that ended short stands: 0.0615 (0.0620) at the case's own grid, 0.0737 (0.0758) at the finer one, where it
  still grew at the last step; the margin over that most is 0.024. With 0.10 every row of the case reads as with
  0.15, in both sets. The number short of the plane stays 0.10 (the farthest 0.0647).
- Tables on the builder's machine: `out/measures-ff-71.txt`, 49879 bytes, sha256
  485e2c88d28cbc0fad6eb0f8a72b06219d960147f61f8a7800b09f31224b0186, and `out/measures-ff-72.txt`, 89297 bytes,
  sha256 286ddecfe73edb26b11350d0bda08f48dbb1067131ef2ef5b25ef6ed428f06a1.

## What stays open

- The band below the foot course by the pool: a wall's file may reach 0.15 under the wall's foot and no lower; below
  that the layout has nothing at the pool's left side. The case counts the looks through it apart and holds them
  by a ceiling (2 in the film set, 1 in the rough set, at the case's grid). Left to the quality pass (FF-37, point 6).
- CLOSED by the third pass (FF-64): the notch at the head of the side doorway, which stood here as left to the
  quality pass (FF-39, point 5), and the joint at the far top corner, which was found on the same day. See the
  third pass above.
- The layout leaves the two far corners empty: a finding for the layout, not mended here (FF-39, point 1).
- Sheets the case does not hold yet (FF-51, point 4). Of the 21 sheets of the second pass, these 7 stop none of the
  7098 (7173) recorded sight lines first, and with any one of them taken out alone the count stays 0 (0):
  `strip under the roof, back wall left` (crossed by 2 (0), each stopped before it by the lid);
  `hood of the entry wall, left: outer side`; `hood of the entry wall, right: outer side`;
  `strip under the roof, left wall, near part`; `strip under the roof, left wall above the doorway`;
  `strip under the roof, left wall beyond the doorway`; `strip under the roof, right wall`.
  They are laid as ruled. The sight lines over the side walls' heads that the case records are stopped first by
  the lids and the backs of the two hoods.
- The made roof slab beside the opening over the back wall stops short of its box (FF-51, point 6): the layout's
  opening is x -1.6 to -0.4; the made slab begins at -1.63 on the left and at -0.37 to -0.34 on the right. The lid
  covers it; the slab is not mended here.
- Both stair side walls end short of their box at both ends (FF-50, point 5): at the hall end, z -28.6, the
  farthest made corner stands 0.0081 (left wall) and 0.0073 (right wall) short; half of the end face lies within
  0.035 and 0.033 of the end, three quarters within 0.057 and 0.040; 50 and 43 sample lines run deeper than 0.15
  into open joints. At the room end, z -31.9: 0.0084 and 0.0095 short. Film set; table by wall in
  `out/stair-ends.txt` of the builder's machine, 2912 bytes,
  sha256 4022aa49c89917bf981a6109c677ef497c0ac7e7fc3e326dec0b366fe6571099. Not mended here.
- Stone of unit roots stands 0.001 to 0.022 inside this room's bound at the hall end (FF-50, point 5): z -28.622 to
  -28.601, x 1.35 to 1.47, y 2.6 to 3.2. Another unit's stone: not moved here.
- THE END SHEETS ARE LAID (FF-69 and FF-70 of Dec 14, 2026; laid Dec 15, 2026): one sheet on the end face of each stair side wall and
  one on the end face of the stair roof, all at z -28.6, because the sight lines that crossed the plane of the
  stair's mouth beside its rectangle left through those worn end faces, and a sheet on them stops every one where
  a lining on the mouth's edge stopped none. This row said until then that the end faces had no sheet (FF-50,
  point 1): a sheet there, tried alone before the sheets behind the inner sides stood, had left 6 (14) sight lines
  of the rest and 0 (1) past the head. FF-70, point 3 lifted FF-50, point 1 for these three sheets alone; it
  stands for all else. With the sheets behind the inner sides and the end sheets together the rest and the heads
  read 0 (0). See the fourth pass above.
- ONE ROW FOR THE QUALITY PASS: THE END SHEETS SHOW FROM THE HALL (FF-70, point 5, and FF-73, point 3). The page
  draws a sheet from both sides, as flat stone of the surface `wet-wall-block-stone`. Sample points 0.025 apart
  on the three sheets, 11616 of them, each tried from every standing place at three heights:
  from unit roots' 412 standing places in the hall, 204160 (216271) of 14357376 lines end on a sheet first: the
  left wall's sheet at 499 (528) of its 5376 points, the right wall's at 393 (420), the roof's at 91 (95) of its
  864; 718 of the 892 wall points seen lie within 0.15 of the mouth's edge (film set). From the threshold, this
  room's own floor at the top of the stair between z -28.6 and -28.0, 21 standing places: 33005 (33954) of 731808
  lines; the left sheet at 1440 (1511) points, the right at 896 (947), the roof's at 88 (89). Before the sheets
  the same lines from the hall ended on this room's worn stone within 0.1 behind the plane (164714 of 204160,
  film set) or deeper in its joints, and 6 on nothing. Nothing of unit roots was changed for it. The jamb sheets
  end at 3.4 and the roof's sheet lies over them (taken, FF-73, point 3). The two leaning faces of unit roots'
  arched head at the left sheet are a known small place (the fourth pass above). UNKNOWN: how the flat sheet
  reads beside the worn stone; nobody has looked, no picture was opened.
- The case's row of the openings counted looks through the worn hall end of the stair side walls as allowed. AS
  IT WAS FOUND AT THE SECOND PASS: the case let a look pass within 0.15 beside an opening's rectangle. With the
  hall-end sheets laid, the row
  `through an opening the layout names` fell from 54091 (54570) to 37973 (37464) at the kept aims and from
  4285 (4315) to 2953 (2964) at the further aims, all of it in `From the hall, down the stair, onto roots`. Cast
  on from behind the sheets, those 16118 (17106) and 1332 (1351) looks pass the plane of the stair's mouth at
  1.21 to 1.35 from the middle; none within the opening's own 1.2. No number of the case was changed for it then,
  and this row ended that the finding was not mended here.
  WHAT IS SO SINCE (FF-77, point 3 (a)): (1) the case reads two numbers of its own for this row, prints the
  allowed row in three parts for each opening, and its case (i) holds the two parts outside the rectangle by
  ceilings (FF-58, row 3, and FF-61, point 4; `agent/flooded-floor-shut` at `c4409bef`); (2) the three end sheets
  of the fourth pass stop every look that crossed the plane beside the rectangle, 8750 (9452) at the kept aims
  and 76 (90) at the further aims down to 0 (0) and 0 (0), and the ceilings beside stand at 0 (FF-70); (3) the
  band beside a rectangle is 0.10 and no longer 0.15 (FF-73, point 4). The row
  `through an opening the layout names` now reads 29200 (27994) at the kept aims and 2877 (2874) at the further
  aims; of the fall at the kept aims, 23 (18) are the third pass's, at the side doorway (see that pass above).
  WHAT IS NOT MENDED: the looks that end short of the plane on unit roots' stone, 17999 (16617) and 2847 (2836),
  held by their ceilings and no lower; see the one open row of the openings below.
- TWO ROWS FOR THE QUALITY PASS (FF-58, row 3 (f)), measured on the files of `52568df8`, which the third pass did
  not touch at the stair's mouth:
  1. The sight lines that pass between 0.05 and 0.10 beside the rectangle of the stair's mouth. The case allows
     0.15 there. With 0.05 in its place, 4 (4) sight lines of the kept aims would fall into the rest (aimed at the
     thin entry wall above the stair mouth), and of the further aims 28 (23) into the row of a wall's head under a
     roof and 12 (16) into the rest, at the two stair side walls; all onto unit roots. With 0.10 no row moves.
     With the end sheets laid: with 0.05, 4 (4) of the kept aims into the rest, and of the further aims 8 (8) into
     the row of a wall's head under a roof and 5 (5) into the rest; with 0.10 no row moves. Since Dec 15, 2026
     the case allows 0.10 there and no longer 0.15 (FF-73, point 4); what is left for the quality pass is the
     band from 0.05 to 0.10.
  2. No row of `made.test.ts` holds the jambs of an opening. That file holds how far a made file stands out of its
     thing's box (less than 0.15; the farthest stands 0.1450, and 22 (22) of the 57 files held stand more than 0.10
     out). Standing out lets no sight line pass; falling short of the box does, and nothing holds how far a made
     edge may fall short of the rectangle of an opening.
- THE ONE OPEN ROW OF THE OPENINGS (FF-61, point 4 (e), and FF-64, points 7 and 9). THE END SHEETS ARE LAID (FF-69
  and FF-70 of Dec 14, 2026; laid Dec 15, 2026): three sheets on the end faces at z -28.6 close the slit at the stair's mouth from the
  room's side, because every sight line that crossed the plane beside the rectangle left through those end faces.
  The row stays open for what the sheets do not close: the part ended short (item 7), the slit as it stands on the
  hall's side of the plane (item 1), what is not cast (item 4) and the sight lines that end on nothing (item 6).
  The items below keep their measures of before the sheets; what the sheets changed is said at the end of each.
  1. The slit at the stair's mouth. At the plane z -28.6, on the hall's side of it (0.0025 to 0.06 before the
     plane), unit flooded's stone (the two stair side walls, the stair roof) ends short of the stone of unit roots
     (its far wall of the way on, broken jambs, arched head). Sample points 0.025 apart along each edge, a line
     run sideways from each: left jamb, 136 points: no stone at all at 39 (39), a run of 0.15 to 0.5 at 15 (15),
     more than 5 at 1 (1). Right jamb: more than 5 at 42 (42), 0.15 to 0.5 at 9 (6). Head, 96 points: 0.15 to 0.5
     at 22 (22), the most 0.376, onto unit roots. Sill: the most 0.0721 (0.0699). On the room's side of the plane
     the jambs are closed, stone within 0.01. With the end sheets: the same measure gives the same counts, byte
     for byte, since its lines run on the hall's side of the plane and beside a sheet that has no thickness. On
     the hall's side the slit is as it was; the sheets shut it at the plane.
  2. What passes it. The farthest a sight line passed beside the rectangle and ended on another unit: 0.0859 at
     the case's own grid, 0.0984 (0.1245) at a grid 3 times as fine, and it still grew at that last step. Short
     of the plane: 0.0647 (0.0647) at the finer grid. Of the sight lines that end on nothing at the finer grid,
     911 (1096), every one crosses the plane inside the rectangle of the mouth; none passes by the slit. With the
     end sheets: no sight line passes beside the rectangle and past the plane, 0 (0) at both grids; the farthest
     beside is of the part ended short, 0.0615 (0.0620) at the case's own grid and 0.0737 (0.0758) at the finer
     one; short of the plane 0.0647 (0.0647) as before; on nothing at the finer grid 911 (1096) as before.
  3. The far door's corners. With the door's own shut block in place, as the case walks the way in: 177920
     (177920) lines through a grid 0.0125 apart, square on and slanted, all end on unit flooded. With the block
     left out, 77463 (77587) end on another unit and 404 (487) on nothing: the block alone closes them.
  4. Not cast: a sight line that crosses the plane of the mouth more than 0.15 beside the rectangle without
     passing the box 0.15 deep before the mouth.
  5. The two top corners of the side doorway: closed by the third pass, 0 (0) left at both; nothing of them
     stands in this row.
  6. The sight lines of the case's own grid that end on nothing and stay as they are (FF-64, point 9), after the
     third pass 53952 (61651) at the kept aims and 175 (156) at the further aims; no row of the case holds a
     sight line that ends on nothing. Down past the feet of the walls: 53806 (61476), left to the quality pass
     (FF-26, FF-28, FF-37). Beside those, 36 (57) at the right wall: 36 (40) enter its face 0.025 over the floor
     at z -38.075 to -37.725 and leave its box by its foot at x 2.105 to 2.285, z -38.441 to -38.069, and 0 (17)
     pass that wall's box by without entering it: the same band, counted apart only because these leave the
     world by its far end and not by its underside. Over the head of a wall
     under a roof: 276 (265). 227 (219) of them enter the inner side of a stair side wall within 0.125 of its
     room end, 2.6 to 3.375 up, leave its box by the top 3.4 at z -31.886 to -31.845, within 0.39 of the inner
     side, and run on through the box of the stair roof, where the made roof stops none of them. 49 (46) enter
     the room's face of the right wall or of the left wall's near part 1.225 to 1.491 up, leave the box by the
     top 1.5 within 0.05 of that face, and run on through the box of the main roof slabs; 20 (20) of them run
     through the boxes of both the main slabs and the back strip, which meet at z -37, the others enter within
     0.1 of the wall's near end, at the entry wall. The side
     doorway: 2 (2), beside the sill within 0.15, going down. The stair's mouth: 6 (6), inside its rectangle.
     One (1) more in the rest. Tables: `out/lookup-film.txt`, 9715 bytes, sha256
     01757f24499a7516b3a41367d35e776a6876d7d7f1542f2a7adc1c9381773fd7, and `out/lookup-rough.txt`, 9731 bytes,
     sha256 13121c34850c4c3e1893034b83e2a033e15508163495650f6e8efdead55f49f5, on the builder's machine.
  7. The counts the case allows outside the rectangle (FF-67, point 3), measured at the case's own grid on the
     files of `c4409bef`. Every sight line outside a rectangle is at the stair's mouth; the other three openings
     read 0 beside and 0 short. Kept aims: inside the rectangle 10050 (10218) at the mouth and 1151 (1159) at the
     side doorway; beside it 8750 (9452), the farthest 0.0458; ended short of the plane 17999 (16617), the
     farthest 0.0638. Further aims: inside 30 (38); beside 76 (90), the farthest 0.0859; ended short 2847 (2836),
     the farthest 0.0617. A sight line that ends short and stands beside too is counted as ended short: 4902
     (4230) kept, the farthest beside 0.0615 (0.0620); 464 (625) further, 0.0581 (0.0582). The case's ceilings
     stand at exactly these counts (the table `OUTSIDE_THE_RECTANGLE_MAY` in `src/scenes/flooded/shut.test.ts`,
     held by case (i), one for each set). This is not a small band: of the allowed sight lines at the mouth,
     26749 of 36799 (26069 of 36287) by the kept aims are outside the rectangle or end short. Such a ceiling
     turns red only when the count grows on the whole; a bake that adds a few and loses a few is not seen.
     With the end sheets, on the files of the fourth pass: beside the rectangle 0 (0) by the kept aims and 0 (0) by
     the further aims, and the ceilings beside stand at 0; inside and ended short as above, and the ceilings of the
     part ended short stand at 17999 (16617) and 2847 (2836). Of the allowed sight lines at the mouth, 17999 of
     28049 (16617 of 26835) by the kept aims end short. That part is not mended (FF-67, point 4 (e)).
