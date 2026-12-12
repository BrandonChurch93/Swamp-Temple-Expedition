# The torrents through the side walls of the hall: what stands on main, read by code (note n4346, point 2)

WHO: hero_second_builder. Main at `4bf39c647`. By code and by reading; no build, no draw; nothing changed.
S13 was opened plain from `references/approved/`. Room waters' hand-over lines had not come when this was written.

## The row and the files (MEASURED on main)

- `parts/PARTS.json` and `src/scenes/escape/parts.json`: `escape.torrents-through-the-side-walls-of-the-hall`,
  method "Rooms that break", state `stand-in`, madeOf by `stand-in`, no mark. Files of the row:
  `public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb`, `public/models/escape/made/models.json`,
  `src/scenes/escape/draw.ts`, `made.ts`, `torrents.ts`.
- The made file: 157,504 triangles, 9,612,468 bytes, one mesh, one surface `torrent-water`, no animation in it;
  box x -2.70..2.70, y 0..2.99, z -20.15..-16.31 (the hall, area 6). Drawn from the escape's first state on
  (`draw.ts` lines 85 to 87), lower with the temple. It does not move: a made file is placed, not played.
- Beside it four sources of particles (`torrents.ts`, 106 lines; numbers `units.escape.build.torrents` of the
  config, set and tuned by room waters): at each wall a fall born in the lip (left x -2.70, y 2.48..2.993,
  z -19.05..-17.546; right x 2.70, y 2.483..2.992, z -18.562..-17.55), 640 a second, life 0.8 s, squares of
  0.015 m, speed 2.95 m/s into the hall, surface `torrent-water`; and a spray where it lands, 850 a second, life
  0.6 s, squares of 0.012 m, up at 3.6 m/s, half width 0.2 m, surface `foam`.
- Reckoned from those numbers (not drawn): about 512 squares of a fall in the air on a side, 0.115 square m of
  squares together; about 510 of a spray, 0.073 square m.
- Tests on main: `src/scenes/escape/torrents.test.ts` (8 cases: four sources from the first state, lips held to
  the file, down with the room, inside the hall, into the sheet or onto the floor, the caps and the same numbers
  at the same tick, the fall's seconds, the two surface names), `src/scenes/escape/torrents-top.test.ts` (1: the
  file's top), `src/scenes/escape/made.test.ts`, `tests/world/flying-water.test.ts` (the look's line for what flies).
- The view: `escape.test`, the layout's camera of S13 (area 9: at 0.075, 0.275, -15.086, looks at -0.107, 1.506,
  -19.928, 58.84 degrees high), preset `escape`, tick 900; a low view.
- The kit, `kit/03-METHOD.md` line 248: "with spray, foam and torrents through the walls as particles from the
  tick and the seed". Line 253: "A torrent through a wall may hit the walker and push; it does not set the
  walker back." The inventory: "Two brown torrents, one from each wall, ESTIMATED 2.5 to 3 m high where they
  leave the wall, falling to a floor already awash."

## S13, by looking (STATED, mine)

Two broad arcs of brown water, each about as wide as a third of the wall in view, leaving the wall high up and
curving down to the floor; pale streaks run along the flow; where each lands there is a wide bank of torn pale
water and spray that spreads across the awash floor toward the middle, and fine spray hangs in the light.

## What a built torrent is against S13

Water that RUNS: the arc filled from the lip to the floor by what flies, streaked along its flow, torn white
where it lands, the spray spread wide. Today's stand-in is the shape of that arc held still, with a thin fall
and a narrow spray of small squares beside it. How that reads in the frame is UNKNOWN to me: not drawn.

## The simplest thing that plays

No new kind of thing: particles, as the kit's sentence has it. In `torrents.ts` each side's one fall becomes a
few falls side by side along the lip, of larger squares and of speeds a little apart, so that the arc is filled
and is seen to run; the spray is born over the whole width the falls land on. The made file stays as it is
under them. The row stays stand-in.

## Files I would write

- `src/scenes/escape/torrents.ts` (handed over), and a test of my own by addition, `tests/scenes/hero-escape-torrents.test.ts`.
- The numbers live in `config/showcase.json`, `units.escape.build.torrents` (addendum 005, rule 23). `config/` is
  not mine to write: I need a word on who writes the numbers I hand in.
- Not touched: the near sheet's foam numbers (`foamFoot01`, `foamFootM`), the rising sheet, the look's rows, the
  made file, `tests/core/page.test.mjs` (not run by me).

## Disk

A build writes 342 MB over the one dist (nothing more on balance); a preview still about 1.4 MB, two to four
of them; the report about 5 MB. Some 10 MB against 668 MB free; the memory disk is not used.
