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

## As it stands (Dec 5, 2026, 3:48 AM MT; the limit is 5:40 AM MT by the lead's note n2930)

- Take 86 lies on `agent/scenes-near-logrun` `3a0ef8a6`: green (the four whole and alone, 12:50 to 1:21 AM MT, every line 0). Take 87 lies on `409f8d80`: green (the four whole and alone, 1:30 to 2:01 AM MT, every line 0). Take 88 (numbers only) lies on `66cfc620`: green (the four whole and alone, 2:10 to 2:41 AM MT, every line 0); the branch stays on that head. Take 89 (the stems wear the look's row `thick-hanging-vine-bark`; the shapes are take 88's) is RUN, 3:39 to 3:47 AM MT, on a scratch tree that is on no remote (`66cfc620` with `agent/look` `2535bb07` merged): its file and table lie on no branch. They go onto `agent/scenes-near-logrun` only when `main` holds the look's row (a name the look file lacks stops the scene); then the four.
- What the lead's notes ask of the vines (n2690 point 3, n2720 point 2): stems that hang in curves and at uneven spacing, thin and dark; a mass of leaves over the way that closes the top of the view; no straight pole across the frame; drawn only. So the stems stay thin: do not make them heavier.
- Seen in take 88 beside S04: few stems, loops of uneven width and depth, the heavy stems in wider curves; the stems still read red-brown, and the vines stand as one flat curtain in one plane where the picture's hang at many depths. Seen in take 89: the stems near black, no red-brown; one flat black with no lighter flank where the picture's are dark grey-brown; the flat curtain and the straight lower edge of the leaves as before.
- Open: the look's own row `thick-hanging-vine-bark` for the stems once `main` holds it (a name the look file lacks stops the scene; absent on `main` at 1:32 AM MT); the row of `src/scenes/causeway/parts.json` (what the vines hang from, how high) once `main` holds `agent/hero`'s head (not so at 1:32 AM MT); the vines' cut file (not before the lead's word).
- No solid of `world/layout.json` moves and none is added: the leaves and the limb are drawn only.
- Heads of `agent/scenes-near-logrun` that ran the four whole and green, oldest first: `be12023a`, `3a640ac2`, `7b587ed8`, `ca6a6fd4`, `3a0ef8a6` (take 86), `409f8d80` (take 87), `66cfc620` (take 88). Void by the machine, not green: `bab24098`, `475e990d` (take 85; the lead's note n2910).
- What a four must not have beside it on the machine: any bake, still, build, test, python or node. Reading files, git, and writing files outside its worktree ran beside the fours of `3a0ef8a6`, `409f8d80` and `66cfc620`, and all three ended green.
- After the vines, by the lead's note n2830 point 4: the plank and the pale roots of the crossing (`underWater` and `paleRoots` in `shapes.json`; their state is take 79: tops 0.036 and 0.030 m over the water, read deep at the waterline).
