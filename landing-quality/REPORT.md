# The landing's quality: hand-ins

By `landing_quality_builder`, under the deputy's brief n4608. No number here is a score: only a fresh reader moves one. Nothing here is called finished: only Brandon's word finishes a unit. Times are Mountain Time, read from the machine.

## Round 1, handed in Dec 12, 2026, 2:09 PM MT

The fault taken: the near edge (no boat, no rope; a bare plank end).

Heads. `agent/landing-quality` at `95d9b0e07` (three commits over main `8f77a8ff6`: `2ed145bb` the look's two new rows, `d67abf63` the two files with their rows, the recipe and the step's script row, `95d9b0e0` the register by `npm run parts`). `agent/landing-quality-bake` at `b4c6bbfd` (cut from `agent/scenes-near-bake` `d1565f3ba69e`; the files are of its commit `6af10954ee46`; never merged).

Pictures in this folder, unmarked:

- `r1-landing.test-preview-1280x720-pair.png`: the pair at the judged view's own command (`npm run still -- --scene world --view landing.test --tier preview --width 1280 --height 720`). The left side is p1, the right side is p2. One is main `8f77a8ff6`, the other the build at `95d9b0e07`.
- `r1-landing.test-preview-1280x720-beside-S01.png`: the build at `95d9b0e07` (left) beside the approved picture S01, scaled to 1280x720 (right).

What changed, in ten lines:

1. `landing-step-off.glb` is made again: two boards square to the dock's edge on two bearers, between the dock and the bow. Before, four long boards lay over the bow and hid the boat.
2. `landing-flat-boat.dressing.glb` is made again: two boards across the bow, laid over the rim, with a coil of rope on them and its loose end across the boards. Before, a thwart and a coil lay half a metre behind the bow, under the frame.
3. Both are written by a script of the landing's own, `pipeline/blender/landing/build.py`, on the bake branch; the script stops if a point leaves the step's box or the boat's box by more than `proudM`.
4. Their two rows of `public/models/boardwalk/landing.models.json` carry the new counts; no other row of that table changed.
5. `config/look.json`, `surfaces.byName`: two new rows at the end, `boat-wood` and `hemp-rope` (the kit's names), named by the boat's file alone. No existing row changed (MEASURED: the diff removes no line).
6. `pipeline/blender/landing/RECIPE.md`: the recipe's words (branch, commit, command, counts, sums).
7. `src/scenes/landing/parts.json`: the step's script row names the new script; `parts/PARTS.json` by `npm run parts`, a commit of its own.
8. No code changed. No test changed. No view, camera, tick, layout or config of another unit changed.
9. Not changed, and why: the boat fills S01 from the frame's middle down; here the view stands 1.39 m over the boat's rim, so the frame's bottom meets the rim 0.15 m behind the bow. Only the bow end can show. The layout's box and the view's height are not the builder's.
10. Still open at the near edge: the dark beam end under the platform's edge (the platform's file, not one of the two); the rope's lay does not read at this distance.

MEASURED:

- Tests, one file at a time, all green: `npx tsc --noEmit -p .` (exit 0); `src/scenes/landing/models.test.ts` 7, `boat.test.ts` 5, `landing.test.ts` 12, `boat-way.test.ts` 4; `tests/world/look.test.ts` 8, `surfaces.test.ts` 71, `tables.test.ts` 2, `maps.test.ts` 21, `wear.test.ts` 4, `laid.test.ts` 3, `pits.test.ts` 5, `coat-mirror.test.ts` 4, `rim-cone.test.ts` 5, `glow-core.test.ts` 10, `flying-water.test.ts` 6, `alligator-trial.test.ts` 15; `tests/tools/parts.test.mjs` 38, `parts-hash.test.mjs` 11. The world tests were run before the notes' wording was mended for `look.test.ts` and the register's commit; `look.test.ts` and the two parts tests after.
- Other places, rough tier, 1280x720, main `8f77a8ff6` against `95d9b0e07`, pixels differing: `boardwalk.test` 0, `boardwalk.look` 0, `crossing.test` 0, `causeway.test` 0, `escape.test` 0, `hands.test` 0.
- The judged view, preview: 44,844 pixels differ, all in rows 587 to 719 and columns 526 to 1015.
- The frame's cost, preview, 1280x720, by the still's own line: before 111.20 s to draw and 2.02 s to load; after 111.37 s to draw and 1.56 s to load. Triangles of the two files: 1,760 before, 3,136 after. Bytes: 122,516 before, 206,992 after.
- The build's picture is the same twice: sha256 `5e8a75ef44c7…` on two draws.
- Free disk at the hand-in: over 9,000 MB.

