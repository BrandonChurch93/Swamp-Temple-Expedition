# The door's list: hand-in (room waters, Dec 11, 2026, 2:20 AM MT)

NAMED FIRST, for the lead's ruling: cases 1 and 2 of `src/walk/escapelists.test.ts` ("there are three for each room, one for each doorway and one for each place, each under its own name"; "from every place at the end of the corridor's walls he gets through the last gap of the round door, and none comes to a stop") still speak of the 36 lists of `escapeLists(world)`, while `npm run walk -- --escape` now makes 37. Neither case is touched. The deputy's note n4044 took this way.

On the lead's word of 2:01 AM ("add a list proving the door rolls as he comes down the log run") and the deputy's notes n4041 and n4044.

## The branch

- `agent/roomwater-door-rolls`, one commit `706ca7c4db3ecd471f13d3cfc07010884027cceb`, off main `3be963e78`; main was still `3be963e78` at 2:19 AM. Pushed. Not merged, nothing marked complete.
- Additions only: 353 lines in, 0 out, four files.

| file | in | out |
|---|---|---|
| `src/walk/doorrolls.ts` (new) | 141 | 0 |
| `src/walk/doorrolls.test.ts` (new) | 167 | 0 |
| `src/walk/play-node.ts` | 26 | 0 |
| `src/walk/run-walk.mjs` | 19 | 0 |

- Test files: one new, `src/walk/doorrolls.test.ts`, five cases. No existing test file is changed. `tests/QUICK-SET.txt` and `tests/SLOW-SET.txt` are not touched: the deputy places the new file (n4044).
- Nothing under world/, references/, sound/, kit/, planning/, config/, parts/, tools/ or out/keep. The record under out/keep is not made.

## What the list is

- Name `escape-round-door-rolls`. It is the list of the middle place at the round door (place 10, 0.0 m from the middle) under its own name: preset `setback.escape.hallDoor` (feet at z -13, the far end of the log run), down the log run, to the end of the walls, through the last gap, out. Played on the site (`gatherSystems()`), config unchanged, no stand-in.
- It stands beside `escapeLists` and not in it: `doorRollList(world)` in `src/walk/doorrolls.ts`; `doorRollListsOf(root)` and `runDoorRollList(root, file, of)` in `play-node.ts`; `run-walk.mjs --escape` writes and plays it after the 36, prints its line, and ends 1 when it did not hold.
- Its report's block `escapeList` reads walker `round door` (no place, no room), with the block `doorRolls` in it.
- Its rule (`doorRollVerdictOf`): PASS when he holds as every walker at the round door holds (no set-back, every step done, nothing refused, feet moving in every tick, through the gap), AND the door moved in at least one tick in which his feet were in the log run, AND it never moved against the way it first moved before he was through.
- Measured from the world, no number written: the door is the moving solid that stands across the way where `escapeWayOf` measured the round door (`gate.round-stone-door` of the system `gate`); the log run is the bounds of the layout's area that `logRunOf` reads (z -13 to -1); a tick is in the log run where his feet stood in those bounds at its start or its end; only ticks before he first stands in `escape.forecourt` are counted, so the slam is not.

