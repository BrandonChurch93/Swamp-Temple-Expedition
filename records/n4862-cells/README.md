# n4862, QQ5: the cell under the murals' paint, and what the two roads cost (by code, no bake)

By scenes_far_builder, Dec 13, 2026, 6:42 PM MT. Nothing was baked, built, drawn or tested for this; three python readings of the made file of take 63 (`cells.py`, `hidden.py`, their prints beside this file) and one sum of the built site. Each line MEASURED, STATED or UNKNOWN.

## What the steps are

- MEASURED: the paint is laid by rule, not in cells: rings in 144 segments, dots as discs of 20 sides, the crescent and the disc in strips 3 mm across, the water in straight strokes. Its own edges are not stepped.
- MEASURED: the paint lies in the stone's cut, 3 mm over the cut's floor. The stone is a net of square cells. Where the cut's flank rises past the paint, the stone stands before the paint's edge, and the edge one sees is the line where the stone's net crosses the paint: that line is stepped by the stone's cell. Share of the places along the paint's edge where the stone stands before it (`hidden.out.txt`): sign rings 0.954; feet 0.554; crescent 0.473; relief rings 0.784; dots 0.290; water lines 0.263; red disc 0.095.
- So the "mask detail" of (c) is the net of the three carved stones, not the paint mesh.

## The present cell (MEASURED on the made file, the median leg of the stone's triangles on each face)

| stone | cell | at 2720 wide | at 640 wide |
|---|---|---|---|
| the stone of the order | 8.0 mm | 9.4 px | 2.2 px |
| the ring relief | 6.0 mm | 7.1 px | 1.7 px |
| the disc over the crescent | 6.0 mm | 7.1 px | 1.7 px |

(1,174 px a metre at the stones' face at 2720 wide. The shapes file says the same: 0.008 and 0.006.) The smaller set lays its paint flat on the face and is not touched by either road.

## The file and the site now

- `public/models/roots/murals-on-the-right-wall.glb`: 5,090,072 B. Stone: 39,833 points, 75,802 triangles, 60 B a point, 6 B a triangle of index (16-bit). Paint: 33,966 points (none shared), 11,322 triangles, 2,241,756 B.
- In the built site the same file is 1,916,940 B (the build packs it: 0.3766 of its bytes). The site figures below use that share: an ESTIMATE, not a build.
- The built site (dist at 8e159a0ef): 703 files, 360,990,868 B = 344.27 MB of 400 (the tool counts 1 MB as 1,048,576 B); room 58,439,532 B. Largest-file line: 10 MB.

## Road A: finer cells along the paint's edges only

Counted on the made file: the cells the paint's edge runs through (32.2 m of edge on the three stones), each cut into 2 x 2 or 4 x 4, with the joining triangles in the cells beside them; and the same with the cells within 6 mm (a flank's width) as well.

| form | steps become | triangles | repo file | built site (est.) | site total (est.) |
|---|---|---|---|---|---|
| half cells, edge cells only | 4 / 3 mm (4.7 / 3.5 px at 2720; 1.1 / 0.8 at 640) | +35,004 | +1,082,124 B (6,172,196) | +407,500 B | 344.66 MB |
| half cells with the flank | the same | +76,491 | +2,619,486 B (7,709,558) | +986,500 B | 345.21 MB |
| quarter cells, edge cells only | 2 / 1.5 mm (2.3 / 1.8 px at 2720; 0.6 / 0.4 at 640) | +163,152 | +5,339,412 B (10,429,484) | +2,010,800 B | 346.19 MB |
| quarter cells with the flank | the same | +373,509 | +13,043,754 B (18,133,826) | +4,912,300 B | 348.95 MB |

- With quarter cells the stone passes 65,535 points a piece: its index goes to 32 bits (about +1,433,700 B more in the repo file for the edge-only form) or the stone is cut into more pieces. Not in the table.
- The quarter forms put the repo file over 10 MB (the hosted line is read on the built site, where it would be about 3.9 to 6.8 MB: ESTIMATE).
- The builder lays each face on rows and columns that run the whole face (build.py, `ticks`). Cells finer along an edge only need a new way of laying the face. That is code of mine on the bake branch; its size is not counted here.

## Road B: the edge drawn in the surface

- The paint laid on the stone's own net (a piece of paint a cell, under the figure and one cell round it, its points shared), with one more number a point (how far the point is inside the figure's true edge); the surface draws the paint only where that number is over nought. No step at any cell size.
- ESTIMATE from the made file: about 12,279 cells, 24,558 triangles, 13,507 points, 1,213,166 B, against 2,241,756 B now: the repo file 1,028,590 B SMALLER (4,061,482 B); the built site about 387,400 B smaller (343.9 MB).
- NOT MINE ALONE: the surface `mural-paint` is drawn by `src/world/surfaces.ts` and named in `config/look.json` (the look's; I change neither). It needs some lines there to read the number and cut the edge. Whether the film tier draws through the same lines: UNKNOWN (not read).

## A third thing seen, at no bytes (unproven)

- Each paint laid one cell (8 mm or 6 mm) inside the rim of its cut's flat floor, or the floor made that much wider: the paint's edge is then its own smooth line, with a rim of cut floor in shadow round it (which is also what (d) asks: depth, a crisp edge, a cast shadow). 0 B.
- It is NOT proven by code. In the still the ten dots, whose cups are 6 mm wider than the dot, show no steps; but my count finds the stone before the dots' edge at 0.290 of its places (by 1.7 mm in the mean), so the count does not tell why they read clean. Only a bake and a still would show it.

## Which is smaller on disk

B, by about 1.0 MB in the repo; it waits on the look's builder. Of what is mine alone: A at half cells, edge cells only (+1,082,124 B in the repo, about +0.41 MB in the site), with the third thing in the same bake at no bytes.

## Room: this round cannot start as the lines stand (MEASURED 6:42 PM MT)

- Work disk 809 MB, memory disk 2,234 MB.
- A film-tier still: the memory line is 2,400 (n4832, rule 1; n4836, condition 2). Short by 166 MB.
- A build before the still peaks 161 MB over its start: the work disk would read about 648 MB at the peak (over the 500 line of builds, under the 800 line of stills and bakes).
- A bake writes 39 MB to the memory disk (2,195 after) and under 1 MB to the work disk.
- What could go, if the lead says so (I remove nothing): `/dev/shm/far-n4291/moved/n3800-page-dist-c636f3d40`, 354,440,893 B, a built site of commit c636f3d40, made again by a build at that commit: memory would read about 2,572 MB. Also `/dev/shm/far-n4291/t63a` (39 MB, the first form of take 63, not kept).