UNKNOWN: whether a row of `ASSETS.md` is wanted for this take (the file is not in the builder's list; asked of the deputy).

## Round 2, handed in Dec 12, 2026, 3:05 PM MT

The fault taken first: the water's left half, a flat dark sheet. Not closed by numbers: six sets of `config/look.json` `water.*` were tried on a scratch tree and none kept (the counts and what was seen went to the deputy at 2:31 PM MT; the lead's ruling of 2:56 PM MT takes it and allows a row by place for area 1, which is the next round's work). The fault closed in part instead: the sky, burnt-out white where S01 is gold.

Head. `agent/landing-quality` at `ada8a63d` (one commit over round 1's `9db12c98`): `config/look.json`, row 1 of `fog.byArea` alone (the deputy's yes n4641).

Pictures in this folder, unmarked:

- `r2-landing.test-preview-1280x720-pair.png`: the pair at the judged view's own command. The left side is p1, the right side is p2. One is main `8f77a8ff6`, the other the build at `ada8a63d`.
- `r2-landing.test-preview-1280x720-beside-S01.png`: the build at `ada8a63d` (left) beside the approved picture S01, scaled to 1280x720 (right).

What changed, in ten lines:

1. `fog.byArea.1.skyScatter` 0.52 to 0.4.
2. `fog.byArea.1.sunScatter` 0.8 to 0.5.
3. `fog.byArea.1.sunPale01` 0.1 to 0.
4. `fog.byArea.1.ambientTint` [1.5, 1.1, 0.7] to [1.75, 1.06, 0.6].
5. Each of the four notes has its LOG line, with the measure and the reach. No other row; `sky.byArea` is untouched. No code, no test, no view changed.
6. Seen beside S01: the white wall of mist at the right is cream-gold, the shafts stay, the mist between the trunks is warm.
7. Not closed: no sun's disc; no far trunks standing in the gold; the right is still paler than S01's.
8. A thing a reader may call worse: the left mist is warmer than S01's grey. The cause by code: the air's own light has one colour to all sides (`src/world/outside.ts`, the fog's `uAmbient`), so gold at the right warms the left too.
9. What a sided tint would need, not built: a second triple in the row of `fog.byArea` (the tint away from the sun) read in `src/world/look.ts`; and in `src/world/outside.ts` the fog's line `vec3 S = uSunColor * (phase * lit) + uAmbient` mixing the two by the way looked against the sun's. With no second triple the lines stand as they are.
10. The cap of the hands' reading test, from the row's own notes (STATED there): `tests/hands/reading.test.mjs`, case `machete.take.past`, letters at 4.5 to 1 against the dark round them; at skyScatter 0.47 with sunScatter 0.5 it stood at 4.558 (LOG 12:13 AM MT, Dec 5), before the words' deeper shadow let the row rise to 0.52 with 0.8. By the rows (computed, not run): the air's own light here is lower than main's in each channel, (0.34, 0.23, 0.15) against (0.38, 0.31, 0.23) of the sky's strength, and the sun's share lower, so the case stands farther from its cap than on main. The file was not run (the deputy's note n4641).

MEASURED:

- Tests on the edit, one at a time, all green: `npx tsc --noEmit -p .` (exit 0); `tests/world/by-place.test.ts` 10; `tests/world/look.test.ts` 8; `tests/world/outside.test.ts` 22.
- Other places, rough tier, 1280x720, main `8f77a8ff6` against `ada8a63d`, pixels differing: `boardwalk.test` 0, `boardwalk.look` 0, `crossing.test` 0, `causeway.test` 0, `gate.test` 0, `escape.test` 0, `hands.test` 0.
- The judged view, preview, against main: 918,797 of 921,600 pixels differ (the air lies over the whole frame).
- Means of the upper third of the frame, preview, of 255: right third, main (215,204,183), the build (205,186,156), S01 (210,175,132); middle, (127,110,88), (121,97,70), S01 (155,130,101); left, (118,101,80), (113,88,63), S01 (129,121,112). The middle and the left are darker than S01 and stay so. These are means, not a score.
- The frame's cost, preview, 1280x720, by the still's own line: main 111.20 s to draw; the build 109.99 s to draw and 1.26 s to load. No triangle and no byte of a model changed.
- Free disk at the hand-in: over 9,000 MB.

## A try that was not handed in: the water by place (round 3)

`agent/landing-quality-water` at `4c5e23a1` (a row for area 1 in `water.byArea` of `config/look.json`, read in `src/world/look.ts`, drawn in `src/world/outside.ts`, with `tests/world/water-by-place.test.ts`). The lead's ruling of 3:28 PM MT (the deputy's note n4654): an even glinting ripple laid over the whole area like a filter does not pass; ripples must have a cause the rule names and die away with distance. The try as built is that even ripple, so it was not handed in. It stays on its own branch and lands from there by nothing. Its two pictures in this folder, for the record only: `try-water-4c5e23a1-landing.test-preview-1280x720-pair.png` (left the try, right main `8f77a8ff6`) and `try-water-4c5e23a1-landing.test-preview-1280x720-beside-S01.png` (the try beside S01). The sky row of round 2 (`ada8a63d`) was split by its readers and does not land as is: `432591c9` on `agent/landing-quality` puts row 1 of `fog.byArea` back to main's four numbers.

## Round 4, handed in Dec 12, 2026, 4:18 PM MT

The fault taken: the boat. The readers' words (the lead's rulings of 3:28 PM and 3:32 PM MT, the deputy's notes n4654 and n4659): round 1's bow reads as "a flat grey slab with a rope coil, a floating flat board: no sides, no bow shape, no wet planks, far smaller than the picture's skiff"; "the rope a thin yellow hose".

A known difference this round does not close, by the lead's ruling (the deputy's note n4669): the boat's size in the frame. The view's camera and `src/scenes/landing/boat.test.ts` stay as they are; the boat's part of the frame is its lowest rows (from row 587 down), where S01's boat fills the lower third. MEASURED by code from `world/layout.json`: S01's thwart stands at about row 504 of 720; to stand there the build's would have to lie 0.51 to 0.56 m over the boat's rim, where the test allows 0.15 m.

