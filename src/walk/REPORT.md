# The walk's report

Written by walk_builder for the lead. Dec 4, 2026, 1:25 PM MT, on `agent/walk`. The newest report replaces the one before it; the walk's standing words are in `HANDING-IN.md` and `WALK.md`.

## Note n2470: the rings the walker leaves behind

Result: the rings are built, the performer's take does not move, and the four ran green alone on `466ade90`.

### What was run

- MEASURED, the four alone on `466ade90` (commit `d76cf114` plus the merge of main `2ac1fb91`), check 68, 12:31 to 1:18 PM MT: `npm run build` exit 0; `npm test` exit 0, "Test Files  192 passed (192)", "Tests  2062 passed | 1 expected fail | 2 skipped (2065)", "Duration  2686.68s"; `npm run determinism` exit 0, "PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order", take hash `03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`; `npx tsc --noEmit` exit 0, no output.
- MEASURED after the four: main `1246925d` (batch 25) merged as `490ccc87`; no file under `src/walk/` and no line of the config differs from `466ade90`; `npx tsc --noEmit` exit 0, no output; `npm run build` exit 0. The walk's tests were not run again on that merge.
- MEASURED before the push, on the same tree, 12:24 to 12:30 PM MT: `npx vitest run src/walk`, "Test Files  43 passed (43)", "Tests  396 passed | 1 expected fail (397)", "Duration  348.01s".
- The 1 expected fail is the kerbs' waiting test in `edges.test.ts`, as it stands.

### What was built (the note's points)

1. The list. The rings lie in the walk's own slot of the state, `walker on water`, beside his mark of the tick: the slot is a `WalkerWater`, `{ mark?, rings? }` (`marks.ts`). They share the slot because the engine hands a folder's drawing one slot. A ring holds `unit`, `at` (his feet's x and z at the water's surface), `bornTick` and `strength` (his mark's strength at that tick), and no heading and no speed. No system may take the slot's name (`makeWorld` throws in words).
2. When one is born (`ringBorn`). Always with a mark of that tick, one a tick at most:
   - at each step of his that falls in water. A step falls when the ground his own moving has covered reaches `walk.stepLengthM` (`stepFalls` in `steps.ts`), whether the step has a cue or none: in shallow water on a floor that names no kind there is no step cue, and the ring is born all the same;
   - at the tick he comes to a stand in water after moving;
   - my call: at the tick his mark begins. That is his first cutting of a surface (he walks in, or the water rises to him), his head coming up, and his stepping off a floor that moves into the water;
   - my call: at the tick he is put into water: the state as it is made standing in water (tick 0), and a set-back that puts him into water.
   None on a dry floor, on a floor that moves or while his head is under: where the mark has none.
   My call as well: a set-back takes no ring away. The rings he left before it stay where they were born until their age takes them.
3. When one leaves (`ringsOf`). When it is older than `walk.ringKeepSeconds`, counted on the fixed clock (`ringKeepTicks`: 1,080 ticks at 18 s), wherever he is by then; when the last has left and he has no mark, the slot is gone. The key is new in `config/showcase.json`, 18, with `walk.ringKeepNote` beside it (two lines added, no other line changed). The walk never reads the look's file. `makeWorld` throws in words where the key is no time.
4. His moving mark of each tick is as it was. `draw.ts` hands the engine's member his mark first, then his rings, oldest first.
5. The list is made from the ticks alone (a test plays the same inputs twice and compares the bytes). A state in which he has never stood in water holds no such slot.
6. Tests: `rings.test.ts`, 8 tests: born at a step (in full and in shallow water) and as he is put in; born at coming to a stand; born as the mark begins (water that rises, head coming up); leaves by its age, on a dry floor too, and the slot goes; none where the mark has none (dry, head under, a floor that moves); what the drawing hands, held to the engine's `markFaultsOf` with no cast; the same inputs, the same bytes; the performer's whole take. `marks.test.ts` (9 tests) reads the mark at its new place in the slot.

Broken copies, run by hand, each failed tests of `rings.test.ts`: a step that bears no ring; a ring that never leaves; one that leaves a tick early; no ring at coming to a stand; no ring as the mark begins; rings that are not handed to the engine; a mark that does not look at the head under; a mark that does not look at the floor that moves; a ring as strong as can be; rings that are not carried from tick to tick.

### Where the config's keys are listed

- `src/walk/config-paths.ts`: the list of the config's paths the walk reads; `walk.ringKeepSeconds` is added (its test, `config-paths.test.ts`, takes each path out in turn and is green).
- `src/walk/sources.ts`: the type of the config as the walk reads it; the key is added.
- MEASURED by search: no test or table outside `src/walk/` lists the keys of `walk` (`kit/` is not mine to write).

### The performer's take, and the list's greatest length

MEASURED, the whole take played before (`658e668d`) and after on the tree with main merged: no tick moves. Both have 39,344 ticks, 549 events, 264 cues and 76 ids. The sum of every event is `7d4f6156e378ca8a` in both; of the inputs `a6b78661472d03f2`; of the walker's part at every tick `9cbade3a59295eb6`; of every system's slot at every tick `940afd8cadadc2e6`. Every cue count by id is the same. His mark is there at 10,446 ticks.

- Rings born over the whole take: 135.
- The list's greatest length: 18, first at tick 33,646 (in the escape). For look_builder: the walk hands at most 18 rings and 1 mark at a tick of this take. By the rule alone the list can never be longer than the ticks a ring is kept plus one.
- Ticks with a ring in the list: 16,381 of 39,344.

### What the take's hash does

- `npm run determinism` (the plain line of the five): its take hash stays `03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`. MEASURED on `466ade90`, the same as before the rings. It is made of frames of the heavy test scene, which the walk's state does not reach.
- The kept take (`tools/kept-take.json`, 39,344 ticks, `4eb321bf…1267`) does not move: it is the sum of the take's preset, seed, inputs and frames, and the inputs are the same (MEASURED above).
- Frames drawn in the world will differ where his rings lie on water in view, once the engine gathers `src/walk/draw.ts` and the look draws the marks: that is the picture answering, not the take. The state's bytes differ at the ticks with a ring (the walk's slot only).

