# Batch 26: the report

Written by tools_builder, Dec 4, 2026, 1:59 PM MT, by the lead's notes n2480 (1:21 PM MT) and n2481 (1:28 PM MT).
Every line is MEASURED on this machine unless it says STATED or UNKNOWN. The logs are kept aside, outside git, under
`out/work/kept-runs/b26-a10a837/`.

## The heads

- Branch: `agent/tools-batch26`, started at `origin/main` `1246925da7c38b1abe7a7972c33a2213d74c382c`.
- The run's head (the four): `a10a837020680351924383c649f5278739bedb53` (holds main `b29f487c`).
- The head to merge: the branch's tip, which adds this report and `origin/main` (`kit/PROGRESS.md` and
  `kit/CLOCK.json` alone) to `a10a8370`; named in the mail. The four have not run on what lies after `a10a8370`.

## The four lines, as printed

Alone on the machine, 1:30:04 to 1:59:10 PM MT, build first; the tree was unchanged by the run. Main moved under the
run (`kit/` files alone); the run was finished on the commit it started on.

1. `npm run build`: exit 0. `✓ built in 2.25s`
2. `npm test`: exit 0. `Test Files  194 passed (194)`; `Tests  2107 passed | 1 expected fail (2108)`;
   `Duration  1686.56s (transform 7.74s, setup 0ms, import 320.59s, tests 4690.70s, environment 20ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`

`npm run parts -- --check` on `a10a8370`, before the four: exit 0.
`parts: 229 stand-in, 86 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder. The register on disk reads as the lists give it.`

## The heads laid, in the lead's order

Each by `git merge --no-ff` with a message that names the branch and the commit; each head checked by git before it
was laid (it exists, it lies in its named branch, no file in its diff imports bpy, no file over 50 MB).

| # | Whose | Head | The merge |
|---|---|---|---|
| 1 | tools, `agent/tools` (point 3 of n2450) | `3b83f7e5` | `0eef75d36026341869724d116724cc0f1c99cf29` |
| 2 | far, `agent/scenes-far` | `597ef1d5` | `f1af80fadedf4f52d50477936c78f2ec43c38ad5` |
| 3 | near, `agent/scenes-near-crossing` | `d1c174ef` | `cdd13e17de160089c891390799173099204ccda1` |
| 4 | creatures, `agent/creatures` | `b1b82b38` | `b50e731bb6c747e108db70ce32629c400309e57b` |
| 5 | look, `agent/look` | `a4d55ced` | `3be89b1336b99c7d6f7973e321f0dbe543a5a7f5` |
| 6 | hero v93, `agent/hero` | `54eec4a5` | `efc9b1e1fc443444c3ee020c40948b66586a0095` |
| 7 | hands (hand take 45), `agent/hands` | `2d9eeac2` | `1bad2bfa52eecb28282f0a2d9031f18cc45425d6` |

- Then the register written again (mine): `f948875277787eda64505d0a0dcb423ae7b19d7e`. After the seven merges
  `--check` was red (the register on disk did not read as the lists give it); `npm run parts` wrote it, no other file.
- Then main `b29f487c` merged in (`kit/PROGRESS.md` alone): `a10a8370`.
- No mail of near's or of creatures' builder for `d1c174ef` and `b1b82b38` reached tools_builder; both are laid on
  the lead's naming in n2480. STATED by their builders' mails as four green on their own machines: far `597ef1d5`,
  look `a4d55ced`, hero `54eec4a5`, hands `2d9eeac2`.
- `config/showcase.json` over main `1246925d`: 14 keys added, all under `views.roots.murals` (hero's branch, the
  lead's note n2440); 0 gone; 1 changed, `units.causeway.build.modelsNote`. `config/look.json`: changed by look's head.
- Not laid, not named for this batch: perform's `48b6cce7` (n2481, point 4: batch 27).

## The mends

Four files met; each was settled as a note of the lead rules it, and nothing else was changed.

- Head 2, far: `src/scenes/causeway/sample/head.test.ts`, the import lines. Both names kept: far's line that imports
  `GROUND_KINDS` and main's `sheetFaults` in the line from `./checks.ts` (n2480, point 3).
- Head 3, near: `ASSETS.md`, rows at its end. All kept in the order of their times: near's of 8:53 AM, near's of
  10:45 AM once (the same on both sides), the hands' of 10:51 AM, near's of 11:31 AM and 12:12 PM MT. The empty lines
  between near's rows are not kept; the file has none (n2480, point 3).
- Head 6, hero: `src/scenes/causeway/sample/head.test.ts`, the same import line from `./checks.ts`; the two sides
  differ in the name `pointCountFaults` alone (two merge bases, `0f826b62` and `a2910d61`). Not named in n2480:
  stopped at 1:25 PM MT, the merge aborted, the lead asked. By n2481, point 1: hero's line, which holds every name of
  both sides. `cmp`: the file then is hero's own at `54eec4a5`, byte for byte.
- Head 7, hands: `ASSETS.md`, rows at its end. By n2481, point 2: the hands' row of 10:51 AM as the hands have it
  (its owner changed one word in it, `colour.overAll`), then near's of 11:31 AM, the hands' of 12:03 PM (take 45),
  near's of 12:12 PM MT.
- No clash in a builder's logic. No head was left out.

One fault of tools_builder's, mended: `f9488752` was pushed at 1:29 PM MT before main `b29f487c` was merged in (the
check printed nothing and was read past); `a10a8370` merged it a minute later, before the four.

## Point 1 of n2480 (build, then test)

The refusal's words already say what cures it; nothing was changed. `tools/lib/site-head.mjs` ends its refusal with:
`Build the site from the head (npm run build) and run this again.` The four above ran build first, and no test was
red on a `dist/` of another commit.

## The times of the slow tests (seconds, in the whole run on `a10a8370`)

| Test | s |
|---|---|
| `tests/core/page.test.mjs` | 757.8 |
| `src/perform/whole.test.ts` | 414.8 |
| `tests/creatures/alligator-gives-way-take.test.ts` | 387.3 |
| `tests/creatures/alligator-gives-way.test.ts` | 371.8 |
| `tests/hands/reading.test.mjs` | 346.9 |
| `tests/creatures/spider-falls-aside.test.ts` | 203.1 |
| `tests/core/whole-take-draws.test.ts` | 165.2 |
| `tests/tools/determinism.test.mjs` | 148.1 |
| `src/walk/pass.test.ts` | 142.2 |
| `tests/tools/seq.test.mjs` | 130.6 |
| `tests/tools/preset.test.mjs` | 124.2 |
| `src/scenes/logrun/walk.test.ts` | 122.0 |
| `tests/hands/page.test.mjs` | 69.4 |
| `tests/hands/emulator.test.mjs` | 65.2 |

No test was red by time; none was run a second time.

## UNKNOWN

- The world's fifth line (`npm run determinism -- --scene world --take …`) and the kept take were not run on this
  head: n2480, point 4, asks the four. UNKNOWN whether the kept take of batch 25 (38788 ticks, sum `1ad26f42…`, in
  `tools/kept-take.json`) still stands on this head; no head of this batch is perform's or walk's.
- Whether the seven heads look right together in a picture: no picture was drawn or opened for this batch.
- Free disk: `df -h /tmp` reads 9.2G free of 25G before the run; `/tmp/sound-test-*`: 0 folders, nothing removed.
