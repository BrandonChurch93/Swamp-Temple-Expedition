# What look's paper changes in the plan for a built sheet of water (engine_builder, on the deputy's note n3642, written 7:47 PM MT, Dec 9)

A paper for the lead. No code is changed by it: step 1 as laid (agent/core-built-water ba8c673caffa768b8e7de8a93d781126ef86a4cc)
stands as it is. The plan: plan-built-water.md on agent/core-state-report, as of 271087dba; its line numbers below
are that file's. Look's paper: agent/look-report f788a604e, water-plan-lines.md, read whole by git show.
Labels: MEASURED = read from the files by code; STATED = said by look's paper; UNKNOWN = not known to me.

Each change: the plan's section, the line, before and after, and why.

## 1. Section 4, the look's files, line 91 (the outside's triangles)

- BEFORE: "src/world/outside.ts 762 to 777 (standInTriangles takes its water from standInsOf) and 799."
- AFTER: "src/world/outside.ts 768, the reading line of standInTriangles (762 to 778): it reads the built sheets
  beside the stand-ins (waterSheetsOf), so that a built sheet at another height than the water line is drawn from
  its own triangles (1192), a room's sheet reaches pool.ts 94 and 118 through it, and the look's own count of
  triangles (1195, told at 1505) does not fall. 799 needs no line: it reads standInsOf, which gives no built
  sheet, so the water stays out of what stands, as today."
- Why: look's paper 1 (rows 3 and 4), 2d and 2e. STATED.

## 2. Section 4, the look's files, lines 92 and 93 (a room's sheets)

- BEFORE: "src/world/pool.ts 93, 94, 117 and 504 (a room's sheets, read as thing.is === 'standin'): needed before
  any room's water flips; not for the boardwalk's."
- AFTER: "src/world/pool.ts 93, 94, 117 and 504 (a room's sheets, read as thing.is === 'standin'), pool.ts 607 and
  608 (hide: the drawer's shapes of the room's own water parts, found by userData.standIn true) and
  src/world/inside.ts 351 (lightStandIns: every mesh whose userData.standIn is true wears the look's plain grey):
  needed before any room's water flips. inside.ts 351 is also met by an OUTDOOR built sheet whenever the eyes
  stand in a room: see change 6."
- Why: look's paper 2c. STATED. The last sentence is mine: MEASURED below (change 6).

## 3. Section 2, lines 59 and 60 (what the thing does not do)

- BEFORE: "What the thing does not do: it draws no water in the clean picture where a look draws. It only says
  where the water lies and that it is built. The surface stays the look's (src/world/)."
- AFTER: the same, and: "For the open swamp the look's surface is ONE sheet of its own at the layout's water
  line, not made from the scenes' sheets (src/world/outside.ts 1181 to 1194); it leaves out every sheet of the
  picture within water.mirrorKeepUnderM of that height (1191) and draws a sheet at another height from that
  sheet's own triangles (1192). So for an outdoor sheet at the water line, built in the data says that the
  look's one sheet lies over it; the surface stands whether the sheet is handed or not, and the sheet is handed
  for the drawer's views, the marks' boxes, the part's ball and the checks."
- Why: look's paper 2a and 2b (all seven outdoor sheets lie inside the look's square; the least to spare is
  253.4 m). STATED. It does not change the form: the views still need the sheet in the list (section 1).

## 4. Section 5, one more view, after line 143 (the look's own record)

- BEFORE: no such item.
- AFTER: "9. The look's own count of triangles (src/world/outside.ts 1195, told in what the look says of itself,
  1505). BEFORE: it adds the triangles of every stand-in sheet standInTriangles gives. AFTER: the same number
  where 768 reads both kinds (change 1); without that line it falls by the sheet's triangles. A number of a
  record, no picture. The test that fails if it falls is the look's to name."
- Why: look's paper 2e. STATED.

## 5. Section 6, owed by others, lines 175 and 176 (the look's cases)

- BEFORE: "Look: a case that its sample does not draw the drawer's flat shape of a built sheet, and that the
  mirror's keep and a wet room read a built sheet as they read a stand-in sheet (tests/world/)."
- AFTER: "Look, two cases, neither written today (STATED by look: for the boardwalk's sheet no test of its side
  fails if its side goes blind). (a) Its planned title: 'lays one sheet of open water under every outdoor sheet
  of the layout at the water line, hides the drawer's flat shape of a built sheet there and of no other, and
  names that sheet's part as drawn for'. (b) For a room: the cases at tests/world/pool.test.ts 52, 76 and 496
  build stand-in sheets alone; each needs its like with a built sheet before a room's water flips."
- Why: look's paper 4. STATED.

## 6. Section 7, step 2, line 185 (the order of laying), and what it rests on

