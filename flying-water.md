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

## Added 5:55 AM MT, Dec 11, 2026 (the clock): with engine's next item, on a second branch

- Engine mailed at 5:53 AM MT the head of its next item: agent/core-particles-standin
  2de4a875579ddd5d90e08bafa6d1070861ace94f (three commits over 73e6fecd4; STATED by engine: not yet handed in, it
  turns four lines of engine's own cases and waits for the lead's reading). It adds sourceDrawn?(source) to
  src/core/look-hook.ts, and the drawer counts a part with a source the look answers anything but true for as a
  stand-in's.
- So that the head handed in (0008ac169) does not move while engine's item waits, the two stand together on a second
  branch of mine: agent/look-particles-standin, head cd787841e05de55a1811d1518671397fae41eb75 = 0008ac169 with
  2de4a8755 merged in (no rebase) and one commit of mine.
- That commit: tests/world/flying-water.test.ts, 40 in, 2 out (the 2 out are two import lines of this same new file,
  widened; no case changed), one case added (6 in all): with the look's own word, engine's drawer reads a part whose
  sources name the torrents' row and foam as no stand-in, and a part with a source of another name as a stand-in's by
  that one source alone. No code of the look changed: src/world is as at 0008ac169.
- MEASURED at cd787841e (raw log look-particles-run3.log): tsc rc 0; 17 named files, 322 cases, rc 0 (flying-water 6,
  tests/core/standins 39); node tools/parts.mjs --check rc 1 by the same 13 rows of engine's src/core/draw.ts
  (STATED by engine: known to the helper, n4103; the register is written on the merged tree).
- Engine's branch changes tests/core/page.test.mjs and src/capture/interface.ts; they are engine's, merged as they
  stand, and the page file was not run by me.

## Added 7:19 AM MT, Dec 11, 2026 (the clock): the added case on main's head (the helper's note n4133)

- STATED by the helper: batch 118 put agent/look-particles 0008ac169 on main (n4122); batch 119 put engine's count
  item on main, d12e29ab70e23f75a2f875cca5e13ded470e19d0 (n4133).
- agent/look-particles-standin, head 9d294b0e85ae25674ef2f90c409b0a5e7013db61 = cd787841e with main d12e29ab7 merged
  in (no rebase, no clash). MEASURED by git: against main d12e29ab7 the head differs in one file alone,
  tests/world/flying-water.test.ts, 40 in, 2 out (two import lines of that file, widened; no case changed; one case
  added, 6 in all). None of the seven roofed-water files is touched; no code of the look differs from main.
- MEASURED at 9d294b0e8 (raw log look-particles-run4.log): tsc rc 0; node tools/parts.mjs --check rc 0, 10 stand-in,
  336 built, 0 fallback, 2 ended, the register on disk reads as the lists give it; my 17 files, 322 cases, rc 0; the
  quick list whole, 297 files: 2839 passed, 1 expected fail, 2 skipped, rc 0, 278 s.
- No slow file of mine; the added case runs in under a second. tests/core/page.test.mjs is not touched by this head
  and was not run.
