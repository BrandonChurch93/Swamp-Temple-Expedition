# engine_builder: report

Time: 6:52 PM MT, Dec 5, 2026 (from the clock). Each line is MEASURED, STATED or UNKNOWN. The long record lies in src/core/REPORT.md on agent/core-state.

FOR THE BATCH: agent/core-state 830e81d37c67ace32e9e9ed7487f3499836b9ac1

## Head
- agent/core-state 830e81d37c67ace32e9e9ed7487f3499836b9ac1 (git ls-remote, pushed 6:44 PM MT). MEASURED. It is 6182a7ee (the work, which batch 50 holds) + main d10436e5 + commits of words in src/core/REPORT.md alone. By git it differs from 6182a7ee in kit/CLOCK.json, kit/PROGRESS.md and src/core/REPORT.md alone.
- agent/core-pack 66b870666a382027b36921ac272c1de2a8dff794: unchanged; batches 49 and 50 hold it.
- agent/core-state-report (this branch): made off main, never merged anywhere.

## Green or red
- The five alone on 6182a7ee, 4:37 to 5:23 PM MT: tsc 0; build 0; tests "Test Files 2 failed | 208 passed (210)", "Tests 2 failed | 2268 passed | 1 expected fail | 2 skipped (2273)", 2040 s; determinism PASS, take hash 03a35478...dd81, unmoved; perform 0; walk 0; world determinism PASS. MEASURED.
- Red 1: tests/hands/reading.test.mjs:596 "the lines stand in 3 runs of rows: expected 3 to be 2". The hands' own, as on every head since the morning.
- Red 2: tests/hands/emulator.test.mjs. In the five it was ended by "page.evaluate: Target crashed" (an ended browser: no red, no green; 1.2 GB of disk free then). Alone, between 5:30 and 5:32 PM MT, red at line 245: "the kept still's line 0, toColumn: expected 5 to be less than or equal to 4". The hands' own.
- The hash of the world's drawn frames moved on this branch (n2930): old 10ff11da70723c571fb24c3e5d7b2435e27049804fa7c33b44b874fc9e5cb49b, new 2fe85d5f27461d50299fb9f1c534142f287dbae70d847e5cced080182e09088c. The commit that moves it is my merge 10a38f46 of the walk's 7c6461d0, which carries merges of agent/look and of the scenes that main does not have. MEASURED on 10a38f46 alone. No key of the engine's moved a frame.
- The four have not run on the commits of words nor on the merges of main (kit files alone). On 496a708e, 6:12 PM MT: tsc 0 and seven test files of the views (142 tests) green. MEASURED.
- agent/core-pack 66b87066, the five alone, 3:35 to 4:24 PM MT: the same two reds of the hands, all else green, 2142 tests passed; drawn frames 10ff11da...b49b unmoved. MEASURED.