Head. `agent/landing-quality` at `3cba142f`, four commits over `432591c9`: `68dbc4cf` (the landing's two rows of the look, their colours), `c645ad80` (the file and its row of the table), `0fea70c0` (`npm run parts`, a commit of its own), `3cba142f` (one line added at the end of `ASSETS.md`, the deputy's yes n4676; the file had 1,182 lines, not 869 as my ask said: 869 is the number of take 1's line). Bake: `agent/landing-quality-bake` at `7fc012ea` (the script at `7484b3e0`).

Pictures in this folder, unmarked, each panel the judged view's own command at preview, 1280x720, tick 600, seed 1936 (`npm run still -- --scene world --view landing.test --tier preview --width 1280 --height 720`), JPG of quality 92:

- `r4-landing.test-preview-1280x720-pair.jpg`: the before and after pair. The left side is p1, the right side is p2. One is main `8f77a8ff6`, the other the build at this round's head.
- `r4-landing.test-preview-1280x720-beside-S01.jpg`: the build (left) beside the approved picture S01, scaled to 1280x720 (right).
- `r4-landing.test-preview-1280x720-three.jpg`: three panels: round 1 (`95d9b0e0`), round 4 and S01, in an order the deputy alone has.

What changed, in ten lines:

1. `public/models/boardwalk/landing-flat-boat.dressing.glb` made again (take 2 of the landing's own bake): 2,696 to 6,716 triangles, 178,360 to 411,268 bytes; its row of `landing.models.json` takes the two numbers.
2. In it, new: a top strake on each side, on its edge on the hull's rim, leaning out by about 40 degrees, the whole boat long (the boat's sides, wider at the top: 1.44 m across where the hull is 1.2 m).
3. New: a board on its edge across the bow and one across the stern, between the strakes (the square bow).
4. New: a thwart across the bow, 0.16 m broad, its top 0.093 m over the rim; and a short deck of five planks fore and aft under and behind it, 0.04 m over the rim, on a bearer, wetter than the thwart; between thwart and deck the thwart's rear face stands in shade, as the dark under S01's thwart does.
5. The rope: 0.03 m to 0.042 m thick, its lay deeper; it lies from the thwart's top over the thwart's rear edge down into a loose coil of 2.75 turns on the deck; both ends frayed into six strands.
6. `config/look.json`, the landing's own two rows only: `boat-wood` colour [0.3, 0.28, 0.25] to [0.34, 0.37, 0.47]; `hemp-rope` colour [0.42, 0.33, 0.2] to [0.3, 0.27, 0.24]; each with its LOG line and what was measured.
7. The hull stays the escape's one made file; no test, no code, no view, no camera changed. `landing-step-off.glb` is written by the changed script with take 1's bytes.
8. Seen beside S01: the bow now reads as the front of a grey boat with sides, a thwart, planks with seams and a rope hanging from the thwart. Not closed: it is small and low in the frame; the thwart does not shine with the sky as S01's does; the boards carry no puddles a reader would name.
9. Said as it is, for the walk: the walker's floor in the boat is y -1.1, and the bow step's box (footing -0.9) begins at z 65.21 (MEASURED by code from the layout's path and `units.landing.build.stairs.step-off`). The deck begins at z 65.5: for some 0.3 m the walker's legs pass through planks whose top lies 0.24 m over that floor; from the step's box on, the deck, the thwart and the rope lie 0.04 to 0.14 m over the step's footing, if that footing holds from the box's start (not checked). On main the legs pass through the hull's bow wall (0.2 m over the boat's floor), in round 1 through the boards (0.255 m). Whether any view draws the walker's legs there: UNKNOWN, not looked for.
10. Whose things were left alone, by the deputy's note n4664: the posts, the trunks and their moss, the lantern, the blade.

MEASURED:

- Tests, one at a time, all green: `npx tsc --noEmit -p .` (exit 0); `src/scenes/landing/boat.test.ts` 5; `src/scenes/landing/models.test.ts` 7; `src/scenes/landing/boat-way.test.ts` 4; `src/scenes/landing/landing.test.ts` 12; `tests/world/look.test.ts` 8; `tests/world/tables.test.ts` 2. No test changed.
- The file's reach: its points lie from [2.378, -0.970, 64.819] to [3.821, -0.766, 69.476]; the boat's box is x 2.5 to 3.7, y -1.35 to -0.9, z 64.95 to 69.45; the most out of it: 0.134 m over the rim, 0.131 m past the bow end, 0.122 m aside (the test allows 0.15 m; the script stops at 0.145 m). Baked three times, the same bytes each time.
- Other places, rough tier, 1280x720, main `8f77a8ff6` against this head, pixels differing: `boardwalk.test` 0, `boardwalk.look` 0, `crossing.test` 0, `causeway.test` 0, `gate.test` 0, `escape.test` 0, `hands.test` 0, `logrun.test` 0, `roots.test` 0, `flooded.test` 0, `flooded.under` 0, `sideroom.test` 0, `heart.test` 0, `spider.test` 0 (fourteen views, each 0 of 921,600).
- The judged view against main: at rough 53,917 of 921,600 pixels differ, all inside x 493 to 1064, y 587 to 719; at preview 54,120 of 921,600 pixels differ, all inside x 492 to 1064, y 587 to 719 (the bow step of round 1 and the boat). Against round 1 (`95d9b0e0`), preview: 46,162 pixels, all inside x 492 to 1064, y 621 to 719. No pixel above row 587 differs from main.
- The frame's cost, preview, 1280x720, by the still's own line, drawn alone: main 111.20 s to draw; this head 111.08 s to draw, 1.28 s to load.
- Hosted: the sum of the bytes under `public/` by git's trees: main `8f77a8ff6` 533,085,252; this head 533,402,585; added 317,333 (round 1 added 84,425 of them; this round 232,908).
- Free disk at the hand-in: 9,416 MB.

## A try on a line of its own: the landing's air by the side looked to (round 5), handed in Dec 12, 2026, 4:49 PM MT

A try from which nothing lands (the deputy's notes n4659, n4684, n4690). Branch `agent/landing-quality-sky`, head `6cec4f61883aeed7aeb07093e2a8ffa640e9be3d`, cut from round 4's head `3cba142f`: so its boat is round 4's, and against round 1 it differs by the boat as well as by the air. Shared files of the world are changed on it, by the deputy's yes for the try alone; whether it may ever land is the lead's ruling.

The fault taken: the air of the landing has one colour to all sides, a pale warm wall; S01 has the gold glow toward the sun at the upper right and cool grey mist at the left. Round 2 moved the whole air toward gold and two readers split on it.

Pictures (JPG 92, unmarked; every panel preview, 1280x720, tick 600, seed 1936, `landing.test`; S01 scaled to 1280x720):

- `try-sky-6cec4f61-landing.test-preview-1280x720-pair.jpg`: p1 left, p2 right: main `8f77a8ff6` and this head. Which is which went to the deputy alone.
- `try-sky-6cec4f61-landing.test-preview-1280x720-three.jpg`: round 1 (`95d9b0e0`), this head and S01, in an order that went to the deputy alone.

What changed, in ten lines:

1. `config/look.json`, row "1" of `fog.byArea`, four numbers, a LOG line in each note: `skyScatter` 0.52 to 0.4; `sunScatter` 0.8 to 0.42 (the ask named 0.5: trial draws at 0.5 and 0.42, 0.42 kept, the glow burns out less); `sunPale01` 0.1 to 0; `ambientTint` [1.5, 1.1, 0.7] to [1.85, 1.02, 0.55] (the ask named [1.75, 1.06, 0.6]).
2. A new table `fog.bySide`, one row, "1": `ambientTintAway` [1.75, 1.6, 1.45], `awayFromSunDeg` [12, 38], `fromEdgeM` [12, 20], each with its note and its trial draws. No key is added to `fog.byArea`.
3. `src/world/look.ts`: a reader of the table (type `AirBySide`); a file without the table reads as before, with `fog.bySide` empty.
4. `src/world/outside.ts`: `airSideAtOf` beside `outsideAtOf` (which gives what it gave), `airSideNumbers`, `airAwayShare`, `setAirSide`; two new uniforms of the mist pass.
5. In the mist pass the air's own light is mixed once per pixel, before the march, between the place's tint and the away tint, by the bearing looked along against the sun's on the ground (a smooth step of the cosine between the row's two bearings, alike to either side of the sun), behind the guard `if (uAmbientAway.w > 0.0)`: where no row holds, the share is 0 and no line of it is taken.
6. `src/world/index.ts`: one line beside `outside.setPlace(...)`.
7. `tests/world/air-by-side.test.ts`, new, 9 tests, and its line in `tests/QUICK-SET.txt`. No existing test changed; `tests/world/by-place.test.ts` untouched and green.
8. The sun's light in the mist (the shafts), the sky's dome, the sun's disc, the water, the trunks, the posts, the moss, the lantern and the blade: no row and no line of theirs changed.
9. Kit: `kit/04-LOOK.md` line 47 says of the outside's soft light "pale grey-gold and cooler away from the sun"; the try goes with that sentence and bends none that I found (READ, lines 16 to 125 of that file for fog, mist and haze).
10. Seen beside S01: the left of the frame now stands in grey mist and the right in gold with soft shafts, where main and round 1 stand in one pale cream all over. Not closed: the gold lies broad over the whole right of the frame and is not gathered behind the main post; no sun's disc (the sky try's, not this one's); the trunks stay red-brown where S01's are grey-brown (not mine to touch; the grey air takes only the far ones toward grey); the upper middle is darker than S01's.

MEASURED:

- Tests, one at a time, no draw running beside them, all green: `npx tsc --noEmit -p .` (exit 0); `tests/world/air-by-side.test.ts` 9; `tests/world/by-place.test.ts` 10; `tests/world/look.test.ts` 8; `tests/world/outside.test.ts` 22; `tests/world/tables.test.ts` 2; `tests/world/glow.test.ts` 9; `tests/world/low-mist.test.ts` 5; `tests/world/open-sky.test.ts` 11; `tests/world/spread.test.ts` 4; `tests/world/air.test.ts` 27; `tests/world/over-air.test.ts` 2; `tests/world/index.test.ts` 37; `tests/world/alligator-trial.test.ts` 15; `tests/world/exposure-blend.test.ts` 3; `tests/world/wear.test.ts` 4; `src/scenes/landing/landing.test.ts` 12.
- The new test against broken copies of the code, nine tried, the test red on each: the guard taken out of the pass; the two bearings swapped in the pass; the march taking the old light; the row holding everywhere; the away share the wrong way round; a share where there is no row; the bearings not checked by the reader; a row for an area the layout has not let through; the table not read.
- Other places, rough tier, 1280x720, main `8f77a8ff6` against this head, pixels differing: `boardwalk.test` 0, `boardwalk.look` 0, `crossing.test` 0, `causeway.test` 0, `gate.test` 0, `escape.test` 0, `hands.test` 0, `logrun.test` 0, `roots.test` 0, `flooded.test` 0, `flooded.under` 0, `sideroom.test` 0, `heart.test` 0, `spider.test` 0 (fourteen views, each 0 of 921,600).
- The judged view: against main at rough 917,254 of 921,600 pixels differ, over the whole frame (x 0 to 1279, y 0 to 719); at preview 917,497, the whole frame; against round 4 at preview 912,791, the whole frame. The air lies before everything in the view.
- Means of the upper third of the frame, preview, right, middle, left: main, round 1 and round 4 alike (215,204,183), (127,110,88), (118,101,80); this head (203,181,148), (123,96,70), (112,105,100); S01 (210,175,132), (155,130,101), (129,121,112). Blue over red at the left: main 0.68, this head 0.89, S01 0.87; at the right: main 0.85, this head 0.73, S01 0.63.
- Trial draws (rough, then one preview), in the notes of the row as LOG lines: `ambientTintAway` [0.9, 1.0, 1.12] with `awayFromSunDeg` [8, 40]; [1.3, 1.42, 1.55] with [12, 48]; [1.5, 1.58, 1.68] with [12, 48] and with [12, 38] (too blue at the left); [1.75, 1.6, 1.45] with [12, 38], kept.
- The frame's cost, preview, 1280x720, by the still's own line, drawn alone: main 111.20 s to draw; round 4 111.08 s; this head 108.11 s to draw, 1.29 s to load.
- Hosted: the sum of the bytes under `public/` by git's trees: main 533,085,252; this head 533,402,585; added against main 317,333, all of it rounds 1 and 4; this try adds 0.
- Free disk at the hand-in: 9,383 MB.

READ, on the walker's legs in the boat (the deputy's note n4684): `kit/02-SUBJECT.md` line 369: "The walker's body is not drawn. Only the hands are drawn, and the things that ride on the walker, in their places". `src/hands/parts.json` is the one list of the walker's drawn parts (unit `hands`). So no legs are drawn in any judged view or film shot, and none can be seen through the deck or the thwart. UNKNOWN: whether a thing that rides on the walker (the lantern on its hook, the machete in its sheath) comes as low as 0.24 m over the boat's floor on the way to the bow; not measured.

Owned: at the start of this round `tsc` ran once beside a trial draw, before the lead's rule of one draw job at a time reached me (n4690); no build and no test has run beside a draw since. The trial was a look at colours, not a count or a cost.

## A try on a line of its own: the landing's water by cause, the boat's wash (round 6), handed in Dec 12, 2026, 5:25 PM MT

Waits on its branch for the lead's ruling: `kit/04-LOOK.md` line 29 says the water is "Brown-black and still"; the try lets the landing's water ripple and glint where the boat's rings have run. A try from which nothing lands (the deputy's notes n4654, n4659, n4705, n4710). Branch `agent/landing-quality-water`, head `f93e7de888f47b2d3a36dd80956ac1f4057c2560`; round 4's head `3cba142f` is merged into it, so its boat is round 4's.

The fault taken: the water lies flat where S01's is rippled around the boat.

Plainly: the gain at the judged view is small. A patch of chop left of the bow, at the frame's lower edge, and nothing more. The reason is in the cause itself (below, 9 and 10), and I do not expect more from numbers.

Pictures (JPG 92, unmarked; every panel preview, 4 samples, 1280x720, tick 600, seed 1936, `landing.test`; S01 scaled to 1280x720):

- `try-water-f93e7de8-landing.test-preview-1280x720-pair.jpg`: p1 left, p2 right: main `8f77a8ff6` and this head. Which is which went to the deputy alone.
- `try-water-f93e7de8-landing.test-preview-1280x720-three.jpg`: round 4 (`3cba142f`), this head and S01, in an order that went to the deputy alone.
- `stills-03/a.jpg`, `b.jpg`, `c.jpg`: the single stills of this head, round 4 and main, in an order that went to the deputy alone.

The row, word for word. Old (main `8f77a8ff6`): `config/look.json` has no `water.byArea`. New (this head): `water.byArea`, row "1", as round 3 had it at `4c5e23a1`, no number changed in this round: `rippleSlope` 0.08; `rippleLengthM` [0.06, 0.4]; `rippleSpeedMps` [0.05, 0.22]; `rippleHeadingDeg` [90, 40]; `rippleBend` 0.25; `glint01` 0.9; `glintColour` [0.5, 0.49, 0.48]; `glintLean` [0.02, 0.11]; `glintGraze` 1.5; `glintFarLengthM` 0.15; `glintFar01` 0.26; `glintMirror` [0.05, 0.35]; `glintMirrorFloor01` 0.3; `fromEdgeM` [12, 20]. No other row of the look file differs from round 4's.

What changed, in ten lines:

1. `src/scenes/landing/wash.ts`, new, and one line of `src/scenes/landing/draw.ts`: the landing's folder hands the boat's marks to the water, as the alligator's folder hands its own (`marks` of `src/core/draw.ts`). The engine draws them; the landing draws nothing of them.
2. The marks: one wake at the bow while the boat glides, heading along the boat's line, as fast as the boat goes on from that tick; and a ring at each whole second of the glide, where the bow was then, as strong as the share of its first speed the boat still had, kept as long as the walk keeps a ring of the walker (`walk.ringKeepSeconds`). None in a walk that did not begin with the glide, none once the boat has left. No number of its own.
3. First trial, the marks alone (MEASURED, two rough draws): the engine's rings are barely to be seen at the judged view, even at full strength. A ring's crest falls as 1 over (1 + distance), it has no glint, and the flat water there mirrors dark trunks. I said so to the deputy and changed the way (n4710's yes).
4. `src/world/outside.ts`: round 3's ripples and glint of the place (`water.byArea`) are no longer laid evenly. They are drawn by the wash alone: the sum, read in the rings' own loop, of each ring's strength, for as long as it lives, inside the round it has run over, to the whole at the most. Where no ring has run the wash is 0 and the water is the file's own.
5. The place's bend of the mirror is mixed in by the same share (`uPlaceBend` beside `uBend`); round 3 set it for the whole frame. `washOf` states the sum in code for the test.
6. `src/world/look.ts`, `src/world/index.ts`, `tests/QUICK-SET.txt`: as round 3 had them, unchanged in this round.
7. Tests, mine and new: `src/scenes/landing/wash.test.ts` (8); `tests/world/water-by-place.test.ts` (round 3's 7, three of its lines moved to the wash, and 2 new cases). No existing test of main changed; `tests/world/by-place.test.ts` untouched and green.
8. So a ripple of the place has a cause the rule names: the boat's rings, and in area 1 the walker's and the alligator's as well. It dies with the ring's age (the look file's `ringLifeSeconds`) and ends where the ring's round ends. No even layer.
9. Why the gain is small, READ and reckoned from the marks as a test printed them: at tick 600 the boat has just come to rest. It slowed evenly from 1.6 m/s; its rings run at the look file's 0.55 m/s, so the boat outran them almost to the end. The newest eight rings (`ringMax`) reach 0.9 m ahead of the bow's rest at the most. The view's nearest water lies 3 m ahead of the eyes, at the bow: only its lower left corner is inside a round.
10. Not closed, and not closable by this cause at this tick: S01's water is rippled over the whole near field, left and right, some 6 m out. Nothing in the scene has stirred that water by tick 600. Laying it there would be the even layer of round 3. This is for the lead's ruling: either S01's wide ripple is a known difference between the view and its picture, or the rule names a cause that reaches it.

MEASURED:

- Tests, one at a time, no draw running beside them, all green: `npx tsc --noEmit -p .` (exit 0); `src/scenes/landing/wash.test.ts` 8; `tests/world/water-by-place.test.ts` 9; `src/scenes/landing/boat.test.ts` 5; `boat-way.test.ts` 4; `landing.test.ts` 12; `models.test.ts` 7; `tests/creatures/alligator-marks.test.ts` 6; `src/walk/marks.test.ts` 9; `src/walk/rings.test.ts` 8; `tests/core/water-marks.test.ts` 4; `tests/core/standins.test.ts` 39; `tests/world/judged-wakes.test.ts` 1; `tests/world/index.test.ts` 37; `tests/world/by-place.test.ts` 10; `tests/world/look.test.ts` 8; `tests/world/outside.test.ts` 22; `tests/world/tables.test.ts` 2; `tests/world/afloat.test.ts` 11.
- The two tests against broken copies of the code, twenty tried. Red on nineteen: every ring at full strength; a ring every other second; rings kept for ever; a wake at rest; the wake left at the start; rings that ride with the boat; marks at the gunwale, not on the water; the wake heading backwards; the folder handing no marks; ripples laid evenly; glint laid evenly; bend laid evenly; the wash past the whole (lines, and code); the wash never dying (lines, and code); the wash everywhere; the bend set for the whole frame; ripples straight into the slope. Green on one, which changes nothing the code does: rings born after the glide have no strength, since the boat has no speed then, and are dropped either way.
- Other places, rough tier, 1280x720, main `8f77a8ff6` against this head, pixels differing: `boardwalk.test` 0, `boardwalk.look` 0, `crossing.test` 0, `causeway.test` 0, `gate.test` 0, `escape.test` 0, `hands.test` 0, `logrun.test` 0, `roots.test` 0, `flooded.test` 0, `flooded.under` 0, `sideroom.test` 0, `heart.test` 0, `spider.test` 0 (fourteen views, each 0 of 921,600).
- The judged view: against round 4 at rough 43,490 of 921,600 pixels differ, inside x 0 to 1279, y 517 to 719 (against main 97,061, the same box); at preview 45,229 of 921,600 pixels differ, inside x 0 to 1279, y 499 to 719, of which 1,329 by more than 8 levels of 255 in any channel (inside x 300 to 1236, y 615 to 719) and none by more than 24. Against main at preview 98,830, inside the same box (round 4's boat and round 1's step with it). No pixel above row 499 differs.
- The frame's cost, preview, 1280x720, by the still's own line, drawn alone: main 111.20 s to draw; round 4 111.08 s; this head 107.68 s to draw, 1.39 s to load.
- Hosted: the sum of the bytes under `public/` by git's trees: main 533,085,252; this head 533,402,585; added against main 317,333, all of it rounds 1 and 4; this try adds 0.
- The film: the marks also change what the film's first seconds draw at the landing (a wake at the bow and the wash behind it while the boat glides). No input of the performer's take and no state of the walk changes: marks are drawn, not walked. Not drawn by me: no film render.
- Free on the machine at the hand-in: work disk 9,355 MB, memory disk 3,979 MB, memory available 7,223 MB.

Owned: commit `ac8e9f32` on the try's branch (the revert that brought round 3's row back) carries no `Co-authored-by` trailer: `git revert` wrote its message and I pushed it before I saw. It cannot be set right without a forced push, which is forbidden; every other commit of mine carries the trailer once.

READ, on the lantern at the post (the lead's question in the deputy's note n4722): lit. `kit/02-SUBJECT.md` line 145: "Area 1: lit, hanging on the iron hook of the same mooring post"; `config/showcase.json` `hands.items.lantern.foundAt`: "the landing, lit, on its hook"; `src/hands/light.ts` (its head, lines 6 to 11) gives the flame where the state has the lantern, "on the hook of the post where it waits" among the places, and no line puts it out. At tick 600 of the preset `start` with no input nobody has lifted it, so by the code it hangs there lit; that the reader saw it "unlit" is how the light is drawn at this view, which is the hands' and the look's, not a state of the walk. Where: `world/layout.json`, area 1, the solid "Near mooring post (machete stuck in its top, iron hook with the lantern)", centre [3.79, -0.95, 64.38], 0.2 by 2.5 by 0.2 m, its note "Top 1.0 above the deck": the layout names the post and gives the hook no height and no side. Those are the config's, `hands.build`: `foundAt.lantern` "hook", which its note reads as "hung at its side toward the nearest point of the path"; `postHookBelowTopM` 0.15 (the lantern's top 0.15 m under the post's top, so with `lanternBodyM` 0.3 tall the lantern hangs from 0.85 down to 0.55 m above the deck); `postHookOutM` 0.125 m out from the post's side. S01 has it low on the post's front, below the deck's height, over the water. Not touched by me.

## Round 7, handed in Dec 12, 2026, 6:12 PM MT

The fault taken: the boat, point a of the blind reader's list (the deputy's note n4722). The reader's words: "a thin sliver", no floor seen; "cold pale blue-grey", "looks pasted in"; a ragged pale edge at its left end (x 495-520, y 640-720); a bright white patch at its lower right (x 975-1000, y 700-720); a leftover strip of mossy plank between boat and dock (x 670-870, y 598-625).

Not closed, and not closable by me inside the bounds: "a thin sliver" and "no floor seen". READ and reckoned from `world/layout.json` and the view: the camera stands 1.39 m over the boat's rim and looks 9 degrees down; the frame's lowest ray meets the rim's height 2.5 m ahead, the bow ends 2.66 m ahead. What lies in the boat stands 0.136 m over the rim and 0.128 m past the bow; `src/scenes/landing/boat.test.ts` allows 0.15 m. More boat in the frame needs the camera, the boat's box or the test (the deputy's note n4669: a known difference).

Head. `agent/landing-quality` at `aac0c89b7613f8c0fa9c96f75473e7673b1edce0`, three commits over round 4's `3cba142f`: `config/look.json` (the row `boat-wood`), the two files and their rows of `landing.models.json`, `npm run parts` (a commit of its own). Bake: `agent/landing-quality-bake` at `83999487` (the numbers at `290e11d1`, take 3 logged). `ASSETS.md` has no line for take 3 yet: it waits on the deputy's yes.

Pictures, folder `stills-04/`: three single stills, unmarked, JPG of quality 92, each the judged view's own command at preview, 1280x720, tick 600, seed 1936 (`npm run still -- --scene world --view landing.test --tier preview --width 1280 --height 720`): `a.jpg`, `b.jpg`, `c.jpg`. Beside each, unedited, the PNG it was made from and the still tool's record of it (`a.png`, `a.record.json` and so on): the record names the commit. Which is which went to the deputy alone. The approved picture is `references/approved/"Swamp Temple Expedition - SR1 01 Landing - 2720x1530.png"`.

What changed, in ten lines:

1. `config/look.json`, the landing's own row `boat-wood` only, each number with its LOG line: `colour` [0.34, 0.37, 0.47] to [0.42, 0.39, 0.4]; `roughness01` 0.7 to 0.85; `furrow01` 0.3 to 0.15; `reliefM` 0.002 to 0.001; `seamM` 0.21 to 0; `lichen01` 0.05 to 0; `wetGloss01` 1 to 0.15. The row is worn by the boat's dressing file alone.
2. Why the colour: the shaded upright faces (the thwart's front, the bow board's inner face) read slate blue beside the warm frame. The thwart's shaded front, preview, mean of 0 to 255: (61, 61, 59) before, (75, 68, 56) after, S01's (61, 54, 49). Its top: (106, 100, 90) before, (112, 98, 78) after, S01's (158, 145, 135).
3. Why the relief, the furrows, the seams and the lichen: the tops carried a salt-and-pepper speckle, the right rail a chequer of lit and unlit points at preview (the fine relief under a sun that grazes it), and the look's own seams every 0.21 m fell across boards that have their own edges. By crops at four times: gone.
4. The white patch was the sun mirrored on the boards, on the sun's own bearing (19 to 20 degrees right of the eye's line), brightest at the wet ends of the thwart and of the deck beside the right rail. x 975 to 1000, y 700 to 720: (177, 164, 142) before, (134, 115, 90) after; the deck beside it (98, 86, 69). A lighter place is still there; it no longer reads white.
5. `landing-flat-boat.dressing.glb`, take 3: the strakes lean out less (their top 0.095 m to 0.07 m outside the hull), with less ragged edges, fainter stains and drier faces; the thwart 0.16 m to 0.19 m broad (S01's is broad), the rope's points and the coil moved back by as much; every board's ends and the deck's seams drier. 6,716 to 6,736 triangles, 411,268 to 412,616 bytes.
6. The left end (x 497 to 518, y 655 to 710): (129, 118, 106) before, (89, 79, 63) after: the left rail's inner face, turned to the sun, was pale and striped by its stains.
7. `landing-step-off.glb`, take 3: the low step keeps one board, the one nearest the boat, which the bow's board hides in this view, on two short bearers that begin behind the line the eye sees over the bow. The board of round 1 that lay in view between dock and bow is gone: that was the reader's mossy strip. 440 to 300 triangles, 28,632 to 20,840 bytes. The walk's footing is the config's step and is unchanged.
8. Said as it is: with the strip gone, the square beam end under the dock's front edge (point f; x 735 to 785, y 560 to 620) hangs over open water and shows more. It is on main too (READ: the same in main's still); it is not one of my step's bearers; it lies in `public/models/boardwalk/landing-landing-platform-of-the-dock.glb`, which is not mine to change.
9. Said as it is: S01's floor planks shine wet. The duller boards read nearer to me than a shine that falls at the frame's edge as a white patch, but the wet look of S01's boat is further off than before.
10. No code, no test, no view, no camera, no other row of the look changed. The posts, the trunks and their moss, the lantern and the blade were left alone.

MEASURED:

- Tests, one at a time, all green: `npx tsc --noEmit -p .` (exit 0); `src/scenes/landing/boat.test.ts` 5; `models.test.ts` 7; `landing.test.ts` 12; `boat-way.test.ts` 4; `tests/world/look.test.ts` 8; `tests/world/tables.test.ts` 2; `tests/scenes/hero-waters.test.ts` 10; `tests/tools/parts.test.mjs` 38; `parts-hash.test.mjs` 11; `parts-planned.test.mjs` 11; `tests/core/page-lines.test.ts` 9 (it opens no page). No test changed or added.
- The files' reach: the dressing's points lie from [2.401, -0.970, 64.822] to [3.799, -0.764, 69.473] (the boat's box: x 2.5 to 3.7, y -1.35 to -0.9, z 64.95 to 69.45; the most out of it 0.136 m over the rim, 0.128 m past the bow end, 0.099 m aside; the test allows 0.15 m). The step's from [2.901, -1.039, 64.448] to [3.739, -0.911, 64.767], inside the step's own box (the script stops otherwise). Baked three times, the same bytes each time.
- Other places, rough tier, 1280x720, main `8f77a8ff6` against this head, pixels differing: `boardwalk.test` 0, `boardwalk.look` 0, `crossing.test` 0, `causeway.test` 0, `gate.test` 0, `escape.test` 0, `hands.test` 0, `logrun.test` 0, `roots.test` 0, `flooded.test` 0, `flooded.under` 0, `sideroom.test` 0, `heart.test` 0, `spider.test` 0 (fourteen views, each 0 of 921,600).
- The judged view. Against main: rough 52,249 pixels differ, inside x 501 to 1056, y 587 to 719; preview 52,464, inside x 501 to 1057, y 587 to 719. Against round 4 (`3cba142f`): rough 51,938, preview 52,158 (44,963 of them by more than 8 levels), inside x 492 to 1064, y 593 to 719. No pixel above row 587 differs from main.
- The frame's cost, preview, 1280x720, by the still's own line, drawn alone: main 111.20 s; round 4 111.08 s; this head 109.10 s to draw, 1.27 s to load.
- Hosted: the sum of the bytes under `public/` by git's trees: main `8f77a8ff6` 533,085,252; round 4 533,402,585; this head 533,396,141: 310,889 over main, 6,444 fewer than round 4.
- Free at the hand-in: work disk 9,306 MB.

## After round 7: two steps written and tried, not laid (Dec 12, 2026, 7:03 PM MT)

Why this is no round: points e, f and g of the reader's list (the deputy's note n4722) are drawn by files that are not mine to change. MEASURED by laying each file's triangles on the judged view (1280x720): e, the hard block of moss at x 55 to 90, y 0 to 75, is one bunch of tresses of `public/models/boardwalk/landing-trunk-left-far.glb`, 8.7 m before the eye; f, the planks and the beam stub, is `landing-landing-platform-of-the-dock.glb`, and the far run `landing-boardwalk-first-run-from-the-platform.glb`, all wearing the surface `dock-and-boardwalk-wood` that every boardwalk shares; g, the trunks, are the seven `landing-trunk-*` files and the boardwalk's own. Both asks went to the lead through the deputy (notes n4774 and n4776); nothing is laid into `public/` and no shared file is changed on any branch until his word.

Head. `agent/landing-quality` at `859bea50f846a2922e66b06012d7cae061ee927d`: round 7's `aac0c89b`, main `bd5306b05` merged in (a merge, `f17b07fb`; `npm run parts` after it: unchanged), and one line added at the end of `ASSETS.md` for take 3 (the deputy's yes, n4774). The scripts: `agent/landing-quality-bake` at `bb78357281ab63708f058cc713328af269969df3`.

The merge of main, MEASURED at rough, 1280x720, round 7's head against the merged head: `landing.test` and thirteen other views 0 pixels each; `spider.test` 39,838 (main's own batch 199, the spider's rear).

Step 1, the moss card (e). `pipeline/blender/landing/moss_feet.py`, row `mossFeet` of `shapes.json`. No Blender. Each tress of `hanging-moss` in `landing-trunk-left-far.glb` of which the camera of `landing.test` sees a point in its frame (35 of 507) is stretched down from its own top by a share of its own (0.58 to 1.82 times, drawn from the config's seed and the file's name; no foot under 0.6 m) and narrows to 0.12 of its width at its foot. Tops stay; 5,070 points and 4,056 triangles before and after. The file: 1,208,436 bytes, sha256 `3f3b86e584329d45e3f067f02cd20f46a2de3116f3cfe4a599977ec3e5c9439f` before; 1,208,452 bytes, sha256 `4000fd13b3591765a79b53e61e8e874d0cb0bbe780ccc81319bafc9fe9f2a859` after, the same in two runs. Bytes differing in the file: 2,259, all in the moss's points; the 16 bytes more are the two lines of the points' least and most, written out longer.

Step 2, the beam stub (f). `pipeline/blender/landing/bearer_ends.py`, row `bearerEnds`. No Blender, nothing drawn by chance. The two bearers under the planks of `landing-landing-platform-of-the-dock.glb` that end past the front plank's face (to z 64.472 and 64.476; the plank's face at 64.436) are drawn in along their length about their rear ends so that they end at z 63.7, and the two end boards move back with them. Only z of those points changes; 6,072 points and 7,276 triangles before and after; no plank and no post moves. The file: 386,724 bytes, sha256 `31d199b9b058c2fba6629cdd4a60379eedfdbd6e6c0a3085946b441b648c1fcf` before; 386,724 bytes, sha256 `d085a57dd78df5f1ae849d7074e114482c4d4a68aa0e8c72aeaa8afaf9e6947f` after, the same in two runs. Said as it is: my ask named z 64.0; the first trial at 64.0 left a sliver of the bearer under the plank at preview (SEEN), so the row stands at 63.7.

