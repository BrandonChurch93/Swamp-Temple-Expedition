# Room waters, to play: hand-in 2, the side passage's water

By the room waters' builder, for the deputy. 5:54 PM MT, Dec 10, 2026.
MEASURED = I ran it and read the result. STATED = told to me. UNKNOWN = neither.
No picture drawn or opened. No page run. No site built. The row stays a stand-in.

## The hand-in

- Branch agent/roomwater-play. Head a6f99ce94de8c4fd9c9cb4559bde7c1cfd3058e2: main 25672e0a5877a6f0c831cb0ef40e5dcf7e6c09f8
  merged in (a merge, no rebase, by note n3795) over the case's commit d34ff82ba5e9d4219654b5d4895ddfd840bddf84.
- Against main 25672e0a5 the branch holds three test files and no source file:
  tests/scenes/room-water.ts, tests/scenes/room-water-flooded.test.ts (hand-in 1, unchanged), and the new
  tests/scenes/room-water-sideroom.test.ts (6 cases).
- Raw, all on the clean merged head a6f99ce94 (MEASURED):
  - raw/sideroom-case.txt: both room-water files, 12 passed, RC 0.
  - raw/sideroom-tsc.txt: npx tsc --noEmit, RC 0.
  - raw/sideroom-wider.txt: tests/scenes, src/scenes/flooded, src/scenes/sideroom, tests/world: 49 files, 475 passed,
    0 failed, RC 0. (src/walk was not in this run.)
  - raw/sideroom-figures.txt: the figures below, printed by a throwaway test on d34ff82ba (the one untracked file the
    log's status line counts; deleted after, never committed).

## What a player gains

Nothing new on the screen. Main already had it; this is the guard that keeps it.
MEASURED by the side room's own drawing and system:

- The layout's water in the side passage runs x -4.10 to -2.05, z -37.2 to -36.2, top at y -1.2. The flooded room's
  water begins at x -2.05 at the same level: one surface through the doorway, no gap.
- It is drawn as ONE flat stand-in sheet at -1.2 over that reach, at rest and at every state of the room, and the
  walk is handed the same water.
- Alone: from the dry cell down the steps into it and up again. 283 ticks wet, 113 dry, 282 at the wade speed
  (0.7 m/s), 4 steps with the wading cue, deepest 1.0 m (the layout's waist-deep). The table stays in sideroom.cell.
- With the flooded room beside it, along the layout's own way through the doorway and back: 1,056 ticks wet, 199 dry,
  852 at the wade speed, 16 wading cues, no dry tick under the level, deepest 1.0 m. The table goes
  sideroom.cell, flooded.open, sideroom.cell, flooded.open.

## Broken copies inside the case (each fails, MEASURED)

Sheet: none, two, 0.5 m lower, half as wide, tilted, of another part, without the stand-in flag, handed as built.
Walk's water: none, 0.5 m lower. Joined world: the passage's water gone.

## One finding, reported and not fixed (src/walk is not mine)

The passage's first wet step lies 0.2 m under the level by the layout. In floats -1.2 - (-1.4) = 0.19999999999999996,
a hair under walk.build.wadeFullDepthM (0.2). A footstep that falls there gets the cue F10 and not the wading cue
F06: once on the walk alone, twice on the joined way. A matter of sound only; it stops nobody and slows nobody
wrongly. The case leaves a step within 1e-6 of that depth to the walk and counts it apart.

## The escape's three waters (note n3795, point 4): read, not run

- The rising water: partly. It is drawn as one sheet over what the walk is handed as water (src/scenes/escape/draw.ts),
  so my check "the sheet and the walk's water have one top and one reach" fits it slot by slot. Its level comes from
  the slot and not from the layout, so it needs a reader of the level per slot; my layout reader does not fit.
- The swamp over the temple: the sheet check could fit its sheets. Whether anybody wades it is UNKNOWN to me.
- The torrents: no. They are dressing, a made file, no thing of the layout and no stand-in sheet; nothing to wade.

## Still UNKNOWN

Whether the two room waters draw and are waded on the page and at the live address. I may not run a page.
