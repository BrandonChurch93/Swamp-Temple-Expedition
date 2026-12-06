# walk_builder: report

Time: 8:54 PM MT, Dec 5, 2026 (clock). Written by the lead's note n3045; this branch is never merged anywhere.

Head: `agent/walk-rooms` at `3602c5d6` (holds `main` `99409b91`; side room take 23, flooded take 19). Bake branch `agent/walk-rooms-bake` at `5c870aa4` (it imports `bpy`; it goes nowhere).

Green or red, by which lines (MEASURED on this machine, one four at a time, nothing beside it):
- `01652ea8`: GREEN. Four 6:18 to 7:03 PM MT: build 0; tests 208 of 208 files, 2,241 passed, 1 expected fail, 2 skipped; determinism PASS (take hash `03a35478`); tsc 0. Holds `main` `61df0350`, side room take 19, flooded take 15.
- `658c58b9` (holds `main` `5f08191d`, side room take 22, flooded take 18): GREEN. Four 7:48 to 8:30 PM MT: build 0; tests 208 of 208 files, 2,241 passed, 1 expected fail, 2 skipped; determinism PASS (take hash `03a35478`); tsc 0.
- `3602c5d6` (the head; holds `main` `99409b91`, side room take 23, flooded take 19): no four yet; tsc 0 and the two rooms' tests pass (5 files, 52 tests). The page's stills on it are being drawn now (`flooded.test` done, `sideroom.test` running); its four starts after them, alone.
- `997e7c85`, `7e77efa6`, `88c6c1b2` (between them): no four of their own; tsc 0 and the two rooms' tests pass on each hand-in.
- `f71eb6a0`, `dfc8f8b1` (older): GREEN, as the report of 7:03 PM MT has them.

FOR THE BATCH: `658c58b9` (green by its four, 7:48 to 8:30 PM MT; holds `main` `5f08191d`; side room take 22, flooded take 18). The head `3602c5d6` holds `main` `99409b91` and has no four yet.

Done since the report of 7:03 PM MT (items 1 to 6 stood in it in part; 7 and 8 are new), worst first beside S09, S10 and S11 (n3044, n3045):
1. Flooded take 16: thin roots hang down the right wall and the left (29 strands; none lower than `leavesOverEyeM` over the walker's eye, none over a head; built into each wall's own file, no thing added to the layout).
2. Side room take 20: torn tongues of cloth at the skeleton's cuffs and trouser ends, five bones of the neck, deeper folds, a rolled lapel and collar.
3. Flooded take 17: the toppled head's roots keep to its upper side (little is changed to the eye).
4. Side room take 21: a second web on the skeleton's seen side, all webs denser; the cell's stone rougher at its joints, edges and corners.
5. The page's stills of both rooms on `7e77efa6` (film tier; `flooded.test` 637.46 s, `sideroom.test` 380.86 s), each beside its picture, one gap line each in the rooms' `RECIPE.md`.
6. Flooded take 18: the toppled head's neck broken off, no sawn pipe. Side room take 22: below the waist the jacket's fronts hang loose off his hips; the bedroll rumpled.
7. Flooded take 19, baked and handed in (`3602c5d6`): the hanging roots more and in bunches (26, 15 and 7 on the three walls); cracks cut into the right wall's two heads (in the working look they read as faint creases on the brow, no more); three roots across the toppled head, crossing the others. A cushion of moss on the near head's crown was baked once and taken out again: it read as a row of beads.
8. Side room take 23, baked and handed in (`3602c5d6`): the webs with torn spans, sagging rings and hanging threads; the hat as a slouch hat (crown pinched and creased, brim waved); the back wall's fungi as a cluster of seven staggered shelves; rings pressed into the cans. The first bake let a web's thread hang 0.177 m under its thing's box (the room's own test caught it, red); the bake now stops each thread at the box, and the test is green.
9. Written on the bake branch, NOT yet baked: sharp creases round the skeleton's sleeves and trouser legs (side room take 24); the right wall's two heads narrower and turned farther toward the judged view, the near one with a neck (flooded take 20).
- My slip: a compiled file (`__pycache__`) went onto the bake branch in one commit (`94b0db8e`) and was taken out by the next (`12d92987`). That branch goes nowhere.

