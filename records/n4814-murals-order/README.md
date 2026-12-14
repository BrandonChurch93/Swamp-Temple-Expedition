# n4814: the stand-in roots.murals.order, what was read and what was not drawn

By scenes_far_builder, Dec 13, 2026, 5:15 PM MT, on the deputy's note n4814. Nothing of main was changed; nothing was fetched, built or drawn for this note. Each line is labelled MEASURED, READ, STATED or UNKNOWN.

## Steps 1 and 2: NOT STARTED, and why

- MEASURED 5:08 PM MT: free 528 MB on the work disk (floor 500), 2,313 MB on the memory disk (floor 2,000); no job alive.
- MEASURED: a fresh worktree of main bd5306b0551f21230a57eeaf6c63a57edf274963 writes 1,570 MB (3,448 files, counted from GitHub's tree list). It cannot start.
- MEASURED: `npm run still` draws only where `dist/` was built from the tree's head (tools/still.mjs, tools/lib/site-head.mjs). A build in my scratch tree peaks 161 MB over its start, so it wants 661 MB free; a fetch of main adds up to 20 MB. It cannot start either. Short by about 155 MB.
- What could be moved, if the lead says so (I move and remove nothing): on the memory disk my trial bakes `/dev/shm/far-n4284` (885 MB) and `/dev/shm/far-n4291` (489 MB), both remade from `agent/scenes-far-bake`; on the work disk `out/work/wt-far2/out/work/test-hands-reading` (342 MB) and `out/work/wt-far2/dist` (343 MB, remade by `npm run build`).

## What the reading found about the two frames (it changes the task)

MEASURED by `probe.mts` (output: `probe.out.txt`), run by node on my scratch tree at 08ad19ae6, whose `src/scenes/roots`, `src/walk`, `world/` and `config/showcase.json` are the same as main 1b9ffa497; `src/scenes/roots/draw.ts`, `lit.test.ts`, `roots.test.ts`, `parts.json` and the view `roots.murals` of the config are the same at bd5306b05 (blob for blob, or key for key):

- The act that lights the murals is `roots.murals:light:murals`, from state `roots.murals` to itself.
- The view `roots.murals` is drawn in the state of the preset `setback.roots.cutWebs`, tick 0: state `roots.cutWebs`, the mark `lit` true, **no line of words drawn**; after 120 ticks with no inputs, the same. Since note n4271 the line is drawn in the state `roots.murals` alone (draw.ts, `litIn`), and a view's state has no inputs, so no tick of this view draws the line.
- So the still of the view IS the frame without the line of words, on main as it stands: no switch is needed for it, and no trial branch.
- A frame WITH the line is not a still of the view. It is a frame of a take in which the walker stands in state `roots.murals` with the lantern at the murals (`npm run still -- --take <take> --frame <n>`). The view's own note puts the stop at ticks 18620 to 18960 of the take of Dec 4; main's kept take now has 41,394 ticks (tools/kept-take.json at bd5306b05), the take file on my disk has 41,152 (made Dec 11 at 609b3e7): UNKNOWN whether mine still plays, and the frame's tick on today's take is UNKNOWN.
- The switch, in one line, for a trial that draws a take's frame without the words: in `src/scenes/roots/draw.ts`, line 119, `if (order) list.push(…)` becomes `if (false) list.push(…)`. On such a trial four cases of `lit.test.ts` go red, as they should.

## A still that exists (NOT the frame asked for; a stand-in for it, said plainly)

- `roots.murals-no-words-film-21a62235c.png`, 4,440,112 bytes, 2720 x 1530, film tier, with its record `roots.murals-no-words-film-21a62235c.json` (56,892 bytes). Drawn by me on Dec 12, 1:09 AM MT, by `npm run still -- --scene world --view roots.murals`, on commit 21a62235c8763cc695cb2460a641e257142f63b1 (clean; it is in main), the view in its own state. The record lists no stand-in and no words.
- What differs from the frame asked for: not bd5306b05, not a fresh worktree, film tier and not preview.
- MEASURED: of the 295 files of 21a62235c outside src/ and tests/ with "root" in their path, 291 are the same at bd5306b05, among them `public/models/roots/murals-on-the-right-wall.glb` and its rough copy; the 4 that changed are the Heart's `roots-round-the-idol` models. UNKNOWN: whether other changes of main since (engine, look, lights) move this frame.
- The built murals in it are take 61: ring signs in the order, counting dots, no letters and no numerals.

## Part 3: the approved picture that shows the murals

READ: `references/approved/Swamp Temple Expedition - SR1 07 Hall of Roots - 2720x1530.png`, key S07 of the config ("The hall of roots: the long vaulted hall with hanging roots, murals, light shafts and the webs across the far end"), 6,535,191 bytes, blob 6a96a358c2ac082162617b1bd5d728bd5e910ddf, the same at bd5306b05. The view `roots.murals` names it in `lookTargets` ("read for the look of the painted wall, not for the camera"); the cut list's row of S07 is "holds the lantern to the mural they covered". I did not open it for this note.

## Part 4: what taking the stand-in out would touch (nothing changed)

Code:
- `src/scenes/roots/draw.ts`: `orderPart` (27 to 31), `orderLine` (38 to 41), `orderWords` (51 to 82), `litIn` (91 to 97) and lines 118 and 119 of `drawing.draw`; the mark `lit` itself is the mechanism's and may stay.
- `src/scenes/roots/dressing.ts`: `muralPaint` stays (the bake's paint uses it); only its reader in draw.ts goes.

Tests (both in my folder; a change of what they prove is the lead's ruling):
- `src/scenes/roots/lit.test.ts`: imports `drawing, orderLine, orderPart`; of its cases, "the words", "the line floats as a message does", "goes down with the hall", "fails on a broken copy" (177), "has its row in the folder's parts.json" (190) and the three of note n4271 (207 to 232) prove the line; "the table" and the two of the mark do not.
- `src/scenes/roots/roots.test.ts`: line 20 imports `orderPart`, lines 171 and 172 push it into the unit's own parts.

The parts row:
- `src/scenes/roots/parts.json`, line 1067: id `roots.murals.order`, state stand-in, files `src/scenes/roots/draw.ts`.
- `parts/PARTS.json`: its copy, written by `npm run parts`; the register says of itself "Nothing is removed from it", so the row would stay with another state. Which state word: UNKNOWN, the lead's.

Text:
- `ASSETS.md` line 557 and `pipeline/blender/roots/RECIPE.md` line 102: one mention each.
- `kit/PROGRESS.md`, Decisions, Dec 11, 12:34 AM: the lead's.
- `config/showcase.json`: no key of the stand-in. The view's note (line 1173) and the subject's point "the murals show the order of the rings clearly enough to read" (line 1618) stay.

The cue list:
- READ: `cut/CUTLIST.json` (lines 490, 537, 582) and `cut/CUES.md` (101, 103, 113) speak of the murals, none of the line of words; `sound/cues.json`, `src/walk/cuetimes.ts`, `src/capture/cue-*` and `tools/lib` do not name the murals. No cue row is touched. Line 582 says the first ring is pulled "in the order read off the murals": that sentence leans on the built murals reading by themselves.

No other file of main 1b9ffa497 names the row or its code (git grep of `roots.murals.order`, `orderPart`, `orderLine`, `orderWords`: the eight files above).

## What I believe is worse, or unknown

- UNKNOWN: whether the built murals read by themselves. I am not a blind reader (I made them) and I do not score.
- Worse: the murals on main are take 61. Take 62, which was to make the signs larger and plainer, is half done on `agent/scenes-far-bake` cb507b4de and was never baked.
- Worse: the view shows the wall from 1.65 m, the first place the walk turns the walker to it. From there the signs are small in the frame; a blind reader given this one still reads the hardest case.
- The stand-in does not show in the view, so no still of the view has ever shown the line; the line's own look has only been tested by node.
