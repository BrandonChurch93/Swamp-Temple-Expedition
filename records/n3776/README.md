# Note n3776, tasks 1 and 2: the stand-in rows of the flooded room and the side passage, and the escape, by node

By far (`scenes_far_builder`). MEASURED, all of it, in one run of a scratch node case on main `45ff3d7122d8f5cf32d1cc6fbf56af880d97374a` (branch `agent/scenes-far-play`, no file changed). The walker is moved by the walk's own `stepState`; the scene is what the folders' own drawings hand over (`drawEach`, `src/capture/world.ts`). No picture, no page.

## The run

```
WHO: far (the agent scenes_far_builder), on host space-sandbox, 4 cores
HEAD: 45ff3d7122d8f5cf32d1cc6fbf56af880d97374a on agent/scenes-far-play (origin/main: 45ff3d7122d8f5cf32d1cc6fbf56af880d97374a)
COMMAND: N3776_OUT=/home/user/workspace/ste/out/work/n3776 npx vitest run tests/zz-n3776-far.test.ts --maxWorkers=1 < /dev/null > /home/user/workspace/ste/out/work/n3776/run1.raw.log 2>&1
processes of earlier starts alive (pgrep count): 0
free before: 1389 MB; the need stated: under 50 MB
tracked files changed before: 0
START: 5:40:38 PM MT, Dec 10, 2026
RC: 0
END: 5:41:44 PM MT, Dec 10, 2026
free after: 1389 MB
tracked files changed after: 0; git status --short after: ?? node_modules
```
1 test passed. The log: `run1.raw.log`; the case as it ran: `zz-n3776-far.test.ts.txt`; its own lines: `lines.txt`.

## Task 1: one line per row (10 rows: 7 of the flooded room, 3 of the side passage)

- `flooded.wading-ledge-landing-at-the-foot-of-the-stair` (layout kind floor): in the scene: yes, as its made file, which is on disk, with the stand-in flag. Floor: a floor of the walk; the performer stood on it 1167 ticks in his take; walked at its middle: reached, feet at y -2.200 (its top by the layout: -2.200).
- `flooded.sunken-head-pitted-on-its-side` (layout kind statue): in the scene: yes, as its made file, which is on disk, with the stand-in flag. Floor: no floor (a solid of the walk): it lies in the deep pool, which the layout keeps the walker out of; walked at it, he is held 0.736 m from its edge, on "Wading ledge: landing at the foot of the stair".
- `flooded.sunken-plank` (layout kind prop): in the scene: yes, as its made file, which is on disk, with the stand-in flag. Floor: no floor (a solid of the walk): it lies in the deep pool, which the layout keeps the walker out of; walked at it, he is held 0.546 m from its edge, on "Wading ledge: along the right wall".
- `flooded.pale-roots-on-the-floor-under-the-water` (layout kind root): in the scene: yes, as its made file, which is on disk, with the stand-in flag. Floor: no floor (neither floor nor solid): it lies in the deep pool, which the layout keeps the walker out of; walked at it, he is held 0.441 m from its edge, on "Side passage floor, wet end".
- `flooded.floor-joined-where-the-layout-lists-none-1` (layout kind join): in the scene: yes, as a grey stand-in box. Floor: a floor of the walk; the performer stood on it 39 ticks in his take; walked at its middle: reached, feet at y 0.000 (its top by the layout: 0.000).
- `flooded.floor-joined-where-the-layout-lists-none-2` (layout kind join): in the scene: yes, as a grey stand-in box. Floor: a floor of the walk; the performer stood on it 42 ticks in his take; walked at its middle: reached, feet at y -2.000 (its top by the layout: -2.000).
- `flooded.floor-joined-where-the-layout-lists-none-3` (layout kind join): in the scene: yes, as a grey stand-in box. Floor: a floor of the walk; the performer stood on it 60 ticks in his take; walked at its middle: reached, feet at y -2.200 (its top by the layout: -2.200).
- `sideroom.side-passage-step-up-3` (layout kind step): in the scene: yes, as its made file, which is on disk, with the stand-in flag. Floor: a floor of the walk; the performer stood on it 64 ticks in his take; walked at its middle: reached, feet at y -1.600 (its top by the layout: -1.600).
- `sideroom.side-passage-step-up-4` (layout kind step): in the scene: yes, as its made file, which is on disk, with the stand-in flag. Floor: a floor of the walk; the performer stood on it 66 ticks in his take; walked at its middle: reached, feet at y -1.400 (its top by the layout: -1.400).
- `sideroom.side-passage-landing` (layout kind floor): in the scene: yes, as its made file, which is on disk, with the stand-in flag. Floor: a floor of the walk; the performer stood on it 92 ticks in his take; walked at its middle: reached, feet at y -1.000 (its top by the layout: -1.000).

All ten stand in the scene. The seven that are floors hold the walker at the layout's height. The three sunken things lie in the deep pool, where the layout says the walker "looks into it and does not walk into it": he is held on the ledge beside the pool. The six holes: no mend.

