# The alligator's view at a tick of its own, read by code

Written 7:18 AM, Dec 10, 2026 MT (clock) by creatures_builder, on the deputy's note n3734 (6:51 AM MT, Dec 10, 2026), which carries the lead's ruling of 6:42 AM MT: the view `alligator.test` is parted from the two boardwalk views and gets a tick of its own, 404; before any config line moves, a paper shows three things for that tick.

Every figure below is MEASURED unless it says STATED or UNKNOWN. The tools lie beside this paper: `alligator-view.mjs` (the walker, the camera, the frame, the rays) and `pins.mjs` (the tests' selectors, the config's lines, the sheet). Both ran in node v20.20.2 through Vite's own runner, which loads the TypeScript of the tree as the tests do, on main `6bb77535190828a032d26d6ceb7752ac7fada920`, the tree clean before and after. Nothing was drawn, no picture was opened, no page, no build. No tracked file was changed: no config line, no test line, no file of `src/`. I lay nothing; the change is the engine builder's to lay, after the lead has read this.

## In short

1. (a) His feet and his eyes at tick 404 are those at tick 479: feet [0, -0.7, 40.6], eyes [0, 0.95, 40.6], the same numbers to the last digit; so also at ticks 384 and 365.
2. (b) The new look point by the rule of the view's place note (the middle of the animal at the view's own tick, to the centimetre): [-0.96, -1.35, 38.63]. The same rule at tick 479 gives [1.3, -1.35, 37.06], which is the point the config holds today: the rule is the old one. With it, at tick 404, as fractions of the frame's width (from the left) and height (from the top): the eyes fall at 0.752 to 0.831 across, 0.316 to 0.456 down; the nose at 0.898 to 0.926 across, 0.331 to 0.421 down. All inside the frame; the nose is near its right edge.
3. (c) At tick 404 no ray from his eyes to the animal's eyes, nose or tail root is cut by the deck, a plank or any other solid of the scene (eyes yes, nose yes, tail root yes). Of the 1076 points of its skin that stand over the water, 0 are cut by the scene. So of the ticks tried in the lead's order the first clear one is 404; ticks 384 and 365 were tried the same way and are shown below for knowledge.
4. FOUND BESIDE, not asked, and not settled by me: the walker's hands are drawn in this view (it stands beside no picture), and at tick 404 with that look point the carried machete stands before part of the animal's head: it cuts 1 of the 8 eye rays (the skin's eye on the file's +x side, its highest point, at 0.486 m from his eyes), 27 of the 154 eye points over the water and 181 of the 1076 skin points over the water. Two readings of "the scene's solids" are named in the section on what the walker carries; by the lead's words (deck or plank) tick 404 is clear; counting the carried things, the first tick at which not one eye, nose or tail-root ray is cut is 384.
5. No test line pins `alligator.test` to the state or the tick of the two boardwalk views: the deputy's read holds. One command would end 1 after the change: the check of the sheet `kit/sheets/boardwalk.md`, which holds a copy of the view.
6. The owner of line 1245 and of both notes is the engine builder, by the notes' own words.

## The view, as the tree has it

