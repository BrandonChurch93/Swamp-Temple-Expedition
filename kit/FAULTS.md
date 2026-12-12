# Faults

One fault list a unit. It is carried from round to round and never started again from nothing (`kit/shared/quality-bar.md`, rules 38 to 45; `kit/07-QUALITY-BAR.md`, The severity scale). Started by the Builder in Phase 0, step 15, Dec 2, 2026, 6:29 PM MT. No unit has been judged yet, so every list reads `none`.

This file restates no rule. Where it and a kit file differ, the kit file is the plan.

## How a fault is written

One row a fault, under its unit (rule 39):

| No. | Found (round, MT) | Time in the clip | Place in the frame | Kind | How bad | Cropped picture | State | Words |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

- No.: the unit's name and a number from 1, for example `boardwalk-1`. A number is never used twice and a row is never removed.
- Time in the clip: where it was found in the unit's clip. A fault found on a still names the view in its place.
- Kind: one kind of the list below, by its name.
- How bad (rule 41): severe, major or minor, as the two fresh reviewers of the round found it. A note of Brandon's about the picture is severe and stands in his own words (rule 43).
- Cropped picture: the path of the crop. A crop is cut out and never enlarged, is at most 1568 pixels on its long side (`kit/PROGRESS.md`, Workspace record), and has nothing drawn on it.
- State: `open`, `fixed` or `declined`. `fixed` is written only on the word of a fresh reviewer who got the before and the after of that one place and the one question of rule 42; the team that made the fix never closes it. A note of Brandon's is closed only by him or by that check (rule 43). `declined` is written only as rule 45 and `kit/07-QUALITY-BAR.md`, What to do with a critic's issues, allow, with the reason beside it: the id of the settled point, or the line of `differences` in `world/layout.json`.
- Words: what the reviewer wrote, or Brandon's words with their time.

A fault that lies in the other team's folders also goes to `kit/REQUESTS.md` (rule 48).

## The kinds

The shared kinds (`kit/shared/quality-bar.md`, rule 40):

- Blurry where it should be sharp
- Stretched or smeared surface
- Visible seam or edge
- Flicker or pop
- Motion that stutters or floats
- One thing reads as another
- Parts pass through each other
- Empty or unfinished area
- Flat or plastic material
- Does not match the approved picture
- Picture and sound out of step

The kinds this project adds (`kit/07-QUALITY-BAR.md`, The severity scale, which says what each means):

- Looks like a game
- Moves like a machine
- Light does not come from a thing

No list of faults from earlier projects exists to check by name (rule 44; `kit/07-QUALITY-BAR.md`, The severity scale). So each unit is checked, before its first number, for every kind above, by name.

## The lists

### `landing` · The landing

none

### `boardwalk` · The boardwalk

none

### `crossing` · The crossing

none

### `causeway` · The causeway

