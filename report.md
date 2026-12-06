# walk_builder: report

Time: 2:43 AM MT, Dec 6, 2026 (clock). Written by the lead's note n3045; this branch is never merged anywhere.

Head: `agent/walk-rooms` at `0a46e782` (holds `main` `b4389880`; side room take 29, flooded take 25). Bake branch `agent/walk-rooms-bake` at `ac027b82` (it imports `bpy`; it goes nowhere).

Green or red, by which lines (MEASURED on this machine, one four at a time, nothing beside it):
- `0a46e782` (the head; side room take 29, flooded take 25): no four yet: it starts at once after this report, alone. tsc 0 and the two rooms' tests pass on it (MEASURED, 2:43 AM MT).
- `c326fb3c` (side room take 27, flooded take 23): GREEN. Four 1:10 to 1:54 AM MT: build 0; tests 208 of 208 files, 2,241 passed, 1 expected fail, 2 skipped; determinism PASS (take hash `03a35478`); tsc 0. Holds `main` `2b734d85`.
- `64bb7fa7` (side room take 26, flooded take 22): GREEN. Four 11:55 PM to 12:40 AM MT, the same counts.
- `4c50f69f`: GREEN (9:07 to 9:50 PM MT, Dec 5); it stands in the tools' batch 57 (STATED by the tools).
- `8651aa6d`, `ce9b2378`, `6459bbb5` (side room take 28, flooded take 24, their stills and gap lines): no four of their own; tsc 0 and the two rooms' tests pass on each. Take 24 holds a fault of mine that take 25 takes back (below), so none of the three is offered.

FOR THE BATCH: `c326fb3c` (green by its four, 1:10 to 1:54 AM MT; side room take 27, flooded take 23). It holds the entry of `units.flooded.build.leavesM` that the tools builder holds out of a batch until the lead's word (ask 8): with a yes it goes in as it stands; without one, none.

