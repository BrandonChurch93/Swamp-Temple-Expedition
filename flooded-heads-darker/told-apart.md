# Can the right wall's heads be told from the back wall's without a second row? (words, no build)

Written by the look's builder, Dec 12, 2026, 3:43 AM MT, to the helper's note n4451, point 2. Nothing was built or
drawn for this. Nothing here says how the heads read.

## Short

By a number the row already has: no. Without a second row: yes, by the maker's own files, which are not mine.

## MEASURED, read from the five files (public/models/flooded/carved-head-on-the-*.glb, read only)

Each head is a file of its own; all five name the one stone. Each carries the maker's mask a point (COLOR_0: red is
moss, green is wet) and the maker's tone a point (`_TONE`, laid onto the row's colour before lichen, moss and
wet). Means over the points of the stone, not weighed by area; the room's water stands at y -1.2. The files' heights are
the world's: world/layout.json has the same heads at the same heights.

| file | moss mask | wet mask | tone | y, lowest to highest | over the water |
| --- | --- | --- | --- | --- | --- |
| back wall, left | 0.173 | 0.600 | 0.965 | -0.85 to 0.05 | 0.35 to 1.25 m |
| back wall, middle | 0.176 | 0.600 | 1.026 | -0.85 to 0.05 | 0.35 to 1.25 m |
| back wall, right | 0.162 | 0.600 | 0.896 | -0.85 to 0.05 | 0.35 to 1.25 m |
| right wall, far (its ring half in the water) | 0.067 | 0.600 | 1.531 | -1.44 to -0.25 | under it to 0.95 m |
| right wall, near | 0.068 | 0.600 | 0.948 | -0.14 to 0.60 | 1.06 to 1.80 m |

## The three numbers asked about

- The moss. The row's mossMaskTimes counts each file's own moss mask. The right wall's files carry under half the
  moss of the back wall's (0.07 beside 0.17), so the number works the wrong way round: more of it lays more moss
  on the back heads than on the right ones. The row's moss01 and its runs fall on every head alike. Said against my
  own take: trial 2 raised mossMaskTimes from 2 to 2.5, and by these figures that fell more on the back heads. In a
  next take I would set it back to 2 or under.
- The wet. Every file has the same wet mask (0.600), and the row has only the wet's gloss (wetGloss01), not its
  dark. The dark band at the water's line (0.35 m, a number of the whole build) reaches the foot of the far right
  head; the back heads' chins stand at its upper edge, the near right head well over it.
- The height on the wall. No line of height parts the walls: the far right head is the lowest of the five, the
  near right head the highest, the back heads stand between. The row has no number of height of its own; the
  build's (moss low by the water, the wet band) are for every surface.

## Without a second row: the maker's files

- The far right head is paler by its own file: its tone stands at 1.53 where the other four stand at 0.90 to 1.03.
  A tone near 1 there brings that head down by about a third with no row and no number of mine.
- A lower tone and more moss in the masks of the two right wall files would darken those two alone.
- Not mine: public/models/flooded and its script pipeline/blender/flooded/build.py. UNKNOWN: whether a test of
  the makers pins the tone or the masks.

## If a second row: what it touches

Two ways, both the lead's to rule; neither is done.

1. The two right wall files name a stone of their own, and `surfaces.wearByUnit.flooded` gets a third entry. It
   touches the line of `tests/world/flooded-walls.test.ts` that pins that table by name (the line ruled on as ASK
   67, two entries now): it would name three. It needs the makers' files changed too.
2. A table that wears a row by the part and not by the unit (new code of mine in src/world, a new table of the look
   file). STATED, not run: no standing line of mine changes. Said as before in heads.md: a second table beside the
   pinned one does part of that table's work under another name, and goes round what the line pins.

## What I would do first

The maker's tone of the far right head to about 1, and mossMaskTimes back to 2 in my row: the first darkens the
palest head alone, the second gives the back heads some of their light back. One build and one still would show it.
