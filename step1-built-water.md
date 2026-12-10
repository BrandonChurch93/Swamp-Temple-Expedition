# n3635: the two branches, T5's cost on paper, and C4 (engine_builder, written 7:43 PM MT, Dec 9)

Each line is MEASURED, STATED or UNKNOWN. Nothing here is offered for a batch but branch A, which waits on the
deputy's reading. No row, no room, no file under src/scenes, src/world, tests/scenes or tools is changed.

## A. agent/core-model-flag, head 057efa0dbb97572019508873857ad348b08283f0 (over main c660244ee)

Five files, all mine: src/core/draw.ts, src/core/standins.ts, src/core/models.ts (a comment only),
src/core/draw.test.ts, tests/core/standins.test.ts. MEASURED.

- draw.ts: BuiltModel.standIn is a boolean (was the literal false). flaggedOf(list) gives every thing that carries
  the flag: the stand-ins and the flagged models. standInsOf is unchanged. faultsOf names a model whose flag is
  neither true nor false.
- standins.ts: modelTintOf(thing, view) is the flat colour of a model in a view of the drawer's: the stand-in's
  mark in standins where the model carries the flag, dim where it does not; ids, colliders and the other views
  as before. The drawer's flag (get standIn), describe() (standIns, standInParts) and standInParts() count
  flagged models. partsOfList() gains flaggedModels beside pieces and models.
- models.ts: userData.standIn of a file's root stays false, said in a comment: the look's outside sample hides
  what carries userData.standIn true (src/world/index.ts 398), and a flagged file must still be drawn.
- How far flags a row's model: standIn: true on the thing it hands (flooded/made.ts 53, sideroom/made.ts 60,
  gate/stone.ts 58, by far's paper).

Cases, the two files alone (npx vitest run src/core/draw.test.ts tests/core/standins.test.ts):
- GREEN with the mend: 34 of 34. red-green/A-green.txt. MEASURED.
- RED without it (the three sources as on main, the tests as written): 3. red-green/A-red.txt. MEASURED.
  - src/core/draw.test.ts 125 (new), "takes a built model that carries the flag of a stand-in, a file drawn for a
    part that is still one: no fault, counted with the stand-ins by flaggedOf and never by standInsOf": red at 131.
  - tests/core/standins.test.ts 179 (new), "marks a built model that carries the flag in the standins view as it
    marks a stand-in, leaves a built one dim, and counts the flagged one in the picture's flag and its stand-in
    parts": red on main at its first call; red by behaviour on two broken copies: the mark's line taken out, red
    at 189 (red-green/A-red-nomark.txt); the flag read from standInsOf again, red at 206 (A-red-noflag.txt).
  - src/core/draw.test.ts 73 (stands), "names what is wrong with a list, a line a fault": red on main's source
    with its two moved lines.
- Test lines that moved (every one, before and after):
  - draw.test.ts 84: "standIn: true" became "standIn: 'yes'" (a model's flag true is no fault now; the broken
    model carries what is no flag).
  - draw.test.ts 96: 'thing 6 (small.idol): it is a built model and carries the flag of a stand-in' became
    'thing 6 (small.idol): it is a built model and its flag is neither true nor false'.
  - draw.test.ts 6: the import gains flaggedOf.
  - standins.test.ts 3: new, import of Group from three. 6 (was 5): the import gains type BuiltModel. 8: new,
    import of type ModelsDrawer. 9 (was 7): the import gains modelTintOf.
- tsc on the tree: 18 errors, each a JSON file the thin tree does not hold (public/, pipeline/); none other. MEASURED.
- Not run: the whole npm test, page tests (the standing rule).

Outside my leave in this note ("src/core/ and their tests"), unchanged, named so that none is missed:
- src/capture/interface.ts 486: the record of a still of one part says standIn: found.pieces > 0. For a part drawn
  as a flagged model alone it says false. One line would read flaggedModels too. It is in my label; I ask before I
  touch it. The picture's own flag (interface.ts 399, 455, 957) reads the drawer's and is right with the mend.
