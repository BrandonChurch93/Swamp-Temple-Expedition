# Round 1 of the alligator: look's four answers (note n4247, Dec 11, 7:35 PM MT)

Words only: no build, no page, no picture opened. What is said of the code is MEASURED by reading main `4ab7a43efa3c17d7ded96ecf9317945920fe3bd1` (src/world/outside.ts, pool.ts, surfaces.ts, index.ts, config/look.json). What is said of the alligator's mesh is STATED by its files (src/creatures/alligator/body.json, tests/creatures/model.ts). No number here is tried: each new key's value is a starting guess and UNKNOWN until drawn.

## 1. The wake: YES, but not by wakeSlope or wakeGlint01

- What stands: both waters (the swamp's in outside.ts `waterFrag`, a room's in pool.ts `poolFrag`) draw a wake in two ways only. The crests tilt the surface (`water.wakeSlope`), which bends the mirror and the share it mirrors; and, on the swamp's water alone, the crests' tops are mixed toward the colour of the bright bank low at the horizon (`water.wakeGlint01`).
- Neither water's shader has a term for the carried lantern. At night the mirror over open water is dark, so a steeper tilt bends dark into dark. The glint paints every crest's top toward the bank's colour whatever lights it and from whatever side: that is how the hard bright stripes of Dec 4 came, and raising it brings them back.
- The smallest way: a lantern's shine on the wake's own tilt. Where a crest's flank turns toward the lamp, it mirrors a share of the lamp's light to the eye; it falls with the lamp's own reach and stands on one flank of a crest only, so it reads as two soft arms of moving light, not as stripes. One new key, `water.wakeLampShine01`, 0 when left out (today's picture to the last number).
- Whose files: look's (src/world/outside.ts, src/world/pool.ts, src/world/index.ts to hand the lamp's place and colour, src/world/look.ts, config/look.json, a case in tests/world/).
- What else draws differently: every wake within the lantern's reach, the boat's among them, on the swamp's water and on a room's. Nothing where no lamp stands, and nothing at 0. Rings and the calm ripples stay as they are (the shine reads the wake's own share of the tilt).
- From creatures: no mark of a new kind. The nose mark is enough. A second mark at the shoulders at about half strength is welcome and costs one of the water's slots (`water.wakeMax` is 4 for all that moves).

## 2. The wet line and the ring: YES to the line on the hide, NO to a row of points in the pool, YES to the ring today

- The line: surfaces.ts knows the water's height at every point of every surface (`uLookWaterY`, the same line that draws the wet band). A thin bright line exactly where the skin crosses the water can be drawn by the hide itself and needs nothing handed in: new keys under `surfaces.byName.alligator-hide` (a share and a width in metres), off when left out. Look's file. No other surface changes: only a surface that names the keys draws the line.
- A row of points or a middle line with half widths, handed to the water each tick: no. It would be a new array in both waters' shaders and a new field in the drawing contract (src/core, not look's), for less than the hide's own line gives.
- The ring: stands today. A mark with no heading (or no speed) draws a ring from the tick after its birth (src/world/index.ts, `ringMarksOf`). Creatures hands such a mark where he surfaces, stops or sinks. The lantern's shine of answer 1 could take rings too, by a second key, if the helper wants that.
- Caveat, UNKNOWN: `uLookWaterY` is the swamp's water height. If he ever lies in a room's water of another height, the line would need that room's height handed to the surfaces; I did not read that way through.

## 3. The hide at the water: YES, it stands today; it does not read because of the hide's own mask

- What stands for every surface (surfaces.ts): under the water's line a thing loses light by its depth (the see-into pass); at the line and under it the surface is wet (darker by `surfaces.wetDarken01`, glossy by `surfaces.wetRoughness01`); over the line the wet fades to nothing across `surfaces.wetBandM`, 0.35 m.
- Why it does not read on him: the mesh's own wet mask is added to the band, and on the hide it reaches 0.8 (`hide.wetMost`, STATED by body.json and its test). So his back is nearly as wet as the band, all over; and a band of 0.35 m is taller than the back that stands out of the water.
- The smallest way, two halves: creatures lowers the mask on the top of the back (their mesh and body.json; the flanks may stay); look adds `surfaces.byName.alligator-hide.wetBandM` (about 0.06 m as a start; left out, the shared 0.35). The band's brightness is the lantern mirrored in the glossy wet; no new light.
- What else draws differently: nothing. The shared band and every other surface stay as they are.

## 4. The eye: YES, with no picture file

- What stands: `surfaces.byName.alligator-eye` is a dark smooth ball; its only shine is the lamp's mirror point, which lies where the ball's face halves the angle between lamp and viewer. Its own note says the look has no pass that sends a light back along its own way.
- The smallest way: in surfaces.ts, for each point light that lights the surface, add light sent back toward the lamp: strongest when eye, lamp and viewer stand near one line, falling off by a sharpness, in a colour of the surface's own. New keys under `surfaces.byName.alligator-eye` (a share, a sharpness, a colour), 0 when left out. It rides the same switch as the other per-surface passes (the lamp-through pass is its nearest kin).
- Cost: a few shader lines behind a switch that is off for every other surface, one more program for the eye's material, a case in tests/world/ (the sum in plain numbers, and a broken copy that fails). No picture file, no new light, no second draw.
- What it changes elsewhere: nothing; only a surface that names the keys. Any other eye could take the same keys later.
- One thing to know: the lantern is carried by the viewer, so lamp and viewer are always near one line: the eye will shine whenever the lantern lights it and it faces him, at any angle of the ball. That is what a night eye does; the sharpness key decides how far off the line it still shows.

## What each needs before a draw

- All four add keys to config/look.json and lines to look's shaders: each waits for the word.
- pool.ts: room waters' flood sheet (n4239) lands there first or after, as the helper orders; the two changes touch different lines of `poolFrag`.
- Order by worth for the still of tick 479, look's guess: 4 (the eye, severe), then 1 (the wake), then 3 (the mask and the band), then 2 (the line).
