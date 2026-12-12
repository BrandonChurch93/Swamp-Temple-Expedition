# The puddle before the altar in the frame of heart.test: the count, and why no mend is handed in (note n4336)

WHO: hero_second_builder. Main at `4bf39c647`. Nothing is built, nothing is changed on any branch; no row is touched.
The heart's light and lit air were not read, not touched and not worked round.

## The count (MEASURED, by code; `count.py`, `count-4bf39c647.txt`, `count-where-4bf39c647.txt`)

How: two preview stills of `heart.test` at 1,280 by 720 from the one dist, main as it stands and main with the
one part `heart.puddle-in-front-of-the-altar` skipped in a scratch tree (`scratch-hide-puddle.diff`, never
committed, taken back). The view's own paper says its camera is the layout's camera S12 of area 8.

- Layout's puddle: x -1.10..1.20, z -44.20..-43.60, top y -0.99, 0.02 thick (ESTIMATED in the layout). The
  camera stands at z -39.80, 1.215 m over the sheet, and looks at z -44.798: the puddle lies 3.80 to 4.40 m
  before it. The frame's lowest row meets the sheet's height at z -43.576, 2 cm short of the puddle's near edge.
- So layout puts the pool IN this frame, whole, but in its lowest 56 rows of 720 (y 664..719, the lowest 7.8
  percent), x 367..1061, middle x 708 (the frame's middle is 640: right of centre). 32,475 pixels, 3.52 percent
  of the frame.
- Of those 32,475 the sheet changes 28,616 at all, 19,970 by more than 2 of 255, 2,766 by more than 8, 352 by
  more than 16. Mean change of a pixel: 3.17 of 255.
- Mean colour of the place: with the sheet 50.0 47.6 33.5 (light 47.06); the ground under it 50.5 48.6 34.7
  (48.01); the ground 24 px round it 48.9 45.7 32.5 (45.46). The sheet makes its place 0.94 DARKER than the
  stone under it. On the lit tops of the slabs (the lighter half) it takes 3.80 away (71.25 to 67.45); in the
  joints and the shade (the darker half) it adds 1.90 (24.95 to 26.85).
- The whole frame shifts a little when the sheet is hidden (100,277 pixels at all, 26,178 by more than 2),
  since the sheet is the room's highest water and the look takes the room's water from it. That is why the
  count of the sheet itself is taken inside its own cast place.

## S12 beside it (MEASURED on the picture made to 1,280 by 720; the band x 440..920)

Mean light by rows: 600..629 94 to 99; 630..659 110 to 118 (the lightest rows of the band); 660..689 81 to 89;
690..704 62; 705..719 50. The build on the same band: 59, 44, 39, 47, 43, 37, 66, 49.
By looking at the unmarked crop `s12-low-third-unmarked.jpg` (STATED, mine): the pool's water lies about rows
630 to 690, with leaves, earth and stone under it down to the lowest row.

## Two lines that read against each other (named, not settled)

Layout's box (ESTIMATED) puts the pool in rows 664..719, against the frame's lowest edge. S12 shows it about
rows 630..690 with ground below it: some 30 rows higher, which on the floor is about z -44.8..-43.9, where
layout has the stepping slabs (z -45.60..-44.40). Layout rules the place, so nothing is moved.

## Why no mend is handed in

The scene can set three things of a sheet: its outline, its depth, its place (`src/core/draw.ts`, WaterShape,
BuiltWater). Each can only dim or move what shows through; none adds light. MEASURED above: at the thinnest
(0.02 m) the sheet is at most 1.90 lighter than its stone (joints) and 3.80 darker on lit slabs. S12's pool is
12 to 20 lighter than the stone over it and some 50 lighter than the ground under it.
What would add that light is the surface's mirror share and the light on the water. Reckoned from the
surface's own lines in `src/world/pool.ts` with `config/look.json` (floor 0.04, power 7.5), the mirror share at
this frame's 16 to 18 degrees down is 0.10 to 0.13. Those rows are look's. What stands in the mirror is the
heart's lit air: not read (UNKNOWN), by the note's point 3.
A deeper sheet was not tried: it would read darker, it bends the layout's 0.02, and it would go round point 3.

So, the one line: the pool cannot read as water lighter than its stone by its place, outline, edge or depth;
it needs the look's surface rows or the heart's light, so I stop.

## Raw logs (`logs/`, each WHO, HEAD, COMMAND, RC)

`build-main-4bf39c647.log`, `still-before-4bf39c647.log` (RC 0; the still's sha256 c8990349…417ce, the same as
at 03d3dd398), `build-hidden-4bf39c647.log`, `still-hidden-4bf39c647.log` (RC 0, scratch tree, one file not
committed). `tests/core/page.test.mjs`: not run by me; nothing the page loads is changed.

After the count the one dist was built again from the clean head (`build-clean-4bf39c647.log`, RC 0), so it draws main as it stands.
