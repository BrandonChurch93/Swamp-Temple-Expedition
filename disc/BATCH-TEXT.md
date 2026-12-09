# The door's disc: the batch text (a draft; written 1:56 AM MT, rewritten 2:08 AM MT and 2:16 AM MT, Dec 9, 2026)

Not offered. The split stands as it is at `043b15744` and is not cut anew (the lead's word of 2:13 AM MT, note n3406): at its turn it merges main in, the head the deputy sends, so that `043b15744` stays in the history with only merges of main after it; the merge's head, the red and the green runs once more on that hour's main, and the proof by rule C are written in then. Nothing of it lands before the lead's measure.

## What it is

The stone disc in the door's seat is drawn from the hands' built file under the hands' own part, in place of a flagged cylinder under the door's part. Two commits, four files, all in `src/scenes/gate`: `c86fd78e6` (the disc) and over it `043b15744` (the pose's case, `gate.test.ts` +32 -0 alone, by the lead's word of 2:00 AM MT). `git diff --numstat` of `043b15744` over main `84d4ced59`, MEASURED:

```
43 5 src/scenes/gate/draw.ts
63 4 src/scenes/gate/gate.test.ts
4 1 src/scenes/gate/models.test.ts
1 1 src/scenes/gate/stone.test.ts
```

## Every test change, one line each

The test diff is not adds only: lines 1 to 3 change a check, lines 4 and 5 change a comment, lines 6 to 9 add.

1. CHANGED CHECK, `gate.test.ts`, the part list (main's line 131): "nothing is drawn under a part id that is no row of the gate's list" now leaves out the one lent part. Added with it, five expects: the disc is handed back; its part is a row of the hands' own list of parts; it is the config's unit and file for the disc; every model under it is that unit and file, no stand-in, the file on disk; no stand-in is drawn under it.
2. CHANGED CHECK, `models.test.ts`, the dressing list (main's line 109): "the gate's models at each state are the dressing's and no more" now leaves out the disc's file; one comment line added over it. `gate.test.ts` holds that file's count, place, part and unit at every state.
3. CHANGED CHECK, `gate.test.ts`, the disc line (main's line 198): the disc is read from the drawn list, by the lent part or by the disc's file, where it was read as the things of the piece `disc`. Added with it, two expects: no thing of that piece at any state; each thing found is a model of that part, unit and file and no stand-in. The lines of its count and its place stand as they were.
4. CHANGED COMMENT, `gate.test.ts` (main's line 113): its words now say whose the disc is. No check in it.
5. CHANGED COMMENT, `stone.test.ts` (main's line 205): the same. No check in it.
6. ADDED CASE, `gate.test.ts`, by the lead's word of 1:32 AM MT (+10 -0): the disc is handed back from the config as the page carries it, cut to the keys the folders list; two expects.
7. ADDED CASE, `gate.test.ts`, by the lead's word of 2:00 AM MT (+32 -0, the second commit): the pose. At every state whose slot has the disc, the file's own points, each turned as the drawn model's pose turns it, are as wide as the layout's disc on both lines across and as thick on the door's line through; the face toward the inside is flat (one height over its middle) and the face toward the outside has more heights. Outside is read from the gate's own `insideM`. One expect; no axis of the file is named.
8. ADDED IMPORTS, `gate.test.ts`: six lines (`PUBLIC_DIR`; `discBuilt`; the three names of `src/build/page-cut.ts`; `turnedBy`; `pointsOf` and `readGlb`; `discSize`).
9. ADDED IMPORT, `models.test.ts`: one line (`discBuilt`).

## Red once (raw vitest output, on the branch `agent/scenes-far-proof`, folder `disc/`)

- `disc/red-page-main-draw.txt`: main's `draw.ts` laid in: 3 failed, 11 passed of 14; the added case red.
- `disc/red-page-156e5458-draw.txt`: the disc's first `draw.ts` (the page fault): 1 failed, 13 passed; the added case red and it alone.
- `disc/green-page-mend.txt`: the mend: 14 passed.
- `disc/red-pose-no-pose.txt`: the pose's case against the drawing without the pose (`draw.ts` with the quarter turn left out): 1 failed, 14 passed of 15; the pose's case red and it alone (across 0.4 by 0.1 m, through 0.4 m).
- `disc/red-pose-face-in.txt`: the quarter turn the other way, the carved face into the temple: 1 failed, 14 passed; the pose's case red and it alone (the sizes right, 46 heights on the face toward the inside).
- `disc/green-pose-mend.txt`: the mend: 15 passed. `disc/pose-diff-stat.txt`: `git diff --stat` and `--numstat` of the second commit with the diff itself: 32 added, 0 removed.

The first three are the whole raw of the page's case, the next three of the pose's case (each the whole output of one run of `gate.test.ts` alone). `disc/TEST-CASE.md` is the paper over them, no raw. The older list, every new expect red once on a broken copy (`disc/red-once.md`, `disc/red-once.json`: 12 copies), holds the red lines of each run and NOT the runs' raw output: the raw was not kept. If the lead wants it, the 12 runs are made again on the split's new head and their raw laid here.

## The two numbers (the lead's word of 12:23 AM MT; MEASURED by code, `disc/disc-numbers.json`)

- Size after its pose: 0.4 m by 0.4 m across (x, y) and 0.1 m through (z), at each of the 39 states with the disc (of 53); the cylinder: 0.4 m across, 0.1 m thick.
- The face that looks out: the file's carved face (+y: 24,415 points at 106 heights, y 0.0043 to 0.05 m; the other face is flat, 1,204 points at y -0.05 m) goes to +z at each of the 39 states. +z is out of the door toward the forecourt: the door's centre is at z -0.15, and the layout's camera of the gate stands at z 12.5 and looks at z 7.513.
- The pose is held now by the case of line 7 above (the lead's word of 2:00 AM MT). The lead: the pose itself is STATED until the rows' proof is in his hands.

## The judged rows named beforehand

Expected to change: NONE of the 22. May change: NONE. The reasons, row by row, stand in `disc/TEST-CASE.md`. A changed row = stop and write, with count and box.

## Over the record batch (a trial, MEASURED; not the head that lands)

The record batch changes `src/scenes/gate/gate.test.ts` line 33 and the gate's list of parts. On main `84d4ced59` with those two files as at `origin/agent/tools-record` `e13d5b16b`, the two commits' diff applies whole (`git apply --check`, rc 0), and the gate's folder is green: Test Files  4 passed (4); Tests  35 passed (35) (`disc/trial-record-plus-disc.txt`).

## Still owed before it is offered

At its turn, on the head the deputy sends: main merged into the split (merge, never rebase; no cherry-pick of it); the red and the green runs once more on that hour's main, raw at a path here; the proof by rule C on that head (rough tier, 22 rows, before and after, pixel hashes as a text list; a lossless film pair of `gate.test`; the ids pair); the lead's measure.
