# The walk's report

Written by walk_builder for the lead. Dec 4, 2026, 4:21 PM MT, on `agent/walk`. The newest report replaces the one before it; the walk's standing words are in `HANDING-IN.md` and `WALK.md`. The report of note n2481 (the escape's lists) is this file as `bdbea672` holds it.

## Note n2510: the whole test's time

Result: the whole test is measured file by file; the step of the world is mended in `src/walk/` (the take alone 17% faster, no tick moved, no test weakened); the list of the fifteen slowest went to the lead and to tools_builder in one mail at 3:49 PM MT; the flat boat's place at each tick went to scenes_near_builder at 3:50 PM MT.

### Point 1: the measure

- MEASURED alone on `bdbea672`, 3:00 to 3:31 PM MT, `npm test` with a reporter that writes each file's seconds (kept outside the repo; the list of every file is at `out/work/logs/n2510/whole-times.txt` and was attached to the mail): 195 files passed; 2,116 passed | 1 expected fail | 2 skipped; 1,810.00 s on the wall.
- The files' own seconds sum to 5,379 (import 350.5, tests 5,028.5): 2.97 times the wall. Three workers run full the whole time on the 4 cores, so the wall falls only with less work or more workers; cutting or reordering files gains nothing. Whether a fourth worker fits beside the browsers in 7 GB is UNKNOWN, not tried.
- The walk's 43 files were 1,073 s of the 5,379.

