# Look's lines on engine's plan for a built sheet of water, and the terms of kit/03-METHOD.md line 202 for the boardwalk's sheet

Written by look on the helper's notes n3625 and n3638 (the lead's ruling of 7:27 PM MT, Dec 9). Written 7:41 PM MT, Dec 9, 2026.
A paper. No code is changed, no value moves, no still is drawn, no row is flipped, no look round is opened.

The plan read: agent/core-state-report 271087dba, plan-built-water.md (214 lines, whole). Its line numbers are those of
lead/batch18 383553163. Every line below was read at that tree by git show. Tests were run on agent/look-water 4df4761fa
(the main clone). Under src/world/, tests/world/ and config/look.json the two trees differ in four files: config/look.json,
src/world/index.ts, src/world/look.ts, tests/world/exposure-blend.test.ts (MEASURED by git diff --stat). The test files
run, and outside.ts, afloat.ts, pool.ts and inside.ts, are the same in both; the tests read 4df4761fa's look file.

Labels: MEASURED = read from the files by code or run, the tool named; STATED = said by a note or the kit; UNKNOWN = not known to me.

## 1. The plan's lines on my files, right or wrong by the file (MEASURED by git show)

| The plan's line | By the file |
|---|---|
| src/world/index.ts 320: the key of the list reads stand-ins alone | RIGHT. Line 320 is `JSON.stringify(picture.things.filter((thing) => thing.is === 'standin'))`. For the boardwalk's sheet it moves no picture: see 2a. |
| src/world/index.ts 398: the outside's sample hides the shapes whose userData.standIn is true and draws the rest | RIGHT. Line 398 hides what carries `standIn === true` and every light; all else in the drawer's group is drawn. A flat shape with standIn false would be drawn. |
| src/world/outside.ts 762 to 777: standInTriangles takes its water from standInsOf | RIGHT in what it says; the function runs from 762 to 778 and the line that reads is 768 (`for (const thing of standInsOf(picture.things))`); 770 sorts by `shape.kind === 'water'`. |
| src/world/outside.ts 799 | RIGHT that it reads the kind (it leaves the water out of the runs of what stands). It needs NO line: it reads standInsOf, which gives no built sheet by the plan, so the water stays out as today. |
| src/world/pool.ts 93, 94, 117, 504: a room's sheets, read as thing.is === 'standin' | RIGHT, all four. 93 and 94 are roomSheetsOf, 117 is wetRoomOf, 504 is the key of the room's water. For a room's flip alone, as the plan says. |
| My tests build stand-in sheets today (tests/world/pool.test.ts, thrown.test.ts, surfaces.test.ts) | RIGHT: pool.test.ts 40, 96, 533; thrown.test.ts 38; surfaces.test.ts 967. No other file under tests/world builds a sheet (MEASURED by git grep for `kind: 'water'`). |
| Section 6, "Owed by others", look: a case that the sample does not draw the flat shape of a built sheet, and that the mirror's keep and a wet room read a built sheet as a stand-in sheet | RIGHT that it is owed. No such case stands; see 4. |
| Section 9, first unknown: src/world/index.ts 350 and 360, a room's water | Answered in 2c. |

## 2. What the plan misses under src/world/ (MEASURED by git show and git grep)

a. The open swamp's surface is not made from the sheets. src/world/outside.ts 1181 to 1194: the look lays ONE sheet at the
   layout's water line (-1.2 m), a square of `water.reachM` (300 m) each way from the middle of the outside's areas, and
   SKIPS every sheet of the picture that lies within `water.mirrorKeepUnderM` (0.12 m) of that height (1191). Only a
   sheet at another height is drawn from its own triangles (1192). So for the boardwalk's sheet the look's surface
   stands whether the sheet is handed as a stand-in, as a built sheet, or not at all. The skip asks the height alone,
   not the ground plan.
b. By the numbers (MEASURED by a python reading of world/layout.json and config/look.json at 383553163): the boardwalk's
   sheet ("Swamp water, boardwalk", top -1.2 m) lies inside that square with 285 m to spare in x and 287.4 m in z. The
   same holds for all seven outdoor sheets (landing, boardwalk, crossing, causeway left and right, forecourt left and
   right); the least to spare is 253.4 m.
