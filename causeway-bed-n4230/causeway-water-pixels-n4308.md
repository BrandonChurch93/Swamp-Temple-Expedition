# The water beside the way at the judged view, counted at 640 wide

Asked by the deputy's note n4308, point 2 (Dec 11, 10:00 PM MST). No draw, no change to the repo. The judged view of
the causeway is `causeway.test`, the camera of S04 (`kit/07-QUALITY-BAR.md` 149). The build's still is the trial still
of main `1d92cb6990ce6c7aafde7c5b4488446d7b83b88c` (sha256 c8a16be1...dd6c). S04's size is read by code from the
layout's camera (`picture_size` 2720 x 1530) and both are counted at 640 x 360 (230,400 pixels).

## The count

| | pixels of water beside the way | share of the frame | how |
|---|---|---|---|
| the build | 87 | 0.04 percent | MEASURED: every pixel cast from that camera at the layout's things (boxes, turned boxes, round trunks; the escape's things left out); counted where a sheet of water is met first. Rows 211..230. |
| S04 | about 14,100 (12,300 to 16,000) | 6.1 percent | The two sheets beside the way, their outlines STATED by eye on the picture at four times this size (the corner lists stand in `px/count.py`), filled and counted by code. The range: every edge 2 pixels in, 2 pixels out. The fallen heads' stone is left out; the water on the steps and falling beside them is not counted. |

By the still: in the build the place of those 87 pixels is a thin dark strip between the far left head's foot and the
kerb; nothing there reads as water at 640 wide.

A first rule (count what is smooth under the horizon) was tried on S04 and dropped: it did not hold water apart from
stone and mist. It is not used.

## What the count does and does not say

- The cast is made from S04's own camera, at its own height (y 0.947). So the camera's height is already in the 87:
  the difference between 87 and about 14,100 is not the camera's.
- What hides the water in the build: the two wings of the head platform (layout lines 1854, 1873: x 1.4..5.0 on each
  side, z 17..20, top 0.0) stand between that camera and the water; over them the sight first reaches a water at
  -1.2 at z 7.4.
- What-if sums, in memory only, nothing written anywhere (`px/what-if-1d92cb699.txt`):

| the layout as it is, but | pixels of water first met |
|---|---|
| nothing changed | 87 |
| the two wings left out, water at -1.2 | 8,280 |
| water 0.8 m higher (-0.4), wings kept | 9,480 |
| water 1.0 m higher (-0.2), wings kept | 17,249 (3,806 of them the crossing's, over the flight) |
| water 1.0 m higher, wings left out | 25,440 |

- Where S04's water stands, by S04's own camera (ROUGH: three places read by eye, each taken at the depth the layout
  gives the thing, which is ESTIMATED; the camera's own fit is 19 pixels off at worst at this size): the foot of the
  far left head, row 207, gives y -0.38; of the far right head, row 205, y -0.29; the near lip of the left sheet,
  row 274, taken at z 20, y -0.07 (from +0.15 to -0.30 if the lip stands a metre nearer or farther). So about 0.1 to
  0.4 m under the way's top, against 1.2 in the layout. The layout's top of the way at z 20 falls on row 267; S04's
  near edge of the way lies at about row 272 to 277.

## The bed, and where a pair can be made (point 3)

- The before stands: the trial still, and beside S04 at phone size, unmarked: `stills/causeway-test.pair.640.jpg`
  (the build left, S04 right, 640 wide each).
- Whether the bed is drawn through look's sum, which was UNKNOWN in my last report: STATED from reading, it is.
  `src/world/surfaces.ts` 1319-1324 (`SEE_INTO`) dims every thing of the outside that lies under the water's line
  and is seen from over it, by exp(-way/seeIntoM). At this camera that leaves the bed 0.012 of its light.
- So at the judged view no after of the bed can differ from the before: the bed lies under water that shows in 87
  pixels and keeps about 1 percent of its light there. S04 shows no bed either: it shows a mirror.
- A pair that differs needs the water in view: the height or the wings, both the layout's and so the lead's (ASK 52).
  No mend is begun and there is no branch.

## Files

- `px/count.py`: the cast and the count. `px/count-1d92cb699.txt`, `px/what-if-1d92cb699.txt`: what it printed.
- `px/build.cast-water.mask.png`, `px/S04.sheets-by-eye.mask.png`: the two counts as black-and-white masks (no picture
  under them).
- `stills/causeway-test.pair.640.jpg`: the pair at phone size, unmarked.
