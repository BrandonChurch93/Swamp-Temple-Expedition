# Room waters, to play: hand-in 1, the flooded room's water

By the room waters' builder, for the deputy. 5:48 PM MT, Dec 10, 2026.
MEASURED = I ran it and read the result. STATED = told to me. UNKNOWN = neither.
No picture drawn or opened. No page run. No site built. The row stays a stand-in.

## The hand-in

- Branch agent/roomwater-play, cut from main 45ff3d7122d8f5cf32d1cc6fbf56af880d97374a.
- Head 098d0a95b12c974bd644c71b51b687632caf0a91, one commit, two new test files, no source file changed:
  tests/scenes/room-water.ts (the shared readers) and tests/scenes/room-water-flooded.test.ts (6 cases).
- Raw: roomwater-play/raw/flooded-case.txt (6 passed, RC 0) and flooded-tsc.txt (RC 0), both on the clean commit.
- Wider, before the commit and before three type fixes that change no behaviour: tests/scenes, src/scenes/flooded,
  src/scenes/sideroom, tests/world, src/walk: 97 files, 905 passed, 1 expected fail, 0 failed. Raw not kept.

## What a player gains

Nothing new on the screen. Main already had it; this is the guard that keeps it.
MEASURED on main 45ff3d712, by the folder's own drawing and system:

- The flooded room's water is drawn as ONE flat stand-in sheet, 4.1 m by 8.8 m, at y -1.2: the level the layout
  gives area 7. The same at rest, with the far door sunk, and at every state of the room.
- The walk is handed one water with its top at -1.2 and the same reach.
- The walker wades it: dry on the top of the stair, wet below the level, 1.0 m deep (the layout's waist-deep) on
  the ledge the path runs on. In water he moves with the gait "wade" at 0.7 m/s (walk.wadeSpeedMps): 1,119 ticks at
  that speed in a walk of 1,153. 18 steps fell there, each with the table's cue for water, waist-deep.
- The table stands in flooded.foot the whole way. With his eyes under the surface (the desktop's lowered head,
  0.6 m over the floor) the table goes to flooded.under; with his eyes up again it comes back.

## Broken copies inside the case (each fails, MEASURED)

Sheet: none, two, 0.5 m lower, half as wide, tilted, of another part, without the stand-in flag, handed as built.
Walk's water: none, 0.5 m lower, over half the room only. Head: with no water the lowered head leads nowhere.

## Five lines: what in my area still stops a person playing from landing to escape

1. UNKNOWN: whether the two waters draw and are waded on the page and at the live address. I may not run a page,
   and I have not seen the live address.
2. The flooded room's water: nothing of it stops play in node (MEASURED, this case).
3. The side passage's water: nothing of it stops play in node by a probe (MEASURED, not yet a case): one sheet at
   -1.2; the walker wades from the cell down into it, through the doorway into the flooded room and back, and the
   table goes sideroom.cell, flooded.open, sideroom.cell. Its case is hand-in 2, next.
4. With the eyes in the passage's own area the look lays no room water over the passage's sheet; the grey sheet
   stays drawn (MEASURED early today on the held branch agent/roomwater). A matter of looks; it stops nobody.
5. The far door stops the walker at the end of the flooded room until the last catch holds. Whether a player can
   pull the four rings on the page is UNKNOWN to me; the rings are not the water's.
