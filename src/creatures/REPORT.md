# The creatures' report

creatures_builder to the lead. Written 1:12 PM MT, Dec 4, 2026 (clock). The newest entry stands first. A claim is MEASURED, STATED or UNKNOWN.

## 1:12 PM MT: the time of tests/creatures/alligator-gives-way-take.test.ts (note n2450, point 2)

- Branch `agent/creatures`. Head `b1b82b38314f22444f300fce1494d2077f521342`: the mend, commit `75db9640f3d5f3f96d314aed3c28971197d0a88f` (three files: `src/creatures/alligator/touch.ts`, `tests/creatures/alligator-gives-way-take.test.ts`, `tests/creatures/alligator-touch.test.ts`), with main `0f826b62` merged (batch 25 and batch 24 in it).
- BOTH TIMES, MEASURED alone on the machine, the one test file by `npx vitest run`, on `f47887cf` (a scratch tree): before the mend 371.38 s; with the mend 340.82 s (a run with the keep alone, before the second part of the mend: 335.65 s; so two runs of the same differ by about 5 s). The mend saves about 31 to 36 s, a tenth. It is less than I stated before I measured.
- The lead's two numbers (243.5 s and 459.5 s) are from a whole run, where other files run beside it. The time before `dc56fbb5` I have not measured alone: UNKNOWN. By the trace below the part of the test that was there before `dc56fbb5` takes about 208 s alone today.
- WHY, MEASURED by a probe that timed each part of the test (alone, with the keep; 338.8 s whole):
  - The performer's whole walk, 39,238 ticks: 207.6 s. Of it: the world with the giving way switched off, stepped beside him, 54.4 s; the world with the alligator left out, 53.0 s; the broken copy 5.4 s (it ends at tick 4,231); the skin's least room 7.0 s; the rest, about 88 s, is his own walk as the performer plays it. All of this was in the test before `dc56fbb5`.
  - The escape's twelve lists, 21,622 ticks together, added by `dc56fbb5`: 131.1 s. Of it: the walk's `rideLists` and `flightLists` make the lists by stepping each one, 33.5 s; the test plays each again in the world as built, 49.2 s (14.3 s of it the skin's least room); again with the alligator left out, 32.7 s; the broken, solid copy 15.7 s.
  - One step of the world costs about 1.4 to 1.6 ms. The skin has 13,614 points.
  - So the test grew by the twelve lists: each tick of each list is stepped three times (made, played as built, played with the alligator left out), and the skin of both animals was posed anew at each of those ticks though the two lie still at their rests and make off the same way in every list.
- WHAT IT SHARES NOW (the mend): a keep of posed skins in `touch.ts` (`keptSkins`: by the animal's line, its metres along it and its depth, which is all that poses it). `animalClearM` and `skinClearM` take it as an optional last argument; with it and without it they give the same number. The test hands one keep to every measure. And the broken, solid copy leaves a list at the first tick a walker stands elsewhere; that part shows no gain in the times above.
- WHAT IT PROVES is unchanged: every tick of the walk and of every list is still stepped and measured, in the world as built and with the alligator left out; the counts and the bounds of the test are as they were. `tests/creatures/alligator-touch.test.ts` has a new test for the keep: over the whole pass the same number with a keep and with none, a still animal posed once, and its broken copy (a keep by the line alone) gives another number.
- WHAT IT COULD SHARE FURTHER, not built, none of it in my files:
  - The lists are stepped once when the walk makes them and once more when my test plays them as built. If `rideLists` and `flightLists` (`src/walk/boats.ts`) handed each state to a caller as they step, my test could measure there and not play them again: about 35 s. That is walk_builder's file; I changed nothing in it.
  - MEASURED: the lists share little at their beginnings. The eight of the ride (2,269 ticks each) share their first 109 ticks; the four of the flight (865 and 864 ticks) share 265 and 264 in pairs. Playing a shared beginning once would save about 4 s. Not built.
  - The performer's whole walk is played anew in this file, as in other files of the tests. A walk kept once for all files is not a thing of my folder.
- MEASURED near, on the head: tsc exit 0; `alligator-touch.test.ts` 6 passed; in the scratch tree the test itself, 7 passed.
- THE FOUR alone on `b1b82b38`: MEASURED, 12:41:30 PM to 1:11:59 PM MT: `npx tsc --noEmit -p .` exit 0, no output; `npm run build` exit 0, last line "built in 2.03s"; `npm test` exit 0, "Test Files  192 passed (192)", "Tests  2075 passed | 1 expected fail | 2 skipped (2078)", "Duration  1768.98s"; `npm run determinism` exit 0, "determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order", "take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81". The logs lie in `out/work/creatures/four-b1b82b38/`.
- In a whole run, MEASURED from my two fours' logs: the test took 442.6 s on `f47887cf` (before the mend) and 383.7 s on `b1b82b38` (with it; the two heads differ by batches 24 and 25 as well).
- Over that head the branch holds later merges of main (kit/PROGRESS.md and kit/CLOCK.json alone) and this report. The four have not run on the tip.

## 12:13 PM MT: the marks on the water, on main's member (note n2440, point 2)

- Branch `agent/creatures`. Commit `f47887cf11ba90427533aef8f40a0a83160529b3`: main `3e36663b` (batch 23a, with the engine's member for marks) merged, and on it `src/creatures/alligator/draw.ts` hands the alligator's marks through `FolderDrawing.marks`, with `tests/creatures/alligator-marks.test.ts` (4 tests, with broken copies). Nothing of a wake is drawn in this folder (note n2410, point 2).
- MEASURED near, before the four: tsc exit 0; 4 files, 24 passed (alligator-marks 4, core/water-marks 4, alligator 11, world 5).
- MEASURED, the four alone on `f47887cf`, 11:40:00 AM to 12:12:43 PM MT: `npx tsc --noEmit -p .` exit 0, no output; `npm run build` exit 0, last line "built in 4.43s"; `npm test` exit 0, "Test Files  189 passed (189)", "Tests  2019 passed | 1 expected fail | 2 skipped (2022)", "Duration  1902.02s"; `npm run determinism` exit 0, "determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order", "take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81".
- Over that head the branch holds main `ba79424d` (batch 24) merged, and this report. The four have not run on the tip. STATED: between `f47887cf` and the merge of main no file under `src/creatures` or `tests/creatures` differs (read by git).

## Standing, from the notes n2440 and n2450

- Point 4 of n2440 (the two of the escape afloat at their rests): head `eb176ad8`, four green alone (10:41 to 11:15 AM MT: 182 files, 1943 passed, determinism PASS, take hash `03a35478...dd81`); on main with batch 25 (main `ce78d205`, MEASURED by git at 12:35 PM MT).
- The still at tick 38,160: MEASURED by code that neither of the two is in the frame at that tick, afloat or not (the view is 70 degrees wide, 43 high). Each of the two has 180 points over the water afloat (the most 0.040 m), and none at 0.100 m lower. At its rest each lies with its nose on its line's first point, which is the centre of its solid: its body lies 1.9 m nearer the boat than its solid. The question whether the two shall rest with their middles on the layout's centres waits for the lead's note. Nothing is built on it.
- The spider's built body (n2440, point 3): in a scratch tree only, never pushed. How the third bone of a leg is found, what is built and what is measured: the mail of 11:23 AM MT. MEASURED there at 11:21 AM MT: tsc exit 0; 5 files, 56 passed (spider-skin 4, spider-model 4, spider 31, world 5, alligator-model 12).
  - The scratch four did NOT end. It ran alone from 11:21:50 AM MT and I stopped it at 11:38 AM MT, when main held the engine's member, so that the marks' own four could run alone. When stopped it had tsc exit 0, build exit 0 and 68 test files green, none red. That is no four. A whole scratch four on the spider's body is owed, when the machine is free.
  - Correction to the mail of 11:23 AM MT: the rows `spider.fangs` and `spider.legs` cannot leave when the body is laid. No row leaves the register (addendum 012, rule 7; `tools/lib/parts-core.mjs`, line 447). In the scratch the two rows stand as they stand on the head, untouched, and the row `spider.body` reads as built (n2450, point 3). What becomes of the two rows is the lead's.
  - The key `creatures.spider.build.model` and the file wait for the lead's note.
- The bake branch `agent/creatures-bake` is at `32f894e4` (the spider's record script, no `bpy` in it).
- Point 5 of n2440 (the alligator's height sheet with the plates; `_TINT` in its record): not begun. Read: the height sheet is made from the colour's brightness by `pipeline/generated/alligator/sheets.py`; the plates' own height has to be laid into it there. The name of `_TINT` in the record is one line of the bake's script, kept as a patch.

## Slips

Slips 1 to 77 are said by mail (77 at 11:23 AM MT: after a memory cut I pushed a heartbeat, made the scratch's commit and started the scratch four before I had read my brief again).

Slip 78, 12:32 PM MT: after a memory cut my first step was a wait on the log of a probe that ran in the scratch tree, before I had read my brief again. No edit, run, commit, push or mail was in it. The reread followed at once (12:34 PM MT).
