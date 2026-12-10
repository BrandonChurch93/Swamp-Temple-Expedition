# The six holes beside the flooded room's three joined floors: can the feet come over one (note n3772)

Written 4:57 PM MT, Dec 10, 2026, by far (`scenes_far_builder`). For the lead's ruling lead-1635, point 1, through the deputy's note n3772. The case was named before the run: `plan-n3772.md` in this folder, committed as `48e5b7c6dbceede567474aaa9ec9468bbfdce30a` on `agent/scenes-far-report` at 4:49:50 PM MT, nine seconds before the run's start.

## The answer

MEASURED, all of it, by the walk's own step in node:

| Hole | Its box in the plan, metres | Beside | Shut on its far side by | Feet over it | Nearest point of the feet to its edge | Where the feet stand then | What holds them there | Nearest in the performer's whole take |
|---|---|---|---|---|---|---|---|---|
| 1 | x -1.20 to -0.60, z -28.60 to -28.00 | join 1 (top y 0.00) | the solid "Far wall, left of the way on" | **no** (0 ticks of 183,725) | 0.000 m (on its edge); in 12 of 52 presses | x -0.600, z -28.300, y 0.00 | the floor rule: `standAt` gives no place to stand where no floor lies | 0.590 m, tick 24256, state `roots.far` |
| 2 | x 0.60 to 1.20, z -28.60 to -28.00 | join 1 (top y 0.00) | the solid "Far wall, right of the way on" | **no** (0 ticks of 183,725) | 0.000 m (on its edge); in 12 of 52 presses | x 0.600, z -28.300, y 0.00 | the floor rule: `standAt` gives no place to stand where no floor lies | 0.568 m, tick 36080, state `escape.roots` |
| 3 | x -1.20 to -0.60, z -31.90 to -31.60 | join 2 (top y -2.00) | the solid "Stair side wall, left" | **no** (0 ticks of 183,725) | 0.000 m (on its edge); in 12 of 52 presses | x -0.600, z -31.750, y -2.00 | the floor rule: `standAt` gives no place to stand where no floor lies | 0.389 m, tick 24963, state `flooded.foot` |
| 4 | x 0.60 to 1.20, z -31.90 to -31.60 | join 2 (top y -2.00) | the solid "Stair side wall, right" | **no** (0 ticks of 183,725) | 0.000 m (on its edge); in 12 of 52 presses | x 0.600, z -31.750, y -2.00 | the floor rule: `standAt` gives no place to stand where no floor lies | 0.474 m, tick 35823, state `escape.flooded` |
| 5 | x -0.70 to -0.60, z -39.50 to -38.90 | join 3 (top y -2.20) | the solid "Back wall, left of the far door" | **no** (0 ticks of 183,725) | 0.100 m; in 2 of 52 presses | x -0.500, z -39.200, y -2.20 | the solid "Back wall, left of the far door", nearer than half a body (0.2 m) | 0.202 m, tick 31534, state `flooded.open` |
| 6 | x 0.60 to 0.70, z -39.50 to -38.90 | join 3 (top y -2.20) | the solid "Back wall, right of the far door" | **no** (0 ticks of 183,725) | 0.100 m; in 2 of 52 presses | x 0.500, z -39.200, y -2.20 | the solid "Back wall, right of the far door", nearer than half a body (0.2 m) | 0.586 m, tick 35072, state `escape.flooded` |

- (a) **No, for each of the six.** In 183,725 ticks stepped and read, the feet stood over a hole in 0. "Over" as the plan names it: the feet's point deeper than 0.000001 m inside the hole's box. No figure under 0 was seen at all.
- (b) Holes 1 to 4: the feet come to the hole's very edge, 0.000 m, and no further. They stand on the side edge of the join, on the edge of the floor before it or of the floor after it. What holds them is the floor rule: `standAt` gives no place to stand where no floor lies, so `moved` takes no step there. With the stick held full the feet stop within one tick's step of the edge (up to 0.037 m short); crept, or by his own steps in a headset, they stand on the edge itself.
- (b) Holes 5 and 6: the feet come no nearer than 0.100 m. Each hole is 0.10 m wide and lies against the back wall beside the far door; the body is 0.4 m wide, so the feet stop 0.2 m from the wall, at x -0.5 and x 0.5, on the join. What holds them is the solid "Back wall, left of the far door" (hole 5) and "Back wall, right of the far door" (hole 6).
- (c) The feet never came over a hole, so the state shows nothing of what the walk's code does there. UNKNOWN by measure.

## What moved the walker

`stepState`, `src/walk/state.ts`, lines 807 to 1007, on main `81c3348cf290024eb99796db264380b8de686f48`, in the built world (`makeWorld` with every system that `gatherSystems` gives: boardwalk, causeway, crossing, escape, flooded, gate, heart, landing, logrun, roots, sideroom, waters, hands, alligator, spider). In it: `moved` (lines 298 to 323), `standAt` (lines 248 to 265), `stopOf` (lines 270 to 277). The inputs of each tick: the walk's own `moveToward` (`src/walk/drive.ts`, lines 17 to 31). No rule of the walk was written again to move him.

What held the feet at the end of a press is READ BESIDE that code, by `standAt` and by the condition of `stopOf` (which is not exported). It names a cause; it moved nobody.

## The holes, taken again by code

MEASURED from `joinsOf(sources, 'flooded')` and the ground the walk is given. The x figures are the deputy's. The z figures differ: the deputy's are the joins' own lengths; each join overlaps the floors at both its ends, and the hole is only the part where no floor lies.

