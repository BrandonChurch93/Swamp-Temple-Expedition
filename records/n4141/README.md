# The three joined floors of the flooded room, first pass (notes n4126 c, n4140, n4141)

Written by far (the agent scenes_far_builder), Dec 11, 2026. Every number here is MEASURED from a log named beside it, unless it says STATED or UNKNOWN. Nothing here is judged by eye; no picture was opened; nothing is called finished.

## The branch

`agent/scenes-far-floors`, head `0c22693f3e1d2ae15b4287d385b8d652a48684ab`, on main `c7636729f50b7cee7ba66a73c1c8f55e42f00fb2` (merged, never rebased).

| Commit | What |
|---|---|
| `06748ac00` | `src/scenes/gate/gate.test.ts` line 39: the comment names the lead's mail of Dec 11, 2026, 6:42 AM MT (its term 5); "owed, not waived" stays. 1 line in, 1 out. |
| `c4d00e65a` | Floor 1 (row `flooded.floor-joined-where-the-layout-lists-none-1`) and `src/scenes/flooded/made.ts` (24 lines in, 6 out). |
| `de2ece67d` | Floor 2. |
| `7aa28c310` | `src/scenes/flooded/made.test.ts` line 293: 10 lines in, 1 out. WAITS FOR THE LEAD'S RULING (see below). |
| `0fb5365c2` | Floor 3. Waits with the commit before it. |
| `40d8461ad` | Merge of main `e4f3e700d`. `parts/PARTS.json` written anew by the command. |
| `0c22693f3` | Merge of main `c7636729f`. `parts/PARTS.json` written anew by the command. |

## The takes

Baked by `pipeline/blender/flooded/joined-floors.sh` at `b4476878` on `agent/scenes-far-bake`. Each is one worn stone in the floor's own box (the blockout's `joinsOf`, x -0.6..0.6).

| Floor | Box (y; z) | Film file | Rough file |
|---|---|---|---|
| 1 | -2.5..0; -28.673..-27.995 | 22,428 bytes, 448 triangles | 10,460 bytes, 164 triangles |
| 2 | -2.5..-2.0; -31.918..-31.527 | 11,152 bytes, 180 triangles | 7,952 bytes, 108 triangles |
| 3 | -2.5..-2.2; -39.6..-38.886 | 10,656 bytes, 168 triangles | 7,952 bytes, 108 triangles |

Furthest out of a box: 0.037 m in x, inside the room's own allowance (`units.flooded.build.proudM`, 0.15). Runs floors-t and floors-b gave the same bytes. The table's totals: film 822,630 to 823,426 triangles, 53 to 56 rows; rough 83,732 to 84,112. The table's `stone.things` gets no `joins` key: rows and totals only.

## Does a floor or solid of the walk's ground move? No.

The made files are drawn only. What carries the walker stays the blockout's box (`joinsOf`, `src/scenes/logrun/blockout.ts`), which this branch does not touch. By code: `src/scenes/flooded/made.ts` is imported by `src/scenes/flooded/draw.ts` and by two test files, and by no file under `src/walk`; against main the branch changes 13 files, none under `src/walk`, `world/` or the causeway. `src/scenes/causeway/sample/head.test.ts` (the slow guard that holds the bake's `floors.json` to what the walk makes) is green on the head, 48 of 48, in run f-slow. So no sum of the walk's ground moves and the causeway sample bake is not made again.

## The register

By the command alone (`npm run parts`); the unedited check (`node tools/parts.mjs --check`) reads `passes` for each of the three rows. On the head: 2 stand-in, 344 built, 0 fallback, 2 ended.

Two red prints, one cause (named to the deputy at 8:10 AM MT, his YES in n4141): parts-floor1 (8:08:48 to 8:09:03 AM MT) and partscheck-floor1 (8:09:03 to 8:09:18 AM MT), RC 1, "it reads `built` and its file lies on the disk but is not tracked by git" (addendum 005, rule 56). A new made file is added by path before its register run; then green (parts-floor1b, partscheck-floor1b).

After these rows one stand-in row with a made file under `public/` is left in the register: `escape.torrents-through-the-side-walls-of-the-hall`. `tests/core/page.test.mjs` line 2130 counts on at least one such row. That file was NOT run here; whether this machine can run it is UNKNOWN.

## The test line that waits for the lead's ruling