## Done since the last report (the limit mail of 3:06 PM MT)
- n3043, packing: meshoptimizer 1.1.1 stands in devDependencies. The lock file's diff by code: 163 entries before, 163 after; one differs, the root's own, by one line (devDependencies.meshoptimizer: none, then "1.1.1"). No other package moved; nothing was fetched. MEASURED.
- n3043, the fight: the page hands over every state of the walk's table that a preset enters by its own id (enterPresets of 7c6461d0); no name is written in the engine. views["spider.test"].state and views["spider.walker"].state now name the preset roots.rears, tick 60 (before: setback.roots.cutWebs, tick 120).
- n3043, the new row views["crossing.walker"]: the unit crossing, beside "none", lookTargets ["S03"], the preset crossing at tick 0, the eye at walk.eyeHeightM over the last stop of the path of area 2a, looking at the solid "Fallen head lying in the water, left of the steps". The place is given by the layout's names (place.pathStop, place.lookAtSolid, read at the build in src/build/view-cameras.ts), so no number of the layout stands twice.
- n3043, the eye of flooded.under set back: the key views.<view>.setBackM is built and tested, and NOT set. MEASURED: at the layout's camera the toppled head's middle lies 3.03 m off, 89 in 100 down the frame; 0.6 m back a step of the stair covers the lower fifth and hides the head's lower half; at 1.25 m the steps fill the lower third; at 1.9 m the eye is out of the water. The stair stands behind the camera and the head at its foot.
- The black block at the lower left of flooded.under: cause MEASURED. It is the open side of the deep pool: the layout's solid "Left wall, near part" ends at y -2.2, the pool's floor lies at y -3.2, each other side of the pool has a kerb and this one has no solid. 987 in 1000 of the empty places' rays from S10's camera land in that band.
- Stills at the film tier, 1280 x 720, on batch 49 with my head merged in scratch (twice: the same bytes both times) and on batch 50 itself, 6:13 to 6:24 PM MT. boardwalk.look preview sha256 b895cd2cfb86ffc6bcd686c0c6ab8c54355907a7e2a70a7083fe4f0323385111 (75 s) and film 80796133e279fd7263326d8cee2dd2326761518889c1dd14f1bae07b20874d0e (209 s): the same bytes on batches 49 and 50. crossing.walker a4382c4b9c1d930ec955c92bcff53a0c101baa957680a7b24817fb1aab9b0323 (100 s): the same on both. spider.test c85be002c8cce70618467b8189f7e20ea180ac574b6810b255a92d479d8cc4a8 on batch 50 (232 s): 2.5 in 100 of its pixels moved against batch 49, most in the left third; which commit moved them is UNKNOWN.
- The flicker of the floating words in the flat view (the trial moved from the emulator; scratch, never committed; on batch 50 as built): one take, the first start message at reading distance, the head turning 0.1 degree a frame over 12 frames at 1280 x 720, each frame drawn with the words and without. At the rough tier (one sample), MEASURED 6:34 to 6:39 PM MT: the line's whole light changes from one frame to the next by 0.46% of itself in the mean, 1.23% at the most. The preview tier (4 samples) and the film tier (16 samples) are being drawn now: UNKNOWN until the run ends (the film tier takes about an hour on this machine).
- Brightness beside the pictures, by code (mean, median, ninth tenth; the picture's in brackets): spider.test 0.257, 0.135, 0.730 (S08: 0.305, 0.262, 0.607); boardwalk.look 0.303, 0.257, 0.574 (LOOK: 0.331, 0.294, 0.640); crossing.walker 0.284, 0.224, 0.549 (S03: 0.387, 0.341, 0.720); flooded.under 0.221, 0.133, 0.520 (S10: 0.335, 0.327, 0.576). All four stand darker than their pictures and less blue; flooded.under is brown where S10 is green. MEASURED.

## Keys of config/showcase.json written on agent/core-state (commit 6182a7ee), each by n3043
- views["spider.test"].state and views["spider.walker"].state: the preset roots.rears, tick 60, with their notes.
- views["crossing.walker"]: the new row.
- views["flooded.under"]: nothing written.

## Worst place by name
- flooded.under beside S10 (p3.jpg). Of the engine's own drawing in it: the pale flat lid, which is the drawer's grey sheet of the room's water seen from below (src/world/pool.ts says in its head: "an eye under the surface sees the drawer's sheet as before"). All else that is wrong in it is the layout's, the scenes' or the look's.
- The lead's faults of 4:01 PM MT. Boardwalk look (planks too clean; weed too yellow): they stand on batch 50, the same bytes as on batch 49; neither is the engine's. Spider's hall (too bright; no webs): at roots.rears the hall is darker than S08 on the whole and brighter in the beam alone; the webs are cut by the state (src/walk/areas/06-roots.ts, line 15: "the webs cut, the spider down"), a few threads hang at the left wall.

## Next
1. The flicker at the preview and film tiers: the run ends, its numbers go into src/core/REPORT.md and here.
2. boardwalk.look, preview and film, on each new batch (n2940), named by sha256.
3. Then the worst fault of the engine's own drawing beside its picture: the lid of the room's water seen from below, if the look builder does not take it (ask D).

## Asks, one line each
- A. The layout, flooded room: the toppled head cannot come into the middle distance from my side; I recommend an addendum that moves the solid "Sunken head, toppled, wrapped in roots" (centre [-0.8, -2.8, -35.0]) about 2 m further from the stair toward the point S10's camera looks at ([0.018, -2.281, -37.188]); until then nothing changes.
- B. The layout, flooded room: the deep pool's side under "Left wall, near part" is open (the black block); I recommend an addendum that adds a solid there, x -2.65 to -2.05, y -3.2 to -2.2, z -36.0 to -33.1.
- C. The saved brief (76 files) no longer fits between two cuts of my memory; by n3045 point 2 I go by my recommendation from now: after a cut I read first, whole, the three newest notes and every mail newer than the oldest of them, with my state notes, and an older file when a step touches its topic.
- D. The water of the flooded room seen from below: the look builder's file says it is not there yet; I recommend that the look builder draws it in src/world/pool.ts and I change nothing in the drawer's sheet meanwhile.
- E. You named views["spider.test"] alone; I moved views["spider.walker"] with it (n2205: a pair has one state and one tick); I recommend that it stays moved.
- F. crossing.walker: the look builder wrote "beside S03"; I wrote beside "none" with lookTargets ["S03"], since a view beside a picture stands at that picture's camera and draws no hands (n2145); I recommend that it stays.
- G. `node tools/judged.mjs --check` fails on the Judged list of kit/PROGRESS.md, which now lacks crossing.walker too; the file is the lead's; `npm run judged` writes the list.

## Lines that read against each other
- n3043: "Rows under `views` in `config/showcase.json` are yours to write on your branch, each key named in your mail (n2590)". My saved n2590 holds no such words. Taken: n3043's own words, for the keys it names.
- n2940: boardwalk.look on each new batch "sent as a pair"; n3045: at most three pictures. Taken: the pair is drawn and named by sha256; it is among the pictures when it has moved.
- n3045, rule 10: "Report to me (`/root`) by message when you are done"; n3045, point 1: "Mail the lead only if you are blocked". Taken: point 1.

## Pictures (JPEG, 1280 x 720, no mark on any)
- p1.jpg: crossing.walker at the film tier (batches 49 and 50, the same bytes): from the walker's eyes at his last stop before the steps, the fallen head 4.6 m off in the frame's middle, half in the water, the machete's blade at the lower right. Worst fault: the head reads as a cracked block with no face or headdress, where S03 has the face turned to the viewer; the weed is yellow blotches.
- p2.jpg: spider.test at the film tier on batch 50, the preset roots.rears, tick 60, beside S08: the spider reared in the middle of the hall. Worst fault: the spider is a flat dark shape with no light on its hairs and no face, its legs short and thick; the beam is one broad pale wedge that hides the hall behind it.
- p3.jpg: flooded.under at the film tier on batch 49 with my head, beside S10. Worst fault: nothing of S10's green water, rays, fish and silt; a pale flat lid for the surface, the toppled head cut by the frame's lower edge, a black block at the lower left.

## Slips and other lines
- SLIP 74: after the cut of about 3:56 PM MT nine steps ran before the reread of the saved brief. SLIP 75: after the cut of about 5:47 PM MT four steps ran before it; nothing was pushed or mailed in either, and after the second eleven of the 75 files were read whole, newest first. SLIP 76: after the cut of about 6:27 PM MT three steps ran before it: a commit of words in src/core/REPORT.md, a merge of main d10436e5 with the push of 33c7f075 (kit files and those words alone), and the first draft of this file. Then six files were read whole (n3045, n3044, n3043, n3042 and the two newest mails), which is the scope of ask C; the other 70 were not read again. When the flicker was taken up, n3040 was read whole again (its topic).
- Pushes later than 20 minutes: 3:35 to 4:34 PM MT and 4:34 to 5:32 PM MT, while a five ran alone in the tree.
- Disk: 1.4 GB free at 3:32 PM MT and 1.2 GB at 5:23 PM MT; each time I removed the tests' build folders (out/work/test-*), which a test run makes again; 2.0 GB free at 6:43 PM MT with a build in scratch: the main tree's dist (139 MB, made again by npm run build) removed, 2.2 GB free.
- A time written from memory (5:33 PM MT for the emulator test's run alone) was mended in the record to the clock's two readings round it, 5:30 and 5:32 PM MT.
- The limit mail drafted for 6:55 PM MT was not sent (n3045). One line went to tools_builder at 6:12 PM MT, before n3045, naming 496a708e.
