# The far edge of the escape's floor, by code (the deputy's note n4479)

Report 118 of the hero's second builder, Dec 12, 2026, 5:29 AM MT. Words and measures only: nothing was built, nothing drawn, no file of the
repository changed. Read at main `71d40e9cc`; the still read is the one of main `fb5b11846` already at hand
(`escape.test`, preview tier, tick 900, 1280x720; the same picture as main `0b1baf1ec` gave), with its paper beside it.
Labels: MEASURED (a number of a file or of the still), STATED (read in code or a paper, not proved by a draw), UNKNOWN.

## How it was measured

Made files are cast through the still's own camera (eye [0.075, 0.275, -15.086], looking at [-0.107, 1.506, -19.928], 58.84 degrees up and down)
into masks held in memory; nothing is laid on a picture and no mask is written. The two pictures in this folder are plain enlarged cuts of the still.

- `cast.py`: the loader and the camera. `line.py` -> `line-fb5b11846.txt`: the rows of the sheet by distance, the steps of light.
- `foot.py` -> `foot-71d40e9cc.txt`: the low points of the torrents' made file of main. `foot-held.py` -> `foot-held-44d7c0e86.txt`: the same of my held built file.
- `under-bar.py` -> `under-bar-71d40e9cc.txt`, `under-bar-held-44d7c0e86.txt`: which rows the torrents' file covers, with the still's colour there.
- `bar.py` -> `bar-71d40e9cc.txt`: every made file with small triangles in the white bar's rows and columns, by distance from the eye.
- `feet.py` -> `feet-71d40e9cc.txt`: where the falls come down by the code and the numbers of main, and the rows of those places.

## The picture's frame (MEASURED)

The water stands at 0.197 m at tick 900; the eye at 0.275 m, 7.8 cm over it. Everything flat at the eye's height meets row 522.2.
The sheet by distance: 1 m row 575, 2 m row 549, 3 m row 540, 5 m row 533, 7 m row 530, 10 m row 527.5, 20 m row 525, 50 m row 523.
So all of the sheet beyond 2 m lies in 26 rows, and all of it beyond 5 m in 10. The sheet is the part `escape.the-rising-water`
(one sheet over every room under water, `waterOf` of `src/scenes/escape/system.ts`; drawn by `src/world/pool.ts`): the room waters'.

## 1. The lumpy raised rim at the left and right ends

It is the foot of the torrents' made file, `public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb`
(one mesh, 157,504 triangles, the row `torrent-water`), not the sheet's edge and not my boil (which is not on main).

- The file's shape (MEASURED): from the lips in the walls (x -2.70 and 2.70, up to 2.99 m) its water reaches to within 0.45 m of the middle of the hall at every
  height under 1.2 m, along z -20.15..-16.31. Nine tenths of its points under 1 m lie under 0.40 to 0.65 m, by the distance from the wall: a mound,
  0.2 to 0.45 m over the water. 40,147 of its triangles lie wholly under 0.6 m with a corner over the water.
- In the still (MEASURED): at the left end (columns 60..330) the file's parts under 0.7 m cover 46 % of rows 495..513 and 57 % of rows 514..521; at the
  right end (columns 1000..1250) 47 to 55 % of rows 495..513 and all of rows 514..521. Those rows lie over row 522.2, where a flat sheet at 0.197 m
  cannot show. The still's colour where the low parts lie is tan, 150 124 88 left and 137 111 77 right; where the file is not, 36 27 15.
  Tan with the row's grain, raised and uneven: "sand".
- Whose: the part `escape.torrents-through-the-side-walls-of-the-hall` is mine since n4346. The file on main is the stand-in (the one flagged model of
  the still's paper), last written Dec 8 by commit `5a15fa944` (takes 31 to 38, batch 100). Who drew those takes: UNKNOWN to me from the log.
- My held built file (`agent/hero-escape-torrent-built` `44d7c0e86`, unlanded) has a foot too (MEASURED on its form alone: 11,756 such triangles, cast over
  more of the same rows). It would not take the rim away. How it reads: UNKNOWN, no still of it was read for this note.

## 2. The hard straight line and the white bar at its centre

**The line (MEASURED).** It is the sheet itself, seen from 7.8 cm over it: its far reach is pressed into the ten rows under row 522, and a flat
sheet's far reach is straight. The file's foot ends on a straight line as well (z -20.15, 153 triangles reach past z -20.0). The sheet, its shader and
the camera's place (S13's camera in the layout) are not mine.