Which pixels move, MEASURED at rough, 1280x720, the merged head against the same head with both files in a scratch tree (restored after; `git status` clean): `boardwalk.test` 0, `boardwalk.look` 0, `crossing.test` 0, `causeway.test` 0, `gate.test` 0, `escape.test` 0, `hands.test` 0, `logrun.test` 0, `roots.test` 0, `flooded.test` 0, `flooded.under` 0, `sideroom.test` 0, `heart.test` 0, `spider.test` 0. `landing.test` 17,567: step 1 9,155 (x 53 to 195, y 0 to 719: the moss and its mirror in the water), step 2 8,412 (x 695 to 1279, y 555 to 719: the bearers and their shade on the water). The two were drawn together and are told apart by place: they lie 500 pixels apart. At preview against round 7: 20,901 (12,363 and 8,538), 10,169 of them by more than 8 levels.

`src/scenes/landing/models.test.ts`, run on the scratch tree with the trunk's row at its new bytes: 7 of 7 green, unchanged. If laid, the two rows of `landing.models.json` (the trunk's `bytes` 1,208,436 to 1,208,452; the platform's row unchanged in every number), `npm run parts` and one line of `ASSETS.md` change with them; no code, no test.

Pictures, folder `stills-05/`: two single stills, unmarked, JPG of quality 92 with the PNG and the record beside each, the judged view's own command at preview, tick 600, seed 1936. One is the trial with both steps (its record names the merged head with a tree that is not clean: the two files lay in scratch); the other is round 7 as handed in (byte for byte `stills-04/a`). The key goes to the deputy alone. The trial's frame cost 107.40 s to draw (round 7: 109.10 s).

