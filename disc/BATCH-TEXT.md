# The door's disc: the batch text (a draft; written 1:56 AM MT, Dec 9, 2026)

Not offered. The split is cut anew, by one cherry-pick, over the head the deputy sends after the record batch (note n3397); its head and the proof by rule C are written in then. Nothing of it lands before the lead's measure.

## What it is

The stone disc in the door's seat is drawn from the hands' built file under the hands' own part, in place of a flagged cylinder under the door's part. One commit, four files, all in `src/scenes/gate` (`git diff --numstat` of `c86fd78e6` over main `84d4ced59`, MEASURED):

```
43 5 src/scenes/gate/draw.ts
31 4 src/scenes/gate/gate.test.ts
4 1 src/scenes/gate/models.test.ts
1 1 src/scenes/gate/stone.test.ts
```

## The test diff is not adds only: the changed checks, one line each

1. `gate.test.ts`, the part list (main's line 131): "nothing is drawn under a part id that is no row of the gate's list" now leaves out the one lent part; the added lines hold that part to a row of the hands' own list of parts, to the config's unit and file for the disc, to the built file on disk, and to no stand-in under it at any state.
2. `models.test.ts`, the dressing list (main's line 109): "the gate's models at each state are the dressing's and no more" now leaves out the disc's file; `gate.test.ts` holds that file's count, place, part and unit at every state.
3. `gate.test.ts`, the disc line (main's line 198): the disc is now read from the drawn list, by the lent part or by the disc's file, where it was read as the things of the piece `disc`; added with it: no thing of that piece at any state, and each thing found is a model of that part, unit and file and no stand-in. The lines of its count and its place stand as they were.

Two more removed lines are comments (`gate.test.ts` main's line 113, `stone.test.ts` main's line 205): their words now say whose the disc is; no check in them. One case is added whole by the lead's word of 1:32 AM MT (+10 -0): the disc is handed back from the config as the page carries it.

## Red once (raw vitest output, on the branch `agent/scenes-far-proof`, folder `disc/`)

- `disc/red-page-main-draw.txt`: main's `draw.ts` laid in: 3 failed, 11 passed of 14; the added case red.
- `disc/red-page-156e5458-draw.txt`: the disc's first `draw.ts` (the page fault): 1 failed, 13 passed; the added case red and it alone.
- `disc/green-page-mend.txt`: the mend: 14 passed.

These three are the whole raw of the added case (each the whole output of one run). `disc/TEST-CASE.md` is the paper over them, no raw. The older list, every new expect red once on a broken copy (`disc/red-once.md`, `disc/red-once.json`: 12 copies), holds the red lines of each run and NOT the runs' raw output: the raw was not kept. If the lead wants it, the 12 runs are made again on the split's new head and their raw laid here.

## The two numbers (the lead's word of 12:23 AM MT; MEASURED by code, `disc/disc-numbers.json`)

- Size after its pose: 0.4 m by 0.4 m across (x, y) and 0.1 m through (z), at each of the 39 states with the disc (of 53); the cylinder: 0.4 m across, 0.1 m thick.
- The face that looks out: the file's carved face (+y: 24,415 points at 106 heights, y 0.0043 to 0.05 m; the other face is flat, 1,204 points at y -0.05 m) goes to +z at each of the 39 states. +z is out of the door toward the forecourt: the door's centre is at z -0.15, and the layout's camera of the gate stands at z 12.5 and looks at z 7.513.
- No test line holds the pose (the lead's words). ASK, one line: one added expect that holds it (the file's +y goes to +z at every state with the disc); my recommendation: yes, as lines added only, on his word.

## The judged rows named beforehand

Expected to change: NONE of the 22. May change: NONE. The reasons, row by row, stand in `disc/TEST-CASE.md`. A changed row = stop and write, with count and box.

## Over the record batch (a trial, MEASURED; not the head that lands)

The record batch changes `src/scenes/gate/gate.test.ts` line 33 and the gate's list of parts. On main `84d4ced59` with those two files as at `origin/agent/tools-record` `e13d5b16b`, the disc's own diff applies whole (`git apply --check`, rc 0), and the gate's folder is green: Test Files  4 passed (4); Tests  34 passed (34) (`disc/trial-record-plus-disc.txt`).

## Still owed before it is offered

The split cut anew over the head the deputy sends, with the commit's own diff shown the same by git; the proof by rule C on that head (rough tier, 22 rows, before and after, pixel hashes as a text list; a lossless film pair of `gate.test`; the ids pair); the lead's measure.
