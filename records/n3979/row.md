# The row of the words at the murals (the deputy's note n3979, Dec 10, 2026)

The lead's ruling of 11:50 PM MT, as the note gives it: the line of words at the lit murals stays, knowing the
interface sentence, as one named exception; its row says stand-in at 4, departs from the interface sentence, out
when the built murals read or if Brandon says no. The old roots case takes added lines only.

Branch `agent/scenes-far-lit`, head `29c4bbf5431c29234be90973de13227689049a92`, on main
`e7569ee2e670ed871ecd91fc4495ca86ad58d179` merged in (merge `a71d90f5126f886d8f4ee74a265da3c933083ac1`).
Two commits: `c005d1fafe5af0fd3af76722043726870ef2fe96` (four files of the folder),
`29c4bbf5431c29234be90973de13227689049a92` (`parts/PARTS.json` alone).

## What changed

- `src/scenes/roots/draw.ts`: exports `orderPart` (the part `roots.murals.order`, heading "Words in the world")
  and draws the line under its id, the same string as before.
- `src/scenes/roots/parts.json`: the row, last, state stand-in, made of `src/scenes/roots/draw.ts`.
- `src/scenes/roots/roots.test.ts`: the part pushed into `own`. MEASURED `git diff --numstat` against main and
  against the branch's earlier head `8ea1c672f`: 3 added, 0 removed.
- `src/scenes/roots/lit.test.ts`: one case more (8 in the file): the row stands in the list once, in the lead's
  words; the line drawn carries the row's id; at rest nothing draws it.
- `parts/PARTS.json`: written by `npm run parts`.

## MEASURED

- `red1` (the tree with the row taken out of the folder's list; run after the first green run, `cases1`, which
  is not carried here): RC 1, 2 red of 32: the old case of `roots.test.ts` that compares the list with what is
  drawn, and the new case of `lit.test.ts`.
- `cases3` at the head: RC 0, 10 files, 90 cases, 58.65 s (the roots folder, the five logrun files of reach,
  walk, readings, hands and method, `tests/scenes/checks.test.ts`, `tests/scenes/checks-parts.test.ts`).
- `tsc3` at the head: RC 0.
- `parts-head` at the head: RC 0, "28 stand-in, 318 built, 0 fallback, 2 ended". The register before, read from
  its own `counts` on the merge: 27 stand-in, 318 built, 0 fallback, 2 ended. (`parts-before` was run after the
  row was written into the list and before the register was: RC 1, 28 stand-in, the register not as the lists
  give it; it is not a reading of the state before.)
- The register, before against after, read row by row by code: 348 rows before, 349 after; one new row
  (`roots.murals.order`); none gone; 54 rows of the hall of roots differ in the sum of
  `src/scenes/roots/draw.ts` alone; no row's state changed; outside the rows only `counts` differs.

## STATED, UNKNOWN

- STATED: the page loads `src/scenes/roots/draw.ts`, so `tests/core/page.test.mjs` runs beside this.
- UNKNOWN: whether this machine runs that file; it was never run here.
- STATED: `tests/QUICK-SET.txt` and `tests/SLOW-SET.txt` on main hold no line for
  `src/scenes/roots/lit.test.ts`; the lists are outside far's files and were not written.
