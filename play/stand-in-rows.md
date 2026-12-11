# The stand-in rows of parts/PARTS.json: what the page draws for each today (n3953)

Time: 11:28 PM MT, Dec 10, 2026 (read from the clock). By /root/tools_builder. By code and reading alone: no page,
no picture, nothing judged by eye. Main e7569ee2e670ed871ecd91fc4495ca86ad58d179 (batches 71 to 74 landed).

## The count: 29 and 27 (MEASURED)

- 29 rows have the state "stand-in". 2 of them carry the mark "ended" (rows 10 and 11 below, both of roots:
  "STAND-IN to the wall: Webs across the far end", ended by addendum 012, rule 7, commit 1dac84b).
- The register's own counts (parts/PARTS.json, "counts") read: stand-in 27, built 318, fallback 0, ended 2.
  It counts an ended row under "ended" and not under its state; its state word was left as it stood.
- So the 27 are the 29 less those two. Nothing is drawn for the two (MEASURED: in no list of roots' 9 states).

## What the 27 are today (MEASURED by the scratch, raw log 1)

| what the page is handed | rows | which |
|---|---|---|
| a MADE FILE (a .glb of the bake), flagged stand-in | 10 | 6, 9, 12, 14, 15, 16, 20, 21, 22, 28 |
| a flat SHEET OF WATER (stand-in shape, 4 corners) | 12 | 1 to 5, 7, 8, 13, 23, 24, 25, 26 |
| the same sheet, but only once the temple is down | 1 | 27 |
| a GREY BOX (stand-in shape) | 3 | 17, 18, 19 |
| lines of WORDS, drawn by the engine as letters | 1 | 29 |
| nothing | 0 | |

Read with it, each from the code:
- THE 10 MADE FILES already are a first built form. The file is drawn; the flag only repeats the row's word,
  and "No row's word is changed here: the word is the lead's" (src/scenes/flooded/made.ts, lines 35 to 41, the
  deputy's note n3641). By numbers they lack nothing I can name; what they lack is his word, or his eye.
- THE 13 SHEETS OF WATER are not drawn grey in the clean picture: the look draws a surface for a stand-in sheet
  as for a built one (src/world/water-drawn.ts; src/world/pool.ts, lines 1 to 4). MEASURED for the seven outdoor
  sheets: tests/world/water-drawn.test.ts 7 of 7 ("are seven sheets, each in the one sheet of the open swamp").
  NOT ASKED sheet by sheet for the six indoor ones (13, 23, 24, 25, 26, 27): UNKNOWN which of them a room's
  water holds. The contract has a built form for a sheet (src/core/draw.ts, BuiltWater, made by builtWaterOf
  from the sheet a scene has); MEASURED: no file under src but draw.ts itself calls builtWaterOf (raw log 3).
- THE 3 GREY BOXES are the only rows drawn as a grey shape.

## Owners (STATED, not mine to settle)

By folder: kit/PROGRESS.md, Dec 3, 2:35 AM MT: "landing to gate (scenes_near_builder, who also owns the files
directly under src/scenes/) and log run to escape (scenes_far_builder). Each folder keeps one owner."
src/hands is hands_builder's. Two things cross that line and are the deputy's to say:
- the surface of every water is code under src/world, the look's (look_builder; kit/PROGRESS.md names "the
  water's step 2" as look_builder's on Dec 9);
- the gate's made stone: the key units.gate.build.stone was granted to scenes_far_builder on Dec 4, 3:41 PM MT.

## The rows

Each: id | owner | what the page is handed today | what it lacks, in five words.
Sizes are metres; a file's size is its mesh's own extent. "near" and "far" are the two scenes builders.

1. landing.swamp-water-landing | near (surface: look) | water sheet 42 x 46, depth 1
   lacks: handed in as built sheet
2. boardwalk.swamp-water-boardwalk | near (surface: look) | water sheet 26 x 18, depth 1
   lacks: handed in as built sheet
3. crossing.swamp-water-crossing | near (surface: look) | water sheet 20 x 18.25, depth 1
   lacks: handed in as built sheet
4. causeway.swamp-water-causeway-left | near (surface: look) | water sheet 7.6 x 17.75, depth 1
   lacks: handed in as built sheet
5. causeway.swamp-water-causeway-right | near (surface: look) | water sheet 7.6 x 17.75, depth 1
   lacks: handed in as built sheet
6. causeway.bed-beside-the-causeway | near | MADE FILE public/models/causeway/bed-beside-the-causeway.bed.glb,
   9,392 triangles, 18 x 0.2 x 16, 2 materials (silt floor; fallen head stone), 262,568 bytes
   lacks: nothing by numbers; lead's word
7. gate.water-round-the-forecourt-left | near (surface: look) | water sheet 3.5 x 7.2, depth 0
   lacks: handed in as built sheet (its depth reads 0.00)
8. gate.water-round-the-forecourt-right | near (surface: look) | water sheet 3.5 x 7.2, depth 0
   lacks: handed in as built sheet (its depth reads 0.00)
9. gate.round-stone-door | near by folder; its stone's key far's | MADE FILE
   public/models/gate/stone/round-stone-door.glb, 8,064 triangles, 2.6 x 2.6 x 0.3, 1 material, 549,208 bytes
   lacks: nothing by numbers; lead's word
10. roots.stand-in-to-the-wall-webs-across-the-far-end-as-far-as-left-wall | far | NOTHING. ENDED (not of the 27)
   lacks: nothing: the part is ended
11. roots.stand-in-to-the-wall-webs-across-the-far-end-as-far-as-right-wall-lower | far | NOTHING. ENDED (not of
   the 27)
   lacks: nothing: the part is ended
