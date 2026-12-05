# The walk's report

Written by walk_builder for the lead. Dec 4, 2026, 5:15 PM MT, on `agent/walk`. The newest report replaces the one before it; the walk's standing words are in `HANDING-IN.md` and `WALK.md`. The report of note n2510 (the whole test's time, the step's first mend, check 71) is this file as `d43851c1` holds it.

## Notes n2560 and n2580 (and what n2590 adds)

Result: point 1 is mailed (check 71's lines, 4:19 PM MT). Point 4a: one more mend of the step in `src/walk/`, exact to the bit, no tick moved; the four on it is green (check 73, mailed 5:04 PM MT). Point 4b: I find no sentence of rules 6 and 9 of addendum 009 unbuilt; three lines were short of whole: the one in my folder is built by n2580's word (the landing's row of `WALK.md` carries rule 6's timetable), the one in `kit/` the lead has logged, the one in `tests/creatures/` is creatures_builder's. Point 4c: the list of ten places went by mail at 4:40 PM MT. Point 5: no further number of mine is needed.

### Point 4a: the step in my own folder

- `src/walk/geometry.ts`: `inside`, `gapTo` and `gapOrDepth` lay the point into the box's frame once and make no pair for it; a box that is not turned takes a path with no sine and no cosine. The sums are the same sums in the same order, so every answer is the same to the last bit.
- `src/walk/geometry.test.ts` (2 tests): the three answer as the plain form does, to the last bit, of every box, turned or not, and every round shape; a broken copy, a form that takes every box as not turned, is caught on the turned boxes and on none that is not turned.
- No test is changed or weakened.

What it does to the performer's take: no tick moves. MEASURED on the merged head: the take's probe gives the same 23 lines with the old and the new geometry (`out/work/logs/n2510/tp3-before.txt`, `tp3-after.txt`: 38,788 ticks, 752 events, 479 cues). The take's events went from 639 to 752 between `bdbea672` and `d43851c1`: that came with main's merge and not with a line of mine (the same count stands with my geometry taken out).

| What, each alone (MEASURED) | `bdbea672` | `9f2359fe` (n2510) | `f1691e6a` (this note) |
| --- | --- | --- | --- |
| The performer's whole take, stepped once | 97.96 s | 81.0 s | 70.2 s |
| A tick under the profiler | 2.30 ms | not taken | 1.71 ms |
| The walk's tests (`npx vitest run src/walk`) | 43 files, 344.67 s | 44 files, 315.83 s | 45 files, 408 passed, 1 expected fail, 295.9 s |
| The whole test in the four | 1,810.00 s (195 files) | 1,765.00 s (197 files) | 1,701.09 s (198 files) |

### The four, alone, on `f1691e6a` (check 73)

MEASURED, 4:34:40 to 5:04:23 PM MT, nothing edited and nothing run beside it. Logs: `out/work/logs/check73/`. Mailed to the lead and tools_builder at 5:04 PM MT.

- `npm run build`: exit 0.
- `npm test`: Test Files 198 passed (198); Tests 2,131 passed | 1 expected fail | 2 skipped (2,134); Duration 1,701.09 s (import 296.08 s, tests 4,757.97 s).
- `npm run determinism`: PASS, 9 draws in 4 fresh browser processes; take hash `03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`, the same as check 71.
- `npx tsc --noEmit`: exit 0, 0 bytes.

A fault, named to the lead at 4:39 PM MT: the first run of the four on this head (check 72, begun 4:31:55 PM MT) did not run through. Its `npm test` ended with exit 143, a signal, 48 s after it began; the cause is UNKNOWN (I find no step of mine that sent it; nothing else ran on the machine). I stopped what was left of it at 4:34 PM MT and began the four anew as check 73 at 4:34:40 PM MT, started so that it hangs on no shell of mine. What is left of check 72 is kept at `out/work/logs/check72-stopped/`.

### Not built in 4a, named

- An index over the ground's floors for `floorAt` (6.6% of the take under the profiler). The risk: an index goes stale where a test hands a changed ground. ASK: build it with the same every-ask check as `allActs` has, or leave it?
- `setbacklists.test.ts`: its broken copies play each list twice (26 s). Taking the second playing out would weaken them; left.
- `rings.test.ts`, `scatter.test.ts` and `boats.test.ts` each step the whole take once (about 70 s each now). One file for the three would step it once; three files cannot share it, each runs in its own worker. Left, because it moves tests between files; say if you want it.
- `pass.test.ts`: its playing again is what the test holds; left.
- The flooded room's and the log run's moving shapes are made in `src/scenes/` and are not mine. The walk's side is done: `movingOf` asks each once a tick (n2510).

### Point 4b: addendum 009, rules 6 and 9

Read whole, sentence by sentence, against main at `f7bb9ec3`. Mailed to the lead at 4:39 PM MT; the one line in another folder went to creatures_builder at the same minute. The lead answered in note n2580 (4:41 PM MT, saved at `out/work/walk-note-142.md`).

Short of whole, and what became of each:

1. Rule 9, "Each then makes off along its line and draws a wake". MEASURED after the four, by a probe outside the tree over the performer's whole take with the alligator's own drawing asked for its marks at every tick (`out/work/logs/n2560/marks-probe.txt`): both hand a mark at every tick of their making off, ticks 38,034 to 38,213, 180 ticks each, strength 1.000 falling to 0.010 as each sinks, and none before or after; the big one's top speed 2.848 m/s, the second's 2.672 m/s. So the wake is handed to the water in the take. What is missing is the test: none under `tests/creatures/` holds a mark for the two of the escape (`alligator-wake.test.ts` and `alligator-marks.test.ts` hold Arrival and Pass). Folder: `tests/creatures/`, creatures_builder's, to add by n2580; the measure went to it and to the lead at 5:06 PM MT. My mail of 4:39 PM MT named tick 38,506 as the start; that was an older take's number, corrected in the mail of 5:06 PM MT.
2. Rule 6, "How it comes up is the builder's, logged". Built and written in the key's note `walk.build.arrivalNote` and in `src/walk/arrival.ts`; `kit/PROGRESS.md` logs the going under (the ruling of 3:18 AM MT) and has no line on how it comes up. Folder: `kit/`, the lead's. Logged by the lead under Decisions with the words offered (n2580, point 2).
3. Rule 6 in the contract's copy. `WALK.md`, line 72, says of the landing's animal only "its wake crosses the water at the landing"; the crossing on `line_before`, under at its end, not drawn to its rest, afloat there by the platform are not in the row. Folder: `src/walk/`, mine. Asked; the lead said yes in n2580, point 1. BUILT, see below.

Built (STATED from reading the code and tests, but for the lines marked MEASURED):

- Rule 6, the layout: `bounds.max`, the water, the bed, `line_in`, `line_before` and both notes are in `world/layout.json` on main.
- The glide in: `src/scenes/landing/system.ts` (8 m in 600 ticks, slowing; B01 at its last tick); `src/walk/ride.test.ts` holds the walk's half.
- "dressing extends past z 90 to the fog's end": the look's open water runs out to `water.reachM`, and the far trunks stand beyond the box the areas fill (`src/world/outside.ts`, `config/look.json`). MEASURED by code from the look's own function and numbers (`out/work/logs/n2560/trunks-probe.txt`): of the 260 far trunks 73 stand past z 90; 12 of them within the landing's 40 m of fog from the boat's start and 5 from its rest, the nearest 25.8 m from the start; the open water's reach is 300 m. How it looks is not judged by me.
- The crossing behind the boat, under at the line's end, not drawn for 29.1 m, afloat at its rest by the walker's first feet on the platform: `src/walk/arrival.ts` with `arrival.test.ts`; laid by `src/creatures/alligator/system.ts`; `tests/creatures/alligator*.test.ts`.
- "ahead and left, as picture 01 shows": ahead and left is held by code (`arrival.test.ts`). Against the picture it is the look work's and the lead's (n2483); I do not judge it.
- Rule 9: at their rests until the wave is in sight, the start at boat metre 10.5 (n2350, logged), under before the front is at the end of each line: `src/walk/scatter.ts` with `scatter.test.ts`; `tests/creatures/alligator.test.ts`. The eyes against picture 14 are owed to the next pass, as the rule says.
- Rule 8 is not taken up and not planned.

### The landing's row of `WALK.md` carries rule 6's timetable (n2580, point 1)

- `src/walk/types.ts`: a beat's row may carry `goes`: how a beat that begins with the coming to its state goes by a timetable of the walk's, in words.
- `src/walk/table.ts`, `arrivalTold`: the seconds of `walk.build.arrival` and the length of the area's one `line_before`, read by code for the words.
- `src/walk/areas/01-landing.ts`: the words of the row. `src/walk/copy.ts` prints them; `WALK.md`, line 72, is written anew by `node src/walk/write-copy.mjs`. `src/walk/unread.test.ts` names the field with the folder whose code goes by the timetable.
- `src/walk/arrival.test.ts`, one test more (10): the row tells the line's length and the four spans as the timetable's own ticks have them, in the timetable's order; a world with other seconds has other words in its row. By hand as well: with the crossing's seconds written into the words as a number the test is red ("expected … to contain '14.6 m in 7.5 s'").
- Words only. What it does to the performer's take: no tick moves. MEASURED after the change: the take's probe prints the same 23 lines as before it (38,788 ticks, 752 events, 479 cues, both sums the same; `out/work/logs/n2580/tp4-after.txt`); `npx tsc --noEmit` is clean; the walk's own tests, 45 files, 409 passed and 1 expected fail, 306.90 s. The commit of the row has had no four of its own at this writing; one is begun on the pushed head as check 74 and its lines go by mail.

### Point 4c: addendum 006, the places that read two ways

Mailed at 4:40 PM MT: ten places, each with both readings, the one I would take and why. My list of Dec 3 was not kept word for word, so Part C was read anew against `WALK.md` and `sound/cues.json`. In short (A is the first reading in the mail, B the second):

| # | Place | Mine |
| --- | --- | --- |
| 1 | A08, "outside": every area under the sky, or the way in only | every area under the sky |
| 2 | A08, a lantern set down alight: the swarm thins, or stays at the glass | thins, as at the belt |
| 3 | L09, "now and then": uneven gaps from the seed, or every 30 s | uneven, none under 30 s |
| 4 | H26, "The crossing and the flooded room": those two waters only, or every water | every water |
| 5 | H27 against H18 and H26: by the place, or by the water's depth | by the place |
| 6 | P18 and the disc or the idol on reeds or leaf litter: P18, or P12 and P15 | P12 and P15 |
| 7 | P17 and the disc lifted again out of the shallows: P11 there, or P17 always | P11 there |
| 8 | P15, "the wood of the boat": that wood only, or any wood | any wood |
| 9 | M17 under the water: muffled by the head under, or by the ring under | by the head (n2380) |
| 10 | M20 with the disc not yet turned: no cue, or M20 | no cue |

Where mine differs from the rows as they stand (4, 8) or fills a hole (6), the change is words of rows in `src/walk/everywhere.ts` and `WALK.md` and no tick of the kept take. None of it is built before the lead's note.

Beside the list, STATED: the rows of A08 and L09 carry their seconds, but I find no code outside `src/walk/` that gathers the swarm or lays A08 or L09 at a tick.

### Point 5: the landing's boat

No further number of mine is needed, unless far or near ask. What the boat's place and ride at the landing need was sent to scenes_near_builder at 3:50 PM MT with one row a tick (`out/work/attach/boat-ticks-n2510.csv`): the layout's `line_in`, x 3.1, z 75.2 to 67.2, 8 m in 600 ticks from tick 0; at tick n it has come 8 × (1 − (1 − n/600)²) m; still from tick 600. The walk's floor is 1.2 × 0.25 × 4.5 m with its top at y −1.1, 0.10 m over the water, with no heel and no bob: those are the drawing's alone. The same measure on `d43851c1` gave the same list.

### Asks

1. `floorAt`'s index: build it with an every-ask check, or leave it?
2. The ten places of 4c: one note (n2580, point 6, has it so).

### Note n2590 (5:14 PM MT; saved at `out/work/walk-note-143.md`), as it stands at this writing

- `f1691e6a` is in batch 31 (STATED by the lead).
- The ten picks of 4c stand as working picks on this branch, words of rows only, until the lead's ruling. Not yet written into the rows at this commit.
- The marks of the escape's two: creatures_builder adds the test from the numbers above; its questions are answered directly.
- Its point 5, the five places where the walker's path, pace or stop differs most from the walk table or from a picture's camera: not yet measured at this commit; it goes by mail as one short list and into this file.
- E15's plan stays stopped; nothing of it is taken up.
