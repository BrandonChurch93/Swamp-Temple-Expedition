# The flooded room's walls: a row of the room's own (notes n4328 and n4331, Dec 11, 2026)

Nothing here bends a kit sentence or changes what a test proves: additions only. Nothing is scored, marked or called
anything but a trial; the helper looks and scores. Branch `agent/look-flooded-walls`, from main
27ce076aac256070383bd6f2df939072be15b339, main merged in three times by a merge (never rebased): 285082067 (batch 150), 06aac2f4f (batch 152), 8f8401fca
(batch 154); head 6ea79dbb5a02451010febcc226282462a109d6aa, pushed.

## What the row is

The room's files name the shared wall stone `wet-wall-block-stone`, which the hall of roots, the gate and the hands
wear too. No shared row is changed. The unit `flooded` wears a row of its own in its place:

- `surfaces.wearByUnit.flooded.wet-wall-block-stone.wears` = `flooded-wall-stone`;
- `surfaces.byName.flooded-wall-stone`, a full copy of the shared row with two numbers changed;
- `surfaces.coursesByName.flooded-wall-stone`, a copy with six numbers changed;
- `surfaces.pitsByName.flooded-wall-stone`, a copy, no number changed;
- `surfaces.mossRunsByName.flooded-wall-stone`, a copy of the log run's row with one number changed (the shared wall
  stone has no row of moss runs).

Every changed number carries a LOG line in its note with the old and the new value.

| Number | Shared row | The room's row | What it does |
|---|---|---|---|
| colour | [0.22, 0.235, 0.24] | [0.19, 0.2, 0.2] | the stone where it is lightest: darker by 15 in 100 |
| moss01 | 0.3 | 0.48 | how readily moss takes it |
| jointM | 0.025 | 0.04 | how far the dark of a drawn joint reaches |
| jointMoss | 0.6 | 0.45 | what a joint's middle adds to the moss (lower, because moss01 is higher: the joints are not to read as green lines) |
| wearM | 0.09 | 0.14 | how far from a joint a block's edge is worn round |
| wearDeepM | 0.03 | 0.06 | how deep the worn edge falls away |
| wearDark01 | 0.6 | 0.7 | how much darker the block is at the joint (0.7 is the most a standing test allows) |
| stain01 | 0.6 | 0.75 | how much the stains that run down the wall darken a face (0.8 is the most a standing test allows) |
| run01 | none (log run: 0.5) | 0.35 | what a run of moss adds to the moss's field; runAcrossM 0.03 and runDownM 0.8 as the log run has them |

## What the numbers reach and what they do not (MEASURED by reading the files and the shader)

The room's 31 files hold 42 pieces of this stone. 30 of them carry the maker's tone by point (`_TONE`): their stones
are laid by the maker, and the shader draws no courses over laid stones (src/world/surfaces.ts, drawnCourseM). So on
those 30 pieces jointM, jointMoss, wearM, wearDeepM and wearDark01 do nothing: the joints there are far's shape and
far's tone. On them the row's colour, moss01, stain01 and the runs of moss act. On the 12 pieces without the tone all
numbers act.

What stands, not mended here:

