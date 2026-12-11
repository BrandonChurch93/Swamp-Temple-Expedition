# The look's room water against the escape's rising water (note n3793, point 3)

TIME: 5:56 PM MT, Dec 10, 2026 (the clock). A stand-in. No page was run, no picture drawn or opened, no value of the look moved.

## The question

Does the water the look lays in a room follow the escape's rising water, state by state and as it rises: the height
the walk's state gives against the height the look lays.

## The answer

- MEASURED, before my change: yes in three of the four rooms of the way out (the flooded room, area 7; the hall of
  roots, area 6; the log run, area 5). NO in the heart (area 8): in the states `escape.altar` and `escape.heart`,
  with the water 0.4, 1.1 and 2.5 m up from where the state sets it, the walk had water over the heart's floor
  (floor -1; water -0.8, -0.1, 1.3) and the look's `wetRoomOf` gave none. Six lines; the red run is kept
  whole at the end of `flood-raw.log`.
- MEASURED, the cause: the risen water is ONE sheet over all rooms of the way out (x -8.3 to 5.6, z -52.2 to -1).
  The look takes a sheet as a room's when it lies whole in the room's plan or when every corner of the plan lies in
  the sheet. The heart's plan (x -5.6 to 5.6, z -52.2 to -39.5) has two corners ON the sheet's edge; the sheet's
  corners are held as shorter numbers (5.5999999 for 5.6), so those corners fell outside by the rounding alone.
- MEASURED, after my change: the look's height equals the walk's (within the look's own near distance) in every
  state of the escape that has water, at 0, 0.05, 0.4, 1.1 and 2.5 m up, in all four rooms, and `roomSheetsOf`
  gives triangles to draw at that height.

## The change (two files, both mine)

- `src/world/pool.ts`, `sheetInPlan`: the plan's corners are taken the near distance (`nearM`, the look's
  `water.mirrorKeepUnderM`, a value that stands as it was) INSIDE the plan before they are tried against the
  sheet. The first way of the same function already takes the sheet the same distance outside the plan.
- `tests/world/flood.test.ts`: the node case. Red before the change (six lines), green after.

## The proof (raw, `flood-raw.log`: WHO, HEAD, COMMAND, RC)

- Branch `agent/look-flood`, head `6d0a8f8ae4dac3a132f7b083101341d18e3f59eb`: my commit `be0e1e9ad` on main
  `25672e0a5`, then main's head `bc66877f6` merged in (a merge, no rebase).
- `npx tsc --noEmit -p .`: RC 0.
- `npx vitest run tests/world tests/core/standins.test.ts`: RC 0, 34 files, 382 cases pass.
- `npx vitest run src/scenes/escape/escape.test.ts` (read, not changed): RC 0, 68 cases pass.
- `npx vite build --outDir out/work/build-flood`: RC 0.

## What is NOT shown

- UNKNOWN: what the heart looked like on a page before the change. The node case shows the look's room water was
  not laid there; whether the plain grey sheet of the scene still showed is a matter of sight, and no page was run.
- UNKNOWN: the same on a page after the change. The case holds heights and triangles, not the drawn sample.
- NOT TRIED: water risen above a room's box top. No state reaches it at up to 2.5 m over the state's own height;
  the case leaves that reach unjudged.
- STATED: the case stands the eyes in the middle of the room the water is rising in; other rooms seen through a
  doorway are not tried.
- In the heart at 0 and 0.05 m up the walk's water lies under the floor (-1.2, -1.15 against -1): the look lays
  none, and that is counted as no fault.
- The room waters' own build (the flooded room, the side passage, the heart's two) is not mine and is not touched.
