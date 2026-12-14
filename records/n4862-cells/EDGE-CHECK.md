# n4871, YY2 (a): the edge-only way against 10 MB a file, and the checks that count (by code, nothing baked, no build, no test run)

By scenes_far_builder, Dec 13, 2026, 6:51 PM MT. Prints: `edge.out.txt`, `outline.out.txt`. Each line MEASURED, STATED or ESTIMATE.

## How I read YY2

"6 mm cells in the stone's net round the paint's edge": the stone's cells that lie within 6 mm of the paint's edge are cut finer, to 2 px or less (b); nothing else is finer. If the lead meant another thing by "6 mm cells", these numbers are not its numbers.

## (b) the figure reached

The stone of the order: 8.0 mm cut in 5 = 1.60 mm = 1.91 px. The relief and the disc stone: 6.0 mm cut in 4 = 1.50 mm = 1.73 and 1.70 px. (A cut in 4 on the stone of the order is 2.0 mm = 2.38 px: over.)

## A correction of my 6:45 PM mail

That mail put the file in the built site by the WHOLE file's packing (0.3766 of its bytes). MEASURED now in the built file's own views: the build packs the stone's rows to 0.4875 of their bytes and an index to 1.00 B; the paint's rows to 0.2228. The stone packs worse than the file as a whole, so my figures for that one file were too low:

| | 6:45 PM | now |
|---|---|---|
| edge only, that file in the built site | 7.78 to 8.97 MB | about 9.57 MB of 10 |
| painted bands whole (refused) | 8.76 to 10.09 MB | about 10.84 MB: over |

Still an ESTIMATE: finer points may pack better or worse than today's. Only a bake and a build measure it.

## (a) the checks that count points or file sizes for this part

MEASURED by reading the code:

1. `src/scenes/roots/dressing.test.ts`, `fileFaults` (the case "has every made file of the full set beside its table as the table names it"): every made file in the REPO's folder must be UNDER `repo.hostedFileMaxMb` x 1,048,576 = 10,485,760 B, as it lies in the repo (not packed). The file is 5,090,072 B now.
2. The same case: the file's bytes and sha256 as the table names them (a new bake writes both: holds).
3. `dressing.test.ts`: the table's sum of triangles is the sum of its rows (holds); the budget of triangles is read for the smaller sets only (the rough file is not touched: holds). The film tier has no budget of triangles.
4. The built site: `budgets.site.largestFileMb` 10 and `totalMb` 400 (the host check; megabyte 1,048,576 B).
5. No check counts points. The tests' reader of files reads indices of 16 and of 32 bits and more than one piece of a surface.

## The edge-only way against them

| the cells made finer | cells | stone points | triangles of the file | repo file (16-bit pieces) | check 1 | that file in the built site | built site |
|---|---|---|---|---|---|---|---|
| within 6 mm of the paint's edge (YY2) | 12,037 | 39,833 -> 268,799 | 87,124 -> 561,095 | 21,671,858 B = 20.67 MB | FAILS by 11,186,098 B | about 9.57 MB (holds by 0.43 MB) | about 352.0 MB |
| within 3 mm | 8,614 | -> 204,413 | -> 435,249 | 17,053,622 B = 16.26 MB | FAILS by 6,567,862 B | about 7.42 MB | about 349.9 MB |
| only the cells the edge crosses | 4,859 | -> 133,373 | -> 294,974 | 11,949,572 B = 11.40 MB | FAILS by 1,463,812 B | about 5.03 MB | about 347.5 MB |

With an index of 32 bits and the stone in one piece the repo file is 24.97, 19.60 and 13.02 MB.

**Check 1 fails in every form of the edge-only way at 2 px.** The repo line leaves 5,395,688 B: about 74,900 points with their triangles; the narrowest form adds 93,540. By YY2 (a) I stop here; nothing is loosened, nothing is baked.

## What would hold check 1 as it stands (for the lead's word; none is started)

- **The outline laid into the net.** The stone's net is cut along the paint's own outline, so the cut's wall follows the outline and no cell's corner stands across it; the cells keep their size. ESTIMATE from the outline (32.16 m in 4,496 points, crossed by the net's lines about 6,040 times): about +21,100 stone points, +42,100 triangles; repo file about 6.30 MB; that file in the built site about 2.5 MB; built site about 345.0 MB. Mine alone (the bake's code). UNTRIED: whether the bake's tools cut a net this way cleanly is UNKNOWN until one trial bake. It is not "finer cells", so it needs the lead's word; target (b) would be met in another sense (no step at the edge at all, not a cell of 2 px).
- **The cut one cell wider than the paint** (0 B): the paint then lies whole on the cut's flat floor and no stone stands before its edge. The cut's own rim stays stepped at 8 and 6 mm, in stone, beside a smooth paint edge. Unproven.
- **The part in more files.** The stone of the order alone, with its 6 mm band, is about 10.9 MB: over by itself. So it would be four files or more, with the table, the parts list and what names the part changed. Not offered.
