# The six sheets gathered for the far scenes' builder, read by the owner

Written by the builder of the far scenes at 2:57 PM MT, Dec 9, on the deputy's note n3551 (points 2 to 4). Nothing here is approved or finished; no sheet and no kit file is changed by this reading, and nothing on the gatherers' branches.

## What was read, and how

- `agent/walk-sheets` at `da8d69ece72e3c4bd9d0db42aabbb7a6c6470a0a`: `kit/sheets/flooded.md` (848 lines), `sideroom.md` (542), `heart.md` (665), `escape.md` (970). `agent/hands-sheets` at `4f884362f5de9f804eedeab2fd3c1dfeb67246a6`: `kit/sheets/logrun.md` (693), `roots.md` (1,038). MEASURED: both branches stand on main `d59e13445` and add only these files (walk's four, hands' two).
- MEASURED by code (`sheets/sheet-check.py`): every copied kit line of every sheet is the kit's line at its number at `d59e13445`, byte for byte, under the heading the sheet names, the head lines of a table too: flooded 78 lines, sideroom 52, heart 71, escape 104, logrun 90, roots 141. Lines that differ: 0 in all six.
- MEASURED by code (`sheets/sheet-fences.py`): every fenced block equals `config/showcase.json` or `world/layout.json` at `d59e13445`: the unit without `build`; every view of the unit; every key; the settled points; the area and its `solids`, `openings`, `doors`, `path`, `fires`, `cameras`, `obstacles`, whole and in order; the sun. Blocks: sideroom 17, flooded 21, heart 18, escape 22, logrun 17, roots 20. Blocks that differ: 0.
- Read by eye: each sheet's own words (its head, its rule of what is copied, its headings, its list of where else the kit speaks). STATED plainly: the copied kit lines were compared by code and were not each read by eye in the sheet; where a line is named below, it was read in the kit file.
- MEASURED by code, then read by eye in the kit (`sheets/sheet-cover.py`): the lines of `kit/02-SUBJECT.md` that hold one of the unit's own words and are not copied.

## One line a sheet

Nothing that stands in any of the six is wrong. The lines below are lines of `kit/02-SUBJECT.md` that speak of the unit's own things without its name, its area or its picture; the owner holds that they belong in.

- `flooded.md`: read. Belong in: 213 (the waters and the silt floor), 214 (the green bronze ring), 235 (pulls the stone heads' rings), 236 (puts the head under the water), which the gatherer named; and 36 (Brandon's words on the head under the water), 210 (wall-head stone, sunken mossy stone), 215 (gold coins), 233 (wades), 240 (fish scatter from the hand), 365 (the key that lowers the head).
- `sideroom.md`: read. Belong in, all nine the gatherer named: 214 (rusted tin, the lantern), 216 (khaki cloth, journal paper), 218 (bone), 237 (reads the journal), 239 (picks up loose things), 333 (no message for the journal), 459 (what the journal's handwriting says), 492 and 494 (its pieces: the skeleton, the hat, the bedroll, the lantern, the journal, the mug, the candle stub, the food cans).
- `heart.md`: read. Belong in: 210 (idol stone), 238 (cuts the roots away from the idol and takes it), 261 (taking the idol starts the flood), 332 (the words "Pick up the idol."), 366 (the idol has no place to ride), 452 (the idol's size on the tree).
- `escape.md`: read. Belong in: 15 (the walker runs back out), 41 (the round door stays open until the flood rolls it shut), 148 (taking the idol starts the flood; carried to the end), 213 (brown flood water; dusk surf and foam), 238, 260 (the rising water catching the walker), 261, 376 (the flood shakes things, not the view), 475 (point 12: the flood lifts the boat), 494 (falling blocks, torrents through the hall walls).
- `logrun.md`: read. Belong in: 216 (hemp rope: by the sheet's own rule, a line that names the ropes), 254 (Brandon's words on things swinging from the ceiling). Lesser: 457 (the corridor's length against the outside).
- `roots.md`: read, lands as it is. Lesser: 457 (the hall's length against the outside).

## The kit lines that read apart: what the owner's own files say (none settled here)

- The Idol's note in the layout against `kit/02-SUBJECT.md` line 560. MEASURED: `src/scenes/heart/draw.ts` (line 2) draws no idol in any state: the idol is the hands' thing. `config/showcase.json`, `world.openArt`, reads "Closed", as line 560 does; the layout's note on the solid "Idol" ("Its form is open with Brandon") is the older word. Not the heart's to settle.
- "The roof hole" (line 173) against "the roof holes" (85, 186). MEASURED from `world/layout.json`: the camera of `S13` stands in the hall of roots (z -15.086, looking to z -19.928; the hall's box runs z -28 to -13), so line 173 words the one hole that picture shows; the areas 5, 6, 7 and 8 hold 1, 3, 1 and 1 sun shafts. So the two can be read together. `src/scenes/escape` names no opening and no light (searched by code): not settled by the unit's files.
- The log run's ropes and the shaft of line 168. MEASURED: the layout's hole in the roof lies at z -8.7 (from -9.7 to -7.7), beyond the three logs (z -2.4, -4.4, -6.4); `src/scenes/logrun/logs.ts` hangs each log's two ropes from a point on the roof over the log's middle (the file's own words), so no rope hangs from the hole. Whether the shaft crosses the middle log is the sun's and the engine's, not in the unit's files: UNKNOWN here.
- The hall's near fire against its void. MEASURED from `world/layout.json`: the fire's point (0, 6.7, -22.4) lies inside the void's box (x -0.4 to 1.0, z -22.85 to -21.05), 0.3 m and 0.45 m off its centre. `src/scenes/roots` reads no `fires`; its dressing reads the voids only so as to hang nothing from them. Not settled by the unit's files.

Free disk at this writing: 1969 MB.