- tools/lib/still-says.mjs (the tools'): the still's sentence counts pieces and models; it says nothing of a
  flagged model. UNKNOWN whether the lead wants it to.
- Lines of others that hold a model's flag false, which the flagged rows meet (far's and others' to read):
  src/scenes/flooded/made.ts 95, src/scenes/gate/gate.test.ts 81 and 145, src/scenes/logrun/dressing.ts 88,
  src/hands/draw.test.ts 124, src/scenes/boardwalk/boardwalk.test.ts 32, src/scenes/crossing/models.test.ts 193,
  src/scenes/landing/models.test.ts 96, src/scenes/landing/boat.test.ts 59 and 87, src/scenes/escape/made.test.ts
  187, 254, 309, src/scenes/causeway/sample/checks.ts 398, 1764, 2157, 2449, tests/creatures/spider-rows.test.ts
  47. MEASURED by git grep on c660244ee. Which of them a flagged row passes through I did not run: UNKNOWN.

## B. agent/core-built-water, head ba8c673caffa768b8e7de8a93d781126ef86a4cc (over main c660244ee, apart from A)

Step 1 of plan-built-water.md: sections 2 and 3 with T1 to T4. Not for a batch. Five files, all mine:
src/core/draw.ts, src/core/standins.ts, src/core/look-hook.ts, src/core/draw.test.ts,
tests/core/standins.test.ts. No list of the repo holds is 'water' (MEASURED: 0 lines under src, tests, tools on
c660244ee), so no picture and no other test reads a changed thing.

- draw.ts: BuiltWater (is 'water', part, unit, standIn false, piece, shape WaterShape, pose); DrawThing gains it;
  WaterSheet; waterSheetsOf(list); builtWaterOf(sheet), which refuses what is no stand-in sheet of water, in
  words. standInsOf is unchanged. faultsOf asks of it a part, a unit, a piece with a name, a pose, the flag false,
  a shape that is a water with an outline; a part and piece that stand twice is named by the line that stands.
- standins.ts: the drawer keeps the same flat shape, under the same key, with userData { part, unit, piece,
  standIn: false, water: true }. tintOf answers a built sheet as a stand-in sheet of its part and depth in the
  plain picture, water, ids, path, messages and colliders; in standins it lies flat and dim as in path, without
  the mark. The boxes of the water (the marks, a sheet that rises) read both kinds. describe() gains waterParts
  (the parts drawn as built sheets) and waterWithout; partsOfList() gains sheets.
- look-hook.ts (C4): one member, surfaceOf(sheet): boolean, left out where a look cannot say. describe() names in
  waterWithout the built sheets a look answers false for, null where no look can say.

Cases (npx vitest run src/core/draw.test.ts tests/core/standins.test.ts): GREEN 36 of 36 (red-green/B-green.txt);
on main's sources the four new cases are RED (red-green/B-red-main.txt); each seen red once by behaviour on a
broken copy. MEASURED.
- T1, src/core/draw.test.ts 125, "takes a built sheet of water beside a stand-in sheet: both are the list's
  water, only the stand-in is a stand-in, and a built sheet that carries the flag, has no water's shape or stands
  twice with a stand-in of its part is named". C1 is held at lines 139 to 144 (standInsOf of a built sheet alone
  is empty; of a stand-in sheet alone it is that sheet; of both it holds the one and not the other) and 148.
  Broken copy: standInsOf also takes is 'water'. Red at 139. red-green/B-red-T1.txt.
- T2, tests/core/standins.test.ts 177, "shows a built sheet of water wherever a stand-in sheet is shown: by its
  depth in water, by its part in ids, dim in path and messages, grey in the plain picture; and in standins
  without the mark". Broken copy: the line that answers a built sheet in standins taken out. Red at 192.
  red-green/B-red-T2.txt.
- T3, tests/core/standins.test.ts 469, "a ring over a built sheet of water is told by the sheet's box, and a
  built sheet that rises is told as boxes, as a stand-in sheet is". Broken copy: the drawer keeps no shape for a
  built sheet. Red at 486 (the telling is null); the same copy reddens T2 at 199 and T4 at 221.
  red-green/B-red-T3.txt.
- T4, tests/core/standins.test.ts 209, "names a built sheet's part among the parts of the list with its ball and
  among the water parts, never among the stand-in parts". Broken copy: partsOfList leaves the kind out. Red at
  221. red-green/B-red-T4.txt. The same case holds C4's member at lines 236 to 249.
- Existing cases: none changed. Two import lines moved: draw.test.ts 6 gains builtWaterOf and waterSheetsOf;
  standins.test.ts 5 gains builtWaterOf.
- tsc on the tree: the same 18 errors of the thin tree, none other. MEASURED.

