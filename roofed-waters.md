# The two roofed waters handed in as built sheets (note n4030)

Written Fri Dec 11 02:13:01 MST 2026 (the clock). By look_builder, for the lead by way of the helper.

FIRST: branch B below changes what old tests prove and waits on its branch for the lead's ruling. Branch A holds the
change alone, with no old case edited, and on it 13 old cases in 6 files are red.

Nothing here is marked complete; the unit stays at 4; the two rows' notes say "first pass, unjudged".

## The two branches

| | branch | head | on |
|---|---|---|---|
| A | agent/look-roofed-waters | c87cc63cf9ffa734adf1f2386a34d749e8cd0893 | main 3be963e789e60591a30eec339371a38d32f0c140 (one commit) |
| B | agent/look-roofed-waters-cases | dc7941386f368cbe6ced8a2f2cdc139a14a25792 | A (one commit: the old cases) |

Main stood at 3be963e78 when both were pushed (fetched 2:11 AM MT), so no merge was owed. MEASURED.

## What a walker gains

Nothing seen changes (measured below). The parts list gains: flooded.water-of-the-flooded-room and
sideroom.water-in-the-side-passage read built, by code; the count of stand-in rows falls from 26 to 24.

## Branch A: lines in and out per file (against main 3be963e78)

| file | in | out | what |
|---|---|---|---|
| src/scenes/flooded/draw.ts | 7 | 2 | the room's water sheet goes through builtWaterOf after withMade, so it still goes down with the temple |
| src/scenes/sideroom/draw.ts | 7 | 2 | the same for the side passage |
| src/scenes/flooded/parts.json | 12 | 4 | the water's row: built, by code, files src/core/draw.ts and the scene's draw.ts, planned kit/03-METHOD.md "Water"; the note in the row's name |
| src/scenes/sideroom/parts.json | 12 | 4 | the same |
| parts/PARTS.json | 119 | 95 | written by npm run parts |
| tests/world/roofed-waters.test.ts | 160 | 0 | new, 7 cases |

Nothing of far's (made.ts, the floors) or hero's (the three sunken pieces) is touched. No value moved: the sheet's
shape, place and height are the layout's; no config key added or changed; no new config number.

Parts count (npm run parts): BEFORE 26 stand-in, 320 built, 0 fallback, 2 ended. AFTER 24 stand-in, 322 built,
0 fallback, 2 ended. node tools/parts.mjs --check rc 0. MEASURED.

## The new case: tests/world/roofed-waters.test.ts (7 cases)

It pins, for each of the two rooms: the layout gives the room one water; the room hands that water in once, as a
built sheet with the flag false, equal to the built form of the layout's own sheet (shape, place, height), at rest,
at every state of the room's table, with the far door down and with the temple down 1.5 m; nowhere as a stand-in.
The negative: nine broken copies fail, among them the stand-in sheet it was. The row reads built, by code, with its
note; the scenes' check names nothing for the true rows and names the old row and the old drawing.
With main's draw.ts under it, 6 of the 7 are red (roofed-waters-red-on-old-draw.log). MEASURED.

## What ran

On A (roofed-waters-raw.log): tsc rc 0; parts check rc 0; 8 files, 78 cases: 65 green, 13 red, rc 1.
On B (roofed-waters-cases-raw.log): tsc rc 0; parts check rc 0; 75 files, 721 cases, rc 0, 44 s.
Slow files on B (roofed-waters-cases-slow-raw.log): 4 files, 88 cases, rc 0, 172 s on the wall:
src/scenes/escape/escape.test.ts 37 s, src/scenes/escape/made.test.ts 45 s, tests/core/whole-take-draws.test.ts 130 s,
src/walk/person.test.ts 132 s.
The page file tests/core/page.test.mjs: this change touches what the page loads; the file is perform's and was not
run here.

## The 13 old cases that are red on A, and what B does to each (lines out and in: roofed-waters-old-cases.patch)

B against A, lines in and out per file: src/scenes/flooded/flooded.test.ts 16/4; src/scenes/flooded/made.test.ts 9/2;
src/scenes/sideroom/sideroom.test.ts 17/4; src/scenes/sideroom/made.test.ts 13/3;
tests/scenes/room-water-flooded.test.ts 11/10; tests/scenes/room-water-sideroom.test.ts 5/4;
tests/scenes/room-water.ts (their shared helper) 10/8. Seven files, 81 in, 35 out.