### The still (point 8)

Made on `490ccc87` (main `1246925d` merged, which gathers `src/walk/draw.ts`), after the four. STATED in the tool's own line: "15 drawings handed in", the last of them `walker on water`.

- The take: my own list `out/work/rings-still/rings-still.inputs.json`: made at the preset `crossing`, he wades 5 m, turns round and looks at the water he came through. `npm run walk` played it; `npm run still -- --scene world --take <the take> --frame 305 --tier preview` drew tick 610, at 1280x720.
- MEASURED from the state at tick 610: his mark and 9 rings are handed (born at ticks 0, 60, 120, 180, 240, 300, 360, 420 and 430, from z 39.4 to z 34.42, strength 0.49 to 0.61). Six of them lie 1.5 m to 5 m from him along the way he looks; the others are at his feet.
- Nothing of the rings shows. MEASURED: the same frame drawn from a build in which the walk hands no mark at all is the same bytes (sha256 `5c1cae5e…c1d8` both). Why: MEASURED by search, no file under `src/` reads a picture's `waterMarks` to draw them; `src/capture/walked.ts` lays them into the picture and nothing takes them up. The ripple bands that are seen on the water are the water's own.
- The copy for the lead: `out/work/attach/walk-rings-still-crossing-tick610.png` (git-ignored). No mark, line or grid is on it.
- One thing found on the way, not mine: `npm run still --take` reads a take file as it lies, and the file `npm run walk` writes holds the take under `take`; given that file the still is drawn at the preset `start` with no word of it. I handed it the inner take.

### Open points

- Named for the lead: the three calls above (where else a ring is born; a set-back keeps the rings; one slot for the mark and the rings).
- A walker who stands on in water bears no further ring: one as he comes to a stand, and his mark of each tick after it.
- UNKNOWN: how the rings look in a render, and whether 18 s is right; the Note says it is tuned by measuring.
- Standing from before: (a), (b) and (d) of note n2440 as ruled; the rule for the acts' step cues changes nothing until a floor names its kind; E06, E07, E09, E10 and E11 are silent until the escape's system gives them; the three ticks between the table's rise and F16; the kerbs' waiting test. The hull's lift at E15 stays stopped.
- How a floor's ground is read (for the scenes builders; neither has asked): a floor names its kind in its own key `ground` (`Floor.ground` in `contract.ts`), one of `GROUND_KINDS` of `steps.ts`; the walk then gives his steps on it by that kind.

Logs (git-ignored): `out/work/logs/check68/`, `out/work/logs/n2440/` (the two plays of the take for this note end in `-n2470`).
