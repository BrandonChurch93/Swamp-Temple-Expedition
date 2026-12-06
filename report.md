# walk_builder: report

Time: 11:27 PM MT, Dec 5, 2026 (clock). Written by the lead's note n3045; this branch is never merged anywhere.

Head: `agent/walk-rooms` at `cf920d59` (holds `main` `df66cb62`; side room take 25, flooded take 21). Bake branch `agent/walk-rooms-bake` at `3875d33c` (it imports `bpy`; it goes nowhere).

Green or red, by which lines (MEASURED on this machine, one four at a time, nothing beside it):
- `4c50f69f`: GREEN. Four 9:07 to 9:50 PM MT: build 0; tests 208 of 208 files, 2,241 passed, 1 expected fail, 2 skipped; determinism PASS (take hash `03a35478`); tsc 0. Holds `main` `93297527`, side room take 23, flooded take 19.
- `cf920d59` (the head; side room take 25, flooded take 21): RED in its run by two lines, both green alone. Four 10:21 to 11:02 PM MT: build 0; tests 206 of 208 files, 2,192 passed, 1 failed, 1 expected fail, 2 skipped; determinism PASS (take hash `03a35478`); tsc 0. The two lines: (a) `tests/core/page.test.mjs`, the test of the site as it ships opened with no parameters: a wait of 182 s on the page ran out (a time limit); (b) the worker of `src/perform/whole.test.ts` exited before its 48 tests ran (`Worker exited unexpectedly`: no time limit by the letter). Run alone, one after the other, 11:03 to 11:20 PM MT: `src/perform/whole.test.ts` 48 of 48, `tests/core/page.test.mjs` 66 of 66. By n3040 (`red by a time limit alone, green alone, is green`) line (a) is green; line (b) I name and do not call green by myself. Neither file is mine; my own commits since `4c50f69f` change only made files, looks, the two recipes and `ASSETS.md` (MEASURED from git), and `main` `df66cb62` came in.
- `cf65aaef`, `300278cb`, `43992f2b`, `2f4e91e2` (between them): no four of their own; tsc 0 and the two rooms' tests pass on each hand-in.
- `658c58b9`, `01652ea8` and older: GREEN, as the report of 8:54 PM MT has them.

FOR THE BATCH: 4c50f69f (a clean four). `cf920d59` is newer and green but for the two lines above, both green alone: the lead's choice.