12. flooded.wading-ledge-landing-at-the-foot-of-the-stair | far | MADE FILE
   public/models/flooded/wading-ledge-landing-at-the-foot-of-the-stair.glb, 910 triangles, 4.08 x 1.3 x 1.19,
   1 material (wet wall block stone), 55,980 bytes
   lacks: nothing by numbers; lead's word
13. flooded.water-of-the-flooded-room | far (surface: look) | water sheet 4.1 x 8.8, depth 0.02
   lacks: handed in as built sheet
14. flooded.sunken-head-pitted-on-its-side | far | MADE FILE
   public/models/flooded/sunken-head-pitted-on-its-side.glb, 10,440 triangles, 1.38 x 0.59 x 0.8, 2 materials
   (pitted head stone with lichen; fern), 465,268 bytes
   lacks: nothing by numbers; lead's word
15. flooded.sunken-plank | far | MADE FILE public/models/flooded/sunken-plank.glb, 162 triangles,
   1.5 x 0.06 x 0.3, 1 material (broken plank wood), 10,392 bytes: the fewest triangles of the ten
   lacks: nothing by numbers; lead's word
16. flooded.pale-roots-on-the-floor-under-the-water | far | MADE FILE
   public/models/flooded/pale-roots-on-the-floor-under-the-water.glb, 2,520 triangles, 0.8 x 0.09 x 2.5,
   1 material (pale root bark), 117,588 bytes
   lacks: nothing by numbers; lead's word
17. flooded.floor-joined-where-the-layout-lists-none-1 | far | GREY BOX 1.2 x 2.5 x 0.68 at 0, -1.25, -28.33
   lacks: a made file of stone
18. flooded.floor-joined-where-the-layout-lists-none-2 | far | GREY BOX 1.2 x 0.5 x 0.39 at 0, -2.25, -31.72
   lacks: a made file of stone
19. flooded.floor-joined-where-the-layout-lists-none-3 | far | GREY BOX 1.2 x 0.3 x 0.71 at 0, -2.35, -39.24
   lacks: a made file of stone
20. sideroom.side-passage-step-up-3 | far | MADE FILE public/models/sideroom/side-passage-step-up-3.glb,
   356 triangles, 0.3 x 0.89 x 0.99, 1 material (wet wall block stone), 19,160 bytes
   lacks: nothing by numbers; lead's word
21. sideroom.side-passage-step-up-4 | far | MADE FILE public/models/sideroom/side-passage-step-up-4.glb,
   18,964 triangles, 0.29 x 1.09 x 1, 1 material (wet wall block stone), 723,036 bytes
   lacks: nothing by numbers; lead's word
22. sideroom.side-passage-landing | far | MADE FILE public/models/sideroom/side-passage-landing.glb,
   4,138 triangles, 0.49 x 1.49 x 0.99, 1 material (wet wall block stone), 168,464 bytes
   lacks: nothing by numbers; lead's word
23. sideroom.water-in-the-side-passage | far (surface: look) | water sheet 2.05 x 1, depth 0.02
   lacks: handed in as built sheet
24. heart.water-at-the-foot-of-the-steps | far (surface: look) | water sheet 1.4 x 1.5, depth 0.02
   lacks: handed in as built sheet
25. heart.puddle-in-front-of-the-altar | far (surface: look) | water sheet 2.3 x 0.6, depth 0.02
   lacks: handed in as built sheet
26. escape.the-rising-water | far (surface: look) | water sheet 13.9 x 51.2 in 8 of the escape's 12 states,
   depth 1.3, 1.7 and 3 as it rises
   lacks: handed in as built sheet
27. escape.the-swamp-over-the-temple | far (surface: look) | NOTHING at the first tick of any of the 12 states;
   once the temple is down, a water sheet over each sunk room (src/scenes/escape/sinking.ts, swampOver;
   src/scenes/escape/sinking.test.ts 9 of 9)
   lacks: handed in as built sheet
28. escape.torrents-through-the-side-walls-of-the-hall | far | MADE FILE
   public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb, 157,504 triangles,
   5.4 x 2.99 x 3.84, 1 material (torrent water), 9,612,468 bytes, no move in the file (it has a _FLOW attribute)
   lacks: nothing by numbers; lead's word
29. hands.messages | hands | lines of WORDS (src/hands/draw.ts, line 125), which the engine draws as serif
   letters with a soft shadow (src/core/words.ts). BY READING: the scratch cannot ask the hands' drawing. The
   row says it is made by "staging in code"
   lacks: nothing by code; lead's word

## What this means for "a first built form each, checked by numbers" (my reading; the order is the deputy's)

- 3 rows need a thing made: the three grey boxes of the flooded room's joined floor (17, 18, 19; far).
- 13 rows are water: the form exists in the contract and is one call in the scene's own draw.ts for each sheet;
  the surface is already the look's. Whether that call may be made is a change of what a row says: the lead's.
- 10 rows already draw a made file, and 1 row already draws its words: no build is owed, only the row's word.
- 2 rows are ended and draw nothing.

## UNKNOWN

- How any of it looks: nothing was opened.
- Which indoor sheets (13, 23 to 27) the look draws as a room's water: not asked sheet by sheet.
- Whether a made file with few triangles (15: 162; 20: 356) reads as its thing.
- For 29, what the page is handed at each state: read from the code, not asked by the scratch.

## Raw

play/raw-stand-in-rows/: 1 the scratch's table (node ../play/standins-table.mjs, RC 0, 29 rows); 2
tests/world/water-drawn.test.ts RC 0, 7 of 7; 3 where builtWaterOf is called (rg, RC 0); 4
src/scenes/escape/sinking.test.ts RC 0, 9 of 9. The scratch and the run script lie beside them as .txt.