- `views["alligator.test"]`: unit `alligator`, preset `setback.boardwalk.end`, tick 479 today; `fovDegrees` `formats.captureFovDegrees` = 70 degrees across the width; `format` `formats.sceneStill` = 2720 by 1530; so 42.996 degrees over the height (the tree's `viewHeightDegrees`); tier `film`. Its place has no spot of its own: the walker of the state stands where the state has him, turned to the look point, his eyes `walk.eyeHeightM` (1.65 m) over the floor under him.
- The camera is made as the page makes it (`src/capture/interface.ts` and `src/capture/walked.ts`, the part for a view with a place): the tool mirrors those lines, because `walked.ts` asks for a font reader that node cannot load here; the mirror is said in the tool. The camera's eye at every tick tried is the walker's own eyes of the state (yes).
- The animal: [0.9, 0.4, 3.8] m (across, high, long) by the rig; its built file `public/models/alligator/alligator.glb`, 14527 skin points, of which 260 are of the eyes' material (`alligator-eye`). The tail root is the skin's joint at which bone `tail-1` begins. The water of area 2 stands at y -1.2; the deck is the layout's "Boardwalk, last run to the break".

## (a) His feet and his eyes

| tick | feet | eyes | feet as at 479 | eyes as at 479 | the turn of his eyes as at 479 |
|---|---|---|---|---|---|
| 479 | [0, -0.7, 40.6] | [0, 0.95, 40.6] | | | |
| 404 | [0, -0.7, 40.6] | [0, 0.95, 40.6] | yes | yes | yes |
| 384 | [0, -0.7, 40.6] | [0, 0.95, 40.6] | yes | yes | yes |
| 365 | [0, -0.7, 40.6] | [0, 0.95, 40.6] | yes | yes | yes |

Tool: `alligator-view.mjs`, `walkerSame` and each tick's `walker`. The state is the preset made with the config's seed (1936) and stepped with no inputs, as the page does it for a view.

## (b) The look point and the frame

The rule is the one the place note of the view states: "the middle of the alligator at the view's own tick, to the centimetre". The tool takes the rig's middle of the animal in the state and rounds it to the centimetre.

| tick | the animal's middle | look point by the rule | he is turned (yaw, degrees) | the camera looks down, degrees | from his eyes to the look point, m |
|---|---|---|---|---|---|
| 479 | [1.3030, -1.3500, 37.0634] | [1.3, -1.35, 37.06] | -20.16 | 31.38 | 4.42 |
| 404 | [-0.9595, -1.3500, 38.6266] | [-0.96, -1.35, 38.63] | 25.98 | 46.38 | 3.18 |
| 384 | [-1.5629, -1.3500, 39.0434] | [-1.56, -1.35, 39.04] | 45.00 | 46.19 | 3.19 |
| 365 | [-2.1360, -1.3500, 39.4394] | [-2.14, -1.35, 39.44] | 61.54 | 43.38 | 3.35 |

At tick 404 the look point lies 0.96 m to the left of the walker's line and 1.97 m ahead of his stop; at tick 479 it lies 1.30 m to the right and 3.54 m ahead.

Where the animal falls in the frame at tick 404 with that look point, by projection with the view's own field of view and format. "Across" is the fraction of the frame's width from its left edge, "down" the fraction of its height from its top edge; the look point itself falls at (0.500, 0.500).

| which | the point | in the frame (across, down) | from his eyes, m | over the water, m | cut by the scene | nearest to the deck's box, m | nearest solid of the area, m | cut by a carried thing | meets the layout's water first |
|---|---|---|---|---|---|---|---|---|---|
| eyes | the rig's eye bump 1, its middle | 0.752, 0.330 | 3.48 | 0.095 | none | 0.98 | Loose plank standing on end at the break, 0.62 | none | no |
| eyes | the rig's eye bump 1, its top | 0.754, 0.316 | 3.45 | 0.140 | none | 0.99 | Loose plank standing on end at the break, 0.63 | none | no |
| eyes | the rig's eye bump 2, its middle | 0.785, 0.425 | 3.24 | 0.095 | none | 0.90 | Loose plank standing on end at the break, 0.54 | none | no |
| eyes | the rig's eye bump 2, its top | 0.788, 0.411 | 3.22 | 0.140 | none | 0.91 | Loose plank standing on end at the break, 0.55 | none | no |
| eyes | the skin's eye on the file's -x side, the mean of its 130 points | 0.783, 0.343 | 3.64 | 0.006 | none | 0.98 | Loose plank standing on end at the break, 0.59 | none | no |
| eyes | the skin's eye on the file's -x side, its highest point | 0.787, 0.329 | 3.62 | 0.047 | none | 0.99 | Loose plank standing on end at the break, 0.59 | none | no |
| eyes | the skin's eye on the file's +x side, the mean of its 130 points | 0.826, 0.456 | 3.37 | 0.006 | none | 0.89 | Loose plank standing on end at the break, 0.49 | none | no |
| eyes | the skin's eye on the file's +x side, its highest point | 0.831, 0.445 | 3.34 | 0.047 | none | 0.90 | Loose plank standing on end at the break, 0.49 | hands.machete at 0.49 m | no |
| nose | the rig's nose point (on its line, at the body's middle height) | 0.898, 0.421 | 3.87 | -0.150 | none | 0.96 | Loose plank standing on end at the break, 0.47 | none | yes, at 3.62 m |
| nose | the top of the rig's first piece over the nose point | 0.915, 0.364 | 3.75 | 0.050 | none | 1.02 | Loose plank standing on end at the break, 0.49 | none | no |
| nose | the skin's first joint (the nose) | 0.926, 0.331 | 3.70 | 0.157 | none | 1.05 | Loose plank standing on end at the break, 0.51 | none | no |
| tail root | the skin's joint at which bone tail-1 begins | 0.429, 0.568 | 3.27 | -0.320 | none | 0.47 | Snapped posts at the break, 0.16 | none | yes, at 2.84 m |
| tail root | the top of the rig's body over that joint | 0.422, 0.466 | 3.00 | 0.050 | none | 0.60 | Snapped posts at the break, 0.34 | none | no |
| beside | the rig's middle (the look point's rule) | 0.500, 0.499 | 3.18 | -0.150 | none | 0.62 | Snapped posts at the break, 0.29 | none | yes, at 2.97 m |
| beside | the skin's last joint (the tip of the tail) | 0.117, 0.667 | 3.81 | -0.566 | none | 0.59 | Boardwalk, last run to the break, 0.59 | hands.lantern at 0.52 m | yes, at 3.02 m |

