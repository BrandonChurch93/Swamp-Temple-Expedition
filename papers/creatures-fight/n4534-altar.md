# The altar's colour by ratio (note n4534): six numbers, nothing changed

Written 8:18 AM MT, Dec 12 by the creatures builder. Nothing of the repo was changed for this paper: no row, no commit on main.
Scripts, tables and logs: the folder `n4534-altar/` beside this file. No picture was marked; every box is named in numbers.

## What was read

- The page: one still of `heart.test`, tier preview, 1280 by 720, drawn from main `1b9ffa497ae222e081f311b3d978131ecf45120b` with a clean tree
  (`npm run still -- --scene world --view heart.test --tier preview --width 1280 --height 720`), sha256
  `fb1262b1effccb15abdbae2057dcd02776c27221399950286578860932461f10`. With it, from the same head and view, the parts view (`--diagnostic ids`)
  and the view that shows the light without surfaces (`--diagnostic light`, sha256 `6f49388f5c46b705ee83cc653d8f05aab367c363987e77a5c2e27c06a2408f6f`).
  The view `albedo` is not built (rc 1, its own words in `still-albedo-main-1b9ffa49.log.txt`).
- S12: the file `keys.S12.file` of `config/showcase.json`, read by code, scaled to 1280 by 720.
- The nearest other stone face turned the same way, MEASURED from `world/layout.json`: the front of "Fluted pier, near left", 3.49 m from
  the altar's front (`cast.py.txt`).

## The boxes, in fractions of the frame

| what | picture | x | y | pixels | what the parts view finds in it |
|---|---|---|---|---|---|
| the altar's front, bare stone | both | 0.510..0.561 | 0.699..0.732 | 1,560 | 100 % `heart.altar-under-the-tree` |
| the pier's front | the page | 0.148..0.189 | 0.347..0.667 | 11,960 | 100 % `heart.fluted-pier-near-left` |
| the pier's front | S12 | 0.027..0.152 | 0.278..0.653 | 43,200 | (S12 has no parts view; placed by the pier's edges read from its bytes) |

Two things told plainly. (1) The pier does not stand at the same place of the frame in both: the layout's camera of S12 fits S12 only to
a mean 2 % of the width, and at the left edge that is more than the pier is wide; so the pier's box is named for each picture, and the
altar's box is one box for both. (2) Hero's whole-front box (x 0.389..0.621, y 0.674..0.793) is on the page only 51.1 % altar (37.7 % the
root across the front), so the altar's box here is the largest bare one that is all altar on the page and bare stone in S12.

## The six numbers (MEASURED, `six.txt`)

| | altar's front, mean | pier's front, mean | altar over pier, red green blue |
|---|---|---|---|
| S12 | 87.1 73.5 48.5 | 75.9 65.9 39.9 | **1.149 1.115 1.217** |
| the page, main 1b9ffa497 | 35.2 32.9 25.3 | 102.5 90.2 59.8 | **0.344 0.365 0.423** |

The page's ratio over S12's: 0.299 0.327 0.347, off by 70 %, 67 % and 65 %. On the whole front the same holds, smaller: S12 (hero's box)
1.179 1.185 1.308; the page (every altar pixel, 14,696, over the pier's front, 19,415) 0.66 0.70 0.79; off by 44 %, 41 % and 39 %.

## Whose gap it is (MEASURED, `sixths.txt`)

The altar's front on the page in six strips from left to right, each over the pier's front, in the picture and in the light view:

| strip | picture, altar over pier | light, altar over pier | picture's over light's |
|---|---|---|---|
| 1 | 0.76 0.82 0.96 | 1.51 1.40 1.41 | 0.50 0.59 0.68 |
| 2 | 0.90 0.96 1.13 | 2.09 1.85 1.82 | 0.43 0.52 0.62 |
| 3 | 0.55 0.58 0.63 | 1.18 1.02 0.96 | 0.47 0.56 0.66 |
| 4 | 0.58 0.61 0.67 | 1.22 1.06 0.99 | 0.48 0.58 0.67 |
| 5 | 0.59 0.61 0.67 | 1.22 1.06 1.00 | 0.48 0.58 0.67 |
| 6 | 0.59 0.62 0.71 | 1.25 1.08 1.06 | 0.47 0.57 0.67 |
| all | 0.66 0.70 0.79 | 1.41 1.24 1.20 | 0.47 0.56 0.66 |

- MEASURED: in the light view the altar's front gets no less than the pier's front in any strip (0.96 to 2.09 times).
- MEASURED: with the light taken out, what is left is the same in all six strips: 0.43 to 0.50, 0.52 to 0.59, 0.62 to 0.68. A share
  that does not move with the light across the front is the surface's, not the light's: on the page the altar's stone is drawn at about
  half the pier's stone.
- Two lines read against each other (rule 8), and I settle neither. The rows say the opposite: the altar wears `wet-wall-block-stone`,
  colour 0.22 0.235 0.24; the pier wears `ripple-ring-carved-stone`, colour 0.2 0.195 0.175; row over row 1.10 1.21 1.37. And the masks
  the two files carry on their fronts (means over the vertices turned to the camera's side: altar 0.376 0.230 0.918, pier 0.382 0.814 0.478)
  make the pier the wetter and the more hollowed of the two. So the half is not in the two rows' colours nor in those masks.
- UNKNOWN: where the half comes from. Not looked for further: the wet band near the water (`surfaces.wetBandM`, `surfaces.wetDarken01`),
  the moss (`moss01` 0.3 with `mossMaskTimes` 2 on the altar's row, 0.15 and 1 on the pier's), the dark colour of the grain
  (0.025 against 0.045). UNKNOWN as well: how the light view writes its bytes (its numbers are low: 6 to 20 of 255), so the shares above
  are shares of written bytes, not of light.

## Why nothing was changed

1. No table of `config/look.json` gives one part a row. A surface is found by the name the model's file gives its material, and
   `surfaces.wearByUnit` changes it by unit and by that name. The altar's file (`public/models/heart/stone/altar-under-the-tree.glb`)
   names `wet-wall-block-stone`, and so do 28 other files of the same set of the heart (the fifteen wall runs, the paving, the passage, the six
   steps, the slabs before the altar). A row `heart` / `wet-wall-block-stone` would move all of them: against "nothing else moves".
   For the altar alone one of two things is needed, and neither is mine nor named: the altar's file baked with a material name of its
   own (the heart's stone), or a table by part in `src/world/look.ts` and its reader (the look's).
2. The size. To bring the page's ratio within a tenth of S12's on the whole front the altar's bytes must rise about 1.8, 1.7 and 1.65
   times; reckoned with a plain 2.2 power (the tone curve not counted: UNKNOWN beyond that) the colour would be about three times the
   row's, near 0.7 0.7 0.65, paler than every stone row of the file (the palest is 0.36 0.31 0.256). A colour that pale stands in for
   light that S12's altar has and the page's has not; that part of the gap is the light's and is left, with item 1 of my list.

What a row could honestly carry, if the lead gives it a way to be worn: the half found above, the altar's stone brought to the pier's
stone under the same light (about two times in bytes), and no more. Not tried: nothing was built on it.

## Disk

Before the two diagnostic stills: work 545 MB, memory 2,521 MB. The fetch of main and of hero's report was counted at 30 MB and cost
about 49 MB; the lowest figure reached on the work disk is 545 MB.