`src/scenes/flooded/made.test.ts`, the case "keeps a row for each made file handed in ... a broken row is caught", line 293. It took a row with no made file from the room's live rows, called it built, and expected a fault. With floor 3 made, the room has no such row left (the water aside): the index is -1, nothing is broken, and the line is red (f3-cases, 8:18:25 to 8:18:44 AM MT, RC 1, 1 of 54 red).

The line now reads a live row while the room has one, as before; where none is left, a copy in memory of the first made row under an id that no file is handed in for, as the stand-in it would be. This is the way `heldRows` in the same file finds a waiting row (the lead's ruling of Dec 11, 2026, 6:42 AM MT). Added: the rows with the copy are clean by the same check; the row asked has no made file and is no water. The sentence proved stays ("such a row, called built, is caught"). No number, no threshold. Green: f3b-cases, 8:20:37 to 8:20:52 AM MT, RC 0, 54 of 54.

If the lead says no: floors 1 and 2 stand without it at `de2ece67d` (f2-cases 54 of 54 on the unchanged line), and floor 3 stays the blockout's grey box.

## Test files touched

| File | Lines | In | Out |
|---|---|---|---|
| `src/scenes/gate/gate.test.ts` | 39 | 1 | 1 (a comment) |
| `src/scenes/flooded/made.test.ts` | 293 to 302 | 10 | 1 |

## Runs

| Run | What | Times (AM MT) | Result |
|---|---|---|---|
| floor1-nosrc | flooded made + flooded cases, floor 1 with no source change (red first) | 8:08:01 to 8:08:15 | RC 1, 3 of 34 red |
| floor1-cases | four files, with the source change | 8:08:25 to 8:08:42 | RC 0, 54 of 54 |
| f1-cases | the same, after the register | 8:15:51 to 8:16:10 | RC 0, 54 of 54 |
| f2-cases | the same, floor 2 | 8:17:07 to 8:17:30 | RC 0, 54 of 54 |
| f3-cases | the same, floor 3, the old line | 8:18:25 to 8:18:44 | RC 1, 1 of 54 red |
| f3b-cases | the same, floor 3, the new line | 8:20:37 to 8:20:52 | RC 0, 54 of 54 |
| quick-f1 | the quick list whole on `40d8461ad` | 8:31:45 to 8:36:43 | RC 0, 299 files, 2,896 passed, 1 expected fail, 2 skipped |
| quick-f2 | the quick list whole on the head `0c22693f3` | 8:39:13 to 8:44:07 | RC 0, 300 files, 2,903 passed, 1 expected fail, 2 skipped |
| f-slow | eleven slow guards on the head, one worker | 8:44:15 to 8:52:31 | RC 0, 11 files, 180 of 180 |
| read-f1 | `tests/hands/reading.test.mjs` on the head | 8:52:37 to 9:00:42 | RC 0, 1 of 1 |
| read27 | the same on main `e4f3e700d` | 8:22:06 to 8:30:30 | RC 0, 1 of 1 |
| read28 | the same on main `c7636729f` | started 9:00:52 | not ended when this was written; its line goes to the deputy by mail |

The four files of the cases: `src/scenes/flooded/made.test.ts`, `src/scenes/flooded/flooded.test.ts`, `tests/scenes/checks-parts.test.ts`, `src/scenes/sideroom/made.test.ts`.

The eleven slow guards of f-slow, with their counts: `src/scenes/escape/made.test.ts` 9, `escape.test.ts` 68, `slow.test.ts` 6, `gap.test.ts` 8, `gap-angles.test.ts` 5, `gap-leads.test.ts` 4; `src/scenes/logrun/walk.test.ts` 5; `src/scenes/heart/held.test.ts` 4; `src/scenes/causeway/sample/head.test.ts` 48; `src/walk/walk.test.ts` 12; `src/walk/escapelists.test.ts` 11.

Slow files NOT run here: `tests/core/page.test.mjs` (the deputy arranges a page run); `src/scenes/escape/site-config.test.ts` (it wants `dist/` built); the other slow files under `src/walk` (pass, rings, scatter, behind, loglists, setbacklists, boats, person, person-route-keys, person-coarse), since no file under `src/walk` or that it imports differs from main; `src/perform/whole.test.ts` and `tests/hands/reading-places.test.mjs`.

The raw logs with WHO, HEAD, COMMAND and RC stand on `agent/scenes-far-proof` at `5f20d08b8` under `n4141/` (67 files).
