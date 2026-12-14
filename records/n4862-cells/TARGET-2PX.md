# n4867, VV5: the cost of a cell of 2 px in the painted bands, and a drawn sheet beside it (by code, nothing baked)

By scenes_far_builder, Dec 13, 2026, 6:45 PM MT. Read with `README.md` of this folder (what the steps are). Prints: `target.out.txt`, `sheet.out.txt`. Each line MEASURED, STATED or ESTIMATE.

## The deputy's measure, checked

- MEASURED the same: the paint has 11,322 triangles; the side of a triangle is 8.3 mm at the middle, 3.4 and 16.4 mm at the 10th and 90th of 100.
- MEASURED otherwise: a 0.7 m stone covers 778 to 785 px of the 2,720 frame (not 718), and the stone of the order (0.98 m) 1,163 px: 1,133 to 1,191 px a metre. So 2 px is 1.68 to 1.77 mm.
- MEASURED: the paint is laid by rule (rings in 144 segments, dots of 20 sides, strips, strokes) and its own edges carry no stair. The stair is the stone's net of cells (8.0 mm = 9.5 px on the stone of the order; 6.0 mm = 6.8 to 6.9 px on the two left stones) where it crosses the paint lying in its cut. So the cells to make finer are the STONE's cells in the painted bands. The paint's own triangles need not change.

## The 2 px target in the painted bands only

The stone of the order: each cell cut in 5 (1.60 mm = 1.91 px). The relief and the disc stone: each cell cut in 4 (1.50 mm = 1.70 to 1.73 px). "Painted bands whole" = the cells under the paint and within 6 mm of its edge; "edge only" = the cells within 6 mm of the paint's edge.

| | painted bands whole | edge only |
|---|---|---|
| cells made finer | 13,767 of 39,824 on the three faces | 12,037 |
| stone points | 39,833 -> 306,809 (+266,976) | 39,833 -> 268,799 (+228,966) |
| triangles of the file | 87,124 -> 632,375 (+545,251) | 87,124 -> 561,095 (+473,971) |
| times the triangles there now | 16.2 to 25.5 | 16.4 to 26.0 |
| repo file, stone in pieces under 65,536 points (16-bit index) | 5,090,072 -> 24,380,138 B | -> 21,671,858 B |
| repo file, stone in one piece (32-bit index) | -> 28,106,456 B | -> 24,970,496 B |
| that file in the built site (ESTIMATE: 0.3766 of its bytes, as now) | 9,181,650 to 10,584,996 B (8.76 to 10.09 MB) | 8,161,702 to 9,403,981 B (7.78 to 8.97 MB) |
| the built site (ESTIMATE) | 351.20 to 352.53 MB of 400 | 350.22 to 351.41 MB |

- The built site now: 360,990,868 B = 344.27 MB. The 400 MB line HOLDS in every form (about +7 to +8.3 MB).
- The line that is near: 10 MB a file in the built site (`budgets.site.largestFileMb`). The painted bands whole come to 8.8 to 10.1 MB by the estimate. If the build packs the finer stone less well than now, the file passes it; it would then be cut in two files, which is a matter of the table and the parts list (your word first).
- The repo file would be 21.7 to 28.1 MB (under the 50 MB rule of commits).
- The full set of the hall: 574,310 -> about 1,119,561 triangles (the film tier has no live budget). The smaller set is not touched.
- NOT counted: the new way of laying a face (today a face is laid on rows and columns that run its whole width; finer cells in bands need another net). That is code of mine on the bake branch.

## A drawn sheet for the paint, beside it

MEASURED on a trial drawn in memory from the made paint of take 63 and packed as PNG in memory (no file written):

| sheet for the three stones | a texel | at the view | bytes as PNG |
|---|---|---|---|
| 1024 x 1024, cover and red-or-white | 1.68 mm | 2.0 px | 31,154 B |
| 1024 x 1024, colour and cover | 1.68 mm | 2.0 px | 39,494 B |
| 2048 x 2048, cover and red-or-white | 0.84 mm | 1.0 px | 71,835 B |
| 2048 x 2048, colour and cover | 0.84 mm | 1.0 px | 96,016 B |

- With a sheet the paint is drawn in the stone's own face, so nothing crosses and no stair is left at any cell size; a sheet's edge is soft between texels.
- If the paint mesh then goes: the repo file 5,090,072 -> 2,848,316 B, the built site about 0.8 MB SMALLER (343.5 MB).
- What it needs that is not mine: the stone's surface on these three stones must read the sheet (`src/world/surfaces.ts`, `config/look.json`: the look's). Whether the look can lay a sheet on one model alone: UNKNOWN (not read).
- What it does to the tests: the cases of `dressing.test.ts` and `lit.test.ts` that read the paint's triangles (the ten dots, the four signs, the water, the feet) would have no triangles to read. Keeping the paint mesh beside the sheet, drawn by the sheet alone, would keep them; else it is a change of what a test proves, which waits for the lead's ruling.

## Which

- Under 400 MB: both. Smaller: the sheet, by about 19 to 23 MB in the repo and 7 to 9 MB in the site.
- Mine alone, no other builder's file: the finer cells.
