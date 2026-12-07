# Batch 28: the report

Written by tools_builder, Dec 4, 2026, 3:56 PM MT, by the lead's notes n2510 (2:59 PM MT) and n2520 (3:15 PM MT).
Every line is MEASURED on this machine unless it says STATED or UNKNOWN. The logs are kept aside, outside git, under
`out/work/kept-runs/b28-2a60cd5/`.

## The heads

- Branch: `agent/tools-batch28`, begun on batch 27's head `d900c36a903ad329625469b7399b855cc57542e5`, main laid in first.
- The run's head (the four, the take, the world's line): `2a60cd55e7929d993132ed67f846bf2617421017` (holds main `aac15f86`).
- The head to merge: the branch's tip, which adds this report and `origin/main` to `2a60cd55`; named in the mail.
  The four have not run on what lies after `2a60cd55`.

## The four lines, as printed

Alone on the machine, 3:16:10 to 3:45:49 PM MT, build first; the tree was unchanged by the run.

1. `npm run build`: exit 0. `✓ built in 1.95s`
2. `npm test`: exit 0. `Test Files  200 passed (200)`; `Tests  2144 passed | 1 expected fail (2145)`;
   `Duration  1720.96s (transform 7.91s, setup 0ms, import 312.40s, tests 4803.12s, environment 21ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`

The register on `2a60cd55`, before the four: `npm run parts -- --check`: exit 0.
`parts: 206 stand-in, 109 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder. The register on disk reads as the lists give it.`

## The kept take and the world's line, once each, after the four, on the same head

- The take made once (`npm run perform -- --take whole`: exit 0; `npm run walk -- --inputs …`: exit 0), 3:45:49 to
  3:48:36 PM MT, then held against the kept one: exit 0.
  `kept take: THE SAME: 38788 ticks, sum 98d610fa59c2ceb332a6b187d92a2cdffbe52f9c437e48e101c235801c481c07, as tools/kept-take.json keeps it`
  The kept file was not written; no head of this batch moved the take.
