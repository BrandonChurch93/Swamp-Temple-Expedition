# walk_builder: report

Time: 12:40 AM MT, Dec 6, 2026 (clock). Written by the lead's note n3045; this branch is never merged anywhere.

Head: `agent/walk-rooms` at `64bb7fa7` (holds `main` `5c790972`; side room take 26, flooded take 22). Bake branch `agent/walk-rooms-bake` at `eed01fe2` (it imports `bpy`; it goes nowhere).

Green or red, by which lines (MEASURED on this machine, one four at a time, nothing beside it):
- `64bb7fa7` (the head; side room take 26, flooded take 22): GREEN. Four 11:55 PM to 12:40 AM MT, alone: build 0; tests 208 of 208 files, 2,241 passed, 1 expected fail, 2 skipped; determinism PASS (take hash `03a35478`); tsc 0.
- `cf920d59` (side room take 25, flooded take 21): RED in its run by two lines, both green alone. Four 10:21 to 11:02 PM MT: build 0; tests 206 of 208 files, 2,192 passed, 1 failed, 1 expected fail, 2 skipped; determinism PASS (take hash `03a35478`); tsc 0. The two lines: (a) `tests/core/page.test.mjs`, the test of the site as it ships opened with no parameters: a wait of 182 s on the page ran out (a time limit); (b) the worker of `src/perform/whole.test.ts` exited before its 48 tests ran (`Worker exited unexpectedly`: no time limit by the letter). Run alone, one after the other, 11:03 to 11:20 PM MT: `src/perform/whole.test.ts` 48 of 48, `tests/core/page.test.mjs` 66 of 66. By n3040 (`red by a time limit alone, green alone, is green`) line (a) is green; line (b) I name and do not call green by myself. Neither file is mine.
- `4c50f69f`: GREEN. Four 9:07 to 9:50 PM MT: build 0; tests 208 of 208 files, 2,241 passed, 1 expected fail, 2 skipped; determinism PASS (take hash `03a35478`); tsc 0. Holds `main` `93297527`, side room take 23, flooded take 19.
- `b9b5b27f`, `513aa4b6` (between `cf920d59` and the head): no four of their own; tsc 0 and the two rooms' tests pass on each hand-in.

FOR THE BATCH: `64bb7fa7`

Done since the report of 10:49 PM MT, worst first beside S09, S10 and S11 (n3044, n3045):
1. The four of `cf920d59` and the two files run alone after it (above).
2. Flooded take 22 (`b9b5b27f`, bake `1c1b65d4`), beside S09 and S10:
   the right wall's near head is one whole round head on a short thick neck, turned to the viewer as S09's is. The first try still had a brow that leaned out over a flat mouth like a visor, because only what is `leavesOverEyeM` over the walker's eye may leave the box; so the head is shorter (0.744 m) and all of it stands at that height or over it. It stands 0.295 m out of its box (MEASURED), within the 0.301 m the lead ruled.
   Roots hang through the roof's hole at the back left into the ray, as S09 has them (16 thin roots, all over the walker: the lowest 2.284 m over the room's floor).
   Tufts of water weed on the pool's floor round the two fallen heads, inside their boxes; fewer and thinner roots over the toppled head; the pitted head's pits larger.
3. Side room take 26 (same commit): his sleeves and trouser legs a little wider on the bone, broader and flatter where they lie. A first try made a padded suit of rings and was taken back in the working look, before any hand-in.
4. The page's stills of both on `513aa4b6` (film tier; `flooded.test` 644.63 s, `sideroom.test` 401.56 s), each beside its picture, one gap line each in the rooms' `RECIPE.md` (`64bb7fa7`).
5. Written on the bake branch while the four of `64bb7fa7` ran, NOT YET BAKED when written, in no file of `agent/walk-rooms` (`eed01fe2`): flooded take 23: the wall heads' eyelids rounder, their pits wide enough to show, their stone worn deeper; the near head's face turned toward the judged view (its far side stands farther out, its near side less, within the 0.301 m); the doorway's frame as one fine moulding of four steps in place of three broad notched boards cut in three; the pitted head's ear lower. Side room take 27: the jacket open wider and lower, its fronts, pockets and skirts moved out with the opening.
- A step of my own, taken, that can be taken back (n3045 point 2; named in the report of 10:49 PM MT before I took it): `units.flooded.build.leavesM` in `config/showcase.json` (my room's `build` key) has a second entry, `flooded.roof-slabs-back-left-edge` 1.42: the roots through the roof's hole are built into that slab's file and hang out of its box (1.417 m at most, MEASURED from both sets), all of them over the walker. The first entry was the lead's ruling for the near head (n2750 ruling 2, n2930 point 3) and is not changed. No solid, no way and no tick changes; `world/layout.json` is not edited; the room's own test holds both entries (green). To take it back: remove the entry and the key `drops` of the bake's shapes, and bake again.
- Two lines that read against each other, named (not settled silently): `world/inventory.json`, area 7a, Cell walls: `blocks ESTIMATED 0.35 to 0.45 high, 0.5 to 0.9 long`; the bake's row for the cell's three walls (side room take 3) lays them in courses of 0.24 to 0.3, blocks 0.35 to 0.65 long, by eye from S11 (the seated skeleton stands a little over three courses high). The passage's walls and the jambs keep the inventory's sizes. The inventory's number is ESTIMATED and S11 is the approved picture, so I keep the row; the lead overrules where it must.

Worst now, by name (beside S09, S10, S11, unmarked):
1. S09, the back wall's three heads: three flat pale blank slabs with a ring where S09 has three carved faces. The worst thing in my frames. Not mine: that step is stopped (n2700 point 4, n2880 point 4, n2930 point 6: "do not touch them"). Not touched.
2. S09, the room: far darker than S09; its water a dark mirror where S09's is clear brown with pale roots lit on the pool's floor (light and water are the look's and the engine's). Of mine: the near head is now a whole head but smooth, where S09's is chipped, pitted and mossy with lidded eyes (take 23, written); the far head is a thin profile at the water (it keeps to its 0.35 m box, n2940).
3. S11, the frame: the skeleton is small, high and far at the left between two huge dark jambs (the layout's and the camera's). His cloth is as pale as his bones and closed over him where S11's jacket is dark olive and hangs open (the colour is the look's; the open jacket is mine and not done). The stone is pale and clean under one hard-edged white patch of light; the lantern and the cans are bright orange (the look's).
4. S10, the fallen heads: no frame of the page (`views["flooded.under"]` is no key of the config in my tree). In working looks the toppled head's face is still hard to read under its roots, and the pitted head's face is not to be read.

What comes next:
- Flooded take 23 baked, held beside S09 in a working look, tuned, handed in; then the page's still.
- Side room take 27 baked, held beside S11, tuned, handed in: the jacket open; the stones nearest S11's eye hewn and pitted in finer cells (they fill near half of S11's frame from half a metre off and are smooth as soap now).
- The toppled head's face from S10's own place.
- A four on each head before it is offered, alone.
- Next report: 2:55 AM MT.

