# walk_builder: report

Time: 6:52 PM MT, Dec 5, 2026 (clock). Written by the lead's note n3045; this branch is never merged anywhere.

Head: `agent/walk-rooms` at `01652ea8` (holds `main` `61df0350`; side room take 19, flooded take 15). Bake branch `agent/walk-rooms-bake` at `6ae12055` (it imports `bpy`; it goes nowhere).

Green or red, by which lines (MEASURED on this machine, one four at a time, nothing beside it):
- `f71eb6a0`: GREEN. Four 5:08 to 5:53 PM MT: build 0; tests 208 of 208 files, 2,241 passed, 1 expected fail, 2 skipped; determinism PASS; tsc 0. Holds `main` `d5881767`, side room take 18, flooded take 14.
- `dfc8f8b1`: GREEN. Four 4:08 to 4:52 PM MT, the same counts.
- `01652ea8`: its four runs since 6:18 PM MT (build 0 so far) and ends about 7:04 PM MT. NOT yet green. Before it: tsc 0; the rooms' tests 5 files, 52 passed. This line is rewritten when the four ends.
- `7c6461d0` (older, inside both green heads): build 0, determinism PASS, tsc 0; the test step exit 1 with no test failed (one worker exited; `src/walk/unread.test.ts` never reported; alone 6 passed). I read it as n3030 C reads a red by a time limit; C names a time limit only, so the lead may rule otherwise.

FOR THE BATCH: `f71eb6a0` (green). `01652ea8` is named on this line once its four is green.

Done since the last report (my mail of 3:09 PM MT), in the lead's order (n3043, ask 4), then worst first (n3044):
1. Skull: sockets with rims, a nose hole, two rows of teeth (side room take 17).
2. Open rib cage: 20 ribs, breastbone, backbone (take 17).
3. Toppled head: the face cut deeper, a band over its brow, inside its box (flooded take 13); knots on its roots (take 15).
4. Right wall's heads: nose, lips and mouth deeper, each turned toward the way in, each inside its box along the wall (take 14). The near one read as a hood; mended by a gentler lean, it stands out 0.189 m at most (was 0.2725 m) (take 15).
5. Skeleton: the chest turned 50 degrees toward the judged view, hands of bones (take 18); folds in the jacket (take 19; they do not show at the page's size).
6. Written and NOT yet baked, on the bake branch (nothing is baked beside a four): thin roots that hang down the right wall and the near left wall (flooded take 16); torn cloth at the skeleton's sleeves and trouser legs (side room take 20).
- My slip: one push (`c0fd75ce`, 5:08 PM MT) left before `main` `d5881767` was merged; mended at `f71eb6a0`.

Worst now, by name (beside S09, S10, S11, unmarked):
1. S09, the back wall's three heads: three flat pale blank slabs with a ring where S09 has three carved faces. The worst thing in my frames. Not mine: that step is stopped (n2700 point 4, n2880 point 4, n2930 point 6: "do not touch them"). Not touched.
2. S11, the skeleton, worst of what I may mend: small, high and far at the left on a pale bedroll, where S11 has him large, mid-frame, behind the journal. His clothes read as a smooth suit; no rag; the webs are a few threads.
3. S09, the room: far darker than S09; the right wall's heads are dark masses in shade (the near one a face now, the far one none at this distance); no roots on the walls; no roots lit under the water.
4. S10, the toppled head: a smooth long loaf on a pipe neck, a soft eye, roots in one sheaf, no moss, no weed. No frame of the page: `views["flooded.under"]` is no key of the config in my tree (`npm run still` with it exits 1).

What comes next:
- When the four of `01652ea8` ends: bake flooded take 16 and side room take 20, see them beside S09 and S11, tune, hand in.
- Then the skeleton: denser webs over him and the corner (dressing, n2930 point 5), a rag over his shoulder; then the toppled head's neck broken off rough and its roots spread; then moss relief and cracks on the right wall's heads.

Asks, one line each, with my recommendation:
1. Skeleton turned, hands of bones, folds (he stays at the left wall with his legs toward -z, n2700): recommend yes. TAKEN (n3045 point 2); it is numbers and optional keys of the bake's `shapes.json` and can be taken back.
2. The skeleton's place and size in the judged view are the layout's and the camera's; S11 wants him about twice as large: recommend an addendum of the lead's. NOT taken: I change no layout and no camera.
3. The back wall's three heads: recommend that the lead lifts the stop, and I carve them inside their boxes as the right wall's two are. NOT taken: n3045 point 2 reads "go by your own recommendation"; n2700 point 4 reads "the wall stays plain stone until my word" and n2880 point 4 "it is not yours until my word". I take the older, narrower line: a stop stays a stop until the lead names it.
4. `views["flooded.under"]`: the engine builder's line (n3043). Until it stands in my tree I show S10 by working looks in the modelling program.
5. Points 3, 5, 7 to 10 and 12 of my 10:43 AM file stand open (n3043).
6. The page's still of `flooded.test` took 642.67 s, over the 400 to 470 s of n2880 (`sideroom.test` 403.60 s): recommend no change now; I name it so that it is known.

Pictures (unmarked; each my frame at the left, the approved picture at the right):
- `p1.jpg`: the page at the film tier, view `sideroom.test`, on `8dc50039`, beside S11. Worst fault: the skeleton is small and far at the left and his clothes are a smooth suit.
- `p2.jpg`: the page at the film tier, view `flooded.test`, on `8dc50039`, beside S09. Worst fault: the back wall's three heads are blank pale slabs (stopped, not mine); of mine, the room is far too dark and the right heads are dark masses.
- `p3.jpg`: a working look in the modelling program, never a frame of the page: the skeleton near, beside S11. Worst fault: no rag and no web on him; the jacket is smooth between its folds.

Read as data: perform_builder 4:21, 6:06 and 6:42 PM MT (`c8486c75`: the whole take 39,200 ticks on its own tree, in no batch yet); look_builder 4:34, 5:28 and 6:24 PM MT (`daae3cba`).

Nothing here is called approved or finished; my rows read stand-in.
