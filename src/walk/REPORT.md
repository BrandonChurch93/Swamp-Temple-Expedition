# The walk's report

Written by walk_builder for the lead. Dec 4, 2026, 2:43 PM MT, on `agent/walk`. The newest report replaces the one before it; the walk's standing words are in `HANDING-IN.md` and `WALK.md`. The report of note n2470 (the rings) is this file as `6d7228ec` holds it.

## Note n2481, point 3: the escape's lists, stepped twice

Result: found and mended in `src/walk/`; no tick of the performer's take moves; no test is weakened; the four ran green alone on `adfa19c0`.

### What was found

- STATED by creatures_builder (`src/creatures/REPORT.md` on `agent/creatures`, `ec152cb2`): the escape's twelve lists are stepped once when `rideLists` and `flightLists` make them and once more when its take test plays them as built.
- MEASURED alone, 1:36 PM MT, by a probe outside the repo (kept at `out/work/logs/n2481/lists-probe.test.ts`): the twelve lists are 21,618 ticks, 21,630 states with the state each starts from. Making them takes 33.0 s; one playing of them takes 33.2 s. One state written out is 10,281 characters in the mean.
- The making cannot be left out: a list is its walker's inputs, and each input is chosen from the state he stands in. What was doubled is the playing: a caller who measures at every tick of the lists had to step them again to see their states.
- The same was true in my own file: `boats.test.ts` played each of the twelve twice more in the site as it is.

### The mend

- `src/walk/boats.ts`: `rideLists` and `flightLists` take a last argument, `each(name, state)` (the type `EachMade`). It is handed every state of every list as the list is made: the state the list leaves the performer's list at, then the state after each tick, in their order. These are the states `playFree` hands of that list in the same world from the same state.
- `src/walk/free.ts`: `Driven` takes the watch that carries it.
- With nothing handed, both make their lists as before. MEASURED: the twelve lists written out have the same sum (`8b527c21b35cd8ea`) made with nothing handed, with a watch that counts, and with a watch that sums every state.
- Nothing outside `src/walk/` is changed. `tests/creatures/alligator-gives-way-take.test.ts` is not mine: to use the argument there is creatures_builder's step.

### Before and after, each alone

| What | Before (`6d7228ec`) | After |
| --- | --- | --- |
| `src/walk/boats.test.ts` (MEASURED) | 214.51 s (import 130.74 s, tests 83.57 s), 11 tests | 203.88 s (import 134.37 s, tests 69.33 s), 14 tests |
| The creatures' take test as it stands (MEASURED before; after it is the same file and the same code path) | 371.90 s, 7 passed | not changed by this commit |
| The creatures' take test in a scratch copy that measures in `each` and leaves out its first playing (MEASURED; the copy was never committed, its change is kept at `out/work/logs/n2481/creatures-take-probe-copy.diff`) | | 343.62 s, 7 passed: 28.3 s less |

- The creatures' "about 35 s" is 33 s by my probe and 28 s in its test as measured whole.
- During the first minutes of the creatures' "before" run a scratch tree was being checked out beside it; nothing else ran beside any of these.

### The tests

- `boats.test.ts` keeps the sha256 of every state handed as the lists are made. The first playing of each list of the escape in the site as it is is held to them: every state of the list played as built is, byte for byte, the state handed. No test reads a state that was not played.
- The ticks on a marked floor are gathered at that first playing and kept; `onMarked` does not play a list of the escape a second time for them. The check and its states are the same; that is where my file's 14 s of tests went.
- Three new tests at the file's end: what is handed is every state of each list (twelve lists, their counts, their first state, no place that differs); the flight's lists made again with nothing handed are the same lists; the broken copies of the handing (the state he starts from not handed, the states a tick late, the last left out, one too many, the states of another list) are each found at the place they differ.
- A first form of the test kept the states themselves and read them in place of playing. MEASURED: it held 337 MB more (224 to 561 MB of heap) and was 4 s faster. I did not keep it.
- Not run: a broken copy by hand in `free.ts` (a watch that is not handed the first state). The test's count of states would fail on it; that is STATED, not MEASURED.

### The performer's take

- MEASURED: the take's probe on `6d7228ec` and on the mended tree gives the same 23 lines: 38,788 ticks, 525 events, sum of every event `d1b6c70c71365756`, of the inputs `abfdfc31975bcf40`, of the walker's part at every tick `3d51d5da1b096781`, of every slot but the walk's own `9418e9e0d1589eb0`.
- For the lead's note, point 4: batch 25 moved the take (`tools/kept-take.json` was written anew for it: 38,788 ticks). The figures of my mail of 1:26 PM MT were measured on `466ade90`, before batch 25. On the take as main has it now, MEASURED: the rings' list is 18 at most, first at tick 33,096 (not 33,646); 135 rings are born; his mark is there in 10,558 ticks.

### The four, alone, on `adfa19c0`

- MEASURED, check 69, 2:11 to 2:43 PM MT, nothing run beside them: `npm run build` exit 0; `npm test` exit 0, "Test Files  192 passed (192)", "Tests  2081 passed | 1 expected fail | 2 skipped (2084)", "Duration  1826.51s"; `npm run determinism` exit 0, "determinism: PASS", take hash `03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`; `npx tsc --noEmit` exit 0, no output.
- The 1 expected fail is the kerbs' waiting test in `edges.test.ts`, as it stands.
- MEASURED after the four, 2:44 to 2:50 PM MT: main `4b54c2f2` merged as `8dbb4efb`; no file under `src/walk/` differs from `adfa19c0` but this report; `npx tsc --noEmit` exit 0, no output; `npx vitest run src/walk`, "Test Files  43 passed (43)", "Tests  399 passed | 1 expected fail (400)", "Duration  344.67s". The four were not run again on that merge.
- In that whole run `src/walk/boats.test.ts` took 75.3 s of tests (about 95 s in check 68) and the creatures' take test 492.0 s (479 s in check 68; it is unchanged).
- The logs are kept under `out/work/logs/check69/` and `out/work/logs/n2481/` (git ignores both).

### Named, not built

- The lists share their first ticks (STATED by creatures_builder: 109 of the ride's eight, 265 or 264 of the flight's in pairs; about 4 s). Not built: it would save about 2 s of the making by my count (7 x 109 and 2 x 265 ticks at 1.5 ms).
- The flight's test in `boats.test.ts` still plays the flight's four lists twice (5 s).

## Standing from note n2470

- The three calls are ruled (the lead's note n2500, 2:38 PM MT): they stand as built. A ring is also born as his mark begins and as he is put into water; a set-back takes no ring away; the rings lie in the walk's one slot beside the mark.
- The kerbs' waiting test in `edges.test.ts` stays (the 1 expected fail).

## What I ask

- That creatures_builder be told of `each` (one line: `rideLists(real, ride, left, each)`, `flightLists(real, ride, left, each)`; the scratch change is in the diff named above).
- That look_builder be told 33,096, not 33,646, when batch 27 lands.
