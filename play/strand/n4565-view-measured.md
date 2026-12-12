# The strand's judged view, measured by code from the scene (near, Dec 12, 9:47 AM MT, clock read)

A trial reading for n4565 point 3 ("the view must be measured, not chosen"). Nothing of it is in a case yet; nothing is handed in by this file. No picture was opened, drawn or drawn on. Tree: agent/scenes-near-strand f266cbd41722d5e3951dde3549eb6710b928593c, clean.

## What was measured, and how

`view-view_measure.py` (raw log `view-raw-view-measure-1.log`): for each of the 13 trunk files that wear the moss sheet, every triangle of its material `hanging-moss` (places and sheet places from the .glb; no node has a pose) is laid into the picture by the camera `world/layout.json` gives for the view's picture (S03: p -0.006, 1.171, 37.0, look_at -0.002, 0.765, 32.017, vfov 28.86; S01: p 2.575, 0.488, 67.611, look_at 2.951, -0.291, 62.686, vfov 39.72; 2,720 by 1,530). Per triangle: how many texels of the 1,254 by 1,254 sheet one pixel covers ACROSS (a level step of one pixel) and DOWN. Per trunk: quarter, middle and three quarters, each triangle weighted by the pixels it covers.

NOT in it: what hides what (no depth is drawn; every moss triangle before the camera and inside the picture counts); the look's own sampling of the sheet.

## MEASURED: texels of the sheet under one pixel, per trunk

| view | trunk file | triangles in the picture | ACROSS: quarter, middle, three quarters | DOWN: middle |
|---|---|---|---|---|
| crossing.test | crossing-trunk-behind-the-platform-left | 12,184 | 6.33, 9.72, 16.64 | 3.55 |
| crossing.test | crossing-trunk-crossing-left | 64 | 9.97, 12.38, 22.76 | 2.49 |
| crossing.test | crossing-trunk-crossing-left-far | 18 | 5.67, 5.89, 9.88 | 2.22 |
| crossing.test | crossing-trunk-crossing-right-1 | 1,914 | 4.34, 6.98, 12.68 | 3.03 |
| crossing.test | crossing-trunk-crossing-right-2 | 44 | 6.30, 8.66, 14.67 | 1.72 |
| crossing.test | crossing-trunk-crossing-right-far | 0 | none in the picture | |
| landing.test | landing-giant-trunk-beside-the-dock-left-of-the-boardwalk | 805 | 3.32, 5.10, 8.46 | 5.72 |
| landing.test | landing-trunk-far-left | 332 | 4.66, 6.64, 10.49 | 4.15 |
| landing.test | landing-trunk-far-right | 7,053 | 7.92, 11.97, 19.35 | 5.94 |
| landing.test | landing-trunk-left | 5,912 | 5.49, 8.59, 14.23 | 4.73 |
| landing.test | landing-trunk-left-far | 148 | 4.16, 6.70, 11.07 | 3.56 |
| landing.test | landing-trunk-right-near | 0 | none in the picture | |
| landing.test | landing-trunk-right-of-the-boardwalk | 1,137 | 4.21, 6.25, 10.48 | 5.94 |

In the boxes the level runs were read in: S03's moss box 1820, 10, 2180, 290 holds only crossing-right-1: across 4.37, 10.90, 22.57, down 7.48. My stills' crossing box 2200, 60, 2700, 430: crossing-right-1 5.26, 8.47, 13.72, down 2.51; crossing-right-2 7.79, 10.90, 20.25, down 1.40. The landing box 1240, 20, 1540, 240: the giant trunk 5.85, 8.56, 11.63, down 3.35; right-of-the-boardwalk 4.57, 6.82, 13.85, down 3.95.

## What it says of the 4 by 4 view

It does NOT stand. A pixel covers about 5 to 12 texels across and 1.4 to 7.5 down, not 4 by 4; it differs from trunk to trunk, and within one trunk the quarter and the three quarters lie about 2.5 times apart. Two of the 13 files have no moss in their view's picture at all.

## The sheets seen through the measured views (RECKONED by a model, `view-far_view.py`, raw log `view-raw-far-view-1.log`)

The sheet's alpha averaged over that many texels across and down, cut at the look's cut (128 of 255); level runs middle / three quarters, in pixels:

| texels across by down (where from) | folder's sheet (main) | take 180 | take 181 |
|---|---|---|---|
| 4 by 4 (the view I had picked) | 4 / 11 | 1 / 3 | 2 / 4 |
| 7 by 3 (crossing-right-1, whole picture) | 4 / 8 | 1 / 3 | 2 / 4 |
| 8 by 3 (crossing-right-1, my stills' box) | 3 / 8 | 1 / 2 | 2 / 3 |
| 11 by 1 (crossing-right-2, my stills' box) | 3 / 8 | 1 / 2 | 2 / 3 |
| 11 by 7 (crossing-right-1, S03's moss box) | 3 / 8 | 1 / 2 | 2 / 3 |
| 10 by 4 (crossing-behind-the-platform-left) | 3 / 7 | 1 / 2 | 2 / 3 |
| 7 by 4 (landing-right-of-the-boardwalk, landing box) | 4 / 8 | 1 / 3 | 2 / 3 |
| 9 by 3 (landing-giant-trunk, landing box) | 3 / 8 | 1 / 2 | 2 / 3 |

Against S03's middle of 2 px: main's files read 3 or 4 in every measured view, take 180 reads 1, take 181 reads 2 (at the edge of the number, in every one). MEASURED on stills, for comparison: before 4 / 11, take 180 1 / 2, take 181 2 / 4 (crossing box).

## What I do next with it, and what waits

On a branch of its own (not the handed head): the run part back in the case with the view measured in the case itself, per trunk, from the .glb and the layout's camera; the threshold 2 px from S03 alone. It changes what the case proves and waits for the lead's ruling. Open for the ruling: which figure of a trunk is its view (the middle across and down is what I take), and what a trunk with no moss in the picture is asked (nothing, and the case says so).
