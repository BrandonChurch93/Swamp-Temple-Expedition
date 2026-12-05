# How a take of the causeway's vines is run

Written Dec 5, 2026, 12:53 AM MT (clock), by scenes_near_builder, for whoever carries this folder on. Bake branch only: nothing here goes to `main`.

The files beside this one are copies of the working scripts as they ran on the builder's machine. They lay in a folder that git ignores (`out/work/near/scratch/`), so they would be lost with the machine. Their paths are that machine's; change them to yours.

## The steps

1. Change `pipeline/blender/boardwalk/shapes.json` (`wayVines`) and, where a number is not enough, `way_vines` in `build.py`. Say in a note of the take what was seen and what changes. Commit it here as WRITTEN, NOT RUN before it runs.
2. `shapes.sh <N>`: the boardwalk's bake with Blender 4.5.17 LTS, about 26 seconds, into a folder of the take; it prints which files differ from the ones laid.
3. `take_next.sh <N>`: parses the script and the numbers, runs step 2, lays `causeway-thick-vines-that-close-the-way.glb` and `causeway.models.json` into `public/models/boardwalk/` of the worktree of `agent/scenes-near-logrun`, runs `tests/scenes/causeway-vines.test.ts`, then step 4. Only the vines' file and its table are laid: never the bake's whole canopy.
4. `working_stills.sh <N>`: two stills at the film tier, the judged view `causeway.test` and the working view `units.boardwalk.build.workingViews["causeway.vines.up"]`, and each as a pair beside S04 with `pair.py` (two pictures side by side, a plain gap, no mark). For the stills only it copies the working view into `views` of the config and, while `src/scenes/causeway/draw.ts` does not draw the vines' file, lays the lines of `causeway-draw-lines.diff.txt`; both files are put back as they were. Nothing of that is committed.
5. Open both pairs. Write the line in `ASSETS.md` and the section in `src/scenes/REPORT-near.md` (time from the clock, take, this branch's commit, triangles, bytes, sha256, materials; seen, gaps, mend next). Commit, merge `origin/main`, push.
6. `four2.sh <worktree>`: the four (`npm run build`, `npm test`, `npx tsc --noEmit -p .`, `npm run determinism`), alone on the machine, about 30 minutes. A head is named green only after them.
7. The pairs and their plain lines are laid under `looks/` here.

## As it stands (Dec 5, 2026, 2:03 AM MT)

- Take 86 lies on `agent/scenes-near-logrun` `3a0ef8a6`: green (the four whole and alone, 12:50 to 1:21 AM MT, every line 0). Take 87 lies on `409f8d80`: green (the four whole and alone, 1:30 to 2:01 AM MT, every line 0). Take 88 is written here (numbers only); its bake began at 2:01 AM MT and its pictures are not seen when this is written.
- What the lead's notes ask of the vines (n2690 point 3, n2720 point 2): stems that hang in curves and at uneven spacing, thin and dark; a mass of leaves over the way that closes the top of the view; no straight pole across the frame; drawn only. So the stems stay thin: do not make them heavier.
- Seen in take 87 beside S04: fewer stems, the bows come down as loops; the loops are much alike, the band of leaves ends in a straight lower edge, and the stems still read red-brown.
- Open: loops of uneven width and depth, the leaves' undersides at uneven heights (take 88); the look's own row `thick-hanging-vine-bark` for the stems once `main` holds it (a name the look file lacks stops the scene; absent on `main` at 1:32 AM MT); the row of `src/scenes/causeway/parts.json` (what the vines hang from, how high) once `main` holds `agent/hero`'s head (not so at 1:32 AM MT); the vines' cut file (not before the lead's word).
- No solid of `world/layout.json` moves and none is added: the leaves and the limb are drawn only.
