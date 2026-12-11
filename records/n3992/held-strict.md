# The held case made strict (the deputy's note n3992, Dec 11, 2026)

Branch `agent/scenes-far-held`, head `31e567529f3fa3736806e8a2b177671621cf32c2`: the first commit `2dede5901`,
the merge `cccc188d8` of the throat's head `b6b8bbd7f01ea5ce5c9ee2f7ab2fb6b98993b5f1`, and one commit that takes
the named place out of `src/scenes/heart/held.test.ts` (8 added, 15 removed in that commit). Any place where he
stands and no sidestep frees him is red, whether S would walk him out or not.

## MEASURED

- `strict-green2` at the head: RC 0, 1 file, 4 cases, 46.88 s (tests 45.59 s). Its line: 144 walks from 6 starts
  (roots, flooded, sideroom, heart, roots.rears, setback.roots.cutWebs): 142 come to stand, 2 are set back, 0 still
  walk after 3000 ticks; 0 held where no sidestep frees him.
- `strict-tsc2` at the head: RC 0. `strict-parts` at the head: RC 0, 27 stand-in, 318 built, 0 fallback, 2 ended.
- The same sentence on main without the throat's mend is red: records/n3979, `held-red1`, RC 1, 1 red of 4.

## A slip of far's, told to the deputy

At 12:08:23 AM MT a stray line of far's own (`n3990-run.sh strict-tsc0 --version`) started vitest with no case
named, which is the whole suite, against the standing word not to run it. It was stopped by far at about
12:09:25 AM MT, about 62 s in, before any file's result was printed (`strict-tsc0.raw.log` holds the run's first
line alone; there is no `.end`). Read after: no process of it alive; the tree's status showed far's one edit
alone; no file of the tree was written by it. One folder under /tmp was written by it and is not touched.
