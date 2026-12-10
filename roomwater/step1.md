# The two room waters, step 1: the room's readers read a built sheet

By the room waters' builder, for the lead through the deputy. Written 2:44 AM MT, Dec 10, 2026.
MEASURED = I ran it and read the result. STATED = someone told me. UNKNOWN = neither.
No picture was drawn or opened. No site was built. No row was turned. Nothing is claimed of the look.

## The head and the commit (MEASURED by git)

- Base: main 43a1ad9421a60fcf1554cd347f566dd7971d1455, the head named in note n3712. origin/main read that hash after a fetch; the engine's commit d60704efb is an ancestor of it. agent/roomwater was cut from exactly that commit.
- Step 1: one commit, 4af1be155f2e39e0d5ae16d8a7ca7f50faf28dae, on agent/roomwater, pushed (no force). The branch is 1 ahead of the base and 0 behind.
- Files: src/world/pool.ts (40 lines added, 12 removed) and tests/world/pool-built.test.ts (new, 252 lines). Nothing else.

## What was laid

Four places of src/world/pool.ts read a built sheet (the engine's BuiltWater, src/core/draw.ts) as they read a stand-in sheet of the same shape and place:

1. roomSheetsOf: which sheets are a room's, and which parts are hidden while the look draws.
2. wetRoomOf: which room holds water, at what height, over what bed. It now takes the sheets from the engine's waterSheetsOf.
3. The key of RoomWater.set, so that a built sheet that changes between ticks is read again.
4. RoomWater.hide: the flat shape the drawer keeps for a built sheet (marked water, no stand-in) is hidden for the sample, as the grey sheet of a stand-in is.

One small function, sheetTriangles, lays a built sheet's triangles from its shape and pose the way the outside lays a stand-in sheet's. A test holds that the two give the same numbers.

Narrower than my step 0 paper in two things. src/world/outside.ts is not touched: its line 768 also feeds the outdoor water, which is not this try's. The cases stand in a file of their own, so tests/world/pool.test.ts is not touched at all.

## What was seen red, then green (MEASURED; raw under roomwater/raw/, each with who, head, command, rc)

| Run | File | Result | rc |
|---|---|---|---|
| The old cases on the bare head, before anything | step1-base.txt | 21 passed | 0 |
| The new test file alone, pool.ts as the head has it | step1-red.txt | 6 failed, 4 passed | 1 |
| The new file and the old, on the working tree | step1-green.txt | 31 passed (10 new, 21 old) | 0 |
| The same, on the commit, tree clean | step1-green-at-commit.txt | 31 passed | 0 |
| Each of the four places put back alone, the new file run | step1-broken-copies.txt | 6, 3, 1 and 2 cases fail | 1 each |
| tests/world, src/world, src/core, the flooded and side room folders | step1-wider.txt | 48 files, 538 passed | 0 |

- The new test file is the same in the red run and in the commit (sha256 868e752c...05f4c3 both times).
- The six red cases failed because a reader did not find the built sheet: no part named, no wet room, a stale key, one draw where two were due, the flat shape not hidden. The four that were green before hold what must not change: the engine's kind itself, where the eyes stand, a draw that breaks, and a room with no built sheet to draw.
- The whole project also passes the type check (npx tsc --noEmit, rc 0).
- Existing lines of a test file changed or removed: none. No existing expect changes value.

## That no picture of main moves

- MEASURED by search on the base: no folder hands a built sheet. So the new branches of the four places are not reached by anything drawn today.
- MEASURED: the 21 old cases of tests/world/pool.test.ts pass unchanged, and they hold the stand-in path.
- By reading, not by a run: for a list of stand-ins alone the four places give what they gave. UNKNOWN by measurement on a page: I ran no test that builds the site or opens a page, and not the whole of npm test.

## What stays unknown or unlaid

- The page tests and the whole suite on this commit: not run, UNKNOWN. The engine's page test T5: not run by me, UNKNOWN.
- Not laid, by reading: src/world/inside.ts 351 gives the look's plain grey to stand-ins alone, so a built sheet's flat shape that is not hidden (a room with no surface to draw, the view of the light) keeps the drawer's own grey. src/world/index.ts 320 and 398 and src/world/outside.ts 768 read stand-ins alone: under the open sky a built sheet gets no water. The second is the outdoor waters' and not this try's.
- Whether a surface is drawn for a given built sheet with the eyes at a given place is still said nowhere in one function. That is step 2, and it waits for the deputy's word.
- The side passage: nothing here changes that no surface is drawn with the eyes in its own area.
- How any of it looks: UNKNOWN. Nothing was drawn.

## Disk (MEASURED)

12,159 MB free before npm ci; node_modules took 320 MB; 11,761 MB free after the runs. No run built the site.
