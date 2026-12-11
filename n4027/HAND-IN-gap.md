# Hand-in: the round near end of the steering side at the round door's last gap (n4027)

Written 2:03 AM MT, Dec 11, 2026 (from the clock). By far (scenes_far_builder). Nothing here is called finished: a stand-in, his eye judges.

## The branch
- `agent/scenes-far-gap-round`, head 6b0963ac39ced65d58873a085890b89a8c756a81 = my commit bcfeb7935a56b33ceb1d98a6dfd1e0fa4bc321fe (made on main 297548b2a) + a merge of main 3be963e789e60591a30eec339371a38d32f0c140 (merged, never rebased; no clash).
- Against main 3be963e78: two files. `src/scenes/escape/system.ts` 51 lines in, 1 out (the one line out: `const shapes = steer ? [steer] : [];`, replaced by three). `src/scenes/escape/gap-angles.test.ts` new, 255 lines in, 0 out. No other file; no config number; nothing drawn; no row; no older test line changed. No bend of a kit sentence and no change to what an older test proves.

## What the walker gains (MEASURED by node, no page, no picture)
- A walker who faces the gap with a heading off straight no longer stands at the near corner of the side: the new cases (headings every 2.5 degrees on both sides of straight from three hall lines and three pocket lines; the hands' 5.5 degrees on the gap's own line; a head kept on a point beside the line) are red on main and green here.
- The hands' sweep (their script of agent/hands-report bce8d564a, records/n3999, run c1's settings: 5 degrees apart, -90 to +90, places 0.2 m apart on lines 1.2, 0.75 and 0.55 m inside, 20 s a walk, the world as it stands), before on 297548b2a and after with the mend:
  - through: 487 -> 508 of 999; stands 471 -> 464; still moving at 20 s 41 -> 27; a walk that came through before and does not now: 0; gained: 21.
  - within 45 degrees of straight: 271 -> 292 of 513; within 10 degrees: 82 -> 97 of 135.
  - by heading (plus = toward the door's side): -30 to 0, every 5: 27 of 27 before and after; +5: 1 -> 15 of 27; +10, +15, +20, +25, +30: 0 -> 1 of 27 each.
- The performer's whole take by keys (41,152 ticks, 77 of 77 acts, ends in `escape.away`, 0 set-backs): the six sums are the same before and after, byte for byte (`cmp`).

## What it does not mend (MEASURED, the same sweep)
- From the hall, a heading of 10 degrees or more toward the door's side: the walker meets the side's face and slides along it away from the gap, to its far end (he ends 1.4 to 2.3 m beside the gap's line), as before. The round end cannot reach him: he never comes to it.
- At +5 degrees, 12 of 27 are still on their way along the side's face at 20 s (from 1.2 m and more beside the line); UNKNOWN whether a longer walk brings them through.
- The slant of the side's face decides which way such a walker slides; it comes from the config and no config number was moved. The second way (turning the walk move) is the lead's.

## Runs (raw logs with WHO, HEAD, COMMAND, RC on agent/scenes-far-proof under n4027/)
| run | head | what | RC | result |
|---|---|---|---|---|
| angles-red | 297548b2a (main) | src/scenes/escape/gap-angles.test.ts | 1 | 4 of 5 red, as meant: facing the gap; the hands' 5.5 degrees; what is handed past the end; the broken copies (no round on main). Green: straight at the door |
| cone-before | 297548b2a | the hands' sweep | 0 | 487 of 999 through |
| sums-before | 297548b2a | the whole take's sums (scratch) | 0 | six sums |
| tsc-after | 297548b2a + the mend | npx tsc --noEmit -p . | 0 | |
| angles-green | 297548b2a + the mend | gap-angles.test.ts | 0 | 5 of 5 |
| gaptest-after | 297548b2a + the mend | src/scenes/escape/gap.test.ts | 0 | 8 of 8, term 1 among them |
| walk-after | 297548b2a + the mend | src/walk/person.test.ts, src/walk/escapelists.test.ts | 0 | 19 of 19 (8 and 11) |
| sums-after | 297548b2a + the mend | the whole take's sums | 0 | the same six |
| cone-after | 297548b2a + the mend | the hands' sweep | 0 | 508 of 999 through |
| parts-check | 297548b2a + the mend | node tools/parts.mjs --check | 0 | |
| tsc-merged | 6b0963ac3 | npx tsc --noEmit -p . | 0 | |
| parts-merged | 6b0963ac3 | node tools/parts.mjs --check | 0 | 26 stand-in, 320 built |
| merged-gap | 6b0963ac3 | gap-angles.test.ts, gap.test.ts, tests/hands/route-hands.test.ts | 0 | 25 of 25 (5, 8, 12) |
| parts-run | 6b0963ac3 | npm run parts | 0 | parts/PARTS.json unchanged |

"297548b2a + the mend" = the tree of commit bcfeb7935 before it was committed (the log's status line shows `M src/scenes/escape/system.ts`).

## Test files
- New: src/scenes/escape/gap-angles.test.ts (node, about 35 s here).
- Run and green: src/scenes/escape/gap.test.ts, src/walk/person.test.ts, src/walk/escapelists.test.ts, tests/hands/route-hands.test.ts.
- tests/core/page.test.mjs runs beside this (the page loads src/scenes/escape/system.ts). It has never been run on my machine and I did not run it.
- Scratch, never committed: the hands' sweep (laid as tests/hands/zz-gap-cone.test.mjs for each run and moved out), the sums (tests/zz-n3848-sums.test.ts).

## The line I would add to Decisions (my wording)
The steering side at the round door's last gap (a stand-in; `units.escape.build.gapSteerInM` unchanged): to a walker at its near end or past it the escape hands that end as a round within the side's own depth, asked first, and the side ended at the round's middle behind it; short of the end, the side alone as before (`gapSteerEnd`, src/scenes/escape/system.ts; cases src/scenes/escape/gap-angles.test.ts). Not mended by it: a heading of 10 degrees or more toward the door's side slides along the side away from the gap.

## Why the row gate.round-stone-door still reads stand-in
By ruling, not by measure. n3317: the row "STAYS stand-in" and moves when "the disc in the hole is drawn from the built disc's file in place of the flagged cylinder (or stands as a row of its own), has come to main through the gate with a same-pixels proof for the states where the slot holds no disc, and a pair at a state with the disc in the hole shows no flagged pixel." MEASURED on main 3be963e78 by reading src/scenes/gate/draw.ts: the disc in the hole is drawn from the hewn disc's file (lines 65 to 69; the flagged cylinder only where no such file is, 70 to 74) and the door from its made file (line 89). That draw of the disc landed on main as c86fd78e6 (Dec 9). UNKNOWN: whether the lead took that landing's same-pixels proof and its pair as met; I can show neither from here, and I draw no pair now (every draw stopped, n3776 and n3800). No word since n3317 has moved the row, and n3776: "rows stay stand-in; mark nothing built or complete." (Correction of the first copy of this file on the proof branch, which said the proof and the pair were not made: that was not measured.) The row is src/scenes/gate/parts.json line 314; I change no word of it without the lead's.

## The reading test beside landings
read16 on main 297548b2a906206b61958b63f0f67f7f2c6529ac: RC 0 (logs out/work/n3800/read16.*). Main is now 3be963e78; read17 follows this mail.
