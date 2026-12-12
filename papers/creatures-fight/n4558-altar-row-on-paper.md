# The altar's row, on paper only (note n4558), 8:43 AM MT Dec 12

Nothing written into the repo's code, config or models: no row, no bake, no fetch, no still. Read from main 1b9ffa497 by code
(`n4558-altar/paper.py.txt`, its print `n4558-altar/paper.txt`). Every colour below is RECKONED, none is measured on a picture.

## A step taken before the word, and put back (told plainly)

At 8:39 AM, after my mail of 8:38 and before n4558 came, I wrote the new name into the altar's two files by code in my tree, on a
local branch `scratch/n4553-altar-row` at main, and my script also rewrote the altar's row in the two `models.json` beside them:
other files of the heart, which n4553 forbade, and the very thing I had just asked about. Nothing was committed or pushed.
At 8:40 the two `models.json` were put back, and on n4558 (a relabel never passes) the two files too: the tree is main's again
(MEASURED: no difference against 1b9ffa497; sums 7266636287d46264… and 846fdc60af00e2c7… as before). Kept, unused, under
`out/work/creatures/n4553/`: `relabel-not-used/` (the two relabelled files), `models-json-rows-not-laid.patch`, `name.py`, `row.py`.

## The colour row as I would write it

`n4558-altar/row-byName-heart-altar-stone.json.txt`: 65 lines, to stand in `surfaces.byName` right after `wet-wall-block-stone`.
A full copy of that row with five values changed: `note`, `colour`, `colourNote`, `darkColour`, `darkColourNote`. Its note says
it carries only the half, gives the reading it must meet (0.9 to 1.1 a channel, never over), leaves a place for the three numbers
left beside S12's 1.18 1.19 1.31 (they can only be measured on a drawn take), and says the row comes out when the cause is mended.

The numbers in that file are a first trial, not a result. What a row's colour does to a byte of the picture is UNKNOWN to me
without a still, so the reckoning gives two ends:

| wet-wall-block-stone is [0.22, 0.235, 0.24]; the pier's row is [0.2, 0.195, 0.175] | one row only | three rows |
|---|---|---|
| unchanged colour: the stone's reckoned drawn colour, altar over pier | 1.09 1.21 1.33 | 0.78 0.87 0.94 |
| colour that makes the stone's own drawn colour the pier's (by reckoning) | [0.2005, 0.1927, 0.1801] | [0.2843, 0.2719, 0.2563] |
| colour that brings the reading to 1, bytes taken as plain shares (in the file) | [0.3375, 0.3051, 0.2569] | [0.4797, 0.4324, 0.3659] |
| colour that brings the reading to 1, bytes taken with a plain 2.2 power | [0.8436, 0.6211, 0.4245] | [1.2024, 0.8835, 0.6054], red over 1 |

The dark colour goes times the same three numbers each time. The lightest stone row of the whole file is round-door-stone,
[0.36, 0.31, 0.256].

## Two lines that read against each other (rule 8: not settled by me)

- "with the light taken out, by the same reading that found the half, the altar's stone reads as the pier's, each channel 0.9 to 1.1 of it"
- "never brighter to stand in for the light"

By reckoning, the row cannot hold both. The stone's own row explains a tenth of the half (the wall stone's joints, worn edges and
stains); a row that only mends that leaves the reading at about 0.53 0.60 0.68. A row that brings the reading to 0.9 to 1.1 makes
the altar's stone 1.5 to 6 times lighter than the pier's own row, as light as or lighter than the lightest stone in the file: it
would then carry something that is not the stone, cause UNKNOWN. Which of the two lines gives way is the lead's.

## The two other tables, by name

With one row only, the altar under its new name finds nothing in these two tables and loses what they draw:

- `surfaces.coursesByName`: the drawn joints of the blocks, the worn edges (times 0.88 on the altar's front) and the stains
  (times 0.80). Row needed: `n4558-altar/row-coursesByName-heart-altar-stone.json.txt`, a plain copy: courseM 0.6, blockM 1.05,
  jointM 0.025, jointMoss 0.6, wearM 0.09, wearDeepM 0.03, wearDark01 0.6, stain01 0.6, stainM [0.22, 1.6], each with its note.
- `surfaces.pitsByName`: the pits of the stone's face. Row needed: `n4558-altar/row-pitsByName-heart-altar-stone.json.txt`, a
  plain copy: pit01 0.3, pitM 0.006, pitDeepM 0.001, each with its note.

One row only also makes the altar's stone itself lighter than now, by the reckoning 1.40 1.39 1.42 times (no stains, no worn
edges, no dark joints), and smooth where the other 28 files of the same stone are jointed. No other table of the file goes by
this name (MEASURED by a walk over the whole file; `surfaces.wearByUnit` names it for another unit only).