Two lines that read against each other, named:
- The paper (section 3) says "userData { part, unit, piece, standIn: false, water: true }" for a built sheet and
  C2 says the look hides the flat shape "only for a sheet it draws a surface for": so the look's line at
  src/world/index.ts 398, which today hides by standIn true alone, would draw a built sheet's flat shape as a
  guest until look's own change. No scene hands one, so no picture shows it today. The look's to lay.
- A and B do not join by themselves: a merge of the two heads stops in four files (src/core/draw.ts,
  src/core/standins.ts and the two test files; MEASURED by git merge-tree). B is not for a batch; when it is
  called I merge main into it and mend the four by hand, with both sets of cases run again.

## C4. Can a built sheet no surface is drawn for fail the scenes' check?

On the page: yes, by what is laid. The drawer asks the look's surfaceOf for each built sheet of the list and names
in describe().waterWithout the ones it answers false for; a page test or the still's record can fail on a list
that is not empty there.

In the scenes' check as it runs today (tests/scenes/checks.ts, node, a folder's list alone, no page, no look):
not by my files alone, and this is why. The check never makes a look: what the look draws is decided in
src/world/ on a page, with the layout, the config and the look's file in hand. The member is written so that it
can be: surfaceOf rests on the sheet alone and on what the look was made from, on no camera, frame or state. So
if look gives the same answer as a plain function that node can call without a page (look's to say whether
src/world/outside.ts can), the tools' check can call it for every built sheet of a folder's list and fail on
false. That is two lines of others: look's (the function standing alone, and surfaceOf calling it) and tools'
(the call in checks.ts). Whether tests/scenes may read src/world is the lead's or the tools' to say: UNKNOWN.
Until then the guard is on the page alone.

## T5. Its cost, on paper (nothing laid)

What T5 is: a page test, "a built sheet of water is seen in the stills of the views water and ids: the pixels over
it wear the tint of its depth and its part's colour, and the view standins leaves it unmarked".

- No scene hands a built sheet and the rooms stay untouched, so the page of the world cannot show one. The page
  tests have a way that fits: the small world of the tests changes its list by a word in the address
  (tests/core/small-world/small-world.ts 193, MODEL_WORD, is one such word). T5 needs one more word there under
  which the small world hands its own pool through builtWaterOf.
- Files, all mine: tests/core/small-world/small-world.ts (one word and one line of the list, about 8 lines);
  tests/core/page.test.mjs (one new part with one case, about 50 lines; the file cuts itself into parts by name,
  line 74, so the case can be asked for alone with PAGE_PART); tests/core/small-world/small-look.ts only if the
  look's answer is to be seen on a page too (surfaceOf true and false, about 8 lines, and one more page). No file
  under src/. No existing case's line moves.
- What it opens: two pages one after the other (the pool as a stand-in, the pool as built), each closed when its
  stills are taken; on each, three stills at the tests' own small size, one a view (water, ids, standins), the
  view set by the page's own call (setDiagnostic, as line 417 does). Six stills; nine with the look's page.
- Time: UNKNOWN, not run. By the file's own dated measures (STATED there, not measured again by me): a page of
  the small world opened in 3.4 s and drew its first frame in 1.3 s (line 255, Dec 3); one open page stood at 3
  renderer processes and 1,087 MB over the browser (lines 2204 to 2207, Dec 6). So two or three pages in turn, no more
  than one open at a time. It needs the page tests' browser and the tests' site built once, as every part of that
  file does.
- What it measures: at the pixel where the middle of the sheet falls (worked out by code from the sheet's outline
  and pose in the list and the still's camera; nothing drawn over a picture), in water the tint of its depth, in
  ids the colour of its part's name, in standins the dim grey and not the mark; and that the same pixels on the
  stand-in's page are the same bytes in water and ids and the mark in standins. And from the page's record: the
  picture's flag, the part's sheets 1 with its ball.
- What it does not measure: the clean picture with the world's look (whether the look hides the flat shape and
  draws a surface is the look's case, C2); any room of the world; the still's sentence (tools', C3); the two eyes
  of a session.
- It is a page test: not run on my side without a word.

## What I do not know

- Whether the deputy wants interface.ts 486 moved with A (one line and one page-test line, 2261 or 2267).
- How long T5 runs; whether look can give surfaceOf's answer without a page.
- Which of the others' lines that hold a model's flag false a flagged row of far's passes through.