c. A room's water (the plan's first unknown). src/world/inside.ts 345 to 359, lightStandIns (called at index.ts 350): every
   mesh whose userData.standIn is true wears the look's one plain grey for the sample. src/world/pool.ts 604 to 614,
   hide (called at 531 and 591): the drawer's shapes whose userData.standIn is true AND whose part is one of the room's
   own water parts are hidden for the sample, and the look's sheets lie there. Both read `standIn === true`. A built
   sheet's flat shape (standIn false) would be left in the drawer's own unlit colour AND would not be hidden under the
   look's sheets. So inside.ts 351 and pool.ts 607 and 608 belong to the list of a room's flip. Not for the boardwalk's.
d. pool.ts 94 and 118 take a sheet's triangles through standInTriangles, so they rest on outside.ts 768 too.
e. src/world/outside.ts 1195: the look's own count `triangles` (in what the look says of itself, describe, 1505) adds the
   water triangles standInTriangles gives. A sheet that leaves standInsOf lowers that number by its triangles unless
   768 reads built sheets. A number of a record, no picture.
f. With the eyes inside a room the outside is not laid out or drawn (index.ts 318, 328; the inside's branch ends at 392).
   An outdoor sheet in such a picture has no surface of the look: today it is the drawer's flat shape in the look's
   plain grey (inside.ts 351). After, a built outdoor sheet there is the drawer's flat shape in the drawer's own colour.
   Whether any list handed with the eyes inside holds an outdoor sheet: UNKNOWN to me (the scenes' side).
g. Nothing else under src/world/ reads a sheet: `.things` stands in index.ts 320, outside.ts 768 and 799, pool.ts 92 and
   116 alone (MEASURED by git grep). afloat.ts and shore.ts read the layout and the marks, not the drawing.

## 3. My word on C2 and C4 (both ruled; the reason by the file)

C2 ("The look hides the drawer's flat shape, and only for a sheet it draws a surface for."): YES, it can be done as ruled,
at index.ts 398. The reason: the look alone knows where its surface lies. What the line needs from the drawer is what
the plan's section 3 gives: userData with part, standIn false and water true on the flat shape. Which sheets the
outside's sample draws a surface for, by 2a: a sheet within 0.12 m of the water line whose every corner lies in the
look's square (the look's one sheet covers it), and a sheet at another height once 768 reads built sheets (drawn from
its own triangles). A sheet at the water line outside the square would have none and stays shown: the layout has no
such sheet (2b). Inside a room it is pool.ts 607 with the room's own parts, and no other sheet.

C4 ("Yes: one member in src/core/look-hook.ts. A built sheet no surface is drawn for fails the scenes' check; if that
cannot be, tell me why."): it CAN be, and the look can fill the member from the rule of C2, so the hiding and the telling
are one list. Three things the form must hold, each by the file:
1. The answer is by picture. The look draws the outside only where the eyes stand outside (2f). Asked of a picture whose
   eyes stand in a room, the boardwalk's sheet has no surface. So the check asks at eyes that stand in the sheet's own
   area, or it fails a list that is right.
2. The scenes' check runs without a page (tests/scenes/checks.ts is read by unit tests), and the hook's member lives on
   the page. For one answer in both places the look would offer the same rule as a plain function under src/world/
   (the list, the layout, the look's numbers in; the parts out), which the member calls. Whether a scenes' test may
   read a file of src/world/ is the lead's and the tools' to say.
3. In the drawer's own views (water, ids, standins and the others) the look draws no sample at all. There a surface is
   never drawn, by the contract, and the member says nothing of them.

## 4. The test of mine that would fail if my side went blind

- For the boardwalk's sheet: NONE today, said plainly. The look's surface does not read that sheet (2a), so no test of
  mine reads it either. And no test under tests/world/ holds that the look's one sheet is laid and stands in the
  sample's world: none found by git grep (`reachM` of the water, the water's mesh): UNKNOWN whether a page test of
  another folder holds it. This is the case section 6 of the plan names as owed by look; it is not written. Planned
  title: "lays one sheet of open water under every outdoor sheet of the layout at the water line, hides the drawer's
  flat shape of a built sheet there and of no other, and names that sheet's part as drawn for". Its text goes to the
  helper before it is laid.
- For a room (not the boardwalk; named because the plan asks the mirror's keep and a wet room): tests/world/pool.test.ts,
  "are the picture's sheets that lie in the room's box at the height of its water, and no other" (line 52) and "takes
  a room's water from the tick's picture: ..." (line 76) fail if roomSheetsOf or wetRoomOf read no sheet; "is drawn
  twice for an eye over the water: first the room turned over at the water's line into the mirror, cut a little under
  that line, then the room with the look's sheets where the drawer's sheet lay; afterwards the group stands as it
  stood" (line 496) holds the mirror's keep (line 503) and the hiding. All three build stand-in sheets: for a BUILT
  sheet no case stands.

## 5. The boardwalk's sheet against kit/03-METHOD.md line 202, term by term

Tests run for this, named files alone, vitest, on 4df4761fa: tests/world/outside.test.ts, afloat.test.ts, shore.test.ts
(3 files, 37 cases, all pass) and tests/world/pool.test.ts, index.test.ts (2 files, 58 cases, all pass). MEASURED.
"By reading" below means git show of the line: it shows what the code says, not what a picture shows.

| Term of line 202 | What stands | Label |
|---|---|---|
| "one real water surface for each body of water (the open swamp ...), under src/world/" | One sheet with the water's own shader, src/world/outside.ts 1181 to 1194 and its shader (251 to 443); it covers the boardwalk's sheet in plan and height (2b). It is one surface for the whole open swamp, not one made for that sheet. | Code: MEASURED by reading and by the python of 2b. That it is DRAWN for that sheet in a sample: no test of mine holds it: UNKNOWN by test. |
| "Ripple normals as a function of the tick and the seed" | The seed: `ripples(seed, water)` (outside.ts 634 to 648) gives each wave its direction, length, speed and height; the normal is built from the waves' slopes (307 to 319, 362). The time: `uTime` is the seconds the drawer hands at beginFrame (index.ts 331, outside.ts 1318). | The seed: MEASURED, vitest, tests/world/outside.test.ts "are the same for the same seed, others for another, and as many and as long as the look file says". The tick: by reading on my side; that the seconds handed are the tick's alone is src/core's (renderer.ts 977, `opts.time`): UNKNOWN to me by test. |
| "A reflection of the world drawn in a mirrored pass at the film tier" | Each sample draws the world turned over at the water line into a target (outside.ts 1455 to 1474) at `water.mirrorScale01` (0.5) of the frame's size (1378 to 1384). No tier switches it: the tier's name reaches the fog's steps alone. No stored reflection stands in for it (line 208's fallback is not what the code does). | That no tier gates or sizes it: MEASURED, vitest, tests/world/outside.test.ts "is the one thing the tier's name reaches in the look: the name is read once, for the steps, and no target, map or number else is sized by it". That the pass is drawn: by reading; no test of mine holds it: UNKNOWN by test. At the film tier in a picture: UNKNOWN, no film still of the boardwalk is drawn (film stays stopped). |
| "mixed with the look into the water by the view angle" | `fres` from the angle between the ripple's normal and the sight (364); the water's colour is the deep times (1 - fres) plus the mirror times fres (383). | By reading. No test of mine holds the line: UNKNOWN by test. |
| "Duckweed, scum and floating leaves ride the surface" | All three are drawn in the water's own shader on the sheet (385 to 440). Duckweed and scum are read at the world's place with NO term of time (388, 394, 395): they lie still. The leaves are placed by the seed and swing by `uTime` (426). None of the three is lifted or tilted by a ripple. | That they lie on the surface by the look file's numbers: MEASURED, vitest, tests/world/afloat.test.ts (lines 28, 46, 73, 136, 163) and outside.test.ts (302, 326). Whether lying still is "ride": the lead's reading; I do not call it met. |
| "... and part where something passes" | `partOpen` (src/world/afloat.ts): open inside the round a ring has run over and inside the V behind a thing that moves; the shader takes one `open` from the rings' and the wakes' loops and lays it on all three (389, 439). | MEASURED, vitest, tests/world/afloat.test.ts "opens the water inside the round a ring has run over, and closes again as the ring dies", "opens the water inside the V behind a thing that moves, and nowhere before it or outside its arms", "is gathered in the rings' and the wakes' own loops of the water's shader, and parts the duckweed, the scum and the leaves alike". In a picture with a mark on the boardwalk's water: UNKNOWN, none drawn for this. |

What the 44 stills add, and no more: at the rough tier the views boardwalk.test and boardwalk.look differ in 628,353 and
505,585 points between two heads whose code differs in my water's files alone (MEASURED, compare.py by PIL and numpy;
water-views.md beside this paper). That says those files draw in those views. It says nothing of how they read.

Not mine and not known to me: the hash term (c) of the lead's fourth mail; its words have not reached me. UNKNOWN.
