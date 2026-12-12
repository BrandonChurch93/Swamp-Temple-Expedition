# n4679: the row 'Puddle in front of the altar' and the walk

No run, no tree: from code, from `world/layout.json` as it stands on c82a2f2f2 (main 1b9ffa497 merged in) and from
files already written (`/tmp/coarse/n4563-{main,head}-ticks.txt`, `-ev.txt`). Nothing changed.

## Does the walk read the row: yes. READ

- `groundOf` in `src/scenes/logrun/blockout.ts` (line 314; the waters at line 319): every still thing of a unit's
  layout whose kind is water becomes a water of the walk, by its name. That the heart's ground comes this way is
  MEASURED below (he wades between the row's two edges); the call for the heart itself I did not trace.
- `src/walk/state.ts` 409 to 421: his feet are in water where a water's top stands over the floor he stands on
  ("a sheet whose surface lies at the floor he stands on wets nobody"). The puddle's top is -0.99 over the paving
  at -1.0: 0.01 m of water. The slabs' top is -0.94 (centre -0.97, 0.06 thick): dry.
- `src/walk/timing.ts` 90 to 98: the speed in water goes by the depth up to `walk.build.wadeFullDepthM` (0.2).
- `src/perform/performer.ts` 716 to 717: with water ahead on his way the performer goes at the wading speed.
- `src/walk/marks.ts` 87: his mark on the water (the rings about him) is given only where his feet are in water.
- `src/walk/table.ts` 224 (`stopInWater`) is used by the flooded hall alone (`src/walk/areas/07-flooded.ts`); for the
  heart nothing hangs on a point of the path being wet.

## What the take does there today. MEASURED (both takes alike: it is before the cut's first differing tick)

    32443 heart.chamber gait wade feet 0.26,-1.00,-43.61
    32504 heart.chamber gait walk feet 0.20,-1.00,-44.23
    32515 heart.chamber gait walk feet 0.17,-0.94,-44.40
    32464 cue F10 from free:step at 0.264, -1.000, -43.791   (the one step in the puddle)
    32389 cue F11 ... z -43.094;  32520 cue F11 ... y -0.94, z -44.481   (the steps before and after)

He wades 61 ticks (32,443 to 32,503) from z -43.61 to z -44.2, the puddle's two edges, and one step cue there is
F10 where the steps beside it are F11. On the way out the risen water of the escape stands over it all.

## Would the take or a walk test change: yes. DERIVED

- The asked sheet lies at z -45.4 to -44.1. The slabs cover z -45.6 to -44.4 (x -1.2 to 1.4) and stand out of it,
  so the wet floor under his way would be z -44.4 to -44.1 (0.3 m) in place of z -44.2 to -43.6 (0.6 m).
- So his gait, his speed and his step cues change from about tick 32,440 on, and every later tick with them: the
  take's length and sum, the three sums and the tick count pinned in `src/walk/person-coarse.test.ts`,
  `tools/kept-take.json`, and the heart cut's own numbers (41,394 and its sums), which would be measured again.
  By how many ticks: NOT READ, needs a run.
- "the walk's point [0.3,-1.0,-44.0] meets its near edge": the near edge would be z -44.1; the point lies 0.1 m
  outside it. Today it lies inside the puddle (z -44.2 to -43.6).
- Tests that name the row, by search, not read by me: `tests/scenes/hero-heart-water.test.ts`,
  `tests/scenes/hero-waters.test.ts`; `src/scenes/heart/parts.json` and `src/world/pool.ts` name it too.

## What I would need kept the same

1. The row's name, kind water, shape box, not moving; top -0.99; no floor and no solid added with it.
2. The paving's top at -1.0 and the slabs' tops above -0.99, so that the slabs stay dry.
3. It lands as a change that moves the take: both records written by their tools in that landing, the pin moved
   by what the change itself changes, and not in one landing with the heart cut unless the lead says so.
4. If the take is to stay as it is: the wet floor under his way (x 0.17 to 0.26, z -44.2 to -43.6) stays as the
   walk has it, and the new sheet is drawn only.
