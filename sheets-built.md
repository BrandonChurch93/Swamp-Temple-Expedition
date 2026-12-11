# The six indoor sheets of water: which a room's water holds today, and what the built form would get (notes n3970 and n3974 of Dec 10, 2026)

Written by look_builder at 11:52 PM MT, Dec 10, 2026 (the clock). By code alone. Nothing under src was written, no value was moved, nothing was committed on any working branch. Two readings of the page were made (n3974 allows one each): each frame's bytes were read to numbers in the driver's memory and dropped; no frame was written to disk, opened or shared.

## The orders, in their words (the helper)

- n3970: "for the six indoor sheets (flooded.water-of-the-flooded-room, sideroom.water-in-the-side-passage, heart's two, escape.the-rising-water, escape.the-swamp-over-the-temple) say which a room's water of src/world holds today and what src/world/index.ts line 357 would do with each once it comes as a built sheet. Numbers in a file; write nothing under src."
- n3974: "(1) sideroom.water-in-the-side-passage has NO SURFACE while the eyes stand in the side room itself (49 lists); (2) heart.water-at-the-foot-of-the-steps is the water of a room in no list: NO SURFACE in all 427 indoor lists. Say for each, by code and by one reading of the page each if code does not settle it, whether a visitor standing there is shown no water at all where the layout has a sheet; and whose it is to mend (src/world, or the scene's). A sheet that is never drawn is a build item ahead of any test: name the smallest mend, write nothing before my word."

## The short answer

- Both sheets of n3974 ARE drawn and ARE in sight (MEASURED on the page). Neither is drawn as water: each is the drawer's flat stand-in sheet in a plain tone. No mirror, no ripple, no murk under it, no light thrown from it. So a visitor is shown a sheet where the layout has one, and nothing of the look's water on it.
- Both are mine to mend, in src/world. The scenes hand both sheets in as the layout and the walk have them (the walk has water at -1.2 at both); I found nothing to mend in a scene.
- The built form today takes a room's water AWAY: no function of a room's water reads a built sheet. For the flooded room's water, the heart's puddle and the rising water, handing in the built form would leave the room dry to the look. For the swamp over the temple it changes nothing (the open water takes it, as today).

## How it was read

- Code: main `e7569ee2e`; src/world there is as on `agent/look-lamp` `d953d8e55` but for the lamp's change in index.ts (20 lines added, 2 taken out), which touches no water. The tools group's lists (`agent/tools-report` `7f60bd4ae`, play/stand-in-rows.md, 744 lists along the whole take) were read first and are not measured again: where a line below says "the take", it is STATED from that file.
- Node, five scratch cases under tests/world (untracked, moved out after the run; kept beside this paper as .txt): RC 0, 5 files, 5 cases, 5.4 s. Raw log: `sheets-built-raw.log`.
- The sheets were taken from the scenes' own drawings at rest (flooded, sideroom, heart, roots: `drawing.draw`), the rising water from the escape's `risingOf` at each of its states as it stands and 1.1 m up (31 pictures), the swamp over the temple from `swampOver` at 0.5 m and 3 m down. Each was put to `wetRoomOf`, `roomSheetsOf`, `sheetInPlan`, `sheetReachesPlan` (src/world/pool.ts), `waterDrawnOf`, `surfaceOf` (src/world/water-drawn.ts) and `hidesBuiltWater` (src/world/index.ts), once as it is and once through the contract's `builtWaterOf`.
- Page: the site of `d953d8e55` in shared memory, capture, world, rough, 480 x 270 (129,600 pixels), Chromium headless shell 159.0.8154.6 by software, one page at a time, beside no counted run. One frame (tick 10) drawn three ways: clean, the drawer's view "water" (water sheets in their mark, all else one dim grey) and its view "ids" (each part in a tint of its own). Driver `sheets.mjs`, plan `sheets-page-plan.json`, numbers `sheets-page.json`, raw log `sheets-page-raw.log`.

## The rooms' boxes the look reads (MEASURED from world/layout.json through `areasOf`)