SEEN in the trial by me, no score: the block is gone, the bunch hangs as points of uneven length; the stub is gone and nothing else of the dock moved. Still there, and not taken: the moss is dark and flat against the light (the surface `hanging-moss`, shared), the planks are soft (the shared surface), the far run and the trunks as before.

### The trial on a clean commit (the deputy's note n4789), Dec 12, 2026, 7:10 PM MT

A still is proved by a record that names a clean commit; the scratch trial's record named a tree that was not clean. So the two steps stand on a branch of their own, a picture-only trial, never joined, never landed, never a base: `agent/landing-quality-trial-two-steps` at `32212d1706c0766aebef9841201a6aed61dbfc2e`, one commit over `agent/landing-quality` `859bea50f`, which stays where it is. It holds the three scripts and `shapes.json` as on the bake branch `bb78357281ab`, the two made files (made on that tree by those scripts, twice, the sums above) and the trunk's row of `landing.models.json` at its new bytes. `parts/PARTS.json` and `ASSETS.md` are not changed there.

MEASURED on that commit, tree clean: `npx tsc --noEmit -p .` exit 0; each alone: `src/scenes/landing/models.test.ts` 7 passed (7); `boat.test.ts` 5 passed (5); `landing.test.ts` 12 passed (12); `boat-way.test.ts` 4 passed (4). Then `landing.test` at preview, drawn alone: 108.44 s to draw, 1.30 s to load; `stills-05/c.png` with `c.record.json`, unedited (the record: commit `32212d17…`, not dirty, `drawnBy.changed` false, tick 600, seed 1936, sha256 `922eb36dde3e2f364b3d75d56f412cd86177dd092e4df45f1c6458cfcd5eee79`). `c.png` is byte for byte `a.png`, the scratch trial's.

