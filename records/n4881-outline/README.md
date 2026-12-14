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
