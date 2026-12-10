# The bed beside the causeway, offered as a recorded stand-in (note n3729)

THE ROW NAMES A FILE UNDER public/: `public/models/causeway/bed-beside-the-causeway.bed.glb` (and the table `public/models/causeway/models.json`). It would be the tenth such row; the lead rules on it.

Written 6:02 AM MT, Dec 10, 2026, by hero. Nothing landed; nothing is marked complete, finished or passed.

## How it started

The item started at once on my own branch, as an item plainly inside lead-2204 that needs no ruling of the lead (his line in n3729: "may start at once on its builder's own branch; say so in the paper"). It waits there for his word.

## Branch and heads (MEASURED)

- Branch `agent/hero-bed`, head `e5d924c05915bcb7704823051e49196deddb0218`, pushed 6:00:15 AM MT, Dec 10, no force.
- First the merge of today's main `6bb77535190828a032d26d6ceb7752ac7fada920`: commit `3ba718280cc57022fc9eaf6353b2c6ff8b44c822` (5:52:25 AM MT; a merge, no rebase). `parts/PARTS.json` conflicted; main's side stands in the merge byte for byte.
- Then ONE commit, `e5d924c05`. The parts tool wrote the register (`node tools/parts.mjs`, rc 0; `--check` rc 0 before the commit and again after it).
- A bed made the planned way is not in it and not begun.

## What the row reads now (MEASURED from `parts/PARTS.json` on the head)

- `causeway.bed-beside-the-causeway`: state `stand-in`; `madeOf.by` `stand-in`; `script` null; `mark` null.
- Files named: `public/models/causeway/bed-beside-the-causeway.bed.glb`, `public/models/causeway/models.json`, `pipeline/blender/causeway/sample/bed.py`, `src/scenes/causeway/sample/head.ts`, `src/scenes/causeway/draw.ts`.
- On main the row reads stand-in too and names `src/scenes/causeway/draw.ts` and `src/scenes/standins.ts`.
- Counts by the tool: 27 stand-in, 318 built, 0 fallback, 2 ended; the same on main.
- 28 other rows differ from main, in the sha256 sums of files they name and in nothing else (compared by code with the sums left out).

## Marked in code, shown in the standins view (MEASURED by reading the code; no draw)

- `src/scenes/causeway/sample/head.ts`: `readsStandIn(part)` reads the folder's list; the thing `bed` carries `standIn: readsStandIn(...)`, so the flag follows the row and turns by itself when the row turns.
- `src/core/standins.ts` lines 332 and 646: a model that carries the flag takes the stand-in's mark in the `standins` view. Lines 437, 917 and 1017 count it among the picture's stand-ins.
- `src/core/models.ts` line 367 keeps `userData.standIn` false on a made file whatever its flag. So the three places that read it (`src/world/inside.ts` 351, `src/world/index.ts` 398, `src/world/pool.ts` 607) leave the bed alone: the plain picture draws the made file as it would a built one.

## The seven files of the one commit

| File | What changed |
| --- | --- |
| `parts/PARTS.json` | written by the tool: the bed's row, and the sums of 28 other rows |
| `src/scenes/causeway/parts.json` | the bed's row: stand-in, no script, the five files above |
| `src/scenes/causeway/sample/head.ts` | `readsStandIn`; the thing `bed` carries the flag; the comment says recorded stand-in |
| `src/scenes/causeway/sample/checks.ts` | `bedFaults` takes a last parameter `waits` and checks the flag against the row |
| `src/scenes/causeway/sample/bed.test.ts` | my own file of this branch, not on main: the caller, two broken copies, one new test of the flag both ways |
| `src/scenes/causeway/causeway.test.ts` | the existing test lines below |
| `pipeline/blender/causeway/sample/RECIPE.md` | one paragraph: a recorded stand-in, not a built part |

Against main the whole branch carries fifteen files: these seven, and `ASSETS.md`, `pipeline/blender/causeway/sample/bed.py`, `head.json`, `join_records.py`, `mound.py`, `public/models/causeway/bed-beside-the-causeway.bed.glb` (262,568 bytes), `public/models/causeway/models.json`, `src/scenes/causeway/sample/others.test.ts`. No file imports `bpy`; none is over 50 MB.

## Existing test lines that change, as they read on today's main

Changed by the one commit, `src/scenes/causeway/causeway.test.ts`:

- Line 69, old: `expect(row!.madeOf.by, part).toBe(partsOf.scriptMade);`
  New, line 72: `expect(row!.madeOf.by, part).toBe(waits ? partsOf.madeBy[row!.state][0] : partsOf.scriptMade);`
- Line 75, old: `expect(row!.madeOf.script?.branch, part).toBeTruthy();` New, line 79: the same behind `if (!waits) `.
- Line 76, old: `expect(row!.madeOf.script?.path, part).toBeTruthy();` New, line 80: the same behind `if (!waits) `.
- Line 77, old: `expect(row!.madeOf.script?.commit ?? '', part).toMatch(/^[0-9a-f]{7,40}$/);` New, line 81: the same behind `if (!waits) `.
- Four new lines: 69 (a comment), 70 `const waits = row!.state === Object.keys(partsOf.madeBy)[0];`, 71 (every model of the part carries the flag exactly where its row reads stand-in), 78 `if (waits) expect(row!.madeOf.script, part).toBeUndefined();`.