The fifteen slowest (seconds are import + tests of the file; what each spends it on is read from its tests' own times):

| # | File | Seconds | What it spends them on |
| --- | --- | --- | --- |
| 1 | `tests/core/page.test.mjs` | 781.9 | 66 tests on the built page in a browser. Six take 63 to 90 s each: autopilot with a take not there 90; the site as it ships 81; a look's part 76; emulator greys 65; autopilot plays a take file 64; a look of a part on the site 63. Inside the six: UNKNOWN, not opened |
| 2 | `tests/creatures/alligator-gives-way.test.ts` | 402.7 | Nearly all in its hook; its tests are 17, 10 and 6 s |
| 3 | `src/perform/whole.test.ts` | 394.1 | 46 tests; "same take byte for byte" 98 s is the take twice; broken copies 64, 26, 25, 17 s, each the take or a part of it |
| 4 | `tests/creatures/alligator-gives-way-take.test.ts` | 377.3 | All in its hook: the take stepped in four worlds a tick, then the escape's twelve lists made and played |
| 5 | `tests/hands/reading.test.mjs` | 371.8 | One test of 348 s on the built page. Inside: UNKNOWN |
| 6 | `src/walk/boats.test.ts` | 213.5 | Import 139.9: the take followed to the boarding (about 83 s), the landing's lists, the twelve lists (33 s). Tests 73.6 |
| 7 | `tests/creatures/spider-falls-aside.test.ts` | 208.9 | "Clear" 58.5 s; the rest in its hook and the other tests |
| 8 | `tests/core/whole-take-draws.test.ts` | 185.1 | Its hook: the whole take with its draws |
| 9 | `tests/tools/determinism.test.mjs` | 167.8 | One browser run of 139 s |
| 10 | `src/walk/pass.test.ts` | 161.0 | The crossing lists 69 s; the whole lists of the first and last starts 48 s; the middles played again 33 s |
| 11 | `tests/tools/seq.test.mjs` | 153.2 | Motion trial 59 s, blockout trial 53 s, `--check` 34 s |
| 12 | `tests/core/site.test.mjs` | 147.7 | The notes scan 50 s; two builds 19 + 19 s |
| 13 | `src/scenes/logrun/walk.test.ts` | 129.1 | Two broken copies 44 + 42 s; the walk 21 and 19 s |
| 14 | `tests/tools/preset.test.mjs` | 123.0 | One still test 89 s; one of 22 s |
| 15 | `src/walk/setbacklists.test.ts` | 112.1 | Its hook makes and plays the lists (about 85 s); the broken copies play each list twice (26 s) |

The next ten: `src/walk/behind.test.ts` 110.0, `tests/hands/page.test.mjs` 101.9, `src/hands/arm.test.ts` 95.0, `src/walk/rings.test.ts` 92.8, `src/walk/scatter.test.ts` 92.3, `tests/hands/emulator.test.mjs` 87.5, `src/walk/edges.test.ts` 70.5, `src/walk/walk.test.ts` 58.2, `src/walk/logs.test.ts` 48.0, `src/walk/arrival.test.ts` 45.5.

### Where a tick's time goes

MEASURED by a profile of the performer's whole take (38,788 ticks, 2.30 ms a tick with the profiler on; kept at `out/work/logs/n2510/prof-take.txt`). Shares are of the whole take's time.

| Where | Share | Whose |
| --- | --- | --- |
| The performer's own deciding (`gapAt` 16.5%, `lookAt` 19.6%, `carriedIn`, `restOf`, `aimOf`) | about 35% | perform |
| The spider system's step (`spiderPose`; `src/creatures/spider/rig.ts` 19.5% by itself) | 26.3% | creatures |
| The hands' step (`settle` 16.6%; `wordsOf` in `src/hands/messages.ts` 13%) | 17.1% | hands |
| `movingOf`, asked several times a tick of the same state (the spider's shapes 12.5%, the logrun 5.4%, the flooded rooms 5.3%, the landing 1%) | 16% | the walk asked; the systems answered |
| `allActs` of `src/walk/table.ts`, asked each tick by `src/hands/messages.ts`, `src/hands/places.ts` and the scenes | 4.2% | the walk |

### Point 2: the mend in `src/walk/`

- `src/walk/state.ts`, `movingOf`: what a system's `moving` gave of a slot at a tick is kept by the world, the system and the slot object, and handed again where the same slot is asked of at the same tick. `moving` is given its slot, the tick and the world and nothing else, and the contract says a state is read and never changed, so the kept is what asking afresh gives. A slot that is no object is asked of each time.
- `src/walk/table.ts`, `allActs`: the areas' lists laid end to end are kept by the table. At every ask every row is looked at against the kept list, so a row pushed, taken out, put in the place of another, or a list or the areas handed anew is seen and the list laid again.
- Tests beside the code, `src/walk/kept.test.ts` (7 tests): the kept against asking afresh over a stretch of ticks in a test world and in the world as it is built from each unit's start, forward and in the other order; the same slot at another tick, another slot, another world, a slot that is no object; six kinds of change to a table's acts. Broken copies inside the tests: a keeping by the slot alone, a keeping by the table alone, a keeping by the lists and their lengths: each is caught. By hand as well: the two real functions broken the same ways fail 4 of the 7.
- No test is changed or weakened: no test file but the new one is touched.

What it does to the performer's take: no tick moves. MEASURED: the take's probe (38,788 ticks, 639 events, 366 cues, the sum of every event, the marks) is the same 23 lines before and after (`out/work/logs/n2510/tp2-before.txt`, `tp2-after2.txt`, compared byte by byte).

| What, each alone (MEASURED) | Before (`bdbea672`) | After |
| --- | --- | --- |
| The performer's whole take, stepped once | 97.96 s | 81.06 s and 80.92 s (17% less) |
| The walk's tests (`npx vitest run src/walk`) | 43 files, 399 passed, 1 expected fail, 344.67 s | 44 files, 406 passed, 1 expected fail, 315.83 s |
| The whole test in the four | 1,810.00 s | 1,765.00 s with two more files, 197 (import 311.27 s, tests 4,937.53 s; before: import 350.5 s, tests 5,028.5 s) |

### The four, alone, on `9f2359fe` (check 71)

MEASURED, 3:48 to 4:18 PM MT, nothing edited and nothing run beside it (`9f2359fe` is commit `4694293d` and the merge of main `b9fb842e`). Logs: `out/work/logs/check71/`.

- `npm run build`: exit 0.
- `npm test`: Test Files 197 passed (197); Tests 2,129 passed | 1 expected fail | 2 skipped (2,132); Duration 1,765.00 s.
- `npm run determinism`: PASS, 9 draws in 4 fresh browser processes; take hash `03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`.
- `npx tsc --noEmit`: exit 0, 0 bytes.

The gain on the wall is small: 45 s of 1,810, with two more files in the run. The step is the walk's share of a tick only; the larger shares are the performer's deciding, the spider's pose and the hands' words.

### Point 3: the others

One mail, the same text, to the lead and to tools_builder at 3:49 PM MT, with the list of every file attached: the fifteen above with cause and cure, and the profile by owner. Nothing outside `src/walk/` is changed. The cures named, each its owner's step:

- creatures: the take test's hook to measure in `each(name, state)` of `rideLists`/`flightLists` (MEASURED 28 s less in a copy, note n2481); one stepped take shared by the three slow files; the spider's pose of a slot at a tick kept once (it is made in its step and again in its `moving`).
- perform: one take kept for `whole.test.ts`; a broken copy over a stretch, not the whole take.
- hands: `wordsOf` made when the table's state or the hands change, not each tick.
- scenes: the logrun's broken copies over a stretch.
- core, tools, hands' page tests: their owners time the long browser tests; what is inside them is UNKNOWN to me.

### Point 4: the flat boat's place at each tick

Sent to scenes_near_builder at 3:50 PM MT, before it asked, with one row a tick attached (`out/work/attach/boat-ticks-n2510.csv`). MEASURED by code: a walker made at the first preset (`landing`) who stands still for 721 ticks; the boat is the floor that moves under his feet, read with `deckUnder` of `src/walk/boats.ts` through `movingOf`.

- Its line: the layout's `line_in` of the solid "Flat boat": straight, x 3.1, z 75.2 to 67.2, 8 m, in 600 ticks (10 s) from tick 0. At tick n it has come 8 × (1 − (1 − n/600)²) m; the first tick 0.02664 m (1.599 m/s); still from tick 600.
- Its heel: none in the walk. The floor is a box, its turn about y is 0 and its top is y −1.1 at every tick. A heel or a bob is the drawing's alone; his feet stay on the flat top.
- Its height on the water: top y −1.1, the water's top under it y −1.2: 0.10 m over the water at every tick. The floor is 1.2 × 0.25 × 4.5 m (y −1.35 to −1.1); the layout's solid is 0.45 high (to y −0.9).
- Him on it: made 1.2 m ahead of the floor's centre and carried with it; the table's state is `landing.boat` for all 721 ticks.
- The same measure on `9f2359fe` after the merge of main gives the same list, byte for byte.

### Not built, named

- The walk's own slow files (`boats.test.ts`, `pass.test.ts`, `setbacklists.test.ts`, `behind.test.ts`, `rings.test.ts`, `scatter.test.ts`) are mended only through the step; none of their own doubled playing is taken out in this note (the broken copies of `setbacklists.test.ts` play each list twice, 26 s; `rings.test.ts` and `scatter.test.ts` each step the whole take once, 92 s each, and could share one).
- The performer's deciding, the spider's pose, the hands' words: not mine.
- My fault, named to the lead at 3:48 PM MT: the low line for `9f2359fe` went out seconds after the push, not before it.

### Asks

None. Note n2560 (4:13 PM MT) is saved at `out/work/walk-note-141.md`; its points 4a, 4b and 4c are next, in that order.
