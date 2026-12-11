# n4128: no narrowing keeps the four lines and frees the walks (walk_builder); nothing new built, cb6349523 as it is

## What was measured (scratch print in state.ts on cb6349523, node, then taken out again; the tree is clean)
At every tick at which the way round an end moved a walker in gap.test.ts and gap-angles.test.ts, what had refused
his move and what else stood within 0.23 m of him:
- gap.test.ts, the line of :161 (0.08 m beside the gap's line, the copy without far's side): ONE box refused, the
  end of the corridor's wall (2.60 x 2.60 x 0.30 at x 0.30 z -0.15); nothing else near; his move W, straight.
- gap.test.ts, the line of :212 (gapSteerInM at 0): the same one box, nothing else near.
- gap-angles.test.ts: the same one box (and the passage's side wall 0.60 x 3.20 x 12.00), nothing else near.
- flooded/throat.test.ts: one box (1.60 x 2.00 x 1.65 at x 0 z -36.83), nothing else near, in the case with the side;
  the print's cap was spent before the broken-copy line, so that line itself was NOT read.

## Why no narrowing
Lines 1 and 2 say: with nothing that leads him, a walker who holds W past the end of a wall and meets its corner
STANDS. That is the case of far's sweep itself (far's pin log n4111/pin1: "stands true ... 0.2048 m from the corner
(the box 0.2048 m off)", a jamb, a passage wall's end, a back wall's end): one box, its corner, W, nothing else near.
By shape, by what refused, by what stands near and by the move the two are the same; the way round lies about 27 to 63
degrees off his heading at the round door (DERIVED by me from places printed to 0.1 m: rough) and 50 to 82 at far's
six (far's log), so no bound on that angle parts them either.
The narrowing of my hand-in (one box alone refused) keeps none of lines 1 to 3: one box alone refused there.
The one thing that does part them is the place: a rule that names the escape (its unit, its state or that wall).
That is a switch by place in src/walk/state.ts made to keep a line about a copy that is not built; I have not
built it and would not without the lead's word.

## Not done
- No new branch, no new commit. agent/walk-wall-end cb6349523 stands as pushed, not landed.
- How many of far's 104 walks pass on cb6349523: not measured. Far's sweep file (tests/zz-n4111-keys3.test.ts on far's
  machine) is not pushed, and far's machine is not mine. Far can run it on cb6349523, or I can if it is pushed.
