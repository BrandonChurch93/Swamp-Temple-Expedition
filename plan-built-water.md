# Plan on paper: a built sheet of water in the drawing contract (a DRAFT for the lead's ruling; no code is laid)

Written by engine on the deputy's note n3620 (6:26 PM MT, Dec 9), the lead's word of 6:02 PM MT, point 2. Written 6:33 PM MT, Dec 9.
Nothing of it is built; no file of the repo is changed; no picture was opened or made; nothing was run.
Read at lead/batch18 383553163 by git show (every line number below is that tree's). Under src/core, tests/core,
tests/scenes and src/scenes/standins.ts that tree differs from main 6a982c0a5 in two test files alone
(tests/core/papers.test.ts, tests/scenes/causeway-vines.test.ts): MEASURED by git diff --stat.
Look's paper read whole: agent/look-pairs 66c4c3e25, water/flip-boardwalk.md and its .patch (not laid, not to be laid).

REVISION 2, written 8:52 PM MT, Dec 9, on the deputy's note n3648. Written in: the lead's rulings of 7:27 PM MT (n3635) and of [R2]
8:32 PM MT (n3648), and look's paper on this plan (agent/look-report f788a604e, water-plan-lines.md), its 2a to 2d [R2]
as look wrote them. A line that ends with the mark R2 in square brackets is changed or new against the draft [R2]
(agent/core-state-report 271087dba); every other line is the draft's, word for word. The draft's lines that were [R2]
changed or removed are listed by number at the end. Before and after of the changes that came from look's paper: [R2]
plan-built-water-changes.md beside this file. [R2]
What is laid since the draft, each on a branch of its own and in no batch: step 1 (sections 2 and 3 with T1 to T4), [R2]
agent/core-built-water ba8c673caffa768b8e7de8a93d781126ef86a4cc; T5 as text, not run, agent/core-built-water-t5 [R2]
f21780c7271707f710de93eae5a867f406132d03. Line numbers of lead/batch18 383553163 stand as the draft gave them. [R2]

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
- For the open swamp the look's surface is ONE sheet of its own at the layout's water line (-1.2 m), not made from [R2]
  the scenes' sheets (src/world/outside.ts 1181 to 1194; STATED by look, its 2a): a square of water.reachM (300 m) [R2]
  each way from the middle of the outside's areas. It leaves out every sheet of the picture within [R2]
  water.mirrorKeepUnderM (0.12 m) of that height (1191) and draws a sheet at another height from that sheet's own [R2]
  triangles (1192). The skip asks the height alone, not the ground plan. So for an outdoor sheet at the water [R2]
  line the look's surface stands whether the sheet is handed as a stand-in, as built, or not at all; the sheet is [R2]
  handed for the drawer's views, the marks' boxes, the part's ball and the checks. [R2]
- By look's numbers (STATED, its 2b): the boardwalk's sheet lies inside that square with 285 m to spare in x and [R2]
  287.4 m in z; all seven outdoor sheets lie inside it, the least to spare 253.4 m. [R2]
- The lead, 8:32 PM MT: "One sheet over the open swamp is line 202's own word: one surface for each body of water." [R2]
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
- src/core/look-hook.ts 19 to 23: the comment (the group holds built sheets too), and one member, ruled (C4, Way 1): [R2]
  surfaceOf(sheet: BuiltWater): boolean, a word on the sheet alone, laid in step 1. Its comment gains, not laid yet: [R2]
  "asked of a picture whose eyes stand where the sheet's own part of the world is drawn: outside for an outdoor [R2]
  sheet, in its room for a room's". The look fills the member by calling its one plain function (below). [R2]
- src/core/REPORT.md 189 and src/capture/interface.ts 1135: one sentence each (what a list holds). No code there.
- src/core/draw.test.ts, tests/core/standins.test.ts, tests/core/page.test.mjs: NEW cases only (section 6). No case [R2]
  that stands is changed or removed; the import lines of the first two moved in step 1 (named in [R2]
  step1-built-water.md). [R2]
- tests/core/small-world/small-world.ts 5 and 61, tests/core/small-world/page-seam.ts 10 and 31: moved by T5's text [R2]
  (the word `sheet` of the address; named before they moved, t5-built-water.md). [R2]

Look (src/world/, its own):
- src/world/index.ts 320: the key of the list it lays out reads stand-ins alone; a built sheet that moves must be in it.
- src/world/index.ts 398: the outside's sample hides the drawer's shapes whose userData.standIn is true and draws
  the rest as guests. A built sheet's flat shape would be drawn as a guest: one line there hides it (C2).
- src/world/outside.ts 768, the reading line of standInTriangles (762 to 778): it reads the built sheets beside the [R2]
  stand-ins, so that a built sheet at another height than the water line is drawn from its own triangles (1192) [R2]
  and the look's own count of triangles (1195, told at 1505) does not fall. 799 needs NO line: it reads standInsOf, [R2]
  which gives no built sheet, so the water stays out of what stands, as today (STATED by look, its section 1). [R2]
- src/world/pool.ts 93, 94, 117 and 504 (a room's sheets, read as thing.is === 'standin'): needed before any room's
  water flips; not for the boardwalk's.
- src/world/pool.ts 607 and 608 (hide, 604 to 614, called at 531 and 591: the drawer's shapes whose [R2]
  userData.standIn is true AND whose part is one of the room's own water parts are hidden for the sample, and the [R2]
  look's sheets lie there): needed before any room's water flips (STATED by look, its 2c). [R2]
- src/world/inside.ts 351 (lightStandIns, 345 to 359, called at index.ts 350: every mesh whose userData.standIn is [R2]
  true wears the look's one plain grey for the sample). Look has it for a room's flip alone (its 2c). The lead, [R2]
  8:32 PM MT: "inside.ts 351 stands in the boardwalk's step, as engine has it against look. It asks more." Why: [R2]
  the page's list is every folder's list joined at every tick (src/capture/world.ts 181 to 183) and the boardwalk [R2]
  hands its sheet whatever the state (src/scenes/boardwalk/draw.ts 17 to 22), so with the eyes in a room the [R2]
  outdoor sheet is in the list (MEASURED by reading on c660244ee). [R2]
- pool.ts 94 and 118 take a sheet's triangles through standInTriangles, so they rest on outside.ts 768 too (STATED [R2]
  by look, its 2d). [R2]
- A NEW file of its own under src/world/, look's (its name is look's to give): ONE plain function that reads types [R2]
  only and no page. In: the list, the layout, the look's numbers. Out: for a built sheet, whether the look draws a [R2]
  surface for it, by the rule of C2 (section 8). The lead, 8:32 PM MT: "The hook's member calls the same function, [R2]
  and a look's test proves the look's own drawing decides by it." One function for the page and the check. [R2]
- Its own tests (tests/world/pool.test.ts, thrown.test.ts, surfaces.test.ts build stand-in sheets today), and the [R2]
  cases of section 6 that are look's. [R2]

Tools:
- tests/scenes/checks.ts, layoutFaults: 162 (things = the stand-ins), 163 (every thing of the list must be a
  stand-in), 175 (found). partsFaults: 221 (every row is a stand-in), 225 (drawnParts from the stand-ins).
- tools/lib/still-says.mjs 16 to 28 and 34 to 43: the still's sentence names built sheets (C3, ruled); then [R2]
  tests/tools/still-says.test.mjs 12 and 13 and tests/tools/still.test.mjs 274 and 279 hold the object by toEqual.
  The lead: "Tools shows each of the four test lines before and after; none says less." [R2]
- The scenes' check fails for a built sheet no surface is drawn for (C4, ruled), by look's one plain function. The [R2]
  lead, 8:32 PM MT: a scenes' TEST and the tools' check may read src/world ("two tests do it on main today ...: [R2]
  crossing/models.test.ts, logrun/logs.test.ts"); a scenes' SOURCE file may not. [R2]
- The term the lead added to Way 1, 8:32 PM MT: "the scenes' check fails for a built sheet that any list hands to [R2]
  a picture whose eyes stand outside the sheet's own part of the world; there it would show as the drawer's flat [R2]
  shape or as a hole." How node decides it from world/layout.json: the lead's text comes to engine first (STATED by [R2]
  n3648); it has not come yet: UNKNOWN, and not written here. [R2]
- STATED by n3648, item 4: tools' layout check and its sheets' change to the still land in the same batch as [R2]
  step 1, and tools' one line that knows a sheet by its data turns to the contract there. [R2]

The scenes' builders (first the boardwalk's: src/scenes/boardwalk/ is near's, and untouched until the lead rules on the whole plan; STATED by n3635): [R2]
- src/scenes/boardwalk/draw.ts 20: the water's sheet goes through builtWaterOf; nothing is filtered out.
- src/scenes/boardwalk/parts.json, the row boardwalk.swamp-water-boardwalk: state and madeOf as look's patch has
  them, but src/scenes/standins.ts STAYS among its files (the sheet is still made there).
- src/scenes/boardwalk/boardwalk.test.ts 29 to 37 (the list handed to layoutFaults) and 64 to 66 (a row with no
  model file must today be drawn as a stand-in and must not read as built: a third case for a built sheet).
- Then npm run parts by whoever lays it (parts/PARTS.json is written from the folders' files).
- src/scenes/standins.ts: no change, by anyone (STATED by n3635). [R2]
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
9. The look's own count of triangles (src/world/outside.ts 1195, told in what the look says of itself, 1505; STATED [R2]
   by look, its 2e). BEFORE: it adds the triangles of every stand-in sheet standInTriangles gives. AFTER: the same [R2]
   number where 768 reads both kinds; without that line it falls by the sheet's triangles. A number of a record, [R2]
   no picture. The test that fails if it falls is the look's to name. [R2]
10. The page's word on a built sheet's surface (describe, waterWithout; laid in step 1). BEFORE: none. AFTER: each [R2]
   built sheet the look's member answers false for, by part and piece; null where no look can say. It is the [R2]
   answer of look's one plain function, the same the scenes' check reads. [R2]

## 6. For each view, the test that fails if it goes blind

New cases, the engine's (titles as planned; each is seen red once on a broken copy before it is offered). T1 to T4 [R2]
are laid in step 1 and were each seen red once (step1-built-water.md and red-green/ beside this file); on [R2]
ba8c673ca their titles stand at src/core/draw.test.ts 125 (T1) and tests/core/standins.test.ts 177 (T2), 469 (T3), [R2]
209 (T4): [R2]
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
- T5, tests/core/page.test.mjs 3505 on agent/core-built-water-t5 f21780c72, part world.water: "a built sheet of [R2]
  water is seen in the views water and ids as a stand-in sheet of its part and depth is, and the view standins [R2]
  leaves it unmarked". LAID AS TEXT, NOT RUN; whether it is green is UNKNOWN. Two pages, one after the other; the [R2]
  pixel is worked out by code from the state's eyes and the sheet's own numbers. Holds: views 1, 2, 3 on the page [R2]
  itself. The lead, 8:32 PM MT: "It runs ONCE, the two-page form, alone ... A kill: no second try; tell me. It is [R2]
  a term before the first water row flips on main, not before step 1 lands." What the run needs: t5-built-water.md. [R2]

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
- Tools, by the rulings of C4: a case that the scenes' check fails for a built sheet look's function draws no [R2]
  surface for; and a case for the lead's added term (a built sheet handed to a picture whose eyes stand outside [R2]
  the sheet's own part of the world), once his text on how node decides it is in. [R2]
- Look, cases owed, none written today (STATED by look, its section 4: for the boardwalk's sheet no test of its [R2]
  side fails if its side goes blind): [R2]
  (a) its planned title: "lays one sheet of open water under every outdoor sheet of the layout at the water line, [R2]
  hides the drawer's flat shape of a built sheet there and of no other, and names that sheet's part as drawn for"; [R2]
  (b) for a room: the cases at tests/world/pool.test.ts 52, 76 and 496 build stand-in sheets alone; each needs [R2]
  its like with a built sheet before a room's water flips; [R2]
  (c) a test that the look's own drawing decides by the one plain function (the lead, 8:32 PM MT); [R2]
  (d) the lead, 8:32 PM MT: "Term (a) is NOT met yet. Each of the three terms held by reading alone gets a test by [R2]
  code, no picture drawn: the surface is in the pass for a sample with the eyes in the sheet's area; the ripple [R2]
  changes with the tick; the mix changes with the view angle. A film-tier picture stays UNKNOWN and is said so." [R2]

No check is loosened or removed by any line above. Two lines ask more than today (view 5, the row's state by the
kind drawn; faultsOf, the flag false on a built sheet).
Three more ask more than the draft did: the scenes' check on a sheet without a surface (C4), the lead's added [R2]
term on the eyes outside the sheet's own part of the world, and inside.ts 351 in the boardwalk's step. [R2]

## 7. An order of laying in which every step is green alone (steps 1 and 3 ruled in part; the rest offered) [R2]

1. Engine: sections 2 and 3 with T1 to T4. No list of the repo holds is 'water' today (MEASURED: 0 lines under
   src, tests, tools), so no picture and no existing test reads a changed thing.
   LAID on agent/core-built-water ba8c673ca, in no batch. The lead, 8:32 PM MT: "Accepted in form on its own [R2]
   branch. It lands only after the flag's lines of ruling 6, joined over them by engine." The join is a merge by [R2]
   engine over the joined flag head, once the deputy has mailed that head; the member's comment (Way 1) is laid [R2]
   with it. With step 1, in the same batch (STATED by n3648): tools' layout check, its sheets' change to the [R2]
   still, and tools' one line that knows a sheet by its data. [R2]
2. Look: its readers take both kinds (index.ts 320 and 398, outside.ts 768, inside.ts 351), its one plain function [R2]
   in a file of its own, the filling of the hook's member by it, and its cases (a), (c) and (d) of section 6. For [R2]
   a room's flip, later: pool.ts 93, 94, 117, 504, 607, 608 and case (b). [R2]
3. Tools: checks.ts reads both kinds (with step 1, as above); the still's sentence (ruled); the check on a sheet [R2]
   without a surface and the lead's added term, by look's function and by his text. [R2]
4. The scene: the boardwalk's one line, its row, its test's lines, npm run parts. Only here does a picture change:
   the standins view loses one mark, and the record one stand-in part.
   Terms before the first water row flips on main, as ruled: T5 has run once and is green; the three tests by code [R2]
   of term (a) stand; a film-tier picture is said UNKNOWN. No row flips by this paper. [R2]

## 8. Choices for the lead (all four ruled: 7:27 PM and 8:32 PM MT, Dec 9; his words in quotes) [R2]

- C1. The word in the data: is 'water' (offered) or another. The view is also named water; they do not meet in code.
  RULED: "The word 'water' as offered. T1 must show that standInsOf never counts a built sheet and always counts [R2]
  a stand-in sheet." Laid: T1, src/core/draw.test.ts 139 to 144 and 148 on ba8c673ca. [R2]
- C2. Who keeps the drawer's flat shape of a built sheet out of the look's clean picture: the look (index.ts 398,
  offered: it knows which surface it draws) or the drawer (hidden wherever a look draws the sample).
  RULED: "The look hides the drawer's flat shape, and only for a sheet it draws a surface for." The rule, as look [R2]
  gives it (its section 3): a surface is drawn for a built sheet (i) outside, where it lies within 0.12 m of the [R2]
  water line with every corner in the look's square (the look's one sheet covers it); (ii) outside, at another [R2]
  height, once outside.ts 768 reads built sheets; (iii) in a room, where its part is one of the room's own water [R2]
  parts (pool.ts 607). For no other sheet; such a sheet's flat shape stays shown. What it needs from the drawer is [R2]
  laid in step 1: userData with part, standIn false and water true on the flat shape. [R2]
- C3. The still's sentence: name built sheets (the tools' four test lines move, each named) or leave it as it is
  (then the record's things say nothing of a built water; the document of the list still names it).
  RULED: "The still's sentence names built sheets. Tools shows each of the four test lines before and after; none [R2]
  says less." [R2]
- C4. Whether "built" in the data should also rest on the look's own word: the look hands the list of the sheets
  it draws a surface for, as it hands lookWithout for models (standins.ts 906), and the record names a built sheet
  no surface is drawn for. One member in src/core/look-hook.ts (mine) and its filling in src/world/ (look's).
  Without it, a built sheet rests on the row, its files and the scenes' test alone.
  RULED, 7:27 PM MT: "Yes: one member in src/core/look-hook.ts. A built sheet no surface is drawn for fails the [R2]
  scenes' check; if that cannot be, tell me why." Laid in step 1 as surfaceOf(sheet): boolean, not as a list. [R2]
  RULED, 8:32 PM MT, on its form: "Way 1: the member stays a word on the sheet alone, with engine's comment. One [R2]
  function for the page and the check." The comment, not laid yet: "asked of a picture whose eyes stand where the [R2]
  sheet's own part of the world is drawn: outside for an outdoor sheet, in its room for a room's". [R2]
  The term he added so that Way 1 hides nothing: "the scenes' check fails for a built sheet that any list hands to [R2]
  a picture whose eyes stand outside the sheet's own part of the world; there it would show as the drawer's flat [R2]
  shape or as a hole." And: "inside.ts 351 stands in the boardwalk's step, as engine has it against look. It asks [R2]
  more." [R2]
  The one function: "one plain function in a file of its own under src/world/, look's, reading types only, no [R2]
  page. The hook's member calls the same function, and a look's test proves the look's own drawing decides by it." [R2]
  A scenes' test and the tools' check may read src/world; a scenes' source file may not. [R2]

## 9. What I do not know

- Answered by look (its 2c) and gone from this list: how the inside's sample treats the drawer's sheet of a [R2]
  room's water (inside.ts 345 to 359, pool.ts 604 to 614; section 4 carries the lines). [R2]
- Whether a built outdoor sheet's flat shape is in sight from any room (inside.ts 351): no picture was drawn for it. [R2]
- How node decides the lead's added term from world/layout.json: his text has not reached me. [R2]
- The words of term (a) beyond the lead's ruling quoted in section 6: not with me. [R2]
- The test of the look's that fails if its count of triangles falls (view 9). [R2]
- Whether T5 is green: it was not run. [R2]
- Whether any tool under tools/ beyond still-says reads a stand-in sheet by its kind: look's paper names none; I
  searched src, tests and tools for the kind's readers and found none under tools/ (MEASURED by git grep), but
  out/ and kept records were not searched.
- How tools/lib/parts-core.mjs reads a row built by code for the method "Water" (rule 54): not run.
- Settled by the deputy (n3635) and gone from this list: src/scenes/boardwalk/ is near's; src/scenes/standins.ts [R2]
  is changed by no one. [R2]
- The cost of T5 on the page: on paper in t5-built-water.md (two sites of about 500 MB each before the page's own [R2]
  files); how long it runs is not measured. [R2]
- kit/03-METHOD.md 202 is read (the planned surface under src/world/); whether the lead holds the row's flip to
  the whole of that line (the mirrored pass, the wet line, the refraction) is his, and no part of this plan.

## The draft's lines changed or removed in revision 2 (numbers of 271087dba's file) [R2]

- 82, 84 to 85, 91, 94, 99, 102, 109, 147, 159 to 162, 175 to 176, 181, 185 to 186, 190, 204 to 206, 211 to 212. [R2]
- Each stands above with its new words, marked. No ruling, test or check of the draft is taken out: where a draft's line [R2]
  named a choice, the ruling is written under it and the draft's words stay. [R2]