| No. | Found (round, MT) | Time in the clip | Place in the frame | Kind | How bad | Cropped picture | State | Words |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `causeway-1` | No round: found by the lead's fresh helper on the first preview recording of the whole walk, Dec 9, 2026 (frames 08 and 22 of its paper); measured by `walk_builder` by code, 2:01 PM MT; listed on the lead's order of 2:05 PM MT | The first preview recording (the kept take `1854c0d3` on `232569946`): about tick 10,336 (causeway) and about tick 38,784 (escape, he looks out along the causeway) | Tick 10,336: 55,792 px of 518,400 (10.8%), in the lower half, across the paved way. Tick 38,784: 8,695 px, in the middle of the path, 12.3 m ahead | Empty or unfinished area | Not graded: no two fresh reviewers have seen it (rule 41) | none | `open` | The lead's fresh helper, Dec 9, 2026, frame 08 (causeway): "Four blank white slabs lie across the causeway in the foreground: no texture, plain placeholder blocks." Frame 22 (escape): "A heap of blank white blocks sits on the causeway: untextured placeholders." Cause, MEASURED by `walk_builder` (plain and ids stills at both ticks, 960 by 540, rough tier, none opened; the row and the code read by the deputy): both are one part, `causeway.thick-vines-that-close-the-way`, after the cut (4 swings, last pass tick 9655). The built file is drawn only while the vines are whole; the table `public/models/boardwalk/causeway.models.json` has no row for the cut state, so the grey pieces of the slot stand (`src/scenes/causeway/draw.ts`, lines 9 to 12). The cut state of the thick vines has no model. The row read `built`. The model is unbuilt work (the lead, 2:05 PM MT); the fault is closed only under rule 42. |
| `causeway-2` | No round: named by `scenes_near_builder` with the bake's take 168 (run 4:25 PM MT, Dec 9, 2026; this row written 4:37 PM MT), listed on the deputy's note n3584 of 4:02 PM MT, Dec 9, 2026 ("They lie still: the drift is owed, and the row and the list the quality round reads both say so") | No clip and no still: nothing is drawn. From the tick of the cut on (tick 9655 of the kept take of the whole walk), for as long as the causeway shows | Not measured in a frame (no still is drawn). In the world, from `world/layout.json` and the laid file by code: on the water left of the causeway's left kerb, beside the thick vines (z 15.67 to 16.95), 2.39 to 4.76 m left of the way's middle line | The builder's reading, no reviewer's: Empty or unfinished area (a motion the kit asks for is not made) | Not graded: no two fresh reviewers have seen it (rule 41) | none | `open` | `kit/02-SUBJECT.md`, line 97: "Cut through with machete swings; cut pieces fall and float." Line 229: "Cut pieces fall, and float where there is water". Two of the 21 cut lengths of the causeway's thick vines (`length-12`, `length-14` of `public/models/boardwalk/causeway-thick-vines-that-close-the-way.cut.glb`) fall over the left kerb and come to rest on the water, their lowest points 0.0103 and 0.0086 m under the layout's water level. There they lie still: they do not drift, bob or turn. The drift is owed. It needs a pose by tick for a node at rest; the row of a fall has none, and whether a slot can carry one is asked of engine by the deputy (n3588, point 3). Renumbered by the lead, Dec 9, 2026, 4:58 PM MT: `scenes_near_builder` wrote this row as `causeway-1` on a base that held no row here; `causeway-1` is the white slabs, the row above. |

### `gate` · The gate