Changed earlier on this branch (note n3375), still part of the offer:

- `causeway.test.ts` line 16: the import gains `bedSolids`. Line 32: the list of solids gains `...bedSolids(sources)` after the plinths.
- `src/scenes/causeway/sample/others.test.ts` line 482: the comment gains "then the beds under the water". Line 483: `lying` gains `...Object.keys(headTable.beds ?? {})` after the plinths. Line 486: the count of files gains the beds' files.

`bed.test.ts` and `checks.ts` are not on main, so no line of main changes in them. On the branch's former head the line `if (thing.is !== 'model' || thing.standIn !== false) faults.push('the bed is not a built model.');` gave way to `the bed is not a model.` and to a fault each way where the flag and the row disagree.

## Tests: node alone, each file by itself (MEASURED)

Second run, on the committed tree, ended 5:59:45 AM MT: 19 files, rc 0 each, no chrome process after any.

| File | Passed |
| --- | --- |
| `src/scenes/causeway/causeway.test.ts` | 7 |
| `src/scenes/causeway/sample/bed.test.ts` | 5 |
| `src/scenes/causeway/sample/before.test.ts` | 5 |
| `src/scenes/causeway/sample/cover.test.ts` | 1 |
| `src/scenes/causeway/sample/fallen.test.ts` | 18 |
| `src/scenes/causeway/sample/head.test.ts` | 48 |
| `src/scenes/causeway/sample/others.test.ts` | 14 |
| `src/scenes/causeway/sample/plinth.test.ts` | 8 |
| `src/scenes/causeway/sample/stone.test.ts` | 10 |
| `tests/scenes/causeway-vines.test.ts` | 5 |
| `src/core/draw.test.ts` | 11 |
| `tests/scenes/checks-parts.test.ts` | 10 |
| `tests/core/standins.test.ts` | 27 |
| `tests/core/frame-list.test.ts` | 16 |
| `tests/core/record-list.test.ts` | 3 |
| `tests/tools/parts.test.mjs` | 38 |
| `tests/tools/gate-phase2.test.mjs` | 35 |
| `tests/tools/gate-phase3.test.mjs` | 41 |
| `src/scenes/crossing/crossing.test.ts` | 6 |

The first run (ended 5:58:01 AM MT) had 18 files at rc 0 and `causeway.test.ts` at rc 1 on its line 69 ("expected 'stand-in' to be 'script'"); the four lines above are the mend.

NOT RUN: tsc; the build; the whole test run; the determinism check; every draw, still, film or look round; every test that starts a browser or a page; `tests/tools/gate-phase4.test.mjs`; every test file not in the table.

## Judged views that would change on main (none drawn for this)

- The record I have is `out/work/bed/hashes.txt` of Dec 9, on the tree of batch16, rough tier, 2720 by 1530, with the bed drawn as its file. MEASURED there, 6 of 22 judged views differ: boardwalk.test (8,090 px), boardwalk.look (8,185), crossing.test (66,327), crossing.walker (536), alligator.test (23), hands.test (984). The other 16 and the two film pairs causeway.test and causeway.head read the same.
- On today's main: UNKNOWN. The open swamp's water landed with batch18 (n3660); that it lies in all six is STATED from my notes of Dec 9, not measured again.
- By the code read above the flag changes nothing in the plain picture, so the stand-in offer should change the same views as the built offer did. STATED, not drawn.
- The `standins` view of every view that holds the bed changes besides: the marked made file where the grey box stood. Which views hold it in frame: UNKNOWN without a draw.

## Lines that read against each other (named, not settled)

1. Note n3646, rule 8 in plain words: "A made file never again sits in a row that still reads stand-in." Note n3729 asks this row to read stand-in while the made file is drawn. Nine rows on main do so already: `gate.round-stone-door`; `flooded.wading-ledge-landing-at-the-foot-of-the-stair`, `flooded.sunken-head-pitted-on-its-side`, `flooded.sunken-plank`, `flooded.pale-roots-on-the-floor-under-the-water`; `sideroom.side-passage-step-up-3`, `sideroom.side-passage-step-up-4`, `sideroom.side-passage-landing`; `escape.torrents-through-the-side-walls-of-the-hall`.
2. n3729 wants `madeOf` to say how the bed was made. The register refuses a `script` in a stand-in row (`tools/lib/parts-core.mjs` line 232: "it names a script and is not made by one") and has no key for words. So `madeOf` says `by: stand-in` only; `bed.py` stands among the row's files; the words stand in `head.ts` and `RECIPE.md`. I changed nothing under `tools/`.
3. `ASSETS.md` line 445 (from the branch's earlier commit) still says the bed was "built in the place of its stand-in". Not changed: n3729 asked one commit and I did not think of the line before it. One more commit on the deputy's word.
4. A phrase of mine in the new RECIPE paragraph reads two ways: "`kit/PROGRESS.md` logs it as no better technique". Meant: it holds no line that names `bed.py`. The same further commit would mend it.

## A slip of mine

A cut of my memory fell after 5:58 AM MT. Five commands ran before the short re-read of note n3479: one read, two waits on the test run, the one commit, and its push to my own branch. It is the 154th slip, counted in REPORT.md. The re-read was short: the rules block at the end of n3729 and the notes n3729, n3660, n3646, n3633, n3609. By my reading nothing the five did runs against them.