1. Blocks of unlike sizes: code, mine. The drawn courses are one height (courseM) and one length (blockM) a row.
2. The depth of the joints as shape, and where moss and wet lie by point (the mask's colours): far's bake.
3. Moss low down: the pull of the water's nearness on moss is the look's shared number (mossLow 0.25 up to 1.0 m),
   not changed; the row's moss01 lifts moss everywhere alike, so the low band gains only as much as the rest.
   The moss's colour is the look's shared one too, and it is dark: under the lantern it reads as dark olive.
4. Streaks from the joints: the stains run down the wall by a field of their own, free of the joints (code, mine).
5. The lit room is warm: the lantern's light. With a stone colour pushed warm (trial 3 below) the wall read brown.

## The trials (MEASURED; the box is the left wall's stone left of the door)

The box, as shares of the frame: ours x 0.055 to 0.13, y 0.12 to 0.57 (the hung roots cover the wall left of it);
S09 x 0 to 0.10, y 0.12 to 0.62. The mean of the 8-bit values as stored, by out/work/flooded/mean.py.

| Picture | Tier | Numbers | Mean of the box | What I saw (no score) |
|---|---|---|---|---|
| S09 | | | [57, 53, 45] | |
| before, main 27ce076aa | film | the shared row | [69, 63, 50] | grey blocks with soft blotches |
| trial 2 | preview | colour [0.17, 0.165, 0.14], moss01 0.55, stain01 0.9, stainM [0.16, 2.0], run01 0.5 | [26, 21, 13] | far too dark; upright stripes everywhere, as planks |
| trial 3 | preview | colour [0.2, 0.19, 0.16], moss01 0.42, stain01 0.75, run01 0.35 | [62, 52, 36] | streaks read, joints read on the right wall; the stone too brown |
| after, commit 8cc8c51d1 | film | the table above | [60, 54, 42] | the stone darker and less blotched; joints read more on the back wall; dark streaks run down the back and right walls; a little moss low on the right wall; the left wall still a plain grey beside S09's mossed blocks |

Trial 2's stain01 0.9 and the first head's wearDark01 0.75 stood over bounds that tests/world/surfaces.test.ts sets
for every row of courses (0.8 and 0.7); the test failed on the second, the number was mended (commit 8cc8c51d1) and
the film still that was drawing was stopped and drawn anew on the mended head.

## The pair

Each side 933 by 525, the gap 12, nothing drawn on either; made by out/work/flooded/phone-pair.py, the sizes read
by code. The pictures stay on my machine (none is in git):

- before: `/home/user/workspace/Swamp-Temple-Expedition/out/work/flooded/flooded-test.before-beside-S09.png`,
  1878 by 525, 1,506,828 bytes; the still's sha256 39c7975c78b2b976ebefd18adeb204fd49ab89cb037952095a811159bdd7481e.
- after: `/home/user/workspace/Swamp-Temple-Expedition/out/work/flooded/flooded-test.after-beside-S09.png`,
  1878 by 525, 1,499,671 bytes; the still's sha256 2c11d37911d71b226e73f814047812d013107df533d0421b773c31bd74f93cfa.

The mean of the left wall's stone (the box above), as stored: before [69, 63, 50], after [60, 54, 42],
S09 [57, 53, 45]. Nearer by the mean; ours is a little warmer than S09's (blue 42 against 45, red 60 against 57).

Told plainly, a second box, the right wall's upper stone (x 0.88 to 0.99, y 0.05 to 0.28 of each frame):
S09 [72, 68, 56], before [37, 32, 23], after [32, 29, 19]. There the room stood at half of S09's brightness before
and the darker row takes it further. That is light, not stone: S09's right wall is lit by what the shaft throws back.
The room's light is not in this order and is not touched.

The after still was drawn from commit 8cc8c51d1. The two merges of main after it (06aac2f4f, 8f8401fca) brought
water.foamFootM 1.6 to 0.15, the hall of roots' murals, hands' fingers and test cases; no line of the room's rows,
of the shader or of the room's files, so the still stands for the head's walls. STATED, not drawn anew.

## Files

- `config/look.json`: lines added only (the room's rows); no line that stood is changed or removed.
- `tests/world/flooded-walls.test.ts`: new, 3 cases. No test file that stood is touched.

## What was run (MEASURED; raws in the folder flooded-walls/ of this branch)

At the head 6ea79dbb5 (main 8f8401fca merged in), 0 lines of git status:

| Run | RC | Count | Seconds | Raw |
|---|---|---|---|---|
| npx tsc --noEmit -p . | 0 | | 8 | tsc-7.log |
| node tools/parts.mjs --check | 0 | 2 stand-in, 344 built, 0 fallback, 2 ended | | parts-5.log |
| the 41 files of tests/world, one by one | 0 each | 404 passed, 0 failed, 0 skipped | 189 | cases-walls-head-6ea79dbb5/ |

Slowest files: lamp-follow 22 s, roofed-waters 13, risen-water 13, inside 9. The runs were made while the film
still drew, so the seconds are high.

Earlier heads: 6688d57fb 404 passed in 193 s (cases-walls-head-6688d57fb/, tsc-6.log, parts-4.log); 8cc8c51d1 403
passed; 7dbeda801 two files failed (the new test's own darker line and surfaces.test.ts on wearDark01 0.75), mended
by commit 8cc8c51d1: wearDark01 0.7, and the new test's line set to what the row holds (0.9 of the shared colour's
sum). No standing test line was changed.

Stills (tools/still.mjs, view flooded.test, tier film, 2720 by 1530): before 1,791 s, after 1,879 s; builds 49 s
each. Least free space on the work disk in these steps: 1,465 MB; the memory disk 2,965 MB throughout
(summary.txt, written before each heavy step).