Done since the report of 8:54 PM MT, worst first beside S09, S10 and S11 (n3044, n3045):
1. The four of `4c50f69f`: green (above). The page's stills of takes 19 and 23 beside S09 and S11, one gap line each in the rooms' `RECIPE.md`.
2. Side room take 24 (`cf65aaef`): sharp creases round the skeleton's sleeves and trouser legs.
3. Flooded take 20: baked, and RED at its hand-in by the room's own test (`src/scenes/flooded/made.test.ts`: the near head's new neck stood half behind the wall's face, out of its thing's box at 1.6 m over the floor, under the 2.05 m that `leavesOverEyeM` asks). Taken back at once, never pushed. Mended in the bake (`keepIn`: what of the neck would lie behind the wall's face is laid flat on that face).
4. Flooded take 21 (`300278cb`; it holds take 20's changes): the right wall's two heads narrower and turned farther toward the judged view, the near one shorter in its box on a neck; the hanging roots longer and in the look's `hanging-root-curtain` in the place of the pale root bark. The room's test is green.
5. Side room take 25 (`43992f2b`): the stone close jointed and sharper edged with a fine grain in the full set; the lantern with a frame (two side tubes and a fallen handle); the hat in the look's khaki cloth; his sleeves and trouser legs limp, flatter where they lie, the folds calmer.
6. The page's stills of both on `2f4e91e2` (film tier; `flooded.test` 641.43 s, `sideroom.test` 392.20 s), each beside its picture, one gap line each in the rooms' `RECIPE.md` (`cf920d59`).
7. The four of `cf920d59` and the two files run alone after it (above).
8. Written on the bake branch while the four ran, baked since 11:21 PM MT and under tuning in working looks, in no file of `agent/walk-rooms` (`43894003` to `3875d33c`): flooded take 22 (the right wall's near head broader and rounder on a shorter, thicker neck, its features cut deeper; the far head rounder; the pitted head's pits larger; tufts of water weed on the pool's floor round the two fallen heads, inside their boxes; roots hanging free through the roof's hole at the back left, as S09 has them) and side room take 26 (his sleeves and trouser legs wider and limper).
- Two lines that read against each other, both named: my recipe's take 11 (`the hat in the look's dark leather`, my own choice then) and the look's note on `khaki-cloth` (`the explorer's jacket and trousers, the hat and the bedroll`). I took the look's line: the look owns the surfaces, and S11's hat is of his jacket's cloth.
- My slips: (a) a compiled file (`__pycache__`) on the bake branch in `94b0db8e`, taken out in `12d92987`; (b) a word the build does not use (the second of the three that the rule on words names; I wrote it for a limb that lies along the ground) in one line of the side room's recipe at `43992f2b` and in three notes of the bake: reworded in `2f4e91e2` and bake `277c97fe`, no number changed.

Worst now, by name (beside S09, S10, S11, unmarked):
1. S09, the back wall's three heads: three flat pale blank slabs with a ring where S09 has three carved faces. The worst thing in my frames. Not mine: that step is stopped (n2700 point 4, n2880 point 4, n2930 point 6: "do not touch them"). Not touched.
2. S09, the room: far darker than S09. The right wall's near head now stands as a head on a neck, but in the page's frame it is a dark shape in shadow with no feature to be read, where S09's is pale and lit (the light is the look's). In the working look its face is long, narrow and flat on a long thin neck, where S09's is a broad round head on a short thick neck: mine to mend, and next.
3. S11, the frame: the skeleton is small, high and far at the left between two huge dark jambs (the layout's and the camera's). The stone is now flat close-set blocks but pale, clean and under a hard white light (colour and light are the look's); his jacket is a pale tight suit where S11's hangs open; the lantern and the cans are bright orange drums (the look's rusted tin).
4. S10, the toppled head: from S10's own place it lies low at the frame's left edge under a tangle of thick roots, its face not to be read; the pool's ring head stands at the right with its face under the frame's lower edge. No frame of the page: `views["flooded.under"]` is no key of the config in my tree.

What comes next:
- A four on the next head (flooded take 22, side room take 26), alone; if it is green, that head is offered.
- Flooded take 22 and side room take 26 (point 7 above): baked, held beside S09, S10 and S11 in working looks, tuned, handed in, then the page's stills.
- A step of my own that can be taken back, named here before I take it (n3045 point 2): the roots through the roof's hole hang out of their slab's box (`Roof slabs, back left edge`), all of them above the walker's height. Handing them in needs a second entry in `units.flooded.build.leavesM` of `config/showcase.json`, my room's `build` key, as measured; the first entry was the lead's ruling for the near head (n2750 ruling 2, n2930 point 3). No solid, no way and no tick changes; `world/layout.json` is not edited. If the room's test does not pass cleanly with it, the roots stay out.
- The toppled head from S10's own place: fewer and thinner roots over the face.
- Side room: the jacket open off the shoulders, the skull's surface.
- Next report: 12:55 AM MT.

Asks, one line each, with my recommendation:
1. Skeleton turned, hands of bones, folds (he stays at the left wall with his legs toward -z, n2700): recommend yes. TAKEN (n3045 point 2); it is numbers and optional keys of the bake's `shapes.json` and can be taken back.
2. The skeleton's place and size in the judged view are the layout's and the camera's; S11 wants him about twice as large: recommend an addendum of the lead's. NOT taken: I change no layout and no camera.
3. The back wall's three heads: recommend that the lead lifts the stop, and I carve them inside their boxes as the right wall's two are. NOT taken: n3045 point 2 reads "go by your own recommendation"; n2700 point 4 reads "the wall stays plain stone until my word" and n2880 point 4 "it is not yours until my word". I take the older, narrower line: a stop stays a stop until the lead names it.
4. `views["flooded.under"]`: the engine builder's line (n3043). It is not on `main` `df66cb62` (MEASURED: the config's views with my rooms are `flooded.test` and `sideroom.test`); the engine builder's mail of 8:39 PM MT says it stands on `agent/core-state` and in the batches (STATED). Until it stands in my tree I show S10 by working looks in the modelling program.
5. Points 3, 5, 7 to 10 and 12 of my 10:43 AM file stand open (n3043).
6. The page's still of `flooded.test` took 641.43 s on `2f4e91e2`, over the 400 to 470 s of n2880 (`sideroom.test` 392.20 s): recommend no change now; I name it so that it is known.
7. New, for the look's owner (no mail sent): in the page's frames the flooded room outside its ray is near black where S09's walls and heads are lit, and the side room's `rusted-tin` reads bright orange where S11's lantern and cans are dark rust. Recommend the look's owner holds both beside S09 and S11. I change no surface and no light.

Pictures (unmarked; each my frame at the left, the approved picture at the right):
- `p1.jpg`: the page at the film tier, view `sideroom.test`, on `2f4e91e2` (take 25), beside S11. Worst fault: the skeleton is small and far at the left between two dark jambs; the stone behind him is pale and clean under a hard white light.
- `p2.jpg`: the page at the film tier, view `flooded.test`, on `2f4e91e2` (take 21; 641.43 s to draw), beside S09. Worst fault: the back wall's three heads are blank pale slabs (stopped, not mine); of mine, the right wall's near head is a dark shape with no feature to be read.
- `p3.jpg`: a working look in the modelling program, never a frame of the page: the right wall's two heads of flooded take 21, grey, beside a part of S09. Worst fault: the near head is long, narrow and flat faced on a long thin neck where S09's is a broad round head on a short thick neck; the far one is a thin face in profile.

Read as data, no answer sent: perform_builder 8:37 PM and 10:04 PM MT (`agent/perform` `2a11ffe8`: the whole take 39,644 ticks on its own tree, STATED; my fours' take hash `03a35478` is of the take on `main`); look_builder 8:03 PM, 9:10 PM and 10:34 PM MT (`agent/look` `68864b8d`, green by its own four, STATED; where the escape's water has risen over a room's floor the room wears the look's water); engine_builder 8:39 PM MT (ask 4 above).

Nothing here is called approved or finished; my rows read stand-in.
