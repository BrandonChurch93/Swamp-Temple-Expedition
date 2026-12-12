# The spider's stand: the one trial (n4358, n4361)

Written 12:12 AM MT, Dec 12, by walk. THIS READS AGAINST world/layout.json (the spider at z -18.5, 2.5 m off the walker) AND WAITS ON ITS BRANCH FOR THE LEAD'S RULING. Not offered for main. Nothing here is scored; the stills are trial stills, not judged stills.

## Branch and commits
- Branch agent/walk-spider-stand, head c7e82eedfb712576ad21ca7c06a2c437730e945e (pushed), = main 8f8401fcaea2771cb01a05ff733f0ceb6f70ecc3 merged in, plus:
  - 5d8ba75e228d61e90339bba6b33a0574e3a880c0: the number at 0, the code, the added cases (nothing made differently).
  - 5c0d97712163f45253a10805fba69b8959983a95: the number at 0.3 (n4358). The strike broke: see below.
  - ce667380ed511700a4627f25bf1f98f941147420: the number at 0.27 (n4361). The stills "after" and the tests were made here.
- The diff of the head against main: 5 files, 93 lines added, 1 taken out.

## Each changed line (line numbers at the head)
- config/showcase.json 2129: "fightBackM": 0.27 (new). 2130: "fightBackMNote" (new; names the trial, the layout it reads against, and "starting number (addendum 005, rule 23)", which src/creatures/config-paths.test.ts asks of every number of a build).
- src/creatures/config-paths.ts 20: 'creatures.spider.build.fightBackM' (new).
- src/creatures/spider/rig.ts 262 to 264: three lines of comment (new). 265: const fightBackM = n('fightBackM') (new). 266: const travelFlatM = Math.hypot(travel[0], travel[2]) (new). 267 to 269: the place of the fight: at 0 the old sum word for word ([webs[0] + travel[0], landed[1], webs[2] + travel[2]]), else that place less fightBackM along the flat of the travel. The old line 262 is the one line taken out; its sum stands in 268.
- tests/walk/spider-stand-trial.test.ts: new, 81 lines, three cases. tests/QUICK-SET.txt 280: its line (new; every test file must stand in one of the two lists).
- world/layout.json: not touched. No standing case edited. No file of src/walk changed.

## The strike: why 0.27 and not 0.3 (MEASURED, test hall of tests/creatures/hall.ts, the walker who backs to his place and stays, 1,500 ticks)
back 0:     he stands 2.52 m off, set back 2 times.
back 0.27:  2.79 m, 2 times.   back 0.275: 2.795 m, 2 times.
back 0.28:  2.8000000000007 m, 0 times.   back 0.3: 2.82 m, 0 times.   back 0.5: 3.02 m, 0 times.
The hall's walker stops one step past his stop (z -15.98, 0.02 m past -16.0); the strike reaches 2.8 m (strikeReachM).

## The cost, by code: how far past his stop a walker may stand and still be struck
- strikeReachM less fightGapM: 0.2999999999999998 m as layout has it (0); 0.03000000000000025 m at 0.27.
- MEASURED in the hall, a walker driven to stand a given way past his stop (steps of the walk are 0.0217 m):
  - at 0: struck (2 set-backs) standing 0.0200 to 0.2800 m past; not struck (0 set-backs, 4 strikes) from 0.3017 m past.
  - at 0.27: struck standing 0.0200 m past (2.7900 m off); not struck from 0.0417 m past (2.8117 m off).
- So at 0.27 the second place the hall's walker can come to rest past his stop (0.0417 m) is out of the strike; with layout's place it is the fourteenth (0.3017 m).

