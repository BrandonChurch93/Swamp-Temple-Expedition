# The rising sheet on the stack: head R (the deputy's notes n4069 point 3 and n4079)

WAITS FOR THE LEAD: R changes what three standing cases of src/scenes/escape/escape.test.ts prove (named below) and turns the row `escape.the-rising-water` to built with no spray drawn. Nothing lands on my word.

Made by `/root/room_waters_builder`, Dec 11, 2026, 3:25 to 3:30 AM MT. All MEASURED on this machine unless marked.

## The head

- R = `d8cf674702411a57a278766b786245336f3d4d4b` on `agent/roomwater-rising-b`, pushed.
- It holds: B `2ba10e08b` + near's swamp S `eb742f33e4fb481af995e5729cea006c63223892` (merge `335ace9ed`) + main `9828fd4f8ff79b99fef633d4168fe3275b323cbf` (merge `386db7fc6`) + one commit of the test edit (`d8cf67470`). Merged, never rebased.
- Three files clashed with S: `parts/PARTS.json` (S's file taken, then `npm run parts` wrote it), `src/scenes/escape/draw.ts` (both lines kept), `src/scenes/escape/escape.test.ts` (S's shape taken in both clashes, then widened). Main merged with no clash.

## R against S and main together (`r-against-s-and-main.diff`)

| File | Lines in | Lines out |
|---|---|---|
| src/scenes/escape/draw.ts | 6 | 1 |
| src/scenes/escape/parts.json | 12 | 4 |
| parts/PARTS.json (by `npm run parts`) | 25 | 13 |
| src/scenes/escape/escape.test.ts | 28 | 10 |
| tests/scenes/escape-waters.test.ts (new) | 146 | 0 |

## Each test edit against S (`escape-test-against-s.diff`)

1. Case "the escape, drawn > keeps a parts.json that is the list of what it draws, and a list with a row less is caught": 21 in, 8 out.
   - The admitted rows (`builtAlone`) are found by the same helper (`builtSheetsOf`, and no stand-in of that part) over the temple down AND every state of the table, where S read the temple down alone. The rising water enters by itself: it is drawn built in each of the 11 states of a room and in no state as a stand-in (MEASURED by a probe, since removed).
   - `expect(builtAlone).toEqual([swamp.part])` now names both waters.
   - Withheld from the admitted list, both rows are caught in the words "it reads built and no made file is handed in for it"; new: each is caught one by one with the other admitted.
   - `standInRow`, the row whose words a water's row is turned back to, is no longer asked to have no made file: with both waters built the escape's one stand-in row left is the torrents', which has a made file handed in. On S that row was the rising water's.
   - OUT: the broken copy "the rising row turned to built" (`state: builtStates[0]`). That row is built now, so the copy would change nothing. What it proved (a row that reads built with no made file is caught) is carried by the rows withheld above, in the same words.
   - IN: the rising row turned back to a stand-in's words while the sheet is drawn built is caught, as S does for the swamp.
2. `risingFaults` (used by both cases of "the rising water of the escape, drawn"): 4 in, 1 out. A sheet of the rising water is read in either kind, and one that is no built sheet with the flag false is a fault.
3. Case "the rising water of the escape, drawn > fails on a broken copy: a sheet left where the water started, a sheet left out, a sheet drawn where no water stands": 3 in, 1 out. The sheet left out is left out in either kind; new broken copy: the stand-in sheet `risingOf` gives in the built sheet's place is caught.

No line of S's swamp checks is taken out but the four named in 1.

## What ran on R

- `npm run parts`: 12 stand-in, 334 built, 0 fallback, 2 ended (S: 13 and 333). `npm run parts -- --check`: RC 0, "The register on disk reads as the lists give it."
- `npx tsc --noEmit -p .`: RC 0.
- One run, 16 files, 249 of 249, RC 0, 46 s wall (`tests-r.txt`):
  - src/scenes/escape/escape.test.ts 68 of 68 (36.6 s)
  - src/scenes/escape/sinking.test.ts 9 of 9
  - src/scenes/escape/made.test.ts 9 of 9 (42.7 s)
  - tests/scenes/escape-waters.test.ts 5 of 5
  - beside them, because they read the sheets or the register: tests/scenes/near-waters.test.ts 16, tests/world/roofed-waters.test.ts 8, tests/world/plain-water.test.ts 4, tests/world/built-rooms.test.ts 7, tests/scenes/hero-heart-water.test.ts 7, tests/scenes/checks.test.ts 9, tests/scenes/checks-parts.test.ts 11, tests/core/standins.test.ts 28, tests/core/frame-list.test.ts 16, tests/core/record-list.test.ts 3, tests/tools/parts.test.mjs 38, tests/tools/frame-list.test.mjs 11.
- NOT RUN: the whole quick set and the rest of the slow set on R; `tests/core/page.test.mjs` (R touches src/scenes/escape/draw.ts, which the page loads; this machine has playwright's chromium and the disk for it, RECKONED from an earlier 1,181 s run, not tried on R).

## For the deputy

- `tests/scenes/escape-waters.test.ts` stands in neither tests/QUICK-SET.txt nor tests/SLOW-SET.txt (79 ms of tests): yours to place. `tests/scenes/near-waters.test.ts` and `tests/world/roofed-waters.test.ts` read NONE in the lists on R too.
- The escape record on main goes stale when R lands (src/ changes).
- Torrents and spray: no row touched.

## After the lead's word (the deputy's notes n4081 and n4085, 3:33 and 3:35 AM MT)

The lead, 3:20 AM: the rising sheet YES; built stands for the sheet alone; spray and foam stay owed (end list and the particle build); torrents stay a stand-in; "The merged case of 2 and 3 lands holding both edits and nothing else". So R does not land. Three heads now:

- **R** `d8cf67470` on `agent/roomwater-rising-b`: not moved, unlanded.
- **P, the plain head, which rides in group three**: `34fd3efc1362d162dea53135a3c4b3f684751cad` on `agent/roomwater-rising-b-plain` = R plus one commit, 3 in, 8 out, in src/scenes/escape/escape.test.ts alone (`plain-against-r.diff`; against S the file is 23 in, 10 out, `escape-test-plain-against-s.diff`). Out of R: the helper `unmade`, each water withheld alone, the guard `toBeDefined`, and the sort (the two faults stand in the file's order, each written in full).
  - The one line of P's case that is neither edit, for the lead's spot check: line 293, `standInRow`, the swamp's line less `&& !handedIn.some((r) => r.part === row.id)`. With both waters built, the escape's one stand-in row left (the torrents') has a made file handed in; with the clause kept no row is found and the case cannot run.
  - Ran on P (`tests-p.txt`): escape.test.ts 68 of 68, sinking.test.ts 9 of 9, made.test.ts 9 of 9, tests/scenes/escape-waters.test.ts 5 of 5; 91 of 91, RC 0, 42 s. Parts check RC 0 (12 stand-in, 334 built, 0 fallback, 2 ended). tsc RC 0.
- **The additions**, to land after the candidate: `agent/roomwater-rising-more` = P plus one commit, 4 lines in, none out (`more-against-p.diff`): each water withheld alone is caught, and the borrowed row is found. escape.test.ts 68 of 68, tsc RC 0.

Spray and foam of the rising water: no stand-in row of the register holds either (14 rows that read stand-in searched, 12 counted and 2 ended); the one row naming either word is `escape.the-rising-water` itself. They go on the end list.
