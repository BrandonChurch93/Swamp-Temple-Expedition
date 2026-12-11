# n4066, n4072, n4042, n4046: walk's answers (Dec 11, 2026, Mountain Time)

Bends no kit sentence; changes no test.

## Hand-in: agent/walk-live 3eb6390bc13e521a8452b46fdca855904dc1afdc

- Main 524329c65 merged in (a merge, no rebase). Apart from main: src/walk/person.ts and src/walk/person-coarse.test.ts alone.
- MEASURED on 3eb6390bc: `npx tsc --noEmit -p .` RC 0; `node tools/parts.mjs --check` RC 0 (23 stand-in, 323 built, 2 ended);
  nine files, 61 cases, RC 0 (handin-3eb6390bc-*.txt beside this file).
- The six other test files that load person.ts (tests/creatures/spider-mercy-person, spider-late, src/perform/person,
  src/scenes/escape/gap-angles, gap, src/scenes/logrun/sidestep): 26 cases, RC 0 (handin-3eb6390bc-others.txt).
- person-coarse.test.ts, 5 of 5: at 12 ticks a look he comes to `escape.away` (63 s: for the slow set); the broken copy at 20
  fails; the old follower's three sums are unmoved where the number is not given; its broken copy fails.
- The red of 621164a38 (he stood once in `gate.backCauseway`, off the take's route): mended in 87aec048a. Where the keys he
  holds would carry him, before he looks again, into a state the take has not stood in yet, he lets go of the walk keys.
- New in 4e4f3c084, held by NO case yet: where he has stood 3,000 ticks on end in a state the take has left, the take is
  taken up again there (at the most six times a state). A run in which every look is heard is not changed: 46,608 ticks
  before and after, "taken up again never" (behind-probe-plain0.txt, behind-probe-plain2j.txt).
  By the scratch model of a page that hears looks late (ROUGH 10,4,seed): seed 1 comes to `escape.away` with one taking up
  (behind-probe-rough1.txt); seed 2 does not (behind-probe-rough2.txt): the vines are cut at the third try, then the disc he
  laid down elsewhere than the take's disc is not found by his hands, six times. That lack is the follower's: his hands go
  where the take's went, not to where his own thing lies.
- The old follower's lines touched since main: `const every = this.lacks.every ?? 1;`; `cap`, `half` times every, `went`
  divided by every; `PersonWay` gained optional `every` and `wheelSeen`; `inputs()` gained an optional last parameter
  `whenHeard`; the `notches` line branches on `seen`; new method `standsStill`.
- src/walk/person.ts is imported by src/walk/play-node.ts, by tests and by the harness tests/walk/person-page.mjs (node
  side) alone: no page loads it, so tests/core/page.test.mjs does not run beside it.
- The six paths of n4046 under public/models/flooded and /rough: each blob the same at HEAD, at origin/main and on disk
  (compared by code, `git rev-parse` and `git hash-object`); `git diff --name-only origin/main -- public/models/flooded`: none.

## n4066.1: step 1 on the page

MEASURED (keys-page-ca04403f6-12400.txt): `npm run walk -- --person --keys --page --ticks 12400` on main ca04403f6 and its
working build; headless shell build 1255, Chromium 159.0.8154.6; window 1,280 by 720; the page stepped a tick at a time,
its keys and mouse sent as events. The page's walker stood in `gate.vines` at tick 11,206 and in `gate.socket` at tick
11,819: the vines are cut. It stood where node's stood at every one of the 12,400 ticks read; page errors 0; the pointer
never left the window (0 to 1,271 across, 0 to 719 down); 55 ticks a second; free MB least 498. RC 1 only because the run
was ended at 12,400 of 41,152 ticks by `--ticks`.
No title of tests/core/page.test.mjs names the gate or the vines (searched by code).

The pointer held by the page: READ in src/capture/desktop.ts (252 to 312), not measured. A movement is dropped only as the
first one after the pointer left the document. While the page holds the pointer it does not leave, so a visitor meets the
dropped movement only after the hold is lost (Esc, another window) and the pointer has been outside.

## n4066.4: the deep pool

Not the ground's lack. MEASURED on 3eb6390bc with the walk's own world (pool-probe.ts.txt, pool-probe-3eb6390bc.txt):
`floorAt` gives the ledge's height under 21 of 3,362 points of the pool's two parts, all 21 on the edge the main part shares
with the back ledge. The layout's two keep-outs stand in the ground as solids (y -3.20 to -1.20). A walker sent from the
preset toward the middle of the main part stops at z -32.75, 0.20 m outside the keep-out (half a body); sent along the right
ledge and then toward the middle of the far part he stops at x 1.01, 0.21 m outside.
The hands' figures come from the hands' own test world (src/hands/testing.ts, `handsWorld`): its ground is one floor laid
along the layout's path, six body widths wide, and `solids: []`. Smallest mend: none in the walk. If the hands want it held,
their test world takes the layout's `walk_keep_out` as solids.

## n4066.3: far's second way, agent/scenes-far-gap-leads ab1d4447b

1. By reading: no walk changes where no solid names a point (the map of leads is empty, `along` is called as before).
   MEASURED on ab1d4447b: `npm run walk -- --inputs out/work/takes/whole.inputs.json` RC 0, `escape.away` after 41,152
   ticks, 0 set-backs, 0 refused (far-leads-whole.txt).
2. No clash with agent/walk-live: that branch changes person.ts and its test alone. Not measured: the person's cases on
   far's branch.
3. Yes: I take the lines in src/walk/state.ts and src/walk/contract.ts as mine, on the lead's word.

## n4042.2: the door list

It sits right among the lists: additions alone; `escapeLists` is what it was (36); the list of the door's roll is written
and played after them and ends the command 1 where it does not hold. MEASURED on 3eb6390bc: doorrolls.test.ts 5 of 5.