- Join 1: x -0.6 to 0.6, z -28.673 to -27.995, top y 0.00. Holes 1 and 2: z -28.60 to -28.00 (the deputy: -28.67 to -28.00). The join's ends lie in "Step down 1" and in the hall's "Floor slabs".
- Join 2: x -0.6 to 0.6, z -31.918 to -31.527, top y -2.00. Holes 3 and 4: z -31.90 to -31.60 (the deputy: -31.92 to -31.53). Its ends lie in the landing's ledge and in "Step down 10".
- Join 3: x -0.6 to 0.6, z -39.600 to -38.886, top y -2.20. Holes 5 and 6: z -39.50 to -38.90 (the deputy: -39.60 to -38.89). Its ends lie in the ledge in front of the back wall and under "Step up to the heart 1".
- At the middle of each of the six boxes `floorAt` of the ground gives null: no floor at any height.

## What was tried

1. The performer's whole take ("whole"): 41,152 ticks, every one read. He comes nearest hole 5, 0.202 m; the others 0.389 to 0.590 m.
2. 312 presses, 52 for each hole: 26 from his state on the way in (ticks 24222, 24734, 31548; states `roots.far`, `roots.far`, `flooded.open`) and 26 from his state on his last crossing, in the escape (ticks 36079, 35850, 35071). Three starts for each: on the join, on the floor before the hole, on the floor after it. From each: straight at the hole's middle and on, straight across, aslant along the wall beside it, each at walk and at run for 5 s; then crept to the edge and pressed at shares 1, 0.5, 0.1, 0.01 and 0.001; then his own steps in a headset, 1 cm a tick. Every press: `presses.md`.
3. For holes 5 and 6 the starts before and after the hole, asked at the hole's middle across (x -0.65 and 0.65), were NOT reached: he stood at x -0.56 and 0.56 before it, x -0.49 and 0.49 after it, 0.155 and 0.186 m from the hole, and was pressed from there. All starts of holes 1 to 4 were reached.
4. The walk's own lists of free walkers: 280 made, all named in `lists.md` (presets: `setback.boardwalk.end` 250, `landing` 16, `boardwalk` 6, `gate` 6, `crossing` 2). 26 played whole, the first and the last of each group, kind and gait: the nearest any comes to a hole is 29.2 m. None of them passes the flooded room. The other 254 were not played: UNKNOWN for them; each starts from one of the same presets. No list made here leaves the performer's list.
5. Events in the presses: 436 cues, 164 steps of the table, 160 touches of a moving shape (all in the presses from the floor before holes 1 to 4 on the way in; which shape: UNKNOWN, only the kind was kept), and 2 set-backs ("The rising water in the hall of roots", in two presses at a run from join 1 in the escape). Every tick after them was read as well.

## What this does not tell

- UNKNOWN: where a set-back puts the feet. The table has nine set-back presets (`setback.boardwalk.end`, `setback.logrun.sill`, `setback.logrun.cut1`, `setback.logrun.cut2`, `setback.roots.cutWebs`, `setback.escape.altar`, `setback.escape.farDoor`, `setback.escape.stairTop`, `setback.escape.hallDoor`); none stands in a state of the unit `flooded`, but `setback.escape.farDoor` and `setback.escape.stairTop` are named after the two doors the holes lie in. Their points were not laid against the holes: it was not in the plan, and nothing was run again.
- UNKNOWN: the states of the table not pressed from. The presses start from six states of the performer's take; a state in which a door or another solid stands otherwise was not sought out.
- UNKNOWN: the 254 lists not played. Lists that leave the performer's list: none was among those made (the test's own count: 0); whether the walk has others was not sought.
- Only the feet's point (`state.walker.feet`) is read. The body is 0.4 m wide: beside holes 1 to 4, feet on the edge mean half the body's width stands over the hole. That is by the walk's rule, which holds the feet's point to the floors, not the body's rim.

## The run

- WHO: far (the agent scenes_far_builder), on host space-sandbox, 4 cores, Intel(R) Xeon(R) Processor @ 2.90GHz.
- HEAD: `81c3348cf290024eb99796db264380b8de686f48`, equal to origin main, detached, in `out/work/wt-far2`.
- COMMAND: `N3772_OUT=/home/user/workspace/ste/out/work/n3772 npx vitest run tests/zz-n3772-holes.test.ts --maxWorkers=1 < /dev/null > /home/user/workspace/ste/out/work/n3772/raw.log 2>&1`
- RC: 0. ` Test Files  1 passed (1)`, `      Tests  1 passed (1)`; duration 220.80s. One counted run, one worker, nothing beside it.
- START 4:49:59 PM MT, Dec 10, 2026; END 4:53:41 PM MT, Dec 10, 2026 (from the clock).
- Before the start: processes of earlier starts alive, by pgrep: 0. Free disk read first: 1,392 MB; the need stated: under 50 MB. After: 1,392 MB.
- The tree: 0 tracked files changed before and after. The scratch file lay untracked while it ran and was moved out; `git status --short` after: `?? node_modules` alone, as before.
- Before the plan, the scratch file was type-checked (`npx tsc --noEmit`, rc 0) and moved out again; that ran no test and moved no walker.
- No picture, no page, no browser, no draw.

Nothing is built, mended or proposed. The three rows stay stand-in. No line under `world/`, `config/`, `src/scenes/` or `src/walk/` moved.

## Files

`plan-n3772.md` (the case, before the run), `table-six-rows.md`, `presses.md` (312 rows), `lists.md` (280 rows), `zz-n3772-holes.test.ts.txt` (the scratch test as it ran), `raw.log` (the whole output), `lines.txt` (the test's own lines), `result.json`, `run.head.txt`, `run.end.txt`, `SHA256SUMS.txt`.
