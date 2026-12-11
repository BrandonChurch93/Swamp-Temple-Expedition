# The round door's last gap for a walker whose head is off straight: plan (notes n4000, n4006, n4018)

Written by far, 1:38 AM MT, Dec 11, 2026. Nothing under src is written yet. Every number below is MEASURED by node on
eaee7d9e0 in the scratch tree unless marked; logs: out/work/n4000/gap{1,2,3,4,5}.{head,end,raw.log}, lines in
gap.lines.txt, gap2.lines.txt, gap3.lines.txt, gap4.lines.txt, gap5.lines.txt (all runs RC 0).

## Cause
src/walk/state.ts, moved(): a move that is stopped is tried again only as its parts along the sides of the FIRST
shape in the list that stops it (for a box: its two sides; for a round: its rim) and along the sides of the floor he
stands on; the longest free part is taken. At the near end of the side (a box turned 7.67 degrees) the box's part
is a straight slide past its corner, which opens a hair of room at the corner; the floor's part across the way
(v*sin(lean), toward the door's side) then fits into that room and puts him back. From about 4 degrees he stands.

## What was tried and does not serve
- A round end on the box, round first everywhere: W straight falls to 11 of 24 (the round takes the stop where its
  rim leads back into the box). Box first everywhere: W straight kept, leans 4 to 8 still stand (gap2, gap3).
- A round nose at the door's edge, the box ended east of it (gap4): W straight 13 of 44, 0 of 44, 0 of 44.
- Hands' number 3.1 (STATED by hands, records/n3999): opens -85 to +45 but pins sliders on the 3 m line.

## The mend proposed (gap5, variant P0)
One file: src/scenes/escape/system.ts. No config number, nothing drawn, no thing of the layout.
- gapSteer(world) stays word for word: the box, its number 0.45, its place, its state.
- New beside it: the side's near end as two parts of the same id: a round of radius 0.05 m (half the side's depth)
  whose middle lies 0.05 m in from the box's end on its middle line, so it lies inside the box's own footprint, and
  the box ended at the round's middle. Where they stand is the box's footprint less the two corner tips of its end.
- moving(): while the door follows, the escape hands the box alone, as today, to a walker who is short of the turn;
  to one at or past it, the round first and the ended box behind it. "The turn" is where a body that slides along
  the side's face comes to the round: [-1.0021, -0.6049], 47.8293 m along the way out; the slot's alongM, which the
  escape already keeps from the walker's feet at every tick, says which.
- Why by place: the walk asks the first shape that stops him. East of the turn the box must be asked (the round's
  rim leads back into the box there); at the turn and round the end the round must be (its rim carries him round).

## Measured, as it is against P0
| what | as it is | P0 |
| --- | --- | --- |
| W straight, grid 1.2 and 0.75 m in | 44 of 44 | 44 of 44 |
| W straight, close line 0.55 m in | 35 of 35, most 136 ticks | 35 of 35, most 81 ticks |
| on the gap's line from 3, 1.2, 0.75 m | 240, 85, 51 ticks | 240, 85, 51 ticks |
| every heading that faces the gap, each 2.5 degrees, 42 places, leans -75 to +42.5 | 483 of 592 | 591 of 592 |
| head kept aimed at [-1.04, 0.93] (two steps ahead, beside the gap's line) | 1 of 42 | 42 of 42 |
| head kept aimed at [-0.9, 0.93] | 0 of 42 | 42 of 42 |
| hall, lean +4, +5, +6, +7 (of 26) | 0, 0, 0, 0 | 20, 14, 11, 4 |
| lane and pocket, lean +8, +12, +20, +30 (of 16) | 1, 0, 0, 0 | 14, 13, 11, 8 |

"Faces the gap": the straight line of his heading from where he stands meets the line of the door's inner face
between the jamb and the door's edge. The one of 592 not through: from [-1.1, -0.75] at +12.5 degrees, whose line
meets the door's face at x -1.0002, the door's very edge; he meets the side's face east of the turn and slides away
along it, as at any heading over the slant today.
Headings that do not face the gap (hall +8 and more; lane +45 and more) still slide away along the side to the far
corner [1.08, -0.89], as today: that is the side's slant, not the end.
The place of the switch: 0.02 m sooner breaks lean +3 from the hall (3 of 26); 0.02 m later is as P0 within 1 to 3
places. So the switch stands at the turn itself.

## What it could break, and what is not yet known
- src/scenes/escape/gap.test.ts term 1 (lines 182, 186) counts exactly one shape of the id escape.gapSteer in the
  state where the door follows. Short of the turn that holds. At or past the turn there are two of that id. The
  case's own states (presets; a walker 3 m in) are short of the turn as far as I know: UNKNOWN until run. A red there
  is named by its line before any mend.
- The same case's "without" (shapes dropped by that id) drops both parts, so number 0 and "as without" hold.
- The S-alone pocket (69 of 71), the keys' route, the throat, run speed, a set-back at the door: not measured yet.
  Each is run after the build: gap.test whole, src/walk/person.test.ts, the keys' route by walk, hands' sweep
  before and after at the same places and headings (records/n3999), tsc, node tools/parts.mjs --check.
- New cases, red first: headings on both sides of straight from the hall, the lane and the pocket; negatives: the
  round asked first everywhere fails W straight; the box asked first everywhere fails lean +5.5 at [-1.21, -0.46].
- The Decisions line of the kerb (kit/PROGRESS.md line 856): number, state, gap width, layout, "at 0 as it was" all
  hold. It says "an unseen low kerb"; its near end becomes round within its own depth. Whether that is a bend is
  the lead's to say.
- tests/core/page.test.mjs: the page loads src/scenes/escape/system.ts, so it runs beside this group; my machine
  has never run it.
