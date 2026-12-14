# n4881 (CCC1 b): the paint's outline cut into the stone's net, measured by code

Dec 13, 2026. Nothing baked, nothing built, no test run. All figures MEASURED by a dry run of the bake's own lines in plain Python
(`dry.py`: stand-ins for Blender's vector and noise at 0; it writes nothing) unless a line says otherwise.

## What was made

On the bake line (`agent/scenes-far-bake`, the commit named in the mail), `pipeline/blender/roots/build.py` only:

- `cut_in(nb, nd, kind, cross)`: every square of a carved face whose corners are not all of one kind (on the face, on a cut's wall, on a cut's floor)
  is split along its diagonal, and each triangle along the line where the wall leaves the face and the line where it meets the floor.
- In `block`: the crossing of each line with an edge is found by halving on the rule itself (`groove`), 24 halvings, kept 0.03 of the edge from its ends.
- In `build_murals`: the key `murals.film.outlineCut` switches it on. `shapes.json` is NOT changed, so the line still bakes take 63.

Without the key the dry run gives take 63's counts again (stone 39,833 points, 75,802 triangles; paint 33,966 points, 11,322 triangles).

## The three figures

| What | Take 63 | With the cut | Line |
|---|---|---|---|
| Stone's points | 39,833 | 55,293 (15,460 added; the estimate was 21,100) | 65,536 for a 16-bit index |
| Stone's triangles | 75,802 | 106,722 (30,920 added) | none |
| Made file in the repo | 5,090,072 B MEASURED | about 6,203,192 B, COUNTED: 60 B a point and 6 B a triangle, as take 63's file has them | under 10,485,760 B |
| Paint | 33,966 points | the same | |

The file itself is not made: that is the one bake. Its true bytes come with it.

## The edge, in pixels of the film frame at the view `roots.murals`

`edgepx.py`, print in `edgepx-1.txt`. On every square that a cut's wall crosses, eight lines are laid; where the rule has the wall at 0.25, 0.5, 0.75 and
0.9 of its depth on such a line, the distance to the net's own line of that depth is taken (rule to net), and from the middle of each piece of the
net's line the distance back to the rule's (net to rule). Pixels a metre: 1,191 (the order's stone), 1,156 (the ring relief), 1,133 (the disc over the crescent).

| Stone (rule to net) | | 95 of 100 within | 99 of 100 within | Most | Places over 2 px |
|---|---|---|---|---|---|
| The order, depth 0.75 (the signs' paint) | before | 2.17 px | 2.75 px | 3.78 px | 666 of 9,522 |
| | after | 0.44 px | 1.05 px | 3.90 px | 13 of 9,522 |
| The order, depth 0.90 (dots, water) | before | 3.96 px | 4.57 px | 6.02 px | 4,075 of 9,368 |
| | after | 0.38 px | 0.88 px | 2.77 px | 9 of 9,368 |
| The ring relief, all four depths | before | up to 2.96 px | up to 3.22 px | 3.53 px | 2,272 of 29,600 |
| | after | up to 0.13 px | up to 0.13 px | 0.17 px | 0 |
| The disc over the crescent, all four depths | before | up to 1.82 px | up to 2.26 px | 6.83 px | 53 of 4,600 |
| | after | up to 0.08 px | up to 2.18 px | 6.83 px | 34 of 4,600 |

All stones, all depths, both ways: over 2 px before 12,938 of 103,564 places (12.49 of 100), after 192 of 117,908 (0.16 of 100).
The most, both before and after: 9.53 px, which is one whole square (the measure stops there).

## Where it still misses

27 spots (19 on the order's stone, 8 on the disc over the crescent; the print names each by its place on the face). In each the shape is narrower than
one square of the net (8 mm, 6 mm): a tip, a neck between two cuts, the two horns of the crescent where the disc meets them, some squares with all
four corners on a wall. The cut lays a point only where an edge of a square runs from one kind to another, so a shape that goes in and out again
between two points is not seen; there the net is as take 63 has it. These are blunt tips and necks, not a stair along an edge, but by the word of the
target (at most 2 px) they are a miss, so no bake was started.

## A mend, by code, offered

The net stays a plain grid if whole lines are added to it: through each of the 27 spots two to three more lines each way (squares of 2 mm there).
COUNTED, not made: about 5,000 to 9,000 more points, the file about 6.6 to 6.9 MB, still a 16-bit index if under 65,536 points. Then the same measure again.

## The mend (n4902, LLL1): one pass, by code, nothing baked

Bake line `agent/scenes-far-bake` 28fe6587c: `cut_fine` in `build.py`. Every square of a carved face's net is read along its four sides and both
diagonals on a lattice eight times finer (1 mm on the order's stone, 0.75 mm on the two others). It is split in four, and each quarter again down to one
step, where the rule goes in and out between two points of one kind by more than 0.06 of the cut's depth, turns back between two points of different kinds,
or bends in a wall by more than 0.03 from one step to the next (two cuts' walls meeting). A square beside finer ones gets a point in its middle and is laid
as a fan, so the net stays closed. The key: `murals.film.outlineCut.fine = {deep 3, missG 0.06, kinkG 0.03}`; `shapes.json` is still unchanged.

One pass means: these three numbers were set once from the rule's own widths and the measure was run once (`edgepx2.py`, print `edgepx2-1.txt`,
figures `after-mend.json`). Before the measure the points were counted for deep 3 (61,831) and deep 2 (64,669: at 2 steps the bend's reading takes the
ring relief's round walls for bends); deep 3 was kept. No number was changed after the measure.

| What | Take 63 | Cut only (7:13 PM) | Cut and mend | Line |
|---|---|---|---|---|
| Stone's points | 39,833 | 55,293 | 61,831 (21,998 added in all) | 65,536 |
| Stone's triangles | 75,802 | 106,722 | 119,798 | |
| File by code | 5,090,072 B MEASURED | 6,203,192 B | 6,673,928 B COUNTED | 7,000,000 B |
| Places over 2 px (this wider measure: 16 lines a square, every square within one of a wall) | 20,643 of 176,270 | not run again | 4 of 195,193 | 0 |
| Worst | 9.53 px | 9.53 px | 3.43 px | 2 px |

Points laid into each face: the order's stone 13,719, the ring relief 6,316 (as with the cut alone: nothing made finer there), the disc over the crescent 1,963.
At the paint's own depths (0.75 and 0.90) nothing is over 2 px: the worst there is 0.65 px on the order's stone, 0.17 px on the ring relief, 1.21 px on the disc.

### The 27 spots of the first measure (n4901)

They are gone but for the four below: the 8 at the crescent's horns now read 1.21 px at most, the necks and tips on the order's stone 1.36 px at most
(rule to net). Their places as first printed are in `edgepx-1.txt` (stone, place on the face, squares, miss); the first print named 14 of the 19 on the
order's stone and all 8 on the disc, by place only, not by sign: that print cannot name a sign, the second can.

### The four places still over 2 px (the lead's list)

Right and up are from the middle of the carved face of the order's stone, for one who faces it.

| No. | Stone | Place | Sign | Miss | Depth of the wall | Way |
|---|---|---|---|---|---|---|
| 1 | the order | 236 mm left, 273 mm down | a toe of foot 1 (the upper foot of the start sign) | 2.88 mm = 3.43 px | 0.50 | net to rule |
| 2 | the order | 247 mm left, 465 mm down | a toe of foot 2 (the lower foot) | 2.28 mm = 2.72 px | 0.50 | net to rule |
| 3 | the order | 372 mm right, 44 mm up | where the water's line meets the ring of turn 2 | 1.96 mm = 2.34 px | 0.25 | rule to net |
| 4 | the order | 240 mm left, 446 mm down | a toe of foot 2 | 1.80 mm = 2.14 px | 0.50 | net to rule |

Each is one place in one square. "Net to rule" is read by the rule's own slope at the net's line; where two toes' walls meet that slope is small, so
the three toe figures may read too high: UNKNOWN by how much. No second pass was made.

## The second mend (n4924, SSS2 a): one pass, aimed at the four places, nothing baked

Bake line `agent/scenes-far-bake` c8210c090. Within 6 mm of each of the four places the squares of the order's stone are split down to 0.5 mm whatever the
rule says, and to 0.25 mm where the rule asks with bounds a quarter of the first (missG 0.015, kinkG 0.0075). The key, for the bake:

    murals.film.outlineCut = {"halvings": 24, "nearEnd01": 0.03, "fine": {"deep": 3, "missG": 0.06, "kinkG": 0.03,
      "more": {"deep": 5, "missG": 0.015, "kinkG": 0.0075, "withinM": 0.006,
               "at": [[-0.2365, -0.2728], [-0.2473, -0.4648], [0.3724, 0.0443], [-0.2395, -0.4457]]}}}

The first rule reads the same places with the same bounds as in the first mend, so the net is the same everywhere else: without `more` the dry run gives
61,831 points and 119,798 triangles again. One pass means: the numbers were set once; before the measure only the points were counted (65,091, under both
lines); the measure was run once (`edgepx2.py`, print `edgepx2-2.txt`, figures `after-mend2.json`).

| What | Take 63 | First mend | Second mend | Line |
|---|---|---|---|---|
| Stone's points | 39,833 | 61,831 | 65,091 (25,258 added in all; 444 under the line) | 65,536 |
| Stone's triangles | 75,802 | 119,798 | 126,318 | |
| File by code | 5,090,072 B MEASURED | 6,673,928 B | 6,908,648 B COUNTED | 7,000,000 B |
| Places over 2 px | 20,643 of 176,270 | 4 of 195,193 | 0 of 196,294 | 0 |
| Worst | 9.53 px | 3.43 px | 1.67 px (the order's stone, depth 0.50, net to rule) | 2 px |

No place that was under 2 px went over: none is over 2 px anywhere, on all three stones, at all four depths, both ways. The ring relief and the disc
over the crescent read as after the first mend (most 0.17 px and 1.21 px); points laid into the three faces: 16,979, 6,316, 1,963.

## What the trial would write to the work disk (n4924, SSS2 c)

| Step | Writes to the work disk | Where | How known |
|---|---|---|---|
| The bake | about 49,800 B of text | `out/work/n4291/<name>.head`, `.end`, `.raw.log`; one line in `out/work/trunk/figures.log` | MEASURED at t63b (49,506 B); 841 MB before and after |
| (its made files) | none: about 41 MB go to the memory disk | `/dev/shm/far-n4291/<name>/` | COUNTED: 39 MB at t63b plus 1,818,576 B |
| Laying the file | 1,818,576 B more | `out/work/wt-far2/public/models/roots/murals-on-the-right-wall.glb` (5,090,072 to about 6,908,648 B); two table rows change by a few bytes | COUNTED |
| The one build, at its peak | about 161 MB over its start | `out/work/wt-far2/dist` made anew in its place, and the tool's scratch | MEASURED at n4825-t63 |
| The one build, after | 1 to 13 MB less than at its start | `out/work/wt-far2/dist` (360,990,868 B now; the larger file adds under 1 MB); about 4,000 B of text under `out/work/n4291/` | MEASURED at n4825-t63: 836 to 823 MB, of which the site grew 3 MB; where the other 10 MB went is UNKNOWN |
| The one film still | about 4,520,000 B | `out/work/wt-far2/out/work/n4291/<name>.png` (4,459,290 B at n4825-murals) and `.json` (56,887 B); about 4,000 B of text under `out/work/n4291/`. The tool makes no JPG | MEASURED at n4825-murals: 823 to 819 MB |
| Its record on the report line | about 9,000,000 B | a copy of the PNG and JSON under `out/work/wt-report/records/` and the commit's object in the repo's store | COUNTED (the PNG does not pack) |

In all, after everything: about 16 to 28 MB. From 804 MB the work disk would read about 776 to 788 MB: UNDER 800. Lowest during the build: about 641 MB.

Mine to clear and on no keep list that I hold: only `out/work/wt-far2/dist`, 360,990,868 B, 703 files, the built site of 8e159a0ef, which the one build
makes anew; clearing it first gains nothing at the end, since the build writes it again. Not named for clearing, but it could be MOVED to the memory disk
(n4324), if it is mine to move, which is UNKNOWN to me: `out/work/wt-far2/out/work/takes`, 62,780,173 B, four files (three JSON files of a whole take).
With it moved the work disk would read about 864 MB before and about 836 to 848 after everything; the memory disk about 2,472 MB after the bake, above
the still's line of 2,400. Nothing was removed or moved.
