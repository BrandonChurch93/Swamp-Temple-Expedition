# The flooded room, shut at its walls: sheets laid into made files that stand already

The lead's rulings FF-32, FF-37 and FF-39 of Dec 14, 2026 ("The room is shut at its walls: the holes are closed at
the room's own walls, floor and doors, and no other unit is moved, hidden or changed to mend it"). Nobody has looked
at it: no render, no picture written, drawn or opened. Every number here was measured by casting looks against the
made files, by the case `src/scenes/flooded/shut.test.ts` of the line `agent/flooded-floor-shut`.

## What it is

- `shut.mjs` lays flat sheets into 11 made files of each set (22 files), with no run of the modelling program, and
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
- Run twice on the same files, it writes the same bytes (MEASURED Dec 14, 2026: 24 files, the same 24 sums).

## Why each sheet stands where it does

Metres, in the frame of `world/layout.json`: x across (left is negative), y up, z along. The room's floor stands at
y -2.2, its water at -1.2. A made file may stand 0.15 out of its thing's box (`proudM`, held by
`src/scenes/flooded/made.test.ts`); every sheet stays within 0.145.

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

## What stays open

- The band below the foot course by the pool: a wall's file may reach 0.15 under the wall's foot and no lower; below
  that the layout has nothing at the pool's left side. The case counts the looks through it apart and holds them
  by a ceiling (2 in the film set, 1 in the rough set, at the case's grid). Left to the quality pass (FF-37, point 6).
- A notch at the head of the side doorway, 0.04 to 0.07 m, onto the side passage's own roof: one sheet in
  `left-wall-above-the-doorway.glb` would close it. Left to the quality pass (FF-39, point 5).
- The layout leaves the two far corners empty: a finding for the layout, not mended here (FF-39, point 1).