- The whole skin, 14527 points: 14527 in the frame, across 0.148 to 0.931, down 0.306 to 0.859. The part over the water: across 0.522 to 0.925, down 0.322 to 0.497.
- For comparison, tick 479 with today's point: the eyes at 0.575 to 0.637 across, 0.303 to 0.340 down; the nose at 0.637 to 0.641 across, 0.257 to 0.321 down; the whole skin across 0.261 to 0.666, down 0.281 to 0.980.

## (c) The rays from his eyes

What the rays are tried against, and where each comes from:

- kind "scene", first source: every solid of `world/layout.json` that does not move and whose top stands over the water of its area, 193 solids of all areas, as boxes or drums of the layout's own size and turn. This is the rule of the stills' own test (`tests/creatures/alligator-judged.test.ts`, line 122, `hides`). In area 2 these are: "Boardwalk, bend 1", "Boardwalk, bend 2", "Boardwalk, last run to the break", "Vine curtain across the boardwalk", "Fallen branch across the planks", "Loose plank standing on end at the break", "Snapped posts at the break", "Near trunk left of the break", "Near trunk right of the break", "Trunk, boardwalk left", "Trunk, boardwalk right". Solids of a shape the tool cannot try are named, not skipped silently: 4 of them, the nearest 40.75 m from his eyes, each further than any ray is long.
- kind "scene", second source: every triangle of every built file the folders hand in for the picture at that tick (the tree's `drawEach`, the files of the view's tier), 314 placed things; the boardwalk's deck, planks, posts and trunks are among them as built files under `public/models/boardwalk/`.
- kind "carried": the triangles of the rigid files of the hands' slots: `hands.sheath`, `hands.machete`, `hands.beltHook`, `hands.postHook`, `hands.lantern`, `hands.disc`, `hands.idol`.
- kind "water": the layout's solids at or under the water (81); a ray to a point under the water meets these first. Whether the drawn water hides what is under it is the drawing's and is not judged here.
- kind "ground": the floors, solids and ceilings the walk stands on (329), a second reading of the same places.
- Not tried, and named: the skinned things (`spider.body`, `hands.main`, `hands.other`), whose points move with their bones; and 15 stand-in waters and beds that are drawn as plain sheets. The tool gives how near each skinned thing's pose point lies to each ray: the right hand's lies 0.08 m from the nearest eye ray, at (0.986, 0.354) in the frame. Whether a finger crosses a ray is UNKNOWN.
- The tool's check on itself: a ray from his eyes straight down, 3.30 m long, is cut by the layout's "Boardwalk, last run to the break" (area 2) at 1.65 m; floor boardwalk.boardwalk-last-run-to-the-break at 1.65 m; the layout's "Swamp water, boardwalk" (area 2) at 2.15 m; the layout's "Bed under the boardwalk" (area 2) at 3.15 m; boardwalk.bed-under-the-boardwalk at 3.15 m.