- The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
  3:48:36 to 3:55:49 PM MT: exit 0.
  `kept take: THE SAME: 38788 ticks, sum 98d610fa59c2ceb332a6b187d92a2cdffbe52f9c437e48e101c235801c481c07, as tools/kept-take.json keeps it`;
  `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
  `take hash 04e2e180dc66cbafa2411a15ed5a0839811b17da0612dbf469635d6da01047b0`

## The heads laid, in the lead's order

Each by `git merge --no-ff` with a message that names the branch and the commit; each head checked by git before it
was laid (it exists, it lies in its named branch, no file in its diff imports bpy, no file over 50 MB).

| # | Whose | Head | The merge |
|---|---|---|---|
| 0 | main `f67f3d9b`, first | | `0eca34e64510a96d91908bf05a923f2ddb8d38d9` |
| 1 | creatures, `agent/creatures` (the spider's built body; holds look's `f4d0e7d1`) | `844a051c` | `d41084ef61b8861545a7cf81e2d4515281c0905f` |
| 2 | walk, `agent/walk` | `bdbea672` | `9dcf183c6dbd28f08705d1dfb2207095be292182` |
| 3 | hero v95, `agent/hero` | `a53ee1d8` | `d18419134904e15250f815f18a19b5b8ed890018` |
| 4 | far, `agent/scenes-far` | `620261b5` | `b3514f3689593bbf1f0934bfb12c4b8ea2fcb4d0` |
| 5 | near, `agent/scenes-near-crossing` | `4ee2eae9` | `59ac8042fa5ba45df4a9536d10a3812ba1377ab4` |

- The register written again (mine), twice: `93ef1465` after heads 1 to 4 (the lists then gave 206 stand-in,
  109 built, 0 fallback, 2 ended), and `2a60cd55` after near's head (the same counts, 31 lines of rows).
- Main `aac15f86` merged in between (`kit/PROGRESS.md` alone): `27ac6e8e`.
- Green by their builders (STATED): creatures `844a051c` (its mail of 3:12 PM MT), near `4ee2eae9` (its mail to the
  lead, n2520), far `620261b5` (its mail of 2:25 PM MT), walk and look (n2510). hero `a53ee1d8`: taken on the lead's
  word in n2510 (its nine reds were the refusal of a `dist/` built before the test; the three files passed once built).
- `config/showcase.json` over batch 27: 8 keys added, 0 gone, 0 changed: `units.flooded.build.models`,
  `units.flooded.build.modelsNote`, `units.flooded.build.files.rough`, `units.flooded.build.filesNote`,
  `units.spider.build.models`, `units.spider.build.modelsNote`, `creatures.spider.build.model`,
  `creatures.spider.build.modelNote`.
- None left out. Not in this batch, by n2510: look's `b2af9930`, perform's `0ccdcfea`.

## The mends

- Head 4, far: `src/scenes/causeway/sample/head.test.ts`, the one import line from `./checks.ts`; the two sides differ
  in the name `pointCountFaults` alone. By n2481, point 3: the line that holds every name of both sides, the trial
  tree's. `cmp`: the file then is the trial tree's own, byte for byte.
- No other file met. No clash in a builder's logic.

## Which head moved the world's landing pictures (n2510, point 4)

Frame 0 of the world's line, one still a head (`npm run still -- --scene world --take … --frame 0`, the site built from
that head first), the PNG's sha256; no picture was opened. The still's sum of frame 0 is the world's line's own
(`45ae82f5…` on batch 27's head in both).

| Head | Frame 0 |
|---|---|
| main `1246925d` (batch 25) | `d5931b830b09ad10…` |
| after far `597ef1d5` (`f1af80fa`) | `d5931b830b09ad10…` |
| after near `d1c174ef` (`cdd13e17`) | `2402b6f80993c471…` |
| after creatures `b1b82b38` (`b50e731b`) | `2402b6f80993c471…` |
| after look `a4d55ced` (`3be89b13`) | `45ae82f573b7d144…` |
| after hero `54eec4a5` (`efc9b1e1`) | `45ae82f573b7d144…` |
| after hands `2d9eeac2` (`1bad2bfa`) | `45ae82f573b7d144…` |
| batch 26's head `a10a8370` | `45ae82f573b7d144…` |
| batch 27's `f0f9d3ad` | `45ae82f573b7d144…` |

Two heads of batch 26 moved frame 0: near's `agent/scenes-near-crossing d1c174ef` and look's `agent/look a4d55ced`.
Far, creatures, hero, hands and the four heads of batch 27 did not. The merge of tools' `3b83f7e5` was not drawn (no
file of the page in it). UNKNOWN: frames 45 and 90 head by head (not traced), and what in the two heads moved the
picture.

The sum of the three landing pictures moved again in this batch: `d154b5c1…` on batch 27, `04e2e180…` here. UNKNOWN
which of its five heads moved them: not traced.

## The times of the slow tests (seconds, in the whole run on `2a60cd55`)

| Test | s |
|---|---|
| `tests/core/page.test.mjs` | 724.6 |
| `src/perform/whole.test.ts` | 490.7 |
| `tests/creatures/alligator-gives-way-take.test.ts` | 397.3 |
| `tests/hands/reading.test.mjs` | 327.4 |
| `tests/creatures/alligator-gives-way.test.ts` | 316.9 |
| `tests/creatures/spider-falls-aside.test.ts` | 210.3 |
| `tests/tools/determinism.test.mjs` | 191.9 |
| `tests/core/whole-take-draws.test.ts` | 184.7 |
| `tests/tools/seq.test.mjs` | 153.5 |
| `tests/tools/preset.test.mjs` | 143.0 |
| `src/walk/pass.test.ts` | 130.7 |
| `src/scenes/logrun/walk.test.ts` | 117.4 |
| `tests/hands/page.test.mjs` | 67.7 |
| `tests/hands/emulator.test.mjs` | 57.1 |

No test was red by time; none was run a second time.

## UNKNOWN

- Whether the heads look right together in a picture: no picture was opened for this batch.
- Free disk: `df -h /tmp` reads 9.0G free of 25G before the run; `/tmp/sound-test-*`: 0 folders, nothing removed.