Worst now, by name (beside S09, S10, S11, unmarked):
1. S09, the back wall's three heads: three flat pale blank slabs with a ring where S09 has three carved faces. The worst thing in my frames. Not mine: that step is stopped (n2700 point 4, n2880 point 4, n2930 point 6: "do not touch them"). Not touched.
2. S11, the frame: the skeleton is small, high and far at the left between two huge dark jambs, where S11 looks at him from near across the floor (his place and the camera are the layout's). Of what I may mend (on the still of `7e77efa6`; takes 22 and 23 are not yet drawn by the page): the webs read as stiff nets, his jacket as a pale tight suit; the wall behind him is pale clean stone in a hard light, and the hat, the lantern and the cans are orange (stone, light and colour are the look's).
3. S09, the room: far darker than S09; the right wall's heads are dark masses with no crack or moss to be seen, the far one a small lump; the hanging roots are few, pale and straight; no roots lit under the water.
4. S10, the toppled head: a smooth long loaf, a soft eye, no moss, no weed. No frame of the page: `views["flooded.under"]` is no key of the config in my tree (`npm run still` with it exits 1).

What comes next:
- The page's still of `sideroom.test` on `3602c5d6` ends about 8:58 PM MT; then each still beside its picture, three gap lines each in the rooms' `RECIPE.md`.
- Then takes 24 and 20 are baked and tuned by working looks (no hand-in), and the four runs on the head, alone; takes 24 and 20 go onto the head only when it is green (n3040).
- Then, worst first of what is mine: the skeleton's rib cage rounder and his jacket open wider; the toppled head's eye and brow cut harder; the webs' threads thinner.
- Next report: 10:55 PM MT.

Asks, one line each, with my recommendation:
1. Skeleton turned, hands of bones, folds (he stays at the left wall with his legs toward -z, n2700): recommend yes. TAKEN (n3045 point 2); it is numbers and optional keys of the bake's `shapes.json` and can be taken back.
2. The skeleton's place and size in the judged view are the layout's and the camera's; S11 wants him about twice as large: recommend an addendum of the lead's. NOT taken: I change no layout and no camera.
3. The back wall's three heads: recommend that the lead lifts the stop, and I carve them inside their boxes as the right wall's two are. NOT taken: n3045 point 2 reads "go by your own recommendation"; n2700 point 4 reads "the wall stays plain stone until my word" and n2880 point 4 "it is not yours until my word". I take the older, narrower line: a stop stays a stop until the lead names it.
4. `views["flooded.under"]`: the engine builder's line (n3043). It is not on `main` `99409b91` (MEASURED: the config's views with my rooms are `flooded.test` and `sideroom.test`); the engine builder's mail of 8:39 PM MT says it stands on `agent/core-state` and in the batches (STATED), and that there the toppled head lies under the frame's lower edge. Until it stands in my tree I show S10 by working looks in the modelling program.
5. Points 3, 5, 7 to 10 and 12 of my 10:43 AM file stand open (n3043).
6. The page's still of `flooded.test` took 637.46 s on `7e77efa6`, over the 400 to 470 s of n2880 (`sideroom.test` 380.86 s): recommend no change now; I name it so that it is known.

Pictures (unmarked; each my frame at the left, the approved picture at the right):
- `p1.jpg`: the page at the film tier, view `sideroom.test`, on `7e77efa6` (takes 20 and 21), beside S11. Worst fault: the skeleton is small and far at the left between two dark jambs; the webs are stiff nets and the wall behind him is pale clean stone.
- `p2.jpg`: the page at the film tier, view `flooded.test`, on `3602c5d6` (take 19; 641.70 s to draw), beside S09. Worst fault: the back wall's three heads are blank pale slabs (stopped, not mine); of mine, the right wall's near head is a broad dark mask seen side on, where S09's is a pale whole head turned to the viewer, with a neck.
- `p3.jpg`: a working look in the modelling program (grey, no frame of the page), side room take 23, near the skeleton, beside a part of S11. Worst fault: his sleeves and trouser legs are smooth swollen cloth with no crease, where S11's clothes hang crumpled and in rags; the web's threads are thick bands.

Read as data, no answer sent: perform_builder 8:37 PM MT (`20971c70`: the whole take 39,466 ticks on its own tree, in no batch yet; my fours' take hash `03a35478` is of the take on `main`); look_builder 8:03 PM MT (`1c57ded2`, green by its own four); engine_builder 8:39 PM MT (ask 4 above).

Nothing here is called approved or finished; my rows read stand-in.
