# Plan on paper: a built sheet of water in the drawing contract (a DRAFT for the lead's ruling; no code is laid)

Written by engine on the deputy's note n3620 (6:26 PM MT, Dec 9), the lead's word of 6:02 PM MT, point 2. Written 6:33 PM MT, Dec 9.
Nothing of it is built; no file of the repo is changed; no picture was opened or made; nothing was run.
Read at lead/batch18 383553163 by git show (every line number below is that tree's). Under src/core, tests/core,
tests/scenes and src/scenes/standins.ts that tree differs from main 6a982c0a5 in two test files alone
(tests/core/papers.test.ts, tests/scenes/causeway-vines.test.ts): MEASURED by git diff --stat.
Look's paper read whole: agent/look-pairs 66c4c3e25, water/flip-boardwalk.md and its .patch (not laid, not to be laid).

Labels: MEASURED = read from the files by code; STATED = said by a note, the kit or look's paper; UNKNOWN = not known to me.

## 1. Why the two files alone cannot flip the row (MEASURED)

- The contract knows three things: src/core/draw.ts 303, DrawThing = StandIn | Words | BuiltModel.
- Water is only a shape of a stand-in: draw.ts 122 to 126 (WaterShape) and 128 (StandInShape).
- A stand-in's flag is always true: draw.ts 137 and 138. So a sheet that is handed in is marked in the standins view
  (src/core/standins.ts 617 and 618), counted by standInsOf (draw.ts 386) and named among the stand-in parts
  (standins.ts 894 and 963), whatever the row says.
- A sheet that is not handed in is in no view of the drawer, in no box of the water's marks (standins.ts 529 to 543),
  in no ball of its part (standins.ts 922), and tests/scenes/checks.ts 177 says it is "drawn 0 times".
  That is look's finding (STATED by its paper, section 2); I read the same lines and find the same.

## 2. The contract's new form, in words and types (src/core/draw.ts, the engine's; nothing laid)

One new kind of thing beside the three, and two small helpers. Nothing that stands is renamed or removed.

    /** A built sheet of water: the water of a part whose surface the look draws (kit/03-METHOD.md, Water).
     *  It lies as a stand-in sheet lies: at the height of its pose, inside its outline, as deep as it says.
     *  It says in the data that it is no stand-in. It names no file: the surface is code under src/world/. */
    interface BuiltWater {
      is: 'water';
      part: string;        // the id of its row in parts/PARTS.json
      unit: string;        // a key of units in the config
      standIn: false;      // as a built model carries it (draw.ts 189)
      piece?: string;      // as a stand-in's (a water in several sheets)
      shape: WaterShape;   // the same type a stand-in sheet has: outline and depthM (draw.ts 122 to 126)
      pose: Pose;
    }
    type DrawThing = StandIn | Words | BuiltModel | BuiltWater;

    /** A sheet of water of a list, stand-in or built. */
    type WaterSheet = (StandIn & { shape: WaterShape }) | BuiltWater;
    /** Every sheet of water of a list: the one place the views, the look and the checks take them from. */
    function waterSheetsOf(list: DrawList): WaterSheet[];
    /** The same sheet as built: its part, unit, piece, shape and pose unchanged. It refuses a shape that is no water. */
    function builtWaterOf(sheet: StandIn): BuiltWater;

- How a scene hands it: the scene makes its sheet as today (src/scenes/standins.ts 24, from the layout's solid) and
  passes that one thing through builtWaterOf. Outline, height and depth stay the layout's by the same sums, so the
  layout's check reads them as before. The scene hands the sheet at every tick as it does today; a water that rises
  moves its pose in the state, as today.
- standInsOf (draw.ts 386) is NOT changed: it gives the stand-ins alone. So the drawer's flag (standins.ts 418),
  its list of stand-in parts (963) and the record's count of stand-in pieces lose the part by the data, with no
  line written for it. 28 files name standInsOf on 92 lines today (MEASURED, src and tests): none of them moves.
- faultsOf (draw.ts 440 to 478) is asked of the new thing what it asks of the others: a part, a unit of the config,
  a piece with a name, a pose; the flag false (as line 471 asks of a model); a shape that is a water with an outline
  (shapeFaults). The part and piece standing twice in a list is a fault today (464): the same line then names a
  stand-in sheet beside a built sheet of one part and piece. Line 458 names any other kind as it does today.
- What the thing does not do: it draws no water in the clean picture where a look draws. It only says where the
  water lies and that it is built. The surface stays the look's (src/world/).
- Forms I weighed and do not offer: (a) a StandIn whose flag may be false: it breaks draw.ts 137 ("Always true")
  and every reader of standInsOf would count a built thing as a stand-in; (b) no sheet handed: look's paper, blind;
  (c) a BuiltModel: it must name a file (draw.ts 472), and this water has none.

## 3. What the drawer does with it (src/core/standins.ts, the engine's)

- show (454 to 476) keeps one flat shape for a built sheet exactly as for a stand-in sheet (the same key of part and
  piece, the same triangles), with userData { part, unit, piece, standIn: false, water: true }.
- tintOf (605 to 634) takes a sheet of either kind. In water, ids, path, messages and in the drawer's own plain
  picture the two kinds are drawn the same. In standins a built sheet is shown flat and dim, without the mark.
- sheetsOf (529 to 543) and the box of a sheet that moves (480 to 484) read the kept shapes: they hold both kinds.
- describe (886 to 897) gains waterParts beside standInParts and modelParts; partsOfList (949 to 960) gains a count
  sheets beside pieces and models; ballOfPart (922) and piecesDocument (939) need no line (they read what is kept
  and the list as it is).
- Cost in a frame: none added. It is the one flat shape that is drawn today.

## 4. Every file that would change, and its owner

Engine (mine):
- src/core/draw.ts: the type, the two helpers, faultsOf, the head comment.
- src/core/standins.ts: the places of section 3.
- src/core/look-hook.ts 19 to 23: the comment alone (the group holds built sheets too). A member only if C4 is ruled.
- src/core/REPORT.md 189 and src/capture/interface.ts 1135: one sentence each (what a list holds). No code there.
- src/core/draw.test.ts, tests/core/standins.test.ts, tests/core/page.test.mjs: NEW cases only (section 6). No line
  that stands is changed or removed.

Look (src/world/, its own):
- src/world/index.ts 320: the key of the list it lays out reads stand-ins alone; a built sheet that moves must be in it.
- src/world/index.ts 398: the outside's sample hides the drawer's shapes whose userData.standIn is true and draws
  the rest as guests. A built sheet's flat shape would be drawn as a guest: one line there hides it (C2).
- src/world/outside.ts 762 to 777 (standInTriangles takes its water from standInsOf) and 799.
- src/world/pool.ts 93, 94, 117 and 504 (a room's sheets, read as thing.is === 'standin'): needed before any room's
  water flips; not for the boardwalk's.
- Its own tests (tests/world/pool.test.ts, thrown.test.ts, surfaces.test.ts build stand-in sheets today).

Tools:
- tests/scenes/checks.ts, layoutFaults: 162 (things = the stand-ins), 163 (every thing of the list must be a
  stand-in), 175 (found). partsFaults: 221 (every row is a stand-in), 225 (drawnParts from the stand-ins).
- tools/lib/still-says.mjs 16 to 28 and 34 to 43, if the still's sentence is to name a built sheet (C3); then
  tests/tools/still-says.test.mjs 12 and 13 and tests/tools/still.test.mjs 274 and 279 hold the object by toEqual.

The scenes' builders (first the boardwalk's; whose that folder is I have by the sibling list only: UNKNOWN to me by proof):
- src/scenes/boardwalk/draw.ts 20: the water's sheet goes through builtWaterOf; nothing is filtered out.
- src/scenes/boardwalk/parts.json, the row boardwalk.swamp-water-boardwalk: state and madeOf as look's patch has
  them, but src/scenes/standins.ts STAYS among its files (the sheet is still made there).
- src/scenes/boardwalk/boardwalk.test.ts 29 to 37 (the list handed to layoutFaults) and 64 to 66 (a row with no
  model file must today be drawn as a stand-in and must not read as built: a third case for a built sheet).
- Then npm run parts by whoever lays it (parts/PARTS.json is written from the folders' files).
- src/scenes/standins.ts: no change.
- The 10 other rows of the method Water (MEASURED: parts/PARTS.json holds 11 rows of that method, all stand-in
  today, the boardwalk's among them) and the sheets of other rows (the escape's rising water) stay stand-in
  sheets. A list may hold both kinds; each flips alone, later, on its own ruling.

## 5. Each checking view: what it reads before, what after

1. The tint (the drawer's view water). BEFORE: every stand-in sheet, flat, from shallow to deep by its depthM
   (standins.ts 623 to 628). AFTER: the same lines, every sheet of either kind. Nothing leaves the view.
2. The ids (view ids). BEFORE: the sheet in the colour of its part's name (619, 620). AFTER: the same for a built sheet.
3. The stand-in marks (view standins). BEFORE: the sheet in the mark (617, 618). AFTER: a stand-in sheet in the
   mark as before; a built sheet shown flat and dim, unmarked. The mark still follows the flag in the data alone.
4. The marks on the water, as the gathering of frames is told them (the lead's "marks", if he means these).
   BEFORE: with no marksMoved from the look, a box round every stand-in sheet (529 to 543); a ring over no sheet
   is a change nothing tells. AFTER: a box round every sheet of either kind; a ring over the boardwalk's water is
   told as today. A built sheet that rises is told as boxes as a stand-in sheet is (480 to 484).
5. The parts faults (tests/scenes/checks.ts, the tools'). layoutFaults BEFORE: reads the stand-ins; a water of the
   layout must be found once, drawn as water, at the layout's size and place (175 to 189). AFTER: reads the
   stand-ins and the built sheets; the same sums on a built sheet; a part drawn as both kinds is a fault
   (faultsOf 464). partsFaults BEFORE: every row a stand-in, every row drawn (221, 225 to 232). AFTER: a row whose
   part is drawn as a built sheet must read built, by code; a row drawn as a stand-in must read stand-in; a row
   drawn as neither is "never drawn" as today. That is one more thing asked, none less.
6. The still's record. BEFORE: its flag standIn (any stand-in in the list, standins.ts 418); its things, counted
   from partsOfList (pieces and models a part, tools/lib/still-says.mjs 16 to 28); the document of the list
   (standins.ts 939); a still of one part finds the part by partsOfList (src/capture/interface.ts 480, 572).
   AFTER: the flag falls only when no stand-in is left in the list; partsOfList names the water's part with
   sheets 1 and its ball, so a still of that part is framed as today; the document names the thing with
   is 'water' and standIn false. What the still's sentence says of it is the tools' (C3).
7. The parts check (npm run parts -- --check; tools/parts.mjs, tools/lib/parts-core.mjs). It reads the folders'
   parts.json and what git tracks, not the drawing (MEASURED: parts.mjs 1 to 9; parts-core.mjs 34 to 39, 232, 429).
   BEFORE and AFTER it reads the same things. A row built by code must give the kit's line (232) and tracked
   files (429). No row is made by code on that tree today (MEASURED): how the check's rule 54 reads this row I
   did not run: UNKNOWN.
8. Not asked, named for wholeness: the views path and messages and the drawer's plain picture (no look) draw a
   built sheet as they draw a stand-in sheet (612, 629 to 631); colliders shows no sheet today and none after (621).

## 6. For each view, the test that fails if it goes blind

New cases, the engine's (titles as planned; each is seen red once on a broken copy before it is offered):
- T1, src/core/draw.test.ts: "takes a built sheet of water beside a stand-in sheet: both are the list's water,
  only the stand-in is a stand-in, and a built sheet that carries the flag, has no water's shape or stands twice
  with a stand-in of its part is named". Holds: the contract, views 3, 5, 6.
- T2, tests/core/standins.test.ts: "shows a built sheet of water wherever a stand-in sheet is shown: by its depth
  in water, by its part in ids, dim in path and messages, grey in the plain picture; and in standins without the
  mark". It fails if tintOf answers shown false, or another tint than a stand-in sheet of that depth and part
  gets. Holds: views 1, 2, 3, 8.
- T3, tests/core/standins.test.ts: "a ring over a built sheet of water is told by the sheet's box, and a built
  sheet that rises is told as boxes, as a stand-in sheet is". It fails if the telling is null. Holds: view 4.
- T4, tests/core/standins.test.ts: "names a built sheet's part among the parts of the list with its ball and among
  the water parts, never among the stand-in parts". Holds: view 6.
- T5, tests/core/page.test.mjs (a page test: not run on my side without a word): "a built sheet of water is seen
  in the stills of the views water and ids: the pixels over it wear the tint of its depth and its part's colour,
  and the view standins leaves it unmarked". Pixels are read by code at the sheet's place from the list. Holds:
  views 1, 2, 3 on the page itself.

Cases that stand and keep holding:
- tests/core/standins.test.ts 160, 190, 376, 394 (the stand-in sheet in standins and ids, in water, rising, told whole).
- src/scenes/boardwalk/boardwalk.test.ts 25, "draws every thing of its area of the layout once: as the built
  model of its part, or as a stand-in at its size and place where no model stands for it": through layoutFaults
  it fails with "is drawn 0 times" when a scene hands no sheet. With the plan it stays the guard that no scene
  goes back to handing none. Its title would gain the built sheet (the scenes' line, named).

Owed by others, named here so that none is missed:
- Tools: a case for partsFaults and layoutFaults that a built sheet is read (a sheet moved, a sheet taken out and
  a row of the wrong state each give a fault). File tests/scenes/checks.ts is a helper, so where the case lies is
  the tools' to say: UNKNOWN to me.
- Look: a case that its sample does not draw the drawer's flat shape of a built sheet, and that the mirror's keep
  and a wet room read a built sheet as they read a stand-in sheet (tests/world/).

No check is loosened or removed by any line above. Two lines ask more than today (view 5, the row's state by the
kind drawn; faultsOf, the flag false on a built sheet).

## 7. An order of laying in which every step is green alone (offered, not ruled)

1. Engine: sections 2 and 3 with T1 to T4. No list of the repo holds is 'water' today (MEASURED: 0 lines under
   src, tests, tools), so no picture and no existing test reads a changed thing.
2. Look: its readers take both kinds (index.ts 320 and 398, outside.ts 762).
3. Tools: checks.ts reads both kinds; the still's sentence if ruled.
4. The scene: the boardwalk's one line, its row, its test's lines, npm run parts. Only here does a picture change:
   the standins view loses one mark, and the record one stand-in part.

## 8. Choices for the lead

- C1. The word in the data: is 'water' (offered) or another. The view is also named water; they do not meet in code.
- C2. Who keeps the drawer's flat shape of a built sheet out of the look's clean picture: the look (index.ts 398,
  offered: it knows which surface it draws) or the drawer (hidden wherever a look draws the sample).
- C3. The still's sentence: name built sheets (the tools' four test lines move, each named) or leave it as it is
  (then the record's things say nothing of a built water; the document of the list still names it).
- C4. Whether "built" in the data should also rest on the look's own word: the look hands the list of the sheets
  it draws a surface for, as it hands lookWithout for models (standins.ts 906), and the record names a built sheet
  no surface is drawn for. One member in src/core/look-hook.ts (mine) and its filling in src/world/ (look's).
  Without it, a built sheet rests on the row, its files and the scenes' test alone.

## 9. What I do not know

- How the inside's sample treats the drawer's sheet of a room's water (src/world/index.ts 350, lightStandIns; "the
  look's own sheets lie where the drawer's sheet lay", 360): not read whole. It matters for a room's flip, not
  for the boardwalk's.
- Whether any tool under tools/ beyond still-says reads a stand-in sheet by its kind: look's paper names none; I
  searched src, tests and tools for the kind's readers and found none under tools/ (MEASURED by git grep), but
  out/ and kept records were not searched.
- How tools/lib/parts-core.mjs reads a row built by code for the method "Water" (rule 54): not run.
- Who owns src/scenes/boardwalk/ and src/scenes/standins.ts, by proof.
- The cost of T5 on the page (a still of two or three views): not measured.
- kit/03-METHOD.md 202 is read (the planned surface under src/world/); whether the lead holds the row's flip to
  the whole of that line (the mirrored pass, the wet line, the refraction) is his, and no part of this plan.
