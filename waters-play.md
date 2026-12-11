# The outdoor waters: a surface for each sheet, and the record by code (the helper's note n3785)

Written 5:45 PM MT, Dec 10, 2026 (the clock). One try, small steps, no picture drawn or opened, no page run, no look value moved. Nothing
here is called built or complete; every row stays stand-in.

## The hand-in

- Branch `agent/look-waters-play`, head `76844d441ff25c4933d9e96de012aa651b7ea94e`, cut from main `45ff3d712`; one commit, four files, all mine:
  src/world/water-drawn.ts (new), src/world/index.ts, src/world/outside.ts, tests/world/water-drawn.test.ts (new).
- What a person on the page gains: nothing changes in sight today (STATED: every list still hands stand-in sheets, and
  each line laid gives for a stand-in sheet what it gave). What the build gains: the look now answers the engine's
  `surfaceOf` (src/core/look-hook.ts) and names in its `without` each built sheet it draws no surface for, so the
  drawer's `waterWithout` is no longer null with the look; and a sheet turned to built later is laid and hidden rightly.
- The raw log: `waters-play-raw.log` beside this paper (WHO, HEAD, COMMAND, RC).

## MEASURED (by the node case tests/world/water-drawn.test.ts, 7 cases, and the tools named)

- The scenes hand seven sheets of water for the units under the open sky (landing, boardwalk, crossing, causeway,
  gate). Every corner of each stands at the layout's water height of its area, which is the look's own height for the
  open swamp's one sheet (-1.2); each lies inside that sheet's reach; the record says "the open water" for each.
- The walk's rule agrees: at the middle and near each corner of each of the seven, the highest water of the walk's
  ground (the scenes' systems, `ground(sources).waters`, top of the shape) is that same height.
- A built sheet gets the answer its stand-in gets. One at another height: "its own triangles" (src/world/outside.ts
  now lays a built sheet as a stand-in sheet). One beyond the reach, or hinged through the water line: none, with the
  reason. With the eyes in a room: none for an outdoor sheet.
- The hook: `surfaceOf` true for each of the seven as built; false for a far one, which `without` then names by its
  part with the function's reason; the next picture's list decides anew.
- The drawer's flat shape of a built sheet (`userData.water`) is hidden only where the record names a surface.
- tests/world whole and tests/core/standins.test.ts: 33 files, 381 cases pass; `tsc --noEmit` RC 0; `vite build` RC 0
  (into out/work/build-check, so that no folder was emptied).
- Seen red once: the whole file before the look's lines were laid (out/work/prev/red-1.log on my machine).

## NOT in this try (STATED)

- The room waters (areas 7, 7a, 8): src/world/pool.ts reads stand-in sheets alone, so a built sheet in a room gets no
  surface and `surfaceOf` says false for it. No room line was laid; that is the other lifted try.
- The hiding in a drawn sample is held by the helper function alone (no renderer was run in the node case).
- No still, no page: how any of it reads in a picture is UNKNOWN.

## Five lines: what in the look's area still stops a person going from the landing to the escape at the live address

1. UNKNOWN: whether the look's frame runs fast enough on a visitor's machine to walk by. I may run no page, and I
   hold no measure of the live address.
2. UNKNOWN: whether the rooms are bright enough to find the way by the carried light. It is judged by eye on a page;
   no node case of mine holds it.
3. STATED: the room waters are drawn for stand-in sheets (pool.ts); whether the look's room water follows the rising
   flood of the escape tick by tick is UNKNOWN, not run by me.
4. MEASURED: the outdoor waters stop nobody: a surface stands at -1.2 over each of the seven sheets, where the walk
   has its water.
5. STATED: a sheet or table the look cannot load stops nothing: the surface keeps the look's made grain and the
   file is named in `without`; `settled()` never rejects.
