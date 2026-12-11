# The carried light along the walk (notes n3917, n3919, n3926 of Dec 10, 2026)

Written by look_builder at 10:53 PM MT, Dec 10, 2026 (the clock). By node alone: no page, no picture, no frame.

## The order, in its words (the helper)

- n3919: "Step 1: YES as you name it (tests/world/lamp-follow.test.ts by node, on agent/look-lamp from 84ce1ac3f; a mend only if it is red, in src/world/index.ts or inside.ts, named to me with the red first)."
- n3926: "say whether the performer's whole take ever stands where the mend bites (a tick of the take with the flame in the escape's box alone); if it does, name the ticks and say which kept sums of frames would move".

## What a person gains

- With the lantern in hand at the outer side of the crossing or of the causeway, his hands and tools keep the outside's light (strength 8, least distance 3 m). Before, they stepped there to a room's light (12 and 1.5 m) while the swamp round him did not.

## The red, MEASURED by node

- Branch `agent/look-lamp` at main `84ce1ac3f`, the new case alone, no change to src/: RC 1, 5 of 6 pass (first entry of `lamp-raw.log`).
- The walk: from the stand `crossing`, one turn of 90 degrees, straight on. From tick 1691 the head is at x 9.99 in the crossing (area 2a, outside) and the flame at x 10.27, 0.27 m over the side of the crossing's box (its side is x 10).
- There no box holds the flame but the escape's (area 9: x -18 to 24, z -52.2 to 72), which holds the boxes of areas 2 to 8 whole and has no fog, so it counted as inside: `{ strength: 12, leastM: 1.5 }` where the outside's numbers are `{ strength: 8, leastM: 3 }`.
- STATED from a sweep of standing places before the case (not in the log): 527 of 39,224 stands on the crossing and 53 of 8,496 on the causeway have the flame over the side.

## The mend

- One file, `src/world/index.ts`: a new `flameAreaAt(areas, p)`, and the hook's `lights` reads the flame's area by it.
- The rule: the flame burns by the area it stands in. A box that holds another area's box whole is no room of its own; where that box alone holds the flame, the light burns by the nearest of the other areas (the distance from the flame to their boxes). In no box it burns as outside, as before.
- No look value and no config key moves. No old case is edited. The old cases pin a room's middle, an outdoor middle and a place in no box; each proves what it proved.
- `areaAt` is as it was: the exposure, the grade and the rooms' own draws still read the eyes' area by it.

## The new case, `tests/world/lamp-follow.test.ts` (7 cases, 8.6 s alone)

1. One box holds other areas whole and is no room; each of the 11 stands of the way (landing, boardwalk, crossing, causeway, gate, logrun, roots, flooded, sideroom, heart, escape) is in an area of its own.
2. At each of the 11 stands the look lays the light at the flame the hands hand in, by the numbers of the area the walker stands in.
3. With no flame the list holds no carried light and is the same object; with one, the other groups are as without.
4. `flameAreaAt`: a room for a flame in a room, the crossing for a flame 0.25 m over its side, none in no box.
5. The walk to the crossing's outer side keeps the outside's numbers at every tick with the flame over the side (the red before the mend).
6. From every stand, two headings, 400 ticks each: at every tick the light burns by the walker's own area or by the area the flame has reached (more than 8,000 ticks; some with the flame ahead in the next area).
7. Out of the side room: the number steps once, from the side room's 4 to the flooded room's 12, at the doorway.

## The performer's whole take, MEASURED by a count over its ticks

- The count's file is `lamp-take-count.test.ts.txt` (in no branch of the build); its output is the second entry of `lamp-raw.log`.
- Take `whole`: 41,152 ticks, a flame at every one. The flame is in the escape's box alone at 54 ticks: 24202 to 24238 (state roots.far) and 36062 to 36078 (states escape.flooded and escape.stairTop). Both are the strip between the hall of roots and the flooded room (z -28.6 to -28.0).
- At all 54 ticks the light's numbers are the same before and after the mend (12 and 1.5 m: the nearest area is the hall or the flooded room, each by the one number of the inside). So the mend moves no light at any tick of the take, and no kept sum of a frame of the take moves by it.
- UNKNOWN: kept sums of stills at places outside the take. At the 11 stands the flame is in the stand's own area (case 2), so a frame at a stand does not move by the mend.

## What was run on the head `d953d8e5515c47362228df92c169d7fd97d58530`

- `npx tsc --noEmit -p .`: RC 0.
- `node tools/parts.mjs --check`: RC 0.
- `npx vitest run tests/world/lamp-follow.test.ts`: RC 0, 7 of 7.
- `npx vitest run tests/world src/world tests/core/standins.test.ts tests/core/carried-light.test.ts tests/core/world-run.test.ts`: RC 0, 37 files, 417 of 417 pass, 20.3 s. `src/world` holds no test file.
- Main's head was `84ce1ac3f` at the fetch of 10:48 PM MT: the branch stands on it, nothing to merge.
- No new config numbers. Slow files: none; the new case takes 8.6 to 9.9 s and belongs to the quick set.

## Not known

- What a visitor's eye makes of the step that is gone: nothing here is judged by eye.
- The step at the side room's doorway stays (the look file's own note has it so).
