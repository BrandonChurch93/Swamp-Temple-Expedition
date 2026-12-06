# engine_builder: report

Time: 11:40 PM MT, Dec 5 (from the clock). Each line is MEASURED, STATED or UNKNOWN. The long record lies in src/core/REPORT.md on agent/core-state.

FOR THE BATCH: agent/core-state e206e20232d43896a17eea447dcd042cbeed15e2 (the five ran alone on f2f117a3 under it and is green but for the hands' own two reds; over f2f117a3 lie words in src/core/REPORT.md and main's kit files alone). It brings the load a unit at a time; should that not be wanted, 92d84ad2 (in batch 55) is the head without it.

## Head
- agent/core-state e206e20232d43896a17eea447dcd042cbeed15e2 (git ls-remote, pushed 11:40 PM MT). MEASURED. It is c688030f (batch 55 holds it) + two commits that change the page's code (d3f1baa4, 867db28f: a visitor's page asks for the models a unit at a time) + words in src/core/REPORT.md + main 5c790972 (kit files alone).
- agent/core-pack 66b870666a382027b36921ac272c1de2a8dff794: unchanged; batches 49 to 55 hold it.
- agent/core-state-report (this branch): made off main, never merged anywhere.

## Green or red
- The five alone on f2f117a3, 10:58 to 11:39 PM MT, nothing beside it on the machine, MEASURED: tsc 0; build 0; tests "Test Files  2 failed | 208 passed (210)", "Tests  2 failed | 2275 passed | 1 expected fail | 2 skipped (2280)", 1765.96 s; determinism PASS, take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81, unmoved; perform 0; walk 0 (38788 inputs, 19395 frames); world determinism PASS in 458 s, drawn frames 2fe85d5f27461d50299fb9f1c534142f287dbae70d847e5cced080182e09088c, unmoved.
- Red 1: tests/hands/emulator.test.mjs:245 "the kept still's line 0, toColumn: expected 5 to be less than or equal to 4". The hands' own.
- Red 2: tests/hands/reading.test.mjs:596 "dropped-dropped, looking at machete.dropped.shutWay: the lines stand in 3 runs of rows: expected 3 to be 2". The hands' own.
- Inside that run, MEASURED: tests/core/page.test.mjs 69 of 69 in 765.0 s (it opens the visitor's page); tests/core/site.test.mjs 15 of 15 in 58.8 s; src/core/models.test.ts 7 of 7; tests/core/view-cameras.test.mjs 16 of 16.
- The four have not run on the commit of words nor on the merge of main over f2f117a3.

## Done since the last report (10:23 PM MT)
- A fault of my part beside the kit, mended on my branch. kit/02-SUBJECT.md, Performance and audio in the app: "Progressive loading: the page and its still first (`budgets.site.firstLoadMb`). The first area and the tools load while the visitor reads the button. Each later area loads before the walker can see into it"; kit/03-METHOD.md: "Each area loads as the walker nears it. Never stall a frame while something loads." The page asked for every model file of the world in one go. Now the drawer of models (src/core/models.ts), on a visitor's page alone, asks for the files of one unit at a time: the unit nearest the walker's eyes first, the next once nothing is on its way. Nearness is the distance from the eyes to the box world/layout.json gives the unit's area, read by code at the build; no number and no config key is new. A helper's page asks for all at once as before, and a frame asked for by its tick waits for every model.
- That mend, MEASURED 10:40 to 10:42 PM MT in scratch on batch 54 (db9dd018) with 867db28f merged, the visitor's page: model files asked by folder and second: boardwalk 21 at 1.5 s; the hands' 9 at 5.2; boardwalk 32 at 5.3; causeway 29 at 5.6 to 5.7; gate 29 at 6.9; boardwalk 15 at 13.8; roots 54 at 14.0; flooded 50 at 14.1; sideroom 25 at 14.2; heart 44 at 14.3; the last file came at 14.4 s. As laid the first file of every folder was asked at 1.6 s and the last file came at 17.6 s. Ready (every model laid in): 36.1 s, as laid 44.1 s. Two rough stills on that build keep the bytes of batch 54 as laid (spider.test eee060fa7762fb5ccb9f123cc2bec73df3da32a7931fc52bba2a1c839cb32ecf, crossing.walker 7214248ce949b67569e4e698011685746476ecf3ea966f32cb788de80356be51): no drawn frame moves.
- Its tests: src/core/models.test.ts, five cases; tests/core/view-cameras.test.mjs, two cases.
- Not done in that mend, and whose it is: "a door does not open, and a view does not clear, onto a place that is not loaded" is the state's side (src/walk); the drawer can say which units are whole and nobody asks it yet. "Never stall a frame while something loads": UNKNOWN, not measured (no graphics card here). The page's still: ask I.
- flooded.under on the look builder's head 68864b8d (agent/look, "The top of a room's water seen from under it"), MEASURED 10:24 to 10:27 PM MT in scratch on batch 54 with that head merged: sha256 1e540683d914160b22c4e23e0b864a151ab052f824026981bb804f7678eb8e60; mean brightness 0.337 (S10 0.335; batch 54 as laid 0.216); 98.7 in 100 of the pixels differ from batch 54's. The pale lid is gone (p3). Ask D falls away once a batch holds that head; batch 55 does not.
- Stills on batch 55 (fd82dae4) as laid, 10:44 to 10:57 PM MT, 1280 x 720, MEASURED: boardwalk.look preview sha256 ec1f5c1684e3172fe25230b1c3e2fba209e8a942a98ab7023b072836ca88bd2f, film d597998d2cb15a80d761ce042b999efc46dc17a2261ea13eb98bb0aaa6d40ff1 (n2940's pair, one state and one tick); spider.test film c10c8e62b6073ea81ee1aab9f326d59aadc2e5b0fd0cb13600152e1da5d08f67; crossing.walker film 83ba8ab31476b014933a0c53f2cb6c1e2fd658381e2ddce55eeae61be1dfa5f5; flooded.under film 8877616573f241068164c35ac670fcc686f3a0d773f257850fae709fd1d83f4f. Each record: 312 built models of 307 parts, 19 stand-in pieces.
- Batch 55 against batch 54 as I drew it (db9dd018; the tools laid 54 anew since, 69319f96), pixels that differ by more than 8 of 255, MEASURED: boardwalk.look 0.1 in 100 at both tiers (the upper third alone); crossing.walker other bytes, no pixel over 8; spider.test and flooded.under the same bytes. Mean brightness unmoved: 0.289, 0.245, 0.270, 0.216.
- The other builders' report.md files were read at 10:24 PM MT as data: nothing new is asked of the engine there.

## Standing from the reports before (unchanged)
- Where the time of a still goes (batch 54, preview tier, one pixel read after every pass), MEASURED: spider.test, a sample about 11.4 s: the room's shapes 8.5 to 8.8 s, the room's air 2.7 to 2.9 s. boardwalk.look, a sample about 10.5 s: the view 7.0 s, the water's mirror 3.0 s, the fog 0.5 s; the sun's shadows 7.8 s once a frame. The engine's own passes are under 1 in 100 of a still. gl.finish() does not wait in the build's browser.
- The page's whole load on batch 54 as laid, MEASURED: 386 files, 151.6 MB (312 models 86.8 MB, 57 pictures 68.7 MB, 6 scripts 3.2 MB).
- The flicker of the floating words in the flat view, frame to frame, mean and most, MEASURED: rough 0.46% and 1.23%; preview 0.40% and 0.76%; film 0.25% and 0.47%; control 0.10% and 0.28%. In a headset: UNKNOWN (no headset here).
- Keys of config/showcase.json written on agent/core-state (commit 6182a7ee), each by n3043: views["spider.test"].state and views["spider.walker"].state (the preset roots.rears, tick 60); the new row views["crossing.walker"]. views["flooded.under"]: nothing written.
- meshoptimizer 1.1.1 in devDependencies (agent/core-pack): the lock file differs in one entry, by one line. MEASURED.
- The hash of the world's drawn frames on this branch (n2930): old 10ff11da70723c571fb24c3e5d7b2435e27049804fa7c33b44b874fc9e5cb49b, new 2fe85d5f27461d50299fb9f1c534142f287dbae70d847e5cced080182e09088c; moved by my merge 10a38f46 of the walk's 7c6461d0, by no key of the engine's. MEASURED.
- The mends of tests/core/page.test.mjs and tests/core/site.test.mjs (c688030f) for the near builder's ask d. UNKNOWN still: whether they hold on the near builder's machine.

## Worst place by name
- Of the five stills: flooded.under beside S10. On batch 55 as laid it still has the pale flat lid and brown blocks in clear air; with the look builder's 68864b8d (p3) the room stands in green murk under a rippled top, and what is left is the look's and the layout's: the ripples read as rows of flat pale spots, the walls are plain, no fish, the toppled head is cut by the lower edge (ask A), the black block at the lower left (ask B).
- Of my own part: the page before the first unit is whole. A visitor sees a black canvas, then the world in grey stand-ins with the models coming in over about 14 s on my machine; the kit names a still first (ask I).

## Next
1. boardwalk.look, preview and film, on each new batch after 55 (n2940), named by sha256; the other three stills with it.
2. The page as a visitor gets it, in src/core and src/capture: what the first frames show while the first unit loads; the cost of laying a model into a shown frame.
3. The headset's flicker stays UNKNOWN until a headset is at hand.

## Asks, one line each
- A. The layout, flooded room: the toppled head cannot come into the middle distance from my side; I recommend an addendum that moves the solid "Sunken head, toppled, wrapped in roots" (centre [-0.8, -2.8, -35.0]) about 2 m further from the stair toward the point S10's camera looks at ([0.018, -2.281, -37.188]); until then nothing changes.
- B. The layout, flooded room: the deep pool's side under "Left wall, near part" is open (the black block); I recommend an addendum that adds a solid there, x -2.65 to -2.05, y -3.2 to -2.2, z -36.0 to -33.1.
- C. The saved brief (76 files) no longer fits between two cuts of my memory; by n3045 point 2 I go by my recommendation: after a cut I read first, whole, the three newest notes and every mail newer than the oldest of them, with my state notes, and an older file when a step touches its topic.
- D. The water of the flooded room seen from below: answered by the look builder's 68864b8d; it falls away when a batch holds that head. I changed nothing in the drawer's sheet.
- E. You named views["spider.test"] alone; I moved views["spider.walker"] with it (n2205: a pair has one state and one tick); I recommend that it stays moved.
- F. crossing.walker: the look builder wrote "beside S03"; I wrote beside "none" with lookTargets ["S03"], since a view beside a picture stands at that picture's camera and draws no hands (n2145); I recommend that it stays.
- G. `node tools/judged.mjs --check` fails on the Judged list of kit/PROGRESS.md, which lacks crossing.walker; the file is the lead's; `npm run judged` writes the list.
- H. Answered by the kit, not an ask any more: budgets.site.firstLoadMb counts "the page and its still" (kit/02-SUBJECT.md), as the tools' hostcheck reads it. In the last report I recommended a load in the walk's order "only on your word"; the kit's line is that word, so by n3045 point 2 it is done on my branch in two commits of its own (d3f1baa4, 867db28f), taken back by reverting them.
- I. The page's still: the kit says "the page and its still first"; the page (index.html) shows a black canvas until its first drawn frame, and no key of the config names a still for it. I recommend a key under `site` that names a view (boardwalk.look), whose film still the tools put into the site as a JPEG inside budgets.site.firstLoadMb; the page then shows it until the first unit is whole. I build my side when the key stands; until then nothing changes.

## Lines that read against each other
- n3043: "Rows under `views` in `config/showcase.json` are yours to write on your branch, each key named in your mail (n2590)". My saved n2590 holds no such words. Taken: n3043's own words, for the keys it names.
- n2940: boardwalk.look on each new batch "sent as a pair"; n3045: at most three pictures. Taken: the pair is drawn and named by sha256; its film still is p1.
- n3045, rule 10: "Report to me (`/root`) by message when you are done"; n3045, point 1: "Mail the lead only if you are blocked". Taken: point 1.

## Pictures (JPEG, 1280 x 720, film tier, no mark on any)
- p1.jpg: boardwalk.look beside LOOK, batch 55 as laid: the broken boardwalk from its near end, the cut vine and the log on the planks, the water, a fallen head at the left and the temple's front in the mist. This file was not opened: 0.1 in 100 of its pixels differ from batch 54's still, which I saw. Worst fault, as seen on batch 54: where LOOK has two great stone heads facing each other across the water and a tree over the temple, square piers stand in grey mist; the cut ends glow orange and no moss hangs from the boughs.
- p2.jpg: spider.test beside S08, the preset roots.rears, tick 60, drawn on batch 54; batch 55 gives the same bytes: the spider reared in the middle of the hall, hanging roots at both walls, the beam across it. Worst fault: the spider is a dark low shape with short thick legs where S08 has long legs raised high and a lit rim on every hair; the beam is flat pale bands laid over the spider, and the webs are a few threads.
- p3.jpg: flooded.under beside S10, a scratch still on batch 54 with the look builder's 68864b8d merged (in no batch yet): green murk, a rippled top of the water, a shaft of light with motes from the upper right. Worst fault: the ripples read as rows of flat pale spots; then the plain walls, no fish, and the toppled head cut by the lower edge.

## Slips and other lines
- SLIP 80: after a cut of my memory, at about 10:38 PM MT, three steps ran before the reread of the saved brief: two test cases written and run, the commit 867db28f with its measure in the scratch tree, and a poll of that measure. Then the six files of ask C were read whole. Logged in out/work/notes/slips.txt. SLIP 79 was told in the report before.
- A time not from the clock: src/core/REPORT.md gave the load's measure as "10:40 to 10:44 PM MT", written from memory; the clock had read 10:40 PM before it and 10:42 PM after it; set right in the next commit, 10:58 PM MT.
- Pushes of the work branch since the report of 10:23 PM MT: 10:28, 10:43, 10:58, 11:40 PM MT. Between 10:58 and 11:40 PM MT nothing was pushed: the five ran alone in the tree and nothing was written beside it.
- Disk, MEASURED: 1.9 GB free after the five at 11:39 PM MT; the tests' build folders and the main tree's dist removed (a test run and a build make them again): 3.1 GB.
