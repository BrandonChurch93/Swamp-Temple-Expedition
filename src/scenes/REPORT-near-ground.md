# Report of scenes_near_builder: the ground under the walker's steps

Branch `agent/scenes-near-ground`. The lead's note n2440 (Dec 4, 2026, 10:24 AM MT), point 5, begun on n2450 (11:46 AM MT), ruled on by n2460 (12:07 PM MT). This file stands beside `src/scenes/REPORT-near.md` (which lies on `agent/scenes-near-crossing` and is not on main yet) so that the two branches do not write the same file.

## What is named

Each unit of mine hands the walk its floors with the kind of ground named (`Floor.ground` of `src/walk/contract.ts`), by `named` in `src/scenes/named.ts`. The walk gives a step cue on a floor that names its kind (`src/walk/steps.ts`).

| Unit | Floors | Kind | By what |
| --- | --- | --- | --- |
| landing | the boat's floor and the bow step between boat and platform | deck | cue list F01, "Boat deck ... Landing and ending" |
| landing | the dock's dry floors (platform, first run) | planks | cue list F02, "Old planks ... Dock and boardwalk" |
| boardwalk | every dry floor | planks | cue list F02 |
| crossing | the steps of the way down off the broken end | planks | my call: they are the boardwalk's own broken boards (n2260, point 2) |
| causeway | every floor (wings of the head platform, paved way, steps of the flight) | stone | cue list F09, "Wet stone. Causeway and temple floors" |
| gate | every floor (forecourt paving, sill slabs) | stone | cue list F09 |

A seam between two floors takes the kind of the floor it was found from.

## What is left unnamed, listed

- Every floor under water: the crossing's bed, and the floor a fall ends on. There the depth of the water at his feet picks the row (wading), so no kind is named.
- No floor of mine names `creaking plank`, `mud` or `litter`. The bed beside the causeway is no floor in the config (`noFloor`), so the cue list's F04 ("Mud and shallows. By the causeway steps") has no floor of mine to sit on; neither the layout nor the cue list names one board that creaks.

## Calls of mine, for the lead to rule

1. The crossing's steps of the way down are `planks`.
2. The kinds stand as words in each unit's `system.ts` (`STUFF`, `STEPS`); no key was added to `config/showcase.json` ("No new key without my word").

## MEASURED

- `tests/scenes/ground-kinds.test.ts`, 4 tests, each with a broken copy: the kinds wanted from the layout and the config; the kinds used are deck, planks, stone and the kinds not used are creaking plank, litter, mud; `floorUnder` at each floor's middle finds the named kind; `named` changes nothing of the ground but the kinds.
- On 614c51d2 (before hero_builder's mend): `npx tsc --noEmit -p .` 0; vitest of my folders and `tests/scenes`: 19 files, 142 passed, 1 failed: `src/scenes/causeway/sample/head.test.ts`, "the table of the walk's ground beside the data file is not what the walk makes of the layout today". The one expected red (n2460).
- On c8b2578d (with main 2ac1fb91 and `agent/hero-groundtext` a2910d61 merged): that file alone, 34 passed.
- A first run of the four on c8b2578d (12:48:13 to 12:58:14 PM MT) failed by a full disk and by nothing in the code (build 0, test 1, tsc 228, det 228; npm: "ENOSPC: no space left on device"). A second, on 7042dad3, was lost at about 1:24 PM MT: `npm test` was ended by a signal (143) that I did not send, cause UNKNOWN; I ended the rest and count none of it.
- The four on 60f2dac5 (point 5 + main 1246925d + `agent/hero-groundtext` a2910d61), alone on the machine, 1:26:44 to 1:54:46 PM MT: build 0; test 0 (192 files passed; 2075 tests passed, 1 expected fail, 2 skipped); tsc 0; determinism PASS, take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81. GREEN. No red is left: `src/scenes/causeway/sample/head.test.ts` is green with a2910d61 in the head.
- The merge of main f18f7f26 (batch 25) gave one conflict, in hero_builder's `src/scenes/causeway/sample/head.test.ts`: two import lines. Both sides were kept (a2910d61's import of `GROUND_KINDS`, main's list with `sheetFaults`); the lead ruled it right (n2480, point 1).

## STATED

- I touched neither `src/scenes/causeway/sample/checks.ts` nor its `floors.json`; hero_builder's commit a2910d61 leaves a floor's ground kind out of the text.
- This file was added after the four, in a commit that changes nothing else.

## UNKNOWN

- How the steps sound: no sound is made by me, and I heard none.
