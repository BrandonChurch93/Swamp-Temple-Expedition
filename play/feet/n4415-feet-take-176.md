# The feet's one more take (the deputy's note n4415, point 2): take 176

Written Dec 12, 2026, 2:41 AM MT (clock). By scenes_near_builder. Nothing here is scored by me. No kit sentence bent, no test's proof changed.

## The head

`agent/scenes-near-level-feet` at `f0261cefb603442bada6e07e6d6b2847bd9c69d0` = `f6c24552b` + the merge of main `927cb45db57b86b549375a270a13b819ef56d738` (`35814502c`, merge, no rebase; `npm run parts` wrote PARTS.json unchanged) + take 176.

The step's script and numbers: `agent/scenes-near-bake` at `920247af4449501a8a76fcdb5b0cdf4f0f6185c3` (`pipeline/blender/boardwalk/uneven_feet.py`, `shapes.json` `unevenFeet.notLongerNearerM`).

## The slab, found by code (MEASURED)

`slab_find.py`, `slab_cap.py`: in take 174, 35 tresses of `crossing-trunk-crossing-left.glb` that hang 11.0 to 12.5 m before S03's camera (tops at world x -4.2 to -4.55, y 4.3 to 5.0, z 24.1 to 25.7, hung from over the frame's top edge) and 2 of `crossing-trunk-crossing-left-far.glb` at 6 m had been drawn out to end 380 to 493 px down the frame; on main they ended 250 to 353 px down. Near the camera a drawn-out tress is wide and dark: that is the slab.

## The mend

In the two named files a tress whose top lies nearer than 13 m to the view's camera is never made longer than it lay. No draw changes, so every other tress ends where take 174 ended it (the comb the gain is in hangs 16 to 20 m away).

MEASURED (`raw-feet176.log`):
- 56 tresses held (53 and 3). Tresses of the two files nearer than 13 m that are longer than on main: 0.
- Only the two files differ from take 174; the other four of the crossing's six have the same bytes. Two runs write the same bytes.
- The middle half of the feet in the left half of S03's frame spreads over 174.2 px (0.1138 of the height); take 174 174.5; main 108.1. Right half 254.4 px, as take 174. The case's floor is 0.095: green.
- In the stills (`raw-slab-luma.txt`), the box x 240 to 340, y 260 to 500 where the slab hung: mean luma main 115.5, take 174 91.6, take 176 126.4; share of pixels darker than 60: main 0.185, take 174 0.409, take 176 0.122.

## Files of this take against f6c24552b

`public/models/boardwalk/crossing-trunk-crossing-left.glb` (sha256 `0459f64b…`, 1,529,196 bytes as on main), `crossing-trunk-crossing-left-far.glb` (`0500956f…`, 1,278,760), `crossing.models.json` (two rows' sums), `parts/PARTS.json` (by `npm run parts` alone), `ASSETS.md` +1 line, `pipeline/blender/boardwalk/RECIPE.md` +1, `src/scenes/REPORT-near.md` +1, `src/scenes/crossing/models.test.ts` (one comment line: the measure with take 176; the case and its floor unchanged). No row's state changed. No new config number in `config/`; the one new number, 13.0 m, lives in the bake branch's `shapes.json`.

## What ran

- `npx tsc --noEmit -p .` RC 0; `node tools/parts.mjs --check` RC 0; `npx vitest run src/scenes/crossing src/scenes/landing src/scenes/boardwalk` 11 files, 82 passed, RC 0 (`raw-feet176-units.log`).
- The still: `feet-176-after-crossing.test.png`, film, 2720 by 1530, RC 0, 1,099 s, lowest free 1,248 MB (`still-feet-176-after.log`).
- The gates on f0261cefb (`gates-f0261cefb-raw-*.log`): tsc RC 0; parts --check RC 0; the working build RC 0; the quick list whole, 323 files, 3,215 passed, 1 expected fail, 2 skipped, RC 0, 311 s; lowest free 1,302 MB on the work disk, the memory disk 2,014 MB throughout. No file slower than before named by me: the list ran as long as the last (312 s).
- `tests/core/page.test.mjs`: the page loads these trunk files; not run here (not asked of me, n4303).

## The pairs (unmarked, phone size 844 px)

- `feet-176-before-and-after-left-cut-phone-844.png`: main (the still `gap-before-crossing.test.png`) beside take 176, the same left cut as before.
- `feet-174-and-176-left-cut-phone-844.png`: take 174 beside take 176, the same cut.
- `feet-176-after-crossing.test-beside-S03-phone-844.png`: the build beside S03.

SEEN by me in them, for the deputy's look: the near dark tress left of the limb's middle ends just under the limb, where main's ends; the slab down the cut is gone. The comb right of it ends at many heights as in take 174. Still there: the near tresses over the limb's root read as dark flat strips, as on main.

## Slips, told plainly

- `still-v.sh` (made last turn for the landing) passed its view to the echoed COMMAND line only: the still drawn 2:00 to 2:19 AM under the name `hang-before-landing.test` was `crossing.test` on main 7913246f1. Found by reading the processes. The picture is moved to its true name, `main-7913246f1-crossing.test.png` (it reads the same as the older before in the slab's box); `still-w.sh` is the mended script. 19 minutes of a heavy step lost; no landing still exists yet.
- That still was already running when n4415 came.
- My line of 2:05 AM said "work 1,400 MB" unread; the reading just after was 1,403.
- Two listings ran long on my screen.
