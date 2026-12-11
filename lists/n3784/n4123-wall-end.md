# n4123: a walker who meets the end of a wall at its corner (walk_builder, read on main 2ef19f1c0; nothing changed)

## What the code does (src/walk/state.ts and geometry.ts on main)
- stopOf, state.ts 270-277: a solid stops a move when the point he would stand on lies nearer to it than half his
  body (0.2 m) and nearer than where he stands. gapOrDepth, geometry.ts 95 on: for a box the distance outside is
  the straight distance to the box, so beyond a corner it is the distance to the corner itself: his body is a disc.
- along, state.ts 280-291: for a box the only slides are the move's two parts along the box's own two sides
  (289-290). For a round shape it is the part along the rim (281-287).
- moved, state.ts 313-338: the whole move; if stopped, those parts of the stop (326), then the parts along the
  sides of the floors he stands on (327); the longest that is free (328-336). No other way is tried.
- So where he stands off a corner (outside both pairs of sides) and walks on: each of the two side parts brings
  him nearer the corner, both are refused, he stands; the way round the corner (across the line from the corner
  to him) is free and is never tried. At the cell's doorway: he slides along the passage wall, the jamb's end
  stands 0.05 m out; the part along the wall is stopped by the jamb, the jamb's own parts are the same move
  again and a part into the wall. The same as far says: "the walk slides along a box's two sides only".

## The smallest mend I see (not built)
- In moved, only where no part was free (he would otherwise stand): for the box that stopped the whole move and
  for the box that stopped each refused part, where he stands beyond one of its corners, try one more part: the
  move's part across the line from that corner to him (what along does for a round shape, about the corner).
  One helper beside along, about 15 lines in state.ts; nothing in contract.ts; no config key.
- A walker square on to a wall's face still stands (he is beyond no corner).

## Can it move a tick of the take or of the keys person
- It adds a way only at a tick where he was asked to move and stood. MEASURED on 2ef19f1c0, node only
  (stands-probe-2ef19f1c0.txt): over the whole take's 41,152 ticks the take's walker was asked to move in
  21,637 and stood where he was in 0; the keys person in 21,616 and 0. So by this count no tick of either
  can move; the proof is the take's sums and the keys person's and the mouse person's three sums run on the mend.
- Not measured: the other lists (the escape's, the door rolls, far's sweep); a walker of those who stood at a
  corner before would come through now. A case that expects him to stand there would turn: none is known to me
  in src/walk; far's gap files are far's to say.

## Test files
- New: src/walk/wall-end.test.ts (red first on main: a walker by W at a wall's end beyond its corner stands;
  with the mend he comes round; square on to a face he stands as before; where a side part was free before, the
  same place to the last bit).
- Touched: none of the standing files. Run beside it: person, person-keys, person-route-keys, person-coarse,
  doorrolls, escapelists, gap, gap-angles, gap-leads, gap-corner, sidestep, the whole take's sums, the three
  sums of both persons, tsc, parts --check; tests/core/page.test.mjs because the page loads state.ts (a page
  run of both routes on my machine as well); far's pin case and sweep when far pushes them.