- BEFORE: "2. Look: its readers take both kinds (index.ts 320 and 398, outside.ts 762)."
- AFTER: "2. Look: its readers take both kinds (index.ts 320 and 398, outside.ts 768, inside.ts 351) and its case
  (a) of section 6. For a room's flip, later: pool.ts 93, 94, 117, 504, 607, 608 and case (b)."
- Why inside.ts 351 stands in the boardwalk's step, against look's "Not for the boardwalk's" (its 2c): look names
  the case itself in its 2f and leaves one thing UNKNOWN, whether a list handed with the eyes inside holds an
  outdoor sheet. It does, by the engine's side: the page's list is every folder's list joined at every tick
  (src/capture/world.ts 181 to 183, drawAll), with no cut by where the eyes stand; and the boardwalk hands its
  layout's stand-ins at every tick whatever the state (src/scenes/boardwalk/draw.ts 17 to 22: stillStandIns of
  the unit, filtered only by the parts that have a model). MEASURED by reading on c660244ee. So with the eyes in
  a room the boardwalk's sheet is in the list; today its flat shape wears the look's plain grey (inside.ts 351);
  after a flip it would wear the drawer's own colour unless 351 reads a built sheet too. Whether that shape is
  in sight from any room: UNKNOWN (no picture drawn for it).
- The two lines that read against each other, named: look's 2c ("Not for the boardwalk's") and look's 2f.

## 7. Section 8, C2 (ruled), lines 193 and 194: the rule the look hides by

- BEFORE: "the look (index.ts 398, offered: it knows which surface it draws)".
- AFTER: the same, with the rule as look gives it (its section 3): "A surface is drawn for a built sheet (i)
  outside, where it lies within 0.12 m of the water line with every corner in the look's square (the look's one
  sheet covers it); (ii) outside, at another height, once outside.ts 768 reads built sheets; (iii) in a room,
  where its part is one of the room's own water parts (pool.ts 607). For no other sheet; such a sheet's flat
  shape stays shown."
- Why: look's paper 3, C2. STATED. What it needs from the drawer is laid in step 1: userData with part, standIn
  false and water true on the flat shape (tests/core/standins.test.ts 199).

## 8. Section 8, C4 (ruled), lines 197 to 200: the member's form. ONE CHOICE FOR THE LEAD

- BEFORE (the plan): "the look hands the list of the sheets it draws a surface for".
- LAID in step 1: surfaceOf(sheet): boolean on the hook, its words: "The answer rests on the sheet alone ... on no
  camera, no frame and no state of the look's" (src/core/look-hook.ts, the member's comment).
- Look's first point (its section 3, C4, 1): "The answer is by picture": with the eyes in a room the look draws
  no outside, so asked of that picture the boardwalk's sheet has no surface. These two read against each other.
- Two ways, the lead's to rule; nothing is changed until he does:
  - Way 1 (offered): the member stays a word on the sheet alone, and its comment gains: "asked of a picture whose
    eyes stand where the sheet's own part of the world is drawn: outside for an outdoor sheet, in its room for a
    room's". Then the same plain function serves the page and the scenes' check (look's point 2 and my paper
    step1-built-water.md, C4), and the page's record names a sheet as without a surface only where the look
    never draws one for it. One comment of mine moves; no code, no test line.
  - Way 2: the member takes the picture, surfaceOf(sheet, picture). Then the page's record names the boardwalk's
    sheet as without a surface in every picture whose eyes stand in a room, and the scenes' check, which has no
    picture, must make eyes for each sheet. One line of mine, T4's lines 236 to 249 and look's filling move.
- Look's second point (a plain function under src/world/ that the member calls; whether a scenes' test may read
  src/world/ is the lead's and the tools' to say) is what my paper says of C4. No change.
- Look's third point (in the drawer's own views the look draws no sample; the member says nothing of them): so
  it is laid; T2 holds those views without the member. No change.

## 9. Section 9, what I do not know, lines 203 to 205 (the first unknown)

- BEFORE: "How the inside's sample treats the drawer's sheet of a room's water (src/world/index.ts 350,
  lightStandIns; ... 360): not read whole."
- AFTER: answered by look (its 2c): inside.ts 345 to 359 gives every mesh whose userData.standIn is true the
  look's plain grey; pool.ts 604 to 614 hides the drawer's shapes of the room's own water parts by the same
  flag. The item leaves the list; changes 2 and 6 carry its lines.
- NEW in its place: "Whether a built outdoor sheet's flat shape is in sight from any room (change 6); the test of
  the look's that fails if its count of triangles falls (change 4)."

## What stays as written

Sections 1, 3 and 6 (T1 to T5) and the tools' and the scenes' lines of section 4: look's paper finds the lines on
its files right (its section 1, eight rows) and asks no change of them. Step 1 as laid needs no line by look's
paper under Way 1; under Way 2 the member's line and one case's lines move.