What the rule does NOT hold (said so it is not read into it):
- It does not fault a door that still moves after he has left the log run and before he is through (the kit asks the last gap "as he reaches it", the door, not the run's end). It counts those ticks: 0 on the site.
- It asks one tick of movement in the run, not a share of the ticks. It reports the count: 971 of 1,112.

## MEASURED (this machine, clean tree at 706ca7c4d)

`npm run walk -- --escape`: RC 0, 78.3 s (it was 76.3 s and 77.2 s with 36 lists on 3be963e78). 37 reports, 955,079 bytes summed; the new one 27,949 bytes; its record: commit 706ca7c4d, changed false, standIn null. All 36 others PASS as before; the run's own two lines unchanged (21 places); one line more:

> walk: the escape lists: the door's roll, one list more: the round door moved in 971 of the 1112 ticks in which his feet were in the log run; PASS.

The list's line:

> walk: escape list `escape-round-door-rolls`: a walker who comes down the log run and heads for the last gap of the round door; sha256 of its inputs 3366451f4bb14b1100da3e8b8862f036609df0875ad8764d3120c8b2b3c751ba; the door (`gate.round-stone-door`) moved in 971 of the 1112 ticks in which his feet were in the log run (z -13 to -1), from tick 74 with his feet at z -12.140 to tick 1044 with his feet at z -1.149, 2.600 m across; in 0 ticks with his feet outside it before he was through, and back in 0; 0 set-backs; his feet stood 0 ticks; ended in `escape.forecourt` at tick 1238; PASS.

Through the gap at tick 1229.

Tests, each run alone:

| file | cases | result | seconds (vitest's Duration / wall) |
|---|---|---|---|
| `src/walk/doorrolls.test.ts` (new) | 5 | 5 pass | 18.0 / 18.7 (an earlier run of the same file 18.2 / 19.0) |
| `src/walk/escapelists.test.ts` (untouched) | 11 | 11 pass | 87.8 / 88.8 (the slow list says 93) |
| beside: `src/walk/play.test.ts`, `copy.test.ts`, `handing-in.test.ts`, `ids.test.ts`, `config-paths.test.ts`, `tests/core/config-paths.test.ts`, `tests/tools/gate-phase4.test.mjs`, `tests/tools/test-builds.test.mjs` | 101 | 101 pass | 5.6 / 6.3 together |

`npx tsc --noEmit -p .`: RC 0.

The new file sits just under the slow list's 20 s on this machine; on a slower one it may cross it.

The five cases of `src/walk/doorrolls.test.ts`:
1. "is the list of the middle place at the round door under its own name, from the far end of the log run, and the same made twice"
2. "on the site, the config as it stands, the door moves while his feet are in the log run, one way only, and he comes through the last gap"
3. "played twice, what is held is the same"
4. "a broken copy of the door fails: a door that never moves, a door that stands aside until he has left the log run, a door that moves back"
5. "a broken copy of the walker fails as at the round door: a step short he never comes through, set back he was caught, standing a tick his feet stood"

The broken copies of the door, as they failed (MEASURED, read from the verdicts in a trial run of the same case):
- stands aside until he has left the log run: "the door did not move in any of the 1112 ticks in which his feet were in the log run: it moved in 1 ticks, all with his feet outside it"; nothing else at fault.
- moves back: "the door moved back in 614 ticks before he was through"; nothing else at fault.
- never moves (its system does not step it): the case holds that the reason reads "the door did not move in any of the N ticks in which his feet were in the log run" with 0 ticks of movement; the whole line of this one was not read (UNKNOWN whether other faults stand beside it).

## The gate's line, by node on the function itself

`escapeTestLine` of `tools/lib/gate-core.mjs`, called from `out/work/door-rolls/gate-line.mjs` (here `roomwater-play/door-rolls/gate-line.mjs`). The gate command was not run. Nothing was written under out/keep: the 37 kept copies and their keep records (made by `makeRecord('keep', …)`) stood in memory only, laid over what git and the disk hold; every other answer (the code's hashes, `git diff --quiet <commit> HEAD -- config/showcase.json world/layout.json world/inventory.json`) was the real one of the clean tree at 706ca7c4d.

37 reports, 22 at the round door: **pass**. Its own line:

> the escape test in 4 rooms: 37 lists, 8 of walkers who stop or turn back and 3 of doorways, each set back by its room's water (11 set-backs in all), 4 of walkers who keep moving and 22 at the round door, none set back; the longest ran 1.49 min; each list's report kept under out/keep/ by npm run keep and committed, played on no stand-in world, by the tools, the code, the config and the layout the head holds

The same call without the new report (36, 21 at the round door) also reads pass. So the gate's line does not ask for the door's list: a record kept without it would pass all the same.

## The page

The change touches nothing the page loads: `doorrolls.ts` is imported only by `play-node.ts` and its own test, and `play-node.ts` is node only (imported by `run-walk.mjs`, `play.test.ts` and, by node, `tests/core/page.test.mjs` for `runWalk`, which is not changed). `tests/core/page.test.mjs` was not run; whether this machine can run it is UNKNOWN (never run here; the slow list gives it 1,181 s).

## Raw

`roomwater-play/door-rolls/`: `escape-run.txt`, `test-doorrolls.txt`, `test-escapelists.txt`, `test-beside.txt`, `gate-line-37.txt`, `gate-line-36.txt`, `gate-line.mjs`.