1. tests/scenes/room-water.ts with room-water-flooded.test.ts (red at lines 45, 50) and room-water-sideroom.test.ts
   (red at line 50). BEFORE: the room's water is ONE flat stand-in sheet carrying the stand-in's flag, and a copy
   "handed as built" fails. AFTER: it is ONE flat built sheet carrying the flag false, and a copy "handed as a
   stand-in" fails ("no stand-in flag" becomes "the flag true"). Held as before: the part, the place, the height, the
   reach in the plan, flatness, one sheet only, the walk's water and the wading. Titles and header lines changed to
   match.
2. src/scenes/flooded/flooded.test.ts (red at lines 44, 66, 147, 175, 337) and src/scenes/sideroom/sideroom.test.ts
   (red at lines 30, 52, 85). BEFORE: the page's drawing, with the made shapes read back as grey, equals the
   blockout's stand-ins, and the parts file equals the rows it began as. AFTER: the same checks, with the built sheet
   read as the stand-in sheet it was made from; the first case of each adds that the page draws the water once as
   builtWaterOf of the layout's sheet and nowhere as a stand-in; the parts case reads the water's row as the row it
   began as (as it already does for the rows with made files).
3. src/scenes/flooded/made.test.ts (red at line 237) and src/scenes/sideroom/made.test.ts (red at line 173).
   BEFORE: every row with no made file reads stand-in, and such a row read built is caught. AFTER: the same, except
   the water the room draws as a built sheet, whose row must read built, by code (tools.parts.codeMade), with no
   script; the water's row read as a stand-in is caught. In the side room the water was the only row with no made
   file, so the broken copy became the water's row under an id the room draws nothing for, caught by the old words.

## The page, read by code (the lead's terms of n3921)

One page at a time, on 127.0.0.1, free memory read first (3,635 and 3,670 MB), one frame each at 480x270, read to
numbers and dropped; no picture saved, opened or shared; no value moved; beside no counted run.
Drivers: out/work/page/way-on.mjs (stand flooded, lantern carried) and out/work/page/sheets.mjs (run
sideroom.passage), by roofed-run.sh; raw log roofed-waters-page-raw.log; numbers in the four
roofed-waters-page-*.json files.

| stand | main 3be963e78 | A c87cc63cf | |
|---|---|---|---|
| the flooded room, at its foot, frame 0, clean frame sha256 | ed1f62be77f4a78b2d2aa48ac6acccb2d385aead5ee468bed3ef5b8d697bc451 | ed1f62be77f4a78b2d2aa48ac6acccb2d385aead5ee468bed3ef5b8d697bc451 | the same |
| the side passage, frame 5, clean, water view and ids view sha256 | three | the same three | the same |

