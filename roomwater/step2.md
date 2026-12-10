# The two room waters, step 2: one function says whether a surface is drawn for a built sheet

By the room waters' builder, for the lead through the deputy. Written 3:00 AM MT, Dec 10, 2026.
MEASURED = I ran it and read the result. STATED = someone told me. UNKNOWN = neither.
No picture was drawn or opened. No site was built. No page test was run. No row was turned. Nothing is claimed of the look.
This is the last step of the try. Steps 3 to 10 are not begun.

## The commit (MEASURED by git)

- One commit, c39de03ede1934bc8d0069d2acd1381ee6f97d2e, on agent/roomwater, over 4af1be155f2e39e0d5ae16d8a7ca7f50faf28dae (step 1), pushed with no force. origin/agent/roomwater reads that hash.
- Files: src/world/built-surface.ts (new, 46 lines) and tests/world/built-surface.test.ts (new, 276 lines). Nothing else.
- Against main 43a1ad9421a60fcf1554cd347f566dd7971d1455 the whole branch is four files: these two, and step 1's src/world/pool.ts and tests/world/pool-built.test.ts. Nothing under world/, references/, sound/, kit/, planning/, config/, parts/. No line of src/scenes/logrun/checks.ts. No file that imports bpy.

## What was laid

`builtSurfaceDrawn(picture, sheet, area, roundSides, nearM)` answers yes or no: does the look draw a surface of water for this built sheet of the picture, with the eyes in this area. It has no state and draws nothing. It gives the answer the look's own code gives today, in the same order:

1. The picture does not hold the sheet as built (no such part, or the part's sheet is a stand-in there): no.
2. The eyes stand in no area of the layout: no.
3. The eyes stand under the open sky: no. The outside lays its water from stand-in sheets alone and reads no built sheet.
4. The eyes stand in a room that holds no water by the picture (`wetRoomOf` of step 1): no.
5. Otherwise yes for a sheet of a part whose every sheet is that room's water (`roomSheetsOf` of step 1), and no for any other.

The caller gives the area the eyes stand in. It finds it as src/world/index.ts does (`areaAt`). Nothing calls the function yet but its test.

## src/world/index.ts is not touched, and why

The deputy's word allowed a change there only if I could show, without a page, that a list of stand-ins gives what it gave. I could not, so I left it. Two reasons, both MEASURED by reading:

- The engine's hook (`surfaceOf`, src/core/look-hook.ts lines 62 to 74) must answer from the sheet alone, for eyes that stand "in its room". Which area is a sheet's own room is not ruled: the side passage's sheet lies partly outside its own area's box (see below). My function needs the picture and the area, so it is not that hook's answer.
- Giving the hook any answer changes what the drawer describes for main's lists (`waterWithout` goes from null to an empty list, src/core/standins.ts lines 920 to 932; src/world/index.ts has no `surfaceOf` today). Whether a page test reads that is UNKNOWN to me, and I may not run one.

So no picture of main moves by this commit: it adds a function that nothing on the page calls.

## What was seen red, then green (MEASURED; raw under roomwater/raw/, each with who, head, command, rc)

Command each time: `NO_COLOR=1 npx vitest run tests/world/built-surface.test.ts --project others --reporter=verbose`

| Run | File | Result | rc |
|---|---|---|---|
| The first red: the test as first written, no function file | step2-red-first.txt | suite failed: module not found; no case ran | 1 |
| The red of the test as committed, no function file | step2-red.txt | suite failed: module not found; no case ran | 1 |
| Green, test and function, before the commit | step2-green.txt | 10 passed | 0 |
| Green on the clean commit, with step 1's file and the old pool cases | step2-green-at-commit.txt | 3 files, 41 passed | 0 |
| Type check, `npx tsc --noEmit -p tsconfig.json` | step2-tsc.txt | no output | 0 |
| Wider: tests/world, src/world, src/core, src/scenes/flooded, src/scenes/sideroom | step2-wider.txt | 49 files, 548 passed | 0 |

Step 1's wider run was 48 files, 538 passed. The difference is this one file and its 10 cases.

The red is a weak one: with the file missing, no case runs. So I also broke the function seven ways, one at a time, and ran the test over each (step2-broken-copies.txt). Every broken copy fails; the file was put back after each and compared byte for byte.

| Broken copy | Cases that fail, of 10 |
|---|---|
| Always no | 1, 2, 4, 7, 9, 10 |
| Always yes | 2, 3, 4, 5, 7, 8, 9, 10 |
| Rule 1 removed | 3 |
| Rule 2 removed | 4, 9 |
| Rule 3 removed | 5 |
| Rule 4 removed (the room taken as the layout has it) | 2, 4, 7, 9 |
| Rule 5 cut to "the room has water" | 2, 9 |

## One thing I had wrong, and corrected in the test, not in the facts

Between the first red and the committed test I changed the test file (sha256 a0113408… then 952574ca…). The first run with the function had 9 passed and 1 failed (read on the screen; its raw was not kept). The failing line expected no surface for a second built sheet standing 0.24 m higher in the flooded room. The code does the opposite: the higher sheet becomes the room's water, as water that has risen, and the lower one loses its surface. I read `wetRoomOf` to confirm, then wrote the case to say what the code does. I also made the table of the draw case name each expected answer, in place of two loose counts. I did not keep a copy of the first test file; only its sha256 and its red run are kept.

## The cases against the draw itself (MEASURED)

Cases 9 and 10 run the look's own sample (`makeLook(...).drawSample`) with a renderer that draws nothing, and read two things: was the drawer's flat shape of the sheet hidden, and did the look's own water lie in the scene. Case 9: 10 pictures, 15 answers for built sheets; the draw, the function and the expected answer agree in each. Case 10: the two waters from two places of the eyes, 4 answers; the draw and the function agree in each.

## What it says of the two waters (MEASURED by the test; the sheets made built in the test alone)

- Each folder hands its water as one stand-in sheet today. No folder hands a built sheet.
- Eyes in the flooded room: a surface would be drawn for both waters, the passage's as one water with the room's. With the side room's list alone, the passage's water gets none.
- Eyes over the passage's own water, or in the middle of its area: no surface for either water. The passage's sheet reaches beyond its own area's box by more than the look's small length (0.12 m), so that area holds no water by the picture.

This is the finding of my step 0 paper, now held by a case. It is not a fix. It waits on the lead's rulings on E1 to E7 and on the side passage.

## Existing test lines changed or removed

None. No existing test file is touched, and no existing expect changes value. The old cases of tests/world/pool.test.ts (21) pass unchanged.

## STATED

- The deputy re-ran step 1 with figures equal to mine (n3717).
- The try ends with this step; steps 3 to 10 wait for a later try and the lead's rulings (n3678, n3717).

## UNKNOWN

- The page tests and the whole `npm test` on this commit: not run.
- How either water looks, built or not: nothing was drawn or opened.
- Whether the function's answer is the one the lead wants for the hook: that rests on rulings not yet given.

## Disk and rules (MEASURED)

Free disk 11,760 MB at 2:58 AM MT. No site build was started. No paid call, no publish, no deploy, no render, no sound. No filter notice was seen in this step.
