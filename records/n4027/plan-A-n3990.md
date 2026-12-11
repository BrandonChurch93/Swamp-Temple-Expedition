# A: the flooded room's three joined floors, a plan (the deputy's notes n3958, n3966, n3990). Nothing is written.

Read on main `e7569ee2e670ed871ecd91fc4495ca86ad58d179`, Dec 11, 2026, by code (`joinsOf` of
`src/scenes/logrun/blockout.ts`, run `joins1`) and from `world/layout.json`.

## What the three are (MEASURED)

Each is a box the blockout lays where the layout lists no floor under the room's way: 1.2 m wide (the room's
narrowest door, the side passage's), x from -0.6 to 0.6, down to the bottom of the room's box, y -2.5.

| Row | z from, to | Length | Top y | Size (x, y, z) | Lies between |
|---|---|---|---|---|---|
| `flooded.floor-joined-where-the-layout-lists-none-1` | -28.673, -27.995 | 0.677 m | 0.0 | 1.2, 2.5, 0.677 | the hall's "Floor slabs" (ends z -28.0, top 0.0) and "Step down 1" (from z -28.6, top -0.2): the sill of the way on, through the hall's far wall |
| `flooded.floor-joined-where-the-layout-lists-none-2` | -31.918, -31.527 | 0.391 m | -2.0 | 1.2, 0.5, 0.391 | "Step down 10" (ends z -31.6, top -2.0) and "Wading ledge: landing at the foot of the stair" (from z -31.9, top -2.2): one tread more at the stair's foot |
| `flooded.floor-joined-where-the-layout-lists-none-3` | -39.6, -38.886 | 0.714 m | -2.2 | 1.2, 0.3, 0.714 | "Wading ledge: in front of the back wall" (ends z -38.9, top -2.2) and the heart's "Step up to the heart 1" (from z -39.5, top -2.0): the far door's sill; the door's block stands on it |

Beside each box the layout's opening is wider than the box (MEASURED from the layout's solids): at 1 the way on is
2.4 m wide, so 0.6 m on each side over 0.6 m of z has no floor; at 2 the stair is 2.4 m wide, 0.6 m on each side
over 0.3 m; at 3 the door is 1.4 m wide, 0.1 m on each side over 0.6 m. That is so today, in grey. UNKNOWN: what a
body does beside the box there (not probed). It is an open point for the layout, not for this plan.

## The first made form

- Which stone: `wet-wall-block-stone`, the one stone of the ten steps, the four wading ledges and the kerbs of
  `public/models/flooded/models.json`; the cue list's row for these floors is stone
  (`src/scenes/logrun/ground.test.ts`).
- Which shape: one plain block each, the box above to the millimetre, as each of the ten steps is (12 triangles,
  about 3 KB a file, one material). No point outside the box: what is seen is what is walked on. No floor is
  widened: the gaps beside the boxes stay as they are.
- What stops and carries the walker does not change: the walk's floors come from `joinsOf`, not from the file.
- The rows stay stand-in (state stand-in, made as a stand-in, no script named), as the landing's row does: the
  page draws the file with the stand-in's flag. Counts unmoved: 27, 318, 0, 2.

## By which files

On the bake's branch (`agent/scenes-far-bake`, never merged):
- `pipeline/blender/flooded/shapes.json`: one list more, the three boxes by name, centre and size.
- `pipeline/blender/flooded/build.py`: lays the three as plain blocks after the hall's script has run.
  UNKNOWN until read: whether the hall's script takes a box that is no solid of the layout; if not, the three are
  laid in this folder's own lines, the hall's script untouched.
- `pipeline/blender/flooded/RECIPE.md`: the take, and the head's count of rows.

On a branch from main:
- `public/models/flooded/` and `public/models/flooded/rough/`: three files each.
- `public/models/flooded/models.json` and the rough set's table: three rows each; triangles 36 more.
- `src/scenes/flooded/parts.json`: the three rows name their file, the table and `made.ts`; state unchanged.
- `src/scenes/flooded/made.ts`: a part is "a thing of the layout or a floor the room joins" (`thingOf`), so that
  `withMade` draws the file, `greyOf` hands the shared checks the grey box back, and `madeFaults` knows the part.
- `src/scenes/flooded/made.test.ts`: a new case, red first; and its line that calls a made file of no thing of
  the layout a fault reads the same wider sentence.
- `parts/PARTS.json`: sums only, by `npm run parts`, on your word.

## What waits on a word

1. BENDS what a check proves: `madeFaults` (made.ts) and made.test.ts today call a made file that is no thing of
   the layout a fault. The plan widens that to the room's own joined floors and no further. The lead's ruling.
2. The bake: Blender 4.5.17 LTS lies under /tmp from earlier takes. UNKNOWN whether it still runs; not tried.
   Whether laying three blocks with it counts among what is stopped ("trial draw") is yours to say. Nothing is
   judged by eye in this plan; no picture is drawn or opened.
3. The numbers in shapes.json are copies of what `joinsOf` gives. A node case holds the two together, so a
   change of the layout or of the config's join numbers turns it red.

## Checked by which numbers (all by node)

1. Each file's own bounds (the min and max its points carry) against its join's box: equal within 1 mm on each
   of the six sides.
2. shapes.json's three boxes against `joinsOf`: equal.
3. Each file: 12 triangles, one material, `wet-wall-block-stone`; the table's bytes and sha256 are the file's.
4. The drawing at rest and with the far door sunk: each join drawn once, as its file, flagged a stand-in; through
   `greyOf` the shared check still finds the grey box where the floor is (`src/scenes/logrun/checks.ts`,
   unchanged).
5. The walk: the room's ground solids and the take's six sums unmoved, before against after.
6. `node tools/parts.mjs --check` RC 0 with the counts unmoved; tsc; the folder's cases; the reach, walk,
   readings, hands and method cases; `tests/scenes/checks.test.ts`, `checks-parts.test.ts`.
7. The page loads `made.ts` and the table: `tests/core/page.test.mjs` runs beside it (perform's).

## What the walker gains

At the stair's head, the stair's foot and the far door's sill, three grey boxes read as the wet stone of the
steps beside them.
