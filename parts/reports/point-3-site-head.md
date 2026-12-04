# Point 3 of n2450: a `dist/` that was not built from the tree's head is refused

Written by tools_builder, Dec 4, 2026, 1:02 PM MT, by the lead's note n2450 (11:31 AM MT), point 3, and its point 4
(agent/tools in step with main). Every line is MEASURED on this machine unless it says STATED or UNKNOWN. The logs are
kept aside, outside git, under `out/work/kept-runs/p3-bed8142/` (the four) and `out/work/p3-merge/` (the small run).

## The heads

- Branch: `agent/tools`.
- The commit of point 3: `bed8142ed192f570f98484f9aef3a877041c54ff`, over main `ac3f4a60` (it holds batches 23a and
  24, and not batch 25). The four ran on it.
- Then `origin/main` `bd4da9a2` (it holds batch 25 as `ce78d205`) merged in: `019857ea50738ed033dd2e71d32ce88f57e908cc`.
  The small run below ran on it. The branch's tip adds this report and main's newer lines of `kit/PROGRESS.md`; the four
  have not run on what lies after `bed8142e`.
- Against main the branch differs in point 3's six files and this report, and in nothing else.

## What was built

- `tools/lib/site-head.mjs` (new): `siteRefusal({ built, head })`, `ofHead(open, readHead)`,
  `captureOfHead(capture, readHead)`, the error `SiteNotOfHead`, the list `TOOLS_OF_HEAD`.
- The four tools that draw from the built page ask it once, at the first page they open: `tools/still.mjs` and
  `tools/budget.mjs` hand their run a capture wrapped by `captureOfHead`; `tools/seq.mjs` and `tools/determinism.mjs`
  open the page through `ofHead`. `seq` clears a run's folder only after the page is let through, so a refused run
  removes nothing.
- What is compared: the commit the page says it was built from (`info.hashes.commit`) and `git rev-parse HEAD`.
  Where they differ nothing is drawn or written, the tool prints one line and exits 1. The line names both commits:
  `still: nothing was drawn: dist/ was built from the commit <built>, and the tree's head is the commit <head>. Build the site from the head (npm run build) and run this again.`
- Where neither the page nor git names a commit (a tree outside git) the page is let through: STATED in the file's head.
- No key was added. No file outside `tools/` and `tests/tools/` changed.

## The test and its broken copies

`tests/tools/site-head.test.mjs`, 10 tests, no browser: the refusal's words with both commits; a page of the head let
through; each of the four tools shown to go through the door (read from its source, and red where the door is taken
out of a copy); `seq`'s first clearing of a folder lies behind the opening of the page.

## By hand, on the real page

With a `dist/` built from `e400627e` and the tree at `e39ce6c3`, each of the four exits 1 and writes nothing, as
printed for `budget`:
`budget: nothing was drawn: dist/ was built from the commit e400627e52cd85a3519bcb5486ec8f76b1bf2887, and the tree's head is the commit e39ce6c3e0a641a3a04960c6c15755d3044c6687. Build the site from the head (npm run build) and run this again.`
After `npm run build` each exits 0.

## The four on `bed8142e`, as printed

Alone on the machine, 12:24:53 to 12:57:09 PM MT; the tree was unchanged by the run.

1. `npm run build`: exit 0. `✓ built in 2.32s`
2. `npm test`: exit 0. `Test Files  190 passed (190)`; `Tests  2041 passed | 1 expected fail (2042)`;
   `Duration  1874.55s (transform 8.59s, setup 0ms, import 323.41s, tests 4906.28s, environment 18ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`

The world's run (the fifth line) was not run: n2450 asks the four of a head of mine, and no head was laid.

## The small run on `019857ea` (main with batch 25 merged in)

Alone, after the four (the tests' log stamps their start at 12:58:00 PM MT): `npm run build` exit 0, `✓ built in 2.21s`; `npx tsc --noEmit -p .` exit 0, 0 bytes;
`node tools/parts.mjs --check`: `The register on disk reads as the lists give it.`;
`npx vitest run` on `tests/tools/site-head.test.mjs`, `still.test.mjs`, `budget.test.mjs`, `seq.test.mjs`,
`determinism.test.mjs`, `kept-take.test.mjs`, `parts.test.mjs`: `Test Files  7 passed (7)`, `Tests  121 passed (121)`,
`Duration  149.71s`.

## What follows from it for `npm test` (the lead's to rule)

`tests/tools/seq.test.mjs` and `tests/tools/determinism.test.mjs` run the tools on the built page. On a `dist/` of
another commit `npm test` is therefore red in 5 tests (3 of `seq`, 2 of `determinism`), each showing the refusal's
line: MEASURED once (`Test Files  2 failed | 3 passed (5)`, `Tests  5 failed | 71 passed (76)`). That is the old rule
"run `npm run build` before a full test" made a red that names its cause. A commit made between the build and the
test (a merge of `kit/PROGRESS.md` alone, say) turns them red too, though no built byte moved.

## The times of the slow tests in the whole run on `bed8142e`

| File | Seconds |
| --- | --- |
| `tests/core/page.test.mjs` | 745.9 |
| `tests/hands/emulator.test.mjs` | 418.3 |
| `tests/creatures/alligator-gives-way-take.test.ts` | 403.3 |
| `src/perform/whole.test.ts` | 300.6 |
| `tests/hands/reading.test.mjs` | 291.9 |
| `tests/creatures/alligator-gives-way.test.ts` | 284.6 |
| `tests/creatures/spider-falls-aside.test.ts` | 232.4 |
| `tests/core/whole-take-draws.test.ts` | 186.0 |
| `tests/tools/determinism.test.mjs` | 167.3 |
| `src/walk/pass.test.ts` | 136.5 |
| `tests/tools/seq.test.mjs` | 136.2 |

`tests/hands/emulator.test.mjs` stands at 418.3 s here against 74.7 s in batch 25's run: this head does not hold batch
25, and so not the hands' mended wait (`e9d567fb`). No test was red by time.

## The machine

`/tmp/sound-test-*`: 0 folders before and after, none removed. `df -h /tmp`: `/dev/root 25G 16G 9.3G 63%` before and
after. Free disk read 9.9 GB at 12:25 PM MT against `work.freeDiskGb` 10: `seq`'s disk rule would refuse a run that
writes a numbered preview there. Nothing was removed to make room.

## UNKNOWN and open

- UNKNOWN: whether any other builder's test or script runs one of the four tools on a `dist/` it does not build
  itself; none was red in the whole run on `bed8142e`.
- UNKNOWN: why `tests/creatures/alligator-gives-way-take.test.ts` stands near 400 to 450 s.
- Open, the lead's to rule: whether point 3 goes into batch 26; the gate's sheet line; the kit rows for `sheet` and
  `take`.
