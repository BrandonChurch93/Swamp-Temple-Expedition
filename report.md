# engine_builder: report

Time: 11:58 PM MT, Dec 5 (from the clock). Each line is MEASURED, STATED or UNKNOWN. The long record lies in src/core/REPORT.md on agent/core-state.

FOR THE BATCH: agent/core-state c86ab9c655d15b7143fa5cbccc62b4a517e659f2 (the five ran alone on f2f117a3 under it and is green but for the hands' own two reds; over f2f117a3 lie words in src/core/REPORT.md and main's kit files alone). It brings the load a unit at a time; should that not be wanted, 92d84ad2 (in batch 56) is the head without it.

## Head
- agent/core-state c86ab9c655d15b7143fa5cbccc62b4a517e659f2 (git ls-remote, pushed 11:57 PM MT). MEASURED. It is c688030f (batches 55 and 56 hold it) + two commits that change the page's code (d3f1baa4, 867db28f: a visitor's page asks for the models a unit at a time) + words in src/core/REPORT.md + main 5c790972 (kit files alone).
- agent/core-pack 66b870666a382027b36921ac272c1de2a8dff794: unchanged; batches 49 to 56 hold it.
- agent/core-state-report (this branch): made off main, never merged anywhere.

## Green or red
- The five alone on f2f117a3, 10:58 to 11:39 PM MT, nothing beside it on the machine, MEASURED: tsc 0; build 0; tests "Test Files  2 failed | 208 passed (210)", "Tests  2 failed | 2275 passed | 1 expected fail | 2 skipped (2280)", 1765.96 s; determinism PASS, take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81, unmoved; perform 0; walk 0 (38788 inputs, 19395 frames); world determinism PASS in 458 s, drawn frames 2fe85d5f27461d50299fb9f1c534142f287dbae70d847e5cced080182e09088c, unmoved.
- Red 1: tests/hands/emulator.test.mjs:245 "the kept still's line 0, toColumn: expected 5 to be less than or equal to 4". The hands' own.
- Red 2: tests/hands/reading.test.mjs:596 "dropped-dropped, looking at machete.dropped.shutWay: the lines stand in 3 runs of rows: expected 3 to be 2". The hands' own.
- Inside that run, MEASURED: tests/core/page.test.mjs 69 of 69 in 765.0 s (it opens the visitor's page); tests/core/site.test.mjs 15 of 15 in 58.8 s; src/core/models.test.ts 7 of 7; tests/core/view-cameras.test.mjs 16 of 16.
- The four have not run on the commits of words nor on the merge of main over f2f117a3.

## Done since the last report (11:40 PM MT)
- Stills on batch 56 (241bcc30) as laid, 11:41 to 11:54 PM MT, 1280 x 720, MEASURED: boardwalk.look preview sha256 987a59de0a87840a1d83bc5e688c3ee0620eac718fb81b777355a548f16701af, film 8daa535776c0167d22598276186f2668ed135f81fa4c70eddcf5cb9dd712a033 (n2940's pair, one state and one tick); spider.test film 8a2a7444e1e0cad687dcc2927982858fed0587c016a1730e8ab9b4192b35f8bc; crossing.walker film 9c9c72a5a1db16bba2bdf3baba6d369a618775f18eea4e66d73160ac6fb43542; flooded.under film 35cbf81e1b6f0c53d8824066715add2656d8d286905e8b75357464a567c31d65. Each record: 318 built models of 313 parts, 19 stand-in pieces.
- Batch 56 against batch 55 (fd82dae4, as I drew it; the tools laid 55 anew since, 129f7d09), pixels that differ by more than 8 of 255, MEASURED: boardwalk.look 0.5 in 100 at both tiers; spider.test other bytes, no pixel over 8; crossing.walker 6.7 in 100 (the upper two thirds); flooded.under 98.7 in 100. Mean brightness: 0.289, 0.245, 0.271, 0.337 (flooded.under before: 0.216; S10 0.335).
- flooded.under on batch 56 carries the look builder's 68864b8d: the pale lid is gone in a batch (p3). Ask D falls away.
- "Never stall a frame while something loads" (kit/03-METHOD.md), the page's own share, MEASURED 11:54 to 11:56 PM MT in scratch on batch 56 with my head merged, the drawing itself left out: every model was in 2.9 s after the page opened; a shown frame's work in the page took 3.4 ms at the median and 14.5 ms at most while the world loaded, 2.5 ms at the median after; the tasks over 50 ms were five: 299 and 379 ms as the page starts, before its first frame; 154 ms as the last models came in; 55 and 52 ms. What a graphics card does when a unit is first drawn is UNKNOWN here. Nothing changed.

## Standing from the reports before (unchanged)
- A fault of my part beside the kit, mended on my branch. kit/02-SUBJECT.md, Performance and audio in the app: "Progressive loading: the page and its still first (`budgets.site.firstLoadMb`). The first area and the tools load while the visitor reads the button. Each later area loads before the walker can see into it"; kit/03-METHOD.md: "Each area loads as the walker nears it. Never stall a frame while something loads." The page asked for every model file of the world in one go. Now the drawer of models (src/core/models.ts), on a visitor's page alone, asks for the files of one unit at a time: the unit nearest the walker's eyes first, the next once nothing is on its way. Nearness is the distance from the eyes to the box world/layout.json gives the unit's area, read by code at the build; no number and no config key is new. A helper's page asks for all at once as before, and a frame asked for by its tick waits for every model.
- That mend, MEASURED 10:40 to 10:42 PM MT in scratch on batch 54 (db9dd018) with 867db28f merged, the visitor's page: model files asked by folder and second: boardwalk 21 at 1.5 s; the hands' 9 at 5.2; boardwalk 32 at 5.3; causeway 29 at 5.6 to 5.7; gate 29 at 6.9; boardwalk 15 at 13.8; roots 54 at 14.0; flooded 50 at 14.1; sideroom 25 at 14.2; heart 44 at 14.3; the last file came at 14.4 s. As laid the first file of every folder was asked at 1.6 s and the last file came at 17.6 s. Ready (every model laid in): 36.1 s, as laid 44.1 s. Two rough stills on that build keep the bytes of batch 54 as laid (spider.test eee060fa7762fb5ccb9f123cc2bec73df3da32a7931fc52bba2a1c839cb32ecf, crossing.walker 7214248ce949b67569e4e698011685746476ecf3ea966f32cb788de80356be51): no drawn frame moves.
- Its tests: src/core/models.test.ts, five cases; tests/core/view-cameras.test.mjs, two cases.
- Not done in that mend, and whose it is: "a door does not open, and a view does not clear, onto a place that is not loaded" is the state's side (src/walk); the drawer can say which units are whole and nobody asks it yet. "Never stall a frame while something loads": UNKNOWN, not measured (no graphics card here). The page's still: ask I.
- Where the time of a still goes (batch 54, preview tier, one pixel read after every pass), MEASURED: spider.test, a sample about 11.4 s: the room's shapes 8.5 to 8.8 s, the room's air 2.7 to 2.9 s. boardwalk.look, a sample about 10.5 s: the view 7.0 s, the water's mirror 3.0 s, the fog 0.5 s; the sun's shadows 7.8 s once a frame. The engine's own passes are under 1 in 100 of a still. gl.finish() does not wait in the build's browser.
- The page's whole load on batch 54 as laid, MEASURED: 386 files, 151.6 MB (312 models 86.8 MB, 57 pictures 68.7 MB, 6 scripts 3.2 MB).
- The flicker of the floating words in the flat view, frame to frame, mean and most, MEASURED: rough 0.46% and 1.23%; preview 0.40% and 0.76%; film 0.25% and 0.47%; control 0.10% and 0.28%. In a headset: UNKNOWN (no headset here).
- Keys of config/showcase.json written on agent/core-state (commit 6182a7ee), each by n3043: views["spider.test"].state and views["spider.walker"].state (the preset roots.rears, tick 60); the new row views["crossing.walker"]. views["flooded.under"]: nothing written.
- meshoptimizer 1.1.1 in devDependencies (agent/core-pack): the lock file differs in one entry, by one line. MEASURED.
- The hash of the world's drawn frames on this branch (n2930): old 10ff11da70723c571fb24c3e5d7b2435e27049804fa7c33b44b874fc9e5cb49b, new 2fe85d5f27461d50299fb9f1c534142f287dbae70d847e5cced080182e09088c; moved by my merge 10a38f46 of the walk's 7c6461d0, by no key of the engine's. MEASURED.
- The mends of tests/core/page.test.mjs and tests/core/site.test.mjs (c688030f) for the near builder's ask d. UNKNOWN still: whether they hold on the near builder's machine.

## Worst place by name
- Of the five stills: flooded.under beside S10 (p3), now in green murk under a rippled top. What is left is the look's and the layout's: the top's ripples read as rows of flat pale spots; a smooth green ring stands large at the right before a second head; the roots at the lower left are pale smooth tubes; the walls are plain; no fish; the toppled head is cut by the lower edge (ask A).
- Of my own part: none seen in the five stills. Beside the kit: the page's first view (ask I).

## Next
1. boardwalk.look, preview and film, on each new batch after 56 (n2940), named by sha256; the other three stills with it.
2. The next fault of my own part beside the kit's words on the page and the modes (kit/02-SUBJECT.md, The app; kit/05-ARCHITECTURE.md, Modes), worst first, each in a commit of its own.
3. The headset's flicker stays UNKNOWN until a headset is at hand.

## Asks, one line each
- A. The layout, flooded room: the toppled head cannot come into the middle distance from my side; I recommend an addendum that moves the solid "Sunken head, toppled, wrapped in roots" (centre [-0.8, -2.8, -35.0]) about 2 m further from the stair toward the point S10's camera looks at ([0.018, -2.281, -37.188]); until then nothing changes.
- B. The layout, flooded room: the deep pool's side under "Left wall, near part" is open (the black block); I recommend an addendum that adds a solid there, x -2.65 to -2.05, y -3.2 to -2.2, z -36.0 to -33.1.
- C. The saved brief (76 files) no longer fits between two cuts of my memory; by n3045 point 2 I go by my recommendation: after a cut I read first, whole, the three newest notes and every mail newer than the oldest of them, with my state notes, and an older file when a step touches its topic.
- D. Falls away: the water of the flooded room seen from below is drawn by the look builder's 68864b8d, in batch 56. I changed nothing in the drawer's sheet.
- E. You named views["spider.test"] alone; I moved views["spider.walker"] with it (n2205: a pair has one state and one tick); I recommend that it stays moved.
- F. crossing.walker: the look builder wrote "beside S03"; I wrote beside "none" with lookTargets ["S03"], since a view beside a picture stands at that picture's camera and draws no hands (n2145); I recommend that it stays.
- G. `node tools/judged.mjs --check` fails on the Judged list of kit/PROGRESS.md, which lacks crossing.walker; the file is the lead's; `npm run judged` writes the list.
- H. Answered by the kit, not an ask any more: budgets.site.firstLoadMb counts "the page and its still" (kit/02-SUBJECT.md), as the tools' hostcheck reads it. In the last report I recommended a load in the walk's order "only on your word"; the kit's line is that word, so by n3045 point 2 it is done on my branch in two commits of its own (d3f1baa4, 867db28f), taken back by reverting them.
- I. The page's first view: kit/02-SUBJECT.md, The page, names "a still of the landing, as a frame of the world itself", one button "Begin the expedition", under it How to move and Credits, and on a phone the still with one sentence; index.html shows the world at once with the button "Enter with a headset". kit/08-BUILD-ORDER.md reads The app first in Phase 6. I recommend it is built in Phase 6, by me, in index.html and src/capture, with the still drawn by the tools from the landing's view; earlier only on your word. Nothing is changed.

## Lines that read against each other
- n3043: "Rows under `views` in `config/showcase.json` are yours to write on your branch, each key named in your mail (n2590)". My saved n2590 holds no such words. Taken: n3043's own words, for the keys it names.
- n2940: boardwalk.look on each new batch "sent as a pair"; n3045: at most three pictures. Taken: the pair is drawn and named by sha256; its film still is p1.
- n3045, rule 10: "Report to me (`/root`) by message when you are done"; n3045, point 1: "Mail the lead only if you are blocked". Taken: point 1.

## Pictures (JPEG, 1280 x 720, film tier, batch 56 as laid, no mark on any)
- p1.jpg: boardwalk.look beside LOOK: the broken boardwalk from its near end, the cut vine and the log on the planks, the water, a fallen head at the left and the temple's front in the mist. This file was not opened: against batch 55's still 0.5 in 100 of its pixels differ, and batch 55's against batch 54's, which I saw, 0.1 in 100. Worst fault, as seen on batch 54: where LOOK has two great stone heads facing each other across the water and a tree over the temple, square piers stand in grey mist; the cut ends glow orange and no moss hangs from the boughs.
- p2.jpg: crossing.walker, the walker's eyes at the last stop before the steps, beside S03 as a look target: the fallen head in the water with its mirror, the steps' blocks at the right, the machete's blade at the lower right. Worst fault: the head is sand yellow and bright where S03's heads are grey stone under moss; then the trunks behind, smooth pale columns with no hanging moss.
- p3.jpg: flooded.under beside S10: green murk, the rippled top of the water, a shaft of light with motes from the upper right. Worst fault: the top's ripples read as rows of flat pale spots; then the smooth green ring at the right and the pale tube roots at the lower left.

## Slips and other lines
- SLIP 80: after a cut of my memory, at about 10:38 PM MT, three steps ran before the reread of the saved brief: two test cases written and run, the commit 867db28f with its measure in the scratch tree, and a poll of that measure. Then the six files of ask C were read whole. Logged in out/work/notes/slips.txt. SLIP 79 was told in the report of 10:23 PM MT; this slip was first told in the report of 11:40 PM MT.
- A time not from the clock: src/core/REPORT.md gave the load's measure as "10:40 to 10:44 PM MT", written from memory; the clock had read 10:40 PM before it and 10:42 PM after it; set right in the next commit, 10:58 PM MT.
- Pushes of the work branch since the report of 11:40 PM MT: 11:57 PM MT. One push before it, at 11:40 PM MT, came after the five.
- Disk, MEASURED: 3.1 GB free at 11:40 PM MT, after the tests' build folders and the main tree's dist were removed (told in the report of 11:40 PM MT).
