# Batch 27: the report

Written by tools_builder, Dec 4, 2026, 2:45 PM MT, by the lead's note n2485 (2:03 PM MT).
Every line is MEASURED on this machine unless it says STATED or UNKNOWN. The logs are kept aside, outside git, under
`out/work/kept-runs/b27-811019d/`.

## The heads

- Branch: `agent/tools-batch27`, begun on batch 26's head `15dc22ab750859f9b62c01190c1f755d334f4130`.
- The run's head (the four): `811019d8dbb483f3017cc56d92dbef354f239a24` (holds main `280374ba`).
- The head with the kept take written anew (the world's line ran on it): `f0f9d3adb1bbcc072e41a7d954be14d4405f8066`
  = `811019d8` + `tools/kept-take.json` alone.
- The head to merge: the branch's tip, which adds this report and `origin/main` to `f0f9d3ad`; named in the mail.
  The four have not run on what lies after `811019d8`.

## The four lines, as printed

Alone on the machine, 2:05:21 to 2:34:53 PM MT, build first; the tree was unchanged by the run. Main moved under the
run (batch 26 merged, `kit/` files); the run was finished on the commit it started on.

1. `npm run build`: exit 0. `✓ built in 2.07s`
2. `npm test`: exit 0. `Test Files  196 passed (196)`; `Tests  2121 passed | 1 expected fail (2122)`;
   `Duration  1714.43s (transform 8.18s, setup 0ms, import 313.99s, tests 4788.04s, environment 22ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`

The register on `811019d8`, before the four: `npm run parts`: `Written: parts/PARTS.json (unchanged)`;
`npm run parts -- --check`: exit 0.
`parts: 229 stand-in, 86 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder. The register on disk reads as the lists give it.`

## The kept take and the world's line, once each, after the four

- The take made once on `811019d8` (`npm run perform -- --take whole`: exit 0; `npm run walk -- --inputs …`: exit 0),
  2:35:03 to 2:37:47 PM MT, then held against the kept one (`npm run take -- --file out/work/walk/whole.inputs.take.json`): **exit 1**.
  `kept take: DIFFERS`; `ticks: 38788 made, 38788 kept (the same count)`;
  `sum: 98d610fa59c2ceb332a6b187d92a2cdffbe52f9c437e48e101c235801c481c07 made, 1ad26f4279e33110311a74a51a71f883b567739c975d0c5f4adbda2287d69148 kept`
- Foreseen and told to the lead at 2:05 PM MT (perform's head means to move the take; STATED in its mail: from the
  38035th tick on). No word against it came, so the kept file was written anew in a commit of its own:
  `f0f9d3ad` (`npm run take -- … --write`; one line of `tools/kept-take.json`, the sum).
- The world's line on `f0f9d3ad`, build first, 2:37:59 to 2:45:01 PM MT
  (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`): exit 0.
  `kept take: THE SAME: 38788 ticks, sum 98d610fa59c2ceb332a6b187d92a2cdffbe52f9c437e48e101c235801c481c07, as tools/kept-take.json keeps it`;
  `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
  `take hash d154b5c18ab817db60f4c315d14c23b33985c1113a332dc32a2cb1aaa3fbfeee`
- `tests/tools/kept-take.test.mjs` alone on `f0f9d3ad`: `Test Files  1 passed (1)`, `Tests  10 passed (10)`.
- The world's "take hash" (the sum of the pictures of the three frames drawn at the landing, not of the take) was
  `937d5d46…` in batch 25 and is `d154b5c1…` now. UNKNOWN which head of batches 26 and 27 moved those pictures: the
  world's line was not run on batch 26.
- perform's mail names other sums for its take (`1760098a…` on `48b6cce7`, `1398c4c7…` on its tip): STATED; they are
  other figures than the kept sum. UNKNOWN what they are taken over (as in batch 25).

## The heads laid, in the lead's order

Each by `git merge --no-ff` with a message that names the branch and the commit; each head checked by git before it
was laid (it exists, it lies in its named branch, no file in its diff imports bpy, no file over 50 MB).

| # | Whose | Head | The merge |
|---|---|---|---|
| 1 | near, `agent/scenes-near-ground` | `60f2dac5` | `15f4113fdc9e7401dd7f88f432b0391a264279f2` |
| 2 | walk, `agent/walk` (his rings as a list) | `466ade90` | `d30b5dbc5766ba4c79bc47fddac0bfb57629e9ab` |
| 3 | perform, `agent/perform` (the escape's glance) | `48b6cce7` | `d7cc0c5c84fa519cf62d0da3b66c02a079b268ee` |
| 4 | engine, `agent/core-state` (the probe's state) | `90ec0edd` | `a22b3afaebc1e38e2beeebc4b9c62e3be25ef76a` |

- Then main `280374ba` merged in (`kit/PROGRESS.md` alone; main did not yet hold batch 26 then): `811019d8`.
- `config/showcase.json` over batch 26: 2 keys added, `walk.ringKeepSeconds` and `walk.ringKeepNote` (walk's head);
  0 gone, 0 changed.
- Not laid, not named before the four began: `agent/look f4d0e7d1`, `agent/walk adfa19c0` (n2485, point 4), and
  far's `agent/scenes-far 620261b5` (its mail of 2:25 PM MT, STATED green).

## The mends

- Head 1, near-ground: `src/scenes/causeway/sample/head.test.ts`, the one import line from `./checks.ts`; the two
  sides differ in the name `pointCountFaults` alone. By n2481, point 3: the line that holds every name of both sides,
  batch 26's. `cmp`: the file then is batch 26's own, byte for byte.
- Heads 2 to 4: no file met. No head was left out. The register did not move.

## The times of the slow tests (seconds, in the whole run on `811019d8`)

| Test | s |
|---|---|
| `tests/core/page.test.mjs` | 726.8 |
| `src/perform/whole.test.ts` | 483.9 |
| `tests/creatures/alligator-gives-way.test.ts` | 367.6 |
| `tests/creatures/alligator-gives-way-take.test.ts` | 364.1 |
| `tests/hands/reading.test.mjs` | 331.0 |
| `tests/creatures/spider-falls-aside.test.ts` | 210.7 |
| `tests/core/whole-take-draws.test.ts` | 167.0 |
| `src/walk/pass.test.ts` | 149.2 |
| `tests/tools/determinism.test.mjs` | 146.1 |
| `tests/tools/seq.test.mjs` | 142.2 |
| `tests/tools/preset.test.mjs` | 130.8 |
| `src/scenes/logrun/walk.test.ts` | 124.7 |
| `tests/hands/page.test.mjs` | 65.4 |
| `tests/hands/emulator.test.mjs` | 52.2 |

No test was red by time; none was run a second time.

## UNKNOWN

- Whether the four stay green on `f0f9d3ad` and on the tip: only `tests/tools/kept-take.test.mjs` and the world's
  line ran after `811019d8`. What lies after it: `tools/kept-take.json` (one line), this report, and what main brings.
- Whether the heads look right together in a picture: no picture was opened for this batch.
- Free disk: `df -h /tmp` reads 9.1G free of 25G before the run; `/tmp/sound-test-*`: 0 folders, nothing removed.