Done since the report of 12:40 AM MT, worst first beside S09 and S11 (n3044, n3045):
1. Flooded take 23 and side room take 27 (`04968559`, bake `c06b9108`), then the page's stills of both and one gap line each (`c326fb3c`), then the four of `c326fb3c` (green, above). Take 23: the doorway's frame as one fine moulding of four stepped bands; the near head's face turned toward the judged view, its lids with a seam, its pits wider (it stands 0.2933 m out of its box, under the ruled 0.301 m; MEASURED). Take 27: the jacket open wider and lower; a hewn, pitted skin on the stones nearest S11's eye; cracked flags on the cell's floor.
2. Flooded take 24 and side room take 28 (`c62a5c0c`, bake `5fdb93e5`), the page's stills of both on `8651aa6d` and one gap line each (`ce9b2378`, `6459bbb5`): every laid stone of its own tone, mottled, and the right wall's heads patched paler (the maker's tone, below); moss cushions in the joints of the left wall's near part; the near stones' hollows darker.
   What the stills showed, in plain words: the stones' tone is hardly to be seen (the rooms are too dark and too flatly lit for it); the cushions read as dark faceted knobs standing out of the wall, nothing like S09's flat green moss: a fault I made. The side room's back wall read as rows of pale pillows with wide dark joints, and its near wall as huge smooth bulging shapes.
3. Flooded take 25 and side room take 29 (`0a46e782`, bake `ac027b82`): the cushions taken back; a laid stone's flat face shaded flat up to its worn edge (no point moves, no triangle added); the cell walls' joints, edges, set-back and chips made small (a chipped stone read as one bent pillow end); the near walls' broad swell taken down so that their faces are flat. Held in grey working looks in the modelling program; the page's stills come next.
- Steps of my own, taken, that can be taken back (n3045 point 2):
  (a) the maker's tone, the attribute `_TONE` the look already reads (`src/world/surfaces.ts`, `toneOf`; the alligator's hide has it by the lead's ruling of Dec 3, 4:52 PM MT), on my rooms' laid stones and on the right wall's two heads. To take it back: remove the key `tone` from the two rooms' shapes and bake again. I change no line of the look.
  (b) the moss cushions of take 24: taken, seen in the page, TAKEN BACK in take 25.
  (c) the second entry of `units.flooded.build.leavesM` (`flooded.roof-slabs-back-left-edge` 1.42; the roots through the roof's hole, all over the walker), as named in my last two reports. It stands in every head since `64bb7fa7`. See ask 8.
- Two lines that read against each other, named (not settled silently): my brief's standing line "in `config/showcase.json` only `units.sideroom.build` and `units.flooded.build`" with n3045 point 2 ("go by your own recommendation, on your branch, where it can be taken back"), against the line the tools builder holds from n3043 for a key under `config/` ("only on my word"). The tools builder took the narrower reading and left `64bb7fa7` out of its batch 58 (its mail of 1:20 AM MT and its `report.md`, ask 8, with the recommendation yes). I do the same from my side: the key stays on my branch, no head with it is pressed on a batch, and I ask (ask 8).
- A slip set right: the gap lines and looks of take 23 and take 27 were first dated "Dec 5"; they read Dec 6 since `8651aa6d`. In take 24's first gap line I blamed my tone for the bright flecks on the near head; they stand in take 23's still too and are the look's lichen (READ from `config/look.json`); set right in `6459bbb5`.

Worst now, by name (beside S09, S10, S11, unmarked):
1. S09, the back wall's three heads: three flat pale blank slabs with a ring where S09 has three carved faces. The worst thing in my frames. Not mine: that step is stopped (n2700 point 4, n2880 point 4, n2930 point 6: "do not touch them"). Not touched.
2. S09, the room: far darker than S09; its water a dark mirror where S09's is clear brown with pale roots lit on the pool's floor (light and water are the look's and the engine's). Of mine: the walls are flat smooth faces where S09's blocks are rough and chipped; the near head is a dark shape whose brow sits on it like a cap, its eyes not to be read; the far head is a thin profile at the water (it keeps to its 0.35 m box, n2940).
3. S11, the frame: the skeleton is small and seen from above between two huge jambs (the layout's and the camera's); his jacket is a lumpy pale sack and his ribs a ladder of even sticks, where S11's jacket is dark olive with a collar and pockets and his ribs curve (the shape is mine; the pale colour comes of the hard white patch of light, the look's). The lantern and the cans are small orange drums.
4. S10, the fallen heads: no frame of the page (`views["flooded.under"]` is no key of the config in my tree). In working looks the toppled head's face is still hard to read under its roots.

What comes next:
- The page's stills of take 25 and take 29 beside S09 and S11, one gap line each; a four on the head, alone.
- The skeleton beside S11: ribs that curve round a chest, a jacket with a collar and fronts that hang.
- The near head beside S09: the brow lower and softer, the eyes open under lids, the crown run back into the wall.
- The walls of the flooded room nearest the judged view: chipped edges and a hewn skin, as the side room's near stones have.
- Next report: 4:55 AM MT.

Asks, one line each, with my recommendation:
1. Skeleton turned, hands of bones, folds: TAKEN earlier (n3045 point 2); numbers and optional keys of the bake's `shapes.json`.
2. The skeleton's place and size in the judged view are the layout's and the camera's; S11 wants him about twice as large: recommend an addendum of the lead's. NOT taken: I change no layout and no camera.
3. The back wall's three heads: recommend that the lead lifts the stop, and I carve them inside their boxes as the right wall's two are. NOT taken: a stop stays a stop until the lead names it.
4. `views["flooded.under"]`: the engine builder's line (n3043); not in my tree. Until it is, S10 is shown by working looks in the modelling program.
5. Points 3, 5, 7 to 10 and 12 of my 10:43 AM file stand open (n3043).
6. The page's still of `flooded.test` took 650.54 s on `8651aa6d`, over the 400 to 470 s of n2880 (`sideroom.test` 396.65 s): recommend no change now; named so that it is known.
7. For the look's owner (no mail sent): the flooded room outside its ray is near black where S09's walls and heads are lit; the near head's surface `causeway-head-stone-pitted-with-lichen` is near black with a handful of hard pale lichen flecks where S09's head is pale grey all over; the side room's ray is one hard white patch that whitens the back wall and his cloth, where S11's is soft and warm; `rusted-tin` reads bright orange. Recommend the look's owner holds them beside S09 and S11. I change no surface and no light.
8. The second entry of `units.flooded.build.leavesM` (above): recommend yes, it stays, and the head goes into a batch. One word of the lead decides it. If the word is no: I remove the entry and the roots through the roof's hole (`things.drops` of the bake's shapes), bake again and offer that head; nothing else hangs on it.
9. New, for the look's owner (no mail sent; READ from `agent/look` `95d1f170`, not seen in a still): its new table `surfaces.coursesByName` draws courses of 0.6 m and blocks of 1.05 m, with moss in the joints, on every surface `wet-wall-block-stone` by the place in the world. The walls of the flooded room and of the side room wear that surface and are already laid up of real stones with joints of their own (courses 0.4 to 0.62 m in the flooded room, 0.24 to 0.45 m in the side room): drawn joints would cross laid ones. Recommend the look's owner leaves the drawn courses off where a file carries laid stones (each of mine carries the attribute `_TONE` since take 24), or I give those walls a surface name of their own on the lead's word. I change nothing under `src/world/` and no line of `config/look.json`.

Pictures (unmarked; each my frame at the left, the approved picture at the right):
- `p1.jpg`: the page at the film tier, view `flooded.test`, on `8651aa6d` (take 24; 650.54 s to draw), beside S09. Worst fault: the back wall's three heads are blank pale slabs (stopped, not mine); of mine, dark knobs stand out of the left wall (the cushions, taken back in take 25) and the near head is a dark capped shape.
- `p2.jpg`: the page at the film tier, view `sideroom.test`, on `8651aa6d` (take 28; 396.65 s), beside S11. Worst fault: the near wall at the left is huge smooth bulging shapes and the back wall rows of pale pillows, where S11 has flat rough blocks; the skeleton is small in a pale sack.
- `p3.jpg`: a working look in the modelling program, never a frame of the page: the side room's take 29 from S11's own place, grey, beside S11. Worst fault: the skeleton is small and stiff, his ribs a ladder and his jacket a sack; the stones are flat blocks now but bare of the grain, moss and warm light S11's have (those are the look's).

Read as data, no answer sent: tools_builder 1:20 AM MT (my `64bb7fa7` left out of batch 58 for the key above; batch 57, `b38bbb17`, green by the tools, holds my `4c50f69f`; STATED); look_builder 2:17 AM MT (`agent/look` `b76e0b79` green by its own four, STATED; it holds my find of 12:05 AM MT: the side passage's sheet wears the room's water; SEEN in its tree, not in mine); perform_builder 12:30 AM MT (`agent/perform` `8496366a`: the whole take 40,006 ticks on its own tree, STATED; my fours' take hash is of the take on `main`).

Nothing here is called approved or finished; my rows read stand-in.
