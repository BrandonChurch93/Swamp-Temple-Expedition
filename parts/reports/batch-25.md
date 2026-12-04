# Batch 25: the report

Written by tools_builder, Dec 4, 2026, 12:21 PM MT, by the lead's notes n2450 (11:31 AM MT) and n2451 (11:46 AM MT).
Every line is MEASURED on this machine unless it says STATED or UNKNOWN. The logs are kept aside, outside git, under
`out/work/kept-runs/b25-221f72b/` (the five) and `out/work/kept-runs/b25-row-e400627/` (the row's small run).

## The heads

- Branch: `agent/tools-batch25`, over batch 24's head `66b9f6e6`.
- The run's head (the five): `221f72b59007e5d2a40e7b7569ad6c435ad17ff6`.
- The head with hero's row: `e400627e52cd85a3519bcb5486ec8f76b1bf2887` (the small run of n2451, point 2, ran on it).
- The head to merge: the branch's tip, which adds this report and `origin/main` (kit files alone) to `e400627e`;
  named in the mail. The four have not run on what lies after `221f72b5`.

## The five lines, as printed

Alone on the machine, 11:38:20 AM to 12:17:45 PM MT (the take first, the five from 11:41:07); the tree was unchanged
by the run.

1. `npm run build`: exit 0. `✓ built in 3.34s`
2. `npm test`: exit 0. `Test Files  191 passed (191)`; `Tests  2072 passed | 1 expected fail (2073)`;
   `Duration  1707.73s (transform 8.56s, setup 0ms, import 314.73s, tests 4752.80s, environment 21ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's run (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`): exit 0.
   `kept take: THE SAME: 38788 ticks, sum 1ad26f4279e33110311a74a51a71f883b567739c975d0c5f4adbda2287d69148, as tools/kept-take.json keeps it`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 937d5d46c5cf0a934469b4d3bce888e74b89d9052ae1013ed040ad8f88772df1`

The world's "take hash" is the same as batch 24's though the take moved. It is the sum of the pictures of the three
frames drawn (0, 45, 90, at the landing), not of the take (`takeHashOf` in the tool's record); the take's own sum is the
kept take's line. UNKNOWN: whether every head of the batch means those three frames to stay the same bytes.

## The heads laid, in the lead's order

Each by a merge that names its head; each head checked by git before it was laid.

| # | Whose | Head | The merge |
|---|---|---|---|
| 1 | hands, `agent/hands` | `e9d567fb` | `9f892187` |
| 2 | engine, `agent/core-state` | `187a0d68` | `7c9e3839` |
| 3 | walk, `agent/walk` | `4cfc0907` | `2b0ec0fa` |
| 4 | look, `agent/look` | `00c435d9` | `ab07d8e8` |
| 4 | hero v90, `agent/hero` | `e8fcac07` | `74fe0975` |
| 5 | creatures, `agent/creatures` | `eb176ad8` | `325e92e8` |
| 6 | perform, `agent/perform` | `551d4a03` | `2f93eca2` |
| 7 | near, `agent/scenes-near-cuts` | `453b21d9` | `8ed94cc5` |
| after the five | hero's row, `agent/hero-v90-row` | `398020d5` | `e400627e` |

- v90 and not v92: no mail of hero_builder's four green on `e56d5645` had reached tools_builder when the set of two
  was laid (11:33 AM MT); it came at 11:47 AM MT. n2451: batch 25 stands with v90; v92 is for batch 26.
- The register written again on the seven heads: `f3b53e68` (235 stand-in, 79 built, 0 fallback, 2 ended).
- The kept take written anew once, after every head: `5061864a`. Old: 39344 ticks, sum
  `4eb321bfcd88a3448d93c02c37814f074a2fdbfd115473eec2219095a9661267`. New: 38788 ticks, sum
  `1ad26f4279e33110311a74a51a71f883b567739c975d0c5f4adbda2287d69148`. The count is perform_builder's too (STATED, its
  mail of 11:28 AM MT); the sha256 it names for its take (`e2aad34f…`) is another figure than the kept sum; UNKNOWN what it is taken over.
- `config/showcase.json`: 0 keys added, gone or changed over batch 24. `config/look.json`: changed by look's head.

## The mends

- `ASSETS.md`, at near's head: two lists met. Near's row of 10:45 AM MT is set between the hands' rows of 8:24 and
  10:51 AM MT, each row as its builder wrote it; the empty line ahead of near's row is not kept.
- `parts/PARTS.json`, at hero's row: the register met. Written again on top by `npm run parts`; neither side's file
  was brought over.
- No clash in a builder's logic. No head was left out.

## The row of the causeway head (n2451, point 2)

Before: the row of `causeway.near-left-head-wrapped-in-roots` named the bake's commit `agent/hero-bake 7bff5bbb` and
no stone-height sheet. With `398020d5`: the commit `73c65d23` (as `ASSETS.md` and
`pipeline/blender/causeway/sample/RECIPE.md` name it) and nine files, the three stone-height sheets among them.

The small run on `e400627e`, alone, 12:18 to 12:20 PM MT:

- `npm run build`: exit 0. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
- `npm run parts -- --check`: exit 0. `parts: 235 stand-in, 79 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder. The register on disk reads as the lists give it.`
- The tests that read the register (`parts/PARTS.json` or the register's tools) and the causeway's folder:
  `Test Files  11 passed (11)`, `Tests  217 passed (217)`, `Duration  18.81s`:
  `tests/tools/parts.test.mjs` (35), `tests/tools/gate-phase2.test.mjs` (35), `tests/tools/gate-phase3.test.mjs` (41),
  `src/scenes/causeway/causeway.test.ts` (7), `src/scenes/causeway/sample/head.test.ts` (34), `src/hands/draw.test.ts` (4),
  `src/scenes/boardwalk/boardwalk.test.ts` (9), `src/scenes/crossing/crossing.test.ts` (6), `src/scenes/gate/gate.test.ts` (13),
  `src/scenes/roots/roots.test.ts` (22), `tests/creatures/alligator.test.ts` (11).
- The one test of `tests/core/page.test.mjs` that reads the register ("a look is given its part in the address…"),
  alone: `Tests  1 passed | 65 skipped (66)`, `Duration  47.16s`. The rest of that file was not run again.

## The times of the slow tests, in the whole run

In seconds; batch 24's whole run in brackets.

| Test file | Batch 25 | (Batch 24) |
|---|---|---|
| `tests/core/page.test.mjs` | 706.1 | (1019.4) |
| `tests/creatures/alligator-gives-way-take.test.ts` | 451.3 | (459.5) |
| `src/perform/whole.test.ts` | 382.1 | (345.8) |
| `tests/creatures/alligator-gives-way.test.ts` | 340.3 | (352.2) |
| `tests/hands/reading.test.mjs` | 307.9 | (425.3) |
| `tests/creatures/spider-falls-aside.test.ts` | 201.1 | (230.5) |
| `tests/core/whole-take-draws.test.ts` | 181.2 | (163.2) |
| `src/walk/pass.test.ts` | 157.3 | (140.9) |
| `tests/tools/seq.test.mjs` | 152.3 | (152.8) |
| `tests/tools/determinism.test.mjs` | 144.1 | (169.1) |
| `src/scenes/logrun/walk.test.ts` | 143.4 | (132.6) |
| `tests/tools/preset.test.mjs` | 135.6 | (133.8) |
| `tests/hands/page.test.mjs` | 78.6 | (115.6) |
| `tests/hands/emulator.test.mjs` | 74.7 of its 600 | (562.7) |

- The autopilot test that was red by time in batch 24 is four tests now (engine's `ee921c97`): 75.6 s, 91.5 s, 38.6 s
  and 43.6 s in this whole run, each of 364 s.
- New test files: `src/walk/actsteps.test.ts`, `src/walk/marks.test.ts` (191 files; 189 in batch 24).
- The whole test: 1707.73 s (2229.25 s in batch 24).

## /tmp

0 `sound-test-*` folders before and after; none removed. `/dev/root` 25G, 9.3G free, 63%, before and after.

## UNKNOWN and STATED

- UNKNOWN: why `tests/creatures/alligator-gives-way-take.test.ts` stands near 450 s since batch 24 (243.5 s in batch
  23a); not traced. It is creatures_builder's.
- UNKNOWN: whether the world's three frames were meant to stay the same bytes over this batch (see the five lines).
- STATED by their builders, not run by tools_builder alone: each head's own four.
- Not in the batch: v92 `e56d5645` (and `agent/hero a4709b30` with its row), far's `4d544c61`: for batch 26, on the
  lead's word.
- Point 3 of n2450 (`still`, `seq`, `determinism` and `budget` refuse a `dist/` that was not built from the tree's
  head) is not in this batch: the five did not run on it. It lies on `agent/tools`; its report is in the mail.
