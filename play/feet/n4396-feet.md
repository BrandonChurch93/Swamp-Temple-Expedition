# n4396 point 4: the crossing's feet (the hung moss ends at uneven heights)

No kit sentence bent, no test's proof changed. One new case with its own number (FEET_SPREAD 0.095, held in the test file, no config number). Nothing scored, nothing marked complete.

## Hand-in
- Branch `agent/scenes-near-level-feet`, head **f6c24552b8f1ef5be99c96b6784429bf898f9325** (the change is 0a2550167976f75bf9a80db2781951c88298fed4, cut from main 1dff1468c; main 7913246f1db215b079e4a1b4225a0048c141bd84 merged in, never rebased; parts/PARTS.json settled by `npm run parts` alone, which left the merged file unchanged; no row's state changed).
- Bake step on `agent/scenes-near-bake`, head 5845d1edc6c88c5a189f1a9319b62bd525f646e4: `pipeline/blender/boardwalk/uneven_feet.py` (no bpy) and `shapes.json` `unevenFeet`. The bake's folder stays under `out/work/near/bake/feet-174/`; the five files on the branch are its outputs byte for byte (sha256 read on both sides, MEASURED).
- Files against main 7913246f1 (lines added, removed):
  - ASSETS.md +1
  - parts/PARTS.json +20 −20 (by npm run parts)
  - pipeline/blender/boardwalk/RECIPE.md +1
  - public/models/boardwalk/crossing-trunk-behind-the-platform-left.glb (2,506,572 bytes, same size)
  - public/models/boardwalk/crossing-trunk-crossing-left-far.glb (1,278,760, same size)
  - public/models/boardwalk/crossing-trunk-crossing-left.glb (1,529,196 → 1,529,200)
  - public/models/boardwalk/crossing-trunk-crossing-right-1.glb (1,746,208, same size)
  - public/models/boardwalk/crossing-trunk-crossing-right-2.glb (1,740,384, same size)
  - public/models/boardwalk/crossing.models.json +1 −1
  - src/scenes/REPORT-near.md +11
  - src/scenes/crossing/models.test.ts +61 (the new case)
- New config numbers: none. The step's numbers live in the bake branch's shapes.json (`unevenFeet`: stretch 0.5 to 2.0, a wave along [1,0,0.35] every 2.3 m of ln 0.45, each place's own ln 0.4, no foot under 1.3 m, place 0.05 m).

## What a player gains
At the crossing the moss hanging from the left limb no longer ends along one level line: tresses hang to different lengths, place by place, as in S03.

## The measure, before and after (MEASURED, raw-feet-spread-before-after.log)
Feet of the hung moss seen through S03's camera; of the feet in each half of the frame, how far the middle half spread, in pixels of 1530 and as a share of the frame's height.
- Left half: 108.1 px (0.0707) before, 174.5 px (0.1140) after.
- Right half: 225.7 px (0.1475) before, 254.4 px (0.1663) after.
- Tresses 4,110 in six files; feet in the frame 1,950 before, 1,921 after.

## The case
`src/scenes/crossing/models.test.ts`: "ends the hung moss at uneven heights in the frame of the crossing's picture, and a copy whose tresses all end at one height is found". Red on main's files (0.07065 against 0.095; raw-feet-case-red-on-mains-files.log), green now. Its text is in feet-case.ts.txt.

## What I ran
- tsc: RC 0, 3 s.
- node tools/parts.mjs --check: RC 0.
- working build: RC 0, 5 s.
- the quick list whole (320 files, tests/tools ride in it): 320 files passed; 3,196 cases passed, 1 expected fail, 2 skipped; RC 0; 312 s. The crossing's models file is in the list (8 cases, 0.7 s). A slow case I read in the run: 46.8 s (the sound's), not mine.
- Least free during the gates: 1,354 MB.
- `tests/core/page.test.mjs`: the page loads the five trunk files, so it is named; not run (n4303: not asked of me). My machine can run it only with 985 MB or more free for the emulator's file; free now 1,446 MB.
- The still after: film tier, 2720 by 1530, crossing.test, RC 0, 1,110 s, least free 1,447 MB (still-feet-after.log). It was drawn on 0a2550167, before main 7913246f1 was merged in; the merge brings nothing of the crossing (batches 156 to 159: the escape's torrents, the flooded room's walls, the foam trail, the spider).

## The pair, unmarked, at phone size
- before beside S03: gap-before-crossing.test-beside-S03-phone-844.png (main at 8f8401fca)
- after beside S03: feet-after-crossing.test-beside-S03-phone-844.png
- before and after, the upper left of the frame: feet-before-and-after-left-cut-phone-844.png
- before and after, the upper right: feet-before-and-after-right-cut-phone-844.png
In ste-pairs they lie at `out/work/near/mends/` under the same names (and without `-phone-844` at full size).

## SEEN by me (not a score)
- Left: the tufts under the limb now end at different heights; the level line is gone.
- Lower, told plainly: one wide dark tress close before the camera, to the left of the limb's middle, is drawn out longer and reads as a dark slab heavier than before. Some tresses still end in a square cut (they did before too).
- Right: more ragged than before; square ends remain.

## What it does not mend
- A stretched tress wears its sheet drawn out (its picture is stretched with it; no new strands).
- The limb itself is as level as before.
- The square ends of single tresses.

## Told plainly
- At 1:11 to 1:13 AM I ran `tests/tools` whole by vitest with no rule-10 line. Three slow files that play the built page (determinism, preset, seq) failed 9 cases against a stale built site (the trial's); 904 cases passed. That is no finding about the feet. Free stayed at 1,487 MB or over. The quick list whole, above, is the true gate and is green.
- The feet's still was started at 1:15 AM, before the trial's take, because the feet were under way when n4396 came.
- Temp files of mine that stand and stay (nothing removed): /tmp/feet-second-run.glb, /tmp/canopy-172.glb, /tmp/canopy-173.glb, /tmp/canopy-main.glb, ste/out/work/near/bake/wall-trial-2/canopy-second-run.glb.