Asks, one line each, with my recommendation:
1. Skeleton turned, hands of bones, folds (he stays at the left wall with his legs toward -z, n2700): recommend yes. TAKEN (n3045 point 2); it is numbers and optional keys of the bake's `shapes.json` and can be taken back.
2. The skeleton's place and size in the judged view are the layout's and the camera's; S11 wants him about twice as large: recommend an addendum of the lead's. NOT taken: I change no layout and no camera.
3. The back wall's three heads: recommend that the lead lifts the stop, and I carve them inside their boxes as the right wall's two are. NOT taken: n3045 point 2 reads "go by your own recommendation"; n2700 point 4 reads "the wall stays plain stone until my word" and n2880 point 4 "it is not yours until my word". I take the older, narrower line: a stop stays a stop until the lead names it.
4. `views["flooded.under"]`: the engine builder's line (n3043). It is not on `main` `5c790972` (MEASURED: the config's views with my rooms are `flooded.test` and `sideroom.test`); the engine builder's mail of 8:39 PM MT says it stands on `agent/core-state` and in the batches (STATED). Until it stands in my tree I show S10 by working looks in the modelling program.
5. Points 3, 5, 7 to 10 and 12 of my 10:43 AM file stand open (n3043).
6. The page's still of `flooded.test` took 644.63 s on `513aa4b6`, over the 400 to 470 s of n2880 (`sideroom.test` 401.56 s): recommend no change now; I name it so that it is known. Flooded take 22 has 111,902 triangles in the full set (93,782 before; the water weed and the pitted head's finer cells).
7. For the look's owner (no mail sent): in the page's frames the flooded room outside its ray is near black where S09's walls and heads are lit; the side room's `rusted-tin` reads bright orange where S11's lantern and cans are dark rust, and its `khaki-cloth` reads as pale as the bone where S11's is dark olive. Recommend the look's owner holds them beside S09 and S11. I change no surface and no light.
8. New: the second entry of `leavesM` (above). Recommend it stays. TAKEN on my branch (n3045 point 2); the lead overrules where it must.
9. New, for the look's owner (one line sent to look_builder at low priority; stamped 12:07 AM MT by my slip, the clock read 12:05 AM MT): in the still of `flooded.test` a pale flat quad lies at the foot of the doorway in the left wall, where S09 shows dark water. SEEN in the still; the cause READ from code, not measured by a run: the sheet of `Water in the side passage` (area 7a) lies outside area 7's box, so `roomSheetsOf` (src/world/pool.ts) leaves it the drawer's grey sheet while the room's own water is the look's. Recommend the look's owner lets a sheet at the room's water height that touches the room's box wear the room's water. I change nothing under src/world/ and no layout.

Pictures (unmarked; each my frame at the left, the approved picture at the right):
- `p1.jpg`: the page at the film tier, view `flooded.test`, on `513aa4b6` (take 22; 644.63 s to draw), beside S09. Worst fault: the back wall's three heads are blank pale slabs (stopped, not mine); of mine, the right wall's near head is dark and smooth, its face hard to read.
- `p2.jpg`: the page at the film tier, view `sideroom.test`, on `513aa4b6` (take 26), beside S11. Worst fault: the skeleton is small and far at the left between two dark jambs, his cloth as pale as his bones; the stone behind him is pale and clean under a hard white patch of light.
- `p3.jpg`: a working look in the modelling program, never a frame of the page: the right wall's two heads of flooded take 22, grey, beside a part of S09. Worst fault: the near head's eyes are two cut slots and its stone is smooth where S09's is lidded, chipped and pitted; the far one is a thin face in profile.

Read as data, no answer sent: perform_builder 12:30 AM MT (`agent/perform` `8496366a`: the whole take 40,006 ticks on its own tree, STATED); look_builder 12:32 AM MT (`agent/look` `95d1f170` green by its own four, STATED; my line on the side passage's sheet is read and is its own: written there, not pushed yet). Earlier: perform_builder 10:04 PM and 10:58 PM MT (`agent/perform` `9e956aac`: the whole take 39,808 ticks on its own tree, STATED; my fours' take hash is of the take on `main`); look_builder 10:34 PM MT (`agent/look` `68864b8d`, green by its own four, STATED; where the escape's water has risen over a room's floor the room wears the look's water).

Nothing here is called approved or finished; my rows read stand-in.
