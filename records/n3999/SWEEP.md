# The sweep of headings at the round door's last gap, as it ran (the deputy's notes n3999, n4007)

For far: to read before and after at the same spots. By node, no page, no picture. Written by hands_builder, Dec 11, 2026.

## The script

`gap-cone-sweep.test.mjs.txt` in this folder (the same bytes as `zz-gap-cone.c4.mjs.txt`, the scratch as it ran in run c4; c1 to c3 ran earlier states of it, kept beside their runs). It is a scratch and stands in no list: lay it for the run two folders deep under the repo's root, as `tests/hands/zz-gap-cone.test.mjs` (its imports read `../../src/...`), run it, and move it out again; do not commit it.

It reads nothing but the sources and the systems as they stand in the tree, so on a branch with a mend the world named `as it stands` is the mended one. The set-up is that of `src/scenes/escape/gap.test.ts` (`stateAt`: the state in which the door follows the walker). The walker's move is forward, the rig's heading straight out through the door, his head turned about the upright by the heading. A heading is in degrees from straight out; plus is toward the door's side of the gap. A walk ends through (the table leaves that state), set back, "stands" (a whole second with his feet nowhere new) or "still moving" at the end of its seconds.

## The settings (read from the environment)

- `CONE_OUT`: the file every walk is written to as a row (tab-separated: world, line inside m, beside the gap's line m, x, z, heading, how, ticks, where it ended).
- `CONE_STEP_DEG`, `CONE_MOST_DEG`, `CONE_FROM_DEG` (optional; else minus the most): the headings.
- `CONE_LINES`: the lines of start places, in m inside the door's middle; `CONE_APART_M`: how far apart the places lie across the way, from 0.4 m on the jamb's side of the gap's line to 4 m on the door's side; a place counts where a body's middle may stand (and, with a side, where it lies on the temple's side of the side's line).
- `CONE_SECONDS`: how long a walk may take.
- `CONE_VARIANTS`: the worlds, separated by commas: `as it stands`; `without the side`; `the side and its mirror`; `number N` (the sources with `units.escape.build.gapSteerInM` N); `far F near B` (the side's box with its far end F m deeper than its near end and its near end B m nearer the gap's line).

## The commands as they ran (each from the repo's root, the scratch laid as above)

Run c1 (the answer's 1 and 2; 12:30:01 to 12:33:56 AM MT; rows in `cone-c1.tsv`):

    CONE_OUT=$PWD/out/work/c1.tsv CONE_STEP_DEG=5 CONE_MOST_DEG=90 CONE_APART_M=0.2 CONE_LINES=1.2,0.75,0.55 CONE_SECONDS=20 CONE_VARIANTS="as it stands,without the side,the side and its mirror" npx vitest run tests/hands/zz-gap-cone.test.mjs

Run c2 (the edge at 1 degree; `cone-c2.tsv`):

    CONE_OUT=$PWD/out/work/c2.tsv CONE_STEP_DEG=1 CONE_MOST_DEG=12 CONE_FROM_DEG=-3 CONE_APART_M=0.4 CONE_LINES=1.2,0.75,0.55 CONE_SECONDS=60 CONE_VARIANTS="as it stands,without the side" npx vitest run tests/hands/zz-gap-cone.test.mjs

Run c4 (another number; `cone-c4.tsv`):

    CONE_OUT=$PWD/out/work/c4.tsv CONE_STEP_DEG=5 CONE_MOST_DEG=90 CONE_APART_M=0.2 CONE_LINES=3,2,1.2,0.75,0.55 CONE_SECONDS=20 CONE_VARIANTS="number 3.1,number 1.6" npx vitest run tests/hands/zz-gap-cone.test.mjs

Run c3 (`far F near B`; `cone-c3.tsv`): as c4 with `CONE_APART_M=0.4 CONE_LINES=3,1.2,0.75,0.55 CONE_VARIANTS="far 0.35 near 0,far 1.5 near 0,far 3 near 0,far 3 near 0.025"`.

`cone.sh.txt` is the small runner I used (it lays the scratch, sets these, keeps the raw output, moves the scratch out); the lines `cone-c*.done.txt` hold each run's start, end, RC and settings.

## The places and the headings

- The gap's line is x -1.25 (the gap 0.5 m wide, the body 0.4 m); "beside" is across the way from that line, plus toward the door's side; "inside" is from the door's middle into the temple.
- c1, as it stands: 27 places: on the lines 1.2 m and 0.75 m inside, 0.2 to 2.2 m beside, every 0.2 m (11 each); on the line 0.55 m inside, 0.0 (the gap's own lane) to 0.8 m beside (5). Without the side: 35 places (the same, and the line 0.55 m out to 2.4 m beside). Headings -90 to 90, every 5 degrees (37): 999 and 1,295 walks.
- c2: the same lines, the places 0.4 m apart; headings -3 to 12, every degree (16); 60 s a walk.
- The spots to read first: the gap's own lane, 0.55 m inside, 0.00 m beside, headings +8 to +12 (he stood 0.04 to 0.05 m beside the line, 0.31 to 0.34 m inside: where the page's walker stood, feet -1.21, -0.46); and any place of the hall at +10 and over (he was slid to the far wall, about 2.33 m beside, 0.74 m inside).
- Every row of every walk is in the `.tsv` of its run; the summary lines (per place the headings through; in all; where he was not through) are in `cone-c*.raw.txt`.