| area | water line | bed | floor | box x | box y | box z |
|---|---|---|---|---|---|---|
| 5 log run | none | none | 0 | -1.85..1.85 | -0.3..3.7 | -13..-1 |
| 6 hall of roots | none | none | 0 | -3.3..3.3 | -0.3..6.9 | -28..-13 |
| 7 flooded room | -1.2 | -2.2 | -2.2 | -2.65..2.65 | -2.5..3.4 | -39.5..-28.6 |
| 7a side room | none | none | -1 | -8.3..-2.65 | -2.5..1.7 | -39.45..-35.45 |
| 8 heart | none | none | -1 | -5.6..5.6 | -2.5..22 | -52.2..-39.5 |
| 9 the escape | none | none | none | -18..24 | -2.5..22 | -52.2..72 |

The rule of src/world/pool.ts (STATED from its own words, MEASURED below): a room has ONE water, at one height. A sheet makes a room wet where it lies whole in the room's plan (or over the whole of it), within the box's heights, and has come over the room's floor; of such sheets the highest is the room's water. A sheet at that same height that only reaches into the plan is one water with it. The small length is 0.12 m (`water.mirrorKeepUnderM`).

## Today: which a room's water holds each sheet (MEASURED; all six are stand-in sheets today)

| sheet | top y | plan | held today by |
|---|---|---|---|
| flooded.water-of-the-flooded-room | -1.2 | x -2.05..2.05, z -38.9..-30.1 | area 7's water, at the room's own line (-1.2, bed -2.2), while the eyes stand in area 7 |
| sideroom.water-in-the-side-passage | -1.2 | x -4.1..-2.05, z -37.2..-36.2 | area 7's water (it reaches 0.6 m into area 7 at the room's height: one water with it, 4 triangles together) while the eyes stand in area 7. By NO room's water while the eyes stand in area 7a |
| heart.water-at-the-foot-of-the-steps | -1.2 | x -0.7..0.7, z -41..-39.5 | NO room's water, wherever the eyes stand |
| heart.puddle-in-front-of-the-altar | -0.99 | x -1.1..1.2, z -44.2..-43.6 | area 8's water (-0.99, bed -1) while the eyes stand in area 8 |
| escape.the-rising-water | -1.2 rising | one sheet x -8.3..5.6, z -52.2..-1 | the water of each room it has come over the floor of: at -1.2 area 7; at -0.8 and -0.1 areas 7, 7a, 8; at 0.3, 0.5 and 1.6 areas 5, 6, 7, 7a, 8 (2 triangles each) |
| escape.the-swamp-over-the-temple | -1.2 | 5 pieces (logrun, roots, flooded, sideroom, heart), each its room's plan | no room's water in the take: the eyes are outside by then and each piece goes to the open water (STATED, the tools' file; my node read agrees for eyes on the forecourt, the causeway and the landing) |

Seen from another room, a sheet has no surface of the look at all: the look lays the water of the room the eyes stand in and of no other (the take: the flooded room's water has NO SURFACE from the log run, the hall of roots, the side room and the heart).

## As a built sheet: what index.ts lines 357 and 358 would do (MEASURED by node, each sheet through `builtWaterOf`)

What the code does, in three lines:

- Line 357 gathers the picture's built sheets; line 358 asks `waterDrawnOf` for them WITHOUT the parts of the room's water. With the eyes in a room every built sheet then comes back with `by: null`, "the eyes stand in a room whose water does not hold it".
- `roomSheetsOf` and `wetRoomOf` (pool.ts lines 97 and 121) take a thing only where it `is === 'standin'`, and `RoomWater.set` (line 508) takes its sheets through them. A built sheet makes no room wet and is held by none.
- The drawer's flat shape of a built sheet is hidden only in the outdoor branch (index.ts line 441) and only where a way of drawing was found. Indoors it stays in the group as the drawer made it.

| sheet, built | the eyes in its room | the room's water then | the eyes outside |
|---|---|---|---|
| flooded.water-of-the-flooded-room | by null; hook `surfaceOf` false; flat shape not hidden | area 7 DRY to the look: no mirror, no ripple, no murk under the top, no thrown light | "the open water", as the stand-in sheet today (STATED for the stand-in, the tools' file; the function asks the same of a built sheet) |
| sideroom.water-in-the-side-passage | by null; false; not hidden | area 7 keeps its water only if the flooded room's sheet stays a stand-in | "the open water", the same way |
| heart.water-at-the-foot-of-the-steps | by null; false; not hidden | no change: area 8 stays wet by the puddle | "the open water", the same way |
| heart.puddle-in-front-of-the-altar | by null; false; not hidden | area 8 DRY to the look | "its own triangles", the same way |
| escape.the-rising-water | by null; false; not hidden, at every height read (-1.2 to 1.6) | areas 5, 6, 7, 7a, 8 DRY to the look through the whole escape; a head under the water gets no murk | "the open water" at -1.2, "its own triangles" at any other height; flat shape hidden |
| escape.the-swamp-over-the-temple (each of 5 pieces, 0.5 m and 3 m down) | by null (not in the take) | - | "the open water" from the forecourt, the causeway and the landing; flat shape hidden: as today |

So, today: the built form is harmless for the swamp over the temple, gains nothing for the side passage and the foot of the steps, and takes the look's water out of the room for the flooded room's water, the puddle and the rising water.

The smallest mend that lets the built form in (mine, src/world, NOT started): the three places of pool.ts read a built sheet as they read a stand-in sheet; line 358 hands `waterDrawnOf` the parts of the room's water; `RoomWater` hides the built sheet's flat shape as it hides a stand-in's. It adds cases; whether it leaves every old case as it is: UNKNOWN until run.

## The two sheets of n3974

### 1. sideroom.water-in-the-side-passage, the eyes in the side room

- CAUSE, MEASURED by node. The sheet (x -4.1..-2.05, z -37.2..-36.2, top -1.2) lies across the wall between the two rooms at x -2.65: 0.6 m of it in area 7's plan, 1.45 m in area 7a's. It lies whole in neither, so it makes no room wet ("it lies over a part of the plan alone"). In area 7 the room's own sheet stands at that height and the passage's sheet joins it. In area 7a nothing else stands, so the room is dry and the sheet has no surface. A second cause would stop it even if it lay whole in 7a: its top (-1.2) is 0.2 m under the floor the layout gives the side room (-1).
- IS IT SHOWN, MEASURED on the page (preset `sideroom`, at `sideroom.cell`, head at -4.7, 0.45, -36.7, turned to the sheet's middle and 40 degrees down; the page's own state agrees with node). In the view "water" 40,351 pixels (31.14%) wear the water's mark. By the view "ids" they are two parts: 28,236 pixels (21.8% of the frame) are the side passage's sheet (162,150,185: its tint 189,176,215 times 0.857), 12,115 pixels (9.3%) are the flooded room's water through the doorway (90,120,199: 105,140,232 times 0.857).
- WHAT THE CLEAN FRAME HOLDS THERE, MEASURED. The passage's 28,236 pixels: mean 95.9 / 76.5 / 54.8, light from 52.1 to 101.6 (median 79.7), 210 colours: a plain surface under the lantern. The flooded room's 12,115 pixels: mean 53.3 / 47.2 / 37.8, light 44.3 to 53.8, 55 colours. The rest of the frame: mean 33.9 / 27.7 / 16.5.
- BY CODE: indoors the look draws the drawer's own group; a stand-in sheet the room's water does not hold stays in it, shown, and `inside.lightStandIns` lays on it the one plain grey of a stand-in (index.ts, the inside branch; src/world/inside.ts). So what is in sight is a sheet in a stand-in's grey.

### 2. heart.water-at-the-foot-of-the-steps

- CAUSE, MEASURED by node. The sheet (x -0.7..0.7, z -41..-39.5, top -1.2) lies whole in the heart's plan. Alone it makes the room not wet: "its top -1.2 is not over the bed taken for it, -1" (the heart's floor of the layout is -1; the water has not come over it). And the room has one water, the highest: the puddle at -0.99, 0.21 m higher, more than the small length of 0.12, so the foot's sheet is at another height and is not the room's. It does not reach into area 7's plan either (its edge meets the wall at z -39.5), so the flooded room's water does not take it. Hence no surface in any list.
- IS IT SHOWN, MEASURED on the page (preset `heart`, at `heart.chamber`, head at 0, -0.35, -39.5, 45 degrees down; the walker's feet stand at -2 there, in the sheet's own plan). In the view "water" 79,185 pixels (61.1% of the frame) wear the water's mark; by "ids" all are this one part (192,168,98: its tint 224,196,115 times 0.857).
- WHAT THE CLEAN FRAME HOLDS THERE, MEASURED: mean 47.5 / 43.3 / 35.5, light from 43.3 to 44.3, 4 colours in 79,185 pixels: one flat tone over three fifths of the frame. The rest of the frame: mean 93.4 / 76.0 / 55.7.
- The layout says the same of this water (STATED, world/layout.json, area 8, `water_note`): "The chamber is dry. The foot of the steps up from the flooded room stands in its water (y -1.2)."
- This is the same stand, 10 ticks on and looking down, as the heart's stand of `lamp-murals.md` (39.1 / 34.1 / 36.0% at tick 0, the darkest frame read). At that stand, the head looking straight ahead, this sheet holds no pixel of the frame (`heart-stand.md`): it plays no part in that stand's numbers.

### Whose, and the smallest mend (named only; nothing written)

- Whose: src/world, mine. The cause is the rule of pool.ts (one water to a room, of sheets that lie whole in its plan and over its floor) met by two sheets the layout lays lower than their rooms' floors at a doorway. No scene hands in anything wrong that I found.
- MEND A, the smallest that plays: indoors, every stand-in sheet of water that the room's water does not hold wears a plain water tone of the look for the sample (the room water's own colour from numbers config/look.json already has; no mirror), in place of the stand-in's grey. One function in src/world and one call in the inside branch of index.ts; one new case file. No new key. No old case edited, and `wetRoomOf` and `roomSheetsOf` stay as they are, so tests/world/pool.test.ts proves what it proves today. It covers both sheets, the flooded room's water seen from the side room and the heart, and every indoor "NO SURFACE" row of the tools' list. It touches a pass of src/world, so it waits for the word in any case.
- MEND B, truer and dearer: let a sheet that only reaches in make a dry room wet (the side room), and let a room hold water at two heights (the heart). It changes what tests/world/pool.test.ts proves (its lines 110 and 131: water not over the floor is no water of the room; a sheet that only reaches in makes no room wet), so it is the lead's ruling; a second height is a second mirror, the room drawn once more for each sample. I do not ask for it first.

## UNKNOWN, and what was not done

- How any of it looks: nothing was opened; the frames were read to numbers and dropped.
- What the factor 0.857 in the view "ids" is (the same for all three sheets); the parts were told by it and by the tints of `colourOfName`.
- Why the foot's sheet holds 4 colours where the passage's holds 210 under the same code: not sought.
- The swamp over the temple with the eyes in a room that has gone down: not in the take, not read on the page. By node, a piece makes area 7 wet at -1.2 while the other pieces of the same part lie outside it, so the part is not the room's whole and `RoomWater.set` would say no: named, not followed.
- In `sheets-built.txt` the lines "ROOM 9 ... the eyes in the room" were asked with the eyes at the middle of area 9's box (3, 9.75, 9.9), which the look takes as area 3, outside: read them as "the eyes outside". A place in area 9 alone (15, 1.6, -20) is in `sheets-swamp.txt`.
- `sheets-built.txt` holds the rising water only: its first way of gathering the standing sheets gave none of the four indoor units (it threw there and was caught); `sheets-rooms.txt` has them from the scenes' own drawings.

## Files beside this paper

- `sheets-built-raw.log` (WHO, HEAD, COMMAND, RC of the node run), `sheets-built.txt`, `sheets-rooms.txt`, `sheets-cover.txt`, `sheets-swamp.txt`, `sheets-page-places.txt`: what the cases wrote.
- `sheets-built.test.ts.txt`, `sheets-rooms.test.ts.txt`, `sheets-cover.test.ts.txt`, `sheets-swamp.test.ts.txt`, `sheets-page-places.test.ts.txt`: the scratch cases as they ran.
- `sheets.mjs`, `sheets-page-plan.json`, `sheets-page.json`, `sheets-page-raw.log`: the two readings of the page.
