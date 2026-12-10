# The two room waters, step 0: what stands, what is missing, and whether the try can reach built

By the room waters' builder, for the deputy. Written 10:02 PM MT, Dec 9, 2026. Paper only: no code changed, nothing drawn, no picture opened, no site built, no test run, no `npm ci`.
MEASURED = I read the file or ran the sum myself, on main 8b2bb151c. STATED = someone told me. UNKNOWN = neither.

## Judgement, plainly

Within the bounds as written, this try cannot reach an honest `built` for either row. It can reach "every line of the method's Water section stands in code for a room and is held by a test". That is not the same thing, for the four reasons under "Why not". The side passage's row stands worst of the two.

## What stands on main (MEASURED by reading)

1. Both rows read `stand-in`, `madeOf.by: "stand-in"`. All 11 rows of `parts/PARTS.json` under the heading Water read stand-in; no row on main is made by code.
2. `src/scenes/flooded/draw.ts` and `src/scenes/sideroom/draw.ts` hand the water as a grey sheet: a `StandIn` whose shape is of kind `water`.
3. `src/world/pool.ts` (636 lines) draws a room's water in the sheet's place. Of the method's lines it has: one surface for the room (`RoomWater`, 386); the room turned over at the water's line and drawn into a mirror (528-583), at every tier, mixed in by the angle of the eye; small ripples by the time of the sample; the V of a wake (`setWakes`); the view from under, with the window overhead and the murk round it (`beginUnder`, 590); the wet band above the line (`src/world/surfaces.ts`); the waterline by the depth test, for each pixel.
4. With the eyes in the side passage's own area (7a), no surface is drawn at all, for either sheet. The sheet runs x -4.10 to -2.05, the area's box ends at x -2.65, and `sheetInPlan` allows 0.12 m (`water.mirrorKeepUnderM`); so `wetRoomOf` (113-123) gives nothing. The passage's water wears the look only when the eyes stand in the flooded room (`sheetReachesPlan`). MEASURED by the sum on `world/layout.json`; the function itself not run. The layout gives 7a no water line of its own and says the passage's low end stands in the flooded room's water.

## What the method asks that is not there (kit/03-METHOD.md, Water, lines 202-207), line by line

| | The method's words | In a room on main |
|---|---|---|
| a | "Ripple normals as a function of the tick and the seed" | The time alone. The word seed stands 0 times in pool.ts. |
| b | "Duckweed, scum and floating leaves ride the surface and part where something passes" | None in a room: 0 lines in pool.ts. Outside only. The sheet of area 7 asks for floating green leaves that part. |
| c | "rings ... from the walker's body, the hands, thrown stones, cut pieces that fall" | None; pool.ts says so itself (lines 12-14). `src/world/index.ts` 330 hands the rings to the outside only. The unit sheet has stones thrown in area 7. |
| d | "darkens and browns with the length of the path through it, so shallow steps show and the middle is black" | One depth for the whole room (line 573: water line less `bed_y`, 1.0 m), slanted by the eye's angle. The deep pool's floor lies 2.0 m down and is drawn no darker for it. |
| e | "silt and bubbles drift" under the surface | The murk is in the air's pass. The word bubble stands 0 times under src/world/. |
| f | "ripples or scum sit at every waterline the walker comes close to" (from the planning test) | None in a room. |
| g | "The `water` diagnostic view shows the surface, the depth and the rings" | The view reads the stand-in sheet (`src/core/standins.ts`); no rings to show. |

Not counted against these two rows: the fish, the sunken heads and the gold (rows of their own); the net of light on the roof and the glint (pool.ts names them; the Water section does not ask them).

## What rests on lines that are not on main (MEASURED by `git show`; read, nothing merged, nothing cut from them)

- The engine's kind for a built sheet (`BuiltWater`, `builtWaterOf`, `waterSheetsOf`, `LookHook.surfaceOf`): `agent/core-built-water` d60704efb, 19 commits ahead of main and 0 behind. Its page test T5 (`agent/core-built-water-t5` f21780c72) is written and, by its own paper, not run: green is UNKNOWN. It asks two site builds of about 500 MB each (STATED). Free disk here 12,162 MB (MEASURED 9:58 PM).
- The tools' checks: `agent/tools-water-cases` 13b4ddf82 (a row's word against the kind drawn, in `tests/scenes/checks.ts`), `agent/tools-parts-verdict` 51c7abfbd, `agent/tools-parts-planned` 2087eeb1e. The two far folders do not use that helper: their tests use `src/scenes/logrun/checks.ts`, whose `drawnFaults` and `partsFaults` count stand-ins only, so a water handed as built reads "drawn 0 times".
- The look's lines that must read a built sheet, by the engine's plan (`agent/core-state-report`, plan-built-water.md) and by my own reading: pool.ts 93, 117, 504, 607-608; `src/world/outside.ts` 768; `src/world/inside.ts` 351; `src/world/index.ts` 320, 398; and one plain function that says whether a surface is drawn for a built sheet. None is written. The turn cut at 9:12 PM was on this same matter, as one large step.
- The lead's terms before a first water row turns on main (STATED in that plan, 7:27 and 8:32 PM): T5 green once; three tests by code (the surface is in the pass, the ripple moves with the tick, the mix moves with the angle); a check that fails for a built sheet no surface is drawn for; a check that fails for a built sheet handed to a picture whose eyes stand outside the sheet's own part of the world. The tools' text of 9:26 PM (`agent/tools-report`, water/eyes-outside-text.txt) says that under one reading of the last term every built sheet fails as the folders stand, and under the other the side passage's sheet fails with the eyes in the flooded room. Its calls E1 to E7 wait for the lead; whether they are ruled is UNKNOWN to me.

