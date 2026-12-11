# The held case of the far half (the deputy's notes n3920, n3937, n3979, n3990)

Branch `agent/scenes-far-held`, head `2dede5901d0c06e8bad43dfdc58881be6bd19394`, one commit on main
`e7569ee2e670ed871ecd91fc4495ca86ad58d179`, not on the throat's head. One file, new:
`src/scenes/heart/held.test.ts` (150 lines, 4 cases). A test file alone: nothing the page loads.

What it holds: from every start of the far half (6 starts), at 24 headings, a person at the desktop holds W
until he stands; one sidestep (A or D) and W then take him a body's width from where he stood. One place is named
in the file, the throat in the flooded room's far right corner, where S alone frees him; a second such place is
red; held for good is red anywhere.

## MEASURED

- `held-red1` on main's tree, the file with the named place's reach set to -1 (so no place is excused): RC 1,
  1 red of 4: the unnamed sentence does not hold on main.
- `held-green2` at the head: RC 0, 4 of 4, 46.52 s (tests 45.29 s). Its own line: 144 walks from 6 starts (roots,
  flooded, sideroom, heart, roots.rears, setback.roots.cutWebs): 142 come to stand, 2 are set back, 0 still walk
  after 3000 ticks; 1 held where no sidestep frees him: sideroom at heading 285, W 705 ticks, 6.478 m, to
  [1.564, -2.200, -38.351] in flooded.open; freed by KeyS. (The line is in the run before the commit,
  `held-green1`, same file by cmp; `held-green2` prints the same.)
- `held-tsc2` at the head: RC 0. `held-parts` at the head: RC 0, 27 stand-in, 318 built, 0 fallback, 2 ended.
- On the throat's head `b6b8bbd7f` the same sentence was probed earlier (records/n3966, `held-probe1`): RC 0,
  144 walks, 0 held. So the file holds with the throat's mend too; the named place can then go from it.

## STATED, UNKNOWN

- STATED: the file belongs in `tests/SLOW-SET.txt` (about 47 s here); the lists are the deputy's at the landing
  (n3990) and were not written.
- UNKNOWN: headings between the 24; a person who uses the mouse.
