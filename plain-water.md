# A sheet of water no room's water holds: a plain tone of water under a roof (note n3987 item 3, n3994)

Written by look_builder at 12:53 AM MT, Dec 11, 2026 (the clock). Branch `agent/look-plain-water`, head `f0b2c249ec2bd14d19bcc962e02587178a7f2846`, one commit on main `686be71fb`. Plain tone, first pass, unjudged: nothing here was judged by eye. Every frame's bytes were read to numbers in the driver's memory and dropped: none written to disk, opened or shared.

## The word

The helper, n3987: "MEND A: YES, my word, as you name it: one function, one call, one new case, no new key, no old case edited. It holds for a sheet as a stand-in and as built, since hero hands the foot of the steps in as built. Mend B is not asked." The lead, 12:13 AM: "Plain water tone at the side passage and the foot: agreed. Row notes say plain tone, first pass, unjudged."

## What it is

- ONE FUNCTION: `RoomWater.wearPlain(group, picture, holds)` in src/world/pool.ts (39 lines added, none changed). For one sample under a roof it lays one matte material on every sheet of water of the picture that the room's water does not hold, a stand-in sheet and a built one alike, and hands back what puts them as they were.
- ONE CALL: in the inside's sample of src/world/index.ts, in the clean picture alone (3 lines added, none changed: the comment, the call, its putting-back among the others after the sample). The view of the light is as it was.
- THE TONE, from numbers the look file has: the colour is `water.roomSiltColour` (0.19, 0.135, 0.08: what water under a roof gives back of the light on it), matte by `standIn.roughness01` (0.95). It takes the room's light as all else in the room does. No mirror, no ripple, no bed seen through it. No new key, no number moved.
- WHAT IS LEFT ALONE: a sheet the room's water holds (hidden, with the room's own surface in its place, as today); all that is no sheet of water; the outside.
- No old case edited; `wetRoomOf` and `roomSheetsOf` are not touched, so tests/world/pool.test.ts proves what it proved.

## What a visitor gains (MEASURED on the page, the same pixels before and after)

Before: main `eaee7d9e0` with the heart's number at 3.9. After: the local merge of main `686be71fb`, item 2 and item 3 (`ce3c2c869`, not pushed). Capture, rough, 480 x 270; the plan of the paper sheets-built.md; the sheet's pixels by the drawer's views "water" and "ids"; mean red, green, blue of 255.

| where the eyes stand | the sheet | pixels | before | after |
|---|---|---|---|---|
| the heart, over the foot of the steps, looking down | the water at the foot of the steps | 79,185 | 47.5, 43.3, 35.5 (a grey, light 43.3) | 37.3, 24.4, 10.4 (a brown amber, light 25.8) |
| the side room, turned to the passage | the water in the side passage | 28,236 | 95.9, 76.5, 54.8 | 80.3, 48.8, 21.4 |
| the same frame | the flooded room's water, seen through the door | 12,115 | 53.3, 47.2, 37.8 | 42.8, 28.1, 13.0 |

- All that is not water in the two frames reads the same before and after: 99.9, 83.6, 63.1 at the heart; 33.9, 27.7, 16.5 in the side room.
- Said plainly: the sheet at the foot of the steps reads darker than it did (light 43.3 to 25.8) and flat (4 colours in 79,185 pixels, before and after): it is one tone, lit by the room, and no more. Whether it reads as water to an eye is NOT judged.
- The tools' list keeps naming these sheets NO SURFACE, and the hook's `surfaceOf` answers as it did: the look lays no surface of its own on them, the drawer's own shape wears the tone. Changing that answer would change what the hook's sentence and item 1's case prove; it is not done here.

## Where a row's note can stand

A row of a unit's parts.json and of parts/PARTS.json has no key for a note (its keys: id, name, unit, usedBy, method, state, mark, madeOf, files, standInSha256, light, fallback), and a new key is the tools' and the kit's. Three places hold the words today or can, with no new key:

1. kit/PROGRESS.md, the Decisions line of the batch that lands this branch (the lander writes it): the two ids, `heart.water-at-the-foot-of-the-steps` and `sideroom.water-in-the-side-passage`, "plain tone, first pass, unjudged". This is where a reader of the rows looks next.
2. The scene's own file that the row names under `files` (src/scenes/heart/draw.ts, src/scenes/sideroom/draw.ts): one comment line beside the sheet, by hero and by far. The row then leads to the words by its own path; the file's hash in the row moves with it.
3. Mine, standing already: the comment over `wearPlain` in src/world/pool.ts and the header of the new case say "a first pass, to be seen as water and no more"; this paper and report.md say "plain tone, first pass, unjudged".

I recommend 1 and 2 together. The rows stay stand-in.

## The node case and what ran

- tests/world/plain-water.test.ts, 4 cases (quick): through the four rooms' units at rest and the escape's water at three heights, each sheet as a stand-in and as built, for an eye in each of the six rooms under a roof: the tone lies on every sheet of water the room's water does not hold and on nothing else; it is the look's own colour, matte, a plain material with no mirror; all is put back. At rest the foot of the steps wears it in every room, in both forms; the side passage's water in the side room; the flooded room's water seen from the side room and the heart; and a room's own water does not wear it in its room. MEASURED: with the held sheets no longer left alone, 2 of the 4 cases are red.
- MEASURED (`plain-water-cases-raw.log`): tsc RC 0; `node tools/parts.mjs --check` RC 0; the 35 files of tests/world by name: 365 cases, RC 0, 19.6 s.
- THE THREE TOGETHER (`plain-water-three-raw.log`): a local merge of main `686be71fb`, items 2, 3 and 1 (`663957f22`, not pushed) merges with no hand: tsc RC 0, parts check RC 0, 37 files of tests/world, 376 cases, RC 0, 19.4 s.
- Item 3 stands on main's head without item 1. Said plainly: on main without item 1 a built sheet of a room's own water (the flooded room's, as built) is not yet held by its room, so there it wears the plain tone; with item 1 merged the room holds it and it keeps the room's surface. The case follows the room's own sums in both.

## The page file, once, on items 2 and 3 merged (MEASURED, `page-23-raw.log`)

`NO_COLOR=1 npx vitest run --reporter=default tests/core/page.test.mjs`, whole and alone, no part named, on `ce3c2c869` (local, not pushed): 81 cases, 78 green, 3 red, RC 1, 1,141 s. The three reds, by name the same three as in my run on `d953d8e55` (page-73-raw.log): the desktop's keys and mouse; an eye the device gives no size; a context taken and given back between two frames. No other red. Main's head `686be71fb` itself was not run by me. My machine can run the file: 4,325 MB of memory free at the start.

## Files

`plain-water-cases-raw.log`, `plain-water-three-raw.log`, `plain-water-page-raw.log` (the four readings), `page-23-raw.log`; the driver and plan of the readings are `sheets.mjs` and `sheets-page-plan.json` of this branch.