| No. | Found (round, MT) | Time in the clip | Place in the frame | Kind | How bad | Cropped picture | State | Words |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `gate-1` | No round: found in `scenes_far_builder`'s proof stills (its paper written Dec 9, 2026, 1:14 AM MT), measured by the deputy at 1:26 AM MT; listed on the lead's order of 1:50 AM MT | No clip: the last frame (951) of `scenes_far_builder`'s scratch take, the disc fitted, the door shut; the stand-ins view, preview tier, 1280 by 720, on main `6bb9734b2` | The hole in the door: 24,118 px carry the stand-in mark, all inside x 528 to 717, y 360 to 549 | Empty or unfinished area | Not graded: no two fresh reviewers have seen it (rule 41) | none | `fixed` | The stone disc fitted into the door's seat is drawn on main as the flagged stand-in cylinder (0.4 by 0.1 m), though the hands' built disc exists (`hands.disc`): in the ids still of the same frame 0 px carry that part's colour. The judged view `gate.test` (preset gate, tick 0) does not show it: 0 flagged px (MEASURED by the deputy, 1:43 AM MT, on main `84d4ced59`). Cause, STATED by `scenes_far_builder`: the page carries the config cut to the keys the folders list, and the key that names the hands' unit is on no list, so the built disc is handed back as nothing on the page. The mend awaits proof: `scenes_far_builder`'s `c86fd78e6` (one commit over main `84d4ced59`, four files of the gate's folder), since 2:08 AM MT `043b15744` with one test case more, not offered. On the mend's first tree (`97d596b2`) the same frame holds 0 flagged px and 23,252 px of the disc's colour (MEASURED by the deputy from far's stills). The lead, Dec 9, 2026, 1:50 AM MT: "When it lands, the fault of the disc drawn as a stand-in closes." Film pair of the seated frame (frame 951, film tier, 1280 by 720), measured by code by the deputy (its file of 2:50 PM MT, Dec 9, 2026) and again by the lead (2:56 PM MT): the ids stills differ at 24,180 px, none outside the box x 528 to 717, y 360 to 549. The plain stills differ at 24,693 px: 24,686 inside the box and 7 outside, each one px beyond it at the widest rows of the disc ((718, 449) to (718, 453), (527, 452), (527, 453)), largest channel difference 43, all seven darker after. No px differs farther than 2 px from a px whose id changed: of the 513 that differ where the id is the same, 507 lie within 1 px and 6 at 2 px. Cause stated by the builder, not settled: 16 samples a px in the film tier against one in the ids still. This is a measure of how far the fix reaches, not a closing. The fault stays open until a fresh reviewer under rule 42 answers, and that reviewer gets this line with the pair. Fixed, written Dec 9, 2026, 5:07 PM MT, by the deputy on the lead's word of 4:58 PM MT (rule 42). The fresh reviewer's answer, Dec 9, 2026, 4:50 PM MT, whole: "ANSWER: not there BEFORE: The seat holds a flat, featureless round of even grey-tan, with a thin paler rim along its upper right edge and no carving, shading or surface detail; it reads as a plain placeholder cylinder face. AFTER: The same seat holds a weathered grey-green stone disc with concentric carved rings, a ring of small dots, a centre boss, cracks, and squared lugs at left, right and bottom; it is lit and shaded like the stone around it. WHY: The blank uniform round is replaced by a visibly carved, textured disc of the same size and position, while the vines, door and recess around it look unchanged. Limit of this answer: judged by eye from the four plain-view pictures only; I did not see the checking view, so I cannot confirm that no px there still carries the stand-in mark." The count that limit names, MEASURED by the deputy, Dec 9, 2026, 5:06 PM MT, by its own draw: in the stand-ins view of the same frame (951 of `scenes_far_builder`'s scratch take, rough tier, 1280 by 720) on `main` `6a982c0a5`, 0 px carry the stand-in mark inside x 528 to 717, y 360 to 549, and 0 in the whole frame (the still's sha256 `68b805a9cc4f`). The lead's own recount of that still: one colour, 77 77 77, in all 921,600 px, 0 marked. The control, on the lead's word of 5:23 PM MT, MEASURED by the deputy, 5:26 PM MT: the same lean tree of `main` `6a982c0a5`, the same tool, tier, flag and reader, on frame 5168 of the deputy's own take of the whole walk (tick 10,336, on the causeway): 212,333 of 921,600 px carry the mark, 62,013 of them on `causeway.swamp-water-causeway-left` and 55,217 on `causeway.swamp-water-causeway-right`, both stand-in rows of `main` (the still's sha256 `9685d1452372`). So the view marks what is a stand-in, in that tree and at that tier. The mend: the disc handed to the page, on `main` with batch16 (`0dedd700`). The pair the reviewer got: before on `d59e13445`, after on `scenes_far_builder`'s tree `baf0b0e10`; `perform_builder` drew the after again from `main` `6a982c0a5`, the same bytes. The files lie under `out/work/in/root/gate-disc-pair/` and `out/work/in/root/gate1-count/` in the lead's clone, which git ignores. |

### `logrun` · The log run

none

### `roots` · The hall of roots

none

### `flooded` · The flooded room