## Task 2: the escape

- The performer's whole take: 41152 ticks, 77 of 77 acts, ended in `escape.away`, the table's last state (the same: yes). Set-backs in it: none.
- From the idol's lift on (`escape.altar`) every floor he stands on is drawn at every draw read, but for two ids that are no thing of the layout and are read at one draw each (lines below): a join of the forecourt's paving (the gate's, not mine) and the boat's step-on floor (16 ticks; the boat itself is drawn).
- No solid of the walk within 1 m of him goes undrawn, but for the two boxes that keep him out of the deep pool; their kerbs and the water are drawn.
- The six rows of the escape are each drawn in the take. The three built ones as their made files, on disk.
- All seven set-back lists PASS by the walk's own verdict; four are the escape's.
- Nothing a person must see or stand on in the escape was found missing from the scene. Nothing was built.

```
ESCAPE in the take: from tick 34272 to tick 41152, 6881 ticks; the whole scene drawn beside it 240 times (every 30 ticks and at each change of state)
ESCAPE states in the take: escape.altar@34272 > escape.heart@34541 > escape.farDoor@35068 > escape.flooded@35069 > escape.stairTop@36064 > escape.roots@36080 > escape.hallDoor@37255 > escape.logrun@37256 > escape.forecourt@38666 > escape.flight@38820 > escape.boat@39913 > escape.away@40494
ESCAPE floor stood on "gate.forecourt-paving/join/0": 29 ticks, first at tick 38811 (`escape.forecourt`); drawn in 0 of the 1 draws read while on it : NOT ALWAYS DRAWN; parts of that name: none (a moving floor or no thing of the layout)
ESCAPE floor stood on "Flat boat, waiting/step-on": 16 ticks, first at tick 39897 (`escape.flight`); drawn in 0 of the 1 draws read while on it : NOT ALWAYS DRAWN; parts of that name: none (a moving floor or no thing of the layout)
ESCAPE solids of the walk within 1 m of him at the draws: 24; of them not drawn at some draw: 2: "Deep pool, far part, with its kerb" (drawn 0 of 13, first at tick 35100, `escape.flooded`); "Deep pool, main part, with its kerb" (drawn 0 of 18, first at tick 35310, `escape.flooded`)
ESCAPE row escape.flat-boat-waiting (built): escape.flat-boat-waiting [model] in 239 of 240 draws
ESCAPE row escape.the-wave (built): escape.the-wave [model] in 43 of 240 draws
ESCAPE row escape.falling-blocks-in-the-hall (built): escape.falling-blocks-in-the-hall [model] in 239 of 240 draws
ESCAPE row escape.the-rising-water (stand-in): escape.the-rising-water [standin] in 155 of 240 draws
ESCAPE row escape.the-swamp-over-the-temple (stand-in): escape.the-swamp-over-the-temple [standin] in 425 of 240 draws
ESCAPE row escape.torrents-through-the-side-walls-of-the-hall (stand-in): escape.torrents-through-the-side-walls-of-the-hall [model] in 239 of 240 draws
SETBACK cause 0 "a fall off the broken end into the water beside the path" (area 2a; set-back The crossing (the alligator; falling in off the path)): PASS; set-backs 1; ended in `boardwalk.end` at tick 35; should end in `boardwalk.end`
SETBACK cause 1 "a swinging log" (area 5; set-back The spiked logs): PASS; set-backs 1; ended in `logrun.sill` at tick 68; should end in `logrun.sill`
SETBACK cause 2 "the spider's strike" (area 6; set-back The spider): PASS; set-backs 1; ended in `roots.cutWebs` at tick 586; should end in `roots.cutWebs`
SETBACK cause 3 "the rising water in the escape: the heart" (area 9; set-back The rising water in the heart): PASS; set-backs 1; ended in `escape.altar` at tick 1192; should end in `escape.altar`
SETBACK cause 4 "the rising water in the escape: the flooded room" (area 9; set-back The rising water in the flooded room): PASS; set-backs 1; ended in `escape.farDoor` at tick 2194; should end in `escape.farDoor`
SETBACK cause 5 "the rising water in the escape: the hall of roots" (area 9; set-back The rising water in the hall of roots): PASS; set-backs 1; ended in `escape.stairTop` at tick 2675; should end in `escape.stairTop`
SETBACK cause 6 "the rising water in the escape: the log run" (area 9; set-back The rising water in the log run): PASS; set-backs 1; ended in `escape.hallDoor` at tick 2058; should end in `escape.hallDoor`
SETBACK lists 7 of 7 causes; PASS 7; FAIL 0
```

## Not learnt here

- UNKNOWN: anything on a page. No page run is allowed on my machine.
- UNKNOWN: whether a person at a desktop can do the hand acts of my rooms. The performer does them with free hands. See `desk.md` when it is written.
