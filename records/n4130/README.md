# n4130: three first-pass takes by their scripts: step up 4, the flooded ledge's landing, the round door

Written by far (the agent scenes_far_builder) at 7:57 AM MT, Dec 11, 2026, on the deputy's notes n4118, n4126 (c), n4130, n4135 and n4137. First passes: nobody has looked at any of them; no picture was made or opened; no row is called complete. Every number below is MEASURED from the runs' logs (agent/scenes-far-proof 5896948f4, n4130/) unless it says otherwise.

## The branch

agent/scenes-far-takes 9c8807cda, with main 8fe9fadfb merged in. Against main: 17 files (six .glb, their six tables, three rows of three parts.json, the register, and gate.test.ts).

| Row | Commit | Script (agent/scenes-far-bake) | What changed in shape |
|---|---|---|---|
| sideroom.side-passage-step-up-4 | 6d6cb942a | 65d843e23, pipeline/blender/sideroom/step-up-4.sh | An edge of each of its two stones is broken away (`brokenShare01` 1.0 in a row of its own). Film 741,052 bytes, 19,456 triangles (was 723,036 bytes); rough 48,796 bytes, 1,036 triangles. |
| flooded.wading-ledge-landing-at-the-foot-of-the-stair | 11aebdee9 | 81aca86e2, pipeline/blender/flooded/ledge-landing.sh | Four of its nine flags lie cracked in two (blocks 13, was 9). Film 72,032 bytes, 1,154 triangles (was 55,980 bytes, 910); rough 58,384 bytes, 870 triangles. |
| gate.round-stone-door | 42db84ef8 | 30c3179b4, pipeline/blender/gate/round-door.sh | More of the rim's front edge is knocked off (`rimChips`: from01 0.25 to 0.1, inM 0.07 to 0.1, deepM 0.09 to 0.12). 8,064 triangles as before; film 549,928 bytes, rough 549,924; 332 points further than 0.0005 m from every point of main's file, the furthest 0.027 m; the table's volume 1.3701 m3 (was 1.3729). |

The recipes: STEP-UP-4.md, LEDGE-LANDING.md and ROUND-DOOR.md beside the scripts on the bake branch (head 69e9f526b).

## What was held, by code

- Each runner, with the take's numbers left as they stood, writes main's bytes again (runs step4a, ledge-a, door-a): the script and its inputs are the ones main's files were made by.
- Each take against its box of world/layout.json: step up 4 at most 0.002 m out of its box, as main's file; the ledge inside its box; the door inside its cylinder (greatest radius 1.3000 m, z from -0.3000 to 0.0000). No node is posed; the materials are as before.
- The register by `npm run parts` alone; the unedited check (`node tools/parts.mjs --check`) reads `passes` for each of the three rows. After the three: 6 stand-in, 340 built on the branch before main's merge.
- tsc RC 0 after each take. Cases after each take: 41 of 41, 54 of 54, 36 of 36.
- The quick list whole on 9c8807cda (run quick-t1, 7:51:15 to 7:56:08 AM MT, RC 0): 298 files, 2,888 passed, 1 expected fail, 2 skipped. In it: sideroom made 9 of 9, sideroom 11 of 11, flooded made 10 of 10, flooded 24 of 24, gate 15 of 15, gate stone 10 of 10, gate models 8 of 8, gate vines 4 of 4, checks-parts 11 of 11.
- NOT run: tests/core/page.test.mjs, the slow guard of what the page loads. Whether my machine can run it is UNKNOWN.

## The walk's ground

No floor and no solid of the walk's ground moves in any of the three: each is drawn only; the walk reads the layout's boxes and the door's cylinder as before. src/scenes/causeway/sample/head.test.ts is not touched.

## Lines outside my folders, and the one test line

- src/scenes/gate/gate.test.ts lines 39 and 40 (2 in, 2 out), by the lead's term 5 in n4126: the round door leaves the waiting set, which is empty now; the comment says the look the lead's note n2940 names for the door is put off to the quality pass by lead-0630 and n4126: owed, not waived. Near's test batch (main, batch 123) keeps the case alive with a specimen where no row waits.
- public/models/gate/stone/models.json and rough/models.json, near's tables, lines 2056, 2057 and 2480 of each (3 in, 3 out): the door's bytes and sha256, and `stone.roundDoor.volumeM3`.
- No other test file is touched.

## The reading test beside landings

read24 on main d12e29ab7 (7:29:02 to 7:37:26 AM MT) and read25 on main aa8587490 (7:42:56 to 7:51:07 AM MT): RC 0, 1 of 1. Main 8fe9fadfb differs from aa8587490 by kit/PROGRESS.md and tests/world/flying-water.test.ts alone; its own run follows.
