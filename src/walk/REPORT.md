# The walk's report

Written by walk_builder for the lead. Dec 4, 2026, 11:53 AM MT, on `agent/walk` at the merge of main `ba79424d` (`69acae0a`). The newest report replaces the one before it; the walk's standing words are in `HANDING-IN.md` and `WALK.md`.

## Notes n2440 and n2450

Result: the walker's mark on the water and the one rule for the acts' step cues are built, and the four ran green alone on `4cfc0907` (in batch 25). After the merge of main `ba79424d` the walk's own tests and tsc are green.

### What was run

- MEASURED, the four alone on `4cfc0907`, 10:45 to 11:19 AM MT: `npm run build` exit 0; `npm test` exit 0, "Test Files  184 passed (184)", "Tests  1980 passed | 1 expected fail | 2 skipped | 1 todo (1984)", "Duration  1989.72s"; `npm run determinism` exit 0, "PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order", take hash `03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`; `npx tsc --noEmit` exit 0, no output.
- MEASURED, on `69acae0a` (main `ba79424d` merged, which holds batches 23a and 24), 11:47 to 11:53 AM MT: `npx vitest run src/walk`, "Test Files  42 passed (42)", "Tests  388 passed | 1 expected fail (389)", "Duration  328.23s"; `npx tsc --noEmit` exit 0, no output. No file under `src/walk/` differs from `4cfc0907` but this report.
- The 1 expected fail is the kerbs' waiting test in `edges.test.ts`, as it stands.

### What was built

1. The walker's mark on the water (`marks.ts`, `draw.ts`, step 7 of `stepState` in `state.ts`, `marks.test.ts` with 9 tests). At every tick where his body cuts a water's surface the walk lays a mark into its own slot of the state, `walker on water`, and `draw.ts` exports the drawing (`slot`, `draw: () => []`, `marks`) that hands it to the engine's member with its seven keys. `at` is the place of his feet at the water's surface; `headingDeg` and `speedMps` are his own moving of that tick and are left out when he stands, at tick 0 and on the tick of a set-back; `bornTick` is the picture's tick; `strength` is the share of him under water. There is no mark on a dry floor, on a floor that moves (the boats) or while his head is under. The slot is absent at every tick without a mark.
2. The acts' step cues (`cuesOf` in `state.ts`, `isStepCue` in `steps.ts`, `actsteps.test.ts` with 16 tests). An act gives its step cue only where the floor under the walker names no ground kind. It holds for an act his feet do, an act a system does and the set-back's act. The acts with a step cue are found by code: two today, `landing.boat:step off` and `escape.flight:board:boat`.

Broken copies, run by hand, each failed tests: no check of the floor that moves; no check of the head under; a set-back that keeps his moving; a speed not by the tick; the mark at his feet and not at the surface; the rule not read in `cuesOf` (13 fail); the floor's kind never told (12 fail).

### The performer's take

MEASURED, the whole take played before (`604ed30b`) and after: no tick moves. Both have 39,270 ticks, 531 events, 252 cues and 75 ids. The sum of every event is `adcab3f615448e74` in both; of the inputs `92ef565d0d58474f`; of the walker's part at every tick `f012752c263629d9`; of every system's slot at every tick `026cb28a29fa2997`. Every cue count by id is the same.

New in the state: his mark at 10,425 ticks. He is in water with no mark at 1,232 ticks (his head is under, ticks 23,370 to 24,601).

| Where | Ticks with a mark |
|---|---|
| crossing | 4,641 to 7,183 |
| causeway | 7,184 to 7,255 |
| roots | 23,005 to 23,154 |
| flooded | 23,155 to 23,369; 24,602 to 27,153; 29,787 to 30,127 |
| sideroom | 27,154 to 27,352; 29,630 to 29,786 |
| heart | 30,187 to 30,315; 30,782 to 30,842 |
| escape | 32,516 to 34,147; 34,296 to 36,669 |

His top speed with a mark is 1.148 m/s.

### Named and not added (the lead's word, n2450)

- (a) "His legs" is read as his body from the soles to the eyes; the config has no height of his hips. Stands.
- (b) The member has no field for depth: the depth in metres is in the walk's slot (`depthM`) and reaches the engine as `strength` = depth / (eyes over soles), capped at 1. Stands.
- (c) The rings he leaves behind: not built. It waits for the lead's next note.
- (d) `part` is `walker`; `unit` is the unit of the table's state he is in (`escape` on the way out); the slot's name is `walker on water`. Stands.

### How a floor's ground is read

For scenes_near_builder and scenes_far_builder: a floor names its kind in its own key `ground` (`Floor.ground` in `contract.ts`), one of `GROUND_KINDS` of `steps.ts` (`deck`, `planks`, `creaking plank`, `mud`, `stone`, `litter`); the walk then gives his steps on it by that kind, and where two floors lie at one height the one that names its ground tells it. Neither has asked yet.

### Open points

- STATED by engine_builder, not run by me on main: the build gathers `src/walk/draw.ts` from `agent/core-state` `187a0d68` on (batch 25). Main at `ba79424d` holds the marks' member in `src/core/draw.ts` (MEASURED) but does not gather the walk's drawing yet, so the mark is in the state and no picture carries it until batch 25 lands. MEASURED earlier on a scratch merge with `agent/core-lock` `05a28a41`: the marks reach the picture as `waterMarks` with no fault.
- The rule for the acts' step cues changes nothing today: 156 of 156 floors name no kind. MEASURED on `4cfc0907`.
- UNKNOWN: how the mark looks in a render. No picture was made or opened.
- Standing from before: E06, E07, E09, E10 and E11 are silent until the escape's system gives them; the three ticks between the table's rise and F16; the kerbs' waiting test. The hull's lift at E15 stays stopped.
