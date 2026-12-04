# Report of look_builder: the round of the lead's note n2450

Written 1:03:48 PM MT, Dec 4, 2026 (the clock). Branch `agent/look`. Times are Mountain Time, read from the clock.
Each line is labelled MEASURED (by me, by code or by a run), STATED (told to me, or not proved) or UNKNOWN.

## The head offered

- MEASURED. The head offered is `agent/look` a4d55ced074ead3046ee7e57887df029a6ce1589: the four ran alone on it. It holds `main` ce78d205 (batch 25). Over the green head 00c435d9 (which lies in batch 25) it holds: 2facec5a (the roof's number), 59e4f60b (the wake), ec6966f0 (the head's stone), c3d8d265 (the wake softer), 36441a38 (the trunk's tint), and 1f5ad26e (the still of `roots.test` with its record, and this file as first written).
- The commit that wrote these lines came after the four. It changes this file only and merges `main`, which had moved by `kit/PROGRESS.md` and `kit/CLOCK.json` alone; the four did not run on it.
- It is offered as a set of two with the head's take v92 (`agent/hero` e56d5645), for batch 26, as the note's point 1 has it.

## The four on it, as printed

- MEASURED. The four ran alone on a4d55ced, from 12:32:48 PM MT to 1:03:21 PM MT; nothing ran beside them, and nothing was pushed during the run. The logs are copied aside.
- `npx tsc --noEmit -p .`: exit 0.
- `npm run build`: exit 0.
- `npm run determinism`: exit 0. "determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order"; "take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81".
- `npm test`: exit 0. "Test Files  191 passed (191)"; "Tests  2075 passed | 1 expected fail | 2 skipped (2078)"; "Duration  1771.83s".
- No red by time, on any file.

## The folders under /tmp

- MEASURED before the four: 0 folders `/tmp/sound-test-*` (none went, none was there); 1.5G free on `/tmp`. After the four: 0 folders, 1.3G free.

## What this round built, by the note's points

### 3. The wake

- MEASURED. The wake is drawn in the water's own surface, beside the rings (`src/world/outside.ts`: `Wake`, `wakeSlots`, `wakeCrestAt`, the uniforms `uWakes`, `uWakeRun`, `uWake`, `uWakeCrest`, `setWakes`). No mesh of a wake lies on the water. `src/world/index.ts` reads the marks of a picture (`wakesOf(picture.waterMarks)`) at every picture.
- MEASURED. Six keys in `config/look.json`, in its water block, each with its note: `wakeMax` 4, `wakeHalfAngleDeg` 19.5, `wakeLifeSeconds` 4, `wakeSlope` 0.3, `wakeCrestWidthM` 0.25, `wakeCrests` 3. The first four began at the trial's numbers (4, 19.5, 6, 1.6); three moved after the first still with the real mark (below). The two crest keys are in use: they are the two the note named.
- MEASURED. Five tests (`tests/world/outside.test.ts`, "the wake behind what moves through the water", three; `tests/world/index.test.ts`, "the wakes the look reads from a picture", two), each red on a broken copy of what it guards: eleven broken copies in all.
- MEASURED. A frame without a mark keeps its bytes: `landing.test`, rough tier, 1280 by 720, the same sha256 before and after the wake's code (484a58c6…da4e).
- MEASURED, by code, on a scratch tree (my head with `agent/creatures` f47887cf, never pushed). **At S01's camera no mark lies in the frame at any tick.** The view `landing.test` stands in the preset `start` at tick 600. In that preset the alligator gives marks at ticks 1 to 389, on a line at z 82.3 to 83.9. The camera of S01 stands at z 67.6 and looks toward smaller z: the marks lie about 15 m behind it. I searched ticks 1 to 1500: none is in the frame. No key of the view was changed.
- MEASURED, by code, same scratch. Where a mark does lie in a frame: in the preset `setback.boardwalk.end` the alligator gives marks at ticks 1 to 517 (2.2 m/s). They lie in the frame of S02's camera (`boardwalk.test`) at ticks 319 to 517, and of LOOK's camera (`boardwalk.look`) at ticks 284 to 517. Both views stand in that preset at tick 479, so both have the mark in the frame as they are. From S01's camera the same marks are in the frame at ticks 32 to 517, 25 m and more away.
- MEASURED. On `main` at 610c1239 no drawing hands a mark to the page: the member is there, but the alligator's drawing with marks is on `agent/creatures` f47887cf, which is not on `main` and not in batch 25 (eb176ad8). STATED: so on `main` the wake draws nothing until that head lands.
- So the still is drawn at `boardwalk.test` beside S02, not at S01's camera. The picture is named below.

### 5. The causeway head's stone

- MEASURED. `surfaces.byName.causeway-head-stone-pitted-with-lichen`: `colour` [0.162, 0.168, 0.163] to [0.085, 0.105, 0.11]; `darkColour` [0.046, 0.048, 0.0465] to [0.024, 0.03, 0.032]; `wetGloss01` 0.3 to 0.6; `roughness01` 0.97 to 0.9. Notes written in the file.
- MEASURED at the ruled close camera (`causeway.head`, preset `causeway`, tick 0), film tier, with the head's take v92 (e56d5645) on a scratch tree: the cheek's median (59, 51, 37) before, (39, 39, 29) after; the brow (37, 39, 27) before, (28, 32, 21) after. STATED (hero_builder's measure): S04's cheek is (38, 39, 30), T-G's (57, 62, 50).
- The edges and the pits are hero_builder's; nothing of them was touched.

### 6. The limbs of the crossing's trunks

- MEASURED. `surfaces.byName.swamp-trunk-bark.sheetTint` [0.7, 0.42, 0.26] to [0.5, 0.42, 0.3]. At `boardwalk.test`, rough tier, the sunlit bark of the trunk at the right: median (73, 33, 12) before, (58, 34, 15) after. S02's trunks, by my boxes: (42, 37, 23) to (69, 57, 30).
- MEASURED. The cost at the judged view: at `boardwalk.look`, preview tier, the kit's colour distance beside LOOK rose from 35.72 to 36.13. Greyer tints cost more there ([0.42, 0.45, 0.42]: 36.51) and take little more red out of the bark (51 against 58).
- MEASURED by scenes_near_builder (its mail of 12:51 PM MT, by its code, on its `agent/scenes-near-crossing` d1c174ef, take 64, at `causeway.head`, film tier): the limbs alone, median (62, 28, 11); the trunk alone (67, 33, 15); the whole frame (55, 46, 32). STATED: that head does not hold my new tint, so these are the limbs under [0.7, 0.42, 0.26]; by the tint's ratio alone their median would come to about (44, 28, 13). Not drawn.
- STATED. The red that is left comes from the sun's own colour on the bark, not from the tint. UNKNOWN: how the limbs of scenes_near_builder's take 63 read with it at `causeway.head`; I did not draw that head.

### 4. The three numbers of the walker's skin (none is on the branch)

They are named in the mail, one line each. `surfaces.byName.walker-skin`: `sheetTint` [1, 1, 1] wanted [0.62, 0.6, 0.58]; `through01` 0.12 wanted 0; `roughness01` 0.5 wanted 0.8. No reach key was added to `surround.softLightByPlace`.

### 2. The roof of the hall

- MEASURED. `inside.bounceBelowTimes` 1.8 to 2.4 (the test's bound stays under 3). At `spider.test`, film tier: the roof 40 to 47 (S08: 67); the left wall 85 to 90; the right wall 69 to 73; the frame 74.5 to 78.9 (S08: 77.9); darker than 10: 2.0 to 0.9 in 100.
- MEASURED. At `roots.test`, rough tier, the same step: the top fifth 47.6 to 53.4 (S07: 76); the far part 141 to 152.5 (S07: 102, so it is further over); the lower third 93.6 to 95.5 (S07: 84.5).
- STATED. The roof is still 20 short of S08, and one more step of this number would push the far end and the floor further over their pictures. The roof needs light of its own kind: the mist inside with the beam in it, which stays a pass of its own.

### 7. Film pairs for 2a and 2b on the head that holds main

- MEASURED. Both pairs were drawn again at the film tier on 36441a38 (my head with `main` 610c1239): 2a, the lantern at rest inside, out and lit, at `roots.test`, `spider.test` and `escape.test` (take N3); 2b, the arm at the vine curtain, the place's share at 1 and at 0.5 (take P2, on a scratch tree with the head's take v92). The numbers stand as the lead ruled them: `inside.lanternTimes` 3, the curtain's share 0.5. The measures are under the pictures below.
- MEASURED. `escape.test` changed with batches 23a and 24: its frame's mean grey was 124.4 on 00c435d9 and is 83.9 now, lantern out. STATED: the cause is the scene's, not a number of mine; I did not look for it.

## The still and the record of roots.test

- MEASURED. The still: `out/look/hall-of-roots-roots.test-film-2720x1530-on-87da51c1.png` (film tier, 2720 by 1530, 316.72 s to draw, sha256 48a18d48…c76f). Its record: `out/look/hall-of-roots-roots.test-film-2720x1530-on-87da51c1.png.record.json`; the record names the commit 87da51c1 for the code and for the drawing, and `lookLeftOut` is empty. 87da51c1 is 36441a38 with `main` ac3f4a60 merged; what came after it on the branch is this still, this file and newer merges of `main`.
- MEASURED on it, beside the still it takes the place of (drawn on 7f039f54, removed in the same commit): darker than 10 of 255: 1.5 to 0.6 in 100; mean grey 77.3 to 80.6; the top fifth 53.7 to 58.7; the lower third 94.3 to 97.1; the left third 74.2 to 75.1.
- The view keeps the layout's camera. The record says the frame is a stand-in in part (78 built models, 246 stand-in pieces drawn grey).

## The pictures, each with its three lines

Copies lie under `out/work/mail/` on my machine and are attached to the mail. Each was opened by me.

### `wake-alligator-real-mark-take-W3-boardwalk.test-tick-479-film-without-with-beside-S02.png` (and its own-size part)

- Seen: the broken end of the boardwalk from S02's camera, film tier, tick 479, drawn on a scratch tree that holds the alligator's real mark. Left without the wake, middle with it, right S02. With it, three or four thin pale straight lines lie on the dark water at the middle right, behind the place where the alligator swims. MEASURED: 0.63 in 100 pixels moved by more than 12.
- Differs from S02: S02 shows a small alligator far off with a short V of soft curved ripples. Ours are straight ruled lines, and only one arm of the V is seen. Our water carries orange flecks of weed, the trunk at the right is red, and the temple is grey stand-ins.
- Next: break the crests up along the arm so that they read as ripples; then the weed.

### `causeway-head-stone-darker-cooler-wetter-take-K3-causeway.head-film-before-after-beside-S04-and-T-G-on-94f3b010-with-v92.png` (and its own-size part)

- Seen: the causeway head at the ruled close camera, film tier, with the head's take v92. Left before, then after, then S04, then T-G. After, the stone is dark grey-green instead of sand-brown; the pits are darker dots; the roots stand off the stone as pale beige. MEASURED: the cheek's median (59, 51, 37) before, (39, 39, 29) after.
- Differs from S04 and T-G: their stone is charcoal with a wet sheen and cut edges at brow, nose and lips; their roots are barked grey. Ours shows no sheen on the face in shade, the lower face is still a little olive, and the roots are smooth and beige.
- Next: the roots' bark greyer; the wet where the sky's light meets a run of water. The edges and the pits are hero_builder's.

### `hall-roof-toward-S08-inside-bounceBelowTimes-1.8-and-2.4-take-R1-spider.test-film-before-after-beside-S08.png`

- Seen: the hall at `spider.test`, film tier. Left with the number at 1.8, middle at 2.4, right S08. Block walls, a dark coffered roof that is a little lighter after, a pale flat sheet of web at the far end, orange hanging roots. MEASURED: the roof 40 to 47; the frame 74.5 to 78.9.
- Differs from S08: S08 has a large spider in warm backlight, haze and a beam in the air, and darker red-brown walls. Our roof is 20 darker than S08's (67), our floor is brighter, and there is no haze.
- Next: the mist inside with the beam in it, as a pass of its own; then the far end.

### `walkers-arm-at-the-vine-curtain-tick-3214-film-soft-light-by-place-take-P2-share-1-and-0.5-on-36441a38-with-main.png`

- Seen: the walker's arm with the carried tool among the hanging vines, from the walker's eyes at tick 3214 of the whole take, film tier, on a scratch tree of my head with `main` and the head's take v92. Left with the place's share at 1, right at 0.5 as the branch has it. At 0.5 the arm, the fist and the tool sit a step darker, in the vines' shade. MEASURED: forearm 100 to 80; wrist 119 to 96; fist 75 to 57; the vines 56 and 47 to 49 and 36; the bark 46 to 34; the tool 85 to 65.
- Differs from its target: there is no picture among the keys of the arm at the curtain. Beside the vines round it the skin is still pale, smooth and evenly lit, and it glows a little at its edges.
- Next: the three numbers of the walker's skin, when the lead says; they are not on the branch.

### `hall-lantern-at-rest-inside-lanternTimes-3-take-N3-roots.test-film-out-and-lit-on-36441a38-with-main.png` (and the same at `spider.test` and `escape.test`)

- Seen: the hall from each of the three views, film tier, on my head with `main`. Left the lantern out, right lit with `inside.lanternTimes` 3. Lit, the hanging roots at the near left and right and the near paving turn warm; the far end and the roof stay as they are; nothing is burnt out. MEASURED (out to lit): `roots.test` frame 72.9 to 79.9, 29.9 in 100 pixels moved by more than 12, the near left paving 69 to 83, pixels at 250 or over 0 and 0; `spider.test` 71.6 to 77.9, 27.7 in 100, 69 to 83, 0 and 0; `escape.test` 83.9 to 86.1, 10.4 in 100, 0 and 0.
- Differs from S07 and S08: the pictures have warm haze and a beam in the air, a darker and redder stone, and at S08 the spider. Ours has a hard-edged yellow patch of daylight on the floor, a pale flat web at the far end, and at `escape.test` grey stand-ins fill the lower third.
- Next: the mist inside with the beam in it, as a pass of its own.

## Lines that read against each other

- The note n2160 asks three plain lines with every picture I mail. The note n2450 asks a short mail: the result in one line, the branch and the commit, what I ask, the path of the report. I took the newer: the three lines of each picture stand in this file, under the picture's name.
- The note n2450, point 3, says `main` holds "the alligator's mark with the engine's member". MEASURED: `main` holds the member; no drawing on `main` fills it (see the wake, above).

## Slips, to name

- The brief was read again late after a memory cut twice in this round: at 11:50:52 AM MT (the fourteenth time) and at 12:00:47 PM MT (the fifteenth), each after the first steps of work instead of before them.
- A note of mine carried the words "to about 12:02", written without the clock; it was mended to the clock's reading at once.
- And a third time: at 12:31:07 PM MT (the sixteenth), again after the first steps (the lantern pictures' three lines and a wait on a still).

## Open points

- The wake reads as straight ruled lines. S02's is short curved crests. The crests should break up along the arm; that can be tried inside the six keys.
- The wake cannot be shown at S01's camera with the real mark: the alligator crosses behind that camera.
- The head's stone: no wet sheen is seen on the face in shade; the lower face is still a little olive beside S04's charcoal. The roots are pale beige where S04's are barked grey.
- The hall: the roof is 20 short of S08; the far end at `roots.test` is over S07; the floor is brighter than S08's. The mist with the beam is not built.
- `escape.test` shows stand-ins. `surround.softLightByPlace` has one row; the spider's place has none.
- No environment for metal yet; the lantern's ring and the blade read dark in shade. The spider's soft coat (`_COAT`) is not drawn.
- The weed at the near left of the boardwalk reads as bright orange flecks beside LOOK and S02.
- The cut faces of the vines are still too orange (scenes_near_builder's measure of 5:47 AM MT).
- A furrowed surface is paler far off than near (the made grain goes to 0.7 far off; its near mean is 0.464).
- The three numbers of the walker's skin wait for the lead's word.
