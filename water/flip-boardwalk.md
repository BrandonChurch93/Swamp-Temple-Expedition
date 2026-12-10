# Patch paper: the flip of boardwalk.swamp-water-boardwalk (NOT LAID)

Written by look on the order n3611 (the lead's word of 5:23 PM MT, Dec 9, 2026), point 3. This paper is a paper: nothing
of it is laid. The row stays stand-in until the lead rules; who lays it, the lead rules. It is cut against main
6a982c0a5. The surface it rests on stands on the branch agent/look-water, commit 4df4761f (src/world/outside.ts, src/world/afloat.ts).

Labels: MEASURED = read from the files by code or run; STATED = said by a note or the kit; UNKNOWN = not known.

## 1. The change to the build team's two files

The patch is the file `flip-boardwalk.patch` beside this paper (43 lines; `git apply --check` on main 6a982c0a5: rc 0,
MEASURED; checked only, not applied).

- `src/scenes/boardwalk/draw.ts`: the list of stand-ins drops the sheet of water
  (`.filter((thing) => !built.has(thing.part) && thing.shape.kind !== 'water')`), and the head comment says so.
- `src/scenes/boardwalk/parts.json`, row `boardwalk.swamp-water-boardwalk`: `state` "stand-in" -> "built";
  `madeOf.by` "stand-in" -> "code"; `madeOf.planned` = the kit's line (kit/03-METHOD.md, Water, line 202, whole);
  `madeOf.files` = `src/world/outside.ts`, `src/world/afloat.ts`, `src/scenes/boardwalk/draw.ts`
  (`src/scenes/standins.ts` leaves the row: no stand-in code path is left for it).
- After it, whoever lays it runs `npm run parts` (it writes parts/PARTS.json from the folders' files). Look has NOT
  run it with the patch: no row is changed (n3311, n3611).

Why the sheet is dropped and not handed on unmarked: the drawing contract (`src/core/draw.ts`) knows three things,
`StandIn | Words | BuiltModel`; water is only a `StandInShape` (kind 'water'), and a `StandIn` carries
`standIn: true` always (MEASURED, lines 132 to 138). So a sheet of water that is handed to the drawer is marked a
stand-in in the `standins` view, whatever the row says. Inside the two files the only flip is to hand no sheet.

## 2. Everything that reads the drawer's water view, and what it sees after the flip

MEASURED by reading the files on main 6a982c0a5 (rg for `kind === 'water'`, `kind !== 'water'`, `'water'`).

A. `src/core/standins.ts`, `tintOf` (the drawer's views `standins, ids, colliders, water, path, messages` and the
   plain picture):
   - view `water`: a sheet is drawn flat, tinted from shallow to deep by its `depthM`. AFTER: the boardwalk's water
     is not in this view at all. GOES BLIND. The look's surface is not drawn in the drawer's own views.
   - view `ids`: the sheet in the colour of its part's name. AFTER: no pixel carries the part's id. GOES BLIND.
   - view `standins`: the sheet in the stand-in mark. AFTER: none (this is what the flip is for).
   - views `path`, `messages`: the sheet as a dim grey. AFTER: nothing lies where the water was.
   - the plain picture without a look (the drawer alone, `greyWater01`): AFTER: no water under the deck.
   - view `colliders`: a sheet is not shown there today. No change.
B. `src/core/standins.ts`, `sheetsOf` (what tells where a mark on the water draws, for a page at rest): a box round
   every sheet the drawer holds; a mark that draws over no sheet in plan makes it answer null, and the picture is
   then 'a change nothing tells' (`untold`). The look hands no `marksMoved` today (MEASURED: the word stands
   nowhere under src/world/). AFTER: every ring or wake over the boardwalk's water is untold. GOES BLIND, unless
   the look hands `marksMoved` (a change under src/world/, mine, not written: no order for it).
C. `src/core/standins.ts`, the moved telling of a sheet (`deep`, line 480) and `standInParts()` / `info()`: AFTER:
   the part is in no list of drawn stand-in parts (wanted), and no box is told for it.
D. `tests/scenes/checks.ts`, `layoutFaults` (used by `src/scenes/boardwalk/boardwalk.test.ts`): every solid of the
   layout whose kind has a drawn role is found once in the drawing; a water must be 'drawn as water'. AFTER: the
   fault '"<the sheet's name>" is drawn 0 times'. A TEST LINE OR A CONFIG LINE MUST CHANGE WITH THE FLIP (the kind
   `water` stands under `units.boardwalk.build.kinds.waters` in config/showcase.json): neither is in the two files,
   and neither is mine. Old and new text go to the deputy before any such line moves. NOT RUN with the patch.
E. `tests/scenes/checks.ts`, `partsFaults`: it reads '<id> is in parts.json and is never drawn' for a row whose part
   no stand-in draws. No test of src/scenes/boardwalk/ calls it (MEASURED by rg); the boardwalk's test calls
   `layoutFaults(UNIT, [...standIns, ...replaced])` (boardwalk.test.ts, line 37), which is D.
F. `src/world/outside.ts`, `standInTriangles` and `setPicture`: the look takes the drawer's sheets, and skips each one
   within `water.mirrorKeepUnderM` (0.12 m) of the water's height; the boardwalk's sheet lies at that height
   (-1.2 m, world/layout.json). AFTER: the same picture; the look's one surface out to `water.reachM` stands
   without it. Sees as before.
G. `src/world/pool.ts`, `wetRoomOf`: the sheets that lie in a room's bounds in plan. The boardwalk is no room.
   Sees as before.
H. `src/world/shore.ts` (where duckweed, scum and leaves gather) and `src/walk/` (wading, `table.ts`, `scatter.ts`,
   `stop`): they read world/layout.json, not the drawing. See as before.
I. The capture side: `src/capture/interface.ts` names `water` among the diagnostics; `tools/still.mjs`,
   `tools/look.mjs`, `tools/measure.mjs`, `tools/lib/status-run.mjs`, `tests/tools/capture-standin.mjs` can ask for
   it. AFTER: a `water` still of a boardwalk view shows no water of the boardwalk (as under A). No kept record
   that names the diagnostic `water` was found in the repo by rg (MEASURED: none found; out/ not searched).
J. The six other outdoor waters and every room's water are untouched by this patch: their sheets stay.

## 3. What follows from 2, for the lead's ruling (no choice is taken here)

- Laid as it stands, the flip blinds A (`water`, `ids`), B and D. 'Nothing may go blind by the flip' (the lead,
  5:23 PM) is NOT met by the two files alone.
- What would keep them seeing lies outside the two files: a thing of the drawing contract for a built sheet of
  water (src/core/draw.ts and src/core/standins.ts: the engine's), or a `marksMoved` from the look for B alone
  (src/world/, mine). Neither is written. I name them and stop there.

## 4. What stands on agent/look-water (for the row's method)

The Water line's three, where the surface stands: scum, floating leaves, and the parting of duckweed, scum and
leaves where a ring or a wake has passed (src/world/outside.ts, the water's shader; src/world/afloat.ts, the same
sums in plain numbers; tests/world/afloat.test.ts). 17 new keys under `water` in config/look.json, each a first
value set once from the kit's words, unjudged; no existing value or key changed.
