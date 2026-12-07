# Batch 29: the report

Written by tools_builder, Dec 4, 2026, 4:41 PM MT, by the lead's notes n2530 (3:35 PM MT), n2560 (4:13 PM MT) and n2570 (4:38 PM MT).
Every line is MEASURED on this machine unless it says STATED or UNKNOWN. The logs are kept aside, outside git, under
`out/work/kept-runs/b29-7545026/`.

## The heads

- Branch: `agent/tools-batch29`, begun on batch 28's head to merge `c584fa15ff854b8137689505ebcf60e885ee5afb`.
- The run's head (the four, the take, the world's line): `75450265e637bb6be6bf277828c26bdb36685ef5`.
- The head to merge: the branch's tip, which adds this report and `origin/main` to `75450265`; named in the mail.
  The four have not run on what lies after `75450265`.

## The four lines, as printed

Alone on the machine, 3:57:49 to 4:29:22 PM MT, build first; the tree was unchanged by the run.

1. `npm run build`: exit 0. `✓ built in 2.16s`
2. `npm test`: exit 0. `Test Files  203 passed (203)`; `Tests  2165 passed | 1 expected fail (2166)`;
   `Duration  1835.02s (transform 13.49s, setup 0ms, import 323.85s, tests 5132.03s, environment 19ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`

The register on `75450265`, before the four: `node tools/parts.mjs --check`: exit 0.
`parts: 171 stand-in, 144 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder.`
(Batch 28: 206 stand-in, 109 built: 35 rows went from stand-in to built.)

## The kept take and the world's line, once each, after the four, on the same head

- The take made once (`npm run perform -- --take whole`: exit 0; `npm run walk -- --inputs …`: exit 0;
  `walk: 0 set-backs, 479 cues, 194 steps of the table, 0 refused.`), 4:29:22 to 4:32:00 PM MT, then held against
  the kept one: exit 0.
  `kept take: THE SAME: 38788 ticks, sum 98d610fa59c2ceb332a6b187d92a2cdffbe52f9c437e48e101c235801c481c07, as tools/kept-take.json keeps it`
  The kept file was not written; no head of this batch moved the take.
- The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
  4:32:01 to 4:40:29 PM MT: exit 0.
  `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
  `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
  `take hash 1a63de4237e17437a1c8842bb377635ca99a69d1aa70bb1b426cba51e7e26f17`
  (batch 28: `04e2e180…`; the three landing pictures moved with this batch, as a built landing must move them; the
  drawn sum is printed, not kept, by n2420 point 4.)

## The heads laid, in the lead's order

Each by `git merge --no-ff` with a message that names the branch and the commit; each head checked by git before it
was laid (it exists, it lies in its named branch, no file in its diff imports bpy, no file over 50 MB; the largest
file is 9,268,528 bytes).

| # | Whose | Head | The merge |
|---|---|---|---|
| 1 | hands, `agent/hands` | `b436f055` | `2dfb3b7c46e4afe73cc8d0f46ad0dfac75db9dff` |
| 2 | hero, `agent/hero` (the causeway's row of heads) | `71b10875` | `ad4b9a7ab1052357a9e6140663029cb03577960d` |
| 3 | far, `agent/scenes-far` (the gate) | `644b6fae` | `2867b443677c350f81559210c4a504ef14c38fef` |
| 4 | look, `agent/look` | `3d6f0b2a` | `3017651e4636f0db70bd259986dabf9acdb5fe94` |
| 5 | near, `agent/scenes-near-landing` (the landing) | `167e9d5e` | `fbd84cbcb9d26424ef7c31ac7e9ab28e7ec33d39` |

- The register written again (mine): `75450265`.
- Green by their builders (STATED): hands, hero, look by n2530; far `644b6fae` and near's landing `167e9d5e` by their
  own mails to me.
- Left out: far's heart `88033d3d` (not mailed green when the four began; it goes into batch 30).
- `config/showcase.json` over batch 28: 7 keys added, 0 gone, 0 changed: `units.landing.build.models`,
  `units.landing.build.modelsNote`, `units.gate.build.stone.models`, `units.gate.build.stone.files.rough`,
  `units.gate.build.stone.proudM`, `units.gate.build.stone.proudNote`, `units.gate.build.stoneNote`.
  Whether each was named by the lead to its builder: UNKNOWN to me (the notes went to the builders).

## The mends

- Head 1, hands, and head 5, near: `ASSETS.md`, rows added at the end by two helpers. By n2480, point 3: every row
  kept, in the order of their times (near 2:06 PM, hands 2:49 PM, near 3:10 PM).
- Head 2, hero: `parts/PARTS.json` alone met; it is written again by `npm run parts`, never brought over.
- No other file met. No clash in a builder's logic.

## The times of the slow tests (seconds, in the whole run on `75450265`)

| Test | s |
|---|---|
| `tests/core/page.test.mjs` | 834.5 |
| `src/perform/whole.test.ts` | 510.1 |
| `tests/hands/reading.test.mjs` | 408.9 |
| `tests/creatures/alligator-gives-way-take.test.ts` | 364.6 |
| `tests/creatures/alligator-gives-way.test.ts` | 362.5 |
| `tests/creatures/spider-falls-aside.test.ts` | 207.5 |
| `tests/tools/determinism.test.mjs` | 184.1 |
| `tests/core/whole-take-draws.test.ts` | 178.0 |
| `tests/tools/seq.test.mjs` | 168.5 |
| `tests/tools/preset.test.mjs` | 153.2 |
| `src/walk/pass.test.ts` | 152.6 |
| `src/scenes/logrun/walk.test.ts` | 122.3 |
| `src/walk/setbacklists.test.ts` | 102.0 |
| `tests/core/site.test.mjs` | 95.4 |

No test was red by time; none was run a second time. The whole test took 1835 s, 114 s more than batch 28's
(1721 s), with three more files; `tests/core/page.test.mjs` alone grew by 110 s.

## UNKNOWN

- Whether the heads look right together in a picture: no picture was opened for this batch.
- Which head of batch 28 moved the world's landing pictures (n2510, point 4): not traced.
- Free disk: `df -h /tmp` reads 8.8G free of 25G before the run and 8.3G after; `/tmp/sound-test-*`: 0 folders,
  nothing removed.
