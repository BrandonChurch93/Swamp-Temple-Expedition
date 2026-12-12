# n4385: the scan carried on to the heart, and how a person gets on from the stop at the near mooring post

Written 1:03 AM MT, Dec 12. Head scanned: agent/walk-spider-stand c7e82eedf (the mend's state.ts was read from the parked agent/walk-wall-end cb6349523 into a scratch file beside the head's own, the parked branch untouched; by my carried notes the two differ by the mend alone, STATED, not measured again in this turn; both scratch files were moved out of the tree after the run). Node only; nothing built; no still; nothing committed on any code branch. Every figure below is MEASURED by the two probes unless it says otherwise. The raw print of each probe lies beside this file: n4385-route-scan.txt and n4385-route-scan-2.txt; the probes themselves: n4385-route-scan-probe.ts.txt and n4385-route-scan-2-probe.ts.txt.

## How it was scanned

From the place of each preset (landing, boardwalk, crossing, causeway, gate, logrun, roots, flooded, sideroom, heart; the preset "landing" is the same place as "start"), 72 headings, 5 degrees apart, W held for 12 s at 60 ticks a second, hands still, no run. A walker "stands" when his feet have not moved for half a second of W. Each stand is sorted by code:
- a wall's end: one more second of W moves him 0.000 m as main has it and over 0.3 m with the parked mend;
- otherwise: what holds him is read from the solids within his body's reach (0.2 m and 0.03 m more) at his height and from the floor 0.1 m ahead of him; and from each such stand, how far he gets in half a second by turning (24 ways) and by stepping back.
Read at every sixth tick of every walk as well: whether a floor is under his feet, and whether his body stands more than 0.02 m inside a solid he did not start in.

## What it found

| preset | at a wall's end | stand otherwise | do not stand in 12 s | of those, set back |
|---|---|---|---|---|
| landing | 2 | 36 | 34 | 0 |
| boardwalk | 1 | 59 | 12 | 0 |
| crossing | 3 | 6 | 63 | 17 |
| causeway | 14 | 18 | 40 | 0 |
| gate | 2 | 54 | 16 | 0 |
| logrun | 0 | 28 | 44 | 29 |
| roots | 6 | 50 | 16 | 0 |
| flooded | 5 | 53 | 14 | 0 |
| sideroom | 19 | 34 | 19 | 0 |
| heart | 9 | 34 | 29 | 0 |
| all | 61 | 372 | 287 | 46 |

- The ends of walls: 61 stands of 720 walks, 59 of them after the landing's two, at 30 solids or pairs of solids. With the mend each goes on 0.309 m to 1.284 m in the next second. The places, by preset, are the lines "WALL END" of n4385-route-scan.txt (heading, feet, tick, the solid). The solids, with the count of stands at each: the jamb left of the camera with the side passage's north wall 9 (sideroom, heart); the deep pool's main part with the left wall's near part 8 (sideroom); the plinth of the near left head 4 and of the near right head 4 (causeway); the loose plank standing on end at the break 3 (crossing); the near mooring post 2 (landing); the jamb right of the camera with the side passage's south wall 2; the fallen fragment, near right 2 (heart); the entry walls of the hall of roots with its side walls 2 and 2; the entry walls of the flooded hall's stair mouth with the stair's side walls 2 and 2; the carved head on the right wall, near 2 (flooded, heart); and one each at the far centre dock post, the gate's two jambs, the crossing's four old posts, the causeway's two kerbs, the square pier right 2, the skeleton, the pier with roots near right, the left wall with the wall pier, each jamb of the side passage alone, the carved head on the back wall, and the back wall right of the far door.
- The other 372 stands: every one is held by a solid at his body, by the edge of his floor, or by both; none was found with nothing in his way. None holds him fast: from the worst of them he gets 0.350 m away in half a second by turning (in water; 0.650 m on dry ground) and 0.224 m by stepping back. They are a wall met square, a corner of two walls, the edge of a floor, and the things the table shuts the way with until an act (the vine curtain of the boardwalk, the thick vines of the causeway, the vines and the round door of the gate, the hanging roots, the kerb of the deep pool, the altar).
- No floor under the feet: 0 readings. A body inside a solid: 0 readings.
- The 46 set-backs are the two the kit has there: at the crossing 17, all "The crossing (the alligator; falling in off the path)", cause 0, by "a fall off the broken end" (first: heading 90, tick 264, put back to [0, -0.7, 40.6]); in the log run 29, all "The spiked logs", cause 1, by "Spiked log 1" (first: heading 0, tick 68, put back to [0, 0, -0.6]).

## The first fault of another kind

NONE FOUND by this scan. I name none, since I measured none: no stand with nothing in the way, no place that holds him fast, no walk through a solid, no walk off a floor, no set-back but the two the kit has.

One thing of another kind the scan showed, and I do not call it a fault, and it is not in my folders: from the heart's preset (machete in the hand, as the table has it) W alone, hands still and open, brings the table from heart.chamber to heart.altar at tick 300 and by the act heart.altar:cut:roots to heart.freed at tick 331, feet [0.000, -1.000, -45.627]: the roots round the idol go at the touch of the blade as he walks up, with no stroke. The code that takes it is report() of src/scenes/logrun/blockout.ts (lines 680 to 685: the tool's shape meets the thing's reach shape, taken once as it comes to meet), read by the heart through src/scenes/logrun/takes.ts. It is the same reading for every cut by a tool. Whether a touch is a cut is the lead's to read; I change nothing there.

What this scan cannot see: anything but W on a straight heading (no side step, no run, no hand); a way that opens only after an act (each preset stands as the table has it at its first state, so the gate's door is shut and the curtains hang); the escape; anything drawn (it reads the walk's numbers, no picture); headings between the 5 degree steps; walks longer than 12 s.

## Item 3: from the stop at the near mooring post

The stop: [3.514, -0.900, 64.579], tick 655, from "start" at heading 320; held by the post alone.
- Turning: 1 to 30 degrees either way and W for one second moves him 0.000 m to 0.002 m. The smallest turn that moves him again (over 0.05 m in a second): 41 degrees to the left (1.042 m in that second), 50 degrees to the right (0.319 m).
- Stepping back: S for one second takes him 1.131 m back, down into the boat, to [2.855, -1.100, 65.498]: it frees him. W again on the same heading for 3 s: he stands again at [3.820, -0.900, 64.686], 0.325 m from the first stop, at the post and the edge of the floor. So a step back and the same heading does not get him on.
- A side step: A (left) for one second, 1.105 m, then W on the same heading for 3 s: he is 4.132 m from the stop at [5.400, -0.700, 60.903], on the platform: that gets him on. D (right) for one second, 0.731 m, then W: he stands again 0.325 m from the stop.
- With the parked mend, W for 3 s from the stop: 3.289 m on, to [5.386, -0.700, 61.875].