## Tests (what I ran)
- At 0 (5d8ba75e2): the spider's 14 standing files, 86 cases: all green but my own note's wording, mended before the commit (config-paths.test.ts then green). tsc clean.
- At 0.3 (5c0d97712): 14 red of 89 in 8 files; record kept (out/work/spider-stand-trial/tests-at-0.30-5c0d97712.txt). The red lines: passes.test.ts 105; spider-late.test.ts 111, 123; spider-mercy-person.test.ts 116; spider-mercy.test.ts 137, 156, 171, 190, 206; spider-person.test.ts 193; spider-skin.test.ts 256; spider.test.ts 410, 524; and my added case 3 (spider-stand-trial.test.ts 78).
- At 0.27 (ce667380e): 88 green of 89 in 15 files (the 14 standing files and the added one). ONE STANDING CASE RED, left red, not edited:
  tests/creatures/spider.test.ts line 407, "comes up the hall to its place, the layout's distance from the walker's place there, and stays", at line 410: expect(distFlat(n.fight, fight)).toBeCloseTo(0, 9). It holds the layout's place (z -18.5); any number but 0 turns it red. Its next lines (412: fightGapM equal to the layout's 2.5) would be red as well once 410 is not.
- The three added cases are green at 0.27, the third ("the strike still gets a walker who backs to his place and stays there") unedited.
- THE WHOLE TAKE at 0.27 (ce667380e): npx vitest run tests/creatures/whole-take.test.ts src/perform/whole.test.ts: 2 files, 158 of 158 green, 615 s (24 cases in 281 s; 134 cases in 609 s).
- At the head c7e82eedf (after the merge of main): tsc clean; spider-stand-trial, config-paths, spider.test, spider-skin, passes: 47 green of 48, the one red the same line 410. The other files and the whole take were NOT run again after the merge (main's commits since 4bf39c647 touch no file of src/creatures, src/walk, src/perform or their tests; config/showcase.json merged by itself).

## The pair (unmarked, plain downscale, nothing drawn on them; sizes read by code)
- lists/n3784/n4358-spider-s08cam-1850-1877-S08.png: 1920 x 360, 861,682 bytes: left, S08's camera with the spider at z -18.5; middle, at z -18.77; right, S08 (references/approved/Swamp Temple Expedition - SR1 08 Spider - 2720x1530.png). Each third 640 x 360.
- lists/n3784/n4358-spider-walker-1850-1877.png: 1280 x 360, 457,574 bytes: the walker's still at z -18.5 (left) and at -18.77 (right).
- Their four stills: view spider.test and spider.walker, preset roots.rears, tick 60, 1280 x 720, PREVIEW tier (4 samples), not the film tier of a judged still: trial stills. Records beside them say commitDirty false. "Before" on 5d8ba75e2, "after" on ce667380e, both before main's 8f8401fca was merged in. Kept in out/work/spider-stand-trial (A- = before, C- = after, B30- = at 0.3, drawn before n4361 came and not shown).
- One thing to know: as the still C-spider.test began, an untracked scratch test of mine stood in tests/walk/ for some seconds (my runner's line says "dirty 1"); it is moved out again, was never committed, and the still's own record says commitDirty false.

## By code: the reared spider in the frame of S08's camera (layout's camera of picture 08, tick 60; shares of the frame's height, 0 = top)
- z -18.50: 0.831 of the height; top tip at -0.033 (over the top edge: two tips out of the frame).
- z -18.77: 0.772 of the height; top tip at 0.021 (in the frame; none out).
- z -18.80: 0.766; top tip 0.026.   z -19.00: 0.728; top tip 0.061.
- S08 by eye (ESTIMATED, the earlier probe): tips at about 0.06 to 0.09 from the top, about 0.83 tall. So at -18.77 the tips come into the frame, nearer the edge than the picture has them, and the animal is smaller in the frame than in the picture: the place alone does not make S08; the rest is the form (creatures' agent/creatures-spider-r1).
- In the walker's still the raised legs leave the frame at both places (seen in the pair; not measured by code).

## Disk and the move
- Free at 12:12 AM MT, Dec 12: work disk 1,129 MB, memory disk 2,863 MB (MEASURED). The trial wrote 9.3 MB (du) of stills, pairs and records in out/work/spider-stand-trial; each build rewrote dist/ (342 MB) in place.
- The parked tree agent/walk-rooms-bake: its head bed5407a89d37f2ca6f8b555931ab324b2c52251 is on GitHub (git ls-remote, the same sum). No commit is made in that tree while the 115 stand as missing.
