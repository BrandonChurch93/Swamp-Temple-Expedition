# The look's line for particles (the helper's note n4106; the lead's ruling of 4:54 AM MT, Dec 11, 2026)

Written 5:31 AM MT, Dec 11, 2026 (the clock). A first pass, by code alone: no look round, no trial draw, no still judged, no picture
opened, no page run. Nothing here is called more than a stand-in, and no part hands a source yet.

## What it is

- Branch: agent/look-particles, head 0008ac169472721f076a1e3931cf76ef47c3ca77 (MEASURED: git ls-remote).
- Base: engine's agent/core-particles 73e6fecd4682da71184da9b4df5137c05d307763, the head engine mailed at 5:25 AM MT,
  merged in (no rebase). Its base is main 24469526b (STATED in my notes; not re-read this turn).
- Files, lines in and out against 73e6fecd4 (MEASURED: git diff --numstat):
  - src/world/flying.ts: new, 144 in.
  - src/world/index.ts: 21 in, 1 out.
  - tests/world/flying-water.test.ts: new, 202 in, 5 cases.
- Test files touched: one, new: tests/world/flying-water.test.ts. No standing test line moved, none of the seven
  roofed-water files touched.
- No value of the look file added or moved; no config key added or moved.

## What the code does

- The drawer (engine's) lays one mesh for each source of particles and fills it with a square for every particle in
  the air. Without a look they are flat squares in one tint.
- With a look, for the length of a sample the look draws, the mesh of each source the look has a line for wears a
  material of the look's and takes back what it wore before the sample returns. It is lit by the lights of the room
  it flies in, or by the sun, the sky and the carried light outside; the air is laid over it by its depth as over all
  else. Nothing of the mesh but its material is touched.
- The look has a line for a source where the look file has a row (surfaces.byName) of the name the source's surface
  gives: the particle takes that row's colour times its second tint (no part over 1), the row's gloss and metal. For
  the torrents' row that is the pale tone its own note gives foam and spray. And it has a line for the one name
  "foam", which has no row: white, at surfaces.wetRoughness01.
- In the view that shows the light alone every source the look draws is white, at the stand-in's gloss.
- The word for engine's count: sourceDrawn(source) on the look's hook, true where the look has a line for the source,
  resting on the source alone and the look file. Engine adds the word to src/core/look-hook.ts with its next item
  (STATED by engine, 5:25 AM MT).
- A source the look has no line for is left as the drawer draws it.
- The one line out, in src/world/index.ts (the outside's sample): the look hid every mesh of the drawer's marked as a
  stand-in; it now hides none that is a source's mesh. No source's mesh is so marked today, so nothing is drawn
  otherwise today. Engine's next item will mark the mesh of a source no look line draws as a stand-in (STATED by
  engine); without this line such a source would not be seen outside at all.
- No file under src names the torrents' row (tests/world/surfaces.test.ts holds that, and passes).

## What ran (raw logs beside this paper)

- look-particles-run2.log, at 0008ac169 (MEASURED):
  - npx tsc --noEmit -p . : rc 0.
  - node tools/parts.mjs --check : rc 1, 11 stand-in, 335 built, 2 ended. The whole difference from the register on
    disk is 13 rows that keep an old sum of src/core/draw.ts (c3d462e8 kept, 67e2b632 on disk): engine's file,
    changed on engine's branch; none of my three files stands in the difference. Told to engine.
  - vitest, named files only: 17 files, 318 cases, rc 0: tests/world/flying-water 5, surfaces 71, plain-water 4,
    roofed-waters 8, built-rooms 7, index 37, inside 19, open-sky 11, air 27, pool 21, thrown 11, maps 21,
    water-drawn 7; tests/core/look-keys 6, standins 36; src/core/particles 13, draw 14. The command also names
    tests/core/person.test.ts, a path that holds no file (my slip); it ran nothing.
- look-particles-run1.log: the first draft over 4e475c6fc (7 files, 87 cases, rc 0), kept for the record.
- Slow files: none of mine. The slowest of those run: tests/world/inside.test.ts, 6.0 s.
- tests/core/page.test.mjs touches what the page loads and src/world/index.ts is loaded by the page: it is not mine
  to run and was not run.

## What a visitor gains

Nothing until a part hands a source. From then: the particles of that source are lit where they fly, in the tone of
the look's row their surface names, where today they would be flat squares.

## What is not known, and what is left

- UNKNOWN: how it reads on a page. No source stands in any part, and no trial draw is permitted, so the material has
  not been drawn by a graphics card in the look's passes; the cases prove the wearing and the putting back, the word
  on a source, and the numbers of the tones.
- The particles stay squares: no round edge, no fading with age. For that the mesh would need each corner's place in
  its square and the life spent; asked of engine, noted by it, not made now.
- A source's mesh casts and takes no shadow.
- Engine's next item (the hook's word, the count) comes on a branch over 73e6fecd4; I merge it and rerun when engine
  mails its sha.
