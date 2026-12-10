# Plan for note n3772: the six holes beside the flooded room's three joined floors

Written 4:49 PM MT, Dec 10, 2026, by far (`scenes_far_builder`), BEFORE the run. Nothing of the case has been run yet.

STATED (the deputy, n3772, the lead's ruling lead-1635, point 1): "By node only, no picture, no page run: for each of the six holes, can a walker's feet come to stand over it under the walk's own code, yes or no, and how near the nearest reachable point lies to the hole's edge, in metres."

## Where

Main `81c3348cf290024eb99796db264380b8de686f48`, fetched by name, in the scratch tree `out/work/wt-far2`, detached. One scratch test file, `tests/zz-n3772-holes.test.ts` (sha256 `b92218e09a66f390dcee11515bd725fdc4fa163f3512adb17d8213f656bb1c9f`, 399 lines), untracked while it runs and moved out after. No tracked file changes. By vitest in node: no page, no browser, no picture, no draw.

## Which function moves the walker

The walk's own step and nothing else: `stepState`, `src/walk/state.ts`, lines 807 to 1007. In it the feet are moved by `moved` (lines 298 to 323), which asks `standAt` (lines 248 to 265: the floor rule, with the step's rise and the boxes with no floor) and `stopOf` (lines 270 to 277: the solids and half the body's width). The world is the built one: `makeWorld(readWalkSources(root), gatherSystems())`, every system of every folder. The inputs of a tick are made by the walk's own `moveToward` (`src/walk/drive.ts`, lines 17 to 31). No rule of the walk is written again to move him.

## The holes

Taken again by code, not from the deputy's figures: the joins from `joinsOf(sources, 'flooded')` (`src/scenes/logrun/blockout.ts`, line 235); beside each side face of each join, outward, the boxes of the plan in which no floor of the walk's ground lies at any height (`world.ground.floors`, the join left out), as far as the first floor or the first standing solid of `world.ground.solids`. Holes 1 and 2 beside join 1 (lesser x, greater x), 3 and 4 beside join 2, 5 and 6 beside join 3. The log prints each box and what shuts its far side.

## What is tried, and from where

1. The performer's whole take (`perform`, `src/perform/take.ts`, line 37; the take named by `buildOf(world).wholeTake`): every tick of it is read. It is the one list that is known to pass all three joins.
2. The presses. Each starts from a state of that take: the first tick his feet stand on the join beside the holes, and the last such tick where it is another crossing (ten seconds or more later). From there he is walked, by the walk's step, to three starts for each hole:
   - J, on the join, beside the hole's middle;
   - B, on the floor before the hole (toward the way in), 0.15 m from its edge, at the hole's middle across;
   - A, on the floor after the hole (toward the way on), 0.15 m from its edge.
   A start he cannot reach is written with the place he came to, and he is pressed from there.
   From each start, at walk and at run, 5 s each: straight at the hole's middle and 1 m on; straight across it (from J sideways, from B and A along z); aslant, into the wall beside it and across it (from J: two, outward toward the way in and toward the way on). Then, at walk: crept to the nearest point of the hole's edge (the last step as short as the way left), then pressed at its middle at shares 1, 0.5, 0.1, 0.01 and 0.001 of the stick, 1 s each. Then his own steps in a headset: no stick, the head moved inside the rig toward the hole's middle 1 cm a tick for 150 ticks.
3. The walk's own lists of free walkers (`src/walk/free.ts`: middle, edge, stand, ahead, end, drop, press; `edges.ts`; `boats.ts`): all are made and named with their presets. Of each group, kind and gait the first and the last, as the maker returns them, are played whole by `playFree` and read tick by tick. The others are named and not played: UNKNOWN for them, said so. A list that leaves the performer's list at a tick is not played: up to that tick it is his list, read in 1.
4. The presets of the set-backs that stand in the flooded room are named.

## What counts as "over", and the figure written

For every tick of 1, 2 and 3: the feet are `state.walker.feet`, a point of the plan. The figure is the distance from that point to the hole's box, in metres: 0 on its edge, positive outside, negative inside by as much as the nearest edge is away. The feet are OVER a hole where the figure is under -0.000001 m (deeper than the hair the walk's own driving counts as reached). A figure between -0.000001 and 0 is written as it is and called "on the edge".

For each hole the table gives: over, yes or no, with the count of ticks; the least figure of all ticks, where and in which part; the least figure of the performer's take alone; and what held the feet at the end of each press. What held them is READ BESIDE the walk's code, by its own `standAt` (no place to stand at the asked point) and by the condition of its `stopOf` (a solid within half a body), since `stopOf` is not exported: that reading names the cause; it moves nobody.

If the feet come over a hole: the state at that tick and the two seconds after it, standing still, are printed as they are (feet, y, gait, water, floor under, the table's state, the events). Nothing is said beyond what the state shows.

## Before this plan

MEASURED before writing it, with no code of the walk run and no walker moved: `world/layout.json` and `config/showcase.json` read by plain node (the solids of the flooded room, of the end of the hall of roots and of the first steps of the heart; body width 0.4 m, step rise 0.25 m, 60 ticks a second); the walk's files read as text. The scratch file was type-checked (`npx tsc --noEmit`, rc 0) and moved out again; it has not been run.

## The run

One counted run, one worker, nothing beside it: `N3772_OUT=<folder under out/work> npx vitest run tests/zz-n3772-holes.test.ts --maxWorkers=1 < /dev/null > raw.log 2>&1`. Before it: the count of processes of earlier starts alive, by pgrep, written; free disk read first; the need: under 50 MB (text only, no build, no page). The log carries WHO, HEAD, COMMAND, RC and the times from the clock.

A red or a throw: I stop, mend nothing, run nothing again, and mail the deputy.

Nothing is built, mended or proposed. The three rows stay stand-in. No line under `world/`, `config/`, `src/scenes/` or `src/walk/` moves.