Each try, with the look point of the rule:

| tick | clear of the scene | the scene's cutters of any eye, nose or tail-root ray |
|---|---|---|
| 404 | eyes yes, nose yes, tail root yes | none |
| 384 | eyes yes, nose yes, tail root yes | none |
| 365 | eyes yes, nose yes, tail root yes | none |

A group (eyes, nose, tail root) counts as clear only where not one of its rays is cut by a thing of the kind asked for; that is the strictest reading. The table of (b) has every ray of tick 404: no ray of the three groups is cut by the scene, and the deck's box is nowhere nearer to an eye ray than 0.89 m. The rays to the two points that lie under the water (the rig's nose point at the body's middle height, the skin's tail-root joint) meet the layout's water and nothing of the deck.

The skin, point by point (a ray from his eyes to each skin point):

| tick | look point | skin points in the frame | of them over the water | cut by the scene | cut by a carried thing | in the frame and cut by neither | eye points over the water, uncut | the scene's cutters | the carried cutters |
|---|---|---|---|---|---|---|---|---|---|
| 479 | [1.3, -1.35, 37.06] | 14527 of 14527 | 1076 | 0 | 0 | 1076 | 154 of 154 | none | none |
| 404 | [-0.96, -1.35, 38.63] | 14527 of 14527 | 1076 | 0 | 181 | 895 | 127 of 154 | none | hands.machete 181 |
| 384 | [-1.56, -1.35, 39.04] | 14527 of 14527 | 1076 | 4 | 124 | 948 | 141 of 154 | boardwalk.torn-planks-at-the-break 4 | hands.machete 124 |
| 365 | [-2.14, -1.35, 39.44] | 14527 of 14527 | 1076 | 57 | 196 | 823 | 154 of 154 | boardwalk.torn-planks-at-the-break 57 | hands.machete 196 |