Every number in the two files of each pair is the same; only the commit and the site folder differ. So at these two
stands the picture is the same before and after, to the byte. MEASURED.
One run for each room; the lantern carried in the flooded room; the state without the lantern was not read: UNKNOWN.
The reason it holds (STATED, from the look's code): src/world/pool.ts reads a built sheet as a stand-in sheet, and
the plain tone covers both kinds.

## Left open

- The ruling on B. Until then A stands red in 13 old cases and is not fit to land alone.
- The page file is perform's to run.

The file roofed-waters-old-cases.patch is a raw patch: the old cases' own words stand in it as they were.

## After the lead's YES of 2:36 AM MT (note n4061), written Fri Dec 11 02:41:54 MST 2026 (the clock)

The lead ruled YES at dc7941386, a narrow named exception, on two terms. Later changes to the seven old test files
go to him.

Term 1, one added line for each room pinning that the sheet wears the look's water surface. B's head is now
9d8287828c781776bdfb0891f068f84a18caeb56 (one commit on dc7941386; tests/world/roofed-waters.test.ts 43 in, 1 out;
none of the seven old files touched). The added case, by file and title: tests/world/roofed-waters.test.ts, "each
room's sheet, as its scene hands it in, wears the look's water surface: for the eyes in the flooded room the look
records it built and drawn by the water of a room". One expect line for the flooded room's sheet and one for the
side passage's: the look's own record (src/world/water-drawn.ts, waterDrawnOf, with the room's parts from
src/world/pool.ts, roomPartsOf) gives { built: true, by: 'the water of a room' } for the sheet as the scene hands it
in. Three broken copies of each fail: the sheet as the stand-in it was (built false), the room with no sheet (no
row), eyes in no area of the layout (by null). The file now has 8 cases.
The standing cases beside it, which turn the sheets to both forms themselves: tests/world/built-rooms.test.ts, "is
held, built as grey, by the rooms that hold it today"; tests/world/plain-water.test.ts, "is worn at rest by the
water at the foot of the steps and in the side passage where no room holds them, and not by a room's own water in
its room".
Ran on 9d8287828 (roofed-waters-term-raw.log): tsc rc 0; parts check rc 0; those 3 files, 19 cases, rc 0. MEASURED.

Term 2, tests/tools whole, on dc7941386 (roofed-waters-tools-raw.log): 47 files, 736 cases: 725 green, 2 skipped,
9 red, and one file that did not load; rc 1. All five gate files are green (gate.test.mjs 16, gate-phase1 12,
gate-phase2 35, gate-phase3 41, gate-phase4 50). MEASURED.
The reds are this machine's and name nothing of the change:
- tests/tools/determinism.test.mjs 2, tests/tools/preset.test.mjs 4, tests/tools/seq.test.mjs 3: each tool says
  "nothing was drawn: dist/ was built from the commit 11cefa86b..., and the tree's head is the commit dc7941386".
  The site folder dist/ on this machine is an old one.
- tests/tools/film.test.mjs did not load: its scratch folder out/work/tests is not on this machine.
They were not run again: that needs a site built into dist/, and those cases draw frames and stills and encode a
trial, which stays stopped here. What they would say on this head: UNKNOWN.

Term 3 waits for the helper's word that hero's sunken pieces stand on main.
While the tools run went, tests/world/roofed-waters.test.ts was being edited in the tree and was run once beside it; no file under tests/tools or tools was touched.

## The stack (notes n4068 and n4075), written Fri Dec 11 03:18:32 MST 2026 (the clock)

Main stood at 524329c654a5efa4b328980637754c4c66e20bfd at 3:02 AM MT with hero's sunken pieces in the flooded room.
A trial, local and pushed nowhere (roofed-waters-trial-524.log): main merged into 9d8287828 clashes in one file, the
written register parts/PARTS.json; src/scenes/flooded/parts.json merges by itself. MEASURED.

L = agent/look-roofed-waters-cases e4d033a4449baee6843261809cb891f7da6b1715 = 9d8287828 and near's waters
agent/scenes-near-waters c4e4b4c73ce6b66a5fdc605904845e38fc63a27e (which holds main 524329c65), a merge. One clash,
parts/PARTS.json, settled by npm run parts alone.

Count by state on L: 14 stand-in, 332 built, 0 fallback, 2 ended (on W: 16 and 330, STATED by the helper). MEASURED.
On L (roofed-waters-L-raw.log): parts check rc 0; tsc rc 0; 10 files, 126 cases: 125 green, 1 red, rc 1.
The red: tests/tools/gate-phase3.test.mjs line 128, "passes no line by silence: on a repo that holds none of the
records nothing reads as met but a method test the kit says is not run". The helper named it before the run: it
reads red on W until tools' edit lands with the group. Not touched here.

Test files, lines in and out against main 524329c65. Mine (L against W):

| file | in | out |
|---|---|---|
| tests/world/roofed-waters.test.ts (new, 8 cases) | 202 | 0 |
| src/scenes/flooded/flooded.test.ts | 16 | 4 |
| src/scenes/flooded/made.test.ts | 9 | 2 |
| src/scenes/sideroom/sideroom.test.ts | 17 | 4 |
| src/scenes/sideroom/made.test.ts | 13 | 3 |
| tests/scenes/room-water-flooded.test.ts | 11 | 10 |
| tests/scenes/room-water-sideroom.test.ts | 5 | 4 |
| tests/scenes/room-water.ts | 10 | 8 |

Near's, come in with W: src/scenes/boardwalk/boardwalk.test.ts 20/1, src/scenes/causeway/causeway.test.ts 8/3,
src/scenes/crossing/crossing.test.ts 8/2, src/scenes/gate/gate.test.ts 21/2, src/scenes/landing/boat.test.ts 6/1,
src/scenes/landing/models.test.ts 9/4, tests/scenes/checks-parts.test.ts 33/6, tests/scenes/checks.test.ts 20/3,
tests/scenes/near-waters.test.ts 97/0.

Not run on L: the wide quick list, the four slow files, tests/tools whole, the page file (perform's). The note asked
for the ten files above.
