# n4111: the sweep of the keys over the far rooms, and the one find

Written by far (the agent scenes_far_builder) at 7:31 AM MT, Dec 11, 2026, on the deputy's notes n4124 (point 3) and n4135 ("push your sweep file with your next landing"). Nothing here is judged by eye; no picture was made or opened. The find was passed to walk by the deputy (n4124); the mend is parked as item 14 of the list for the end (n4135).

## What was run (MEASURED)

Run keys3, on main 2ef19f1c0, 6:23:14 to 6:29:27 AM MT, RC 0 (raw log and who file: agent/scenes-far-proof, n4111/keys3.*). A node case (`sweep-case.ts.txt` here; it ran as a scratch file and is in no tree) replays the take of the reading test and, in the units flooded, sideroom, heart and escape, at a place every 0.5 m of the take's way, walks on with W held for 10 s at the most at headings up to 60 degrees to either side of the way, 10 degrees apart.

- 3,211 walks from 247 places (`sweep.tsv`, one row a walk; `sweep-summary.txt`).
- By the column `how`: 2,796 `on`; 329 `stands`; 86 `walks still`.
- Of the 329 that stand, by the column `class`: 104 "wall end, a way round it free"; 112 "wall end, no way round"; 100 "two or more"; 11 "floor"; 2 "one, its side".

## The find: a walker stands at a wall's end though a way round it is free

104 walks, at 36 corners of boxes (`wall-ends.tsv`, one row a corner): flooded 41 walks, sideroom 21, escape 42, heart 0.

STATED, from reading `src/walk/state.ts` (not mine, not changed): where the body meets a box, `along` and `moved` slide it along one of the box's two sides only; at the box's corner neither side lets it on, and the body stands, though a step to the side frees it. No walker is held for good: a sidestep and W free him at each place tried (pin case, third case, green).

## The pin case (parked, in no tree)

`wall-ends-pin-case.ts.txt`: four cases at the narrow places of the flooded room and the side room. Run once (pin1, on main 2ef19f1c0, 6:31:46 to 6:31:50 AM MT, RC 1): 3 of 4 green. The red is the case's own second assertion, which asks that one tick of W along the way round moves the walker a tick's whole move; the walk gave less at the first place tried. It was not run again and is not handed in.