## Why not

1. Lines a to f are new look, and this try may not look. Each can be written as a plain function with its twin in the shader and held by a test of the function. No test of mine can say that the ring, the leaves or the black middle look like water, or that nothing pops or bands; the method's own test for water is stills and a clip, judged by eye. I would be asking for `built` on a look nobody has seen.
2. The side passage's row cannot pass as the terms stand. Its water is drawn only for eyes that stand outside its own area (point 4), which is the very case the lead's last term fails; and with the eyes in its own area nothing is drawn. Step 3 below mends the second half. The first half needs a ruling, not code.
3. The ground is not on main. I may cut only from main or a head you name. Without the engine's kind there is no built sheet to hand, and a kind of my own beside the engine's would be a second one for the same thing. Until it is there I cannot start step 1.
4. The far folders' own checks ask for stand-ins. A turn of either row moves lines in `src/scenes/logrun/checks.ts`, a file of another folder that many folders' tests call.

What would change this judgement: a head named in writing that holds the engine's kind; the calls E1 to E7 ruled; leave to move the lines named under step 9; and a look at the result by someone, on pictures the deputy names, before any row turns. The last is not mine to do.

## Steps, if the deputy wants any (each small, one commit, pushed, mailed; none turns a row)

pool.ts draws its look over the stand-in sheet today. So a new line of look either acts for a built sheet alone, and then needs the engine's kind, or it moves the pictures of main at once, unseen. I would not do the second. So no step below can be cut from main as it stands: all ten wait for a head with the engine's kind. No number of `config/look.json` changes; a room uses the numbers the outside has (`ring*`, `weed*`, `leaf*`, `scum*`), which nobody has seen under a roof. Each test is written first and seen red, then green.

| | Step | Files | Test (red before, green after) | Existing test lines moved |
|---|---|---|---|---|
| 1 | The room's readers read a built sheet | pool.ts 93, 117, 504, 607-608; outside.ts 768 | tests/world/pool.test.ts: the cases at 52, 76 and 496 again with a built sheet | none; cases added |
| 2 | One function: is a surface drawn for this sheet, with the eyes here | new file under src/world/; index.ts | its own test: flooded sheet, eyes in 7, yes; eyes in a dry room, no | none |
| 3 | The passage's built sheet is found with the eyes in 7a | pool.ts (`wetRoomOf`, a case for a sheet that lies partly in the plan) | pool.test.ts: 7a from `world/layout.json` gives a wet room at -1.2 | pool.ts 30-34 says in words that such a sheet "is not this room's": a choice of the look that this step turns. Lines of the case at 76 named before if they move |
| 4 | Rings on a room's water (c) | pool.ts; index.ts 330 | a ring's height at a place and a tick as a function, and the shader's twin | none |
| 5 | The seed in the ripples (a) | pool.ts; index.ts | two seeds differ; one seed and one tick give the same twice | pool.test.ts 278 and 340 hold with the seed main implies; named before if not |
| 6 | The depth for each pixel (d) | pool.ts | over the deep pool less comes through than over a ledge; a ledge as now | pool.test.ts 174 and 752: named before if they move |
| 7 | Leaves, duckweed and scum that part (b, f) | pool.ts | the cover as a function: by the seed, 0 inside a wake, more at a waterline | none |
| 8 | Bubbles and drifting silt under the surface (e) | pool.ts (not air.ts: the air is out of bounds) | a function of the tick and the seed | none |
| 9 | The two folders hand the built sheet | both draw.ts; `src/scenes/logrun/checks.ts` 40-74, 151 | a row that reads stand-in with a built sheet drawn fails, and the other way round | flooded.test.ts 318, 341-343 for certain (they pick the sheet by `is === 'standin'`). By how checks.ts is changed, also 44, 45, 49-51, 66, 67, 69, 112, 167 and sideroom.test.ts 30, 34, 35, 52, 53, 55, 85, 93 (the lines that call `drawnFaults` and `partsFaults`). Each with before and after, before it moves |
| 10 | The rows turn | both parts.json; parts/PARTS.json | the register's checks | only on the lead's word |

Steps 4 to 8 are the look nobody sees (reason 1). Step 8 may not fit in pool.ts alone. T5 and the diagnostic view (g) are the engine's.

## What I recommend

End the try here with both rows as stand-ins, and say so. If the lead wants ground laid for a later try that may look, the order is: the engine's kind on main first (not mine), then steps 1 and 2, which are small, held by code, move no picture of main and claim nothing of the look. I wait for your word and start nothing.
