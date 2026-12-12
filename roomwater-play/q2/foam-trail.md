# The foam's trail (n4369 point 2): detail

Written Dec 12, 12:30 AM MT, by the builder of the room waters. MEASURED unless marked.

## Head
- agent/roomwater-foam-trail 34f9edb3fb9015e1abcf2971a04bc3f12fa28ee6, from main 8f8401fcaea2771cb01a05ff733f0ceb6f70ecc3 (no merge needed: it is main's head as fetched at 12:17 AM MT).
- a734121b4: the case widened, by addition only (tests/world/risen-water.test.ts, 23 lines added, none changed or removed).
- 34f9edb3f: config/look.json, two lines: water.risen.foamStretch 4 to 2.5 and its note (the note keeps its first sentences and gains the reason).

## What the fault was
The sheet's line for a foot: the distance from a foot is taken with the part down the run divided by foamStretch, and the whole of what a foot adds lies within the foot's half. So the full foam of a foot runs (half + foamFootM) x foamStretch down the run, whatever foamFootM is. The feet's halves are 0.752 m (left) and 0.506 m (right); the camera of escape.test stands 3.21 m and 2.97 m down the run of them. At foamStretch 4 and foamFootM 0.15 the foam ends 3.61 m and 2.62 m down: the left foot's passes the camera, and its trail lay to the lower left of the still.

## The case, widened
Inside the landed case ("keep their foam round themselves and leave the near sheet of the view escape.test its own tones"), after its last line:
1. a wider band than the near sheet: from the camera's place to 0.75 m before it, 0.5 m to each side (13 by 17 = 221 places; the near sheet is 0.25 to 0.75 m ahead, 0.25 m to each side). Nowhere on it may a foot add a tenth of what a foot adds (0.06).
2. for each foot: the place where its foam ends is more than 0.75 m up the run of the camera.

Red once on main's numbers (raw: foam-trail/trail-red-main.txt): "AssertionError: expected 0.6 to be less than 0.06" at tests/world/risen-water.test.ts:384:31; 1 failed, 10 passed of 11.

## The number
- foamStretch 3 was my reckoning in the foam's hand-in; it was made with foamFootM 0.3 and over the near sheet only. By the case's mirror at 3 the wide band still takes 0.244 (raw: foam-trail/trail-try-3.txt, "expected 0.24364431429839603 to be less than 0.06"), and the left foot's foam ends 0.51 m before the camera. So 3 does NOT clear it.
- At 2.5: the wide band takes nothing from the feet; the foam ends 0.96 m (left) and 1.33 m (right) up the run of the camera. 11 of 11.
- Map of the feet's added cover by shares of the picture (scratch, the same mirror; rows are shares of the picture's height, columns 11 places across): at 4 the full 0.6 reaches the row 0.98 at the left; at 3 it reaches 0.8 and thins by 0.85; at 2.5 nothing at 0.8 or below; at 2 nothing at 0.78 or below. The feet stand at 0.75, the sheet's far edge at 0.72.
- The reader refuses a foamStretch under 1.

## What else the number moves (named, not drawn apart)
foamStretch is also how long every patch of the sheet's own foam is against its width: on main's foamPatchM 0.9 the patches go from 3.6 m to 2.25 m long; on the sheet's branch (foamPatchM 0.6) from 2.4 m to 1.5 m. The sheet's stills of 129023541 were drawn at 4. The two together are NOT drawn.

## The joining line
config/look.json: foamStretch and its note (lines 1556 and 1557) lie between foamPatchM and foamSoft01, which the sheet's branch agent/roomwater-flood-water 129023541 changes. A merge of the two CONFLICTS there (git merge-tree, tried without touching a tree). Whichever lands second needs main merged in and both sides kept: the sheet's eight numbers and foamStretch 2.5 with this note. Nothing else joins: no code, no other test, PARTS.json untouched.

## By code, the view escape.test, 1280 by 720, preview tier
Main 8f8401fca (sha256 2ff25c0a3f828a644c183551d3ef9463d0fdbc95c75882fdf1f2da9c7e3b61a8, the same bytes as at main 06aac2f4f) then the head 34f9edb3f (1b11af1047fbafdbdfc02221b17e3466cec82e22619ac4d5fcb3f4c310efbb26). Luma mean and spread over a box, as shares of the picture (x0 y0 x1 y1):

| box | main | head |
| --- | --- | --- |
| lower left, 0 0.8 0.3 0.98 | 79.2, 3.2 | 92.0, 29.0 |
| near sheet, 0.3 0.85 0.7 0.98 | 83.7, 20.1 | 87.5, 26.2 |
| the lower band, 0 0.85 1 0.98 | 82.7, 15.2 | 87.8, 23.1 |
| whole sheet, 0 0.76 1 1 | 84.6, 23.6 | 93.0, 33.6 |

The lower left was one even tone (spread 3.2); it now has the sheet's own tones (29.0).

## Tests
- The list (src/scenes/escape tests/scenes tests/world src/world src/core/draw.test.ts src/core/particles.test.ts): 74 of 74 files, 677 of 677, at 34f9edb3f, 12:20 to 12:25 AM MT. The count is the same as before: the case was widened, none added.
- npx tsc --noEmit -p .: exit 0, no output.
- No merge of main was made, so npm run parts was not run.

