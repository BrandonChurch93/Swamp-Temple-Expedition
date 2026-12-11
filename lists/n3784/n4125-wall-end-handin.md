# n4125: the end of a wall at its corner; the branch WAITS for the lead's ruling (walk_builder)

FIRST: the mend changes what four standing test lines prove. Each is a "broken copy" line that says a walker
STANDS where an earlier mend (far's side at the round door; the unseen side at the flooded room's throat) is taken
out. With this mend he no longer stands there, or is no longer held. All four hold on main ad22a5e4e and turn red on
the mend. None is touched. In the world as it is (the sides in place) every other line of those files holds.

## The branch
- agent/walk-wall-end cb634952375e56d64bf05444b01d4ba6d60505e8, one commit on main ad22a5e4e. NOT TO LAND as it is.
- src/walk/state.ts (38 in, 10 out): `roundEnd`, one helper; in `moved`, only where no part was free, the part
  across the line from the corner of a box that stopped the move (or one of its parts) to him is tried, once.
  Narrower than my five lines by one thing: a box that leads (leadsTo, far's side) is left out.
  contract.ts and the config untouched. Square on to a face he stands.
- src/walk/wall-end.test.ts (new, 5 cases): by W alone at a wall's end whose corner stands 0.15 m inside his line;
  sliding along a passage wall into a jamb 0.05 m out of it (W and a little D); square on to a face; square on to a
  face that ends 0.05 m to his side; a slide that was free, to the same place to the last bit (pinned on main).
  Red first on main: 2 red (he stood at 1.863 m and 1.868 m, the wall at 2 m), 3 hold. With the mend: 5 of 5.
  Seconds: 0.1 s of cases, 1.8 s the whole command alone: for the QUICK list (not added by me: tests/ is not mine).

## What a visitor gains
A walker who meets the end of a wall or a jamb at its corner and walks on comes round it by W; before, he stood
until he sidestepped.

## The four lines (red on the mend, held on main; raws below)
1. src/scenes/escape/gap.test.ts:161, "takes him through from every free place 0.01 m apart ...": the line
   `walk(beside(CREATURES_M), yawOut, bare).through` expects false ("without the side he stands from 0.08 m
   beside the line"); with the mend he comes through without the side.
2. src/scenes/escape/gap.test.ts:212, "term 3: with gapSteerInM at 0 there is no side and all is as it was ... a
   person who holds W stands where he stood": `asItWas.through` expects false; he comes through.
3. src/scenes/escape/gap-angles.test.ts:252, "fails on a broken copy: the round end asked first everywhere; the side
   alone everywhere": the side alone, off straight: expects not through; he comes through.
4. src/scenes/flooded/throat.test.ts:146 (walk's own file), "fails on a broken copy: without the side he stands in
   the throat at each of the three headings, and only S frees him": he stands at the same three places
   ([1.564, -2.200, -38.351], [1.560, ...], [1.564, ...]) but is freed by KeyD, KeyA, KeyA where it was KeyS thrice.

## What the lead may rule (I do neither without the word)
(a) The mend stands; the four lines are re-stated by their owners (three far's, one walk's) to say what is now true
    of the copy without the side. That changes what those tests prove.
(b) The mend is narrowed. One narrowing I can name, NOT built and NOT measured: the part is tried only where one box
    alone refused every part. It would lose the walker who leans on the passage wall at the jamb (my second case),
    and whether it keeps the four lines is not measured.
(c) The branch is left where it is.

## Sums (node only, the whole take, 41,152 ticks): the same on main 2ef19f1c0 and on the mend cb6349523
- the take's walker, where he stood every tick: 15f4692521926fae065b9b1510bb61e0f686dc562385c0c57d9d61db0ac86c0b
- the take's events every tick (887): ee7f330566b9016d80a2b9cf7fd1763f89df3608c7bc877806d4356915054eee
- the keys person: inputs f6e5eb1d60f638bd7af3861f449d3b9b017778fef559dfc0fa0709c904bd3bf1; calls
  365d866ca9fbe59794c9b753e5d66731612a8495dda2a9accd127887ca31edb8 (154,141); places
  28c45df4c456494a3b39cd12e3181d7579bee36c0feb7a7e5e71566a1c5c5b04
- the mouse person: inputs 2d71ecc4400f57817cc75667459c737b6fb6bfcef353185d85e4c736855cb781; calls
  6ac4797456e78e7138e7017143a31f1e86965897f332d082b4f22a04129ed93b (127,176); places
  ea1d86963d4cd64c70359cca1a35eab6b3b86affbf37a5b0d5a745c1aa61a3ff
No sum moved. (The take's two sums are new probes of mine, take-hash-probe.ts; they were not taken before today.)

## Cases on cb6349523 (my machine, node)
- the named files, one command, RC 1, 339 s: wall-end 5 of 5; person 8 of 8; person-keys 5 of 5; person-route-keys
  5 of 5; person-coarse 5 of 5; doorrolls 5 of 5; escapelists 11 of 11; gap 6 of 8 (lines 1 and 2 above);
  gap-angles 4 of 5 (line 3); gap-leads 4 of 4; gap-corner 4 of 4; sidestep 3 of 3. 65 of 68.
- the quick list whole (297 files) and the new file, one command, RC 1, 282 s: 297 of 298 files; 2,839 cases held,
  1 red (line 4), 1 expected fail, 2 skipped, of 2,843.
- npx tsc --noEmit -p . RC 0. node tools/parts.mjs --check RC 0.
- least free MB through the runs: 503 (floor 350).
- The page loads state.ts: tests/core/page.test.mjs is owed beside it; not run on my machine. No page run was made
  (both routes on a page come after it lands, by n4125). Far's pin case and sweep are not pushed: not run.

## Raws (agent/walk-pairs, lists/n3784/)
wall-end-red-main-ad22a5e4e.txt, wall-end-green-mend-first.txt, wall-end-green-cb6349523.txt,
sums-2ef19f1c0.txt, sums-cb6349523.txt, take-hash-probe.ts.txt, cases-named-cb6349523.txt,
cases-quick-cb6349523.txt, cases-tsc-cb6349523.txt, cases-parts-cb6349523.txt, four-lines-main-ad22a5e4e.txt