| No. | Found (round, MT) | Time in the clip | Place in the frame | Kind | How bad | Cropped picture | State | Words |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `flooded-1` | No round: found by the lead's measure of a proof pair, Dec 9, 2026, 12:13 AM MT (his raw file's time), told to the deputy at 12:24 AM MT; the ids still of the same frame read by `walk_builder`, 12:31 AM MT, and measured by the lead, 12:43 AM MT | No clip: a still of frame 177 of `walk_builder`'s take for the pair, the walker on the stair down into the flooded room; preview tier, 1280 by 720, on main `6bb9734b2` | Beside the sill, left and right, three blobs. The dark px of each (brightest channel 8 or less, the plain still): 13,687 at x 103 to 283, y 345 to 482; 11,973 at x 1037 to 1279, y 345 to 420; 5,423 at x 108 to 245, y 465 to 535. The px with no part of each (the ids still, the lead's measure): 13,764 at x 103 to 283, y 345 to 483; 12,075 at x 1036 to 1279, y 345 to 420; 5,657 at x 106 to 246, y 464 to 536 | Empty or unfinished area | Not graded: no two fresh reviewers have seen it (rule 41) | none | `open` | The lead, Dec 9, 2026, 12:23 AM MT, by his own script on the plain pair: "MEASURED by me, the same as yours: 217,679 px differ, box x 225 to 1033, y 260 to 569; near-black (brightest channel 8 or less): 34,249 on main's tree, 34,829 with the built block, none on main alone, 580 with the built block alone. Further: main's dark lies in three blobs (13,687 px at x 103 to 283, y 345 to 482; 11,973 px at x 1037 to 1279, y 345 to 420; 5,423 px at x 108 to 245, y 465 to 535), nearly all outside the changed block; its commonest colour is 4, 2, 1; only 29 px are pure black. So the dark beside the sill is main's own and not the floors' doing." The cause: no part stands under these px (MEASURED by `walk_builder` and by the lead on one ids still of the same frame on main, sha256 127b5a47: 32,261 px with no part; 34,249 dark in main's plain still; 31,786 both; 2,463 dark over a part; 475 with no part and not dark; 14 blobs, the three largest hold 31,496 of the 32,261). Which part is missing is `walk_builder`'s reading by the layout, STATED: the layout lists no floor between z -28.6 and -28.0, and the floor the walk joins there is 1.2 m wide in a way 2.4 m wide, so at x 0.6 to 1.2 on each side nothing stands below y 0. Not mended now, on the lead's word of 12:43 AM MT: filling a hole is quality work and waits for Brandon's answer. |

### `sideroom` · The side room

| No. | Found (round, MT) | Time in the clip | Place in the frame | Kind | How bad | Cropped picture | State | Words |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `sideroom-1` | No round: found by the lead's measure of a proof still, Dec 8, 2026, 11:03 PM MT; proven by `walk_builder`'s probe, 11:16 PM MT | No clip: the still of the walker at the preset `sideroom`, tick 0 | The whole frame: 921,600 px of one part, the side passage's roof | Parts pass through each other | Not graded: no two fresh reviewers have seen it (rule 41). The lead's reading: severe if the live walk carries him upright there, because the viewer then looks from inside the roof. Dec 8, 2026, 11:36 PM MT: the condition of the lead's reading is now met, so the lead's reading is severe (a reading, not the grade) | none | `fixed` | The lead, Dec 8, 2026, 11:20 PM MT: "The layout's roof over the side passage (lowest face y 0.5, x -5.2 to -2.65) does not rise with the six steps: at the stair's head an upright walker's eyes (1.65 m) are over that face from x -4.41 to -5.2, by 0.15 m on the landing and 0.305 m on the raised slab. The sideroom preset stands his eyes inside the roof's box, so its frame is the roof alone. The performer's take lowers his head there (whole.ts line 573): 746 ticks under the roof, none over, closest 0.08 m under it at tick 28722." The live walk's eye there: UNKNOWN until `walk_builder`'s line. The camera's near distance: 0.05 m (`engine.cameraNearM`). The mend is drafted only; nothing of it is built before the lead's word. Added Dec 8, 2026, 11:36 PM MT, on the lead's word: the live walk carries him upright there. No code lowers his head under a roof (MEASURED by reading): `src/capture/desktop.ts` line 195 (the head stands at eye height unless the lower key is held), `src/capture/headset.ts` line 118 (the tracked head as it is), `src/walk/state.ts` lines 337 to 340. `walk_builder`'s probe of 11:31 PM MT (STATED): 37 ticks from x -4.41 to -5.2, eyes over the roof's lowest face at 37 of 37, at most 0.305 m; with the lower key held, 0 of 37. Fixed, written Dec 9, 2026, 2:40 PM MT, by the deputy on the lead's word of 2:34 PM MT (rule 42): "the fresh reviewer answered not there at 1:22 PM, and by my own cmp the redraw of walk is the same bytes as the first." STATED by the lead. The mend: the roof's hold, merge `e422f0960` on `main`. The pair, by `perform_builder`: the preset `sideroom`, tick 0, rough tier, 1280 by 720, before on `232569946`, after on `d59e13445`; its files lie under `out/work/in/root/sideroom-1-pair/` in the lead's clone, which git ignores. |

### `heart` · The heart

none

### `escape` · The escape

none

### `alligator` · The alligator

Round 1, Dec 11, 2026: looked at by the deputy alone, not by two fresh reviewers (a departure from rules 30 and 41, told to the lead): at phone size first, then at full size, on the film still of `alligator.test` (2720x1530, sha256 68eb0603f8cdda3d6bdbe401d1f28ed49e2f4a3a100cd5f7ff808cdee89ca53e, the same on 609b3e776 and 13767c9c2), beside `T-F` and `S02`. Severe: seen at phone size. Major: seen only at full size. No clip was judged. The number recorded: 5, the lowest reading in hand (the reading of this still by walk, Dec 11; the lead, 7:37 PM MT: a record never stands above the lowest reading in hand). Its ceiling is 6: no stand-in (0 flagged of 4,161,600 pixels of the standins view, by code) and 2 severe faults open. Never a pass.

Round 1, the reviewers, Dec 11, 2026, 7:47 and 7:48 PM MT: two reviewers of the lead, reused and so not fresh (a departure from rules 30 and 41, on the lead's word of 7:37 PM MT), each alone, with files only under neutral names, no hint where to look, the same still at phone size (933x525) first and then at full size, beside `T-F` and `S02`. Both took the main thing to be an alligator in water. By rule 41: severe, both found it at phone size; major, both found it and one of them only at full size; minor, one found it. Their words stand whole in `out/work/in/rounds/alligator/r1/` (reviewer-A, reviewer-B, reviewers-r1-by-rule-41-dec11.md). The number stays 5. The blade, the hands and the lantern they found stand in the list of `hands`. Found on this still and the boardwalk's, written here in words and owed as rows to the boardwalk's list at its own round, when that list takes its number: both at phone size, the whole frame ("No mist, light shafts or depth as in p3; murky brown, hard shadow streaks"; p3 was `S02`); both at phone size, the reeds and grass at upper right ("Flat yellow cards in a fan"; "Flat banded grass strips; ground is a repeated blotch pattern"); both, one only at full size, at the trunk upper right ("Wire loop floats off the bark"; "A dead-straight pale pole crosses the trunk; a wire loop floats round it"); one, at full size, upper left ("Smooth pale ribbon branches; hard-edged box plank").

| No. | Found (round, MT) | Time in the clip | Place in the frame | Kind | How bad | Cropped picture | State | Words |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `alligator-1` | round 1, Dec 11, 2026, 7:15 PM MT | a still, the view `alligator.test` | right of the middle, upper half: the head | Does not match the approved picture | severe | `out/work/in/rounds/alligator/r1/crop-b-head-full-size-x1500-y330-800x560.jpg` | open | At the judged tick the animal heads away from the walker: no face, no eye and no shine are seen, though the view's own words say the eyes shine in the lantern. (By code, creatures: it heads 153 degrees away; 7 of 130 points of the near eye are seen, none of the far.) Dec 11, 2026, 7:48 PM MT, the two reviewers (reused), rule 41: both found it at phone size: "Head is a smooth slab with four dark lumps; no snout, eye or jaw reads; looks like a scaly log" and "Head is a pile of smooth dark pill shapes, no snout, eyes or jaw; reads as cushions". Both took the animal for an alligator. |
| `alligator-2` | round 1, Dec 11, 2026, 7:15 PM MT | a still, the view `alligator.test` | the whole animal, middle of the frame | One thing reads as another | severe | `out/work/in/rounds/alligator/r1/crop-a-animal-full-size-x350-y120-1500x900.jpg` | open | At phone size the animal reads as a scaled log lying under the surface: no head, no eye, no wake, no line of water on it. |
| `alligator-3` | round 1, Dec 11, 2026, 7:15 PM MT | a still, the view `alligator.test` | the head, right of the middle | Flat or plastic material | severe | `out/work/in/rounds/alligator/r1/crop-b-head-full-size-x1500-y330-800x560.jpg` | open | The head is a smooth pale lump with dark oval hollows: no plates, no brow, no jaw line. Dec 11, 2026, 7:48 PM MT, the two reviewers (reused), rule 41: raised from major to severe: both found the head without snout, eye or jaw at phone size; one adds at full size "No scales, unlike the back". |
| `alligator-4` | round 1, Dec 11, 2026, 7:15 PM MT | a still, the view `alligator.test` | the neck and back, middle | Flat or plastic material | major | `out/work/in/rounds/alligator/r1/crop-a-animal-full-size-x350-y120-1500x900.jpg` | open | Every plate shines hard and gold, with black pits between the plates at the neck; the rows read as a pressed pattern, not the keeled plates of T-F. Dec 11, 2026, 7:48 PM MT, the two reviewers (reused), rule 41: one found at full size, on the mid back: "Scale rows melt into a wavy smear". |
| `alligator-5` | round 1, Dec 11, 2026, 7:15 PM MT | a still, the view `alligator.test` | the edge of the body all along, and the water behind it | Looks like a game | severe | `out/work/in/rounds/alligator/r1/crop-c-tail-and-water-full-size-x700-y800-1100x730.jpg` | open | A body that glides leaves no ripple, no wake and no wet line; the part under water only darkens. Dec 11, 2026, 7:48 PM MT, the two reviewers (reused), rule 41: raised from major to severe: both found it at phone size: "No waterline or ripple where body meets water" and "No water line, ripple or wet edge; it lies on a flat brown shadow-streaked plane". |
| `alligator-6` | round 1, Dec 11, 2026, 7:15 PM MT | a still, the view `alligator.test` | lower middle, under the water | One thing reads as another | major | `out/work/in/rounds/alligator/r1/crop-c-tail-and-water-full-size-x700-y800-1100x730.jpg` | open | The legs are thin with spread toes and read as roots. Dec 11, 2026, 7:48 PM MT, the two reviewers (reused), rule 41: raised from minor to major: both found it, one at phone size, one only at full size: "Body and tail fade to dark; limbs are thin sticks" and "Dissolve into brown; feet are shapeless lumps". |
| `alligator-7` | round 1, Dec 11, 2026, 7:15 PM MT | a still, the view `alligator.test` | the whole animal | Does not match the approved picture | major | `out/work/in/rounds/alligator/r1/crop-a-animal-full-size-x350-y120-1500x900.jpg` | open | Gold and orange all over; the dark grey and olive skin of T-F is seen nowhere on it. Dec 11, 2026, 7:48 PM MT, the two reviewers (reused), rule 41: one found it at phone size: "Glossy gold-brown like wet plastic; p2 is matt dark grey, muddy" (p2 was T-F). It stays major: the deputy found it too and the worse reading stands. |
| `alligator-8` | round 1, Dec 11, 2026, 7:48 PM MT, the two reviewers (reused) | a still, the view `alligator.test` | right of the head, across the flank | Parts pass through each other | minor | `out/work/in/rounds/alligator/r1/crop-b-head-full-size-x1500-y330-800x560.jpg` | open | One reviewer, at full size: "Flat leaf blotches and pale blank slabs lie across the flank". Whose they are is UNKNOWN (asked of creatures and near). |
| `alligator-9` | round 1, Dec 11, 2026, 7:48 PM MT, the two reviewers (reused) | a still, the view `alligator.test` | the middle, low, under the animal | Empty or unfinished area | minor | `out/work/in/rounds/alligator/r1/crop-c-tail-and-water-full-size-x700-y800-1100x730.jpg` | open | One reviewer, at full size: "Loose flat grey and orange polygons". Whose they are is UNKNOWN (asked of creatures and near). |

### `spider` · The spider

none

### `hands` · In your hands

Found in round 1 of the alligator, Dec 11, 2026, on the film still of `alligator.test` (2720x1530, sha256 68eb0603f8cdda3d6bdbe401d1f28ed49e2f4a3a100cd5f7ff808cdee89ca53e), by two reviewers of the lead, reused and so not fresh (a departure from rules 30 and 41, on the lead's word of 7:37 PM MT), each alone, phone size first, then full size. The unit `hands` has had no round of its own and carries no number.

| No. | Found (round, MT) | Time in the clip | Place in the frame | Kind | How bad | Cropped picture | State | Words |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hands-1` | round 1 of the alligator, Dec 11, 2026, 7:48 PM MT | a still, the view `alligator.test` | right of the middle: the blade of the machete | Flat or plastic material | severe | `out/work/in/rounds/alligator/r1/crop-f-blade-and-right-hand-full-size-x1750-y450-970x1080.jpg` | open | Both at phone size: "Pale lilac, no steel shine" and "Cloudy lilac-grey, no metal shine". One adds at full size: "Texture streaked along the blade". |
| `hands-2` | round 1 of the alligator, Dec 11, 2026, 7:48 PM MT | a still, the view `alligator.test` | the lower corners: both hands | Flat or plastic material | severe | `out/work/in/rounds/alligator/r1/crop-f-blade-and-right-hand-full-size-x1750-y450-970x1080.jpg` | open | Both at phone size: "Waxy even skin; left fingers barely part" and "Waxy skin; right fingertips are blobs". |
| `hands-3` | round 1 of the alligator, Dec 11, 2026, 7:48 PM MT | a still, the view `alligator.test` | lower left: the lantern | Blurry where it should be sharp | major | `out/work/in/rounds/alligator/r1/crop-e-lower-left-lantern-full-size-x0-y850-900x680.jpg` | open | Both, one of them only at full size: "Dark dome on pale loops, not a lamp" at phone size and its wire "Stair-stepped, smeared bands" at full size; "Stair-stepped pixels on dome and handle" at full size. |