## Pictures (foam-trail/, plain, nothing drawn on them, sizes by code)
- escape.test-before-main-8f8401fca-beside-after-34f9edb3f.png, 1280 by 360.
- escape.test-after-34f9edb3f-beside-S13.png, 1280 by 360.

## Not reached
- The two branches together (the sheet's numbers with foamStretch 2.5) are not drawn.
- Frame 17,700 was not drawn for this mend.
- A foot's foam still reaches (half + 0.15) x 2.5 down the run: 2.26 m and 1.64 m; by the map it lies on the rows 0.75 to 0.78 of the picture.
- No clip: the run's motion is unseen.

## Disk
Before the draws 12:20 AM: work 2,953 MB, memory 3,593 MB. After: work 2,944 MB, memory 3,593 MB. The draws wrote two stills with their records (2.8 MB) and two builds in place in the first clone's dist.

## The two together (n4382 point 2), added Dec 12, 12:46 AM MT. MEASURED.

### Head
agent/roomwater-foam-trail 8138088b5fb629ee5632fdbe6c3a4c361d0fb9a7: main 1dff1468c3ff0fdc7e7c3bcdbecab2e05b65cac9 (batch 155, the sheet) merged into 34f9edb3f. One conflict, config/look.json, as named: main's side taken whole (the sheet's eight numbers), then foamStretch 2.5 and its note kept from this branch. Against main 1dff1468c the head differs in config/look.json by 2 lines (foamStretch, its note) and in tests/world/risen-water.test.ts by 23 added lines; nothing else.

water.risen on the head: siltColour 0.22, 0.15, 0.09; siltSun01 0.6; siltSoft01 0.35; sightOverM 0.15; seeIntoM 0.25; rippleSlope 0.3; runTo 0, 1; runMps 1.2; foamColour 0.66, 0.56, 0.42; foamCover01 0.12; foamPatchM 0.6; foamStretch 2.5; foamSoft01 0.3; foamSideM 0.7; foamSide01 0.4; foamFootM 0.15; foamFoot01 0.6; foamDeepM 0.15.

### After the merge
- npm run parts: exit 0, "Written: parts/PARTS.json (unchanged)". npm run parts -- --check: exit 0, "The register on disk reads as the lists give it."
- tests/world/risen-water.test.ts on the head: 11 of 11 (raw: foam-trail/trail-merged-case.txt). 2.5 clears it with the sheet's numbers: the widened lines measure what the feet add over the sheet's own cover and where their foam ends, and neither turns on a number the sheet changed (foamCover01, which the sheet changed, is read and taken off again).
- The list: 74 of 74 files, 677 of 677, 12:37 to 12:42 AM MT; tsc exit 0.

### The test file and its cases, before (main 1dff1468c) and after (the head)
tests/world/risen-water.test.ts: 11 cases before, the same 11 after, by the same titles; none added, none removed, none retitled. Ten are untouched. The eleventh gains 23 lines at its end and loses none.
water that has risen in a room:
1. has a block of its own in the look file (water.risen), each number with its note ...
2. is refused by the reader where a number of the block cannot be drawn ...
3. is one sheet over many rooms that stands off the room's own line ...
4. in the world as it is built is the rising water of the escape and no other water ...
5. is risen water in each state of the escape where the flood is the highest water of a room off the room's own line ...
the pool's sheets, by the water they lie on:
6. hand every water that is not risen the numbers it had ...
7. hand risen water the block ...
8. read the block in no line that water which is not risen reaches ...
the feet of falling water on a room's water:
9. are the sources of particles born at the water's line in the room's plan ...
10. at the judged state of the escape are two in the hall, one at the foot of each torrent, and none in any other room
11. keep their foam round themselves and leave the near sheet of the view escape.test its own tones ... (WIDENED: the wide band and where each foot's foam ends)
The whole titles are in the raw.

### By code, the view escape.test, 1280 by 720, preview tier, both drawn in the first clone
Main 1dff1468c (sha256 feb986f60e92f3e9c4e919289292a45f7b4032c816b0a72cdc0836c376627af3, the same bytes as the sheet's head 129023541 gave) then the merged head 8138088b5 (ebea78d3f67472370994b74a88e85b8732c4b53e832845fcc302d0def5b20ef3). Luma mean and spread:

| box | main 1dff1468c | merged 8138088b5 |
| --- | --- | --- |
| lower left, 0 0.8 0.3 0.98 | 83.1, 9.8 | 78.3, 34.0 |
| near sheet, 0.3 0.85 0.7 0.98 | 68.1, 24.4 | 66.2, 24.6 |
| the lower band, 0 0.85 1 0.98 | 70.8, 21.3 | 68.5, 25.0 |
| whole sheet, 0 0.76 1 1 | 77.7, 30.3 | 78.5, 38.5 |

The lower left: spread 9.8 to 34.0. The sheet's own patches are now 1.5 m long (0.6 x 2.5), from 2.4 m.

### Pictures (foam-trail/, plain, nothing drawn, sizes by code)
- escape.test-main-1dff1468c-beside-merged-8138088b5.png, 1280 by 360.
- escape.test-merged-8138088b5-beside-S13.png, 1280 by 360.

### Disk
Counted before the draw: two stills of about 1.4 MB with records of 56 KB, two builds in place of about 5 MB each. Before, 12:37 AM: work 2,934 MB, memory 3,593 MB. After: work 2,927 MB, memory 3,593 MB.

### Not reached
Frame 17,700 not drawn for the merged head. No clip: the run's motion is unseen. A glint and the near mirror are look's.
