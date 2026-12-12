# The black place in the floor water of the escape's hall (n4449, n4454 point 4): read and measured, nothing built

Engine_builder, 4:04 AM MT, Dec 12, 2026. For look, through the deputy. Nothing built, nothing edited, no file of the
site or of a tree changed. Room waters' paper: agent/roomwater-play-report, roomwater-play/q2/dark-oval.md.

## Is it so: YES

READ on main 0b1baf1ec424eef4c1cb5ad9ad8b0621ea4ae7fd:

- src/world/pool.ts, `begin` (lines 745 to 800): the group is turned over at the water's line and drawn into the
  mirror's own target, cleared to black (lines 771 to 774). Nothing else is laid on that target.
- src/world/pool.ts, the second sheet's lines (432 to 467): `refl` is read from the mirror alone;
  `shown = refl * fres + (the silt's light)`.
- src/world/index.ts, lines 464 to 482: `roomWater.begin` (the mirror), then the room into the picture's target,
  then `ctx.accumulate(air.passOf(...))`: the room's air (src/world/air.ts, line 425: `col * T + L`, what stands
  there dimmed by the mist plus the mist's own light) is laid on the picture afterwards. The mirror never has it.

MEASURED, one draw each of the view escape.test, preview tier, 1280 by 720, from the built page of main 0b1baf1ec
that the page's tests keep on the memory disk (/dev/shm/test-page/dist; its bundle names that commit). For the
second and third draw one line of a shader was changed on its way from the server to the browser, in memory only.
Rows from the top. Script and numbers: red-green/mirror/mirror-probe.mjs, mirror-probe.json. No picture was
written and none opened.

| draw | the black places (596 to 754 across, 591 to 618 down; 4,266 places) | straight over them (602 to 730 across, 403 to 490 down; 11,136 places) |
|---|---|---|
| as built | 1,775 under a luma of 12; 737 at 0; mean 45, 37, 25 | mean 130, 123, 111; none under 12 |
| the water shows its mirror alone (`shown = refl`) | 1,966 under 12; 793 at 0; mean 42, 35, 24 | the same as built |
| the air lays nothing (`outColor = col`) | 1,817 under 12; 1,115 at 0; mean 44, 36, 25 | mean 23, 22, 18; 5,324 under 12; 219 at 0 |

The same picture as room waters': in the oval's box (0.44 to 0.62 across, 0.79 to 0.88 down) 1,801 places under a
luma of 12 as built, the count of that paper.

What the three rows say:

1. The one number: the place the oval mirrors is 130, 123, 111 in the picture and 23, 22, 18 without the air. The
   pale of the far opening is the air's, wholly; the stone behind it is near black.
2. The mirror is drawn without the air, so it holds the near black: with the mirror alone on the water, 1,966 of
   the 4,266 places are under 12 and 793 are at 0.
3. The sheet's own light hides little of it: as built 1,775 are still under 12.

## Whose files (by the labels)

src/world/pool.ts, src/world/index.ts, src/world/air.ts, src/world/surfaces.ts, config/look.json and tests/world/:
look's (kit/shared/quality-bar.md line 173: "The quality team owns src/world/ and the look"). None is engine's.

## The simplest mend, three lines (NOT RUN, not built)

1. src/world/pool.ts: the second sheet adds to `refl` the glow of the room's shafts in its mist along the mirrored
   way, the glow a wet surface already mirrors (src/world/surfaces.ts, LOOK_GLOW, lines 575 to 600).
2. src/world/index.ts: the numbers are there each sample already (line 462 to 463, `air.glowOf` and `setGlow`);
   they are handed to the pool's sheet as well.
3. config/look.json: its share on water as a key of the block `water.risen`, so that only the risen water of the
   escape wears it and the other rooms' water stays as it is.

UNKNOWN: whether that glow (two beams at most, GLOW_BEAMS) reaches the 130, 123, 111 of the picture at this place.
The whole mend, if it does not: the air's pass run once more on the mirror (the mirror's target given a depth, the
pass handed the eye turned over at the water's line). That is a third draw.

## Standing cases that read those lines (READ, none run for this)

- tests/world/pool.test.ts line 496: "is drawn twice for an eye over the water: first the room turned over ... into
  the mirror ... then the room": holds 2 draws. The whole mend (a third draw) changes what it proves; the simple
  mend does not.
- tests/world/pool.test.ts line 254: "is laid by two sheets ... the second adds the mirror": reads the second
  sheet. Lines 513 and 546 (the draw that breaks; drawn once elsewhere).
- tests/world/glow.test.ts and tests/world/spread.test.ts line 96: the mirrored glow and its numbers.
- tests/world/risen-water.test.ts, flood.test.ts, roofed-waters.test.ts, silt-soft.test.ts: the room waters' wear.
- tests/world/air.test.ts, low-mist.test.ts, open-sky.test.ts: `passOf`.

## What else on the screen it would change

- Without the key of line 3: every roofed water seen from over it (the flooded room and any other room that holds water,
  the risen water) mirrors paler wherever mist stands on the mirrored way: darker reflections lift, the lit
  pools' contrast falls. With the key: the risen water of the escape alone; the heart is not touched.
- The whole mend adds one march of the mist at the mirror's size (water.mirrorScale01 0.5 of the frame) to every
  sample with an eye over a room's water: frame time, NOT MEASURED.
- The pale froth and the calmer ripple of room waters' paper hide the place and are not this mend.