**The bar.** MEASURED: lighter than 185 in rows 529..531, columns 585..732 (mean 207 202 195), 148 columns; the step under it is between rows 531 and 532
(205 to 122 at column 640). No made file stands there: of 249 made files read (two more, cut vines of the causeway and the boardwalk, were not read: their nodes are moved), the nearest with a triangle in the bar's rows and columns is 10.96 m from
the eye (roots, webs and walls of the far end, all under the water's height at that distance), and the torrents' file covers 2 % of the bar.
So the bar is drawn on the sheet, and on the sheet rows 531.5..528.5 are z -20.8..-23.5: a strip 2.7 m long, 5.7 to 8.4 m before the eye, between the two falls.
The far door (z -28) is not it: the sheet meets it at row 526.3, and its jambs stand at columns 600 and 723.

What lights that strip, STATED (read, not proved by a draw): `world/layout.json`, area 6, holds the light "Near hole in the roof of the hall" at
[0, 6.7, -22.4], a sun shaft, "One shaft straight down the middle of the hall." z -22.4 is row 529.5, the middle of the bar. `src/world/pool.ts`
(the lines after the foam, "The light on the water") lights the silt and the foam of a room's water by each shaft's share at the place, cut by the
opening's own edges: a lit pool with the hole's outline. A pool 2.7 m long seen from 7.8 cm up is three rows: a white bar with a ruled near edge.
The cream wedge at the right (rows to 545, columns 850..943) fits the same room's second shaft, "Gap high in the right wall", whose note puts its patch
near (0.35, 0, -16.95). Whose: the light is the layout's; its drawing on water is the room waters' and the look's. Not mine.

**"No splash or foam where the falls land."** By the code of main the falls come down near the middle, not at the walls: at x -0.58, -0.83, -1.08
(z -18.30) and x 0.58, 0.83, 1.08 (z -18.06), 2.8 to 3.1 m before the eye, rows 539..540, columns 429..531 and 778..893. Foam is there: the sheet
takes each spray's box of birth as a foot (`feetOf`), a foot adds 0.6 to the foam's cover of 0.4, so the foam round both is whole from row 535 to row 577
and from x -1.48 to 1.23: one even tan (132 116 88 at the centre, rows 536..545), which reads as a floor and not as foam. The spray is there too:
425 specks a second a side, 1.2 cm each (2.5 columns at 3 m), in the fall's tan: dots, not a splash. The foam's numbers are the room waters'
(n4346: I do not touch `foamFoot01`, `foamFootM`); the spray's are mine.

## 3. The simplest thing of mine that breaks the line where the falls land, with no new boil

Two of my own numbers under `units.escape.build.torrents.spray` of `config/showcase.json`: `sizeM` 0.012 to about 0.03 and `halfWidthM` 0.2 to about 0.45,
so that the water thrown up (to 0.66 m, over the eye) stands as a ragged crown from row 540 up to about row 400, across the line, at both landing places:
some 190 columns wide each (85 now), in specks of 6 columns (2.5 now).

- Cost: two numbers named before and after; one still at preview tier (about 170 s, under 2 MB) with its pair beside S13; the escape's cases, `tests/world/risen-water.test.ts`
  unchanged and `src/walk/person-coarse.test.ts` alone (301 s) before the hand-in. The escape's cases read the spray's numbers from the config
  (`src/scenes/escape/torrents.test.ts`, lines 94..101: STATED), so none should need an edit; that is proved only by running them.
- What it leaves: the sheet's feet do not move while twice `halfWidthM` stays under the shorter lip's 1.012 m (a foot's half is the larger of the two), so the near sheet's foam and what
  `risen-water.test.ts` proves stay as they are.
- What it does not do: it stays the fall's tan (no new colour number), so it breaks the line's shape and not its tone; it does not touch the bar (the shaft's pool),
  the even tan of the feet's foam or the rim of point 1. Whether it reads as a splash at phone size: UNKNOWN before a draw.

## Lines that read against each other

- The reviewer's "no splash or foam where the falls land" against the code: foam and spray are both there (above); they do not read as such.
- The reviewer places the rim "at the left and right ends of the far edge"; by the cast the foot's tops stand over the sheet's last row there, so it is
  nearer than the far edge (z -20.15..-16.31, 1.2 to 5.1 m before the eye) and only looks to lie on it.

## Kept under out/work, not on this branch

`out/work/escape-edge/held-44d7c0e86.torrents.glb` (6.5 MB, the held built file taken out of its commit for `foot-held.py`; on my machine only).
