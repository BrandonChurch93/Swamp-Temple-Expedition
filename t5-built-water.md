# T5 of the built sheet of water: the text, not run (engine_builder, written 8:49 PM MT, Dec 9)

By n3648 item 2 and the lead's ruling of 8:32 PM MT: T5 is written as text and is not run. It runs once, on the
lead's word alone. Nothing here says it is green: whether it is green is UNKNOWN until it has run.

## Where the text is

- Branch agent/core-built-water-t5, head f21780c7271707f710de93eae5a867f406132d03, one commit over step 1's head
  ba8c673caffa768b8e7de8a93d781126ef86a4cc. Step 1's branch agent/core-built-water stands as it was read.
- tests/core/page.test.mjs: one new part, world.water (line 3498), with one case (line 3505): "a built sheet of
  water is seen in the views water and ids as a stand-in sheet of its part and depth is, and the view standins
  leaves it unmarked". No existing line of that file moves; the parts after it stand 86 lines lower.
- tests/core/small-world/small-world.ts: the word `sheet` (SHEET_WORD) and the sheet's numbers (SMALL_SHEET);
  smallWorld takes a fourth word. Moved lines, named by mail at 8:46 PM MT before they moved: 5 (the import gains
  builtWaterOf and type StandIn), 61 (the fourth word, `sheet: string | null = null`).
- tests/core/small-world/page-seam.ts: moved lines 10 (the import gains SHEET_WORD), 31 (the call hands
  `address.get(SHEET_WORD.key)`).
- No file under src/ changes.

## Why a new sheet and not the small world's pool

The pool of the small world lies behind its far wall (outline z -16 to -10, the wall at z -10, 3 m high), and a
still is taken from a place of the floor: the pool is in no picture a test can take. So the word `sheet` adds one
more sheet on the floor before the start: part small.puddle, x -0.6 to 0.6, z -7.6 to -6.4, its surface 0.05 m
over the floor, 0.2 m deep. `sheet=standin` hands it as a stand-in sheet, `sheet=built` hands the same sheet
through builtWaterOf. Without the word the list is as it was (MEASURED in node, below).

## What the case does (the two-page form)

Two pages of the small world, one after the other, each closed before the next is opened. On each: a take of two
frames with no input, then for each of the views water, ids and standins the view is set and frame 0 is drawn at
the tests' own size, 320 by 180. Six pictures in all. No picture is written to a file and none is opened.

It holds, by code:
1. From the page's own words: both lists hold the same count of things; the first page names small.puddle among
   its stand-in parts and no built sheet; the second names it as its one built sheet and not among the stand-in
   parts, with one stand-in fewer; the picture's flag stays up; the part's row says 1 piece and 0 sheets on the
   first page, 0 pieces and 1 sheet on the second, with the same ball.
2. In the views water and ids: at the pixel where the middle of the sheet falls, the first page's picture is not
   what the floor beside it is (the sheet is in sight there); and the second page's whole picture is the first
   page's, byte for byte.
3. In the view standins: at that pixel the first page's three bytes are not one grey (the mark), the second
   page's are one grey (unmarked); the floor beside it is marked on both pages, the same bytes.
The pixel is worked out from the state's eyes, the config's width of view and the sheet's own numbers, as the
case of the rig at line 1768 does it. Nothing is drawn over a picture.

What it does not hold: the clean picture with the world's look (C2, the look's own case); any room of the world;
the still's sentence (tools', C3); the two eyes of a session; the page of the site as it ships.

## What was measured without a page (node, on the T5 head, by a scratch file that is not in the commit)

- MEASURED: the small world's list without the word equals the list of today, thing for thing.
- MEASURED: with either word the list has one thing more and faultsOf gives no fault.
- MEASURED: `sheet=standin`: things 10, stand-ins 9, the row pieces 1, sheets 0, ball middle 0, 0.05, -7.
  `sheet=built`: things 10, stand-ins 8, waterParts small.puddle, the row pieces 0, sheets 1, the same ball.
- MEASURED: tintOf answers the two sheets alike in water (0.328, 0.753, 0.917, flat) and in ids; in standins the
  stand-in sheet has the mark (1, 0.12, 0.55) and the built sheet a flat grey (0.06).
- MEASURED: with the fault word the last thing of the list is still the box, twice.
- MEASURED: src/core/draw.test.ts and tests/core/standins.test.ts, 36 of 36 green on the T5 head; tsc gives no
  error but those of the thin tree; node --check of page.test.mjs passes.
- NOT RUN: tests/core/world-run.test.ts (it calls smallWorld). It cannot load in my thin tree, with the change
  and without it (it reads public/models/causeway/models.json). Its calls hand three words or fewer.
- By arithmetic, not by a picture: at 320 by 180 and a view 70 degrees wide, from eyes 1.65 m high, the sheet's
  middle falls at about x 160, y 142, the floor beside it at about x 121, y 144; the sheet is about 9 pixels high
  and 36 to 42 wide. Whether the page's eyes at the start stand so: STATED by the rig's case, not measured by me.

## What the one run needs

- The command: `PAGE_PART=world.water npx vitest run tests/core/page.test.mjs`, alone, in a whole tree of the T5
  head (or of a head that holds it).
- The tests' sites, before they are built: the file builds TWO sites under out/work/test-page (dist and
  dist-light, lines 198 and 304 to 321), and a part run alone builds both unless both stand built of just what
  the project holds. Each site holds a copy of public/. MEASURED by git ls-tree on the T5 head: public/ is
  500.0 MB in 687 files. So the two sites are about 1,000 MB plus the page's own files twice; the size of those
  files is UNKNOWN here (no site stands on my machine: out/work/test-page is not there).
- Free disk it needs: about 1,000 MB for the two sites, plus a whole tree of the head where none stands (public/
  alone 500 MB), plus the floor and 200 MB.
- Free memory it needs: one page is open at a time. STATED by the file (lines 2204 to 2207 on main, measured
  Dec 6): one open page of the small world stood at 3 renderer processes and 1,087 MB over the browser. What the
  two builds of the site take: UNKNOWN, not measured by me.
- My machine at 8:49 PM MT, Dec 9, MEASURED: free disk 1,299 MB; memory 7,957 MB, free 3,090 MB, available 7,165 MB; 4
  processors. My worktrees of the two branches are thin (no public/), so the run cannot start in them. My one
  whole tree is on agent/core-state. With the two sites built there, about 290 MB of disk would be left: under
  any floor over 90 MB that is too little. So T5 does not fit on my machine as it stands. Which figure the
  disk's floor is: not in my notes, UNKNOWN to me.
- A red at the one run is a word on the text, which was never run: I would name the line and the reason, and
  change nothing without a word.

## What I do not know

- Whether the case is green. How long it runs.
- The size of the page's own files in a built site, and the memory of the two builds.
- Whether the page's two pictures in water and in ids are the same bytes: tintOf says the same tint and the same
  flatness for both sheets (measured in node), the page was not asked.