Under the water, at tick 404, 1305 of the 14527 skin points lie behind a solid of the scene (boardwalk.torn-planks-at-the-break 645; the layout's "Snapped posts at the break" (area 2) 614; boardwalk.snapped-posts-at-the-break 46); none of them stands over the water.

So, by the lead's words: at tick 404 neither deck nor plank hides the eyes, the nose or the tail root. The first clear tick of 404, 384, 365 is 404.

## What the walker carries (found beside; two readings, neither settled)

The view stands beside no picture, so the hands are drawn in it (`src/capture/interface.ts`: the hands are left out only of a still beside a picture; for this view the tool reads yes, they are drawn). The hands turn with the walker, and he is turned to the look point, so the carried things keep their place in the frame at every tick: at tick 404, `hands.machete` across 0.704 to 0.946, down -0.166 to 0.746, nearest 0.43 m; `hands.lantern` across 0.005 to 0.358, down 0.284 to 1.043, nearest 0.43 m.

- Reading 1, the lead's words: "whether deck or plank hides eyes, nose or tail root". Tick 404 is clear.
- Reading 2, everything that is drawn between his eyes and the animal: at tick 404 with the rule's look point (eyes NO, nose yes, tail root yes): 1 of the 8 eye rays is cut by the machete, and 181 of the 1076 skin points over the water lie behind it (181 of the head's 828, 0 of the trunk's 248). At tick 384: 124 behind it, 0 of the 8 eye rays cut, and the nose at 0.988 across, nearer the edge. At tick 365: 196 behind it, 0 of the 8 eye rays cut.
- These two read against each other only if the lead counts the carried tool as a solid of the scene. I name both and settle neither.

A rule named, tried the same way (`--rule eyes`: the look point is the middle between the rig's two eye bumps, to the centimetre):

| tick | look point | eyes in the frame | nose in the frame | skin points in the frame | over the water, cut by a carried thing | clear of the scene | with the carried things |
|---|---|---|---|---|---|---|---|
| 404 | [0.01, -1.1, 37.94] | 0.479 to 0.563 across, 0.454 to 0.547 down | 0.611 to 0.616 across | 11000 of 14527 | 0 of 1076 | eyes yes, nose yes, tail root yes | eyes yes, nose yes, tail root NO |
| 384 | [-0.57, -1.1, 38.38] | 0.485 to 0.563 across, 0.444 to 0.568 down | 0.636 to 0.645 across | 12130 of 14527 | 6 of 1076 | eyes yes, nose yes, tail root yes | eyes yes, nose yes, tail root NO |
| 365 | [-1.15, -1.1, 38.77] | 0.497 to 0.551 across, 0.438 to 0.591 down | 0.659 to 0.670 across | 12703 of 14527 | 2 of 1076 | eyes yes, nose yes, tail root yes | eyes yes, nose yes, tail root NO |

With that rule at tick 404 the head stands in the middle of the frame and nothing carried stands before any point over the water, but the tail leaves the frame (3527 skin points outside it, the tail's tip at -0.226, 1.305) and the lantern stands before the tail root, which lies under the water there. So each rule pays something: the old rule keeps the whole animal in the frame and puts the machete before part of the head; the rule "eyes" frees the head and loses the tail.

## The tests (point 4)

Read by code (`pins.mjs`), on the config as it is and on a copy in memory with tick 404 and the look point [-0.96, -1.35, 38.63]; no test was run on a changed tree, because I change no tracked file.

- `tests/creatures/alligator-judged.test.ts`, lines 204 to 206 (two views, two keys, one tick). Its views are chosen at lines 115 to 120 by the pattern of line 48 on a view's `camera` words (a camera of the layout, by the key of its picture). The words of `alligator.test` do not match it. Chosen as it is: `boardwalk.test` (479), `boardwalk.look` (479); with the change: `boardwalk.test` (479), `boardwalk.look` (479). The lines hold the two boardwalk views alone.
- `tests/core/view-cameras.test.mjs`, lines 210 to 220. Its `judged` are the views of the look sample's unit (`boardwalk`) that stand beside a key: `boardwalk.test`, `boardwalk.look`, as it is and with the change; they share one state with the change (yes). Line 212 asks that every view's state can be read (with the change: 0 unread) and line 213 that every state has a note that is a string (yes): the offered note keeps both.
- `tools/lib/gate-core.mjs`, lines 831 to 833 (the gate's line "two states"): its list is `sampleViews`, `boardwalk.test`, `boardwalk.look`; apart with the change: no. Lines 806 to 809 and 1248 to 1251 of the same file hold a kept still to the state its view names: a kept still of `alligator.test` drawn at tick 479 would no longer count. Committed records that name the view: 0.
- `tests/tools/unit-sheet.test.mjs`, lines 405 to 421, makes the look sample's sheet again from the tree and asks for no fault and the same bytes on a second making. With the change: faults 0, the second making the same bytes yes. It stays as it is.
- NOT a test, but a command that turns: `npm run sheet -- --unit boardwalk --check`. `kit/sheets/boardwalk.md` holds a copy of the view (from its line 259). As it is the check ends 0; with the change it ends 1: "kit/sheets/boardwalk.md is behind the tree in 1 block(s): views["alligator.test"]. Nothing is written (--check); `npm run sheet -- --unit boardwalk` makes it again". So the sheet is made again by its command in the same commit or right after, by its owner's word; I change no sheet.
- The number 479 as a literal (rg over `tests/`, `src/`, `tools/`): `tools/still.mjs` lines 16 and 53 (an example for `boardwalk.look`); `tests/tools/pictures.test.mjs` lines 370 and 409 (the test's own tick of a working still it makes up); `tests/core/capture-lib.test.mjs` lines 127 to 138 (a made-up view `a.test`); `tests/tools/unit-sheet.test.mjs` lines 84 and 88 (a made-up view `deck.test`). None of them reads the tick of `alligator.test`. The view's name stands there only in a comment (`tests/world/surfaces.test.ts` line 258) and in three builders' records (`src/core/REPORT.md`, `src/creatures/REPORT.md`, `src/walk/REPORT.md`), which tell what was; no code reads it by name.
- Whether any other test turns red is UNKNOWN until the four run on the engine's branch. I loosen none and name none to be loosened.

## The config's lines (point 5), offered only

`config/showcase.json` on main `6bb77535190828a032d26d6ceb7752ac7fada920`; the view begins at line 1236.

| line | old text | offered | laid by |
|---|---|---|---|
| 1245 | `"tick": 479,` | `"tick": 404,` | `802c6d7be1`: The six stills beside no picture name their state and place; a still beside a picture has its light from the state, or from eyes at the camera |
| 1250 | `1.3,` | `-0.96,` | `9e9d9457a4`: The view alligator.test looks at the animal at its own tick (note n3064) |
| 1252 | `37.06` | `38.63` | `9e9d9457a4`: The view alligator.test looks at the animal at its own tick (note n3064) |

Line 1251 (the look point's height) stays. The two moving values are the tick (line 1245) and the look point (lines 1250 and 1252).

The owner: the notes' own words name `engine_builder` ("Proposed by engine_builder", line 1246; "Moved by engine_builder", line 1254), and the deputy's note n3734 says the same (STATED). git names one author for every commit, so the commits alone do not tell it; the three commits are `802c6d7be198b8cb930aad637fdc42e90d71d230` (lines 1245 and 1246), `9e9d9457a4c2488f01e86619e224bb58ce24b5c4` (the look point) and `d2f4abf164c3cae86c6075ab5ffa8818f34e3452` (line 1254).

The state's note, line 1246. Old text, whole:

> The state of boardwalk.test and boardwalk.look, and their tick: the walker stands at his stop at the boardwalk's broken end (world/layout.json: the path point [0, -0.7, 40.6]), the last tick of his 8 s stop there, and the alligator glides on its line below the end of the deck. One state for the three views, so that the animal is judged in the frame the look sample is judged in. Proposed by engine_builder on the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT): it stands unless the lead's next note overrules it.

Offered:

> The view's own state and its own tick, parted from boardwalk.test and boardwalk.look on the lead's ruling of 6:42 AM MT, Dec 10, 2026 (the deputy's note n3734): the preset those two views name, at the tick at which the alligator's eyes cross the walker's line, straight ahead of his stop at the boardwalk's broken end (world/layout.json: the path point [0, -0.7, 40.6]). The walker stands as he stands in the state of those two views: the same feet and the same eyes. Read by code from the world's own run, no frame drawn (creatures_builder, the papers alligator-pass and alligator-view of the branch agent/creatures-report, Dec 10, 2026). boardwalk.test and boardwalk.look keep their state and their tick. Before: tick 479, one state for the three views (engine_builder on the lead's note n2160, point 1b, Dec 4, 2026, 12:30 AM MT). Whether the eyes shine in the lantern is not yet seen: no still has been drawn at this tick.

The place's note, line 1254. Old text, whole:

> No `p`: the walker of the state stands at the stop already. `lookAt` is the middle of the alligator at the view's own tick, to the centimetre, as the world's own run gives it in the view's state: under the water of the boardwalk (the boardwalk's water_level_y of world/layout.json), ahead of the walker's stop and to the right of his line, so that the animal stands in the frame as the view's `camera` asks. Before, it was a point on the water on the walker's line, 1.6 m past his stop, and at the view's tick the animal's nose stood over the frame's upper edge. Moved by engine_builder on the lead's word as the deputy's note n3064 passed it on (Dec 7, 2026, 9:01 AM MT); these words set to the moved point on the lead's word of 10:22 AM MT, as the deputy passed it on at 10:26 AM MT. First proposed by engine_builder on the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT).

Offered:

> No `p`: the walker of the state stands at the stop already. `lookAt` is the middle of the alligator at the view's own tick, to the centimetre, as the world's own run gives it in the view's state: under the water of the boardwalk (the boardwalk's water_level_y of world/layout.json), ahead of the walker's stop and to the left of his line, so that the animal's head stands right of the frame's middle with its eyes on his line, and its tail left of the middle. Fitted again for the view's own tick on the lead's ruling of 6:42 AM MT, Dec 10, 2026 (the deputy's note n3734), by the same rule. Before, for tick 479, it was [1.3, -1.35, 37.06] (moved there by engine_builder on the lead's word as the deputy's note n3064 passed it on, Dec 7, 2026, 9:01 AM MT); before that, a point on the water on the walker's line, 1.6 m past his stop. First proposed by engine_builder on the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT).

The view's `camera` words (line 1238) already say "at the tick the alligator glides past below"; they stay.

## UNKNOWN

- Whether the eyes shine in the lantern: no draw.
- Whether the drawn water hides what lies under it; how much of the head the picture shows above it. The tool counts a point as over the water by its height alone.
- Whether a finger of the right hand crosses a ray (skinned; not tried).
- Whether any test other than those named turns red with the change.

## Lines that read against each other (named, not settled)

- kit/02-SUBJECT.md line 504 and kit/04-LOOK.md line 64, "half a metre past the end of the deck", against the layout's line of the pass, about two metres past the broken end (my paper alligator-pass). The lead: recorded, nothing moves.
- "The scene's solids" read with or without what the walker carries: the section above.

## To run it again

From a tree at main `6bb77535190828a032d26d6ceb7752ac7fada920` with its packages in place, the two tools copied into a folder of that tree that git ignores (I ran them from `out/work/creatures/glide2/`), so that node finds the tree's own `vite`:

```
node alligator-view.mjs --root . --view alligator.test --ticks 404,384,365 --out <folder>
node alligator-view.mjs --root . --view alligator.test --ticks 404,384,365 --rule eyes --out <folder>
node pins.mjs --root . --view alligator.test --from <folder>/alligator-view.json --out <folder>
```

Each of the first two ran twice here and wrote the same bytes both times. sha256 of what they wrote, as it lies beside this paper: `alligator-view.json` 021c062d8a64e0345fd8b8dd0dabf79e9913d5df86a4e366fa51b35289bf459f; `alligator-view.eyes.json` 8fde1e983e25b43fad7ab598aa358bcdd0ee1772aab9e21ec7632a595754ceed; `pins.json` 34f554dee1baefd63688c7ea81d43ce15adf320c8a0d0abe9eb94592320d896d. `alligator-view.eyes.json` is the second command's `alligator-view.json` under another name; `alligator-view.txt` is what the first printed.

This paper moves nothing of the performer's whole take: it changes no file of main.