The register, read and put back (`npm run parts` on the trial's tree, the file compared with the commit's by entry, then restored; not committed): 0 entries added, 0 removed, 21 changed. All 21 are the landing's: each keeps the sum of the table `landing.models.json`, which changes (`b6c6a7dc…` to `49e04b6d…`) because the trunk's row carries 16 bytes more. Two of the 21 change by their own file's sum as well: `landing.landing-platform-of-the-dock` and `landing.trunk-left-far`. The other 19 by the table's sum alone: `landing.bed-under-the-landing`, `landing.boardwalk-first-run-from-the-platform`, `landing.flat-boat`, `landing.sunken-plank-beside-the-dock`, `landing.pale-roots-under-the-surface-beside-the-dock`, `landing.near-mooring-post-machete-stuck-in-its-top-iron-hook-with-the-lantern`, `landing.dock-post-far-right`, `landing.dock-post-leaning-left`, `landing.dock-post-far-left`, `landing.dock-post-centre-far`, `landing.dock-post-right-far`, `landing.boardwalk-post`, `landing.giant-trunk-beside-the-dock-left-of-the-boardwalk`, `landing.trunk-left`, `landing.trunk-right-of-the-boardwalk`, `landing.trunk-far-right`, `landing.trunk-right-near`, `landing.trunk-far-left`, `landing.step-off`. Said, not done: the 16 bytes are two numbers of the file's own list written out longer; a step that kept the file's byte count would leave the table as it is and change 2 entries, not 21.
